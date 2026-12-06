import sys, json, os
from playwright.sync_api import sync_playwright
url = "file://" + os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "labs", "enrolle.html"))
shots = "/tmp/enrolle-shots"
os.makedirs(shots, exist_ok=True)
errs, flags = [], []
SIZES = [(1440, 900), (1280, 800), (1920, 1080)]

def overflow(pg, tag):
    r = pg.evaluate("({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,sh:document.documentElement.scrollHeight,ch:document.documentElement.clientHeight,b:(()=>{const e=document.querySelector('.body');return [e.scrollHeight,e.clientHeight]})(),n:(()=>{const e=document.querySelector('.berths');return [e.scrollHeight,e.clientHeight]})(),x:[...document.querySelectorAll('.opt span:last-child,.berth span:last-child,.dock .t')].filter(e=>e.scrollWidth>e.clientWidth+1&&!e.closest('.dock')).length})")
    if r["sw"] > r["cw"] or r["sh"] > r["ch"] or r["b"][0] > r["b"][1] + 1 or r["n"][0] > r["n"][1] + 1 or r["x"]:
        flags.append((tag, r))

def play(pg, w, h, first):
    tag = f"{w}x{h}"
    lessons = pg.evaluate("ENROLLE.LESSONS.map(l=>({id:l.id,berth:l.berth.id,n:l.berth.lessons.length,pos:l.berth.lessons.indexOf(l),checks:l.checks.map(c=>({a:c.a,n:c.o.length})),drills:l.drills.map(d=>d.a)}))")
    assert [l["id"] for l in lessons if l["berth"] == "E"] == ["e0", "e1", "e2", "e3", "e4", "e5", "e6"]
    assert [l["id"] for l in lessons if l["berth"] == "F"] == ["f0", "f1", "f2", "f3", "f4", "f5", "f6"]
    assert [l["id"] for l in lessons if l["berth"] == "G"] == ["g0", "g1", "g2", "g3", "g4", "g5", "g6"]
    for l in lessons:
        for c in l["checks"]:
            assert c["n"] == 4 and 0 <= c["a"] < 4, l["id"]
        spread = {c["a"] for c in l["checks"]}
        assert len(l["checks"]) < 2 or len(spread) > 1, ("answers all in one position", l["id"])
    pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{tag}-start.png")
    for li, l in enumerate(lessons):
        assert pg.inner_text(".head .label").upper().startswith(f"DOCK 1 · BERTH {l['berth']} · LESSON {l['pos']+1} OF {l['n']}"), pg.inner_text(".head .label")
        assert "current" in pg.get_attribute(f'.picker button[data-berth="{l["berth"]}"]', "class")
        overflow(pg, f"{tag} {l['id']} brief")
        if l["pos"] in (0, 3):
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{tag}-{l['id']}-brief.png")
        pg.click("#bNext")
        for ci, c in enumerate(l["checks"]):
            a = c["a"]
            overflow(pg, f"{tag} {l['id']} check{ci}")
            if first and li == 1 and ci == 0:
                wrong = (a + 1) % 4
                pg.click(f'.opt[data-i="{wrong}"]')
                assert "Not this one" in pg.inner_text(".note")
                assert pg.is_disabled("#bNext")
                pg.click(f'.opt[data-i="{a}"]')
            else:
                pg.keyboard.press(str(a + 1))
            overflow(pg, f"{tag} {l['id']} check{ci} answered")
            if l["pos"] == 4 and ci == 0:
                pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{tag}-{l['id']}-check.png")
            assert pg.is_enabled("#bNext"), (l["id"], ci)
            pg.click("#bNext")
        for di, d in enumerate(l["drills"]):
            pg.type("#typeIn", d[:-1] + "#")
            assert pg.is_disabled("#bNext"), ("wrong typing accepted", l["id"])
            if di == 0 and l["pos"] in (2, 6):
                pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{tag}-{l['id']}-drill.png")
            pg.fill("#typeIn", "")
            pg.type("#typeIn", d.upper() if di == 0 else d.replace('"', "”"))
            overflow(pg, f"{tag} {l['id']} drill{di}")
            assert pg.is_enabled("#bNext"), (l["id"], "drill", di)
            pg.click("#bNext")
        overflow(pg, f"{tag} {l['id']} done")
        st = pg.evaluate("ENROLLE.state()")
        assert st["done"].get(l["id"]), l["id"]
        if l["pos"] == l["n"] - 1:
            assert "is complete" in pg.inner_text(".big")
            assert pg.inner_text("#planCount").replace(" ", "") == f"{l['n']}/{l['n']}"
            assert pg.locator("#plan .part.built").count() == 8
            pg.wait_for_timeout(600); pg.screenshot(path=f"{shots}/{tag}-{l['id']}-done.png")
        if li < len(lessons) - 1:
            pg.click("#bNext")
    return lessons

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for n, (w, h) in enumerate(SIZES):
        ctx = b.new_context(viewport={"width": w, "height": h})
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.goto(url)
        lessons = play(pg, w, h, n == 0)
        if n == 0:
            st = pg.evaluate("ENROLLE.state()")
            assert st["mistakes"] == ["l1:0"], st["mistakes"]
            assert pg.inner_text("#sRepairs") == "1"
            pg.click("#bRepair"); pg.click("#bNext")
            pg.keyboard.press(str(lessons[1]["checks"][0]["a"] + 1)); pg.click("#bNext")
            assert pg.evaluate("ENROLLE.state().mistakes.length") == 0
            pg.click("#bNext")
            for t in ("orbital", "vellum", "drafting"):
                pg.click(f'#themes button[data-t="{t}"]')
                assert pg.evaluate("document.documentElement.dataset.theme") == t
                pg.wait_for_timeout(200); pg.screenshot(path=f"{shots}/theme-{t}.png")
            plates = pg.evaluate("ENROLLE.state().plates")
            pg.reload()
            assert pg.evaluate("ENROLLE.state().plates") == plates
            pg.click('.picker button[data-berth="B"]')
            assert "BERTH B" in pg.inner_text(".head .label").upper()
            pg.click('.picker button[data-berth="E"]')
            assert "BERTH E" in pg.inner_text(".head .label").upper() and "ROLES AND APPROVALS" in pg.inner_text(".berths").upper()
            assert pg.locator(".berths .berth").count() == 7
            assert pg.inner_text("#planName") == "Pinnace HY-05"
            pg.click('.berth[data-id="e5"]')
            pg.click("#bNext")
            wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'e5').checks[0].a") + 1) % 4
            pg.click(f'.opt[data-i="{wrong}"]')
            assert "Not this one" in pg.inner_text(".note") and pg.is_disabled("#bNext")
            assert "e5:0" in pg.evaluate("ENROLLE.state().mistakes")
            pg.click('.picker button[data-berth="F"]')
            assert "BERTH F" in pg.inner_text(".head .label").upper() and "COMPLIANCE AND ACCESS" in pg.inner_text(".berths").upper()
            assert pg.locator(".berths .berth").count() == 7
            assert pg.inner_text("#planName") == "Corvette HY-06"
            assert "DOCK 1 EXAM" in pg.inner_text(".berths .later").upper()
            pb = pg.evaluate("(() => { const p = document.querySelector('.picker'), r = p.getBoundingClientRect(), b = [...p.querySelectorAll('button')]; return b.length === 7 && b.every(x => { const q = x.getBoundingClientRect(); return q.right <= r.right + 1 && q.top >= r.top - 1 && q.bottom <= r.bottom + 1 && q.top === b[0].getBoundingClientRect().top && x.scrollWidth <= x.clientWidth + 1; }) && p.scrollWidth <= p.clientWidth + 1; })()")
            assert pb, "berth picker with seven letters stays on one line inside the rail"
            pg.click('.berth[data-id="f3"]')
            pg.click("#bNext")
            wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'f3').checks[1].a") + 1) % 4
            pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'f3').checks[0].a") + 1)); pg.click("#bNext")
            pg.click(f'.opt[data-i="{wrong}"]')
            assert "Not this one" in pg.inner_text(".note") and pg.is_disabled("#bNext")
            assert "f3:1" in pg.evaluate("ENROLLE.state().mistakes")
            pg.click('.berth[data-id="f5"]')
            pg.click("#bNext"); pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'f5').checks[0].a") + 1)); pg.click("#bNext")
            pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'f5').checks[1].a") + 1)); pg.click("#bNext")
            pg.type("#typeIn", "Require device to be marked as compliant"); assert pg.is_enabled("#bNext"); pg.click("#bNext")
            pg.type("#typeIn", "Report only"); assert pg.is_disabled("#bNext"), "Report only without the hyphen is not the real mode name"
            pg.fill("#typeIn", ""); pg.type("#typeIn", "report-only"); assert pg.is_enabled("#bNext")
            f = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'F').map(l => [l.id, l.checks.length, l.drills.map(d => d.show)])")
            assert all((x[0] == "f6" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] in ([True, False], [True, True])) for x in f), f
            pg.click('.picker button[data-berth="G"]')
            assert "BERTH G" in pg.inner_text(".head .label").upper() and "HELLO, LAPS AND LOCAL ADMINS" in pg.inner_text(".berths").upper()
            assert pg.locator(".berths .berth").count() == 7
            assert pg.inner_text("#planName") == "Frigate HY-07"
            pg.click('.berth[data-id="g5"]')
            pg.click("#bNext")
            wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'g5').checks[0].a") + 2) % 4
            pg.click(f'.opt[data-i="{wrong}"]')
            assert "Not this one" in pg.inner_text(".note") and pg.is_disabled("#bNext")
            assert "g5:0" in pg.evaluate("ENROLLE.state().mistakes")
            pg.click('.berth[data-id="g4"]')
            pg.click("#bNext"); pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'g4').checks[0].a") + 1)); pg.click("#bNext")
            pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'g4').checks[1].a") + 1)); pg.click("#bNext")
            pg.type("#typeIn", "Rotate local admin password"); assert pg.is_enabled("#bNext"); pg.click("#bNext")
            pg.type("#typeIn", "Cloud Device Admin"); assert pg.is_disabled("#bNext"), "a shortened role name is not the real role"
            pg.fill("#typeIn", ""); pg.type("#typeIn", "cloud device administrator"); assert pg.is_enabled("#bNext")
            pg.click('.berth[data-id="g5"]')
            pg.click("#bNext"); pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'g5').checks[0].a") + 1)); pg.click("#bNext")
            pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'g5').checks[1].a") + 1)); pg.click("#bNext")
            pg.type("#typeIn", "Add Replace"); assert pg.is_disabled("#bNext"), "the action needs its brackets, like the real list"
            pg.fill("#typeIn", ""); pg.type("#typeIn", "Add (Replace)"); assert pg.is_enabled("#bNext")
            g = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'G').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "g6" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in g), g
            assert len({a for x in g for a in x[3]}) == 4, "Berth G answers use all four positions"
            old = {"done": {"l0": True, "l1": True}, "plates": 60, "streak": 2, "lastDay": "2026-12-1", "mistakes": ["l1:0"], "theme": "drafting", "current": "l2"}
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", old)
            pg.reload()
            assert "LESSON 3 OF 8" in pg.inner_text(".head .label").upper()
            assert pg.is_disabled('.picker button[data-berth="B"]')
            assert pg.inner_text("#sRepairs") == "1"
            pg.click("#bReset"); pg.click("#bReset")
            assert pg.evaluate("Object.keys(ENROLLE.state().done).length") == 0
            for i in range(1, 8):
                assert pg.is_disabled(f'.berth[data-id="l{i}"]')
            for x in "BCDEFG":
                assert pg.is_disabled(f'.picker button[data-berth="{x}"]')
        ctx.close()
    b.close()
for f in flags:
    print("OVERFLOW", f)
assert not errs, errs
assert not flags, f"{len(flags)} layout flags"
print("lessons", len(lessons))
print("ALL OK")
