import os
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(os.path.dirname(here))
t = open(os.path.join(here, "template.html")).read()
parts = [("ENGINE", os.path.join(here, "..", "syncle", "engine.js")), ("INTUNE", os.path.join(here, "intune.js")), ("CONTENT", os.path.join(here, "content.js")), ("APP", os.path.join(here, "app.js"))]
for k, f in parts:
    src = open(f).read()
    assert "</script" not in src.lower(), f
    t = t.replace("/*" + k + "*/", src)
open(os.path.join(root, "labs", "admle.html"), "w").write(t)
print("labs/admle.html", len(t))
