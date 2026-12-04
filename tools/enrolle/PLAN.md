STATUS: BUILD - she said "Build a first demo now" on 2 Dec 2026, then asked for it to go live and into the daily run.
MERGE: GO - she said "could you push it live yourself" on 2 Dec 2026. Enrolle is on main; push each finished stage to main with a CACHE bump.

# Enrolle - the lab for Exam MD-102

Exam: MD-102, Endpoint Administrator (the Intune exam)
Certification: Microsoft 365 Certified: Endpoint Administrator Associate
Pass mark 700 of 1000, 100 minutes, renew every 12 months.
Exam page: https://learn.microsoft.com/en-us/credentials/certifications/modern-desktop/
Study guide: https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/md-102
Skills list in use: "as of October 27, 2026". Re-check the study guide date on every run; if it changed, note it in the log and adjust the stages.

Goal: pass MD-102. Third exam lab, after Vigil (AB-650) and Controle (SC-500). The exam name stays visible in the lab at all times.

## Direction (her picks, 2 Dec 2026)
- World: a fleet shipyard, Halcyon Yards. Devices are ships: enrol, outfit, patch, retire.
- Name: Enrolle (from device enrolment).
- Look: light, minimal, technical blueprint, in the Orbital direction. Three themes: Drafting (default), Orbital (dark), Vellum.
- Helper: Brindle, the quartermaster (Ask Brindle).
- Own look and loop, separate from Vigil and Controle.

## Her standing rules (from Vigil and Controle, they apply here)
- Teach before asking. Small bites, at most 3 new facts per lesson, each lesson one gradual step from the one before.
- Plenty of typing practice: copy first, then from memory.
- In real life if it does not work there it does not work here. Verify every fact, command, menu path and licence on Microsoft Learn first. If it cannot be verified, leave it out and log it.
- Strict, orderly layout: nothing overlapping, clipped or overflowing; skinny, not chunky; no page scroll at desktop sizes.
- SVG only for small icons and the small build sheet. No large drawn scenes. No mouse-follow, no parallax.
- Fantasy names only for people, characters and companies. Her own name never appears in the lab.
- Easy, smooth English. No emoji. No code comments.
- Self-review before she sees it: play right and wrong paths, look at screenshots at 1280x800, 1440x900 and 1920x1080.
- Never change the shape of saved progress (localStorage key enrolle.v1): add fields with defaults in fresh(), never rename or remove.

## Map of the yard
| Dock | Exam area | Weight |
|---|---|---|
| 1 | Prepare infrastructure for devices | 20-25% |
| 2 | Manage and maintain devices | 25-30% |
| 3 | Protect devices | 15-20% |
| 4 | Manage and secure applications | 15-20% |
| 5 | Optimize endpoint operations by using automation, monitoring, and reporting | 10-15% |

## Code map
- One file: labs/enrolle.html. No build step.
- DOCKS: the five exam areas shown in the strip under the top bar.
- BERTHS: {id, name, ship, lessons, outro}. Each berth has its own lesson array (LESSONS_A to LESSONS_D). LESSONS is the flat list of all of them, in order; each lesson gets l.berth.
- A lesson: {id, title, brief (HTML), checks[{q (HTML), o[4], a, hint, why}], drills[{p, a, show, hint}], pass}. It runs briefing -> checks -> drills -> done.
- A new berth is one LESSONS_x array plus one BERTHS entry. Lesson ids are the berth letter in lower case plus a number (b0, c3); Berth A keeps l0 to l7. Never change an existing id: saved progress and the Repair bay use them.
- Lessons unlock in order across berths. The berth picker (A B C D) in the left rail shows one berth's lessons at a time, so the list never scrolls.
- The build sheet shows the ship of the berth in view; 8 parts light up in proportion to the lessons done in that berth.
- State S in localStorage under enrolle.v1: done, plates, streak, lastDay, mistakes ("lessonId:checkIndex"), theme, current.
- Repair bay replays the checks listed in S.mistakes.
- window.ENROLLE = {LESSONS, state} is for tests.
- Test: python3 tools/enrolle/test.py plays every lesson at 1440x900, 1280x800 and 1920x1080 with right answers, a wrong answer, wrong typing, the Repair bay, themes, reload, an old save and reset. It flags page scroll, lesson-body scroll and rail scroll, and checks that the right answer is not always in the same position. It must end with ALL OK.

