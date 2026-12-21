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
    lessons = pg.evaluate("ENROLLE.LESSONS.map(l=>({id:l.id,berth:l.berth.id,dock:l.berth.dock||0,n:l.berth.lessons.length,pos:l.berth.lessons.indexOf(l),checks:l.checks.map(c=>({a:c.a,n:c.o.length})),drills:l.drills.map(d=>d.a)}))")
    assert [l["id"] for l in lessons if l["berth"] == "E"] == ["e0", "e1", "e2", "e3", "e4", "e5", "e6"]
    assert [l["id"] for l in lessons if l["berth"] == "F"] == ["f0", "f1", "f2", "f3", "f4", "f5", "f6"]
    assert [l["id"] for l in lessons if l["berth"] == "G"] == ["g0", "g1", "g2", "g3", "g4", "g5", "g6"]
    assert [l["id"] for l in lessons if l["berth"] == "H"] == ["h0", "h1", "h2", "h3", "h4", "h5"] and all(l["dock"] == (1 if l["berth"] in ("H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R") else 0) for l in lessons)
    assert [l["id"] for l in lessons if l["berth"] == "I"] == ["i0", "i1", "i2", "i3", "i4", "i5"]
    assert [l["id"] for l in lessons if l["berth"] == "J"] == ["j0", "j1", "j2", "j3", "j4", "j5"]
    assert [l["id"] for l in lessons if l["berth"] == "K"] == ["k0", "k1", "k2", "k3", "k4", "k5", "k6"] and [l["id"] for l in lessons][-45:-38] == ["k0", "k1", "k2", "k3", "k4", "k5", "k6"]
    assert [l["id"] for l in lessons if l["berth"] == "L"] == ["l8", "l9", "l10", "l11", "l12"] and [l["id"] for l in lessons][-38:-33] == ["l8", "l9", "l10", "l11", "l12"]
    assert [l["id"] for l in lessons if l["berth"] == "M"] == ["m0", "m1", "m2", "m3", "m4"] and [l["id"] for l in lessons][-33:-28] == ["m0", "m1", "m2", "m3", "m4"]
    assert [l["id"] for l in lessons if l["berth"] == "N"] == ["n0", "n1", "n2", "n3", "n4"] and [l["id"] for l in lessons][-28:-23] == ["n0", "n1", "n2", "n3", "n4"]
    assert [l["id"] for l in lessons if l["berth"] == "O"] == ["o0", "o1", "o2", "o3", "o4", "o5"] and [l["id"] for l in lessons][-23:-17] == ["o0", "o1", "o2", "o3", "o4", "o5"]
    assert [l["id"] for l in lessons if l["berth"] == "P"] == ["p0", "p1", "p2", "p3", "p4"] and [l["id"] for l in lessons][-17:-12] == ["p0", "p1", "p2", "p3", "p4"]
    assert [l["id"] for l in lessons if l["berth"] == "Q"] == ["q0", "q1", "q2", "q3", "q4", "q5"] and [l["id"] for l in lessons][-12:-6] == ["q0", "q1", "q2", "q3", "q4", "q5"]
    assert [l["id"] for l in lessons if l["berth"] == "R"] == ["r0", "r1", "r2", "r3", "r4", "r5"] and [l["id"] for l in lessons][-6:] == ["r0", "r1", "r2", "r3", "r4", "r5"]
    assert len({l["id"] for l in lessons}) == len(lessons), "every lesson id is unique, Berth L starts at l8 after Berth A's l0 to l7"
    for l in lessons:
        for c in l["checks"]:
            assert c["n"] == 4 and 0 <= c["a"] < 4, l["id"]
        spread = {c["a"] for c in l["checks"]}
        assert len(l["checks"]) < 2 or len(spread) > 1, ("answers all in one position", l["id"])
    pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{tag}-start.png")
    for li, l in enumerate(lessons):
        assert pg.inner_text(".head .label").upper().startswith(f"DOCK {l['dock']+1} · BERTH {l['berth']} · LESSON {l['pos']+1} OF {l['n']}"), pg.inner_text(".head .label")
        assert "current" in pg.get_attribute(f'.picker button[data-berth="{l["berth"]}"]', "class")
        assert "sel" in pg.get_attribute(f'.dock[data-dock="{l["dock"]}"]', "class") and pg.locator(".picker button").count() == (11 if l["dock"] == 1 else 7), ("the rail shows the berths of the lesson's dock", l["id"])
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

DAYK = "(n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); })"

def finish_l0(pg):
    pg.click('.berth[data-id="l0"]')
    pg.click("#bNext")
    l0 = pg.evaluate("(l => ({checks: l.checks.map(c => c.a), drills: l.drills.map(d => d.a)}))(ENROLLE.LESSONS[0])")
    for a in l0["checks"]:
        pg.keyboard.press(str(a + 1)); pg.click("#bNext")
    for d in l0["drills"]:
        pg.type("#typeIn", d); pg.click("#bNext")

