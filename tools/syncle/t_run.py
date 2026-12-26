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
        pg.evaluate("closeOverlay();openMemory(MEMORIES[1]);setPhase('watch')"); pg.wait_for_timeout(300)
        n = pg.evaluate("R.mem.watch.length")
        ok(pg.evaluate("document.getElementById('playAll').textContent") == 'PLAY ALL' and pg.evaluate("document.getElementById('play').textContent") == 'STEP BY STEP', 'watch offers PLAY ALL first and STEP BY STEP second')
        ok(pg.evaluate("document.getElementById('pbody').innerText.split(/\\s+/).length") < 110, 'watch panel is under 110 words')
        pg.click('#playAll'); pg.wait_for_function("R.watchStep===1 && R.autoWait>0", timeout=8000)
        ok(pg.evaluate("R.auto===true && R.autoWait>=3000 && R.autoWait<=10000"), 'play all pauses 3 to 10 seconds to read after a step')
        ok(pg.evaluate("!!document.querySelector('#pbody .wpause i') && !!document.getElementById('pauseAll') && !!document.getElementById('nextNow') && !document.getElementById('play')"), 'while playing: pause bar, PAUSE and NEXT NOW')
        pg.wait_for_function("R.watchStep===2", timeout=13000)
        ok(True, 'play all moves to the next step on its own')
        for _ in range(n):
            if pg.evaluate("R.watchStep>=R.mem.watch.length"): break
            pg.wait_for_function("!!document.getElementById('nextNow')||R.watchStep>=R.mem.watch.length", timeout=8000)
            if pg.evaluate("!!document.getElementById('nextNow')"): pg.click('#nextNow')
        pg.wait_for_function("R.watchStep>=R.mem.watch.length", timeout=8000)
        ok(pg.evaluate("R.auto===false && R.autoT===null && doneOf(R.mem.id).watch===true && !!document.getElementById('toTrace') && !R.busy"), 'play all ends on GO TO TRACE and marks the pass watched')
        pg.click('#replay'); pg.click('#playAll'); pg.wait_for_function("R.watchStep===1 && R.autoWait>0", timeout=8000); pg.click('#pauseAll'); pg.wait_for_timeout(700)
        ok(pg.evaluate("R.auto===false && R.autoT===null && R.watchStep===1") and pg.evaluate("document.getElementById('playAll').textContent") == 'PLAY THE REST', 'PAUSE stops play all and keeps the place')
        pg.click('#play'); pg.wait_for_function("R.watchStep===2 && !R.busy", timeout=8000)
        ok(pg.evaluate("R.auto===false && !document.getElementById('pauseAll')"), 'step by step still plays one step and waits')
        pg.click('#replay') if pg.evaluate("!!document.getElementById('replay')") else pg.evaluate("R.watchStep=0;resetConsole(R.mem.setup);renderWatch(R.mem)")
        pg.click('#playAll'); pg.wait_for_function("R.watchStep===1 && R.autoWait>0", timeout=8000); pg.fill('#cmd', 'Get'); pg.click('#nextNow'); pg.wait_for_timeout(300)
        ok(pg.evaluate("R.auto===false && R.watchStep===1 && document.getElementById('cmd').value==='Get'"), 'play all steps aside when she is typing in the console')
        pg.fill('#cmd', ''); pg.click('#playAll'); pg.wait_for_timeout(60); pg.evaluate("setPhase('trace')"); pg.wait_for_timeout(700)
        ok(pg.evaluate("R.auto===false && !R.busy && !document.getElementById('tin').classList.contains('busy') && R.watchStep===1"), 'leaving mid-play stops it and frees the console')
        pg.evaluate("setPhase('watch');document.getElementById('playAll').click()"); pg.wait_for_function("R.watchStep===2 && R.autoWait>0", timeout=8000); pg.evaluate("openMemory(MEMORIES[0])"); pg.wait_for_timeout(300)
        ok(pg.evaluate("R.auto===false && R.autoT===null && R.watchStep===0"), 'opening another memory cancels a waiting play all')
        LONG = """(()=>{const K=['say','ask','summary','story','body','blurb','q','real','doneMsg','hint'],out=[],seen=new Set();const walk=(o,k)=>{if(typeof o==='string'){if(K.includes(k))o.split(/(?<=[.!?]['"]?)\\s+(?=[A-Z"'(])/).forEach(x=>{if(x.trim().split(/\\s+/).length>20)out.push(k+': '+x.slice(0,60))});return}if(!o||typeof o!=='object'||seen.has(o))return;seen.add(o);if(Array.isArray(o))o.forEach(v=>walk(v,k));else Object.keys(o).forEach(j=>walk(o[j],j))};[MEMORIES,GATES,BREAKS,SEQUENCES,DRILLS].forEach(x=>walk(x,''));return out})()"""
        long = pg.evaluate(LONG)
        ok(len(long) == 0, 'no say, ask, ticket, summary or blurb sentence is over 20 words ' + str(long[:3]))
        ok(pg.evaluate("MEMORIES.every(m=>m.recall&&m.recall.ask&&m.recall.ask.split(/\\s+/).length<=60)"), 'every recall ticket stays a short read')
        for (w, h) in ((1440, 900), (390, 844)):
            pg.set_viewport_size({'width': w, 'height': h})
            for sq in (1, 4, 11, 12, 13):
                pg.evaluate("closeOverlay();S.seqSel=%d;S.selMem=null;renderCorridor()" % sq); pg.wait_for_timeout(120)
                ok(pg.evaluate("(()=>{const c=document.getElementById('corridor').getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#stBlurb')].filter(e=>e.offsetParent).every(e=>{const r=e.getBoundingClientRect();return e.scrollWidth<=e.clientWidth+1&&r.left>=c.left-1&&r.right<=c.right+1&&r.bottom<=c.bottom+1})})()"), 'sequence %d blurb fits its corridor at %d wide' % (sq, w))
        pg.set_viewport_size({'width': 1440, 'height': 900}); pg.evaluate("S.seqSel=0;S.selMem=null;renderCorridor()")
        pg.evaluate("openDesktop()"); pg.wait_for_timeout(300)
        ok(pg.evaluate("[...document.querySelectorAll('#desktop .wbar')].every(e=>getComputedStyle(e).height==='38px')"), 'desktop window bars keep their height')
        pg.evaluate("openMemory(MEMORIES[0])")
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.evaluate("closeOverlay();runStart()"); pg.wait_for_timeout(300)
        ok(pg.evaluate("document.documentElement.scrollWidth<=390"), 'run bar fits at 390 wide')
        pg.evaluate("runEnd();openMemory(MEMORIES[0])"); pg.wait_for_timeout(500)
        ok(pg.evaluate("(()=>{const m=document.getElementById('memory');return m.scrollWidth<=m.clientWidth+1&&[...m.querySelectorAll('.panel,.term,.flowband')].every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=391})})()"), 'memory view is not cut off at 390 wide')
        ok(pg.evaluate("[...document.querySelectorAll('#tabs .tab')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=390})"), 'memory tabs stay on screen at 390 wide')
        ok(pg.evaluate("(()=>{const e=document.getElementById('pbody');return e.scrollWidth<=e.clientWidth+1})()"), 'brief text does not scroll sideways at 390 wide')
        FB = """(()=>{const bad=[],fb=document.getElementById('flowband');MEMORIES.map(m=>[m.name,m.brief.flow]).concat(GATES.concat(BREAKS).filter(g=>g.flow).map(g=>[g.name,g.flow])).forEach(([nm,fl])=>{flowband(fl,'X');const B=fb.getBoundingClientRect(),rs=[...fb.querySelectorAll('.fnode')].map(n=>[...n.querySelectorAll('b,small')].map(e=>e.getBoundingClientRect()));rs.forEach((a,i)=>{a.forEach(r=>{if(r.left<B.left-.5||r.right>B.right+.5||r.bottom>B.bottom+.5)bad.push(nm+' cut')});if(i<rs.length-1)a.forEach(r=>rs[i+1].forEach(q=>{if(r.right>q.left+.5&&r.bottom>q.top+.5&&q.bottom>r.top+.5)bad.push(nm+' overlap')}))})});return bad})()"""
        for fw in (390, 360, 1440):
            pg.set_viewport_size({'width': fw, 'height': 844}); pg.wait_for_timeout(100); fbad = pg.evaluate(FB)
            ok(len(fbad) == 0, 'flow band labels do not overlap or get cut at %d wide %s' % (fw, str(fbad[:3])))
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.evaluate("openMemory(MEMORIES[0])"); pg.wait_for_timeout(300)
        pg.evaluate("setPhase('watch')"); pg.click('#playAll'); pg.wait_for_function("R.watchStep===1 && R.autoWait>0", timeout=8000)
        ok(pg.evaluate("document.documentElement.scrollWidth<=390 && [...document.querySelectorAll('#pbody .go,#pbody .wpause,#pbody .codebox')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=390})"), 'play all controls fit at 390 wide')
        ok(pg.evaluate("(()=>{const a=document.getElementById('pauseAll').getBoundingClientRect(),b=document.getElementById('nextNow').getBoundingClientRect();return a.right<=b.left||a.bottom<=b.top})()"), 'PAUSE and NEXT NOW do not overlap at 390 wide')
        pg.click('#pauseAll')
        SH = """(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),t=q('#term'),b=q('#brief'),r=q('#rail'),k=q('#keys');return {side:document.documentElement.scrollWidth<=innerWidth,tl:t.left,tr:t.right,tb:t.bottom,th:t.height,tw:t.width,bl:b.left,br:b.right,bb:b.bottom,tt:t.top,rr:r.right,kl:k.left,kw:k.width,ih:innerHeight,iw:innerWidth,bg:getComputedStyle(document.querySelector('#term')).backgroundColor,cw:document.querySelector('#art canvas')?1:0}})()"""
        for (w, h) in ((1440, 900), (1920, 1080), (1024, 768), (390, 844)):
            sp = b.new_page(viewport={'width': w, 'height': h}); sp.on('pageerror', lambda e: errs.append(str(e)))
            sp.goto('http://localhost:8766/labs/shelle.html'); sp.wait_for_timeout(900)
            for th in ('day', 'night'):
                m = sp.evaluate(SH); n = 'shelle %dx%d %s: ' % (w, h, th)
                ok(m['side'] and m['tl'] >= 0 and m['tr'] <= m['iw'] and m['tb'] <= m['ih'], n + 'terminal sits inside the page, no sideways scroll')
                ok(m['tw'] <= 781 and abs(m['bl'] - m['tl']) < 1 and abs(m['br'] - m['tr']) < 1 and m['bb'] <= m['tt'], n + 'brief and terminal share one narrow column and do not overlap')
                ok(m['th'] >= 280 and m['tw'] >= min(m['iw'] - 24, 700), n + 'terminal stays big enough to read')
                ok(m['cw'] == 1, n + 'backdrop is one live canvas')
                if w >= 1181: ok(m['tl'] - m['rr'] >= 24 and m['kl'] - m['tr'] >= 24, n + 'tunnel shows on both sides of the terminal')
                a = m['bg'].replace(' ', '').rstrip(')').split(',')
                ok(len(a) < 4 or float(a[3]) >= .9, n + 'terminal background stays at least 90 percent solid')
                sp.click('#themeBtn'); sp.wait_for_timeout(150)
            if w == 1024:
                sp.click('#keysBtn'); sp.wait_for_timeout(200)
                c = sp.evaluate("getComputedStyle(document.getElementById('keys')).backgroundColor").replace(' ', '').rstrip(')').split(',')
                ok(len(c) < 4 or float(c[3]) >= .9, 'shortcut drawer is solid when it covers the terminal')
            if w == 390:
                sp.click('#railBtn'); sp.wait_for_timeout(200); sp.click('.sc.today'); sp.wait_for_timeout(300); sp.click('#screen')
                sp.keyboard.type('pwdd'); sp.keyboard.press('Enter'); sp.wait_for_timeout(200)
                ok(sp.evaluate("document.getElementById('scroll').innerText.indexOf('zsh: command not found: pwdd')") >= 0, 'a wrong command gets the real zsh error')
                for _ in range(12):
                    if sp.evaluate("S.idx>=S.list.length"): break
                    for line in sp.evaluate("S.list[S.idx].cmd").split('\n'):
                        sp.keyboard.type(line, delay=1); sp.keyboard.press('Enter'); sp.wait_for_timeout(120)
                    sp.wait_for_timeout(250)
                ok(sp.evaluate("S.idx>=S.list.length && store.day.streak===1 && store.day.last===dayKey()"), 'shelle daily run can be finished at 390 wide and counts the day')
                m = sp.evaluate(SH); ok(m['side'] and m['tb'] <= m['ih'], 'shelle still fits after the run')
                ok(sp.evaluate("(()=>{const s=document.getElementById('screen');return s.scrollTop+s.clientHeight>=s.scrollHeight-2})()"), 'prompt line is in view after the run')
            sp.close()
        b.close()
finally:
    srv.terminate()
ok(not errs, 'no page errors ' + str(errs[:2]))
print('ALL OK' if not fails else 'FAILED %d' % len(fails)); sys.exit(1 if fails else 0)
