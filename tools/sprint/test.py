import os, json
from playwright.sync_api import sync_playwright
url = "file://" + os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "labs", "sprint.html"))
shots = "/tmp/sprint-shots"
os.makedirs(shots, exist_ok=True)
errs, flags = [], []

def overflow(pg, tag):
    r = pg.evaluate("({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,sh:document.documentElement.scrollHeight,ch:document.documentElement.clientHeight})")
    if r["sw"] > r["cw"] or r["sh"] > r["ch"]:
        flags.append((tag, r))

def answer(pg, c, right=True):
    if c["t"] == "mc":
        sel = '.opts .opt[data-right="1"]' if right else '.opts .opt[data-right="0"]'
        pg.locator(sel).first.click()
    elif c["t"] == "order":
        if right:
            for i in range(len(c["s"])):
                pg.click(f'.pool .opt[data-step="{i}"]')
        else:
            pg.click(f'.pool .opt[data-step="{len(c["s"]) - 1}"]')
    else:
        a = c["a"][0] if isinstance(c["a"], list) else c["a"]
        if right:
            pg.type("#typeIn", a.upper())
        else:
            pg.type("#typeIn", "zzz"); pg.keyboard.press("Enter")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for n, (w, h) in enumerate([(1440, 900), (1280, 800), (1920, 1080)]):
        ctx = b.new_context(viewport={"width": w, "height": h})
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.goto(url)
        tag = f"{w}x{h}"
        cards = pg.evaluate("SPRINT.CARDS")
        if n == 0:
            ids = [c["id"] for c in cards]
            assert len(ids) == len(set(ids)), "duplicate card ids"
            for c in cards:
                assert c["x"] in ("ab", "sc", "md") and c["q"]
                if c["t"] == "mc": assert 0 <= c["a"] < len(c["o"]) and len(c["o"]) >= 3, c["id"]
                if c["t"] == "order": assert 3 <= len(c["s"]) <= 5 and len(set(c["s"])) == len(c["s"]), c["id"]
            for x in ("ab", "sc", "md"):
                for t in ("mc", "order"):
                    assert any(c["x"] == x and c["t"] == t for c in cards), (x, t)
            assert sum(c["t"] == "type" for c in cards) >= 20
        overflow(pg, tag + " home"); pg.screenshot(path=f"{shots}/{tag}-home.png")
        pg.keyboard.press("Enter")
        assert pg.evaluate("!!SPRINT.game()")
        pg.evaluate("SPRINT.game().t = 100000")
        todo = cards if n == 1 else [c for c in cards if c["t"] != "mc"] + cards[:25]
        seen = set()
        for c in todo:
            pg.evaluate("id => SPRINT.play(id)", c["id"])
            overflow(pg, f"{tag} {c['id']}")
            wrong = n == 0 and c["t"] not in seen
            seen.add(c["t"])
            before = pg.evaluate("SPRINT.game().score")
            answer(pg, c, not wrong)
            overflow(pg, f"{tag} {c['id']} answered")
            if wrong:
                assert pg.evaluate("SPRINT.game().combo") == 0
                assert pg.evaluate("SPRINT.game().score") == before
                assert c["id"] in pg.evaluate("SPRINT.state().miss")
                assert pg.evaluate("SPRINT.game().paused")
                pg.wait_for_selector("#bNext"); pg.wait_for_timeout(250)
                pg.screenshot(path=f"{shots}/{tag}-{c['t']}-wrong.png")
                pg.evaluate("id => SPRINT.play(id)", c["id"])
                answer(pg, c, True)
                assert c["id"] not in pg.evaluate("SPRINT.state().miss")
            else:
                assert pg.evaluate("SPRINT.game().score") > before, c["id"]
            if c["t"] != "mc" and c["id"] in (todo[0]["id"], [k for k in todo if k["t"] == "type"][0]["id"]):
                pg.wait_for_timeout(250); pg.screenshot(path=f"{shots}/{tag}-{c['t']}-right.png")
        if n == 0:
            pg.evaluate("SPRINT.play(SPRINT.CARDS.find(c => c.t === 'mc').id)")
            pg.keyboard.press("9")
            assert not pg.evaluate("SPRINT.game().paused")
        score = pg.evaluate("SPRINT.game().score")
        pg.evaluate("SPRINT.game().paused = false; SPRINT.game().t = 0.05")
        pg.wait_for_selector("#bAgain")
        assert pg.inner_text(".big") == str(score)
        assert pg.evaluate("SPRINT.state().best.all") == score
        overflow(pg, tag + " end"); pg.screenshot(path=f"{shots}/{tag}-end.png")
        pg.reload()
        assert pg.evaluate("SPRINT.state().best.all") == score and pg.evaluate("SPRINT.state().streak") == 1
        pg.click('.pick button[data-pick="md"]'); pg.click("#bStart")
        for _ in range(6):
            c = pg.evaluate("SPRINT.game().card")
            assert c["x"] == "md"
            answer(pg, c, True); pg.wait_for_timeout(700)
        pg.click('#themes button[data-t="orbital"]'); pg.wait_for_timeout(200); pg.screenshot(path=f"{shots}/{tag}-orbital.png")
        back = pg.evaluate("SPRINT.CARDS.filter(c => c.x === 'ab' && c.t === 'mc').slice(3, 6).map(c => c.id)")
        pg.evaluate("ids => { const o = JSON.parse(localStorage.getItem('sprint.v1')); o.miss = ids; o.pick = 'all'; localStorage.setItem('sprint.v1', JSON.stringify(o)); }", back)
        pg.reload(); pg.click("#bStart")
        first = []
        for _ in range(3):
            c = pg.evaluate("SPRINT.game().card")
            first.append(c["id"])
            answer(pg, c, True); pg.wait_for_timeout(700)
        assert sorted(first) == sorted(back), ("missed cards come back first", first, back)
        assert pg.evaluate("SPRINT.state().miss.length") == 0
        three = pg.evaluate("SPRINT.CARDS.find(c => c.t === 'mc' && c.o.length === 3).id")
        pg.evaluate("id => SPRINT.play(id)", three)
        assert pg.inner_text(".card .label").lower().endswith("keys 1 to 3"), pg.inner_text(".card .label")
        ctx.close()
    b.close()
for f in flags: print("OVERFLOW", f)
assert not errs, errs
assert not flags, f"{len(flags)} layout flags"
print("cards", len(cards))
print("ALL OK")
