import subprocess, time, sys
from playwright.sync_api import sync_playwright
ROOT = __file__.rsplit('/tools/', 1)[0]
srv = subprocess.Popen(['python3', '-m', 'http.server', '8766'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, cwd=ROOT); time.sleep(1)
errs = []; fails = []
def ok(c, t):
    print(('ok   ' if c else 'FAIL ') + t)
    if not c: fails.append(t)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 900})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://localhost:8766/labs/syncle.html'); pg.wait_for_timeout(500); pg.click('#splash'); pg.wait_for_timeout(1200)
        ok(pg.evaluate("document.querySelectorAll('#corridor .bg canvas').length") == 1, 'corridor art is one live canvas')
        ok(pg.evaluate("document.documentElement.innerHTML.indexOf('img/syncle')") == -1, 'no picture files are referenced')
        ok(pg.evaluate("!!document.getElementById('goRun')"), 'run card is on the corridor')
        pg.click('#runbtn'); pg.wait_for_timeout(300)
        ok(pg.evaluate("R.run.steps.map(s=>s.k).join()") == 'warm,learn,job,rush', 'first run plan is warm, learn, job, rush')
        for _ in range(40):
            if pg.evaluate("!!document.getElementById('drRun')"): break
            cmd = pg.evaluate("DRL.q[DRL.qi].cmd"); blank = pg.evaluate("DRL.stage===2")
            pg.focus('#drIn'); pg.keyboard.type(cmd, delay=1)
            if blank: pg.keyboard.press('Enter')
            pg.wait_for_timeout(1100 if blank else 400)
        ok(pg.evaluate("!!document.getElementById('drRun')"), 'warm up ends with CONTINUE RUN')
        pg.click('#drRun'); pg.wait_for_timeout(300)
        ok(pg.evaluate("R.view==='memory' && R.mem.id===MEMORIES[0].id && R.phase==='brief'"), 'step 2 opens the first memory on the short brief')
        ok(pg.evaluate("document.getElementById('pbody').innerText.split(/\\s+/).length") < 110, 'brief is under 110 words before typing')
        pg.evaluate("setPhase('recall')"); sol = pg.evaluate("R.mem.recallHints[3]")
        pg.focus('#cmd'); pg.keyboard.type(sol, delay=1); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
        ok(pg.evaluate("document.getElementById('syNext').textContent") == 'CONTINUE RUN', 'recall success offers CONTINUE RUN')
        pg.click('#syNext'); pg.wait_for_timeout(300)
        ok(pg.evaluate("!!R.mix && R.mix.length") in (1, 2, 3), 'step 3 is a short ticket mix')
        for _ in range(4):
            if not pg.evaluate("!!R.mix"): break
            for s in pg.evaluate("R.mix[R.pidx].d.sol||[R.mix[R.pidx].d.out]"):
                pg.focus('#cmd'); pg.keyboard.type(s, delay=1); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
            pg.wait_for_timeout(1700)
            if pg.evaluate("!!document.getElementById('syNext')"): break
        ok(pg.evaluate("document.getElementById('syNext')&&document.getElementById('syNext').textContent") == 'CONTINUE RUN', 'ticket mix ends with CONTINUE RUN')
        pg.click('#syNext'); pg.wait_for_timeout(400)
        ok(pg.evaluate("DRL.mode") == 'rush', 'step 4 is the rush')
        pg.evaluate("drRushOver(true)"); pg.wait_for_timeout(300)
        ok(pg.evaluate("!!document.getElementById('drRun')"), 'rush ends with CONTINUE RUN')
        pg.click('#drRun'); pg.wait_for_timeout(400)
        ok(pg.evaluate("S.run.streak") == 1 and pg.evaluate("S.run.last===dayKey()"), 'streak is 1 and today is marked')
        ok(pg.evaluate("document.getElementById('streak').textContent") == '1', 'header shows the streak')
        ok(pg.evaluate("R.run===null && document.getElementById('runbar').classList.contains('hide')"), 'run bar is gone after the run')
        pg.click('#rfOk'); pg.evaluate("runStart();R.run.steps.forEach(s=>{s.done=true});R.run.i=R.run.steps.length-1;runNext()"); pg.wait_for_timeout(200)
        ok(pg.evaluate("S.run.streak") == 1, 'a second run the same day does not add to the streak')
        pg.evaluate("closeOverlay();S.credits=450;rankPanel()")
        ok(pg.evaluate("[...document.querySelectorAll('.look')].filter(b=>!b.disabled).length") == 3, 'Adept has three corridor lights open')
        pg.evaluate("document.querySelector('.look[data-look=aurora]').click()")
        ok(pg.evaluate("R.hue") == 172, 'picking Aurora changes the corridor hue')
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.evaluate("closeOverlay();runStart()"); pg.wait_for_timeout(300)
        ok(pg.evaluate("document.documentElement.scrollWidth<=390"), 'run bar fits at 390 wide')
        b.close()
finally:
    srv.terminate()
ok(not errs, 'no page errors ' + str(errs[:2]))
print('ALL OK' if not fails else 'FAILED %d' % len(fails)); sys.exit(1 if fails else 0)
