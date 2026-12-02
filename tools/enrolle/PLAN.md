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
- LESSONS: {id, title, part, brief (HTML), checks[{q, o[4], a, hint, why}], drills[{p, a, show, hint}], pass}. A lesson runs briefing -> checks -> drills -> done.
- State S in localStorage under enrolle.v1: done, plates, streak, lastDay, mistakes ("lessonId:checkIndex"), theme, current.
- Repair bay replays the checks listed in S.mistakes.
- The build sheet lights one ship part per finished lesson (data-p index = lesson index). It has 8 parts for Berth A; a new berth needs its own ship or a berth switcher, see stage 1.
- window.ENROLLE = {LESSONS, state} is for tests.
- Test: python3 tools/enrolle/test.py plays every lesson with the right answers, one wrong answer, the Repair bay, themes, reload and reset. It must end with ALL OK.

## Build stages (take the top unchecked one)
- [x] Demo: Dock 1, Berth A, Add devices to Microsoft Entra ID (8 lessons). 2 Dec 2026
- [ ] 1. Berth structure: LESSONS grouped into berths with a berth picker in the left rail (no long scrolling list), one ship per berth on the build sheet. Old saves must still load.
- [ ] 2. Berth B part one: enrolment settings and automatic enrolment for Windows (MDM user scope, licences needed, enrolment restrictions).
- [ ] 3. Berth B part two: Apple. Personal enrolment for macOS, iOS and iPadOS; corporate enrolment through Apple Business Manager.
- [ ] 4. Berth B part three: Android. Enrolment profiles, restrictions, Samsung Knox Mobile Enrollment, Google zero-touch, troubleshooting.
- [ ] 5. Berth C part one: Intune built-in and custom roles, role assignments, scope tags, multi-admin approval.
- [ ] 6. Berth C part two: compliance policies for all platforms, and Conditional Access that requires a compliant device.
- [ ] 7. Berth C part three: Windows Hello for Business, Windows LAPS, local group membership.
- [ ] 8. Dock 1 exam: a timed mixed inspection over Berths A to C.
- [ ] 9. Pockle: a bank tools/pockle/banks/enrolle.js with tap-only cards from the finished berths, and Repair bay mistakes shown first there. Keep tools/pockle/test.py green.
- [ ] 10. More life on screen: quiet motion and sound when a ship part is fitted, a daily loop (first repair of the day, streak reward). Off under reduced motion.
- [ ] 11. Dock 2, one stage per study guide heading: Autopilot and Windows deployment; configuration profiles; Intune Suite add-ons; remote actions.
- [ ] 12. Dock 3: endpoint security; device updates.
- [ ] 13. Dock 4: deploy and update apps; app protection and app configuration policies.
- [ ] 14. Dock 5: automation with PowerShell and Microsoft Graph, Security Copilot agents; monitoring and Endpoint Analytics.
- [ ] 15. Full practice exam across all five docks, weighted like the real exam.

## Needs Kaatje
- Art: she wants images for immersion in other labs. Nothing is painted here yet. Write prompts into tools/nightly/COMFY-QUEUE.md; never generate images in a run.

## Daily run log (newest first, keep 14)
- 2 Dec 2026 (live session): first demo built and pushed live. Berth A, 8 lessons, typing drills for dsregcmd /status and two dynamic device rules, Repair bay, streak, three themes. Verified against the study guide dated October 27, 2026. test.py ALL OK. Rough: no art, no sound, mistakes do not reach Pockle yet, one ship only.
