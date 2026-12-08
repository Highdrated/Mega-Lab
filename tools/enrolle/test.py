import sys, json, os, re
from playwright.sync_api import sync_playwright
url = "file://" + os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "labs", "enrolle.html"))
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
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


def exam_check(pg, w, h, first):
    tag = f"{w}x{h} exam"
    pg.evaluate("localStorage.clear()"); pg.reload()
    assert pg.locator("#bExam").count() == 0 and "OPENS WHEN BERTHS A TO G ARE DONE" in pg.inner_text(".berths .later").upper(), "the exam is locked in a fresh lab"
    old = {"done": {l: True for l in pg.evaluate("ENROLLE.LESSONS.map(l => l.id)")}, "plates": 900, "streak": 3, "lastDay": "2026-12-1", "mistakes": [], "theme": "drafting", "current": "g6"}
    pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", old)
    pg.reload()
    assert pg.evaluate("JSON.stringify(ENROLLE.state().exam)") == '{"best":null,"last":null,"runs":0}', "an old save without exam fields gets the defaults"
    assert "NOT TAKEN YET" in pg.inner_text(".berths .later").upper() and pg.inner_text("#bExam") == "Take the exam"
    ty = pg.evaluate("ENROLLE.EXAM_TY.every(x => ENROLLE.LESSONS.some(l => l.berth.id === x[0] && l.drills.some(d => d.a === x[2])))")
    assert ty, "every typed exam answer is a drill answer taught in its own berth"
    def sit(right, shot):
        pg.click("#bExam")
        assert "DOCK 1 EXAM" in pg.inner_text(".head .label").upper() and pg.is_disabled("#bExam") and pg.inner_text("#bExam") == "In progress"
        overflow(pg, tag + " brief")
        if shot: pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-exam-brief.png")
        pg.click("#bNext")
        qs = pg.evaluate("ENROLLE.run().lesson.qs.map(q => ({k:q.kind, a:q.a, b:q.berth}))")
        assert len(qs) == 18 and sum(q["k"] == "q" for q in qs) == 14 and sum(q["k"] == "t" for q in qs) == 4
        assert all(sum(q["b"] == b and q["k"] == "q" for q in qs) == 2 for b in "ABCDEFG"), "two picks from every berth"
        tb = [q["b"] for q in qs if q["k"] == "t"]
        assert len(set(tb)) == 4, "the four typed questions come from four different berths"
        assert len({q["a"] for q in qs if q["k"] == "q"}) > 1, "answers are not always in the same position"
        assert "LEFT" in pg.inner_text(".head .label").upper()
        for i, q in enumerate(qs):
            assert not pg.is_visible(".foot .btn.ghost"), "no Brindle hints in the exam"
            assert pg.is_disabled("#bNext"), ("lock waits for an answer", i)
            overflow(pg, f"{tag} q{i}")
            if q["k"] == "q":
                pick = q["a"] if right or i % 2 else (q["a"] + 1) % 4
                pg.keyboard.press(str(pick + 1))
                assert pg.locator(".opt.ok, .opt.bad").count() == 0 and pg.locator(".opt.sel").count() == 1, "no right or wrong shown during the exam"
                if shot and i < 3: pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-exam-q.png")
                pg.click("#bNext")
            else:
                pg.type("#typeIn", q["a"].upper() if right else "not it")
                if shot: pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-exam-t.png")
                pg.press("#typeIn", "Enter")
        overflow(pg, tag + " done")
        if shot: pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-exam-done-{right}.png")
        return qs
    sit(True, first)
    assert "PASSED: 1000 OF 1000" in pg.inner_text(".big").upper() and "SCALED SCORE" in pg.inner_text(".body").upper()
    assert pg.locator(".xrow div.full").count() == 7
    st = pg.evaluate("ENROLLE.state()")
    assert st["exam"] == {"best": 1000, "last": 1000, "runs": 1} and st["mistakes"] == [] and st["plates"] == 990
    assert pg.inner_text("#bExam") == "Sit it again" and pg.is_enabled("#bExam")
    qs = sit(False, first)
    st = pg.evaluate("ENROLLE.state()")
    assert "NOT YET" in pg.inner_text(".big").upper() and st["exam"]["best"] == 1000 and st["exam"]["last"] < 700 and st["exam"]["runs"] == 2
    want = sum(1 for i, q in enumerate(qs) if q["k"] == "q" and i % 2 == 0)
    assert len(st["mistakes"]) == want and want > 0, (st["mistakes"], want)
    assert pg.locator(".xmiss code").count() == 4 and "REPAIR BAY" in pg.inner_text(".body").upper()
    pg.reload()
    assert pg.evaluate("ENROLLE.state().exam.runs") == 2 and "BEST 1000 OF 1000" in pg.inner_text(".berths .later").upper()
    pg.click("#bExam"); pg.click("#bNext")
    pg.evaluate("ENROLLE.run().end = Date.now() - 1")
    pg.wait_for_timeout(1300)
    assert "TIME RAN OUT" in pg.inner_text(".body").upper() and pg.evaluate("ENROLLE.state().exam.runs") == 3
    pg.click("#bExam"); pg.click("#bNext")
    pg.click('.picker button[data-berth="C"]')
    assert not pg.evaluate("!!ENROLLE.run().exam") and "BERTH C" in pg.inner_text(".head .label").upper(), "leaving the exam goes back to the berths"
    pg.wait_for_timeout(1300)
    assert "BERTH C" in pg.inner_text(".head .label").upper(), "a left exam's clock does not pull the page back"

