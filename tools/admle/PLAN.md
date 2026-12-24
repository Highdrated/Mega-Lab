# Admle plan

Microsoft admin lab. World: the Sky Post, a post tower in the clouds. Intune first, then Entra, then Exchange.

## What she asked for (24 Dec 2026)

- A lab like the Junos lab, but for Microsoft: a desk with her computer and jobs to do.
- A lot learned and done in PowerShell. The GUI is allowed too.
- The GUI only has what Microsoft really has. Nothing invented.
- Build good habits while learning.
- A real lab feel, like the castle Junle room.
- Name Admle, world "something cute fantasy": she picked the Sky Post.
- Intune first. Entra stays, straight after.

## House rules

- If it does not work in real PowerShell or the real portals, it does not work here, error text included.
- Portal pages use the real admin center names, menu paths and labels. A page that is not built says so and offers nothing made up.
- Check every new portal page and cmdlet against Microsoft Learn before building it.
- Small bites. At most about 110 words of reading before she can act (test.js counts this).
- Normal mode explains why. Exam mode hides the why, the portal path and the hints.
- No emoji, no code comments, fantasy names only, never her own name. The operator is Veyra.
- No mouse-follow, no parallax. Clouds drift slowly and stop for reduced motion.
- Junie is the hint helper and uses the existing files in labs/img/junie. Never redraw her.
- Never change the shape of saved progress (admle.v1). New fields get defaults.
- Review every screen you touched in a screenshot before pushing.

## How it is built

- Sources in tools/admle: template.html, intune.js, content.js, app.js. `python3 build.py` writes labs/admle.html.
- The PowerShell engine is tools/syncle/engine.js, used as it is. Do not fork it. intune.js adds the Intune cmdlets, New-MgGroup, the Sky Post names and the laptops.
- One tenant in memory. The terminal, the portals and the shelf all change that same tenant.
- Progress is a journal (admle.v1): every terminal line and portal action is replayed on load to rebuild the tenant.
- Tests: `node test.js` (engine, every ticket solution, both paths) and `python3 test.py` (browser, all sizes). ADMLE_SHOTS=dir saves screenshots.

## Built

- Step 0 Entra warm-up: tickets user, licence, group.
- Step 1 Enrol a laptop: tickets scope (portal only), enrol.
- Intune admin center: Home, Devices (Overview, All devices, device page with Sync, Enrollment, Automatic Enrollment), Users (list, create, user page), Groups (list, create, group page).
- Microsoft 365 admin center: Active users, Licenses and apps.
- Shelf with three laptops and the first-run sign-in, with the real failure cases.

## Needs a check on a real tenant

- Default table columns of Get-MgDeviceManagementManagedDevice (now: Id, then the first properties in alphabetical order).
- Exact error text of New-MgGroup when a required property is missing.
- Exact error text of a 404 from Get-MgDeviceManagementManagedDevice.
- Wording on the first-run screen when the account is unknown or blocked.

## Backlog (top one first)

- [ ] Step 2 Find and inspect: rename, restart, hardware details, Get-MgDevice next to the Intune record.
- [ ] Painted Sky Post room and sprite portraits. Ask her for the look first.
- [ ] Tab completion like Syncle's console (list of matches on a Mac).
- [ ] Send hint use and slips (admle.v1 slips) to Pockle and Enrolle.
- [ ] Today items in the launcher (next ticket waiting).
- [ ] Steps 3 to 10, one per session.
- [ ] Entra path (users, groups, licences, roles, sign-in security, guests, logs, apps) with the Entra admin center.
