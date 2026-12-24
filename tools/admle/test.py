import asyncio, json, os, subprocess, sys
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SHOTS = os.environ.get("ADMLE_SHOTS", "")
PORT = 8791
FAIL = []


def check(ok, msg):
    if not ok:
        FAIL.append(msg)
        print("FAIL", msg)


async def ps(pg, line):
    await pg.fill("#cmd", line)
    await pg.press("#cmd", "Enter")


async def shot(pg, name):
    if SHOTS:
        await pg.screenshot(path=os.path.join(SHOTS, name + ".png"))


async def fits(pg, label):
    over = await pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    check(over <= 1, label + ": no sideways scroll (" + str(over) + ")")


async def close_ticket(pg, note):
    check(await pg.is_enabled("#closeBtn"), "close button enabled: " + note)
    await pg.click("#closeBtn")
    missed = await pg.eval_on_selector_all(".habits li.x", "els => els.map(e => e.innerText)")
    await pg.fill("#note", note)
    await pg.click("#doClose")
    await pg.click("#nextBtn")
    return missed


async def main():
    subprocess.run([sys.executable, os.path.join(HERE, "build.py")], check=True, stdout=subprocess.DEVNULL)
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    await asyncio.sleep(0.8)
    base = "http://127.0.0.1:%d/" % PORT
    try:
        async with async_playwright() as p:
            br = await p.chromium.launch()
            cx = await br.new_context(viewport={"width": 1440, "height": 900})
            pg = await cx.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await pg.goto(base + "labs/admle.html")
            sol = await pg.evaluate("TICKETS.map(t => ({id: t.id, portalOnly: !!t.portalOnly, solution: t.solution}))")
            await fits(pg, "desktop first screen")
            await shot(pg, "01-first")
            check("A new courier starts Monday" in await pg.inner_text("#ticket"), "first ticket shown")
            check(not await pg.is_enabled("#closeBtn"), "close is off before the work is done")

            await ps(pg, "Get-MgUser -Top 1")
            check("Authentication needed" in await pg.inner_text("#out"), "terminal refuses before connect")
            check("Connect-MgGraph" in await pg.inner_text("#coach"), "coach explains the sign-in")
            await ps(pg, "Get-AzureADUser")
            check("Get-MgUser" in await pg.inner_text("#coach"), "coach catches the old module")
            await pg.fill("#cmd", "Get-MgDeviceMan")
            await pg.press("#cmd", "Tab")
            check(await pg.input_value("#cmd") == "Get-MgDeviceManagementManagedDevice", "Tab completes a command")
            await pg.fill("#cmd", "New-MgUser -Disp")
            await pg.press("#cmd", "Tab")
            check(await pg.input_value("#cmd") == "New-MgUser -DisplayName", "Tab completes a parameter")
            await pg.fill("#cmd", "")

            total_missed = []
            for t in sol:
                if t["portalOnly"]:
                    await pg.click('.pnav button[data-go="devices"]')
                    await pg.click('.pnav.sub button[data-go="devices/enroll"]')
                    await pg.click('[data-go="devices/enroll/auto"]')
                    await shot(pg, "04-auto-enrolment")
                    await pg.click('[data-act="mdm"][data-v="Some"]')
                    gid = await pg.evaluate("T.groups.find(g => g.g.DisplayName === GROUP).g.Id")
                    await pg.check('[data-grp="%s"]' % gid)
                    await pg.click('[data-act="mdmSave"]')
                    check("Successfully saved" in await pg.inner_text("#portal"), "enrolment scope saved")
                    await pg.click("#refresh")
                else:
                    for line in t["solution"]:
                        if line.startswith("(shelf)"):
                            await pg.click('[data-box="SKP-0014"]')
                            await pg.fill("#oobeUpn", await pg.evaluate("PIP"))
                            await pg.press("#oobeUpn", "Enter")
                            check("managed by The Sky Post" in await pg.inner_text("#sheet"), "laptop reports it is managed")
                            await shot(pg, "05-laptop")
                            await pg.click("#backBtn")
                        else:
                            await ps(pg, line)
                if t["id"] == "user":
                    await shot(pg, "02-ticket-ready")
                missed = await close_ticket(pg, "Done for ticket " + t["id"] + ", checked with a Get afterwards.")
                check(not missed, t["id"] + ": the printed solution earns every habit, missed " + json.dumps(missed))
                total_missed += missed
            check("Steps 0 and 1 are done" in await pg.inner_text("#ticket"), "all five tickets closed")
            credits = await pg.evaluate("S.credits")
            check(credits >= 5 * 16, "credits earned on the clean path (" + str(credits) + ")")
            await shot(pg, "06-done")

            await pg.click('.tabb[data-app="intune"]')
            await pg.click('.pnav button[data-go="devices"]')
            await pg.click('.pnav.sub button[data-go="devices/all"]')
            check("DESKTOP-7Q2K4LM" in await pg.inner_text("#portal"), "portal lists the new laptop")
            await pg.click('tr.go >> text=DESKTOP-7Q2K4LM')
            check("SKP-0014" in await pg.inner_text("#portal"), "device page shows the serial")
            await shot(pg, "07-device")
            await fits(pg, "desktop device page")

            await pg.reload()
            check(await pg.evaluate("!!box(T) && box(T)._syncs > 0 && !!pip(T) && ADM.hasIntune(pip(T)) && T.mdm.scope === 'Some'"), "tenant survives a reload")
            check(await pg.evaluate("ctx.mg === null"), "a reload starts a fresh, signed-out terminal")
            check(not errs, "no page errors: " + json.dumps(errs[:3]))

            cx2 = await br.new_context(viewport={"width": 1440, "height": 900})
            g = await cx2.new_page()
            gerr = []
            g.on("pageerror", lambda e: gerr.append(str(e)))
            await g.goto(base + "labs/admle.html")
            await g.click('.pnav button[data-go="users"]')
            await g.click('[data-go="users/new"]')
            await g.fill('[data-f="upn"]', "pip.featherwick")
            await g.fill('[data-f="name"]', "Pip Featherwick")
            await g.click('[data-act="utab"][data-v="1"]')
            await g.fill('[data-f="title"]', "Courier")
            await g.fill('[data-f="dept"]', "Couriers")
            await g.select_option('[data-f="loc"]', "BE")
            await g.click('.pmain p >> [data-act="utab"][data-v="3"]')
            await shot(g, "08-create-user-review")
            await g.click('[data-act="ucreate"]')
            check("Successfully created user" in await g.inner_text("#portal"), "portal creates the user")
            check("New-MgUser" in await g.inner_text("#equiv"), "portal shows the PowerShell twin")
            await g.click("#refresh")
            missed = await close_ticket(g, "Created Pip in the portal and checked the list.")
            check(not missed, "portal path, ticket 1 habits: " + json.dumps(missed))
            await g.click('.tabb[data-app="m365"]')
            await g.click('.pnav button[data-go="m/users"]')
            await g.fill("#find", "Pip")
            await g.click('tr.go >> text=Pip Featherwick')
            e3 = await g.evaluate("ADM.E3")
            await g.check('[data-lic="%s"]' % e3)
            await shot(g, "09-licences")
            await g.click('[data-act="licSave"]')
            check("Licence changes saved" in await g.inner_text("#portal"), "portal assigns the licence")
            await g.click("#refresh")
            await close_ticket(g, "Gave Pip Microsoft 365 E3 in the admin center.")
            await g.click('.tabb[data-app="intune"]')
            await g.click('.pnav button[data-go="groups"]')
            await g.click('[data-go="groups/new"]')
            await g.fill('[data-f="name"]', "SG-Intune-Windows")
            await g.fill("#mfind", "Pip")
            pid = await g.evaluate("pip(T).Id")
            await g.check('[data-mem="%s"]' % pid)
            await g.click('[data-act="gcreate"]')
            check("Successfully created group" in await g.inner_text("#portal"), "portal creates the group")
            await g.click("#refresh")
            await close_ticket(g, "Made the group and put Pip in it.")
            await g.click('[data-box="SKP-0015"]')
            await g.fill("#oobeUpn", await g.evaluate("PIP"))
            await g.press("#oobeUpn", "Enter")
            check("no management connection" in await g.inner_text("#sheet"), "scope still None: laptop joins but is not managed")
            await g.click("#backBtn")
            check(not gerr, "portal path has no page errors: " + json.dumps(gerr[:3]))
            await fits(g, "portal path")

            for w, h, name in ((1280, 800, "tablet-wide"), (800, 1280, "tablet-tall"), (390, 844, "phone")):
                c3 = await br.new_context(viewport={"width": w, "height": h}, has_touch=True)
                m = await c3.new_page()
                merr = []
                m.on("pageerror", lambda e: merr.append(str(e)))
                await m.goto(base + "labs/admle.html")
                await fits(m, name + " ticket")
                await shot(m, "10-" + name + "-ticket")
                if w < 1100:
                    await m.click('#tabs [data-pane="term"]')
                    await ps(m, "Get-Help Connect-MgGraph -Examples")
                    await fits(m, name + " terminal")
                    await shot(m, "10-" + name + "-term")
                    await m.click('#tabs [data-pane="portal"]')
                    await m.click('.pnav button[data-go="devices"]')
                    await m.click('.pnav.sub button[data-go="devices/all"]')
                    await fits(m, name + " portal")
                    await shot(m, "10-" + name + "-portal")
                check(not merr, name + " has no page errors")
                await c3.close()

            d = await br.new_context(viewport={"width": 1440, "height": 900})
            k = await d.new_page()
            await k.goto(base + "labs/admle.html")
            await k.click("#themeBtn")
            await shot(k, "11-dusk")
            await k.click('[data-wide="portal"]')
            await k.click('.pnav button[data-go="devices"]')
            await k.click('.pnav.sub button[data-go="devices/all"]')
            await shot(k, "12-wide-portal")
            await br.close()
    finally:
        srv.terminate()
    print("ALL OK" if not FAIL else "FAIL %d" % len(FAIL))
    sys.exit(1 if FAIL else 0)


asyncio.run(main())