SPY = "(() => { window.__osc = 0; const O = window.AudioContext; window.AudioContext = function () { const c = new O(); const co = c.createOscillator.bind(c); c.createOscillator = () => { window.__osc++; return co(); }; return c; }; })()"

def life_check(pg, w, h, first):
    tag = f"{w}x{h} life"
    pg.evaluate("localStorage.clear()"); pg.reload(); pg.evaluate(SPY)
    assert pg.evaluate("ENROLLE.state().sound") is False and pg.inner_text("#bSound") == "Sound off" and pg.get_attribute("#bSound", "aria-pressed") == "false", "sound is off in a fresh lab"
    hd = pg.evaluate("(() => { const h = document.querySelector('header'), s = document.getElementById('bSound').getBoundingClientRect(); return h.scrollWidth <= h.clientWidth + 1 && s.right <= innerWidth && s.height < 30 && [...h.querySelectorAll('.tools > *')].every(x => x.hidden || x.getBoundingClientRect().top >= h.getBoundingClientRect().top); })()")
    assert hd, ("the Sound button fits in the header", tag)
    pg.click("#bNext")
    a = pg.evaluate("ENROLLE.run().lesson.checks[0].a")
    pg.keyboard.press(str(a + 1))
    assert pg.evaluate("window.__osc") == 0, "no sound while sound is off"
    pg.click("#bSound")
    assert pg.evaluate("[ENROLLE.state().sound, JSON.parse(localStorage.getItem('enrolle.v1')).sound]") == [True, True] and pg.inner_text("#bSound") == "Sound on" and pg.get_attribute("#bSound", "aria-pressed") == "true", "the toggle turns sound on and saves it"
    pg.reload(); pg.evaluate(SPY)
    assert pg.inner_text("#bSound") == "Sound on", "sound stays on after a reload"
    old = {"done": {}, "plates": 0, "streak": 0, "lastDay": "", "mistakes": [], "theme": "vellum", "current": "l0"}
    pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", old); pg.reload(); pg.evaluate(SPY)
    assert pg.evaluate("ENROLLE.state().sound") is False and pg.inner_text("#bSound") == "Sound off", "an old save without the sound field loads with sound off"
    pg.click("#bSound")
    assert pg.evaluate("window.__osc") == 1, "turning sound on plays one soft preview note"
    pg.evaluate("window.__osc = 0")
    pg.click("#bNext")
    l0 = pg.evaluate("(l => ({checks: l.checks.map(c => ({a: c.a})), drills: l.drills.map(d => ({a: d.a}))}))(ENROLLE.LESSONS[0])")
    wrong = (l0["checks"][0]["a"] + 1) % 4
    pg.click(f'.opt[data-i="{wrong}"]')
    n_bad = pg.evaluate("window.__osc")
    assert n_bad == 1, ("a wrong answer plays one low note", n_bad)
    pg.click(f'.opt[data-i="{l0["checks"][0]["a"]}"]')
    assert pg.evaluate("window.__osc") == 2, "a right answer plays one note"
    assert pg.locator("#plan .part.fit").count() == 0, "nothing is fitted before a lesson ends"
    pg.click("#bNext")
    for c in l0["checks"][1:]:
        pg.keyboard.press(str(c["a"] + 1)); pg.click("#bNext")
    for d in l0["drills"]:
        pg.type("#typeIn", d["a"]); pg.click("#bNext")
    st = pg.evaluate("[document.querySelectorAll('#plan .part.built').length, [...document.querySelectorAll('#plan .part.fit')].map(p => p.dataset.p).join(), document.getElementById('planCount').classList.contains('fit'), window.__osc]")
    assert st[0] == 1 and st[1] == "0" and st[2], ("the new part is fitted with a short flash", st)
    assert st[3] == 2 + len(l0["checks"]) - 1 + len(l0["drills"]) + 2, ("every right answer and the fitted part play a sound", st)
    anim = pg.evaluate("getComputedStyle(document.querySelector('#plan .part.fit')).animationName")
    assert anim == "fit", anim
    pg.wait_for_timeout(1300); pg.screenshot(path=f"{shots}/{w}x{h}-fitted.png")
    pg.click("#bNext")
    assert pg.locator("#plan .part.fit").count() == 1, "moving to the next lesson does not replay the fit"
    pg.reload()
    assert pg.locator("#plan .part.fit").count() == 0 and pg.locator("#plan .part.built").count() == 1, "a reload shows the part built without a flash"
    pg.emulate_media(reduced_motion="reduce")
    assert pg.evaluate("(() => { const p = document.querySelector('#plan .part'); p.classList.add('fit'); const n = getComputedStyle(p).animationName; p.classList.remove('fit'); return n; })()") == "none", "no flash under reduced motion"
    pg.emulate_media(reduced_motion="no-preference")
    pg.click("#bReset"); pg.click("#bReset")
    assert pg.evaluate("[ENROLLE.state().sound, ENROLLE.state().theme, Object.keys(ENROLLE.state().done).length]") == [True, "vellum", 0], "Reset keeps the sound and theme choices"
    if first:
        allx = {"done": {l: True for l in pg.evaluate("ENROLLE.LESSONS.map(l => l.id)")}, "plates": 900, "streak": 3, "lastDay": "2026-12-1", "mistakes": [], "theme": "drafting", "current": "g6", "sound": True}
        pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", allx); pg.reload(); pg.evaluate(SPY)
        pg.click("#bExam"); pg.click("#bNext")
        q = pg.evaluate("(q => ({kind: q.kind, a: q.a}))(ENROLLE.run().lesson.qs[0])")
        if q["kind"] == "q":
            pg.keyboard.press(str((q["a"] + 1) % 4 + 1))
        else:
            pg.type("#typeIn", "wrong answer")
        assert pg.evaluate("window.__osc") == 0, "the exam stays silent: no right or wrong until the end"
    overflow(pg, tag)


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
            assert "DOCK 1 EXAM" in pg.inner_text(".berths .later").upper() and pg.locator("#bExam").count() == 1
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
    for n, (w, h) in enumerate(SIZES):
        ctx = b.new_context(viewport={"width": w, "height": h})
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.goto(url)
        exam_check(pg, w, h, True)
        life_check(pg, w, h, n == 0)
        if n == 0:
            bank = open(os.path.join(ROOT, "tools", "pockle", "banks", "enrolle.js")).read()
            m = re.search(r"^  repair: (.*),$", bank, re.M)
            assert m, "the Pockle bank has no Repair bay map: run node tools/enrolle/pockle.js"
            want = pg.evaluate("""(() => { const plain = s => String(s).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\\s+/g, ' ').trim(); const R = {}; ENROLLE.LESSONS.forEach(l => l.checks.forEach((c, i) => { R[l.id + ':' + i] = [plain(c.q), c.o.map(plain), c.a, plain(c.why)]; })); return R; })()""")
            assert json.loads(m.group(1)) == want, "the Pockle Repair bay map is out of date with the lessons: run node tools/enrolle/pockle.js"
            assert "live: function (get)" in bank, "the Pockle bank has no live() for Repair bay mistakes"
        ctx.close()
    b.close()
for f in flags:
    print("OVERFLOW", f)
assert not errs, errs
assert not flags, f"{len(flags)} layout flags"
print("lessons", len(lessons))
print("ALL OK")