## Sprint (the mixed game mode)
- labs/sprint.html is built by node tools/sprint/build.js from the Vigil and Controle Pockle banks, Vigil's typed questions, Enrolle's lessons and tools/sprint/order.js (the put-in-order cards).
- After any change to Enrolle's lessons: run node tools/sprint/build.js, then python3 tools/sprint/test.py (must end with ALL OK), and commit labs/sprint.html with the Enrolle change.
- When a berth is finished, add one or two put-in-order cards for it to tools/sprint/order.js. Only real sequences, verified on Microsoft Learn.

## Build stages (take the top unchecked one)
- [x] Demo: Dock 1, Berth A, Add devices to Microsoft Entra ID (8 lessons). 2 Dec 2026
- [x] 1. Berth structure: berth picker in the left rail, one ship per berth, old saves still load. 2 Dec 2026
- [x] 2. Berth B: enrol Windows devices (what enrolment is, automatic enrolment and its licences, the path, MDM user scope, MDM against WIP scope, enrolment restrictions, the Intune and Entra device limits). 8 lessons. 2 Dec 2026
- [x] 3. Berth C: enrol Apple devices (push certificate, the three personal options, ADE, the ADE token, limits of ADE and Apple Configurator). 6 lessons. 2 Dec 2026
- [x] 4. Berth D: enrol Android devices (Managed Google Play, work profile, the three company types, NFC/token/QR/zero-touch/Knox, troubleshooting and device administrator). 6 lessons. 2 Dec 2026
- [x] 5. Berth E: Intune built-in and custom roles, role assignments, scope tags, multi-admin approval. 7 lessons. 3 Dec 2026
- [x] 6. Berth F: compliance policies for all platforms, and Conditional Access that requires a compliant device. 7 lessons. 4 Dec 2026
- [ ] 7. Berth G: Windows Hello for Business, Windows LAPS, local group membership. Check the picker still fits the rail with seven letters.
- [ ] 8. Dock 1 exam: a timed mixed inspection over all Dock 1 berths.
- [ ] 9. Pockle: a bank tools/pockle/banks/enrolle.js with tap-only cards from the finished berths, and Repair bay mistakes shown first there. Keep tools/pockle/test.py green.
- [ ] 10. More life on screen: quiet motion and sound when a ship part is fitted, a daily loop (first repair of the day, streak reward). Off under reduced motion.
- [ ] 11. A dock picker: clicking a dock in the top strip shows its berths. Then Dock 2, one stage per study guide heading: Autopilot and Windows deployment; configuration profiles; Intune Suite add-ons; remote actions.
- [ ] 12. Dock 3: endpoint security; device updates.
- [ ] 13. Dock 4: deploy and update apps; app protection and app configuration policies.
- [ ] 14. Dock 5: automation with PowerShell and Microsoft Graph, Security Copilot agents; monitoring and Endpoint Analytics.
- [ ] 15. Full practice exam across all five docks, weighted like the real exam.
- [ ] Later, when there is room: more typing in Berths C and D (they have few commands to type), and macOS-specific enrolment detail.

## Needs Kaatje
- Art: she wants images for immersion in other labs. Nothing is painted here yet. Write prompts into tools/nightly/COMFY-QUEUE.md; never generate images in a run.

