t=open('template.html').read()
for k,f in [('ANIMUS','animus.js'),('RUN','run.js'),('ENGINE','engine.js'),('CONTENT','content.js'),('DRILLS01','drills01.js'),('CONTENT2','content2.js'),('CONTENT3','content3.js'),('CONTENT4','content4.js'),('CONTENT5','content5.js'),('CONTENT6','content6.js'),('CONTENT7','content7.js'),('CONTENT8','content8.js'),('CONTENT9','content9.js'),('CONTENT10','content10.js'),('GRADER','grader.js'),('COMPARE','compare.js'),('APP','app.js'),('CONSOLE','console.js'),('DESKTOP','desktop.js'),('DRILL','drill.js')]:
    t=t.replace('/*'+k+'*/', open(f).read())
open('../../labs/syncle.html','w').write(t)
print(len(t))
sh=open('../../labs/shelle.html').read()
a,z='/*ANIMUS-BEGIN*/','/*ANIMUS-END*/'
if a in sh:
    sh=sh[:sh.index(a)+len(a)]+'\n'+open('animus.js').read()+sh[sh.index(z):]
    open('../../labs/shelle.html','w').write(sh)
    print('shelle art block updated')