def loop_check(pg, w, h, first):
    tag = f"{w}x{h} loop"
    pg.evaluate("localStorage.clear()"); pg.reload()
    st = pg.evaluate("ENROLLE.state()")
    assert st["rewards"] == [] and st["firstFix"] == "" and st["streak"] == 0, ("a fresh lab has no pennants and no first repair yet", st)
    assert "first repair" not in pg.inner_text("#bayText").lower() and "Welcome back" not in pg.inner_text("#helperText"), "no daily repair offer without repairs"
    y1 = pg.evaluate(DAYK + "(1)")
    old = {"done": {}, "plates": 40, "streak": 2, "lastDay": y1, "mistakes": ["l0:0", "l0:1"], "theme": "drafting", "current": "l0"}
    pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", old); pg.reload()
    st = pg.evaluate("ENROLLE.state()")
    assert st["rewards"] == [] and st["firstFix"] == "" and st["sound"] is False, ("an old save loads with the new fields at their defaults", st)
    assert "2 repairs wait in the bay" in pg.inner_text("#helperText") and "15 extra plates" in pg.inner_text("#helperText"), "Brindle offers the first repair of the day on arrival"
    assert "The first repair today earns 15 extra plates." in pg.inner_text("#bayText"), "the Repair bay shows the daily offer"
    assert pg.get_attribute("#sStreak", "class") in (None, ""), "no streak pop on load"
    assert "Next pennant at 3 days" in pg.evaluate("document.getElementById('sStreak').parentNode.title"), "the streak tells when the next pennant comes"
    overflow(pg, tag + " offer")
    pg.click("#bRepair"); pg.click("#bNext")
    c0 = pg.evaluate("ENROLLE.run().lesson.checks[0].a")
    pg.click(f'.opt[data-i="{(c0 + 1) % 4}"]')
    assert pg.evaluate("ENROLLE.state().firstFix") == "" and pg.evaluate("ENROLLE.state().plates") == 40, "a wrong first try earns no daily bonus"
    pg.click(f'.opt[data-i="{c0}"]')
    assert pg.evaluate("ENROLLE.state().firstFix") == "" and pg.evaluate("ENROLLE.state().plates") == 45, "right on the second try: 5 plates, still no daily bonus"
    pg.click("#bNext")
    c1 = pg.evaluate("ENROLLE.run().lesson.checks[1].a")
    pg.keyboard.press(str(c1 + 1))
    st = pg.evaluate("ENROLLE.state()")
    assert st["plates"] == 45 + 10 + 15 and st["firstFix"] == pg.evaluate(DAYK + "(0)"), ("the first repair right on the first try earns 15 extra plates", st["plates"])
    assert "First repair of the day" in pg.inner_text("#helperText"), "Brindle names the daily bonus"
    assert "Pockle shows them first too" in pg.inner_text("#bayText"), "the offer leaves the bay once it is taken"
    pg.click("#bNext")
    st = pg.evaluate("ENROLLE.state()")
    assert st["streak"] == 3 and st["rewards"] == [3] and st["plates"] == 70 + 30, ("day 3 pays a bronze pennant", st)
    assert "bronze pennant and 30 plates" in pg.inner_text(".body .prize") and "Next one at 7 days" in pg.inner_text("#helperText"), "the done screen and Brindle show the pennant"
    assert pg.get_attribute("#sStreak", "class") == "pop" and pg.evaluate("getComputedStyle(document.getElementById('sStreak')).animationName") == "pop", "the streak number pops"
    pr = pg.evaluate("(() => { const p = document.querySelector('.body .prize').getBoundingClientRect(), b = document.querySelector('.body').getBoundingClientRect(); return p.right <= b.right + 1 && p.height < 60; })()")
    assert pr, ("the pennant line fits", tag)
    overflow(pg, tag + " pennant")
    pg.wait_for_timeout(1000); pg.screenshot(path=f"{shots}/{w}x{h}-pennant.png")
    pg.evaluate("s => { const x = JSON.parse(localStorage.getItem('enrolle.v1')); x.mistakes = ['l1:0']; localStorage.setItem('enrolle.v1', JSON.stringify(x)); }", None); pg.reload()
    assert "Welcome back" not in pg.inner_text("#helperText") and "first repair" not in pg.inner_text("#bayText").lower(), "the daily offer comes once a day"
    p0 = pg.evaluate("ENROLLE.state().plates")
    pg.click("#bRepair"); pg.click("#bNext")
    pg.keyboard.press(str(pg.evaluate("ENROLLE.run().lesson.checks[0].a") + 1))
    assert pg.evaluate("ENROLLE.state().plates") == p0 + 10, "a second repair the same day earns only its usual plates"
    pg.click("#bNext")
    assert pg.locator(".body .prize").count() == 0 and pg.evaluate("ENROLLE.state().streak") == 3, "the same day pays no second pennant"
    base = None
    for streak, last, rew, want_streak, want_rew, word, gain in [(6, 3, [3], 1, [], None, 0), (6, 1, [3], 7, [3, 7], "silver pennant", 70), (13, 1, [3, 7], 14, [3, 7, 14], "gold pennant", 140), (20, 1, [3, 7, 14], 21, [3, 7, 14, 21], "new stripe", 70), (2, 1, [3], 3, [3], None, 0)]:
        s = {"done": {}, "plates": 0, "streak": streak, "lastDay": pg.evaluate(DAYK + f"({last})"), "mistakes": [], "theme": "drafting", "current": "l0", "rewards": rew}
        pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", s); pg.reload()
        finish_l0(pg)
        st = pg.evaluate("ENROLLE.state()")
        assert st["streak"] == want_streak and st["rewards"] == want_rew, ("streak and pennants", streak, last, st["streak"], st["rewards"])
        if base is None:
            base = st["plates"]
        assert st["plates"] == base + gain, ("pennant plates", streak, st["plates"], base, gain)
        if word:
            assert word in pg.inner_text(".body .prize"), (word, tag)
            assert f"Next pennant at {[7, 14, 21, 28][[3, 7, 14, 21].index(want_streak)]} days" in pg.evaluate("document.getElementById('sStreak').parentNode.title"), ("next pennant", want_streak)
        else:
            assert pg.locator(".body .prize").count() == 0, ("no pennant", streak, last)
    pg.emulate_media(reduced_motion="reduce")
    s = {"done": {}, "plates": 0, "streak": 2, "lastDay": y1, "mistakes": [], "theme": "drafting", "current": "l0"}
    pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", s); pg.reload()
    finish_l0(pg)
    assert pg.evaluate("getComputedStyle(document.getElementById('sStreak')).animationName") == "none", "no pop under reduced motion"
    pg.emulate_media(reduced_motion="no-preference")
    pg.click("#bReset"); pg.click("#bReset")
    st = pg.evaluate("ENROLLE.state()")
    assert st["rewards"] == [] and st["firstFix"] == "" and st["streak"] == 0, "Reset clears pennants and the daily offer"


