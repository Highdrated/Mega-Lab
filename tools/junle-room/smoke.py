import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
PORT = 8766
URL = f"http://127.0.0.1:{PORT}/labs/junle-room.html"
SHOTS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
fails = []


def check(name, ok, got=""):
    print(("ok   " if ok else "FAIL ") + name + ("" if ok else f"  -> {got}"))
    if not ok:
        fails.append(name)


def visible_rows(pg):
    return pg.evaluate("[...document.querySelectorAll('#home .row')].filter(r => r.offsetParent !== null).map(r => r.dataset.app)")


def shot(pg, name):
    if SHOTS:
        pg.screenshot(path=str(SHOTS / name))


srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in ((1440, 900), (390, 844)):
            errs, bad = [], []
            pg = b.new_page(viewport={"width": w, "height": h})
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("response", lambda r: bad.append(f"{r.status} {r.url[-50:]}") if r.status >= 400 and "127.0.0.1" in r.url else None)
            pg.goto(URL, wait_until="load")
            pg.wait_for_timeout(1500)
            tag = f"[{w}x{h}] "
            check(tag + "desk shows five rows", visible_rows(pg) == ["console", "contracts", "realm", "manual", "yard"], visible_rows(pg))
            greet = pg.inner_text("#h-greet")
            check(tag + "greeting starts with the castle day", greet.startswith("Day 1. "), greet)
            note = pg.inner_text("#h-note")
            check(tag + "desk note names the open ticket", note == "On the ledger: COMMISSION, for Veylin.", note)
            if w > 1000:
                shot(pg, "1-arrive.png")
            pg.evaluate("openApp('yard')")
            check(tag + "practice yard opens the six drills", visible_rows(pg) == ["yard", "terminal", "rehearse", "track", "mix", "scenarios", "tourney"], visible_rows(pg))
            pg.evaluate("openApp('yard')")
            check(tag + "practice yard folds away again", visible_rows(pg) == ["console", "contracts", "realm", "manual", "yard"], visible_rows(pg))
            pg.evaluate("openApp('realm')")
            pg.wait_for_timeout(900)
            check(tag + "map is shown", pg.evaluate("!document.querySelector('#realm').hidden && document.querySelector('#home').hidden"))
            check(tag + "map has four places", pg.locator("#realm .rplace").count() == 4)
            cc = pg.evaluate("document.querySelector('.rplace[data-p=castle]').className").split()
            check(tag + "castle is the current place", "rp-now" in cc and "rp-sel" in cc, cc)
            card = pg.inner_text("#realm .rcard")
            check(tag + "card shows the open ticket", "001 COMMISSION" in card and "Veylin" in card and "0 of 7 done" in card, card)
            pg.evaluate("document.querySelector('.rplace[data-p=hlm]').click()")
            card = pg.inner_text("#realm .rcard")
            check(tag + "far place is out of reach at the start", "Out of reach for now" in card and "007 REACH" in card, card)
            if w > 1000:
                shot(pg, "2-map-start.png")
            pg.evaluate("st.tk = 9; realmSel = 'ggr'; paintRealm()")
            cls = pg.evaluate("Object.fromEntries([...document.querySelectorAll('.rplace')].map(e => [e.dataset.p, [...e.classList].filter(c => ['rp-lit', 'rp-part', 'rp-now', 'rp-dark'].includes(c)).join(' ')]))")
            check(tag + "after nine tickets: castle lit, inn and bridge part done", cls == {"castle": "rp-lit", "hlm": "rp-part", "ggr": "rp-part", "bwa": "rp-now"}, cls)
            card = pg.inner_text("#realm .rcard")
            check(tag + "inn card points to the later ticket and the laptop", "011 LOST SCREEN" in card and "10.20.2.11" in card and "over SSH" in card, card)
            if w > 1000:
                shot(pg, "3-map-midway.png")
            pg.evaluate("st.tk = 12; realmSel = 'castle'; paintRealm()")
            dots = pg.evaluate("[...document.querySelectorAll('.rplace i')].map(e => { const r = e.getBoundingClientRect(); return Math.abs(r.width - r.height) < 1; })")
            check(tag + "lamps are round", all(dots), dots)
            check(tag + "after twelve tickets: every place lit", pg.locator("#realm .rplace.rp-lit").count() == 4)
            if w > 1000:
                shot(pg, "4-map-all-lit.png")
            pg.evaluate("st.tk = 0")
            pg.evaluate("document.querySelector('#scrbar').click()")
            check(tag + "desk button returns to the desk", pg.evaluate("!document.querySelector('#home').hidden && document.querySelector('#realm').hidden"))
            pg.evaluate("openApp('yard'); document.querySelector('#yard .row[data-app=terminal]').click()")
            pg.wait_for_timeout(1500)
            check(tag + "a drill still opens from the yard", pg.evaluate("!!document.querySelector('#appwrap iframe') && !document.querySelector('#appwrap').hidden"))
            check(tag + "no page errors", not errs, errs)
            check(tag + "no missing files", not bad, bad)
            pg.close()
        b.close()
finally:
    srv.terminate()

print("FAILED: " + ", ".join(fails) if fails else "ALL OK")
sys.exit(1 if fails else 0)