## Daily run log (newest first, keep 14)
- 4 Dec 2026 (daily run): stage 6 done, Berth F "Compliance and access" (ship Corvette HY-06), 7 lessons (6 taught plus a six-question inspection), 42 lessons in total. She will notice: an F button in the berth picker; lessons on the two parts of compliance (tenant-wide compliance policy settings, platform-specific device compliance policies), the tenant-wide settings and their defaults, a policy per platform with its six wizard tabs, actions for noncompliance and the grace period, the retire list and email notifications, and Conditional Access with Require device to be marked as compliant; typing drills for noncompliant, Compliance policy settings, the Endpoint security > Device compliance > Compliance policy settings path, Not compliant, Devices > Compliance > Create policy, Compliance settings, Mark device noncompliant, grace period, Retire noncompliant devices, the Notifications > Create notification path, Require device to be marked as compliant and Report-only; "Next builds" now says Berth G. Sprint got two put-in-order cards (compliance policy before Conditional Access, Report-only then On; the path to the tenant-wide settings) and labs/sprint.html was rebuilt. Check: the study guide still says skills measured as of October 27, 2026; its two bullets ("Implement compliance policies for all supported device platforms by using Intune", "Implement Microsoft Entra Conditional Access policies that require a compliance status") match the berth. Verified on Microsoft Learn: intune/device-security/compliance/overview, updated 2 Jul 2026 (the two areas word for word, Endpoint security > Device compliance > Compliance policy settings, Mark devices with no compliance policy assigned as with Compliant by default and Not compliant, Compliance status validity period (days) 30 by default from 1 to 120, the built-in mark-noncompliant action, Conditional Access with Require device to be marked as compliant); compliance/create-policy, updated 15 Nov 2026 (Devices > Manage devices > Compliance > Create policy, the platform list, Profile type for Android Enterprise, the tabs Basics, Compliance settings, Actions for noncompliance, Scope tags, Assignments, Review + create); compliance/configure-noncompliance-actions, updated 11 Nov 2026 (the five actions word for word, Mark device noncompliant built in at 0 days and not removable, 0 to 365 days, the grace period, Add device to retire list does not retire until an admin does it from Devices > Compliance > Retire noncompliant devices, retiring removes company data and Intune management, Endpoint security > Device compliance > Notifications > Create notification); entra/identity/conditional-access/policy-all-users-device-compliance, updated 24 Mar 2026 (Entra ID > Conditional Access > Policies > New policy, exclude emergency accounts, Grant > Require device to be marked as compliant, Report-only then On, create the compliance policy first, the control doesn't block Intune enrollment). The lesson path says Devices > Compliance > Create policy, leaving out the Manage devices heading, as the retire-list sentence on Learn does. Left out: Enhanced jailbreak detection (not on the overview page this run), the compliance status values in reports (a later monitoring berth), the "Send email to end users" spelling difference on Learn (the lab uses the action list's "Send email to end user"). Bug and habit check: played every lesson right and wrong at three sizes, the Repair bay, themes, reload, an old save and Reset (test.py): no dead ends, no overflow flags, no page errors; answer positions vary in every lesson; a wrong answer in f3 lands in the Repair bay; "Report only" without the hyphen is refused, "report-only" accepted (case does not matter, as in other drills). Test changes (none loosened): test.py checks Berth F's seven lesson ids, the F picker, its lesson list, ship name, the Next builds line, the six picker letters staying inside the rail, every F lesson having two checks and a copy-then-memory or copy-copy drill pair, the f3 mistake, the f5 drills, and F locked after Reset. Verified: tools/enrolle/test.py ALL OK (42 lessons), tools/sprint/test.py run on the rebuilt Sprint. Screenshots looked at: every F brief and the f4 drill at 1280x800 and 1920x1080, plus the test's f0 and f3 briefs, f4 check, f2 drill and f6 done at all three sizes. CACHE workshop-v160. Still rough: the f4 from-memory path comes right after the brief that shows it (the same pattern as other berths; a Vigil-style recall on the next lesson would be stronger); Berths C and D still have little typing; no sound or motion yet. Needs her: nothing.
- 3 Dec 2026 (daily run): stage 5 done, Berth E "Roles and approvals" (ship Pinnace HY-05), 7 lessons (6 taught plus a six-question inspection), 35 lessons in total. She will notice: an E button in the berth picker; lessons on the two big Entra roles against Intune roles, the built-in roles, custom roles and Duplicate, role assignments (Admin Groups, Scope (Groups)), scope tags and Default, and Multi Admin Approval; typing drills for Intune Administrator, Tenant administration > Roles > All roles, Duplicate, the four Create pages, Scope (Groups), Admin Groups, the Scope (Tags) path, Default, the Access policies path and security group; "Next builds" now says Berth F. Sprint got two put-in-order cards (the custom role wizard, a protected wipe) and labs/sprint.html was rebuilt. Check: the study guide still says skills measured as of October 27, 2026; its three Berth E bullets (built-in and custom roles for Intune and Windows 365 with role assignments; scope tags and scoped administration; multi-admin approval) match the stage. Verified on Microsoft Learn: intune/fundamentals/role-based-access-control/overview, updated 16 Apr 2026 (the nine built-in role names, built-in roles can't be edited, Global Administrator and Intune Administrator have full read and write, roles are assigned to groups, Admin Groups, Scope (Groups), scope tags, Tenant administration > Roles > All roles); create-custom-role, updated 21 Aug 2026 (Create, Basics, Permissions, Scope (Tags), Review + create; Duplicate keeps permissions and scope tags and needs a unique name); scope-tags, updated 16 Apr 2026 (roles decide access, tags decide which objects; Default on untagged objects; no tag means all objects; Tenant administration > Roles > Scope (Tags) > Create; Assignments > Assign); multi-admin-approval, updated 31 Jul 2026 (a second admin approves; Tenant administration > Multi Admin Approval > Access policies > Create; apps, scripts, wipe, retire and delete among the protected resources; the approver group must be a security group; nobody approves their own request; the requester chooses Complete; requests expire after 3 days). Left out: Windows 365 roles (only named on Learn when a Windows 365 subscription exists, kept for a later berth), the 100 scope tag maximum and the 3-day request expiry (each lesson stays at three facts; both are good candidates for a later review card). Bug and habit check: played every lesson right and wrong at three sizes, the Repair bay, themes, reload, an old save and Reset: no dead ends, no overflow flags, no page errors; answer positions vary in every lesson. Test changes (none loosened): test.py checks Berth E's seven lesson ids, the E picker, its lesson list, ship name and Next builds line, a wrong answer in e5 lands in the Repair bay, and E is locked after Reset. Verified: tools/enrolle/test.py ALL OK (35 lessons), tools/sprint/test.py ALL OK. Screenshots looked at: e0 and e3 briefs, e2 drill, e4 check, e6 done at 1280x800, 1440x900, 1920x1080. CACHE workshop-v157. Still rough: at 1280 the Dock 5 title is cut with an ellipsis (an older choice, the test skips docks; a dock picker in stage 11 is the place to fix it); Berths C and D still have little typing; no sound or motion yet. Needs her: nothing.
- 2 Dec 2026, second live session (her words: "work on a loop right now to fix this- continue building etc"): stages 1 to 4 built in one loop. Berth picker and per-berth ships; Berths B, C and D, 20 new lessons, 28 in total. She will notice: A B C D buttons in the left rail, a new ship per berth, typing drills for the Automatic Enrollment path, MDM user scope, the Entra device limit setting, Apple MDM push certificate, .p7m and Managed Google Play. Verified on Microsoft Learn: enable-automatic-mdm (licences, path, None/Some/All, MDM against WIP precedence), restrictions and limits-intune-entra (two restriction types, up to 15, the Entra setting and both worked examples, hybrid joined not counted), the iOS/iPadOS enrolment guide and ADE overview (push certificate, personal options, ADE token .p7m, supervised, not for BYOD or DEM, Apple Configurator), the Android enrolment guide (Managed Google Play, the four Android Enterprise types, factory reset, the five methods, device administrator deprecated and to be blocked). Left out because not verified in this session: how often the push certificate and ADE token must be renewed, the default numbers of both device limits, minimum Android versions. test.py ALL OK at three sizes, no scroll or overflow flags; screenshots of briefs, checks, drills and done screens looked at. Rough: Berths C and D have little typing; no art, no sound; mistakes do not reach Pockle yet; the dock strip is not clickable.
- 2 Dec 2026 (live session): first demo built and pushed live. Berth A, 8 lessons, typing drills for dsregcmd /status and two dynamic device rules, Repair bay, streak, three themes. Verified against the study guide dated October 27, 2026. test.py ALL OK. Rough: no art, no sound, mistakes do not reach Pockle yet, one ship only.
