# Mega Lab nightly log

First line is checked every night: if it reads HOLD, the run changes nothing and stops.

## Deep-check rotation

Top three are next. Tonight's three move to the bottom. Pockle is not in the list (it is checked every night).

1. pyle (9 Dec, daytime cycle 11; without the CDN: the 16 bug hunts, the 5 mission predicts, the 5 mission solutions with both test inputs and 6 ghost files run in Python 3; one message fixed. The 209 drills build on each other and were not run)
2. rebble (9 Dec, daytime cycle 11; without the CDN: the 17 reference stages written to disk, 34 PHP files through php -l and 14 scripts through node --check: no syntax error)
3. passle (9 Dec, daytime cycles 10 and 12; without the CDN: 48 target solutions and all 32 "what happens when this runs" drills in PHP 8.3; two drills fixed)
4. opsle (11 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; its four missions' story and task text read)
5. vigil (11 Dec; 60 random clicks at both sizes, no errors; every learner line scanned: five 22 to 24 word lines left, they are lists of roles and read fine)
6. codex (11 Dec; 60 random clicks at both sizes, no errors; every explainer sentence of 24 words or more read: 26 rewritten)
7. controle (12 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; test.py clean apart from the test server's missing favicon; every lesson fact of 19 words or more read: two rewritten)
8. pyle-car (12 Dec; 60 random clicks at both sizes, no errors; its 26 Pockle cards read: three explanations rewritten)
9. mscodex (12 Dec; 60 random clicks at both sizes, no errors; every concept text of 20 words or more read: reads well; one real-sounding name fixed)
10. junle (13 Dec; ticket 001 played to the end with 15 commands, plus wrong forms on purpose: port-mode, vlan-id 4095, commit without root; 60 random clicks at both sizes; one fix)
11. spelle (13 Dec; 60 random clicks at both sizes, no errors; every brief and quest line of 16 words or more read: reads well)
12. shelle (13 Dec; 60 random clicks at both sizes, no errors; every task, note and option text of 19 words or more read: six rewritten)
13. junos-lab (14 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; 6477 tests passed; the field guide's model answers read: 21 long ones split)
14. hexle (14 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; every lesson sentence of 23 words or more read: two rewritten; assist suite ALL OK)
15. webble (14 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; every sentence of 23 words or more read: they are lists and read fine)
16. syncle (15 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; the start screen and Drill screen looked at; every sentence of 23 words or more read: five task lines split; all suites FAIL 0)
17. git-lab (15 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; every sentence of 19 words or more read: two lesson lines split; 27 of its Pockle card explanations rewritten)
18. meridian (15 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; every sentence of 19 words or more read: they are tables, lists and timelines and read fine)
19. seqle (16 Dec; 58 random clicks at both sizes, no errors, no sideways scroll; School and lesson screen looked at; every sentence of 21 words or more read: four rewritten)
20. proxle (16 Dec; 56 and 41 random clicks at both sizes, no errors, no sideways scroll; start screen and a phone scenario looked at; every note of 19 words or more read: two rewritten; test.py ALL OK)
21. sleeple (16 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; School screen looked at; every sentence of 21 words or more read: eight rewritten)
22. enrolle (17 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; Berth M read in full; the two longest outros split; test.py ALL OK)
23. sprint (17 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; start screen looked at; the new enrollment time grouping card's explanation split)
24. modle (17 Dec; 60 random clicks at both sizes, no errors, no sideways scroll; home looked at; every learn, bug-hunt and syntax sentence of 19 words or more read: four split)
Note, 9 Dec: Seqle's SQL can be checked without the CDN (Node 22 has SQLite built in: `node:sqlite`), and PHP 8.3 and Python 3 are installed, so the code on Pockle cards for Passle, Pyle, Sleeple and Modle can be run for real. The lab pages themselves still cannot run their code here.
Note for the rotation: the nightly sandbox cannot reach cdn.jsdelivr.net or Google Fonts (checked again 7 Dec: still blocked, no connection). Pyle and Sleeple (pyodide), Passle and Rebble (php-wasm) and Seqle (sql.js) cannot run their code here, so a deep pass on them is limited to reading, layout and whatever works without the runtime. Those labs are skipped until a run can reach the CDN (checked again on 23 Nov, fourth run: still blocked, 403); the next labs that can run are taken instead.

## Pockle numbers (17 Dec, 390x844, touch)

| Group | Cards | First visit can reach | With sample progress |
|---|---|---|---|
| Juniper Oopsies | 95 (+ live mistakes; 19 added 13 Dec) | 95 | 95 |
| Vigil | 147 | 0 | 6 |
| Controle | 67 (17 added 9 Dec, daytime) | 0 | 23 |
| Enrolle | 238 (23 added 17 Dec) | 0 | 16 |
| Junle | 112 | 112 | 112 |
| Junos Lab | 155 | 155 | 155 |
| Proxle | 112 (9 added 29 Nov) | 0 | 37 |
| Meridian | 121 (12 added 2 Dec) | 0 | 33 |
| Subnle Pocket | 127 (15 added 9 Dec, daytime) | 0 | 48 |
| Pyle | 151 (8 added 26 Nov) | 0 | 29 |
| Pyle Pocket | 694 | 0 | 226 |
| Sleeple | 118 | 0 | 48 |
| Lounge car | 26 (14 added 6 Dec) | 0 | 26 |
| Passle | 155 | 0 | 40 |
| Seqle | 119 (9 added 2 Dec) | 0 | 38 |
| Hexle | 124 | 0 | 10 |
| Webble | 128 (12 added 26 Nov) | 0 | 22 |
| Spelle | 113 (4 added 26 Nov) | 0 | 24 |
| Rebble | 116 | 0 | 26 |
| Git Lab | 115 (27 explanations rewritten 15 Dec) | 0 | 39 |
| Shelle | 121 (13 added 29 Nov) | 0 | 24 |
| Syncle | 126 | 0 | 24 |
| Modle | 106 | 0 | 33 |

- 17 Dec: total 3386 cards in 23 groups. First visit: 362 cards open (Juniper Oopsies, Junle, Junos Lab). With the sample progress of every lab: 1134. Enrolle got Berth M on 16 Dec (targeting profiles) but no Pockle cards for it; it now has two new units with 23 cards. Assignment filters (11): what a filter is for, Tenant administration > Assignment filters > Create, Managed devices or Managed apps, checked at check-in, why there is no group wait, Include or Exclude, both modes in a scenario, the three parts of a rule, 200 per tenant, 3,072 characters. Enrollment time grouping (12): what it does and why, set in the enrollment policy, the Windows, Apple and Android methods, a static security group with membership Assigned, the Intune Provisioning Client as owner and its other name, one group per policy, new enrolments only, the failures report. They open when m1 and m3 are done in Enrolle. Every fact comes from the Berth M lesson, which the daytime session checked on Microsoft Learn. Vigil now has 147 (its bank is generated by the Vigil sessions). A 10-card mix played to the result screen with 31 taps: no errors. Launcher labs with no Pockle set: Sprint and Opsle (they reuse other labs' cards) and the two Codex reference books, as before.
- 15 Dec: total 3336 cards in 23 groups. Enrolle got Berth K on 14 Dec (Windows configuration profiles) but no Pockle cards for it; it now has two new units with 18 cards. Settings catalog and ADMX (9): what a configuration profile does, settings catalog versus Templates, device firmware is a template, Administrative Templates are built into the catalog, the old template type is read-only, Import ADMX, what an ADML file is, the 1 MB limit, up to 20 files. Dependencies and GPO analytics (9): mozilla.admx before firefox.admx, NamespaceMissing means Windows.admx, combo box fails, what Group Policy analytics shows, save the GPO report as XML, less than 4 MB, MDM Support, Migrate is best effort, no Migrate for AppLocker or Firewall rules. They open when k2 and k5 are done in Enrolle. Every card comes from Enrolle's own Berth K briefs (no new facts). A first visit still reaches 362 (all Juniper); with sample progress 1134 are open (the sample has no Berth K progress). Today's reviews 0/3 on a first visit, 0/23 with sample progress. Home and every tab tapped on both visits: no errors, no typing fields, no sideways scroll. 27 Git Lab card explanations rewritten (they were fragments like "Create and switch in one move."). Fewest cards now: the Lounge car 26 (covers both orders already), Controle 67 (mirrors its days), Juniper Oopsies 95. Still no set: Sprint (it is itself a drill) and the two Codex references. `tools/pockle/test.py` now also checks that Enrolle Berth K progress unlocks its cards.
- 14 Dec: total 3318 cards in 23 groups. Enrolle got Berth I (Windows 11 upgrades, Windows Backup) on 12 Dec and Berth J (Windows 365 Cloud PCs) on 13 Dec, but no Pockle cards for either; it now has four new units with 33 cards. Windows 11 upgrades (9): the Work from anywhere report, Endpoint analytics, a device that can't run Windows 11 stays on Windows 10, the feature update policy, Feature update to deploy, submitting accepts the license terms, no downgrade, deferral 0 in the update ring, the not-capable box. Backup and restore (8): what it saves, settings catalog, Sync your settings, Entra joined or hybrid joined, Not configured turns restore off, the restore page during enrolment, hybrid can't restore, self-deploying can't restore. Cloud PCs and networks (9): what a Cloud PC is, groups of users, no nested groups, no licence no Cloud PC, hybrid needs an ANC, only Entra Join may use the Microsoft hosted network, what an ANC does, the first check, every one to six hours. Images (7): gallery images, Microsoft 365 Apps, you keep a custom image up to date, Enterprise only, Generation 2, generalized and never enrolled, up to 20. They open when i2, i4, j2 and j4 are done in Enrolle. Every card comes from Enrolle's own Berth I and J briefs (no new facts). A first visit still reaches 362 (all Juniper); with sample progress 1134 are open (the sample has no Berth I or J progress). Today's reviews 0/3 on a first visit, 0/23 with sample progress. A 10-card mix took 31 taps to the result screen (recall on). No errors, no typing fields, no sideways scroll; the Python and Subnetting tabs are there. Opsle carries copies of the banks and had missed yesterday's 11 Shelle explanation rewrites; it is rebuilt. 16 card explanations rewritten (Hexle 12, Git Lab 4) plus 3 in the Junos Lab and Junle banks. Fewest cards now: the Lounge car 26 (covers both orders already), Controle 67 (mirrors its days), Juniper Oopsies 95. Still no set: Sprint (it is itself a drill) and the two Codex references. `tools/pockle/test.py` now also checks that Enrolle Berth I and J progress unlocks their cards.
- 13 Dec: total 3285 cards in 23 groups. Juniper Oopsies is the set that is open on a first visit, so it grew again: 76 to 95, and a first visit now reaches 362 cards instead of 343. New: show interfaces descriptions (with an s), clear interfaces statistics, set system services ssh, ntp server and name-server under system, class super-user, show arp no-resolve, rstp edge for portfast, ping count 100 rapid, file list, show chassis environment, monitor interface traffic, show system uptime, insert term before deny-all, up 2, show in config mode shows the candidate, one unit cannot both switch and route, set vlans NAME vlan-id, show route ... exact. Every command is one the Junos Lab already teaches. With sample progress 1134 are open. Today's reviews 0/3 on a first visit, 0/23 with sample progress. A 10-card mix took 31 taps to the result screen (recall on). No errors, no typing fields, no sideways scroll; the Python and Subnetting tabs open fine. 11 Shelle card explanations rewritten (they were fragments that did not explain the flags). Fewest cards now: the Lounge car 26 (covers both orders already), Controle 67 (mirrors its days), Juniper Oopsies 95. Still no set: Sprint (it is itself a drill) and the two Codex references. `tools/pockle/test.py` now guards all 95 Oopsies.
- 12 Dec: total 3266 cards in 23 groups. Enrolle got Berth H on 11 Dec (Windows Autopilot, six lessons) but no Pockle cards for it; it now has two new units with 20 cards. Autopilot kinds and modes (10): no image to build, a deployment profile versus a device preparation policy, only Windows Autopilot does hybrid join, device preparation needs no registration, user-driven, who signs in first when pre-provisioned, self-deploying has no user, the TPM rules out a virtual machine, self-deploying can't hybrid join. Profile, names and status page (10): where the profile lives, Deployment mode has two choices, 0x80180005, Convert all targeted devices, Apply device name template, hybrid devices only get a prefix, which name is allowed, %SERIAL%, what the ESP shows, the setting that turns it on. They open when h1 and h4 are done in Enrolle. Every card comes from Enrolle's own Berth H briefs (no new facts). A first visit still reaches 343 (all Juniper); with sample progress 1115 are open (the sample has no Berth H progress). Today's reviews 0/3 on a first visit, 0/23 with sample progress. A 10-card mix took 31 taps to the result screen (recall on). No errors, no typing fields, no sideways scroll; the Python and Subnetting tabs open fine. Three Lounge car card explanations rewritten. Fewest cards now: the Lounge car 26 (covers both orders already), Controle 67 (mirrors its days), Juniper Oopsies 76. Still no set: Sprint (it is itself a drill) and the two Codex references. `tools/pockle/test.py` now also checks that Enrolle Berth H progress unlocks its cards.
- 11 Dec: total 3246 cards in 23 groups. Juniper Oopsies is the set that is open on a first visit, so it grows first: 63 to 76, and a first visit now reaches 343 cards instead of 330. New: show | compare rollback 2, show system alarms when chassis alarms are empty, show chassis hardware for a serial number, load override wipes the candidate, rename interfaces, commit at, annotate, | last, | find, | count, | save, show route protocol ospf, show ethernet-switching interface. Every command is one the Junos Lab already teaches. Enrolle Berth D had the thinnest unit in the lab (d1 with 5 cards); 7 added from Enrolle's own d1 to d3 briefs (the full BYOD name, COBO, the two questions, fully managed, a QR code for a few devices, Knox is Samsung only, zero-touch needs a reseller). With sample progress 1115 are open. Today's reviews 0/3 on a first visit, 0/23 with sample progress. A 10-card mix took 31 taps to the result screen (recall on). No errors, no typing fields, no sideways scroll. Two Oopsies were drafted and dropped because they could not be checked against Juniper's docs from here (the ELS native VLAN also being a vlan member, and the RSTP edge wait on a PC port). Four card explanations rewritten (Subnle Pocket 2, Meridian 1, Controle 1). Every card explanation outside Vigil and Pyle Pocket is now under 19 words a sentence. Fewest cards now: the Lounge car 26 (covers both orders already), Controle 67 (mirrors its days), Juniper Oopsies 76. Still no set: Sprint (it is itself a drill) and the two Codex references. `tools/pockle/test.py` now guards all 76 Oopsies.
- 10 Dec: total 3226 cards in 23 groups. Juniper Oopsies had the fewest cards of the sets that are open on a first visit (43); it now has 63, so a first visit reaches 330 cards instead of 310. New: 13 Cisco habits and their Junos form (configure, show configuration, show route, show vlans, vlan members for an access port, interface-mode trunk, show ospf neighbor, show bgp summary, show lacp interfaces, show lldp neighbors, show log messages, clear ethernet-switching table, interface-range) and 7 slips with the CLI itself (top, edit only moves you, delete versus deactivate, show system commit, commit comment, rescue save, a VLAN name or its ID on a port). Every command is one the Junos Lab or Junle already uses. With sample progress 1102 are open. Today's reviews 0/3 on a first visit, 0/23 with sample progress. A 10-card mix took 31 taps to the result screen (recall on). No errors, no typing fields, no sideways scroll. Opsle carries copies of the banks and had missed the 15 Subnle Pocket cards from 9 Dec; it is rebuilt. 20 card explanations rewritten (Passle 16, Rebble 2, Subnle Pocket 1, Hexle 1). Fewest cards now: the Lounge car 26 (covers both orders already), Juniper Oopsies 63, Controle 67 (mirrors its days). Still no set: Sprint (it is itself a drill) and the two Codex references. `tools/pockle/test.py` now guards all 63 Oopsies.
- 9 Dec: total 3174 cards in 23 groups. Enrolle's Berths A to D had only 30 cards (about four per unit) while E to G had 59; they now have 56. New: registered suits personal devices, hybrid only when something still needs on-premises AD, hybrid is registered in Entra ID, two YES lines in dsregcmd, dynamic groups need P1 and hold users or devices, what enrolment adds, where the Automatic Enrollment switch is, MDM user scope None, WIP wins on a personal device, up to 15 devices, the Entra limit skips hybrid joined devices, the platform restriction can block personal devices, the push certificate is for Apple only, user enrollment manages a work partition, no reset for personal Apple options, ADE enrols in Setup Assistant, the .p7m token, ADE is not for personal devices, Apple Configurator, Managed Google Play first, the owner installs Company Portal, the apps Intune adds, a scanner is Dedicated, all company Android types start with a reset, the restriction check. Every card comes from Enrolle's own briefs (checked on Microsoft Learn by the daytime sessions). Juniper Oopsies got 4 Cisco habits that are open on a first visit (| include is | match, | exclude is | except, no shutdown is delete ... disable, keep a commit confirmed with a second commit). A first visit now reaches 310 (all Juniper); with sample progress 1067 are open. Today's reviews 0/3 on a first visit, 0/23 with sample progress. A 10-card mix took 31 taps to the result screen (recall on). No errors, no typing fields, no sideways scroll. Six card explanations rewritten (Webble 4, Shelle 1, Syncle 1). Fewest cards now: the Lounge car 26 (covers both orders already), Juniper Oopsies 43, Controle 50 (mirrors its days), Modle 106. Still no set: Sprint (it is itself a drill) and the two Codex references.
- 8 Dec: total 3144 cards in 23 groups. Controle had the fewest cards after the Lounge car (30, six per day); it now has 50. Day 1: smart lockout's 10 tries, Report-only, the P1 licence, how wide to scope the MFA policy. Day 2: Eligible, a stolen session has already passed MFA. Day 3: a password reset does not undo consent, the basic sign-in set, the admin consent workflow, where old grants live. Day 4: Storage Blob Data Reader, the container is the smallest scope, Contributor can list the account keys, the Identity page. Day 5: 90 days of soft delete, the private endpoint, Key Vault Reader sees no values, access policies stop counting after the switch to Azure RBAC, purge protection cannot be turned off, who removes a Delete lock. Every card comes from Controle's own lesson facts (no new facts); they open with their day. Sprint reads the Controle bank, so it was rebuilt (398 cards, was 378). A first visit still reaches 306 (all Juniper); with sample progress 1057 are open. Today's reviews 0/3 on a first visit, 0/23 with sample progress. A 10-card mix took 31 taps to the result screen on both visits (recall on). No errors, no typing fields, no sideways scroll; the Python and Subnetting tabs open fine. Six Hexle card explanations rewritten (they were notes, not sentences). The Lounge car (26) is left as it is: its cards already cover both orders, the Glossary and the Reference page. Still no set: Sprint (it is itself a drill) and the two Codex references.
- 7 Dec: total 3124 cards in 23 groups. Enrolle got Berth G on 5 Dec (Windows Hello for Business, Windows LAPS, local groups) but no Pockle cards for it; it now has two new units with 22 cards. Windows Hello for Business (10): PIN or biometrics, it acts at enrolment, where the tenant-wide policy lives, Disabled, Not configured, TPM Required by default, PIN character rules start at Not allowed, the last 5 PINs, an Account protection profile for devices already enrolled, Credential Guard. LAPS and local groups (12): one account per device, Cloud for Entra joined, Active Directory for domain joined, the Entra switch to turn on first, Intune shows only Entra backups, where to read it, Rotate is one device at a time, Cloud Device Administrator, the Local user group membership profile, Add (Update), Add (Replace), Replace wins. They open when g2 and g5 are done in Enrolle. Every card comes from Enrolle's own Berth G briefs (the daytime session checked them on Microsoft Learn). A first visit still reaches 306 (all Juniper); with sample progress 1051 are open (the sample has no Berth G progress). Today's reviews 0/3 on a first visit, 0/23 with sample progress. A 10-card mix took 31 taps to the result screen on both visits (recall on). No errors, no typing fields, no sideways scroll. The "Labs in the mix" heading no longer wraps onto two lines on a phone. All 389 Junos Lab, Shelle and Spelle card explanations scanned: only one is over 21 words, and it reads fine. Fewest cards now: the Lounge car 26, Controle 30 (it mirrors its days), Modle 106. Still no set: Sprint (it is itself a drill) and the two Codex references. `tools/pockle/test.py` now also checks that Enrolle Berth G progress unlocks its cards.
- 6 Dec: total 3102 cards in 23 groups. The Lounge car had the fewest cards (12); it now has 26. New: brackets first ((2 + 3) * 4), "4" + "4" is 44, 3drinks = 3 is a SyntaxError, a typo in a name is a NameError, what = does, the apples sum from the lesson, Brasswick's ledger showing 24 (the tip multiplied), print() does not store, what TypeError means, read the last traceback line first, a name that explains itself, an f-string, pwd and ls. Every card comes from the car's own lessons, Glossary, Reference and Good habits pages, and every snippet was run in python3. They open after one visit to the car. A first visit still reaches 306 (all Juniper); with sample progress 1051 are open. Today's reviews 0/3 on a first visit, 0/23 with sample progress. A 10-card Lounge car round took 30 taps to the result screen (recall on). No errors, no typing fields, no sideways scroll; the Python and Subnetting tabs open fine. Three card explanations rewritten (Controle 2, Juniper Oopsies 1). Fewest cards now: the Lounge car 26, Controle 30 (it mirrors its days), Enrolle 67. Still no set: Sprint (it is itself a drill) and the two Codex references.
- 5 Dec: total 3076 cards in 22 groups. Enrolle got Berth F on 4 Dec (compliance and Conditional Access) but no Pockle cards for it; it now has two new units with 21 cards. Compliance rules (10): what a compliance policy is, noncompliant, the tenant-wide settings, no policy counts as Compliant by default, Not compliant closes that gap, the 30-day validity period, where the settings live, one policy per platform, the Compliance settings tab, the Android Enterprise Profile type. Actions and access (11): Mark device noncompliant is built in, it runs at 0 days, a grace period is its schedule, up to 365 days, the retire list needs an admin, Send email needs a notification, Intune marks and Entra blocks, the Grant control, it does not block enrolment, start in Report-only, leave out the break-glass accounts. They open when f2 and f5 are done in Enrolle. Every card comes from Enrolle's own Berth F briefs (the daytime session checked them on Microsoft Learn). A first visit still reaches 306 (all Juniper); with sample progress 1025 are open (the sample has no Berth F progress). Today's reviews 0/3 on a first visit, 0/22 with sample progress. A 10-card mix took 41 taps to the result screen (recall on, so each card is reveal, pick, next). No errors, no typing fields, no sideways scroll; the Python and Subnetting tabs open fine. Three card explanations that did not explain anything were rewritten (Rebble, Seqle, Webble). Fewest cards now: Controle 30 (it mirrors its days), Enrolle 67, Modle 106. Still no set: the Lounge car, Sprint and the two Codex references. `tools/pockle/test.py` now also checks that Enrolle Berth F progress unlocks its cards.
- 4 Dec: total 3055 cards in 22 groups. Enrolle got Berth E on 3 Dec (roles and approvals) but no Pockle cards for it; it now has two new units with 16 cards (Intune roles: the two big Entra roles, smallest role, Read Only Operator, Policy and Profile Manager, what Duplicate keeps, the unique name, the third wizard page; scope tags and approval: roles go to groups, Assignments > Assign, what tags decide, Default, where tags are made, what Multi Admin Approval guards against, wipe is protected, nobody approves their own request, security group). They open when e2 and e5 are done in Enrolle. Every card comes from Enrolle's own briefs, which the daytime session checked on Microsoft Learn. A first visit still reaches 306 (all Juniper); with sample progress 1025 are open. Today's reviews 0/3 on a first visit, 0/22 with sample progress. A 10-card mix took 33 taps to the result screen. No errors, no typing fields, no sideways scroll. Four card explanations rewritten (Git Lab 2, Hexle 2). Fewest cards now: Controle 30 (it mirrors its days), Enrolle 46, Modle 106. Still no set: the Lounge car, Sprint and the two Codex references. `tools/pockle/test.py` now also checks that Enrolle Berth E progress unlocks its cards.
- 3 Dec: total 3039 cards in 22 groups. Enrolle (MD-102, new on 2 Dec) had no Pockle set at all; it now has 30 cards in eight units, two per berth (join types; dsregcmd and groups; automatic enrolment; restrictions and limits; push certificate and personal Apple devices; ADE; Managed Google Play and work profiles; company Android devices). A unit opens when its last lesson is done in Enrolle (l4, l6, b4, b6, c1, c4, d1, d4), so nothing is asked before it is taught. Every card is drawn from Enrolle's own briefs; answers spread over all positions so guessing the middle does not pay. A first visit still reaches 306 (all Juniper); with sample progress in every lab 1025 are open. Today's reviews 0/3 on a first visit, 0/22 with sample progress. An Enrolle solo round played to the result screen in 30 taps. No errors, no typing fields, no sideways scroll. One wrong Rebble card fixed (see the entry). Fewest cards now: Controle and Enrolle 30 each (both mirror their lessons), then Modle 106. Still no set: the Lounge car, Sprint (it is itself a drill over Vigil, Controle and Enrolle) and the two Codex references. `tools/pockle/test.py` now also checks that Enrolle progress unlocks its cards.
- 2 Dec: total 3009 cards in 21 groups. A first visit on a phone still reaches 306 (all Juniper); with sample progress in every lab 1015 are open (the new cards sit in units the sample has not finished). Today's reviews 0/3 on a first visit (three 5-card Juniper warm-ups, about three minutes), 0/21 with sample progress. A 10-card mix took 31 taps to the result screen. No errors, no typing fields, no sideways scroll; the Python and Subnetting tabs open fine. Meridian got 12 cards (snapshots: revert throws the delta away, the 72-hour rule, two or three in a chain, a good snapshot name, Get-VM | Get-Snapshot with SizeGB, why removing an old one is a change, thick takes all 500 GB, the swap file at power-on; roles: features versus roles, Get-WindowsFeature | Where-Object Installed, Delayed Start, remoting logs your name). Seqle got 9 (HAVING SUM(covers) >= 7, ORDER BY goes last, ORDER BY a summed alias, the second JOIN needs its own ON, g.name AS guest and m.name AS dish, clause order with JOIN, 'Tea' || 5 is Tea5, LOWER, END closes CASE; every query run in SQLite). Fewest cards now: Controle 30 (mirrors its days), Modle 106 (mirrors its lessons), then Junle, Proxle and Subnle Pocket at 112. Still no set: the Lounge car and the two Codex references. The emptiness on a first visit is unchanged: it is a design question (ideas 1 to 4), not a card count.
- 29 Nov: total 2988 cards in 21 groups. A first visit on a phone still reaches 306 (all Juniper); with sample progress in every lab 1015 are open. Today's reviews 0/3 on a first visit (three 5-card Juniper warm-ups, about three minutes). No errors, no typing fields, no sideways scroll. Proxle got 9 cards (move: the disk stays put until qm disk move, scsi0, vMotion, datastore; ready: read-only commands, same version; dies: why a lone node refuses; bka: what one vzdump file holds; bkb: restore from A or B). Shelle got 13 (private key, the rsync trailing slash, ssh-copy-id's last password, HTTP 200, ping versus nc, 127.0.0.1, up -d after a compose edit, the (1) in Restarting (1), DB_HOST: db, php -S is a dev server, Ctrl+E, Option+B, Option+D). One Proxle card was wrong in real life (see the entry). Fewest cards now: Controle 30 (one unit per day; it mirrors its lessons), then Modle 106, Meridian 109 and Seqle 110. Still no set: the Lounge car and the two Codex references.
- 28 Nov: total 2966 cards in 21 groups. Juniper Oopsies got 17 classic slips (see the entry), so a first visit on a phone now reaches 306 cards instead of 289, all Juniper and all open without lab progress. With sample progress in every lab 1013 are open. Today's reviews 0/3 on a first visit (three 5-card Juniper warm-ups, about three minutes); after that she has Pocket mix and Sprint, still Juniper only, unless she flips "every lab" on. Nothing to do anywhere else until a lab has progress on that phone: that is still the main reason it feels empty. No errors, no typing fields, no sideways scroll. Still no set: the Lounge car and the two Codex references.
- 27 Nov: total 2949 cards in 21 groups. Controle had no Pockle set at all; it now has 30 cards in five units, one per day (see the entry). A first visit on a phone still reaches 289, all Juniper; with sample progress in every lab 996 are open; Today's reviews 0/3 on a first visit. With the every-lab switch on, all 2949 open. No errors, no typing fields, no sideways scroll; a 10-card mix played to the result screen in 35 taps. Still no set: the Lounge car (a two-order Python demo; Pyle and Pyle Pocket cover the same ground) and the two Codex references.
- 26 Nov: total 2919 cards in 20 groups. A first visit on a phone still reaches 289, all Juniper; with sample progress in every lab 984 are open; Today's reviews 0/3 on a first visit, 0/20 with samples (10 due). Vigil is a new row: greyed out on a first visit, like the other labs that need progress on this device. No errors, no typing fields, no sideways scroll; a 10-card mix played to the result screen in 31 taps.
- 26 Nov: 24 cards for units that sit later in their lab (they open when she gets there): Spelle Delve 4 (the right turn is (f + 1) % 4, the wrap to 0, (f + 3) % 4 is a left turn, the while (here() !== "stairs") loop); Webble 3D 4 (translateZ, rotateX, px is 0 in the middle, why the back face starts at 180 degrees), SVG 4 (stroke-dashoffset, offset 0 is drawn, the d attribute, the three clip-path shapes), Modern CSS 4 (the scrollbar is the clock, view() plays backwards, the sticky deck, why @supports); Pyle Errors 5 (read the traceback's last line, NameError for a typo, IndexError past the end, to_int("junk") is None, SyntaxError before anything runs) and Imports 3 (from random import randint leaves random undefined, why a random retry delay, math.sqrt). Every Python snippet run in python3. Next run: Shelle (6 in Start here, but it mirrors its 4 steps), Proxle and Modle are the smallest; Rebble and Passle units mirror their steps one to one.
- Total 2753 cards. A first visit on a phone reaches 289, all Juniper; with sample progress in every lab 978 are open (689 from 16 labs plus 289 Juniper; Today's reviews 0/19). The other cards stay locked until that lab has progress on the same device, and lab progress lives per device. This is still why it feels empty on the go.
- Due today on a first visit: 0. Today's reviews shows three 5-card warm-ups (15 cards, about three minutes), then nothing new is asked for; Pocket mix and Sprint stay available. After that she runs out of anything but Juniper.
- Python tab: 16 lessons, 1 open on a first visit. Subnetting tab: 16 steps, 1 open. Both tap-only, no typing fields anywhere.
- No blank or dead-end states found. No horizontal scroll. No console errors. Sixteen of nineteen lab rows are greyed out on a first visit; their OPEN button links to the lab.
- Launcher labs with no rehearsal set in Pockle: only the two Codex references. Fewest cards now: Proxle 103, Modle 106, Shelle 108, Spelle 109, Meridian 109. Modle and Shelle units already mirror their lessons one to one, so new cards there would repeat. Next run: Spelle's Delve unit (6) and Webble's thinnest chapters (6 each), then Pyle (6 per unit).
- 25 Nov: Sleeple got 12 cards for its three thinnest journeys (single quotes print the same, main() without the guard never runs, __name__ is "__main__", the docstring; "12" + 1 is a TypeError, 3,5 makes a tuple, Train is not train, bags = bags + 3; 12 * 3.5 is 42.0, round to 2 decimals, f "..." with a space is a SyntaxError, // and % together). Proxle got 4 for Create (log in to pve1 first, what three servers without a cluster cannot do, pvecm status before a cluster exists, one vote per node). Subnle Pocket got 6 for Sizing (61 addresses, 130 devices, a /28 holds exactly 14, the 2 lost addresses, a /29, room to double). Every Python snippet run in python3, every prefix checked with Python's ipaddress. Five card explanations rewritten (Git Lab, Syncle 2, Webble 2).
- 24 Nov, third run: Proxle got 13 cards for its thinnest units (dies: VM 102 stays down, qm stop with no quorum, fix quorum by bringing nodes back, 2 of 5 may fail; add: pvecm add on the new node, pveversion first, storage arrives by itself, 4 nodes still survive only 1 failure; move: qm migrate on the node where the VM runs; bkb: why a restore stays stopped, why backup-b is at another site, what a vzdump file name looks like, A before B). Seqle got 5 (COUNT gives one row, SUM for a total, MAX, AS for an alias, why ROUND). The Seqle "Spot the bug" card on `COUNT()` was wrong in real SQLite and now uses `COUNT *` (see the entry).
- 24 Nov, second run: Syncle got 20 cards for its three thinnest units (connect: Get-Member and -MemberType Property, Exchange needs its own sign-in, -ShowBanner:$false, -ResultSize, Disconnect-ExchangeOnline -Confirm:$false, compare a bool with $false not 'false'; users: quotes around a title with spaces, 403 needs a write scope, no output after Update-MgUser is normal, a 0 count often means a typo, a filter value without single quotes is a 400, ne needs -ConsistencyLevel eventual; reports: sorting on a property you did not ask for, System.Object[] in a CSV, Export-Csv overwrites, .Group, Measure-Object -Sum, the e in a calculated column, AuditLog.Read.All for SignInActivity). Git Lab got 10 (ls, git init makes no commit, undo a wrong git init by deleting .git, .gitignore does not untrack a committed file, build/, # is a comment, the >>>>>>> line, git merge --abort, behind by 1 means pull, pull refuses to overwrite unsaved edits). Five long card explanations split (Meridian 3, Syncle 1, Proxle 1).
- 24 Nov: Junle got 9 cards for its two thinnest drills (Virtual Chassis: both ends must be VC ports, default priority 128, no-split-detection for a pair, master/backup/linecard, one device to manage; Layer 2 security: rogue DHCP is stopped by snooping, a trust group with no interface trusts nothing, show dhcp-security binding, a full MAC table floods like a hub). They are open on a first visit. Spelle got 9 (the if branch when it IS a wall, an if with no else, "wall" === "Wall", steps = steps + 1, adding a property, hp + 5, reassigning a const is a TypeError, a line in the outer loop only, "ab".repeat(2)); every snippet run in node. Sleeple got 7 for Berth supplies and Guest welcome (len in an f-string, print with a comma, append adds one, any loop name works, the greet f-string, bag_fee returns 36, multiplying in any order); every snippet run in python3. The default priority was checked against Juniper's docs.
- 23 Nov, fourth run: Shelle got 11 cards (the PID after &, kill %1, irdmi is port 8000's name, ps -p for a port owner, why sudo cannot run a file without x, 100644 versus 100755, dangling <none> images, chmod 700 on ~/.ssh, compose logs for a restarting service, when ports: is needed, sort -h after du). Subnle Pocket got 10 for its two thinnest units (summaries for 16 networks, 6 and 7, why 5 and 6 cannot be one /23, what a /22 covers, /24s in a /21; the end of 172.16/12, 100.100 is CGNAT, /30 and /20 wildcards, link-local is not forwarded). Every subnet answer checked with Python's ipaddress. Spelle already has two or more cards for every one of its 37 quests. Syncle's mailboxes, groups and licenses units now have 13, 8 and 8 cards.
- 23 Nov, third run: Git Lab got 15 cards for its thinnest missions (git add . for two files, untracked, git switch -c and git switch, fast-forward and where both branches point, push, the (fetch) and (push) lines of git remote -v, the team loop order, who merges the PR, checkout -b, why push before a PR, origin after a clone, the classic slip after a clone, git push from a clone). Meridian got 15 (7036, 7000, the Security log, -MaxEvents versus -Newest, Level 3, the first error, no answer below Windows, Get-HotFix sorted, who owns the middle layers, first line, scope sets priority, maintenance mode, the pipe, Tab, rollback plan for Set- and Start-). Four card explanations rewritten to read easier (Junos Lab golden.conf, Spelle if, Sleeple print versus return, Seqle aggregates).
- 23 Nov, second run: Sleeple got 12 cards for its three thinnest journeys (Print is a NameError, the mismatched quote, print("") is an empty line, range(2, 5), range(1, 9) runs 8 times, the running total printed once, range(1, 1) is empty, len of a dict, items() pairs, unpacking without items() is a ValueError, += on a dict value, Tea is not tea). Modle got 16 maths cards for its six thinnest units (1 bits in 13, binary add, << doubles, adding exponents, digits in 10 ** 6, 4 ** 3, .count(), median, sum of a slice, average with //, grid steps, row and column, wrap off the left edge, len - 1, arr[1] + arr[-1], range counting down). Every snippet run in python3.
- 23 Nov: Spelle got 15 cards (a quoted "5" and "north" misfire, let can be re-filled, i += 1, i <= 7 runs eight times, a missing ; still calls, path[3] is undefined, the last item with length - 1, an unset property, const with push, one-parameter arrows, a d6 roll, "3" + 4, the U-turn index, 2 x 5 grabs; every snippet run in node). Proxle got 7 (pvesm status, /etc/pve/nodes, /etc/pve is the cluster file system, openssl -issuer, qm stop pulls the plug, migrate a running VM needs --online, corosync.conf in /etc/pve), all from commands the lab already has.
- 22 Nov, fourth run: Junle got 15 cards for drills that had none (chassis device-count before any ae, delete unit 0 on a member, lacp periodic fast, minimum-links, Defaulted in show lacp interfaces, show poe interface, show arp interface, ping count, backup root 8192, rstp cost, bpdu-block disable-timeout, show spanning-tree bridge, OSPF reference-bandwidth, show ospf interface, clear ospf neighbor); they are open on a first visit. Meridian got 15 cards from the Virtualization lessons (Type 2 hypervisor, vmware.log, local disk ties a VM to a host, overcommit, swapping, losing vcsa-01, Get-Cluster, Storage vMotion, affinity, HA takes minutes, N+1 for three hosts, revert throws the delta away, snapshot names, thick disks, esxcli storage filesystem list).
- 22 Nov, third run: Subnle Pocket got 15 cards (172 and 252 in binary, /29 and /20 masks, blocks for .100/28 and /21, broadcast and network for /25 and /28, last host of a /22, 1000 hosts, /16 into /24s, subnet #4 of /27s, a /22 summary, 172.32 is public, the /28 wildcard; every answer checked with Python's ipaddress). Seqle got 17 cards from its own lesson mistakes (FROM missing, no such column, text without quotes, double quotes are names, two-column ORDER BY, brackets with AND and OR, calculations change nothing, WHERE before GROUP BY, a plain JOIN drops rows, = NULL finds nothing, LIKE 'Moon%', DELETE without WHERE, 1 values for 2 columns, || adds no space, brackets around a subquery, COUNT(*) after LEFT JOIN, ORDER BY only at the end; every one run in SQLite).
- 22 Nov, second run: Syncle got cards for mailboxes (ResultSize Unlimited, -Properties for forwarding, FullAccess, Send As is a recipient permission with -Trustee, the confirmation prompt, clearing forwarding with $null, AutoReplyState, the 50 GB shared limit, @{add=...} for aliases, SMTP versus smtp), groups (already a member, AdditionalProperties.displayName, Get-MgUserMemberOf, the write scope) and licenses (free seats, -RemoveLicenses @(), SPE_E3, restore by Id). Sleeple got cards for print with commas, f-string maths, a missing f, the first true elif, !=, the missing colon, not in, append, and a missing argument; every Python output was checked with python3.
- 22 Nov: Proxle got cards for its thinnest scenarios (Is this server ready, Create, Join, Backup A: log in first, hostname, network before Proxmox, a cluster of one, the fingerprint yes, the shared certificate authority, content backup, HA is not a backup, look at the file). Junle got cards for the drills that had none (show version, show route, exit, description, show vlans, ether-options speed, extensive, router-id, peer-as, advertising-protocol, show ospf neighbor, virtual-address, storage cleanup, monitor traffic, request system snapshot). Junle cards are open on a first visit, so this adds to what she can do on the train today.
- Proxle now has cards for the switch scenario (commit, root password, /32, default VLAN, trunk, MAC table, ssh) and the install basics (certificate warning, local-zfs, BIOS virtualization, ip route, resolv.conf). Meridian now covers Updates, reboots and time (Get-HotFix, RebootPending, the pair restart, the time hierarchy, VMware time sync, w32tm) and more of Roles (Spooler, Manual, WinRM, 3389, SoftwareDistribution, Get-Volume).
- Meridian now has cards for its Basics module too (team and tickets: lines, incident, problem, change, priority; stack and console: layers, maintenance mode, PowerCLI, the ways in, CMDB). They unlock from `meridian.v1` when those lessons are read.
- Already true from her earlier wishes: per-lab Today's reviews, Juniper rehearsals open without lab progress, Juniper Oopsies shown first, recall-first with hidden options, fluency labels (shaky, slow, fluent), one dragon per lab group.
- Git Lab now has a GitHub Desktop unit (15 cards from the eight Desktop tours: empty new repo, the repo list, Publish, switching rewrites the folder, tick boxes are staging, reading the diff, Summary is -m, commit is not push, the four sync button labels, pull first push last, History). It unlocks as soon as one tour is finished. Shelle got 16 cards for steps that had none (ls -1, mv rename, reading -rwxr-xr-x, look before -delete, grep -i, ps aux | grep, ping without -c, nc -z, scp direction, ssh-keygen -C, docker stop, nginx -v, compose ps versus ls, down -v, docker build -t).
- `tools/pockle/test_pockle.py` is flaky (expects a "think first" button on every card kind). `tools/pockle/test.py` is the one to trust; it now also checks that Meridian Basics and the new Syncle units unlock from lab progress.

## Pockle ideas (max five, waiting for her yes or no)

1. Dragons that grow. XP earned in a lab group feeds that group's dragon through a few stages, shown on the home screen. She would feel: every five minutes on the train makes something bigger. Size: medium (needs art, items go in the ComfyUI queue).
2. Train ride run. One button, five minutes, a clear end, and a small chest of sparks that also counts at the Workshop station. She would feel: a short session that finishes and pays out. Size: small to medium.
3. A lair instead of a list. A painted roost as the home backdrop with the dragons perched in it, the lab list folded under one button. She would feel: a place to be, not a settings page. Size: medium.
4. Exam sprint in the pocket. Sprint (built 2 Dec) is a 90-second desktop mode over Vigil, Controle and Enrolle; Pockle could offer the same three exams as a tap-only 20-card mock with a 70 percent pass mark, now including Enrolle's 89 cards. She would feel: "I am ready for AB-650, SC-500 and MD-102", measured on the train. Size: small.
- Built 26 Nov (her "continue the build with your recommendations"): "every lab" switch and the "bring my progress" card.

## Open findings (listed, not done)

- Junos Lab colo scenarios: one customer is called Acme (VLAN acme, ACME-IN, acme-sw, acme-web-1). It is the classic cartoon company, but real companies use the name too. It passed the 23 Nov sweep, so left; renaming means the VLAN, filter and host names in every colo scenario and test. Her call.
- Push access: the afternoon run of 20 Nov could not push (no repository access for that task). Its commit (`claude/mega-lab-nightly-2026-11-20c.patch`) was re-created on top of main by the evening run of 20 Nov and pushed with it; never re-apply it or any older patch in the project.
- Spelle: after a reload you always land on Lesson 0, quest 1, and choosing a chapter always opens its first quest; "next" only shows after a pass, so reaching quest 3 means redoing 1 and 2. Opening a chapter at its first unsolved quest would save clicks: her call (changes navigation).
- Spelle: the checks want exact names and shapes: `forEach(d => move(d))`, `function dash(d)`, `blocked(direction)`, the counter name `i`, `.repeat(n)`, `look("right") === "wall"` in that order, object properties in the quest's order, one `push` per item, `let` (not `const`). Real JavaScript accepts the other forms. Arrays quest 1 done literally (3 moves) ends one tile short; the extra step is only in the hint. (The `;` after `stride()` and `i += 1` in the first for loop were fixed on 23 Nov.) Each is a choice about how strict a drill is.
- Shelle: `ssh station` in the sshkey case is still answered "not quite" although the case's own `~/.ssh/config` defines that alias (case engine, not an `alt` list). Solve opens after one command and one of five clues. Mid-scenario position is lost on reload.
- Shelle accuracy, not verified on a Mac so not changed: `ssh` warns "UNPROTECTED PRIVATE KEY FILE" without `-v` too; `ps -p 4312` prints the custom `pid,lstart,command` layout instead of `PID TTY TIME CMD`; `df -h /` on macOS also prints inode columns and `/` is the sealed system volume.
- Shelle: `S.vars` and `k.vars` are written but never read, and the `$x =` pattern is a PowerShell leftover. Dead code, harmless.
- Junos Lab: 90 of 92 field-guide quiz answers are the middle option and the options are not shuffled (the prep quiz does shuffle), so guessing pays XP. Design choice.
- Junos Lab accuracy, needs a Juniper check before changing: `show spanning-tree interface` never shows a ROOT port (every forwarding port is DESG); `show vlans` uses its own Name/ID layout instead of the ELS Routing instance / VLAN name / Tag / Interfaces layout; `set vlans guest interface ge-0/0/3.0` is refused; the RSTP guide says both "do not assume RSTP is on" and "runs RSTP out of the box"; `vlan-id 4095` gives no range hint.
- Junos Lab: after Resume the tablet shows scenario 1 instead of the one being worked on; at 390 px the tablet covers half the CLI and the toolbar's second row; new hosts spawn on top of each other. `js/course.js` `renderResume` is overridden by the one in `js/prep.js` (dead code).
- Codex Microsoft: search takes the spelling literally: "licence" finds 16 entries, "license" 8. Matching both spellings would be a small search change; her call.
- Proxle: the Create scenario says `pvecm create` makes the cluster's certificate authority. On a real node `pve-root-ca` already exists from the install, and a joining node takes over the cluster's CA. Not verified against pve.proxmox.com yet, so not changed and no Pockle card written for it.
- Junle classic (`junle.html?classic=1`) has no phone layout: at 390 px the terminal text is cut off on the left and the drill panel squeezes it. The launcher opens the room instead. Layout decision.
- Junle: the first wrong answer only says "rejected. retry."; the hint starts at the second miss. Design choice.
- Codex: Python, JavaScript, PHP, Git, Shell and SQL volumes, Recipes and the Glossary now read line by line (SQL, Recipes and Glossary on 22 Nov, fourth run: nothing wrong found). The Hexle and Passle rulebooks were read on 24 Nov: nothing wrong found, 16 long lines split. Small note left alone: Shell says `ssh -v` shows UNPROTECTED PRIVATE KEY FILE, which appears without -v too.
- Git Lab (list rewritten 9 Dec, daytime cycle 8, after re-testing every command the old lines named): all of them work now (`git status -s`, `git diff --staged`, `git commit -am`, `git branch -a`, `-v`, `-d`, a new branch by name, `git tag`, `git show`, `git stash`, `git rm --cached`, `git mv`, `git rm`, `git commit --amend`, `git restore .`, `git reset HEAD~1 --soft`, `git merge --no-ff`, `ls -la`, `mkdir -p`, `echo ... > file`, `git --version`, `git help`, per-file staging, and the line about master after `git init`). Still open, her call: a mission step wants the exact commit message from the briefing. Small: `ls -la` shows "." with 3 links and 128 bytes whatever the folder holds.
- Git Lab: `write <file> <text>` and `pr open` are lab-only commands (no real equivalents typed that way). On a phone the console shows only two lines. Detective mode was not played this run.
- Modle: the Web, PHP and C++ buttons can be selected but hold no content yet (only a tooltip says so). The home shows "4 due" on a first visit before anything was practised. The subnet puzzle asks for the "smallest prefix" where it means the longest prefix that still fits.
- Opsle: its bank list lacks proxle, meridian and syncle. No mission needs them yet, so nothing is broken.
- Modle networking: Terminal and Exam open a page that says "Not built yet ... next session's work", while the hub says "5 topics, 1 mastered" and the footer "MASTERED 01 / 05" on a first visit (both are fixed text, not progress). Building them is a feature; changing the fake numbers changes her mock-up. Her call.
- Modle: the "4 due" badge on a first visit counts up to four new puzzles as due (`hud.js`, due + min(4, fresh)). Reads as reviews waiting when nothing was practised; wording choice.
- Opsle: on a first visit all four missions are locked and there is nothing to do on the page.
- Shelle: the prompt always reads `user@mbp ~ %`, also after `cd ~/Projects` and `cd station-site`. A real zsh prompt shows the folder. Fixing it means tracking the folder across steps: engine change, needs her yes.
- Spelle: 22 of 25 example boxes in the brief are wider than the 290 px brief column and scroll sideways, so the first lesson's "name, argument" diagram is cut off. Widening the brief column changes the layout: her decision.
- Webble: 69 emoji of 27 kinds (header buttons, console hints, brief, path cards, easing lab, gym, four lesson texts). She hates emoji; replacing them changes the look, so it waits for her yes.
- Hexle: two drills show the answer as placeholder text (`function tick() {}`, `function render() {}`). Tourney (flexbox and grid) is open on a first visit, before any CSS is taught. Design choices, her call (she did not pick these on 23 Nov).
- Webble: between about 760 and 1217 px wide the header runs off the right edge (toolbox, sound and export buttons). The Work screen at phone width is cramped. Both need a layout decision.
- Syncle: the "count" recall accepts a bare `3` (this is the one failing case in `tools/syncle/test.js`). The "connect" recall asks for "without the welcome text" but passes without `-NoWelcome`. Tightening either changes what the drill demands: her call.
- Syncle: several Graph commands take the user as a bare first word (`Update-MgUser x`); the real module wants `-UserId`. Not changed.
- Junle room: the first ticket visitor (Veylin) slides in a second or two after sitting down and covers an app that was just opened (seen with Rehearse and Terminal on a first visit). Not sure it is a bug; the story may want this.
- Junle room: `#wx-mist` keeps animating at opacity 0 (weather design, not changed). Since 23 Nov it is clipped by its window, so it no longer makes the page 5500 px wide.
- Meridian: event 7040 in the time ticket reads "changed from auto start to auto start"; the real message names two different start types. Story text, left alone.
- Proxle: `pveversion` prints `pve-manager/9.2-1/3a1f9c2e`. Since Proxmox VE 8 the manager version uses dots (`pve-manager/8.2.4/...`); `9.2-1` is the ISO's name. Not verified against pve.proxmox.com, so not changed.
- Junle room on a phone: the scene (`.stage`) is cover-cropped wider than the screen (about 970 px at 390), so mobile Chrome's layout viewport grows to 970 px; it renders fine but a pinch could pan sideways. Design of the room; listed only.
- Proxle: `ls -l /mnt/pve/backup-a/dump` and `ls -l /etc/pve/nodes` print the short listing; a real `-l` prints permissions, owner, size and date per line. `pveversion --verbose` prints one line (same as `-v`). `uptime`, `df -h` and `free -h` on a node are "not simulated" (honest, but they are the first things an admin types on a new server).
- Proxle, small realism gaps, not changed: `ip -br a` and `ip addr show vmbr0` print the full `ip a` (the real `-br` is a one-line-per-interface table); `vzdump ... --compress zstd` echoes the job line without `--compress zstd`; `ping` without `-c` stops by itself after three replies (a real ping runs until Ctrl+C); `pveversion -v` prints the same single line as `pveversion` (the real one lists every package); `cat /etc/hosts` on the laptop says the file does not exist.
- Pockle readability: the only card lines of 19 words or more left are in the Vigil bank, which is generated from `tools/vigil/data.js` and is being built by the daytime Vigil sessions. Left alone so the two do not collide; a Vigil session can split them.
- Pockle bank for Modle holds one Python card (`print("code"[-1])`). Modle has its own Python section, so it was left; say so if Math should stay code-free.
- Repo weight: `labs/img/junle-room/rack-front.png` (4.9 MB), `labs/img/pyle/office-car.png` (1.8 MB) and `labs/img/junle-room/room.png` (1.5 MB) are not referenced by any lab (the labs use the .webp versions). Not deleted; her call.
- `LOOP_LOG.md` and `tools/proxle/LOG.md` still mention old scheduled tasks ("Proxle night loop") that could not be deleted from inside a run. They are disabled; she can delete them by hand.
- Meridian: `nslookup` is refused as an unknown command in the DNS ticket, and `Get-EventLog` inside a session on dns-02. Both work on a real Windows Server (Get-EventLog is in Windows PowerShell 5.1, which is what a remote session on a server gives you). Adding them to the simulator is a feature: her call.
- Webble: the floating "this screen uses ..." chip is fixed to the bottom right and, at phone width, sits on top of the progress card on Home. Moving or hiding it changes the look: her call.
- Spelle: the four Delve drills have prose hints, not runnable ones; on Delve III the wall follower runs past the 600-step limit without the key. Looks intended for a final challenge; left alone.

- Junle: every ticket step I read (001 to 007) matches ELS syntax; nothing to change. The rescue save also clearing the minor alarm matches EX behaviour.
- Syncle: script files are found case-sensitively (`./get-staleusers.ps1` for `Get-StaleUsers.ps1` is "not recognized"). A Mac's disk is case-insensitive by default, so a real Mac would run it. Small; engine change.
- Opsle: "Ship the ops portal" promises "a pwsh smoke test" in its story and result, but none of its four stages (Passle, Webble, Shelle, Git Lab) writes one. Adding a Syncle stage is new content: her call.
- Git Lab: AUTOFILL on the revert step fills `git revert LAST`, which the simulator answers with "bad revision"; the step text says to replace LAST with the real id. Looks intended (it makes her read the log); listed only.
- Junle: the Split Chassis scenario shows two masters while one of the two VC ports is still Up (`vcp-255/1/1 Up`). With a link still up the members can see each other, so a real stack would not split. Both outputs would need to show the VC links down. Changing the scenario's output is a story change: listed.
- Junle: the room and the classic drill name the security VLAN `klanten` (Dutch for customers). Not a person name, so left.

- Vigil names: done 26 Nov (daytime). Kept on purpose: Lorcan, Wren and Brannoc as first names, because Syncle uses the same first names (Lorcan Ivers, Wren Ashdown, Brannoc Vale) and they passed her 23 Nov sweep; Ilsa (a movie name), Oriel, Quillon, Thessaly, Ysolde, Varenne, Mirethil.
- Vigil: the "lab opens on Tonight" check in `tools/vigil/test.py` wanted "Good evening", but the lab greets by the clock, so it failed outside the evening. Fixed 13 Dec: it now compares with the lab's own greeting for the current hour.
- Modle: the Learn page on modulo mentions Pac-Man (a real game name). Not a person or a company, so left.

- Lounge car: when you lean in (Enter), the fixed bottom labels sit on top of the desk's status strip: "Red Mesa desert" twice, and "Served. 10 coins earned." over "Water 52 min" at 1440x900. The coin count is cut off at the bottom. Lean-in sizing was tuned with her on 26 Nov, so this is listed, not changed.
- Lounge car, still refused although real Python (simulator scope, her call): `x += 1`, comparisons and True/False in an expression, print with sep= or end=, and two strings side by side (`'it' 's'`). Fixed tonight: see the 27 Nov entry.
- Controle: `tools/controle/probe.py` stops at "waiting for #back" (a 30 s timeout), also on the file that was live before tonight. `test.py` is the suite that plays every night and is clean apart from fonts the sandbox cannot reach.
- Shelle and Proxle on a phone (new since 28 Nov): the character bubble covers text for about five seconds. Wenna sits on the terminal's welcome lines (the "Click the terminal" tip), Maelis sits on the Proxle title. Both fade by themselves. Moving them changes yesterday's design: her call.
- Controle: `tools/controle/test.py` looks for `controle-demo.html` in the folder it runs from; run it from `tools/controle`. (The RBAC line listed here earlier is fixed in the lab: it now names Role Based Access Control Administrator too.)
- Code comments: yesterday's immersion pass added 26 comment lines in 15 labs; removed tonight (her rule). Older comments from before the rule are still in Codex (2), Junos Lab (1), the Lounge car (5) and Spelle (7); left for now.
## Entries

### 2026-12-17

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. Main had two daytime commits since the last run (Vigil's last three skills, Enrolle Berth M, CACHE workshop-v211). The CDN is still blocked (403), so pyle, rebble and passle stay at the top; rotation tonight: enrolle, sprint, modle.
- Pockle: first visit and seeded visit at 390x844 with touch, home and all three tabs, a 10-card mix played to the result screen, and a save with Berth M done (both new units open, a Berth M miss shows first as a Repair bay card). Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844 (launcher, every lab in the config, junle, pyle-pocket, subnle-pocket and the dockle redirect), and the touched pages again after the changes. No page errors, no console errors, no failed local requests, no sideways scroll (the blocked font host left out). Service worker lists match the files (root and Junos Lab). Every launcher entry points to a file that exists.
- Deep pass: 60 random clicks per lab at both sizes, screenshots of the Enrolle lesson screen, the Sprint start screen and the Modle home looked at. Names swept in all three: nothing new. Berth M read line by line against its own verified notes in tools/enrolle/PLAN.md: nothing wrong. No lab bug found.

Fixed
- Pockle: 23 Enrolle cards for Berth M (see Pockle numbers). tools/pockle/test.py now also checks that Berth M progress opens the new unit.
- CACHE now workshop-v212. No root js/ or css/ change, so the ?v= numbers stay. No Junos Lab change.
- Suites after the changes: pockle (also sync and typed), enrolle, sprint, proxle, vigil, hexle assist ALL OK; opsle NO ERRORS; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0; junos-lab 6477 passed, no-emoji and soak 8000 clean; controle shows only the fonts the sandbox cannot reach.

Readability: 39 rewrites
- Pockle 32 (Webble): the shortest explanations, which were shorthand like "null = no element matched." Only the explanation under each card changed, so no card id changed and her review history stays. Opsle carries copies of the banks and is rebuilt.
- Enrolle 2: the Berth K and Berth L outros (26 and 31 words) split into short sentences. No test matches them.
- Sprint 1: the explanation of the enrollment time grouping order card (in tools/sprint/order.js, rebuilt).
- Modle 4: two bug-hunt and two syntax explanations that packed two ideas into one sentence.
- Pockle (Webble), before: "null = no element matched." After: "null means querySelector found no element with the class panel. Check the class name, or whether the script runs before the HTML exists."
- Pockle (Webble), before: "both = backwards + forwards." After: "both does the work of backwards and forwards together. backwards shows the first frame during the delay. forwards keeps the last frame at the end."
- Enrolle, before: "You can pick the settings catalog or a template, import an ADMX file in the right order and move old GPOs over with Group Policy analytics." After: "You can pick the settings catalog or a template. You can import an ADMX file in the right order. And you can move old GPOs over with Group Policy analytics."

Listed
- Pockle (Webble): the card "Which attribute on a makes the click save the file?" lost its `<a>` (it should read "on an `<a>` link"). The question text is part of the card's id, so fixing it resets that one card's review history. Its explanation now names the `<a>` element instead; say if the question itself should change.
- Visuals: no new ComfyUI item. Enrolle's Brindle portrait, the Sprint banner and the Modle cat are already queued. 12 open.

### 2026-12-16

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. Main had three daytime commits since the last run (Vigil trial bank to 90 questions, Enrolle Berth L, CACHE workshop-v208). Rotation: seqle, proxle, sleeple.
- Pockle: first visit and seeded visit at 390x844 with touch, home and every tab, a 10-card mix played to the result screen. Numbers above.
- Quick pass: 32 pages at 1440x900 and 390x844, and the touched pages again after the changes. No page errors, no sideways scroll, no failed local requests. The only console line is the test server's missing favicon.ico (no page links one), seen once per browser session. Every launcher entry points to a file that exists.
- Suites: see Fixed for the final run.
- Deep pass: 60 random clicks per lab at both sizes (Seqle and Sleeple without their CDN engines), screenshots of the Seqle School, Sleeple School and Proxle start and phone screens looked at. Names swept in all three: nothing new (the Seqle guests are fantasy names; the p-*.webp files are only file names). No lab bug found.

Fixed
- Pockle: 22 Enrolle cards for Berth L (see Pockle numbers).
- CACHE now workshop-v209. No root js/ or css/ change, so the ?v= numbers stay. No Junos Lab change.
- Suites after the changes: proxle, pockle (also sync and typed), enrolle, sprint, hexle assist ALL OK; opsle NO ERRORS; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0; junos-lab 6477 passed, no-emoji and soak 8000 clean; controle shows only the fonts the sandbox cannot reach. Vigil test.py reported 1 FAILED once while the random-click pass ran next to it, then ALL OK on a run of its own (Vigil was not touched tonight); worth watching.

Readability: 42 rewrites
- Seqle 4: the CASE order rule, the LEFT JOIN and SUM note, a CASE mistake bullet and the dinner rush rules.
- Sleeple 8: the if/elif rule, the main() layout, constants, quotes around numbers, // and %, f-strings, the magic number and the rush hour rules.
- Proxle 2: the vmbr0 note and the ssh refusal note on a machine that is not yours.
- Pockle 28 (Seqle 15, Sleeple 13): only the explanation under each card, so no card id changed and her review history stays. Opsle carries copies of the banks and is rebuilt.
- Sleeple, before: "When you want whole groups, // gives the whole part and % the remainder: 12 bags on trolleys of 5 is 12 // 5 = 2 trolleys and 12 % 5 = 2 bags left over." After: "For whole groups, // gives the whole part and % gives the remainder. Take 12 bags on trolleys of 5: 12 // 5 = 2 full trolleys, and 12 % 5 = 2 bags left over."
- Seqle, before: "The WHENs are checked from the top, and the first one that is true wins, so put the narrowest test first." After: "The WHENs are checked from the top. The first one that is true wins. So put the narrowest test first."
- Pockle (Seqle), before: "Both must be true: AND." After: "AND keeps a row only when both tests are true. OR would also keep dishes that are only one of the two."
- No test or check matches any of these texts.

Listed
- Visuals: no new ComfyUI item. Seqle and Sleeple have art in their Dining and journey screens; their School screens are plain reading screens in both labs, by design. Proxle has its scriptorium scene. 12 open.
- Proxle's unverified lines (pveversion format, the CA in pvecm create) are still open: pve.proxmox.com was not reachable from this run.

### 2026-12-15

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. Main had one daytime commit since the last run (Enrolle Berth K, CACHE workshop-v205). Rotation: syncle, git-lab, meridian.
- Pockle: first visit and seeded visit at 390x844 with touch, home and every tab. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844, and the touched pages again after the changes. No page errors, no console errors, no failed local requests, no sideways scroll (the blocked font and CDN hosts left out). Service worker lists match the files (13 and 29). Every launcher entry points to a file that exists.
- Suites: see Fixed for the final run.
- Deep pass: 60 random clicks per lab at both sizes, screenshots of the Syncle start and Drill screens, the Git Lab console and the Meridian Journal looked at. Names swept in all three: nothing new. No lab bug found.

Fixed
- Pockle: 18 Enrolle cards for Berth K (see Pockle numbers).
- CACHE now workshop-v206. No root js/ or css/ change, so the ?v= numbers stay. No Junos Lab change.

Readability: 34 rewrites
- Syncle 5: task lines that packed four steps into one sentence (newhires.csv, Lunet's onboarding, Test-Leavers.ps1, deptmoves) and the administrative unit member explainer. No test matches these texts; all Syncle suites FAIL 0 after the rebuild.
- Git Lab 2: "Nothing was lost" after git init, and the push-rejected lesson.
- Pockle 27 (Git Lab): only the explanation under each card, so no card id changed and her review history stays. Opsle carries copies of the banks and is rebuilt.
- Syncle, before: "Create the three people in newhires.csv using a splat per row: all CSV columns, usage location BE, enabled, with a password they must change." After: "Create the three people in newhires.csv, one splat per row. Use every CSV column, usage location BE and enabled. Give each a password they must change."
- Git Lab, before: "If someone pushed in the meantime, the histories have split (diverged) and git refuses, so their work isn't thrown away. git fetch shows what arrived, git pull --rebase replays your commit on top of theirs, then git push goes through." After: "If someone pushed in the meantime, the histories have split (diverged). Git refuses the push, so their work isn't thrown away. git fetch shows what arrived. git pull --rebase replays your commit on top of theirs. Then git push goes through."
- Pockle (Git Lab), before: "Create and switch in one move." After: "-b creates the branch and switches to it in one move. Without -b, checkout only switches."

Listed
- Visuals: no new ComfyUI item. Syncle keeps its white Memory Corridor look on purpose, Git Lab has its hangar art, and Meridian's School header is already queued. 12 open.

### 2026-12-14

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. Main had two daytime commits since the last run (Vigil trial bank, Enrolle Berth J). Rotation: junos-lab, hexle, webble.
- Pockle: first visit and seeded visit at 390x844 with touch, home and every tab, a 10-card mix played to the result screen. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844, and the touched pages again after the changes. No page errors, no console errors, no failed local requests, no sideways scroll (the blocked font and CDN hosts left out). Service worker lists match the files (12 and 29). Every launcher entry points to a file that exists.
- Suites: proxle, pockle (also sync and typed), enrolle, sprint, vigil, opsle and hexle assist ALL OK; syncle suites FAIL 0; junos-lab 6477 passed, no-emoji and soak 8000 clean. Controle test.py shows only the fonts the sandbox cannot reach.
- Deep pass: 60 random clicks per lab at both sizes, screenshots of the Junos Lab start, Hexle School and Webble home looked at, timers checked (Hexle and Webble pause when hidden; the Junos Lab 1-second tick is light and drives the commit-confirmed countdown, so left). Names swept in all three: nothing new. No lab bug found.

Fixed
- Opsle: its built file still had the Shelle card texts from before yesterday's rewrites (it copies the Pockle banks at build time). Rebuilt; it now matches Pockle.
- Pockle: 33 Enrolle cards for Berths I and J (see Pockle numbers).
- CACHE now workshop-v203. Junos Lab APP_VERSION 3.30.13, its CACHE junoslab-v65. No root js/ or css/ change, so the ?v= numbers stay.

Readability: 42 rewrites
- Junos Lab 21: the field guide's model answers (the quoted "say it like this" paragraphs). Each long sentence was split into short ones; every fact and term stays. No test reads these texts.
- Hexle 2: the head line in Rule 14 and the grid-template-areas example.
- Pockle 19: explanations that were fragments (Hexle 12, Git Lab 4, Junos Lab 2, Junle 1). Only the explanation changed, so no card id changed and her review history stays.
- Junos Lab, before: "Spanning tree protects a switched network from its own redundancy: switches elect a root bridge with BPDU packets, compute their best path to it, and logically block any extra port that would complete a loop — so broadcast frames can't circulate forever as a storm." After: "Spanning tree protects a switched network from its own redundancy. Switches elect a root bridge with BPDU packets and work out their best path to it. Then they logically block any extra port that would close a loop, so broadcast frames can't circulate forever as a storm."
- Pockle (Hexle), before: "response.json() takes a moment too." After: "response.json() also returns a promise. Put await in front of it to get the data."
- Pockle (Git Lab), before: "Stage it to include it." After: "Untracked means Git sees the file but leaves it out. git add stages it, so the next commit includes it."
- Webble's long sentences are lists (the motion cheat sheet, the build briefs) and read fine; nothing changed there.

Listed
- Visuals: no new ComfyUI item. Hexle and Webble already have art on their main screens, and the Junos Lab start stays dark at her request (2 Dec). 12 open.
- The Junos Lab field guide still has about 100 sentences over 25 words in its model answers. Tonight did the 21 longest; later runs can take the next batch.

### 2026-12-13

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. Main unchanged since the 12 Dec evening sweep (CACHE workshop-v199). Rotation: junle, spelle, shelle.
- Pockle: first visit and seeded visit at 390x844 with touch, home and every tab, a 10-card mix played to the result screen. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844, and the five touched pages again after the changes. No page errors, no console errors, no failed local requests, no sideways scroll. Service worker lists match the files (12 and 28). Every launcher entry points to a file that exists.
- Suites: proxle, pockle (also sync and typed), enrolle, sprint, vigil, opsle and hexle assist ALL OK; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0 (test.js has no failure any more); junos-lab 6477 passed, no-emoji and soak 8000 clean. Controle test.py shows only the fonts the sandbox cannot reach.
- Deep pass: Junle ticket 001 played from plugging in the cable to the last commit, with right and wrong forms; 60 random clicks per lab at both sizes; screenshots of the Junle room, Spelle's start and lesson screens and Shelle looked at. Names swept in all three: nothing new.

Fixed
- Junle room: ticket 001 refused `vlan members 10` for the server port, although VLAN staff has ID 10. Real Junos takes the VLAN's name or its ID there (Pockle teaches the same), and the room's own `show vlans` already listed ge-0/0/4 in staff. The room now reads a VLAN ID as that VLAN, so every port check (tickets 001 to 012 and the site jobs) accepts both.
- Vigil test: the greeting check only passed in the evening (see Open findings). The lab was fine.
- Pockle: 19 Juniper Oopsies cards (see Pockle numbers).
- CACHE now workshop-v200. No root js/ or css/ change, so the ?v= numbers stay.

Readability: 22 rewrites
- Junle room 5: four ticket intros and one step hint split into shorter sentences. Nothing checks these texts.
- Shelle 6: four Shortcut gym tasks that packed three keys into one line, the BSD sed note and the localhost option text.
- Pockle 11 (Shelle): only the explanation under each card, so no card id changed and her review history stays.
- Shelle gym, before: "Change 8080 into 9090: ⌥B jumps back one word, ⌥D cuts the word after the cursor, then type 9090." After: "Change 8080 into 9090. ⌥B jumps back one word. ⌥D cuts the word after the cursor. Then type 9090."
- Junle, before: "Port 20 is empty now, and an empty port that still opens into the kitchen VLAN is an open door." After: "Port 20 is empty now, but it still opens into the kitchen VLAN. That makes it an open door."
- Pockle (Shelle), before: "File name and line number for every match." After: "-r searches every file in the folder and the folders below it. -n adds the line number to each match."
- Spelle's briefs were read and already read easily; nothing changed there.

Listed
- Visuals: no new ComfyUI item. The Junle room, Spelle and Shelle already have art on their main screens, and Shelle's Wenna portrait is already queued. 12 open.
- Shelle: the BSD sed error is now shown for a GNU-style `sed -i 's/...'` (it was fixed in an earlier sweep), so that part of the old Shelle finding is closed.

### 2026-12-12

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. CDN still blocked (403). Main had moved since 11 Dec (Vigil case 26, Enrolle Berth H, CACHE workshop-v195). Rotation: controle, pyle-car, mscodex.
- Pockle: first visit and seeded visit at 390x844 with touch, home and every tab, a 10-card mix played to the result screen. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844 before the changes, and the four touched pages after. No page errors, no console errors, no failed local requests, no sideways scroll. Service worker lists match the files (12 and 28). Every launcher entry points to a file that exists.
- Suites: proxle, pockle, enrolle, sprint, vigil and hexle assist ALL OK; opsle, sync and typed clean; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0; junos-lab 6477 passed, no-emoji and soak 8000 clean. Controle test.py shows only the fonts the sandbox cannot reach and the test server's missing favicon (the same before and after tonight's change).
- Deep pass: controle, pyle-car, mscodex. 60 random clicks per page at both sizes, screenshots looked at. No dead ends, no overflow, no errors. Names swept in all three.

Fixed
- Codex Microsoft: the TAP "Real-life example" figure ended with "hand it to Jan", an ordinary real-world name. The user in that example is Jorin Pellam (jpe@ashvale.com), so it now reads "hand it to Jorin".
- Pockle: 20 Enrolle Berth H cards (see Pockle numbers).
- CACHE now workshop-v196. No root js/ or css/ change, so the ?v= numbers stay.

Readability: 5 rewrites
- Controle 2: two lesson facts that packed a list or two ideas into one sentence were split. No test or check reads them.
- Pockle 3 (Lounge car): only the explanation under each card, so no card id changed and her review history stays.
- Controle, before: "Like storage, it has two planes: the control plane manages the vault itself, the data plane reads and writes what's inside." After: "Like storage, it has two planes. The control plane manages the vault itself. The data plane reads and writes what's inside."
- Controle, before: "With Azure RBAC, only roles that may write role assignments can hand out access: Owner, User Access Administrator or Role Based Access Control Administrator." After: "With Azure RBAC, only roles that may write role assignments can hand out access. Those roles are Owner, User Access Administrator and Role Based Access Control Administrator."
- Pockle (Lounge car), before: "python reads the file from disk. Save with Ctrl S first, then run." After: "Python runs the file as it is on disk. Save with Ctrl+S first, then run."
- Codex Microsoft's concept texts were read and already read easily (no sentence over 20 words outside lists and figures), so nothing was changed there.

Listed
- Controle: random clicks can leave a left drawer (Vault, Towers) and the right Oopsies drawer open at the same time. They sit side by side and do not overlap, so it is listed only.
- Visuals: no new ComfyUI item. Controle and the Lounge car already have art on every main screen; Codex Microsoft's Recipes and Glossary banners are already queued. 12 open.

### 2026-12-11

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. CDN still blocked (403). Main had moved since 10 Dec (Vigil case 25, Enrolle dock picker, CACHE workshop-v192). Rotation: opsle, vigil, codex.
- Pockle: first visit and seeded visit at 390x844 with touch, home, a 10-card mix played to the result screen. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844 before the changes, and the five touched pages after. No page errors, no console errors, no failed local requests, no sideways scroll. Service worker lists match the files (12 and 28). Every launcher entry points to a file that exists.
- Suites: proxle, pockle, enrolle, sprint and hexle assist ALL OK; opsle, sync and typed clean; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0 (test.js no longer has its known failure); junos-lab 6477 passed, no-emoji and soak 8000 clean. vigil ALL OK; controle shows only the fonts the sandbox cannot reach.
- Deep pass: opsle, vigil, codex. 60 random clicks per page at both sizes, screenshots looked at. No dead ends, no overflow, no errors. Opsle's four missions read; Vigil's learner text scanned (data.js); every Codex explainer sentence of 24 words or more read.

Fixed
- No lab bugs found tonight.
- Pockle: 13 Juniper Oopsies and 7 Enrolle cards (see Pockle numbers). Sprint and Opsle rebuilt from the banks.
- CACHE now workshop-v193. No root js/ or css/ change, so the ?v= numbers stay.

Readability: 30 rewrites
- Codex 26 (Junos 8, Python 7, HTML and CSS 2, JavaScript 3, PHP 4, SQL 1, HTTP 1): long explainer sentences split, no fact changed. No test or search index depends on them.
- Pockle 4 (Subnle Pocket 2, Meridian 1, Controle 1): only the explanation under each card, so no card id changed and her review history stays.
- Codex (Junos), before: "That is why static bundles are a bad habit: the failure mode of a mis-patched cable becomes a working-looking bundle that drops half the traffic." After: "That is why static bundles are a bad habit. With a mis-patched cable, the bundle looks fine but drops half the traffic."
- Codex (Python), before: "On a server the same discipline matters more, not less: system Python belongs to the operating system, and installing into it with sudo pip is how you break the tools your distribution depends on." After: "On a server this matters even more. System Python belongs to the operating system. Installing into it with sudo pip can break the tools your distribution depends on."
- Pockle (Subnle Pocket), before: "4 networks = 2^2: /24 - 2 = /22, and 8 is a multiple of 4." After: "4 networks is 2 to the power 2, so take 2 off the prefix: /24 becomes /22. It lines up because 8 is a multiple of 4."

Listed
- Codex PHP says copying an array "really copies it, which is safe but costly for large data". PHP copies arrays lazily (copy-on-write): the real copy only happens when one side changes. php.net does not spell this out on the arrays page, so the line was left as it is.
- Vigil: five learner lines of 22 to 24 words. They are lists of roles and tools and read fine; Vigil's text is kept by the daytime Vigil sessions.
- Visuals: one new ComfyUI item, an ink-line observatory dome for Vigil's Tonight greeting (the screen she opens every evening has no art apart from Mirethil's small portrait). Needs her yes. 12 open.

Needs her decision
- Pockle ideas 2 and 4 (train ride run, exam sprint in the pocket), the Brindle portrait, the Sprint banner and the Vigil dome.

### 2026-12-10

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. CDN still blocked (403). Main unchanged since the daytime loop (CACHE workshop-v189). Rotation: enrolle, sprint, modle.
- Pockle: first visit and seeded visit at 390x844 with touch, home, a 10-card mix played to the result screen. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844, before and after the changes. No page errors, no console errors, no failed local requests, no sideways scroll. Service worker lists match the files (12 and 28). Every launcher entry points to a file that exists.
- Suites after the changes: proxle, pockle, enrolle, sprint, vigil and hexle assist ALL OK; opsle, sync and typed clean; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0; junos-lab 6477 passed, no-emoji and soak 8000 clean; controle shows only the fonts the sandbox cannot reach.
- Deep pass: enrolle (random clicks at both sizes; every lesson, hint and outro line scanned; test.py plays all 49 lessons), sprint (a run played wrong on purpose at 390 and 1440: order, pick and type cards, the stopped-clock feedback read, no overlap), modle (about 50 random clicks at both sizes; every learn page and every syntax and bug-hunt explanation read). No dead ends, no overflow, no page errors.

Fixed
- Modle, syntax drill "unbalanced bracket": the explanation said a missing bracket "often reports the error on the line after the real mistake". That was true for old Python. Python 3.10 and later says `'[' was never closed` and points at the line where the bracket opened (checked in Python 3.13). The text now says that.
- Name: a Pockle card for Rebble (and its copy in Opsle) used "Smith, J" as the example CSV cell. It is now "Mossvane, Ysolde".
- Opsle was built before the 9 Dec Subnle Pocket cards; rebuilt from the banks.
- Pockle: 20 Juniper Oopsies (see Pockle numbers).
- CACHE now workshop-v190. No root js/ or css/ change, so the ?v= numbers stay.

Readability: 26 rewrites
- Pockle 20 (Passle 16, Rebble 2, Subnle Pocket 1, Hexle 1): only the explanation under each card, so no card id changed and her review history stays. Modle 5 (two bug-hunt and one syntax explanation, two Learn lines). Enrolle 1 (the Berth E outro). No test or check matches any of them.
- Pockle (Passle), before: "Constructor promotion declares, types and fills." After: "This is constructor promotion. One line declares the property, gives it a type and fills it."
- Pockle (Passle), before: "Send the redirect and stop." After: "A redirect is only a header. The script keeps running after it, so stop it with return or exit."
- Modle, before: "This gives the same list a second name rather than making a copy, so appending changes the caller's original list too. The function looks pure and quietly is not." After: "This gives the same list a second name. It does not make a copy. So appending also changes the caller's original list. The function looks like it leaves its input alone, but it does not."

Listed
- Visuals: one new ComfyUI item, a line-drawn start screen banner for Sprint (it has no art at all). Needs her yes, like the Brindle portrait. 11 open.
- Pyle Pocket card 576 explains an AttributeError with a comma splice ("read the error name, it points to the kind of mistake"). That bank is generated from `tools/pyle-pocket/lessons_d.py`; left for a Pyle Pocket rebuild.

Needs her decision
- Pockle ideas 2 and 4 (train ride run, exam sprint in the pocket), the Brindle portrait and the Sprint banner.

### 2026-12-09, daytime loop, cycle 14 (last of the day)

Checked (no lab file changed)
- Rebased on main (nothing new).
- Junos lab: a 29-command sequence through its own engine. A VLAN and a description only show after commit; `show | compare` lists the candidate; deleting a VLAN that a port still uses fails `commit check` and `commit` with the reason; after the member is removed the commit goes through and `show vlans` follows; `rollback 1` plus commit brings the VLAN back; `show system commit` lists the commits; `rollback 99` is refused. All as on a real switch.
- End-of-day state: proxle, pockle, sprint, vigil, enrolle, hexle assist ALL OK; opsle and pockle sync NO ERRORS; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0; junos-lab 6477 passed, no-emoji and soak 8000 clean. Quick pass over all 34 pages at 1440x900 and 390x844: no page errors, no failed requests, no sideways scroll. main is at CACHE workshop-v189.

Not reached today
- Syncle: whether every Set-, Add- and Remove- cmdlet shows in the matching Get- afterwards (its suites pass, but that specific check was not written).
- Sleeple's type and fix drills and Pyle's 209 drills run in order with earlier lines in scope.
- A played Junle ticket in the room; Spelle's quest hints in node (last done 23 Nov).

The daytime loop ends here. Fourteen cycles, 13 pushes with lab changes. The normal nightly check runs at 02:20.

### 2026-12-09, daytime loop, cycle 13

Checked (no lab bug found this cycle)
- Rebased on main (nothing new).
- Looked for drill sets that earlier harnesses missed. Passle keeps 329 more drills in a list called MORE; the 169 that show code and ask what it prints or what happens were run in PHP 8.3. All right. (Where PHP 8.3 adds a deprecation notice before the output, as for a float array key, the printed value is still the drill's answer.)
- Opsle's embedded card set is the Pyle Pocket set, already run in cycle 9. Hexle's "out" and "err" drills ask about colours, timing and what an error means, in words: nothing to run.

Added (her rule: a clean cycle gets content)
- Pockle: 15 Subnle Pocket cards for its three thinnest units, five each. Bits and octets: 224 and 192 in binary, 10101010 in decimal, the value of the 3rd bit, 256 values per octet. Block size: .130 on a /26, a /25, the 3rd octet of a /20, 10.0.0.45/29, the block after .96 on a /27. Splitting: a /24 into /27s, a /26 into /28s, a /23 into /25s, subnet #3 of 172.16.0.0/22 in /24s, subnet #6 of 10.0.0.0/24 in /28s. Every right answer was computed with Python's ipaddress, not typed by hand. Subnle Pocket goes from 112 to 127 cards.
- CACHE now workshop-v189.

### 2026-12-09, daytime loop, cycle 12

Checked
- Rebased on main (nothing new).
- Error messages: every Python, PHP and JavaScript error text quoted in the labs and the Pockle banks was collected (91 different ones) and read against the real tools. Most are either exact, or the lab's own teaching lines in Pyle's glade (left).
- Passle does have runnable drills after all: 32 "What happens when this runs?" picks, stored as JSON. All 32 were run in PHP 8.3 and the marked answer compared with what PHP says. 29 exact, one prints "1" before the error the drill names (fine), two wrong, see Fixed.

Fixed
- Passle, rule 13, two drills: `echo add('2', 3);` and `echo half(5);` were said to end in a TypeError. As shown, without strict types, PHP 8.3 prints 5 and 2 (the second with a deprecation notice): it quietly converts the values. The TypeError only comes with `declare(strict_types=1);`, which every Passle file has but these two snippets did not show. Both now start with that line, and PHP gives exactly the answer the drill marks.
- Pockle, three answers now use Python's own words instead of a shortened version: "NameError: name 'random' is not defined" (Pyle), "TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'" and "TypeError: bag_fee() missing 1 required positional argument: 'rate'" (Sleeple). All three reproduced in Python 3. The questions did not change, so her review history for these cards stays.
- CACHE now workshop-v188.

### 2026-12-09, daytime loop, cycle 11

Checked
- Rebased on main (nothing new).
- Pyle, first real run of its Python: all 16 bug hunts (the broken file must fail with the error the lab names, the fixed line must cure it), the mission's 5 predict steps, its 5 modify and make solutions against both sets of test data, and the 6 ghost files, in Python 3. One message was off, see Fixed. The lab's "(line 2)" ending is its own way of showing the line, and was left. The 209 drills were not run: each builds on lines typed before it, so they cannot run alone.
- Rebble: the reference files of all 17 stages were written to disk; 34 PHP files pass `php -l` and 14 scripts pass `node --check`.
- Passle has no predict or fix drills in the Sleeple format, so there was nothing more to run there.

Fixed
- Pyle, bug hunt "if mode = \"auto\":": the lab showed "SyntaxError: invalid syntax. Maybe you meant '==' instead of '='?". Python 3.10 and later says "Maybe you meant '==' or ':=' instead of '='?" (checked here on 3.13; the lab's own Pyodide is 3.12). The lab now shows Python's words. The hint under it already explains = against ==.
- CACHE now workshop-v187.

### 2026-12-09, daytime loop, cycle 10

Checked (nothing to fix this cycle, no lab file changed)
- Rebased on main (nothing new).
- Passle, first real run of its PHP: the solutions of all 48 targets were written to a folder and run in PHP 8.3 with each target's own request and probes (GET and POST, sequences, the injection and XSS probes): 163 runs. No warning, notice, deprecation or error. Not checked: the lab's own pass marks, which read the page in a browser.
- Sleeple, first real run of its Python: all 23 predict drills give what the lab says, and all 8 journey solutions print the lab's expected output, in Python 3. The type and fix drills that build on earlier lines could not be run alone.
- Pockle's Seqle cards: the 33 cards that ask for a value or a row count were run in SQLite with Seqle's own database. All right, including `'Solar' + 'Curry'` giving 0 and the row counts per day and per course.
- Pockle's JavaScript and CSS cards (Spelle, Webble, Hexle, Rebble) are almost all "spot the bug" or "what does this do" in words, so there was little to run.

Listed, not done
- Pockle, Seqle card "What does SQLite say here?" for ORDER BY before UNION ALL: the card says "ORDER BY must come after UNION ALL"; SQLite's own words are "ORDER BY clause should come after UNION ALL not before". Same meaning; left.

### 2026-12-09, daytime loop, cycle 9

Checked
- Rebased on main (nothing new). This cycle ran lab content through the real tools that are installed here.
- Seqle (never run before, because sql.js comes from the blocked CDN): its seed database, all 120 drills and 12 orders were loaded into SQLite 3 in Node. Every typed and fix answer runs, every predict answer is what SQLite returns, no wrong pick option gives the right result, and every order's solution turns its own steps green. Nothing wrong.
- Pockle cards with code, run for real: Passle 37 PHP cards in PHP 8.3 (all 22 "what does this print" cards exact), Pyle 55, Sleeple 63, Lounge car 14, Modle 71 and Pyle Pocket 454 in Python 3. 714 cards ran; apart from wording like "a, then b" for two lines, only the three below were wrong.
- Proxle at phone width: the page is fine (screenshot looked at); the random clicker had simply left the page. Closed.

Fixed
- Pyle Pocket and Pockle, three cards: `try: 1 / 0` with `except Exception as e: print(type(e).__name__)` had the answer "ZeroDivisionError (crash)" (and the same for ValueError and IndexError). Nothing crashes there: the except catches the error and prints its name. The label came from a rule that adds "(crash)" to any answer that is an error name. The three cards now print `"caught", type(e).__name__`, so the right answer reads "caught ZeroDivisionError" and the plain error names stay as the "it crashes" wrong answers. Changed in `tools/pyle-pocket/lessons_d.py` and the Pockle bank; both rebuilt. Her review history for these three cards starts again (they taught the wrong thing).
- CACHE now workshop-v186.

Listed, not done
- `tools/pockle/banks/pyle-pocket.js` has no generator in the repo; it was patched by hand to match the source. A small script that writes it from `tools/pyle-pocket/data.json` would keep the two from drifting.
- Passle card "What happens to $a?" (`$b = $a->modify('+1 day');`, answer "Nothing, $b is new") is only true for DateTimeImmutable. The code on the card does not show the type. Probably clear from the lesson; a one-line `$a = new DateTimeImmutable(...)` on the card would settle it. Left.

### Older (folded)

- 2026-12-09, daytime cycle 8: Meridian's frozen cargo ticket driven with 19 PowerCLI commands, nothing wrong; Git Lab's plain `git fetch` with no remote now prints nothing, like real git. Raised her own name as the operator in twelve labs (still waiting for her). CACHE workshop-v185.
- 2026-12-09, daytime cycle 7: Git Lab 54 commands compared with real git; before the first commit status says git rm --cached; git switch to a missing branch gives the real fatal message. CACHE workshop-v184.
- 2026-12-09, daytime cycle 6: Shelle's disk case (the prune now frees space for real) and script case (git update-index shows 100755); Hexle's backup Copy button only says Copied when the browser allowed it. CACHE workshop-v183.
- 2026-12-09, daytime cycle 5: copy buttons in Meridian, Pyle, Webble and Syncle only say Copied when the browser allowed it; Shelle forgets the killed process 4312. CACHE workshop-v181.
- 2026-12-09, daytime cycle 4: Shelle's notes.txt is back in station-site (a lost fix), and the `ls -la` link counts and sizes match the files. CACHE workshop-v180.
- 2026-12-12, evening (routine "Effeciency and accuracy lab"): every lab checked, habits refused as in real life, immersion pass across 25 labs (ambient motion that pauses when hidden and respects reduced motion, new NPC teaching lines, world chatter). Fixes: Syncle console tables 2px too wide and RemoteSigned-on-Mac fact, Junos Lab prep stop crash and phone menus, Subnle 'Public' range wording, Spelle Math.random range, Proxle and Junle phone overflow, Controle Wick bar off-screen, Sleeple Nox lines hidden at 1440 and below, Shelle/Pyle/Modle outputs matched to real tools, Gotham/Metropolis/DC Comics and Star Citizen names made fantasy. CACHE workshop-v199, junoslab-v64.
- 2026-12-09, daytime cycle 3: the Lounge car's interpreter compared with Python 3 on 115 snippets; semicolons get the honest limit line and `3 = x` the real message. CACHE workshop-v179.
- 2026-12-09, daytime cycle 2: Opsle, Vigil and Codex clean; 17 Controle Pockle cards (also in Sprint). CACHE workshop-v178.
- 2026-12-09, daytime cycle 1: a missed Sprint card now comes back first; Sprint's key label counts the answers; the Enrolle sound test waits for the button. CACHE workshop-v177.
- 2026-12-09: Syncle's Corvin Ashby and Orla Fenwick renamed (Corvin Ashvane, Orvanne Fernwhistle); 26 Enrolle and 4 Juniper Oopsies Pockle cards; 22 readability rewrites (Syncle 13, Enrolle 3, Pockle 6); Brindle portrait queued.
- 2026-12-08: Meridian art notes still used the old crew surnames (fixed); 20 Controle Pockle cards; 14 Hexle rule texts and 6 Hexle card explanations rewritten.
- 2026-12-07: 22 Enrolle Berth G Pockle cards; the "Labs in the mix" heading stays on one line on a phone; 30 Junos Lab readability rewrites.
- 2026-12-06: Lounge car prompt, `python nope.py`, traceback paths and `cd ..` now answer like real bash and python3; 14 Lounge car Pockle cards.
- 2026-12-05, second immersion pass: Git Lab and others take more real command forms and refuse bad habits; Junos Lab quiz shuffled, Resume reopens the current scenario, phone tablet docked.
- 2026-12-05: Vigil lock screen initial; Codex "1 match"; Codex "/" chip hidden on phones; Controle welcome text; 21 Enrolle Berth F Pockle cards.
- 2026-12-04: Modle "is" explanation corrected (small ints are cached); 16 Enrolle Berth E Pockle cards; Git Lab 6 and Modle 11 readability rewrites.
- 2026-12-03: Enrolle header no longer scrolls sideways on a phone; Rebble and Pockle say margin, not border; new Enrolle Pockle set (30); Syncle 14 rewrites.
- 2026-12-02, daytime (asked by Kaatje): Junos Lab start backdrop removed; Junle room Contract board with daily double pay and seasoned contracts. CACHE workshop-v151.
- 2026-12-02: Meridian crew surnames renamed; NAS brand names removed; Webble Junie line styled; 12 Meridian and 9 Seqle Pockle cards.
- 2026-11-29: 26 code comments from the immersion pass removed; two Proxle Maelis lines and one Proxle Pockle card corrected; 9 Proxle and 13 Shelle Pockle cards.
- 2026-11-28, immersion pass: every lab at both sizes; habits refused as in real life (Seqle, Passle, Rebble); Shelle alias and sed findings closed.
- 2026-11-28: Spelle star emoji removed; a Codex Microsoft name renamed; 17 Juniper Oopsies; Codex Microsoft 24 and Spelle 11 rewrites.
- 2026-11-27: Lounge car maths now follows Python ("4" * 3 is 444); Controle answers no longer always on top; three Controle names renamed; new Controle Pockle set (30).
- 2026-11-26, daytime (asked by Kaatje): Pockle got the every-lab switch and the bring-my-progress card; eleven Vigil names renamed with the same first letters. CACHE workshop-v136.
- 2026-11-26: no lab bugs; Vigil joined the rotation; 4 Spelle, 12 Webble and 8 Pyle Pockle cards; 25 readability rewrites (Vigil, Modle, Opsle); two Vigil art items queued.
- 2026-11-25: Git Lab push says Everything up-to-date and refuses a push with no commits; 12 Sleeple, 4 Proxle and 6 Subnle Pocket Pockle cards; 35 readability rewrites (Git Lab, Syncle, Webble, Pockle).
- 2026-11-24, third run: the Seqle COUNT() fix drill passed without fixing anything (SQLite accepts COUNT()); 13 Proxle and 5 Seqle Pockle cards; 33 readability rewrites (Meridian, Proxle, Hexle).
- 2026-11-24, daytime (asked by Kaatje): Hexle editor got Emmet-style Tab completion and six new code-review habits with 11 drills; `tools/hexle/test_assist.py` added.
- 2026-11-24, second run: Shelle Practice list said "1 steps"; 20 Syncle and 10 Git Lab Pockle cards; 40 readability rewrites (Junos Lab 25, Shelle 10, Pockle 5).
- 2026-11-24: Junle said equal Virtual Chassis priorities make two masters (Juniper: tie-breakers still pick one); fixed in four places and a quiz. 9 Junle, 9 Spelle and 7 Sleeple Pockle cards; 39 readability rewrites (Codex, Codex Microsoft, Junle).
- 2026-11-23, fourth run: Git Lab revert step only passes for the newest commit; Opsle onboarding list says BRYNDEL; 11 Shelle and 10 Subnle Pocket Pockle cards; 18 readability rewrites.
- 2026-11-23, third run: no lab bugs; 15 Git Lab and 15 Meridian Pockle cards; first readability run, 33 rewrites (Hexle, Webble, Syncle, Pockle).
- 2026-11-23, second run: Junos Lab dialogs take the keyboard focus; Junle room mist clipped by its window; 12 Sleeple and 16 Modle Pockle cards.
- 2026-11-23, daytime (asked by Kaatje): every real-sounding name in every lab renamed to a fantasy name with the same first letters (contoso.com is ashvale.com); Hexle chapter II, the Harbour, with eight new rules and habit drills; Hexle review bar no longer scrolls sideways.
- 2026-11-23: Spelle counts stride() without ;, i += 1 and ++i, and spaces inside brackets; Shelle teaches Option or Esc then Enter for a new line (Shift+Enter runs the line, like real zsh); 15 Spelle and 7 Proxle Pockle cards; one Spelle art item queued.
- 2026-11-22, fourth run: no lab bugs; 15 Junle and 15 Meridian Pockle cards; Codex SQL got two drawn diagrams after the run.
- 2026-11-22, third run: Syncle checks ignore case for start-transcript and friends; Git Lab splits on any run of spaces and says "No commits yet" in a new repo; Modle home demo only runs while on show; 15 Subnle Pocket and 17 Seqle Pockle cards.
- 2026-11-22, second run: Meridian Get-Datastore and Get-VM follow the pipe and Get-VM -Datastore works; Webble cursor dot only with a mouse; Hexle ::before and ::after wording; 19 Syncle and 9 Sleeple Pockle cards.
- 2026-11-22: Shelle wants ls -1 and takes 18 real-world forms; Junos Lab Enter waits for a running commit, a pending autosave is written on close, the field-guide checklist rests while hidden; Proxle lists vzdump files in the dump folder; 15 Proxle and 15 Junle Pockle cards.
- 2026-11-21, fourth run: Spelle spellbook buttons wrap on phones; Junle two-member Virtual Chassis shows Backup, not Linecard; 15 Proxle and 16 Meridian Pockle cards.
- 2026-11-21, third run: Codex Git says pull stops on divergent branches (Git 2.33 and later); Codex Python indentation wording; Opsle rebuilt with two hints; 15 Git Lab Desktop and 16 Shelle Pockle cards.
- 2026-11-21, second run: Webble warm-up survives a reload and explains a no-transition answer; Git Lab gives the real pathspec error for a missing file; 15 Sleeple and 15 Subnle Pocket Pockle cards.
- 2026-11-21: Proxle answers pvesh, pveum and friends as real commands; Meridian takes four real w32tm forms; Hexle accepts attributes in any order and self-closing void tags; 15 Proxle and 14 Meridian Pockle cards.
- 2026-11-20, evening run: Spelle checks ignore comments and find a loop's real closing brace; Shelle kill and sed now change what lsof, docker run and cat show; Junos Lab uplinks keep their names after a reload, Esc keeps the autosave, show interfaces terse ge-0/0/0 works; 17 Meridian Basics Pockle cards.
- 2026-11-20, afternoon run: could not push (patch pushed by the evening run); Syncle file dates hang on the frozen clock (`t_clock.js`); Junle BPDU drill wants `clear error bpdu interface`; Codex recipes wrap on a phone; 31 Syncle Pockle cards.
- 2026-11-20, midday (by hand): the four unpushed runs applied on top of main and pushed; Syncle sequence 11 (Teams) was already on main. CACHE workshop-v95.
- 2026-11-20, morning run: Git Lab took trailing-slash paths, switch, add -A, restore --staged and reset --soft HEAD^; Opsle says git init -b main; 30 Syncle Pockle cards; three art items queued.
- 2026-11-20: Hexle single-quoted attributes and phone fits; Webble Check timing, plain-quote template refused, hidden loops stopped; Syncle Next skip and Get-Member -Type; 16 Proxle and 14 Meridian Pockle cards; six art items queued.
- 2026-11-19, evening run: Meridian lesson footer wraps on phones; new Meridian Pockle bank (18 cards) and Syncle bank to 26; six Meridian art items queued.
- 2026-11-19, first night: quick pass of 31 pages clean apart from the Meridian 404s; new Proxle and Syncle Pockle banks and `tools/pockle/test.py`; Shelle took 25 real-world equivalents; Spelle accepted backtick strings and lost its two header emoji.