def dock_check(pg, w, h, first):
    tag = f"{w}x{h} docks"
    pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(300)
    assert pg.locator("button.dock").count() == 5 and "sel" in pg.get_attribute('.dock[data-dock="0"]', "class") and pg.get_attribute('.dock[data-dock="0"]', "aria-pressed") == "true", ("five dock buttons, Dock 1 shown first", tag)
    guide = {2: ["Configure endpoint security", "Manage device updates"], 3: ["Deploy and update apps", "Plan and implement app protection and app configuration policies"], 4: ["Automate management tasks", "Monitor and optimize health"]}
    for theme in (["drafting", "orbital", "vellum"] if first else ["drafting"]):
        pg.click(f'#themes button[data-t="{theme}"]')
        for di, subs in guide.items():
            pg.click(f'.dock[data-dock="{di}"]')
            rail = pg.inner_text("#berths")
            assert f"DOCK {di + 1} · BEING BUILT" in rail.upper() and all(t in rail for t in subs) and pg.locator("#berths .berth.locked").count() == len(subs), ("the dock shows its study guide parts", di, tag)
            assert pg.locator("#berths .picker").count() == 0 and pg.locator("#bExam").count() == 0 and pg.locator("#berths button.berth").count() == 0, ("nothing to start in a dock that is not built", di, tag)
            assert "sel" in pg.get_attribute(f'.dock[data-dock="{di}"]', "class") and "sel" not in pg.get_attribute('.dock[data-dock="0"]', "class") and pg.get_attribute(f'.dock[data-dock="{di}"]', "aria-pressed") == "true", ("only the chosen dock is marked", di, tag)
            fit = pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('.dock .n, .dock .t, #berths .berth, #berths .dnote, #bDock1')].every(e => e.scrollWidth <= e.clientWidth + 1); })()")
            assert fit, ("the dock strip and the rail fit with nothing cut", di, tag)
            overflow(pg, f"{tag} {theme} dock{di + 1}")
            if di == 2:
                pg.wait_for_timeout(300); pg.screenshot(path=f"{shots}/{w}x{h}-dock3-{theme}.png")
        pg.click('.dock[data-dock="1"]')
        rail = pg.inner_text("#berths")
        assert "DOCK 2 · BERTHS" in rail.upper() and "BERTH H · WINDOWS AUTOPILOT" in rail.upper() and "DOCK 2 · STILL TO COME" in rail.upper(), ("Dock 2 shows Berth H and what is still to come", tag)
        assert pg.locator(".picker button").count() == 11 and pg.is_disabled('.picker button[data-berth="R"]') and pg.is_disabled('.picker button[data-berth="Q"]') and pg.is_disabled('.picker button[data-berth="P"]') and pg.is_disabled('.picker button[data-berth="H"]') and pg.is_disabled('.picker button[data-berth="I"]') and pg.is_disabled('.picker button[data-berth="J"]') and pg.is_disabled('.picker button[data-berth="K"]') and pg.is_disabled('.picker button[data-berth="L"]') and pg.is_disabled('.picker button[data-berth="M"]') and pg.is_disabled('.picker button[data-berth="N"]') and pg.is_disabled('.picker button[data-berth="O"]') and pg.locator("#berths button.berth").count() == 6 and pg.locator("#berths button.berth:not([disabled])").count() == 0, ("Berth H is locked in a fresh lab", tag)
        assert "BERTH H OPENS WHEN BERTH G OF DOCK 1 IS DONE." in rail.upper(), ("the rail says when Berth H opens", tag)
        assert pg.locator("#bExam").count() == 0 and "DOCK 1 EXAM" not in rail.upper(), ("the Dock 1 exam stays on Dock 1", tag)
        assert pg.inner_text("#planName") == "Schooner HY-08", ("the build sheet shows the Dock 2 ship", tag)
        fit = pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('.dock .n, .dock .t, #berths .berth, #berths .later, #berths .label')].every(e => e.scrollWidth <= e.clientWidth + 1); })()")
        assert fit, ("the Dock 2 rail fits with nothing cut", tag)
        overflow(pg, f"{tag} {theme} dock2")
        pg.wait_for_timeout(300); pg.screenshot(path=f"{shots}/{w}x{h}-dock2-{theme}.png")
        assert pg.inner_text(".head .label").upper().startswith("DOCK 1 · BERTH A"), ("looking at Dock 2 does not change the lesson", tag)
        pg.click('.dock[data-dock="4"]')
        assert pg.inner_text(".head .label").upper().startswith("DOCK 1 · BERTH A"), ("the lesson on the stage does not change", tag)
        pg.click("#bDock1")
        assert pg.locator("#berths .picker").count() == 1 and "sel" in pg.get_attribute('.dock[data-dock="0"]', "class"), ("Back to Dock 1 shows its berths again", tag)
    pg.click('#themes button[data-t="drafting"]')
    pg.click('.dock[data-dock="2"]')
    pg.click("#bNext")
    a = pg.evaluate("ENROLLE.run().lesson.checks[0].a")
    pg.keyboard.press(str(a + 1))
    assert "sel" in pg.get_attribute('.dock[data-dock="2"]', "class") and pg.locator("#berths .picker").count() == 0, ("answering a check keeps the dock view", tag)
    pg.click('.dock[data-dock="0"]')
    pg.click('.berth[data-id="l0"]')
    assert pg.locator("#berths .picker").count() == 1, ("starting a lesson shows Dock 1", tag)
    pg.click('.dock[data-dock="3"]')
    pg.reload(); pg.wait_for_timeout(300)
    assert "sel" in pg.get_attribute('.dock[data-dock="0"]', "class") and pg.locator("#berths .picker").count() == 1, ("a reload opens on Dock 1", tag)
    st = pg.evaluate("Object.keys(ENROLLE.state()).sort().join()")
    assert "dock" not in st.lower(), ("the dock view is not saved in enrolle.v1", st)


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
    pg.wait_for_function("document.getElementById('bSound').textContent === 'Sound on'", timeout=3000)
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
            assert "sel" in pg.get_attribute('.dock[data-dock="1"]', "class") and pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH R"), "a reload after the last lesson opens on its dock"
            pg.click('.dock[data-dock="0"]')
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
            hs = {"done": {l: True for l in pg.evaluate("ENROLLE.LESSONS.filter(l => !l.berth.dock).map(l => l.id)")}, "plates": 900, "streak": 1, "lastDay": "2026-12-1", "mistakes": [], "theme": "drafting", "current": "h0"}
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", hs)
            pg.reload(); pg.wait_for_timeout(300)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH H · LESSON 1 OF 6") and "sel" in pg.get_attribute('.dock[data-dock="1"]', "class"), "a save on h0 opens Dock 2"
            assert pg.inner_text("#planName") == "Schooner HY-08" and pg.locator(".picker button").count() == 11 and pg.is_disabled('.picker button[data-berth="I"]') and pg.is_disabled('.picker button[data-berth="J"]') and pg.is_disabled('.picker button[data-berth="K"]') and pg.is_disabled('.picker button[data-berth="L"]'), "Berths I, J, K and L stay locked while Berth H is open"
            pg.click('.dock[data-dock="0"]')
            assert pg.locator(".picker button").count() == 7 and pg.locator("#bExam").count() == 1, "Dock 1 keeps its seven berths and its exam"
            pg.click('.dock[data-dock="1"]')
            pg.click("#bNext"); pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'h0').checks[0].a") + 1)); pg.click("#bNext")
            pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'h0').checks[1].a") + 1)); pg.click("#bNext")
            pg.type("#typeIn", "Deployment Profile"); assert pg.is_enabled("#bNext"); pg.click("#bNext")
            pg.type("#typeIn", "device preparation profile"); assert pg.is_disabled("#bNext"), "device preparation uses a policy, not a profile"
            pg.fill("#typeIn", ""); pg.type("#typeIn", "Device preparation policy"); assert pg.is_enabled("#bNext")
            assert pg.is_disabled('.berth[data-id="h3"]'), "h3 stays locked until h2 is done"
            pg.evaluate("(() => { const s = ENROLLE.state(); ['h0','h1','h2'].forEach(k => s.done[k] = true); localStorage.setItem('enrolle.v1', JSON.stringify(s)); })()")
            pg.reload(); pg.wait_for_timeout(300)
            pg.click('.berth[data-id="h2"]')
            pg.click("#bNext")
            wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'h2').checks[0].a") + 2) % 4
            pg.click(f'.opt[data-i="{wrong}"]')
            assert "Not this one" in pg.inner_text(".note") and "h2:0" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth H goes to the Repair bay"
            pg.click('.berth[data-id="h3"]')
            pg.click("#bNext"); pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'h3').checks[0].a") + 1)); pg.click("#bNext")
            pg.keyboard.press(str(pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'h3').checks[1].a") + 1)); pg.click("#bNext")
            pg.type("#typeIn", "HY-SERIAL"); assert pg.is_disabled("#bNext"), "a macro needs its percent signs"
            pg.fill("#typeIn", ""); pg.type("#typeIn", "hy-%serial%"); assert pg.is_enabled("#bNext"); pg.click("#bNext")
            pg.type("#typeIn", "YARD-%RAND3%"); assert pg.is_disabled("#bNext"), "%RAND:x% needs its colon"
            pg.fill("#typeIn", ""); pg.type("#typeIn", "YARD-%RAND:3%"); assert pg.is_enabled("#bNext")
            hl = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'H').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "h5" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in hl), hl
            assert len({a for x in hl for a in x[3]}) == 4, "Berth H answers use all four positions"
            pg.screenshot(path=f"{shots}/{w}x{h}-h3-typed.png")
            st = pg.evaluate("ENROLLE.state()")
            st["done"].update({k: True for k in ["h0", "h1", "h2", "h3", "h4", "h5"]}); st["current"] = "i0"
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", st)
            pg.reload(); pg.wait_for_timeout(300)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH I · LESSON 1 OF 6") and pg.inner_text("#planName") == "Brigantine HY-09", "a save on i0 opens Berth I with its ship"
            rail = pg.inner_text("#berths").upper()
            assert "BERTH I · WINDOWS 11 AND BACKUP" in rail and "DOCK 2 · STILL TO COME" in rail, rail
            assert pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('#berths .berth, #berths .label, .picker button')].every(e => e.scrollWidth <= e.clientWidth + 1); })()"), "the Berth I rail fits with nothing cut"
            pg.screenshot(path=f"{shots}/{w}x{h}-i0-brief.png")
            for ln, typed in [("i0", [("Work from anywhere", True), ("Endpoint analytics", True)]), ("i1", [("Feature update to deploy", True), ("feature update profile", False), ("Feature update policy", True)]), ("i2", [("When a device is not capable of running Windows 11", False), ("When a device isn’t capable of running Windows 11", True), ("Feature update deferral period", False), ("Feature update deferral period (days)", True)]), ("i3", [("Enable Windows backup", True), ("Sync settings", False), ("Sync your settings", True)]), ("i4", [("Devices > Enrollment", True), ("Microsoft Entra hybrid joined", False), ("Microsoft Entra joined", True)])]:
                pg.click(f'.berth[data-id="{ln}"]')
                pg.click("#bNext")
                for c in range(2):
                    if ln == "i4" and c == 1:
                        wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'i4').checks[1].a") + 1) % 4
                        pg.click(f'.opt[data-i="{wrong}"]')
                        assert "Not this one" in pg.inner_text(".note") and "i4:1" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth I goes to the Repair bay"
                    pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === '{ln}').checks[{c}].a") + 1)); pg.click("#bNext")
                for t, ok in typed:
                    pg.fill("#typeIn", ""); pg.type("#typeIn", t)
                    assert pg.is_enabled("#bNext") == ok, (ln, t, ok)
                    if ok:
                        pg.click("#bNext")
                overflow(pg, f"{w}x{h} {ln} done")
            if (w, h) == (1440, 900):
                pg.screenshot(path=f"{shots}/{w}x{h}-i4-done.png")
            il = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'I').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "i5" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in il), il
            assert len({a for x in il for a in x[3]}) == 4, "Berth I answers use all four positions"
            assert pg.evaluate("!JSON.stringify(ENROLLE.LESSONS.filter(l => l.berth.id === 'I').map(l => [l.title, l.brief, l.checks, l.drills])).match(/Kaatje/i)"), "her name is nowhere in Berth I"
            st = pg.evaluate("ENROLLE.state()")
            st["done"].update({k: True for k in ["i0", "i1", "i2", "i3", "i4", "i5"]}); st["current"] = "j0"
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", st)
            pg.reload(); pg.wait_for_timeout(300)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH J · LESSON 1 OF 6") and pg.inner_text("#planName") == "Ketch HY-10", "a save on j0 opens Berth J with its ship"
            rail = pg.inner_text("#berths").upper()
            assert "BERTH J · WINDOWS 365 CLOUD PCS" in rail and "DOCK 2 · STILL TO COME" in rail and pg.locator(".picker button").count() == 11 and pg.is_disabled('.picker button[data-berth="K"]'), rail
            assert pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('#berths .berth, #berths .label, .picker button')].every(e => e.scrollWidth <= e.clientWidth + 1); })()"), "the Berth J rail fits with nothing cut"
            assert pg.is_disabled('.berth[data-id="j1"]'), "j1 stays locked until j0 is done"
            pg.screenshot(path=f"{shots}/{w}x{h}-j0-brief.png")
            for ln, typed in [("j0", [("Devices > Provision Cloud PCs > Provisioning policies", False), ("devices > provision cloud pcs > provisioning policies > create policy", True), ("provisioning profile", False), ("Provisioning policy", True)]), ("j1", [("Microsoft hosted network", True), ("Azure network connector", False), ("Azure network connection", True)]), ("j2", [("ANC", True), ("Azure network", False), ("Azure virtual network", True)]), ("j3", [("Gallery image", True), ("Own image", False), ("custom image", True)]), ("j4", [("Gen 2", False), ("Generation 2", True), ("Pro", False), ("Enterprise", True)])]:
                pg.click(f'.berth[data-id="{ln}"]')
                pg.click("#bNext")
                for c in range(2):
                    if ln == "j2" and c == 0:
                        wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'j2').checks[0].a") + 1) % 4
                        pg.click(f'.opt[data-i="{wrong}"]')
                        assert "Not this one" in pg.inner_text(".note") and "j2:0" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth J goes to the Repair bay"
                    pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === '{ln}').checks[{c}].a") + 1)); pg.click("#bNext")
                    if (w, h) == (1440, 900) and ln == "j1" and c == 0:
                        pg.screenshot(path=f"{shots}/{w}x{h}-j1-check.png")
                for t, ok in typed:
                    pg.fill("#typeIn", ""); pg.type("#typeIn", t)
                    assert pg.is_enabled("#bNext") == ok, (ln, t, ok)
                    if ok:
                        pg.click("#bNext")
                overflow(pg, f"{w}x{h} {ln} done")
                if ln == "j0":
                    pg.screenshot(path=f"{shots}/{w}x{h}-j0-done.png")
            jl = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'J').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "j5" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in jl), jl
            assert len({a for x in jl for a in x[3]}) == 4, "Berth J answers use all four positions"
            assert all(len(set(x[3])) > 1 for x in jl), "no Berth J lesson keeps its answers in one position"
            assert pg.evaluate("!JSON.stringify(ENROLLE.LESSONS.filter(l => l.berth.id === 'J').map(l => [l.title, l.brief, l.checks, l.drills])).match(/Kaatje/i)"), "her name is nowhere in Berth J"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'J' && l.id !== 'j5').every(l => (l.brief.match(/<tr><td>/g) || []).length <= 3)"), "every Berth J lesson teaches at most three facts"
            pg.click('.berth[data-id="j5"]'); pg.click("#bNext")
            for c in range(6):
                pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === 'j5').checks[{c}].a") + 1)); pg.click("#bNext")
            pg.wait_for_timeout(200)
            assert pg.evaluate("ENROLLE.state().done.j5"), "the Berth J inspection completes the ship"
            overflow(pg, f"{w}x{h} j5 done")
            pg.screenshot(path=f"{shots}/{w}x{h}-j5-done.png")
            st = pg.evaluate("ENROLLE.state()")
            st["done"].update({k: True for k in ["j0", "j1", "j2", "j3", "j4", "j5"]}); st["current"] = "k0"
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", st)
            pg.reload(); pg.wait_for_timeout(300)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH K · LESSON 1 OF 7") and pg.inner_text("#planName") == "Galleon HY-11", "a save on k0 opens Berth K with its ship"
            rail = pg.inner_text("#berths").upper()
            assert "BERTH K · WINDOWS PROFILES" in rail and "DOCK 2 · STILL TO COME" in rail and pg.locator(".picker button").count() == 11 and pg.is_disabled('.picker button[data-berth="L"]'), rail
            assert pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('#berths .berth, #berths .label, .picker button')].every(e => e.scrollWidth <= e.clientWidth + 1); })()"), "the Berth K rail fits with nothing cut"
            assert pg.is_disabled('.berth[data-id="k1"]'), "k1 stays locked until k0 is done"
            pg.screenshot(path=f"{shots}/{w}x{h}-k0-brief.png")
            for ln, typed in [("k0", [("Devices > Configuration > Create", False), ("devices > manage devices > configuration > create > new policy", True), ("Templates", False), ("settings catalog", True)]), ("k1", [("Administrative Template", False), ("Administrative Templates", True), ("upload", False), ("Import", True)]), ("k2", [("Import ADMX", True), ("ADMX", False), ("adml", True)]), ("k3", [("Windows.adml", False), ("Windows.admx", True), ("drop down", False), ("Combo box", True)]), ("k4", [("Devices > Group Policy analytics", False), ("Devices > Manage devices > Group Policy analytics", True), ("CSV", False), ("xml", True)]), ("k5", [("Convert", False), ("Migrate", True), ("Templates", False), ("Settings catalog", True)])]:
                pg.click(f'.berth[data-id="{ln}"]')
                pg.click("#bNext")
                for c in range(2):
                    if ln == "k3" and c == 0:
                        wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'k3').checks[0].a") + 1) % 4
                        pg.click(f'.opt[data-i="{wrong}"]')
                        assert "Not this one" in pg.inner_text(".note") and "k3:0" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth K goes to the Repair bay"
                    pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === '{ln}').checks[{c}].a") + 1)); pg.click("#bNext")
                    if ln in ("k3", "k4") and c == 0:
                        pg.screenshot(path=f"{shots}/{w}x{h}-{ln}-check.png")
                for t, ok in typed:
                    pg.fill("#typeIn", ""); pg.type("#typeIn", t)
                    assert pg.is_enabled("#bNext") == ok, (ln, t, ok)
                    if ok:
                        pg.click("#bNext")
                overflow(pg, f"{w}x{h} {ln} done")
            kl = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'K').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "k6" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in kl), kl
            assert len({a for x in kl for a in x[3]}) == 4, "Berth K answers use all four positions"
            assert all(len(set(x[3])) > 1 for x in kl), "no Berth K lesson keeps its answers in one position"
            assert pg.evaluate("!JSON.stringify(ENROLLE.LESSONS.filter(l => l.berth.id === 'K').map(l => [l.title, l.brief, l.checks, l.drills])).match(/Kaatje/i)"), "her name is nowhere in Berth K"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'K' && l.id !== 'k6').every(l => (l.brief.match(/<tr><td>/g) || []).length <= 3 && l.brief.startsWith('<p>Builds on'))"), "every Berth K lesson teaches at most three facts and says what it builds on"
            pg.click('.berth[data-id="k6"]'); pg.click("#bNext")
            for c in range(6):
                pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === 'k6').checks[{c}].a") + 1)); pg.click("#bNext")
            pg.wait_for_timeout(200)
            assert pg.evaluate("ENROLLE.state().done.k6"), "the Berth K inspection completes the ship"
            overflow(pg, f"{w}x{h} k6 done")
            pg.screenshot(path=f"{shots}/{w}x{h}-k6-done.png")
            st = pg.evaluate("ENROLLE.state()")
            st["current"] = "l8"
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", st)
            pg.reload(); pg.wait_for_timeout(300)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH L · LESSON 1 OF 5") and pg.inner_text("#planName") == "Carrack HY-12", "a save on l8 opens Berth L with its ship"
            rail = pg.inner_text("#berths").upper()
            assert "BERTH L · ANDROID AND APPLE PROFILES" in rail and "DOCK 2 · STILL TO COME" in rail and pg.locator(".picker button").count() == 11 and pg.is_disabled('.picker button[data-berth="M"]'), rail
            assert pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('#berths .berth, #berths .label, .picker button')].every(e => e.scrollWidth <= e.clientWidth + 1); })()"), "the Berth L rail fits with nothing cut"
            assert pg.is_disabled('.berth[data-id="l9"]'), "l9 stays locked until l8 is done"
            pg.screenshot(path=f"{shots}/{w}x{h}-l8-brief.png")
            for ln, typed in [("l8", [("iOS", False), ("ios/ipados", True), ("Templates", False), ("settings catalog", True)]), ("l9", [("Template", False), ("Templates", True), ("Work profile", False), ("personal profile", True)]), ("l10", [("Apple Configurator", True), ("Configurator", False), ("managed", False), ("Supervised", True)]), ("l11", [("mobileconfig", False), (".mobileconfig", True), ("Platform", False), ("deployment channel", True)])]:
                pg.click(f'.berth[data-id="{ln}"]')
                pg.click("#bNext")
                for c in range(2):
                    if ln == "l10" and c == 0:
                        wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'l10').checks[0].a") + 1) % 4
                        pg.click(f'.opt[data-i="{wrong}"]')
                        assert "Not this one" in pg.inner_text(".note") and "l10:0" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth L goes to the Repair bay"
                    pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === '{ln}').checks[{c}].a") + 1)); pg.click("#bNext")
                    if ln in ("l9", "l11") and c == 0:
                        pg.screenshot(path=f"{shots}/{w}x{h}-{ln}-check.png")
                for t, ok in typed:
                    pg.fill("#typeIn", ""); pg.type("#typeIn", t)
                    assert pg.is_enabled("#bNext") == ok, (ln, t, ok)
                    if ok:
                        pg.click("#bNext")
                overflow(pg, f"{w}x{h} {ln} done")
            ll = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'L').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "l12" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in ll), ll
            assert len({a for x in ll for a in x[3]}) == 4, "Berth L answers use all four positions"
            assert all(len(set(x[3])) > 1 for x in ll), "no Berth L lesson keeps its answers in one position"
            assert pg.evaluate("!JSON.stringify(ENROLLE.LESSONS.filter(l => l.berth.id === 'L').map(l => [l.title, l.brief, l.checks, l.drills])).match(/Kaatje/i)"), "her name is nowhere in Berth L"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'L' && l.id !== 'l12').every(l => (l.brief.match(/<tr><td>/g) || []).length <= 3 && l.brief.startsWith('<p>Builds on'))"), "every Berth L lesson teaches at most three facts and says what it builds on"
            pg.click('.berth[data-id="l12"]'); pg.click("#bNext")
            for c in range(6):
                pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === 'l12').checks[{c}].a") + 1)); pg.click("#bNext")
            pg.wait_for_timeout(200)
            assert pg.evaluate("ENROLLE.state().done.l12"), "the Berth L inspection completes the ship"
            overflow(pg, f"{w}x{h} l12 done")
            pg.screenshot(path=f"{shots}/{w}x{h}-l12-done.png")
            st = pg.evaluate("ENROLLE.state()")
            st["current"] = "m0"
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", st)
            pg.reload(); pg.wait_for_timeout(300)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH M · LESSON 1 OF 5") and pg.inner_text("#planName") == "Caravel HY-13", "a save on m0 opens Berth M with its ship"
            rail = pg.inner_text("#berths").upper()
            assert "BERTH M · TARGETING PROFILES" in rail and "DOCK 2 · STILL TO COME" in rail and pg.locator(".picker button").count() == 11 and pg.is_disabled('.picker button[data-berth="N"]'), rail
            assert pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('#berths .berth, #berths .label, .picker button, .dock .n, .dock .t')].every(e => e.scrollWidth <= e.clientWidth + 1); })()"), "the Berth M rail and the seven-letter picker fit with nothing cut"
            assert pg.is_disabled('.berth[data-id="m1"]'), "m1 stays locked until m0 is done"
            pg.screenshot(path=f"{shots}/{w}x{h}-m0-brief.png")
            for ln, typed in [("m0", [("Assignment filter", False), ("assignment filters", True), ("Managed devices", False), ("managed apps", True)]), ("m1", [("device.manufacturer -eq Microsoft", False), ('device.manufacturer -eq "Microsoft"', True), ("Include", False), ("exclude", True)]), ("m2", [("Windows Autopilot", False), ("windows autopilot device preparation", True), ("Microsoft 365 group", False), ("Security group", True)]), ("m3", [("Intune Provisioning", False), ("intune provisioning client", True), ("Dynamic", False), ("assigned", True)])]:
                pg.click(f'.berth[data-id="{ln}"]')
                pg.click("#bNext")
                for c in range(2):
                    if ln == "m3" and c == 0:
                        wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'm3').checks[0].a") + 1) % 4
                        pg.click(f'.opt[data-i="{wrong}"]')
                        assert "Not this one" in pg.inner_text(".note") and "m3:0" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth M goes to the Repair bay"
                    pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === '{ln}').checks[{c}].a") + 1)); pg.click("#bNext")
                    if ln in ("m1", "m3") and c == 0:
                        pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-{ln}-check.png")
                for t, ok in typed:
                    pg.fill("#typeIn", ""); pg.type("#typeIn", t)
                    assert pg.is_enabled("#bNext") == ok, (ln, t, ok)
                    if ok:
                        pg.click("#bNext")
                overflow(pg, f"{w}x{h} {ln} done")
            ml = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'M').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "m4" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in ml), ml
            assert len({a for x in ml for a in x[3]}) == 4, "Berth M answers use all four positions"
            assert all(len(set(x[3])) > 1 for x in ml), "no Berth M lesson keeps its answers in one position"
            assert pg.evaluate("!JSON.stringify(ENROLLE.LESSONS.filter(l => l.berth.id === 'M').map(l => [l.title, l.brief, l.checks, l.drills])).match(/Kaatje/i)"), "her name is nowhere in Berth M"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'M' && l.id !== 'm4').every(l => (l.brief.match(/<tr><td>/g) || []).length <= 3 && l.brief.startsWith('<p>Builds on'))"), "every Berth M lesson teaches at most three facts and says what it builds on"
            pg.click('.berth[data-id="m4"]'); pg.click("#bNext")
            for c in range(6):
                pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === 'm4').checks[{c}].a") + 1)); pg.click("#bNext")
            pg.wait_for_timeout(200)
            assert pg.evaluate("ENROLLE.state().done.m4"), "the Berth M inspection completes the ship"
            overflow(pg, f"{w}x{h} m4 done")
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-m4-done.png")
            st = pg.evaluate("ENROLLE.state()")
            st["current"] = "n0"
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", st)
            pg.reload(); pg.wait_for_timeout(300)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH N · LESSON 1 OF 5") and pg.inner_text("#planName") == "Yawl HY-14", "a save on n0 opens Berth N with its ship"
            rail = pg.inner_text("#berths").upper()
            assert "BERTH N · SPECIALTY DEVICES" in rail and "DOCK 2 · STILL TO COME" in rail and pg.locator(".picker button").count() == 11, rail
            assert pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('#berths .berth, #berths .label, .picker button, .dock .n, .dock .t')].every(e => e.scrollWidth <= e.clientWidth + 1); })()"), "the Berth N rail and the eight-letter picker fit with nothing cut"
            assert pg.is_disabled('.berth[data-id="n1"]'), "n1 stays locked until n0 is done"
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-n0-brief.png")
            for ln, typed in [("n0", [("MTR", False), ("mtr-", True), ("Self deploying", False), ("self-deploying", True)]), ("n1", [("devicePhysicalIds", False), ("device.devicephysicalids", True), ("exclude", False), ("Exclusion", True)]), ("n2", [("Windows Holographic", False), ("windows holographic for business", True), ("Windows 10", False), ("windows 10 and later", True)]), ("n3", [("OEM Config", False), ("oemconfig", True), ("Stage Now", False), ("stagenow", True)])]:
                pg.click(f'.berth[data-id="{ln}"]')
                pg.click("#bNext")
                for c in range(2):
                    if ln == "n1" and c == 1:
                        wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'n1').checks[1].a") + 1) % 4
                        pg.click(f'.opt[data-i="{wrong}"]')
                        assert "Not this one" in pg.inner_text(".note") and "n1:1" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth N goes to the Repair bay"
                    pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === '{ln}').checks[{c}].a") + 1)); pg.click("#bNext")
                    if ln in ("n1", "n3") and c == 0:
                        pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-{ln}-check.png")
                for t, ok in typed:
                    pg.fill("#typeIn", ""); pg.type("#typeIn", t)
                    assert pg.is_enabled("#bNext") == ok, (ln, t, ok)
                    if ok:
                        pg.click("#bNext")
                overflow(pg, f"{w}x{h} {ln} done")
            nl = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'N').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "n4" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in nl), nl
            assert len({a for x in nl for a in x[3]}) == 4, "Berth N answers use all four positions"
            assert all(len(set(x[3])) > 1 for x in nl), "no Berth N lesson keeps its answers in one position"
            assert pg.evaluate("!JSON.stringify(ENROLLE.LESSONS.filter(l => l.berth.id === 'N').map(l => [l.title, l.brief, l.checks, l.drills])).match(/Kaatje/i)"), "her name is nowhere in Berth N"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'N' && l.id !== 'n4').every(l => (l.brief.match(/<tr><td>/g) || []).length <= 3 && l.brief.startsWith('<p>Builds on'))"), "every Berth N lesson teaches at most three facts and says what it builds on"
            pg.click('.berth[data-id="n4"]'); pg.click("#bNext")
            for c in range(6):
                pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === 'n4').checks[{c}].a") + 1)); pg.click("#bNext")
            pg.wait_for_timeout(200)
            assert pg.evaluate("ENROLLE.state().done.n4"), "the Berth N inspection completes the ship"
            overflow(pg, f"{w}x{h} n4 done")
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-n4-done.png")
            assert pg.inner_text("#bNext").upper() == "NEXT BERTH", "after Berth N the done screen offers the next berth"
            st = pg.evaluate("ENROLLE.state()")
            st["current"] = "o0"
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", st)
            pg.reload(); pg.wait_for_timeout(300)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH O · LESSON 1 OF 6") and pg.inner_text("#planName") == "Xebec HY-15", "a save on o0 opens Berth O with its ship"
            rail = pg.inner_text("#berths").upper()
            assert "BERTH O · INTUNE SUITE TOOLS" in rail and "DOCK 2 · STILL TO COME" in rail and pg.locator(".picker button").count() == 11, rail
            assert pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('#berths .berth, #berths .label, .picker button, .dock .n, .dock .t')].every(e => e.scrollWidth <= e.clientWidth + 1); })()"), "the Berth O rail and the ten-letter picker fit with nothing cut"
            assert pg.evaluate("(() => { const b = [...document.querySelectorAll('.picker button')].map(x => x.getBoundingClientRect()), r = document.querySelector('.berths').getBoundingClientRect(); return b.every(x => Math.abs(x.top - b[0].top) < 1 && x.left >= r.left - 0.5 && x.right <= r.right + 0.5); })()"), "the eleven picker letters stay on one line inside the rail"
            assert pg.is_disabled('.berth[data-id="o1"]'), "o1 stays locked until o0 is done"
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-o0-brief.png")
            for ln, typed in [("o0", [("Endpoint Privilege", False), ("endpoint privilege management", True), ("elevation rules policy", False), ("Elevation settings policy", True)]), ("o1", [("Run elevated", False), ("run with elevated access", True), ("Auto", False), ("automatic", True)]), ("o2", [("Deny all", False), ("deny all requests", True), ("12", False), ("24", True)]), ("o3", [("Enterprise App Catalog", False), ("enterprise app catalog app", True), ("Win 32", False), ("win32", True)]), ("o4", [("Remote Help", False), ("enable remote help", True), ("Tenant admin", False), ("tenant administration", True)])]:
                pg.click(f'.berth[data-id="{ln}"]')
                pg.click("#bNext")
                for c in range(2):
                    if ln == "o2" and c == 0:
                        wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'o2').checks[0].a") + 1) % 4
                        pg.click(f'.opt[data-i="{wrong}"]')
                        assert "Not this one" in pg.inner_text(".note") and "o2:0" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth O goes to the Repair bay"
                    pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === '{ln}').checks[{c}].a") + 1)); pg.click("#bNext")
                    if ln in ("o1", "o4") and c == 0:
                        pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-{ln}-check.png")
                for t, ok in typed:
                    pg.fill("#typeIn", ""); pg.type("#typeIn", t)
                    assert pg.is_enabled("#bNext") == ok, (ln, t, ok)
                    if ok:
                        pg.click("#bNext")
                overflow(pg, f"{w}x{h} {ln} done")
                if ln == "o3":
                    pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-o3-done.png")
            ol = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'O').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "o5" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in ol), ol
            assert len({a for x in ol for a in x[3]}) == 4, "Berth O answers use all four positions"
            assert all(len(set(x[3])) > 1 for x in ol), "no Berth O lesson keeps its answers in one position"
            assert pg.evaluate("!JSON.stringify(ENROLLE.LESSONS.filter(l => l.berth.id === 'O').map(l => [l.title, l.brief, l.checks, l.drills])).match(/Kaatje/i)"), "her name is nowhere in Berth O"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'O' && l.id !== 'o5').every(l => (l.brief.match(/<tr><td>/g) || []).length <= 3 && l.brief.startsWith('<p>Builds on'))"), "every Berth O lesson teaches at most three facts and says what it builds on"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'O').every(l => l.checks.every(c => new Set(c.o).size === 4 && c.hint && c.why))"), "every Berth O check has four different options, a hint and a reason"
            pg.click('.berth[data-id="o5"]'); pg.click("#bNext")
            for c in range(6):
                pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === 'o5').checks[{c}].a") + 1)); pg.click("#bNext")
            pg.wait_for_timeout(200)
            assert pg.evaluate("ENROLLE.state().done.o5"), "the Berth O inspection completes the ship"
            assert "Xebec HY-15 is complete" in pg.inner_text("#stage"), "the done screen names the finished ship"
            assert pg.inner_text("#bNext").upper() == "NEXT BERTH", "after Berth O the done screen offers the next berth"
            overflow(pg, f"{w}x{h} o5 done")
            st = pg.evaluate("ENROLLE.state()")
            st["current"] = "p0"
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", st)
            pg.reload(); pg.wait_for_timeout(300)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH P · LESSON 1 OF 5") and pg.inner_text("#planName") == "Felucca HY-16", "a save on p0 opens Berth P with its ship"
            rail = pg.inner_text("#berths").upper()
            assert "BERTH P · CLOUD PKI" in rail and "DOCK 2 · STILL TO COME" in rail and pg.locator(".picker button").count() == 11, rail
            assert pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('#berths .berth, #berths .label, .picker button, .dock .n, .dock .t')].every(e => e.scrollWidth <= e.clientWidth + 1); })()"), "the Berth P rail and the ten-letter picker fit with nothing cut"
            assert pg.evaluate("(() => { const b = [...document.querySelectorAll('.picker button')].map(x => x.getBoundingClientRect()), r = document.querySelector('.berths').getBoundingClientRect(); return b.every(x => Math.abs(x.top - b[0].top) < 1 && x.left >= r.left - 0.5 && x.right <= r.right + 0.5); })()"), "the eleven picker letters stay on one line inside the rail"
            assert pg.is_disabled('.berth[data-id="p1"]'), "p1 stays locked until p0 is done"
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-p0-brief.png")
            for ln, typed in [("p0", [("Cloud PKI", False), ("microsoft cloud pki", True), ("issuing CA", False), ("Root CA", True)]), ("p1", [("Cloud PKI", False), ("tenant administration > cloud pki", True), ("20", False), ("25", True)]), ("p2", [("trusted certificate", False), ("Trusted certificate profile", True), ("SCEP URL", False), ("scep uri", True)]), ("p3", [("delete", False), ("Revoke", True), ("CLR", False), ("crl", True)])]:
                pg.click(f'.berth[data-id="{ln}"]')
                pg.click("#bNext")
                for c in range(2):
                    if ln == "p2" and c == 0:
                        wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'p2').checks[0].a") + 1) % 4
                        pg.click(f'.opt[data-i="{wrong}"]')
                        assert "Not this one" in pg.inner_text(".note") and "p2:0" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth P goes to the Repair bay"
                    pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === '{ln}').checks[{c}].a") + 1)); pg.click("#bNext")
                    if ln in ("p1", "p3") and c == 0:
                        pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-{ln}-check.png")
                for t, ok in typed:
                    pg.fill("#typeIn", ""); pg.type("#typeIn", t)
                    assert pg.is_enabled("#bNext") == ok, (ln, t, ok)
                    if ok:
                        pg.click("#bNext")
                overflow(pg, f"{w}x{h} {ln} done")
                if ln == "p2":
                    pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-p3-done.png")
            ol = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'P').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "p4" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in ol), ol
            assert len({a for x in ol for a in x[3]}) == 4, "Berth P answers use all four positions"
            assert all(len(set(x[3])) > 1 for x in ol), "no Berth P lesson keeps its answers in one position"
            assert pg.evaluate("!JSON.stringify(ENROLLE.LESSONS.filter(l => l.berth.id === 'P').map(l => [l.title, l.brief, l.checks, l.drills])).match(/Kaatje/i)"), "her name is nowhere in Berth P"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'P' && l.id !== 'p4').every(l => (l.brief.match(/<tr><td>/g) || []).length <= 3 && l.brief.startsWith('<p>Builds on'))"), "every Berth P lesson teaches at most three facts and says what it builds on"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'P').every(l => l.checks.every(c => new Set(c.o).size === 4 && c.hint && c.why))"), "every Berth P check has four different options, a hint and a reason"
            pg.click('.berth[data-id="p4"]'); pg.click("#bNext")
            for c in range(6):
                pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === 'p4').checks[{c}].a") + 1)); pg.click("#bNext")
            pg.wait_for_timeout(200)
            assert pg.evaluate("ENROLLE.state().done.p4"), "the Berth P inspection completes the ship"
            assert "Felucca HY-16 is complete" in pg.inner_text("#stage"), "the done screen names the finished ship"
            assert pg.inner_text("#bNext").upper() == "NEXT BERTH", "after Berth P the done screen offers the next berth"
            overflow(pg, f"{w}x{h} p4 done")
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-p4-done.png")
            st = pg.evaluate("ENROLLE.state()")
            st["current"] = "q0"
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", st)
            pg.reload(); pg.wait_for_timeout(300)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH Q · LESSON 1 OF 6") and pg.inner_text("#planName") == "Dhow HY-17", "a save on q0 opens Berth Q with its ship"
            rail = pg.inner_text("#berths").upper()
            assert "BERTH Q · TUNNEL FOR MAM" in rail and "DOCK 2 · STILL TO COME" in rail and pg.locator(".picker button").count() == 11, rail
            assert pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('#berths .berth, #berths .label, .picker button, .dock .n, .dock .t')].every(e => e.scrollWidth <= e.clientWidth + 1); })()"), "the Berth Q rail with six lessons and eleven letters fits with nothing cut"
            assert pg.evaluate("(() => { const b = [...document.querySelectorAll('.picker button')].map(x => x.getBoundingClientRect()), r = document.querySelector('.berths').getBoundingClientRect(); return b.every(x => Math.abs(x.top - b[0].top) < 1 && x.left >= r.left - 0.5 && x.right <= r.right + 0.5); })()"), "the eleven picker letters stay on one line inside the rail on Berth Q"
            assert pg.is_disabled('.berth[data-id="q1"]'), "q1 stays locked until q0 is done"
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-q0-brief.png")
            for ln, typed in [("q0", [("Tunnel Gateway", False), ("microsoft tunnel gateway", True), ("Server", False), ("site", True)]), ("q1", [("Microsoft Tunnel Gateway", False), ("tenant administration > microsoft tunnel gateway", True), ("./mstunnel-setup", False), ("MSTUNNEL-SETUP", True)]), ("q2", [("Intune Plan 2", False), ("microsoft intune plan 2", True), ("Company Portal", False), ("microsoft defender", True)]), ("q3", [("Apps > Configuration", False), ("apps > configuration > create > managed apps", True), ("Start Microsoft Tunnel", False), ("use microsoft tunnel vpn", True)]), ("q4", [("Health status", False), ("tenant administration > microsoft tunnel gateway > health status", True), ("10", False), ("5", True)])]:
                pg.click(f'.berth[data-id="{ln}"]')
                pg.click("#bNext")
                for c in range(2):
                    if ln == "q3" and c == 0:
                        wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'q3').checks[0].a") + 1) % 4
                        pg.click(f'.opt[data-i="{wrong}"]')
                        assert "Not this one" in pg.inner_text(".note") and "q3:0" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth Q goes to the Repair bay"
                    pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === '{ln}').checks[{c}].a") + 1)); pg.click("#bNext")
                    if ln in ("q1", "q3") and c == 0:
                        pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-{ln}-check.png")
                for t, ok in typed:
                    pg.fill("#typeIn", ""); pg.type("#typeIn", t)
                    assert pg.is_enabled("#bNext") == ok, (ln, t, ok)
                    if ok:
                        pg.click("#bNext")
                overflow(pg, f"{w}x{h} {ln} done")
                if ln == "q3":
                    pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-q3-done.png")
            ol = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'Q').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "q5" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in ol), ol
            assert len({a for x in ol for a in x[3]}) == 4, "Berth Q answers use all four positions"
            assert all(len(set(x[3])) > 1 for x in ol), "no Berth Q lesson keeps its answers in one position"
            assert pg.evaluate("!JSON.stringify(ENROLLE.LESSONS.filter(l => l.berth.id === 'Q').map(l => [l.title, l.brief, l.checks, l.drills])).match(/Kaatje/i)"), "her name is nowhere in Berth Q"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'Q' && l.id !== 'q5').every(l => (l.brief.match(/<tr><td>/g) || []).length <= 3 && l.brief.startsWith('<p>Builds on'))"), "every Berth Q lesson teaches at most three facts and says what it builds on"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'Q').every(l => l.checks.every(c => new Set(c.o).size === 4 && c.hint && c.why))"), "every Berth Q check has four different options, a hint and a reason"
            pg.click('.berth[data-id="q5"]'); pg.click("#bNext")
            for c in range(6):
                pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === 'q5').checks[{c}].a") + 1)); pg.click("#bNext")
            pg.wait_for_timeout(200)
            assert pg.evaluate("ENROLLE.state().done.q5"), "the Berth Q inspection completes the ship"
            assert "Dhow HY-17 is complete" in pg.inner_text("#stage"), "the done screen names the finished ship"
            assert pg.inner_text("#bNext").upper() == "NEXT BERTH", "after Berth Q the done screen offers the next berth"
            overflow(pg, f"{w}x{h} q5 done")
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-q5-done.png")
            pg.click("#bNext"); pg.wait_for_timeout(200)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH R · LESSON 1 OF 6") and pg.inner_text("#planName") == "Cog HY-18", "Next berth opens Berth R with its ship"
            rail = pg.inner_text("#berths").upper()
            assert "BERTH R · ADVANCED ANALYTICS" in rail and "DOCK 2 · STILL TO COME" in rail and pg.locator(".picker button").count() == 11, rail
            assert pg.evaluate("(() => { const r = document.querySelector('.berths'); return r.scrollHeight <= r.clientHeight + 1 && [...document.querySelectorAll('#berths .berth, #berths .label, .picker button, .dock .n, .dock .t')].every(e => e.scrollWidth <= e.clientWidth + 1); })()"), "the Berth R rail with six lessons and eleven letters fits with nothing cut"
            assert pg.evaluate("(() => { const b = [...document.querySelectorAll('.picker button')].map(x => x.getBoundingClientRect()), r = document.querySelector('.berths').getBoundingClientRect(); return b.every(x => Math.abs(x.top - b[0].top) < 1 && x.left >= r.left - 0.5 && x.right <= r.right + 0.5); })()"), "the eleven picker letters stay on one line inside the rail on Berth R"
            assert pg.is_disabled('.berth[data-id="r1"]'), "r1 stays locked until r0 is done"
            overflow(pg, f"{w}x{h} r0 brief")
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-r0-brief.png")
            for ln, typed in [("r0", [("Endpoint analytics", False), ("reports > endpoint analytics", True), ("24", False), ("48", True)]), ("r1", [("Reports > Endpoint analytics", False), ("reports > endpoint analytics > overview", True), ("Stop Errors", False), ("stop error restarts", True)]), ("r2", [("correlation groups", False), ("Device Correlation Groups", True), ("prevalence", False), ("prevalence rate", True)]), ("r3", [("Battery health", False), ("reports > endpoint analytics > battery health", True), ("Battery health", False), ("resource performance", True)]), ("r4", [("machine risk score", False), ("require the device to be at or under the machine risk score", True), ("Low", False), ("clear", True)])]:
                pg.click(f'.berth[data-id="{ln}"]')
                pg.click("#bNext")
                for c in range(2):
                    if ln == "r4" and c == 1:
                        wrong = (pg.evaluate("ENROLLE.LESSONS.find(l => l.id === 'r4').checks[1].a") + 1) % 4
                        pg.click(f'.opt[data-i="{wrong}"]')
                        assert "Not this one" in pg.inner_text(".note") and "r4:1" in pg.evaluate("ENROLLE.state().mistakes"), "a wrong pick in Berth R goes to the Repair bay"
                    pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === '{ln}').checks[{c}].a") + 1)); pg.click("#bNext")
                    if ln in ("r2", "r4") and c == 0:
                        overflow(pg, f"{w}x{h} {ln} check")
                        pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-{ln}-check.png")
                if ln == "r4":
                    overflow(pg, f"{w}x{h} r4 drill")
                    pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-r4-drill.png")
                for t, ok in typed:
                    pg.fill("#typeIn", ""); pg.type("#typeIn", t)
                    assert pg.is_enabled("#bNext") == ok, (ln, t, ok)
                    if ok:
                        pg.click("#bNext")
                overflow(pg, f"{w}x{h} {ln} done")
            ol = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'R').map(l => [l.id, l.checks.length, l.drills.map(d => d.show), l.checks.map(c => c.a)])")
            assert all((x[0] == "r5" and x[1] == 6 and x[2] == []) or (x[1] == 2 and x[2] == [True, False]) for x in ol), ol
            assert len({a for x in ol for a in x[3]}) == 4, "Berth R answers use all four positions"
            assert all(len(set(x[3])) > 1 for x in ol), "no Berth R lesson keeps its answers in one position"
            assert pg.evaluate("!JSON.stringify(ENROLLE.LESSONS.filter(l => l.berth.id === 'R').map(l => [l.title, l.brief, l.checks, l.drills])).match(/Kaatje/i)"), "her name is nowhere in Berth R"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'R' && l.id !== 'r5').every(l => (l.brief.match(/<tr><td>/g) || []).length <= 3 && l.brief.startsWith('<p>Builds on'))"), "every Berth R lesson teaches at most three facts and says what it builds on"
            assert pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'R').every(l => l.checks.every(c => new Set(c.o).size === 4 && c.hint && c.why))"), "every Berth R check has four different options, a hint and a reason"
            facts = pg.evaluate("ENROLLE.LESSONS.filter(l => l.berth.id === 'R').map(l => l.brief + JSON.stringify(l.checks)).join(' ')")
            for f in ["additional subscription</strong> on top of Microsoft Intune Plan 1 or Plan 2", "48 hours", "onboarded to endpoint analytics", "Reports &gt; Endpoint analytics &gt; Overview</code>, then the <strong>Anomalies</strong> tab", "Stop Error Restarts", "app version, driver update, OS version or device model", "percentage of affected devices", "medium and high</strong> severity", "Reports &gt; Endpoint analytics &gt; Battery health", "<strong>60%</strong>", "CPU and RAM", "Endpoint security &gt; Defender for Endpoint", "Connect Windows devices to Defender for Endpoint", "Require the device to be at or under the machine risk score", "Clear (most secure), Low, Medium, High (least secure)", "<strong>Low</strong> gives the best balance"]:
                assert f in facts, "the checked Learn fact is in Berth R: " + f
            assert "Last spring one driver update" in pg.evaluate("(q => STORY.find(x => x[0].test(q))[1])(ENROLLE.LESSONS.find(l => l.id === 'r2').checks[0].q)"), "Brindle tells a yard story on the anomaly checks"
            pg.click('.berth[data-id="r5"]'); pg.click("#bNext")
            for c in range(6):
                pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === 'r5').checks[{c}].a") + 1)); pg.click("#bNext")
            pg.wait_for_timeout(200)
            assert pg.evaluate("ENROLLE.state().done.r5"), "the Berth R inspection completes the ship"
            assert "Cog HY-18 is complete" in pg.inner_text("#stage"), "the done screen names the finished ship"
            assert pg.inner_text("#bNext").upper() == "START REPAIRS", "after the last built berth, with repairs waiting, the done screen offers the repairs instead of Berth A"
            overflow(pg, f"{w}x{h} r5 done")
            pg.wait_for_timeout(350); pg.screenshot(path=f"{shots}/{w}x{h}-r5-done.png")
            pg.click("#bNext"); pg.wait_for_timeout(200)
            assert "REPAIR" in pg.inner_text(".head .label").upper(), "Start repairs opens the Repair bay: " + pg.inner_text(".head .label")
            st = pg.evaluate("ENROLLE.state()")
            st["mistakes"] = []; st["current"] = "r5"
            pg.evaluate("s => localStorage.setItem('enrolle.v1', JSON.stringify(s))", st)
            pg.reload(); pg.wait_for_timeout(300)
            pg.click('.berth[data-id="r5"]'); pg.click("#bNext")
            for c in range(6):
                pg.keyboard.press(str(pg.evaluate(f"ENROLLE.LESSONS.find(l => l.id === 'r5').checks[{c}].a") + 1)); pg.click("#bNext")
            pg.wait_for_timeout(200)
            assert pg.inner_text("#bNext").upper() == "REVIEW BERTH R", "with no repairs, the last built berth offers a review of itself"
            pg.click("#bNext"); pg.wait_for_timeout(200)
            assert pg.inner_text(".head .label").upper().startswith("DOCK 2 · BERTH R · LESSON 1 OF 6"), "Review Berth R opens its first lesson"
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
            pg.click('.dock[data-dock="1"]')
            assert pg.is_disabled('.picker button[data-berth="H"]') and pg.is_disabled('.picker button[data-berth="I"]') and pg.is_disabled('.picker button[data-berth="J"]') and pg.is_disabled('.picker button[data-berth="K"]') and pg.is_disabled('.picker button[data-berth="L"]') and pg.is_disabled('.picker button[data-berth="M"]') and pg.is_disabled('.picker button[data-berth="N"]') and pg.is_disabled('.picker button[data-berth="O"]') and pg.is_disabled('.picker button[data-berth="P"]') and pg.is_disabled('.picker button[data-berth="Q"]') and pg.is_disabled('.picker button[data-berth="R"]') and pg.locator("#berths button.berth:not([disabled])").count() == 0, "Reset locks Berths H, I, J, K, L, M, N, O, P and Q too"
        ctx.close()
    for n, (w, h) in enumerate(SIZES):
        ctx = b.new_context(viewport={"width": w, "height": h})
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.goto(url)
        exam_check(pg, w, h, True)
        dock_check(pg, w, h, n == 0)
        life_check(pg, w, h, n == 0)
        loop_check(pg, w, h, n == 0)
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
