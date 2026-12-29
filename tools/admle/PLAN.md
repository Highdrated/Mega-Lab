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

## Her feedback on the first build (24 Dec 2026)

- "keep my style in mind not loving the layout": the first build was three boxed panes side by side, a dashboard. Her style is the Junle castle room.
- Rebuilt the same day: arrival card with the sender, briefing slides with a diagram, then one big screen with a slim job panel beside it.

## Her feedback on the second build (29 Dec 2026)

- "closer but very light", she likes that it is clean, but it lacks information "like a technical build". She wants "the fancy technical build combined with elegance".
- Answered the same day: deep blueprint look (night theme by default, paper theme as the second), and real data on every screen.

## Technical layer (keep it real, never decoration)

- Arrival card carries a work order: number, system, tenant, route, modules, scopes in play, portal path.
- Briefing nodes carry data rows (object, key property, cmdlet). The last slide is the toolkit: command, module, scope, what it does. Module names come from the engine.
- Status rail on the desk: Graph session, scopes held (a scope beyond the job turns red), users, groups, E3 seats, devices, MDM scope. All live from the tenant.
- Build path strip: account, licence, group, MDM scope, device. Each station shows its live value and lights when it is right.
- Every number or label on screen must come from the tenant, the session or the ticket. No fake telemetry.

## Layout rules

- Three stages per ticket: arrive (slim glass card, sender in gold caps, the job in roman numerals, Take the ticket), brief (one or two slides, text left, diagram right, space and arrow keys), desk.
- At the desk one screen is the focus: Terminal, Browser or Both (F2, F3, F4). The job panel is a slim column on the right with the shelf under it.
- Thin lines, square panels with gold corner marks, mono caps labels, gold for action and cyan for data, a faint grid behind. No thick frames, no heavy shadows, no pale washed-out screens.
- A strip under the screen only appears when it has something to say (Junie's note, or the PowerShell twin of a portal action).
- Art slots load by file name and hide when the file is missing: `labs/img/admle/room-night.webp`, `room-paper.webp`, and one portrait per sender (`cirra.webp`, `mistral.webp`, `pip.webp`). Prompts are in `tools/nightly/COMFY-QUEUE.md`.

## House rules

- If it does not work in real PowerShell or the real portals, it does not work here, error text included.
- Portal pages use the real admin center names, menu paths and labels. A page that is not built says so and offers nothing made up.
- Check every new portal page and cmdlet against Microsoft Learn before building it.
- Small bites. A briefing slide holds at most 60 words and an arrow label at most 12 characters (test.js counts both).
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
- [ ] Painted Sky Post room and sprite portraits: five items wait in the ComfyUI queue. Show her each result before placing it.
- [ ] Tab completion like Syncle's console (list of matches on a Mac).
- [ ] Send hint use and slips (admle.v1 slips) to Pockle and Enrolle.
- [ ] Today items in the launcher (next ticket waiting).
- [ ] Steps 3 to 10, one per session.
- [ ] Entra path (users, groups, licences, roles, sign-in security, guests, logs, apps) with the Entra admin center.
