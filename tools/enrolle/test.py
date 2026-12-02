import sys, json, os
from playwright.sync_api import sync_playwright
url = "file://" + os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "labs", "enrolle.html"))
os.makedirs("/tmp/enrolle-shots", exist_ok=True)
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width":1440,"height":900})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
    pg.goto(url)
    lessons = pg.evaluate("ENROLLE.LESSONS.map(l=>({id:l.id,checks:l.checks.map(c=>c.a),drills:l.drills.map(d=>d.a)}))")
    def overflow(tag):
        r = pg.evaluate("({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,sh:document.documentElement.scrollHeight,ch:document.documentElement.clientHeight,b:(()=>{const e=document.querySelector('.body');return [e.scrollHeight,e.clientHeight]})()})")
        if r["sw"]>r["cw"] or r["sh"]>r["ch"] or r["b"][0]>r["b"][1]+1: print("OVERFLOW", tag, r)
    pg.wait_for_timeout(400); pg.screenshot(path="/tmp/enrolle-shots/s1.png")
    for li,l in enumerate(lessons):
        overflow(l["id"]+" brief")
        if li==5: pg.wait_for_timeout(400); pg.screenshot(path="/tmp/enrolle-shots/s_brief5.png")
        pg.click("#bNext")
        for ci,a in enumerate(l["checks"]):
            overflow(f"{l['id']} check{ci}")
            if li==1 and ci==0:
                wrong = (a+1)%4
                pg.click(f'.opt[data-i="{wrong}"]')
                pg.click(f'.opt[data-i="{a}"]')
                pg.wait_for_timeout(400); pg.screenshot(path="/tmp/enrolle-shots/s2.png")
            else:
                pg.keyboard.press(str(a+1))
            assert pg.is_enabled("#bNext"), (l["id"],ci)
            pg.click("#bNext")
        for di,d in enumerate(l["drills"]):
            if li==6 and di==0:
                pg.type("#typeIn", d[:14]+"x")
                pg.wait_for_timeout(400); pg.screenshot(path="/tmp/enrolle-shots/s3.png")
                pg.fill("#typeIn","")
            pg.type("#typeIn", d.upper() if di==0 else d.replace('"','”'))
            assert pg.is_enabled("#bNext"), (l["id"],"drill",di)
            pg.click("#bNext")
        overflow(l["id"]+" done")
        if li==7: pg.wait_for_timeout(400); pg.screenshot(path="/tmp/enrolle-shots/s4.png")
        st = pg.evaluate("ENROLLE.state()")
        assert st["done"].get(l["id"]), l["id"]
        if li<7: pg.click("#bNext")
    st = pg.evaluate("ENROLLE.state()")
    print("state", json.dumps(st))
    assert st["mistakes"]==["l1:0"]
    pg.click("#bRepair"); pg.click("#bNext")
    pg.keyboard.press(str(lessons[1]["checks"][0]+1)); pg.click("#bNext")
    assert pg.evaluate("ENROLLE.state().mistakes.length")==0
    pg.click('#themes button[data-t="orbital"]'); pg.wait_for_timeout(400); pg.screenshot(path="/tmp/enrolle-shots/s5.png")
    pg.click("#bNext")
    pg.click('#themes button[data-t="vellum"]'); pg.wait_for_timeout(400); pg.screenshot(path="/tmp/enrolle-shots/s6.png")
    pg.reload()
    assert pg.evaluate("ENROLLE.state().plates")==st["plates"]+10
    pg.click("#bReset"); pg.click("#bReset")
    assert pg.evaluate("Object.keys(ENROLLE.state().done).length")==0
    for i in range(1,8):
        assert pg.is_disabled(f'.berth[data-id="l{i}"]')
    pg.click("#bNext"); pg.keyboard.press("1")
    pg.set_viewport_size({"width":1180,"height":720}); pg.wait_for_timeout(400); pg.screenshot(path="/tmp/enrolle-shots/s7.png")
    r = pg.evaluate("[document.documentElement.scrollWidth,document.documentElement.clientWidth,document.querySelector('.exam').scrollWidth,document.querySelector('.exam').clientWidth]"); print("1180", r)
    b.close()
assert not errs, errs
print("ALL OK")
