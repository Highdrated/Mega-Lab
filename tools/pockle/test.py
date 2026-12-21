import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORT = "8791"
URL = "http://127.0.0.1:" + PORT + "/labs/pockle.html"
srv = subprocess.Popen([sys.executable, "-m", "http.server", PORT, "-d", ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
errs = []


def play(pg):
    kind = pg.evaluate("R.cards[R.i].t || 'mc'")
    if pg.locator(".reveal").count():
        pg.click(".reveal")
    if kind == "mc":
        pg.click(".choice >> nth=0")
    elif kind == "fill":
        pg.click("#ch .chip >> nth=0")
    elif kind == "bug":
        pg.click("#pool .lrow >> nth=0")
    elif kind in ("build", "order"):
        pg.click("#howB")
    elif kind == "trace":
        for _ in range(pg.evaluate("R.cards[R.i].opts.length")):
            pg.click("#ch .chip >> nth=0")
            pg.wait_for_timeout(650)
    pg.wait_for_function("R.answered")
    return kind


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome") if os.path.exists("/opt/pw-browsers/chromium-1243/chrome-linux64/chrome") else p.chromium.launch()
        ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
        pg = ctx.new_page()
        pg.set_default_timeout(8000)
        pg.on("pageerror", lambda e: errs.append("pageerror " + str(e)))
        pg.on("console", lambda m: m.type == "error" and errs.append("console " + m.text))
        pg.on("response", lambda r: r.status >= 400 and errs.append("http %d %s" % (r.status, r.url)))
        pg.goto(URL)
        pg.evaluate("localStorage.clear()")
        pg.reload()
        assert not pg.is_disabled("#mixBtn"), "a first visit must have something to play"
        assert pg.evaluate("document.documentElement.scrollWidth") <= 390, "home scrolls sideways"
        assert pg.evaluate("document.querySelectorAll('input,textarea').length") == 0, "typing field on home"
        empty = pg.evaluate("POOL.length")
        oops = pg.evaluate("BANKS.find(b=>b.id==='junos-oops').cards.length")
        assert oops >= 95, "Juniper oopsies lost cards: %d" % oops
        assert pg.evaluate("LABSTATE.find(l=>l.b.id==='junos-oops').cards.length") >= oops, "Juniper oopsies are not all open on a first visit"

        assert pg.is_visible("#bring"), "a first visit must show the bring-my-progress card"
        assert not pg.is_visible("#bringSteps"), "bring steps start folded"
        pg.click("#howBring")
        assert "Send to phone" in pg.inner_text("#bringSteps"), "bring steps do not explain Send to phone"
        pg.click("#tryAllBtn")
        every = pg.evaluate("POOL.length")
        assert every == pg.evaluate("BANKS.reduce((n,b)=>n+b.cards.length,0)"), "every lab on must open every card"
        assert not pg.is_visible("#bring"), "bring card stays after opening every lab"
        assert pg.evaluate("dayLabs().length") == 3, "trying labs must not add warm-ups to Today's reviews"
        assert pg.evaluate("document.documentElement.scrollWidth") <= 390, "home scrolls sideways with every lab on"
        pg.reload()
        assert pg.evaluate("POOL.length") == every, "every lab switch is not remembered"
        pg.click("#allBtn")
        assert pg.evaluate("POOL.length") == empty, "switching every lab off does not close them"
        assert pg.is_visible("#bring"), "bring card does not come back"
        pg.evaluate("localStorage.clear()")
        pg.reload()

        for t in ("python", "subnet"):
            pg.click('nav.tabs button[data-tab="%s"]' % t)
            fr = pg.frame_locator("#pane-" + t)
            fr.locator("body").wait_for()
            pg.wait_for_timeout(600)
            assert len(fr.locator("body").inner_text()) > 80, "tab " + t + " is blank"
        pg.click('nav.tabs button[data-tab="review"]')

        for s in pg.evaluate("BANKS.map(b=>b.sample)"):
            for k, v in s.items():
                pg.evaluate("([k,v])=>localStorage.setItem(k,v)", [k, v])
        pg.reload()
        seeded = pg.evaluate("POOL.length")
        assert seeded > empty, "seeded lab progress unlocked nothing"
        for lid, got, want in pg.evaluate("LABSTATE.map(l=>[l.b.id,l.units.map(u=>u.id).sort(),l.b.sampleDone.slice().sort()])"):
            if lid not in ("junos-oops", "junle", "junos-lab") and got != want:
                errs.append("unlock mismatch " + lid)

        for key, val, lid, unit in (("meridian.v1", '{"les":{"l0-team":true,"l0-stack":true},"done":{}}', "meridian", "l0-stack"), ("syncle.v1", '{"v":1,"done":{"teamuser":{"recall":1},"paging":{"recall":1},"params":{"recall":1}}}', "syncle", "teams"), ("sleeple.v1", '{"done":{"fuel":true},"les":{}}', "sleeple", "fuel"), ("subnle-pocket-v1", '{"read":[6],"pathDone":[6]}', "subnle-pocket", "summary"), ("gitlab.v1", '{"v":1,"missionIdx":0,"toursDone":{"diff":true}}', "git-lab", "gd"), ("controle.v1", '{"ch":6,"daysDone":[1,2,3,4,5],"reached":6}', "controle", "d5"), ("enrolle.v1", '{"done":{"l0":true,"b0":true,"b1":true,"b2":true,"b3":true,"b4":true},"plates":6,"mistakes":[]}', "enrolle", "b1"), ("enrolle.v1", '{"done":{"l0":true,"e0":true,"e1":true,"e2":true,"e3":true,"e4":true,"e5":true},"plates":7,"mistakes":[]}', "enrolle", "e2"), ("enrolle.v1", '{"done":{"l0":true,"f0":true,"f1":true,"f2":true,"f3":true,"f4":true,"f5":true},"plates":8,"mistakes":[]}', "enrolle", "f2"), ("enrolle.v1", '{"done":{"l0":true,"g0":true,"g1":true,"g2":true,"g3":true,"g4":true,"g5":true},"plates":9,"mistakes":[]}', "enrolle", "g2"), ("enrolle.v1", '{"done":{"l0":true,"h0":true,"h1":true,"h2":true,"h3":true,"h4":true},"plates":10,"mistakes":[]}', "enrolle", "h2"), ("enrolle.v1", '{"done":{"l0":true,"i0":true,"i1":true,"i2":true,"i3":true,"i4":true},"plates":11,"mistakes":[]}', "enrolle", "i2"), ("enrolle.v1", '{"done":{"l0":true,"j0":true,"j1":true,"j2":true,"j3":true,"j4":true},"plates":12,"mistakes":[]}', "enrolle", "j2"), ("enrolle.v1", '{"done":{"l0":true,"k0":true,"k1":true,"k2":true,"k3":true,"k4":true,"k5":true},"plates":13,"mistakes":[]}', "enrolle", "k2"), ("enrolle.v1", '{"done":{"l0":true,"l8":true,"l9":true,"l10":true,"l11":true},"plates":14,"mistakes":[]}', "enrolle", "l2"), ("enrolle.v1", '{"done":{"l0":true,"m0":true,"m1":true,"m2":true,"m3":true},"plates":15,"mistakes":[]}', "enrolle", "m2"), ("enrolle.v1", '{"done":{"l0":true,"n0":true,"n1":true},"plates":16,"mistakes":[]}', "enrolle", "n1"), ("enrolle.v1", '{"done":{"l0":true,"n0":true,"n1":true,"n2":true,"n3":true},"plates":16,"mistakes":[]}', "enrolle", "n2"), ("enrolle.v1", '{"done":{"l0":true,"o0":true,"o1":true,"o2":true},"plates":17,"mistakes":[]}', "enrolle", "o1"), ("enrolle.v1", '{"done":{"l0":true,"o0":true,"o1":true,"o2":true,"o3":true,"o4":true},"plates":17,"mistakes":[]}', "enrolle", "o2"), ("enrolle.v1", '{"done":{"l0":true,"p0":true,"p1":true},"plates":18,"mistakes":[]}', "enrolle", "p1"), ("enrolle.v1", '{"done":{"l0":true,"p0":true,"p1":true,"p2":true,"p3":true},"plates":18,"mistakes":[]}', "enrolle", "p2"), ("enrolle.v1", '{"done":{"l0":true,"q0":true,"q1":true},"plates":19,"mistakes":[]}', "enrolle", "q1"), ("enrolle.v1", '{"done":{"l0":true,"q0":true,"q1":true,"q2":true,"q3":true},"plates":19,"mistakes":[]}', "enrolle", "q2")):
            pg.evaluate("([k,v])=>localStorage.setItem(k,v)", [key, val])
            pg.reload()
            if unit not in pg.evaluate("id=>LABSTATE.find(l=>l.b.id===id).units.map(u=>u.id)", lid):
                errs.append("progress in " + key + " does not unlock " + unit)
        pg.evaluate("localStorage.setItem('enrolle.v1', JSON.stringify({done:{l0:true}, plates:0, streak:0, lastDay:'', mistakes:['l1:0','l4:0','g6:3','l1:0','zz:9'], theme:'drafting', current:'l1'}))")
        pg.reload()
        rep = pg.evaluate("(() => { const L = LABSTATE.find(l => l.b.id === 'enrolle'), R = L.b.repair; return { ids: L.cards.slice(0, 3).map(c => c.id), u: L.cards.slice(0, 3).map(c => c.u + '|' + c.unitTitle), right: L.cards.slice(0, 3).map(c => c.o[c.a]), want: ['g6:3','l4:0','l1:0'].map(k => R[k][1][R[k][2]]), q: L.cards.slice(0, 3).map(c => c.q), wq: ['g6:3','l4:0','l1:0'].map(k => R[k][0]), n: L.cards.filter(c => c.unitTitle === 'Repair bay').length, why: L.cards[0].why, pool: POOL.filter(c => c.lab === 'enrolle' && c.unitTitle === 'Repair bay' && c.flagAt >= 1).length === 3 }; })()")
        if rep["n"] != 3 or len(set(rep["ids"])) != 3 or rep["right"] != rep["want"] or rep["q"] != rep["wq"] or not all(x == "oops|Repair bay" for x in rep["u"]) or "Repair bay of Enrolle" not in rep["why"] or not rep["pool"]:
            errs.append("Enrolle Repair bay mistakes are not three separate flagged cards, newest first, at the top of Enrolle in Pockle: %r" % rep)
        vid = pg.evaluate("(() => { const c = { q: 'x', o: ['a','b'], a: 1 }; return 'vigil:live:' + hash(c.code + '|' + c.o[c.a]) === 'vigil:live:' + hash((c.key || c.code) + '|' + c.o[c.a]); })()")
        if not vid:
            errs.append("a live card without a key no longer keeps its old id")
        pg.evaluate("localStorage.setItem('enrolle.v1', '{broken')")
        pg.reload()
        if pg.evaluate("LABSTATE.find(l => l.b.id === 'enrolle').cards.some(c => c.unitTitle === 'Repair bay')"):
            errs.append("a broken Enrolle save still makes Repair bay cards")
        pg.evaluate("OPEN_LABS.push(...BANKS.map(b=>b.id)); paintHome()")
        labs = pg.evaluate("LABSTATE.map(l=>[l.b.id,l.cards.length,l.b.cards.length])")
        seen = {}
        for i, (lid, n, total) in enumerate(labs):
            assert n >= total, lid + " does not show all its cards when open"
            pg.evaluate("i=>start('solo', LABSTATE[i].cards.slice(0, 6).concat(['fill','bug','build','order','trace'].map(t=>LABSTATE[i].cards.find(c=>c.t===t)).filter(Boolean)), LABSTATE[i].b.name)", i)
            while True:
                kind = play(pg)
                seen[kind] = seen.get(kind, 0) + 1
                assert pg.evaluate("document.documentElement.scrollWidth") <= 390, lid + " card scrolls sideways"
                last = pg.inner_text("#nextBtn") == "Finish"
                pg.click("#nextBtn")
                if last:
                    break
            assert pg.is_visible("#result"), lid + " shows no result"
            pg.click("#homeBtn")
            print("%-14s %4d cards  ok" % (lid, total))
        print("card kinds played:", seen)

        pg.click("#mixBtn")
        for _ in range(10):
            play(pg)
            pg.click("#nextBtn")
        assert pg.is_visible("#result"), "mix shows no result"
        pg.click("#homeBtn")
        pg.click("#sprintBtn")
        pg.click(".choice, .chip, .lrow >> nth=0")
        pg.click("#quitBtn")
        assert pg.is_visible("#result"), "sprint shows no result"
        pg.click("#homeBtn")
        for _ in range(3):
            pg.click("#themeBtn")
        b.close()
finally:
    srv.terminate()
print("ERRORS:" if errs else "ALL OK", *errs, sep="\n")
sys.exit(1 if errs else 0)
