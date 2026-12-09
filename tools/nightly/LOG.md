# Mega Lab nightly log

First line is checked every night: if it reads HOLD, the run changes nothing and stops.

## Deep-check rotation

Top three are next. Tonight's three move to the bottom. Pockle is not in the list (it is checked every night).

1. enrolle (9 Dec, second run; Berth A played right and wrong for 30 clicks, every brief scanned, 3 rewrites)
2. sprint (9 Dec, daytime cycle 1; every card type played wrong at both sizes, all 59 typing and 18 ordering cards read, the draw code read: two fixes)
3. modle (9 Dec, daytime cycle 1; all 12 syntax sets and 16 bug hunts run through real Python: every broken example fails the way the lab says, every good and fixed one compiles)
4. opsle (9 Dec, daytime cycle 2; 140 random clicks at both sizes, no errors, no sideways scroll)
5. vigil (9 Dec, daytime cycle 2; 140 random clicks at both sizes, test.py ALL OK, no errors)
6. codex (9 Dec, daytime cycle 2; 140 random clicks at both sizes, no errors, no sideways scroll)
7. controle (9 Dec, daytime cycle 3; 140 random clicks at both sizes, test.py played every night: only the test server's missing favicon)
8. pyle-car (9 Dec, daytime cycle 3; its own Python interpreter compared with real Python 3 on 115 snippets: sums, rounding, f-strings, print options and 20 error messages; two fixes)
9. mscodex (9 Dec, daytime cycle 3; 140 random clicks at both sizes, no errors, no sideways scroll)
10. junle (9 Dec, daytime cycle 4; light: 140 random clicks in the room at both sizes, no errors. A played ticket is still due)
11. spelle (9 Dec, daytime cycle 4; light: 140 random clicks at both sizes, no errors)
12. shelle (9 Dec, daytime cycle 4; all 10 scenarios read step by step against the folder they are typed in and against each other's output; one fix)
13. junos-lab (9 Dec, daytime cycle 5; 140 random clicks at both sizes, 6477 tests passed, no errors)
14. hexle (9 Dec, daytime cycle 6; light: 140 random clicks at both sizes, assist suite ALL OK)
15. webble (9 Dec, daytime cycles 5 and 6; light: 140 random clicks at both sizes, the two copy buttons fixed in cycle 5)
16. syncle (9 Dec, daytime cycles 5 and 6; light: 140 random clicks at both sizes, all suites FAIL 0, the two copy buttons fixed in cycle 5)
17. git-lab (9 Dec, daytime cycle 7; 54 commands run in the lab and in real git 2.43 side by side: staging per file, restore, reset --soft and --hard, branch -d before and after a merge, tag, revert, wrong names; two messages fixed)
18. meridian (9 Dec, daytime cycle 8; ticket "The cargo system has frozen" driven with 19 PowerCLI commands: output, error texts and the CMDB gate; nothing wrong)
19. seqle (9 Dec, daytime cycle 9; without the CDN: all 120 drill answers and 12 order solutions run in SQLite 3 through Node, every predict answer and every solution's own steps checked; nothing wrong)
20. proxle (9 Dec, daytime cycles 5 and 9; clicks at 1440, test.py ALL OK, the phone width looked at in a screenshot: fine)
21. sleeple (9 Dec, daytime cycle 10; without the CDN: all 23 predict drills and the 8 journey solutions run in Python 3 and compared with the lab's expected output; nothing wrong)
22. pyle (9 Dec, daytime cycle 11; without the CDN: the 16 bug hunts, the 5 mission predicts, the 5 mission solutions with both test inputs and 6 ghost files run in Python 3; one message fixed. The 209 drills build on each other and were not run)
23. rebble (9 Dec, daytime cycle 11; without the CDN: the 17 reference stages written to disk, 34 PHP files through php -l and 14 scripts through node --check: no syntax error)
24. passle (9 Dec, daytime cycles 10 and 12; without the CDN: 48 target solutions and all 32 "what happens when this runs" drills in PHP 8.3; two drills fixed)
Note, 9 Dec: Seqle's SQL can be checked without the CDN (Node 22 has SQLite built in: `node:sqlite`), and PHP 8.3 and Python 3 are installed, so the code on Pockle cards for Passle, Pyle, Sleeple and Modle can be run for real. The lab pages themselves still cannot run their code here.
Note for the rotation: the nightly sandbox cannot reach cdn.jsdelivr.net or Google Fonts (checked again 7 Dec: still blocked, no connection). Pyle and Sleeple (pyodide), Passle and Rebble (php-wasm) and Seqle (sql.js) cannot run their code here, so a deep pass on them is limited to reading, layout and whatever works without the runtime. Those labs are skipped until a run can reach the CDN (checked again on 23 Nov, fourth run: still blocked, 403); the next labs that can run are taken instead.

## Pockle numbers (9 Dec, 390x844, touch)

| Group | Cards | First visit can reach | With sample progress |
|---|---|---|---|
| Juniper Oopsies | 43 (+ live mistakes; 4 added 9 Dec) | 43 | 43 |
| Vigil | 142 | 0 | 6 |
| Controle | 67 (17 added 9 Dec, daytime) | 0 | 18 |
| Enrolle | 115 (26 added 9 Dec) | 0 | 16 |
| Junle | 112 | 112 | 112 |
| Junos Lab | 155 | 155 | 155 |
| Proxle | 112 (9 added 29 Nov) | 0 | 37 |
| Meridian | 121 (12 added 2 Dec) | 0 | 33 |
| Subnle Pocket | 127 (15 added 9 Dec, daytime) | 0 | 38 |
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
| Git Lab | 115 | 0 | 39 |
| Shelle | 121 (13 added 29 Nov) | 0 | 24 |
| Syncle | 126 | 0 | 24 |
| Modle | 106 | 0 | 33 |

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
- Shelle: `ssh station` in the sshkey case is still answered "not quite" although the case's own `~/.ssh/config` defines that alias (case engine, not an `alt` list). A GNU-style `sed -i 's/...'` in the restart case gives "(no results)" where a Mac errors ("extra characters at the end of d command"): that error would be the lesson. Solve opens after one command and one of five clues. Mid-scenario position is lost on reload.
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
- Vigil: `tools/vigil/test.py` failed one check in the lab section once tonight while the quick pass ran at the same time; run alone it was ALL OK, before and after the changes. Probably a timing flake under load.
- Modle: the Learn page on modulo mentions Pac-Man (a real game name). Not a person or a company, so left.

- Lounge car: when you lean in (Enter), the fixed bottom labels sit on top of the desk's status strip: "Red Mesa desert" twice, and "Served. 10 coins earned." over "Water 52 min" at 1440x900. The coin count is cut off at the bottom. Lean-in sizing was tuned with her on 26 Nov, so this is listed, not changed.
- Lounge car, still refused although real Python (simulator scope, her call): `x += 1`, comparisons and True/False in an expression, print with sep= or end=, and two strings side by side (`'it' 's'`). Fixed tonight: see the 27 Nov entry.
- Controle: `tools/controle/probe.py` stops at "waiting for #back" (a 30 s timeout), also on the file that was live before tonight. `test.py` is the suite that plays every night and is clean apart from fonts the sandbox cannot reach.
- Shelle and Proxle on a phone (new since 28 Nov): the character bubble covers text for about five seconds. Wenna sits on the terminal's welcome lines (the "Click the terminal" tip), Maelis sits on the Proxle title. Both fade by themselves. Moving them changes yesterday's design: her call.
- Controle: `tools/controle/test.py` looks for `controle-demo.html` in the folder it runs from; run it from `tools/controle`. (The RBAC line listed here earlier is fixed in the lab: it now names Role Based Access Control Administrator too.)
- Code comments: yesterday's immersion pass added 26 comment lines in 15 labs; removed tonight (her rule). Older comments from before the rule are still in Codex (2), Junos Lab (1), the Lounge car (5) and Spelle (7); left for now.
## Entries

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

### 2026-12-09, daytime loop, cycle 8

Checked
- Rebased on main (nothing new). Meridian: the ticket "The cargo system has frozen" driven through its own console with 19 PowerCLI commands. Meridian keeps one world (hosts, VMs, datastores, snapshots) and every Get- reads from it, so a change cannot go missing the way it did in Shelle's fixed replies. Error texts match PowerShell ("The term 'Get-Foo' is not recognized ...", "Missing an argument for parameter 'Name'"). Changes before the CMDB lookup are blocked on purpose. Nothing wrong found.
- Git Lab: every command the Open findings list called "unknown" was typed again (32 commands). All work now; the four old lines are replaced by one.

Fixed
- Git Lab: plain `git fetch` in a repo with no remote said "fatal: 'origin' does not appear to be a git repository". Real git 2.43 prints nothing there and exits clean; that error only comes when you name the remote (`git fetch origin`). The lab now does the same, with one grey line that explains why nothing happened.
- CACHE now workshop-v185.

Needs her decision
- Her own name. Her rule of 26 Nov says it must not appear in any lab. It still does, as the operator: Pyle 37 times, Meridian 23 (the vCenter user MERIDIAN\kaatje, snapshot names), Junle 16, Proxle 14, the Junle room 11, Spelle 8, Codex 6, Pockle 6, Hexle 4, Opsle 4, the Junos lab's files, and three Pockle banks. The nightly task's own text still says her name stays, and Vigil's says Vigil keeps it. Replacing it touches expected outputs, tests and saved text in twelve labs, so it waits for her: which name should the operator get, and does Vigil keep hers?

### 2026-12-09, daytime loop, cycle 7

Checked
- Rebased on main (nothing new). Git Lab only this cycle, in depth: the same 54 commands were typed into free flight and into real git 2.43 in an empty folder, and every reply compared. State holds up everywhere: `git add a.txt` stages only a.txt (b.txt stays untracked), restore and restore --staged, reset --soft keeps the change staged, reset --hard drops it, `branch -d` refuses an unmerged branch and deletes it after the merge, a tag shows in the log, revert adds a commit, wrong branch names and a second `main` give git's own errors. Several lines in Open findings above are out of date: per-file staging, `git branch <name>`, `git diff`, `git tag`, `git stash`, `git revert HEAD`, `git branch -d` and `git log -1` all work now.

Fixed
- Git Lab: before the first commit, `git status` told you to unstage with `git restore --staged <file>`. Real git says `git rm --cached <file>` there, because with no commit yet there is nothing to restore from. After the first commit both say restore --staged, as before.
- Git Lab: `git switch feat` for a branch that does not exist answered with git checkout's message ("error: pathspec 'feat' did not match any file(s) known to git"). Real `git switch` says "fatal: invalid reference: feat". The lab's own tip under it ("to create it: git switch -c feat") stays.
- CACHE now workshop-v184.

Listed, not done
- Git Lab keeps its short teaching replies where real git prints more: `1 file changed` without the insertion count, no "HEAD is now at ..." after reset --hard, a one-line Fast-forward. Her design; left.
- Not reached this cycle: the same state check for Proxle, Meridian, Syncle and the Junos labs.

### 2026-12-09, daytime loop, cycle 6

Checked
- Rebased on main (nothing new). Hexle, Webble and Syncle only got the click pass and their suites this cycle; the time went into two patterns from earlier cycles, searched across every lab.
- Pattern 1, browser calls that answer later (a promise) with no failure handling: audio play(), fullscreen, share, service worker register, AudioContext resume(). Nothing left after cycle 5's copy buttons. (Hexle, Rebble and Passle call `AC.resume()` without a catch; it only fails on a closed audio context, so it was left.)
- Pattern 2, a fix that the lab does not show afterwards. All five Shelle cases were listed command by command with the state each reply needs and sets. Port (fixed in cycle 5), SSH key and Restart hold up. Disk and Script did not, see Fixed.

Fixed
- Shelle, case "No space left on device": `docker image prune -f` said 26.8GB was freed, but after it `df -h` still showed 100%, `docker compose build` still failed with "no space left on device", and the dangling images were still listed. Now, after the prune: df shows 30G used and 24G free (56%), the build runs through, `docker images -f dangling=true` prints only its header, `docker system df` shows 7 images and 4.6GB, `du` shows /var/lib at 11G, and a second prune frees 0B.
- Shelle, case "Permission denied on my own script": after `git update-index --chmod=+x deploy.sh`, `git ls-files -s deploy.sh` still showed mode 100644. It now shows 100755, which is the whole point of that command. And after `chmod +x`, `sudo ./deploy.sh` still said "command not found"; it now runs, with a note that the script never needed sudo.
- Hexle, the backup code's Copy button: same mistake as cycle 5's copy buttons, missed by that search because the line is written differently (the random clicks found it). It said "Copied. Keep it somewhere safe." even when the browser refused, and that code is her progress backup. It now waits for the answer, tries the older copy command if the first one is refused, and otherwise says the code is selected for Ctrl+C or Cmd+C. Every other clipboard call in the repo was read after this: Rebble, Pockle, Sleeple, Passle, Modle, the Junos lab and the launcher already wait for the answer.
- CACHE now workshop-v183.

Listed, not done
- Shelle, case "Container keeps restarting": after the fix, `docker compose logs app` still shows only the old ECONNREFUSED lines. `up -d` recreates the container after a changed environment, so the old lines would be gone and a clean start would show. Not sure enough of the exact new log text to write it: left.

### 2026-12-09, daytime loop, cycle 5

Checked
- Rebased on main (nothing new). 70 random clicks per size on the Junos lab, Proxle and Meridian. Junos lab 6477 passed, proxle ALL OK, syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0 after the rebuild.
- Lost fixes: after cycle 4 found one, 24 fixes from the November entries were looked up in today's files (Shelle, Codex, Opsle, Junle, Hexle, Spelle, Meridian, Proxle, Git Lab, Webble, Modle, Codex Microsoft, Syncle). All 24 are still there. The notes.txt one was the only loss.

Fixed
- Copy buttons in Meridian, Pyle, Webble (two) and Syncle (two): each said "Copied" straight away, whether or not the browser allowed the copy. `navigator.clipboard.writeText()` answers later, through a promise, so the `try ... catch` around it never saw a refusal, and the page threw an unhandled error (found by the random clicks in Meridian). Now each button waits for the answer. Meridian says "Could not copy" and selects the code so Ctrl+C or Cmd+C works; Syncle shows the command, as it already meant to. Codex, Codex Microsoft and the Junos lab notes already did it right. Syncle changed in `tools/syncle/app.js` and `desktop.js`, then rebuilt.
- Shelle, case "Port is already allocated": after `kill 4312`, `ps -p 4312`, `ps aux | grep php` and `lsof -p 4312` still showed the dead process. Now `ps -p` prints only its header, the grep finds only itself, and lsof prints nothing, like a Mac.
- CACHE now workshop-v181.

Listed, not done
- Proxle at phone width: the random clicker found only three things to click before it ran out. Probably the desktop-only notice; not looked at further this cycle.

### 2026-12-09, daytime loop, cycle 4

Checked
- Rebased on main (nothing new). Quick pass and 70 random clicks per size on Shelle, Spelle and the Junle room: no page errors, no sideways scroll.
- Deep pass, Shelle: every step of the 10 scenarios read against the folder it is typed in. Checked and right: the `cut -d " " -f 6` step (the two spaces after INFO really make field 6 the URL), `total 32` in the old listing (four small files of 8 blocks each), the ping statistics, the port mapping lines.
- Spelle and Junle only got the click pass this cycle; nothing was read or played in depth.

Fixed
- Shelle, a fix that had gone missing: "Files and permissions" is typed in station-site and asks to rename `notes.txt`, but the file was only in ~/Projects again (the fix of 23 Nov was lost in a later rewrite of the lab). On a real Mac the `mv` answers "No such file or directory", and Tab could not complete the name. notes.txt is back in station-site: in the `ls -la` listing and in Tab completion.
- Shelle, same listing: the counts did not match the files. A Mac shows a folder's link count as 2 plus what is inside, and 32 bytes per entry. "." listed 7 things but said 8 and 256, and logs holds 4 log files but said 4 and 128. Now "." says 10 and 320 (with notes.txt), logs says 6 and 192, and the total is 40.
- CACHE now workshop-v180.

Listed, not done
- Shelle: `src` says 6 and 192 in the listing while Tab completion knows three things inside it (api, js, index.php). It may hold hidden files, so it was left.

### 2026-12-09, daytime loop, cycle 3

Checked
- Rebased on main (nothing new). Quick pass and 70 random clicks per size on Controle, Codex Microsoft and the Lounge car: no page errors, no sideways scroll. Controle test.py: clean apart from the test server's missing /favicon.ico, as before.
- Deep pass, Lounge car: the car runs its own small Python interpreter (no CDN needed), so it could be tested here. 115 one-line programs were run in the lab's interpreter and in real Python 3 and the output compared: division and floor division with negatives, powers, banker's rounding, float printing (0.1 + 0.2, 1e16, 1e-5), int() and float() of text, f-string specs (.2f, 03d, >8, ^8, the thousands comma, percent, !r), print with sep and end, and 20 error messages (ZeroDivisionError, NameError, TypeError texts, unterminated string, cannot assign to True). 87 matched exactly, 16 stopped with the car's honest "that is real Python, but this interpreter stops there" line, 3 were wrong (see Fixed). After the fixes: 96 the same, 0 different, the rest honest limits.

Fixed
- Lounge car: `print(3);print(4)` and `x=3;y=4` got "SyntaxError: invalid syntax". Real Python runs both: a semicolon may sit between two statements. The car does not imitate that, so it now says so with its own limit line instead of calling real Python wrong. A semicolon inside quotes or a comment is still fine.
- Lounge car: `3 = x` got the bare "invalid syntax". Real Python says "cannot assign to literal here. Maybe you meant '==' instead of '='?", which is the line that teaches the fix. The car now prints the same.
- CACHE now workshop-v179.

Listed, not done
- Lounge car, real Python the interpreter does not imitate yet (each stops with the honest limit line, so nothing is wrong): max() and min(), type(), repr(), `in`, `is`, the one-line if ... else, methods after a dot such as .upper(), whole numbers past 2**53. Adding any of them is a feature: her call.

### 2026-12-09, daytime loop, cycle 2

Checked
- Rebased on main (nothing new). Quick pass on the launcher, Sprint and Pockle after the changes: clean. Suites: pockle ALL OK, sprint ALL OK (415 cards).
- Deep pass: opsle, vigil, codex, plus Sprint and Pockle again: 70 random clicks per page at 1440x900 and at 390x844 (700 clicks). No page errors, no console errors, no sideways scroll. Nothing to fix, so her rule applies: a clean lab gets content.

Added
- Pockle and Sprint: 17 Controle (Exam SC-500) cards, all from facts the lab's own lessons for days 2 to 5 already teach. Controle goes from 50 to 67 cards in Pockle, and SC-500 from 53 to 70 cards in Sprint. Day 2 (5): nobody approves their own request, fewer than five Global Administrators, Password Administrator for resets, why MFA on activation does not stop a stolen session, emergency accounts keep a permanent active role. Day 3 (4): application permissions always need admin consent, where the consent settings live, the setting lure letters hope for, Enabled for users to sign-in? set to No. Day 4 (5): a user-assigned identity lives on, the local token endpoint, no role means no access, roles flow down, where to delete a leaked secret. Day 5 (3): what Key Vault stores, Secrets Officer, soft delete cannot be switched off.
- CACHE now workshop-v178.

Needs her decision
- Same as cycle 1: the eight "Smallest prefix?" cards, Pockle ideas 2 and 4.

### 2026-12-09, daytime loop, cycle 1

Started by her in a chat ("work on the lab on a loop today all day"). Same rules as the nightly check; the night run of today already did Pockle and readability, so this cycle went for bugs.

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. CDN still blocked, so pyle, sleeple, passle, seqle and rebble stay skipped; sprint, git-lab and modle taken.
- Quick pass: 34 pages at 1440x900 and 390x844. No page errors, no console errors, no failed local requests, no sideways scroll.
- Suites: proxle, pockle, sprint, vigil, hexle assist, opsle and sync clean; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0; junos-lab 6477 passed, no-emoji and soak 8000 clean. Enrolle: ALL OK four times out of five, see Fixed.
- Deep pass: sprint, git-lab, modle (see the rotation list for what was played). Git Lab and Modle: nothing wrong found.
- Checked and right: Sprint's two Intune paths look different ("Devices > Device onboarding > Enrollment" and "Devices > Enrollment > Windows tab"). Microsoft Learn uses both for the same place (Device onboarding is the heading that Enrollment sits under), so neither was changed.

Fixed
- Sprint: a missed card did not come back first. The lab says so three times ("it comes back first next run"), but the draw only gave a missed card a 40 percent chance each time, so a run could start with new cards. Now the first cards of a run come from the miss pile (up to five), and after that the old 40 percent chance applies. New check in `tools/sprint/test.py`.
- Sprint: 50 pick-one cards have three answers, but the label always said "keys 1 to 4". It now counts the answers. New check.
- Enrolle test: "sound stays on after a reload" failed once in five runs. The save is in localStorage before the reload (the line above checks it), so the lab is right; the test read the button before the page had drawn it. It now waits for the text (up to 3 s) and still fails if the text never comes.
- CACHE now workshop-v177. No root js/ or css/ change.

Listed, not done
- Pockle, Subnle Pocket: eight sizing cards ask "Smallest prefix?" where they mean the smallest subnet that fits (the smallest prefix number would be the biggest subnet). Modle already says "longest prefix that fits". Rewording a question gives the card a new id, so her review history for those eight cards would start again: her call.

Needs her decision
- The eight "Smallest prefix?" cards: reword and reset their history, yes or no.
- Pockle ideas 2 and 4 (train ride run, exam sprint in the pocket), still open.

### 2026-12-09

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. CDN still blocked (403), so pyle, sleeple, passle, seqle and rebble stay skipped; webble, syncle and enrolle taken. Main had Vigil case 23 and Enrolle's sound toggle since the last run (CACHE workshop-v173).
- Pockle: first visit and seeded visit at 390x844 with touch, home, a 10-card mix played to the result screen. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844 before the changes, and the touched pages (launcher, Syncle, Enrolle, Pockle, Sprint) again after. No page errors, no failed local requests, no sideways scroll (only CDN and font requests the sandbox cannot reach, and one stray /favicon.ico 404 on a fresh browser that did not come back on reload). Service worker lists match the files (12 and 28). Every launcher entry points to a file that exists.
- Suites after the changes: proxle ALL OK, pockle ALL OK, enrolle ALL OK (49 lessons), sprint ALL OK (rebuilt, 398 cards, unchanged), vigil ALL OK, hexle assist ALL OK, opsle and sync clean; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0 (test.js shows no failure again); junos-lab 6477 passed, no-emoji clean, soak 8000 clean; controle only shows the fonts the sandbox cannot reach. `tools/pockle/test_pockle.py` stops on a missing folder argument, on main too (the known flaky one).
- Deep pass: webble (Start here and the School page at both sizes, header buttons, every brief and quiz line scanned: nothing over 24 words that is not a spec list), syncle (the corridor at 1440, the 14 sequences listed, every lesson line in content*.js and app.js scanned), enrolle (Berth A lessons 1 to 5 played right and wrong at 1440, 30 clicks: a wrong pick is greyed out and explained, the right one moves on, the build sheet and Repair bay update; every brief scanned). No bugs, no overflow, no page errors.
- CACHE now workshop-v174. No root js/ or css/ change, so the ?v= numbers stay.

Fixed
- Syncle names: Corvin Ashby is now Corvin Ashvane (corvin.ashvane), and the guest Orla Fenwick is now Orvanne Fernwhistle (Orla is an everyday first name and Fenwick a real shop). Changed in the sources, the tests and the gate rule, then rebuilt. Same first letters. Old journal lines keep the old name; nothing in the save depends on it.
- Pockle: 26 Enrolle cards for Berths A to D and 4 Juniper Oopsies (see Pockle numbers).

Readability: 22 rewrites
- Syncle 13 (Exchange on a Mac, calculated properties, AuditData, the empty-result feedback, the PIM BodyParameter note, what a guest is, Garrion's ticket, the lab clock, Remove-TeamUser, the SDK retry, throttling after a bulk run, archiving a team, the password profile). Enrolle 3 (scope tags example, the Berth G outro, the hint on registered devices). Pockle 6 (Webble 4, Shelle 1, Syncle 1). No test or check matches any of them; Syncle, Enrolle and Pockle suites green after.
- Syncle, before: "On a Mac, connect to Graph first, then Exchange, in a fresh window: the two modules share a login library, and loading Exchange first can break Graph sign-in." After: "On a Mac, open a fresh window and connect to Graph first, then Exchange. The two modules share a login library. If Exchange loads first, the Graph sign-in can break."
- Enrolle, before: "Tag a policy South Dock, give the South Dock assignment that tag, and those admins see South Dock objects." After: "An example: tag a policy South Dock. Give the South Dock role assignment the same tag. Now those admins see South Dock objects."
- Pockle (Webble), before: "It is a fraction of the element." After: "It is a fraction: the callback fires once 20% of the element is on screen."

Listed
- Syncle: the "SEQUENCE 0 · DAILY" label above the sequence title sits straight on the hexagon backdrop in light grey, and its dot vanishes against a white rock edge. Readable, but faint. A soft backing like the paragraph under it would fix it; that changes the look, so her call.
- Webble at 390 px: the warm-up quiz takes the lower half of the screen, so the lesson above it gets about 350 px to scroll in. Same layout decision as the cramped Work screen already listed.
- Vigil: the copyists Ferrin Ashby, Ilsa Morrow and Tamsin Vell in the SU list (`tools/vigil/demo.template.html`) carry everyday surnames (Ashby, Morrow) and Tamsin, which Meridian already renamed to Tamsiel. Vigil is built by the daytime sessions, so it is left for a Vigil run.
- Visuals: one new ComfyUI item, a portrait of Quartermaster Brindle for Enrolle's right rail (Enrolle has no art yet). 10 open.

Needs her decision
- Pockle ideas 2 and 4 (train ride run, exam sprint in the pocket), the Brindle portrait.

### 2026-12-08

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked (403), so pyle, sleeple, passle, seqle and rebble stay skipped; proxle, meridian and hexle taken. Main had Vigil case 22 and Enrolle's Repair bay in Pockle since the last run (CACHE workshop-v170).
- Pockle: first visit and seeded visit at 390x844 with touch, home, both tabs, a 10-card mix played to the result screen on each. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844 before the changes, and the touched pages (launcher, Hexle, Meridian, Pockle, Opsle, Sprint, Controle) again after. No page errors, no console errors, no failed local requests, no sideways scroll (only CDN and font requests the sandbox cannot reach). Service worker lists match the files (12 and 28). Every launcher entry points to a file that exists.
- Suites: proxle ALL OK, pockle ALL OK, enrolle ALL OK, sprint ALL OK, hexle assist ALL OK, vigil ALL OK, opsle, sync and typed clean; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0 (test.js shows no failure tonight); junos-lab 6477 passed, no-emoji clean, soak 8000 clean; controle (run from tools/controle) only shows the fonts the sandbox cannot reach, as before.
- Deep pass: proxle (Build, Run and Protect, the first scenario's desk, server room, hint and rack at both sizes; every learner line scanned: the only long lines are step routes like "Open box > drag rail kit ..."), meridian (School, Tickets, Missions, Journal and the theme switch at both sizes; Basics lessons stepped through; lesson, reading and ticket texts scanned), hexle (every tab at both sizes, the Village and Grimoire looked at, rule texts scanned). No bugs, no overflow, no page errors.
- Names: Meridian's crew names were fixed in the lab on 2 Dec, but `labs/img/meridian/PROMPTS.md` still named them Seraphine Ashby, Odran Hale, Lunelle Morrow and Tamsin Vell. Now Ashvale, Halecrest, Morrowen and Tamsiel Vell, like the lab.
- CACHE now workshop-v171. No root js/ or css/ change, so the ?v= numbers stay.

Fixed
- Pockle: 20 Controle cards (see Pockle numbers). Sprint rebuilt from the same bank.
- Meridian art notes: four real-sounding surnames (above).

Readability: 28 rewrites
- Hexle 14 (rule texts: header/main/footer, shadows, images, alt and figcaption, fr and repeat(), fieldset, tables, gradients, centring an image, forms, hidden sections, NodeList, overflow hidden, object-fit). Meridian 8 (what to know before a change, third line, ESXi memory, vCenter, DRS, the update server, the esx-02 reading, what a failure costs). Pockle 6 (Hexle card explanations). No test or check matches any of them; Hexle's assist suite and Pockle's suite green after.
- Hexle, before: "fr is a fraction of the free space, so 1fr 1fr 1fr, written shorter as repeat(3, 1fr), gives three equal columns." After: "fr is a share of the free space, so 1fr 1fr 1fr gives three equal columns. The short way to write that is repeat(3, 1fr)."
- Meridian, before: "Only 3 VMs on the host, all off, while the CMDB registers 14: the host is the common factor, 11 VMs were moved away." After: "The host has only 3 VMs, all off, but the CMDB lists 14. So the host is the common factor: 11 VMs were moved away."
- Pockle (Hexle), before: "200 + 2 x 20 + 2 x 4." After: "200, plus 20 padding on each side, plus 4 border on each side: 248."

Listed
- One art item: Meridian's School lesson header (`hero-school.webp`) is only a teal glow with a few stars, while its own prompt asks for the ship. 9 open.
- Syncle's Corvin Ashby (see Open findings).

Needs her decision
- Pockle ideas 2 and 4 (train ride run, exam sprint in the pocket).

### 2026-12-07

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked (no connection), so pyle, sleeple, passle, seqle and rebble stay skipped; spelle, shelle and junos-lab taken. Main had Vigil case 21 and the Enrolle Dock 1 exam since the last run (CACHE workshop-v167).
- Pockle: first visit and seeded visit at 390x844 with touch, home, a 10-card mix played to the result screen on each. Numbers above.
- Quick pass: 35 pages at 1440x900 and 390x844 before the changes, and the touched pages (launcher, Junos Lab, Pockle) again after. No page errors, no console errors, no failed local requests, no sideways scroll (only the CDN in Passle, Rebble and Seqle, and fonts). Service worker lists match the files (12 and 28). Every launcher entry points to a file that exists.
- Suites: proxle ALL OK, pockle ALL OK, enrolle ALL OK; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0; junos-lab 6477 passed, no-emoji clean, soak 8000 clean (also after the version bump). Also sprint, vigil, hexle assist, opsle, typed and sync clean; controle only shows fonts the sandbox cannot reach and the missing /favicon.ico on the test server, as before.
- Deep pass: spelle (grimoire opened, quests 1 and 2 cast right, wrong and split into two moves; the second is refused because the quest asks for one statement, by design), shelle (Start here played with 10 commands, a typo, wrong steps and the up-arrow step; feedback is clear), junos-lab (home at 1440; the LACP, VLAN, RSTP, DIA, DHCP, OSPF, BGP and RE/PFE guide texts, three colo tickets and the mock exam whys read).
- CACHE now workshop-v168. Junos Lab APP_VERSION 3.30.12, its CACHE junoslab-v63. No root js/ or css/ change, so the ?v= numbers stay.

Fixed
- Pockle: 22 Enrolle Berth G cards (see Pockle numbers).
- Pockle on a phone: the "Labs in the mix" heading broke onto two lines next to the count and the every-lab button. The heading now stays on one line and the count and button move under it together. Nothing changes on a laptop.

Readability: 30 rewrites
- Junos Lab 30: protocol guides 19 (LACP 3, VLAN 2, RSTP 3, DIA 2, DHCP 3, OSPF 1, BGP 3, the RE and PFE 2), colo tickets 3 (port 7, onboard Cobalt, decommission Borealis), mock exam explanations 7, ops 1. No test or check matches any of them; guide model answers are only shown, never compared. All Junos Lab suites green after.
- Junos Lab, before: "But layer 2 has no TTL: the moment a loop exists, one broadcast frame circulates forever, multiplying at every switch, until the network drowns in its own traffic." After: "But layer 2 has no TTL, so a frame never expires. The moment a loop exists, one broadcast frame circles forever. It multiplies at every switch until the network drowns in its own traffic."
- Junos Lab, before: "The two of them share work like this: rpd builds the ROUTING table on the RE, the RE boils it down to a smaller FORWARDING table, and pushes that down into the PFE's hardware." After: "Here is how the RE (the brain) and the PFE (the hardware that moves packets) share the work. rpd builds the ROUTING table on the RE. The RE boils it down to a smaller FORWARDING table. Then it pushes that table down into the PFE's hardware."
- Junos Lab, before: "Specificity beats trust: a /24 from BGP at preference 170 beats a /8 from a static at 5, because longest match is decided before preference is consulted." After: "The most specific route wins first. A /24 from BGP at preference 170 beats a /8 from a static at 5. Longest match is decided before preference is even looked at."
- Spelle and Shelle: no learner sentence over 21 words left outside code and command output. The lowercase dungeon hints in Spelle are its voice, left.

Listed
- Junos Lab: the colo customer name Acme (see Open findings).
- Junos Lab: the guide, engine and juno files still carry code comments (for example the route preference note in engine.js). Removing them is safe but touches many lines; left for a run with fewer other changes.
- Visuals: one new ComfyUI item, a portrait of Wenna for Shelle's harbor watch strip (Meridian and Vigil crews have portraits; Wenna is text only). The Junos Lab start screen stays plain, as she asked on 2 Dec. 8 open.

Needs her decision
- Pockle ideas 1 and 2 (dragons that grow, train ride run), the Wenna portrait, the frost dragon, the painted Modle cat and the four Recipes and Glossary banners.

### 2026-12-06

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked (403 from the proxy), so pyle, sleeple, passle, seqle and rebble stay skipped; pyle-car, mscodex and junle taken. Nothing new on main since the last run (CACHE workshop-v164).
- Pockle: first visit and seeded visit at 390x844 with touch, home and all three tabs, a 10-card Lounge car round played to the end with taps. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844 before the changes, the 6 touched pages again after. No page errors, no console errors, no failed local requests. The only wide pages are the Junle room and the classic Junle redirect (scene wider than the screen, but the page has overflow hidden and does not scroll; known, listed). Service worker lists match the files (12 and 28). Every launcher entry points to a file that exists.
- Suites: proxle, pockle, enrolle, sprint, vigil, hexle assist, opsle, typed and sync clean; controle plays every night at every size when pointed at the served lab (`CONTROLE_URL=http://localhost:8765/labs/controle.html`; run from the repo root it looks for a file that only exists in tools/controle); its only errors are fonts the sandbox cannot reach and `/favicon.ico`, which the local test server does not have; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0; junos-lab 6477 passed, no-emoji clean, soak 8000 clean.
- Deep pass: pyle-car (first order played with a hard-coded answer, short names and clear names; terminal tried with pwd, ls, cd, python with a missing file, python with no file; Glossary, Reference and Good habits read), mscodex (Connect, Recipes, Glossary and Incident response opened at 1440; every learner sentence of 19 words or more listed: 13), junle (the room's first ticket at 1440; every double-quoted line of 21 words or more in the room and the classic drill listed).
- CACHE now workshop-v165. No root js/ or css/ change, so the ?v= numbers stay.

Fixed
- Lounge car: the prompt read `guest@lounge-car:~/orders$`, but `pwd` printed `/home/guest/lounge-car/orders` and the tab bar said `~/lounge-car/orders`. A real bash prompt shows the same folder as pwd, so the prompt is now `~/lounge-car/orders$`.
- Lounge car: `python nope.py` said `python: can't open file 'nope.py'`. Real python3 names the full path and the command you typed: `python3: can't open file '/home/guest/lounge-car/orders/nope.py'` (checked with python3 3.13 here).
- Lounge car: tracebacks and the Glossary example said `File "order.py"`. Running `python order.py` really prints the full path, `File "/home/guest/lounge-car/orders/order.py", line 2, in <module>`. Both places now match python3.
- Lounge car: `cd ..` said `bash: cd: command not found`. cd exists in every real shell, so that answer taught something false. It now says the terminal stays in ~/lounge-car/orders, next to order.py.
- MS Codex: Aiko (an ordinary real-world first name) is now Aldrith, in the Scripting note and the startswith example.
- Pockle: 14 Lounge car cards (see Pockle numbers).

Readability: 14 rewrites
- MS Codex 6 (the rename log, the failed send address, the org-wide team, the pasted-commands mistake, the Temporary Access Pass hand-over, the unblocked account). Junle room 5 (carrying a cable, the kitchen screen ticket, moving a device, show system commit, plugging in the console). Pockle 3 (Controle standing access and consent, Juniper Oopsies BPDU). No test or check matches these lines; Pockle card ids hash the question and answer, not the explanation.
- MS Codex, before: "And after the account is unblocked it is not reliably added back, so someone silently stops getting company mail." After: "And when the account is unblocked, it is not always added back. So someone quietly stops getting company mail."
- Junle room, before: "When a device moves, configure the new port first, then clean the old one, so the ledger always matches the room." After: "When a device moves, set up the new port first. Then clean the old one. That way the ledger always matches the room."
- Pockle (Controle), before: "Standing access means nothing is left to stop a thief once the session is taken." After: "Standing access means the role is always on. Once a thief takes the session, nothing is left to stop them."

Listed
- Lounge car: the traceback lines leave out the ^^^^ markers that python3 3.11 and later print under the failing part. Small; the car's interpreter would need column numbers.
- Lounge car: the error line of a traceback sits one character further right than the lines above it in the terminal. Cosmetic, not traced tonight.
- Junle room: Tansy (the ticket visitor) is also a real, if rare, first name. It passed her 23 Nov sweep, so left; say if it should change.
- Visuals: two new ComfyUI items, Recipes and Glossary banners for Codex Microsoft (its ten volumes have one, these two pages have none). 7 open.

Needs her decision
- Pockle ideas 1 and 2 (dragons that grow, train ride run), the frost dragon, the painted Modle cat, and the four Recipes and Glossary banners.

### 2026-12-05, second immersion and habits pass (scheduled, all labs)

- Every lab loaded at 1440x900 and 390x844 before and after: no page errors, no sideways scroll (Junle classic was 59 px too wide on a phone; fixed). The CDN is still blocked, so Pyle, Sleeple, Passle, Rebble and Seqle were checked without running code in the page; PHP checked with the local php 8.3, SQL with sqlite3, Python with python3.
- Fluency (real commands in their real form): Git Lab now takes status -s, diff and diff --staged, commit -am and --amend, branch name/-a/-v/-d/-M, restore and restore --staged, merge --no-ff and --abort, options after the ref, tag, show, stash, rm and rm --cached, mv, fetch, revert HEAD, log --oneline/--graph, ls -la, mkdir -p, echo >; per-file staging; cd prints nothing; any sensible commit message passes; git init says master unless -b main. Shelle's prompt shows the folder. Syncle Graph cmdlets want -UserId, connect wants -NoWelcome, count wants -All (its one known test failure is gone), script names match regardless of case. Proxle: ip -br a, pveversion -v, uptime, df -h, free -h, ls -l, ping without -c, vzdump --compress. Meridian: nslookup and Get-EventLog (Windows PowerShell 5.1), event 7040 names two start types. Junos Lab: vlan-id range hint (1..4094), RSTP guide no longer contradicts itself. Lounge car: +=, comparisons, True/False, sep= and end=, side-by-side strings, f-string formats, Python's own error wording (114 of 129 programs identical to python3).
- Habits: Git Lab refuses force-push to main (protected branch), lazy commit messages, silently committed ignored files; Varro warns on amending pushed commits and secrets in commits. Pyle exam and Sleeple review refuse a bare except. Passle and Rebble flag raw request values (XSS) and md5/sha1 passwords. Webble and Hexle flag innerHTML with typed text, outline:none, missing alt and labels. Spelle accepts idiomatic JS (const, any names, either comparison order) but keeps forEach(d => move(d)), because forEach(move) passes the index. Controle: Role Based Access Control Administrator can also hand out access.
- Fixes: Junos Lab quiz options shuffled, Resume reopens the current scenario, tablet docks above the CLI on a phone, hosts no longer spawn on top of each other. Junle Split Chassis shows both VC links down; first wrong answer gives a real hint. Junle room's first visitor waits until no app is open; mist stops animating when gone. Spelle opens at the first unsolved quest; brief column wider on big screens. Hexle Tourney opens after the first CSS rule; drill placeholders no longer show the answer. Webble: about 80 emoji replaced by text and line icons, header wraps 760 to 1217 px, the "this screen uses" chip no longer floats over Home. Modle: "4 new" instead of "4 due", the networking hub counts real progress (new key modle.net.hw), closed wings say so. Sprint HUD clock ticks and pauses when hidden; Pockle Sprint 60 pauses when hidden. Codex and MS Codex search match British and American spelling. Vigil has a phone layout. Character bubbles in Shelle, Proxle, Meridian, Git Lab and Modle no longer cover text on a phone.
- Soul: new voices Odrin (Junos Lab NOC engineer), Corvane (Lounge car conductor), the Halvard IT chat (Syncle), the dockmaster (launcher Today tab), the Official and the Stands (Sprint), dragons speaking on Pockle's home. Existing characters got mistake lines with real consequences, habit praise, chatter and time-of-day lines: Vessa, Roux, Junie, the dungeon, Varro, Wenna, Bix, Nox, the cat, Maelis, the Meridian crew, Wick, Brindle (about 450 lines in all). Movement: port LEDs, gulls, bubbles, dust, lantern and torch light, a shuttle over the git graph, lamp flicker and steam in the car, the cat's tail, a sweeping scan line. All of it pauses in a hidden tab and is off under reduced motion; only new *.npc-style keys, saved progress unchanged (Git Lab adds optional fields inside gitlab.v1; old saves load and finish).
- Pockle: Lounge car set (12 cards, opens once the car has been visited), about 150 why lines that did not explain rewritten, 9 joke wrong options replaced, 55 cards whose right answer stood out by length evened out, curl -s fact fixed (teaches -sS). 3088 cards in 23 groups.
- Comments: the old code comments in Codex, the Lounge car and Spelle are gone. No comments or emoji added.
- Tests: junos-lab 6477 passed (5 new), no-emoji, coverage, soak 8000 clean; syncle test.js to test5, t_teams, t_clock, t_ab650 FAIL 0. Python suites ran through a Node bridge (no Python Playwright here): proxle ALL OK, enrolle ALL OK, pockle ALL OK, typed 0 fails; workers also ran controle, sprint, sync, hexle assist and opsle clean. Quick pass after: only the blocked CDN in Passle, Rebble and Seqle. CACHE workshop-v164.
- Left: BGP "layer 4" Pockle card and the "Pool is full" DHCP card need a decision; Proxle pveversion string and vzdump default compression unverified; Junos commit confirmed range 1..720 (real may be 1..65535); Webble phone header four rows tall and Work screen cramped; Lounge car 3D scenery still moves under reduced motion; Modle Terminal and Exam rooms still unbuilt; Vigil Pockle bank (tools/vigil/pockle.js) out of date, 2 Vigil test checks fail on it before and after.

### 2026-12-05

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. CDN still blocked (no connection), so pyle, sleeple, passle, seqle and rebble stay skipped; vigil, codex and controle taken. Main had Vigil case 19 and Enrolle Berth F since the last run (CACHE workshop-v160).
- Pockle: first visit and seeded visit at 390x844 with touch, home, all three tabs, a 10-card mix to the end both times. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844 before the changes, and the 8 touched pages again after. No page errors, no failed local requests, no sideways scroll. Service worker lists match the files (11 and 26). The launcher config has all 25 entries.
- Suites (after the changes): see the result lines below.
- Deep pass: vigil (every top tab at 1440, the Cases lock screen and the first School lesson looked at, case 19's texts read), codex (search at 1440 and 390, every learner sentence of 26 words or more listed: 60), controle (welcome screen at 1440, every lesson text scanned for long sentences: one at 22 words; `test.py` played every night at four sizes, clean apart from fonts the sandbox cannot reach).
- CACHE now workshop-v161. No root js/ or css/ change, so the ?v= numbers stay.

Fixed
- Vigil: the lock screen in front of a sealed case showed the initial K above the name Veyra. Every other place shows Veyra as VA, so it is now V. Two lines in `tools/vigil/demo.template.html`, lab rebuilt.
- Codex and Codex Microsoft: search said "1 matches for ...". It now says "1 match".
- Codex and Codex Microsoft on a phone: the "/" shortcut chip sat on top of the search placeholder. Phones have no "/" shortcut, so the chip is hidden below 900 px. Nothing changes on a laptop.
- Controle welcome: "You set real Microsoft controls in the gatehouse console" was no longer true, since night 5 is at the Vault. Now: "Before they reach the walls, you set real Microsoft controls in the console."
- Pockle: 21 Enrolle Berth F cards (see Pockle numbers).

Readability: 29 rewrites
- Codex 25 (Python 8: defaults, slices, copying, sort returning None, removing while looping, tracebacks, indentation, type; PHP 6: the array map, foreach by reference, the request life cycle, the browser contrast, PDO settings, validation; JavaScript 4: the DOM, forEach, fetch, Promise.all; HTML and CSS 4: the box width, flex, inheritance, specificity; Junos 2: the VLAN tag, preference; Git 1: divergent branches). Pockle 3 explanations (Rebble TTL, Seqle NOT IN with NULL, Webble @supports; the Seqle one run in SQLite). Controle 1. Codex has no tests; Pockle card ids hash the question and answer, not the explanation, so no saved progress moves.
- Codex, before: "Looping while removing items from the same list is the third hazard: the index moves under you and items get skipped, so build a new list with a comprehension instead of editing in place." After: "The third hazard is removing items from a list while you loop over it. The index moves under you and items get skipped. Build a new list with a comprehension instead."
- Codex, before: "A flex child is not fixed: flex-grow lets it absorb leftover space, flex-shrink lets it give space back when the container is too small, and flex-basis is the size it starts from before either happens." After: "A flex child is not a fixed size. flex-basis is the size it starts from. flex-grow lets it take up leftover space. flex-shrink lets it give space back when the container is too small."
- Pockle (Seqle), before: "A classic NOT IN trap." After: "A comparison with NULL is never true. So NOT IN can never pass, and no rows come back."

Listed
- Codex: 35 more sentences of 26 words or more are left (mostly PHP and JavaScript notes). Next Codex run can take them.
- Codex search only looks at entries (command and one-line description), not at the long notes, so "mutable default" finds one entry and not the note about it. Searching the notes is a feature: her call.
- Vigil: the errand book still shows a K avatar for "You" (Veyra). Left, because it may stand for her and not for Veyra; say if it should be V too. Vigil's long lines stay with the daily Vigil builder so the two runs do not collide.
- Vigil (from its own PLAN): two Saves within about three seconds hide the second "Changes saved" bar early (one shared timer). The Vigil builder has it on its list.
- Controle: its art has its own Gemini queue in `tools/controle/ART.md` (every image "v1 placed, redo single"), so nothing for Controle goes into the ComfyUI queue.
- Visuals: two new ComfyUI items, banners for the Codex Recipes and Glossary pages (all ten volumes have one, these two have none). 5 open.

Needs her decision
- Pockle ideas 1 and 2 (dragons that grow, train ride run), the frost dragon and the painted Modle cat.

### 2026-12-04

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. CDN still blocked (403 from the proxy), so pyle, sleeple, passle, seqle and rebble stay skipped; git-lab, modle and opsle taken. Main had Vigil case 18 and Enrolle Berth E since the last run (CACHE workshop-v157).
- Pockle: first visit and seeded visit at 390x844 with touch, home, all three tabs, a 10-card mix to the end both times. Numbers above.
- Quick pass: 30 pages at 1440x900 and 390x844, and the 7 touched pages again after the changes. No page errors, no failed local requests, no sideways scroll. Service worker lists match the files (11 and 26). Launcher reaches all 25 entries.
- Suites: proxle ALL OK, pockle ALL OK (after the changes), enrolle ALL OK, sprint ALL OK, opsle clean, controle clean apart from fonts the sandbox cannot reach, syncle test2 to test5, t_teams, t_clock and t_ab650 FAIL 0, test.js its 1 known failure, junos-lab 6472 passed, no-emoji and soak 8000 clean. Vigil: 1 failure, see Listed.
- Deep pass: git-lab (mission 0 at 1440, free flight with 21 real commands, all 12 missions' texts read), modle (home and Drill at 1440, Learn, bug-hunt and syntax explanations read, a Python claim run in python3), opsle (home at 1440, all four missions and every step read).
- CACHE now workshop-v158. No root js/ or css/ change, so the ?v= numbers stay.

Fixed
- Modle bug hunt, "Comparing values": the explanation said any number made at runtime is a different object, so `is` always fails. Not true in real Python: small numbers are shared, so `int("7") is 7` is True (checked in python3). The text now says int(text) makes a new object for 1000, small numbers like 7 are shared and can hide the bug, and == is the way to compare.
- Pockle: 16 Enrolle Berth E cards (see Pockle numbers).

Readability: 24 rewrites
- Git Lab 6 (mission 0 intro, the .gitignore intro, --soft left them staged, write is lab-only, the conflict intro, push -u), Modle 11 (bug-hunt and syntax explanations, the last-digit and power-of-0 hints), Opsle 1 (git init -b main step), Pyle Pocket 1 (the ifs mission step), Pockle 4 (Git Lab 2, Hexle 2), Enrolle Pockle 1 option (a joke-like wrong answer replaced). No test or check matches any of them; every suite green after the rebuild.
- Git Lab, before: "Before git exists, there is just a folder. Start by finding out where you are — pwd means "print working directory"." After: "There is no repository yet, just a folder. First, find out where you are. pwd means "print working directory"." (git does exist; the repository does not.)
- Modle, before: "The list is read correctly everywhere else, which is what makes this hard to spot — the answer is just quietly a bit too small." After: "Every other line reads the list correctly, so this is hard to spot. The answer is just quietly a bit too small."
- Pyle Pocket, before: "Run python3 ifs.py, then change used to 95 and to 40 and run again to see the other paths." After: "Run python3 ifs.py. Then set used to 95 and run it again, then to 40. Each run takes a different path."

Listed
- Vigil: `tools/vigil/test.py` fails one layout check, "defend defender|explorer has no sideways overflow at 1280x800": the case 08 Explorer panel is 2 px wider than its box (578 against 576). Tonight changed no Vigil file; it failed run alone too. Probably from the daytime case 18 build or the fonts the sandbox cannot load. Left for a Vigil session.
- Git Lab, new simulator gaps: in a repo with no commits, `git branch` shows `* main` (real git lists nothing until the first commit) and `git merge nav` says "Already up to date." Simulator scope, her call.
- Visuals: one new ComfyUI item, a painted helper cat for Modle (the corner cat is flat shapes, the home hero is a painting). Needs her yes, because the drawn cat changes face by mood and wears hats. Git Lab and Opsle already have their art. 3 open.

Needs her decision
- Pockle ideas 1 and 2 (dragons that grow, train ride run), the frost dragon and the painted Modle cat.

### 2026-12-03

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. CDN still unreachable (403 from the proxy), so pyle, sleeple, passle, seqle and rebble stay skipped. Enrolle and Sprint were new since the last run and went straight into the deep pass, with Syncle from the top of the runnable rotation.
- Pockle: first visit and seeded visit at 390x844 with touch, home, the tabs, an Enrolle solo round to the end. Numbers above.
- Quick pass: 31 pages at 1440x900 and 390x844, before and after the changes. One finding: Enrolle scrolled 154 px sideways on a phone (fixed). No page errors, no failed local requests. Service worker lists match the files (12 and 27). Launcher reaches all 25 entries.
- Suites (after the changes): see the result lines below.
- Deep pass: enrolle (all 28 lessons' briefs, 81 checks and 13 drills read against MD-102; the right and wrong paths, the Repair bay and inspection rules read in the code; the three themes; 390 to 1440 widths), sprint (start screen, pick and type cards played at 1440, the miss explanation, the clock code), syncle (lesson and story texts in content.js to content10.js read for long lines).
- CACHE now workshop-v155. No js/ or css/ change, so the ?v= numbers stay.

Fixed
- Enrolle on a phone: the header (exam title, Save, Load and Reset) ran 154 px off the right edge, so the whole page scrolled sideways. Below 640 px the header now stacks in one column. Nothing changes above 640 px.
- Rebble and Pockle: the lab and its Pockle card said `body { margin: 0; }` "removes the browser's default 8px border". It is the default 8px margin (the browser stylesheet gives body `margin: 8px`). Lab text, Pockle card and Opsle's copy of the bank fixed.
- Pockle: a new Enrolle set of 30 cards (see Pockle numbers). Sprint rebuilt (no card change).

Readability: 19 rewrites
- Syncle 14 (delegated access, the Mg commands, the Count sanity check, the OData filter, why the server-side filter is faster, the two license lists, the shared mailbox on leaving, the failure list, what a script is, the waiting loop, the -Owner warning, the owner audit, administrative units and PIM, the lab's own error message), Enrolle 5 (the Enrollment spelling, device administrator, which scope wins, two small ones). No test or check matches any of them; every suite green after the rebuild.
- Syncle, before: "This is called delegated access: Graph acts as you, so you can never do more than your own admin role allows, and never more than the scopes you requested." After: "This is called delegated access. Graph acts as you. So you can never do more than your own admin role allows, or more than the scopes you asked for."
- Syncle, before: "It is the quickest answer to "how many?", and the first sanity check before any bulk change: if you expect 12 people and the count says 340, stop." After: "It is the quickest answer to "how many?". It is also the first sanity check before any bulk change. If you expect 12 people and the count says 340, stop."
- Enrolle, before: "Microsoft spells it Enrollment with a double l and one m, the American way." After: "Microsoft writes Enrollment with a double l, the American way." (The "one m" was true of both spellings, so it only confused.)

Listed
- Visuals: two new ComfyUI items, a frost dragon for Pockle (full body and head). Vigil, Controle, Enrolle, Meridian, Proxle and Syncle have no dragon of their own and borrow Juniper's night dragon. Enrolle and Sprint have no art by her choice (blueprint look, SVG only), so nothing is queued for them. 2 open.
- Sprint: the clock counts down 0.1 s per timer tick, so when a phone throttles a background tab the clock slows instead of keeping real time. Harmless (it only helps her), so left.
- Sprint: SC-500 has 33 cards against 195 for AB-650 and 92 for MD-102, so a mixed run is mostly Vigil. Weighting the mix is a game-design choice.
- Syncle: content5.js names the Centre for Cybersecurity Belgium, a real government agency (not a company or a person). Left; say if it should get a fantasy name too.
- Syncle: "On a Mac, connect to Graph first, then Exchange" (the shared login library). The right order depends on the module versions; not verified against Microsoft Learn from here, so not changed.

Needs her decision
- Pockle ideas 1 and 2 (dragons that grow, train ride run) and the new frost dragon.

### 2026-12-02, daytime (asked by Kaatje)

- Junos Lab: the blurry corridor backdrop behind the start screen is gone (she prefers the old dark screen); the image is deleted and the queue item says not to bring it back. The start card has one new line at the top: "Want contracts? Play Junle." with a link to the Junle room.
- Junle room: the ticket board is now the Contract board, also reachable as "Contracts" on the desk screen and by clicking the pile when it is clear. It shows the rank, crowns, a bar to the next rank and the daily contract. Each ticket row says what it teaches. After ticket 012 she picks her own contracts from four tiers that open by rank: I Ports and VLANs (from the start), II Trunks and moves (Cable Squire, 120), III Port watch (Warden of Ports, 300), IV Faults and rescue (Keeper of VLANs, 600).
- Junle room: the first contract closed each day pays double and counts a day streak. From Warden of Ports on, new contracts are seasoned: the ticket screen shows only the step, the idle hint stays off, and a contract closed within its par time (1 minute plus 90 seconds a step) with no hints pays half its pay on top. Asking Junie, the field manual chips or the console aid ends that bonus.
- Save shape: everything new lives in `x.car` (old saves load with an empty one). Desk list rows are a little tighter so all nine fit. CACHE workshop-v151, Junos Lab 3.30.11 (junoslab-v61).

### 2026-12-02

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. CDN and Google Fonts still unreachable from the sandbox, so pyle, sleeple, passle, seqle and rebble stay skipped; meridian, hexle and webble taken. Main had Vigil cases 15 and 16 since the last run (CACHE workshop-v148).
- Pockle: first visit and seeded visit at 390x844 with touch, home, all three tabs, a 10-card mix to the end. Numbers above.
- Quick pass: 28 pages at 1440x900 and 390x844, before and after the changes. No page errors, no failed local requests, no sideways scroll. Service worker lists match the files (12 and 27). Launcher reaches all 23 labs.
- Suites (after the changes): proxle ALL OK, pockle ALL OK, sync and typed clean, hexle assist ALL OK, opsle clean, vigil ALL OK, controle clean apart from the fonts the sandbox cannot reach, syncle test2 to test5, t_teams, t_clock and t_ab650 FAIL 0, test.js its 1 known failure, junos-lab 6472 passed, no-emoji and soak 8000 clean.
- Deep pass: meridian (every tab at both sizes, a lesson read to the end, the save survives a reload, crew names, School and ticket texts read), hexle (every tab at both sizes, the rule texts read), webble (every header button, the home screen at 390, 1024 and 1440, the gym and brief texts read).
- CACHE now workshop-v149; Junos Lab 3.30.10 (junoslab-v60).

Fixed
- Meridian names: the crew had ordinary surnames. Seraphine Ashby is Seraphine Ashvale, Odran Hale is Odran Halecrest, Lunelle Morrow is Lunelle Morrowen, Tamsin Vell is Tamsiel Vell. Initials and the internal ids stay, so saves and tickets still match.
- Brand names: Meridian's two home-lab missions said "Virtual Machine Manager on your Synology"; they now say "the VM app on your NAS". Junos Lab labelled two servers "Synology NAS"; they are "NAS" now (labels and their test).
- Webble: the Junie line on the home screen never got its own style. The `.hero p` rule was stronger than `.jnsay`, so the bubble had 17 px text and no gap above it, and it touched the Toolbox button. It now has the 13 px text and the 16 px gap it was written with.
- Pockle: 12 Meridian and 9 Seqle cards (see Pockle numbers). Opsle rebuilt because it carries the banks.

Readability: 26 rewrites
- Hexle 20 (rule texts: custom properties, margin auto, rgba, the + combinator, radio buttons, pre, href, Math.random times length, keyboard shortcuts, the JSON.parse fallback, em, sticky, absolute, defer, auto-fit, which rule wins, labels for radios, table parts, details, :root), Meridian 5 (the hypothesis step, third line, the portal ticket, why the galley VM was powered off, the follow-up field), Webble 1 (the gym intro). No test or check matches any of them; every suite green after.
- Hexle, before: "The defer attribute matters: without it the browser runs the script the moment it meets the tag, before the body exists, so your script finds nothing." After: "The defer attribute matters. Without it, the browser runs the script the moment it meets the tag. The body does not exist yet, so your script finds nothing."
- Hexle, before: "position: sticky is half normal, half fixed: the element scrolls along until it reaches its top value, then stays there while the rest scrolls underneath." After: "position: sticky is half normal, half fixed. The element scrolls along until it reaches its top value. Then it stays there while the rest scrolls underneath."
- Webble, before: "What makes studio developers fast is everything around it: seeing ..." After: "Studio developers are fast because of the skills around the syntax: seeing ..."

Listed
- No new art items. Meridian, Hexle and Webble screens all have their art; Webble's path icons are painted (not emoji). The ComfyUI queue stays at 0.
- Vigil's long Pockle lines (see Open findings).

Needs her decision
- Pockle ideas 1 and 2 (dragons that grow, train ride run), and idea 4 (exam sprint).

### 2026-11-29

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked (jsdelivr 403), so pyle, sleeple, passle, seqle and rebble stay skipped; shelle, junos-lab and proxle taken. Main had the big daytime "immersion and habits" pass (CACHE workshop-v145); this run starts from it and reads its new character lines.
- Pockle: first visit and seeded visit at 390x844 with touch, home and the three tabs. No errors, no typing fields, no sideways scroll. Numbers above. The 22 new cards and about 20 Junos Lab and Junle cards read.
- Quick pass: 28 pages at 1440x900 and 390x844, before and after the changes. No page errors, no failed local requests, no sideways scroll. Service worker: every precache entry exists (12 and 27). Launcher reaches all labs.
- Suites (after the changes): proxle ALL OK, pockle ALL OK, sync and typed clean, hexle assist ALL OK, opsle clean, vigil ALL OK, controle test.py clean apart from fonts the sandbox cannot reach (run it from tools/controle, it looks for its page in the current folder), junos-lab 6472 passed, no-emoji and soak 8000 clean, syncle test2 to test5, t_teams, t_clock and t_ab650 FAIL 0, test.js its 1 known failure.
- Deep pass: shelle (every step's accepted answers compared with real zsh and Docker forms, the new Wenna lines read, both sizes), junos-lab (home at both sizes, BGP and bridge lab texts read, 6472 checks), proxle (the new Maelis lines checked against real Proxmox behaviour, scenario texts read, both sizes).
- CACHE now workshop-v146; Junos Lab 3.30.9 (junoslab-v59).

Fixed
- Code comments: yesterday's pass added 26 comment lines (`/* harbor watch ... */`, `// Crew voices ...`) to 15 labs and two sources. Her rule is no comments, so they are gone. Syncle and Pyle Pocket changed in their sources (Syncle rebuilt; Pyle Pocket's built file only lost the same line, because a rebuild reorders equal answers).
- Proxle: Maelis said "Without root@ in front, ssh uses your laptop name". ssh really uses your laptop user name. She now says that, and that the server has no such user.
- Proxle: Maelis said "A restore never overwrites a living VM". `qmrestore --force` does overwrite an existing VM. She now says it only does so with --force.
- Pockle (Proxle): "What does a VM need before it can move live to another node? a disk the target node can reach" is wrong in real life: `qm migrate --online --with-local-disks` moves a VM with a local disk too (qm manual on pve.proxmox.com). The card now asks what lets a running VM move in seconds, and the explanation names --with-local-disks. Its review history starts again.
- Shelle and Pockle: "Restart only the app after a config change" taught `docker compose restart app`, but restart keeps the old Compose settings; an edit to docker-compose.yml needs `docker compose up -d`. The step now says so (the command it wants is the same), and the Pockle card says the same.
- Shelle: real commands that do the same job were refused: `head -n5`, `tail -n3`, `kill -15 4312`, `kill -TERM 4312`, `ssh-copy-id -i ~/.ssh/id_ed25519.pub ...`, `docker container ls`, `docker logs web --tail 5`, `docker compose logs app --tail 20`, `nc -z -v`. They count now.
- Pockle: 9 Proxle and 13 Shelle cards (see Pockle numbers). Opsle rebuilt because it carries the banks.

Readability: 21 rewrites
- Shelle 6 (the rsync step, the disk space lesson, four Wenna lines), Proxle 2 (the power cord step, the two-switches line) plus the two Maelis fixes, Junos Lab 8 (BGP lab: BGP in short, watch it heal, the web-server ticket, the ANNOUNCE task; bridges: the console task, the default route task, the GUEST-IN task, the office-rtr cabling), Pockle 3 (two explanations and the restart card). No test or check matches any of them; every suite green after.
- Junos Lab, before: "Run a console cable from the laptop to the switch's CON port, power the switch on, log in as root, type cli, then run show version and show interfaces terse." After: "Run a console cable from the laptop to the switch's CON port and power the switch on. Log in as root and type cli. Then run show version and show interfaces terse."
- Shelle, before: "Find the space with df -h (which disk) and du -sh (which folder), then ask Docker itself with docker system df." After: "Find the space in three steps. df -h shows which disk is full. du -sh shows which folder. Then ask Docker itself with docker system df."
- Proxle, before: "With two switches in one rack, the name on the prompt is the only thing that tells you which one you are about to change." After: "Two switches now sit in one rack. Only the name on the prompt tells you which one you are about to change."

Listed
- No new art items. Shelle and Proxle look complete in their own styles (Shelle's backdrop is night only by her choice; Proxle's rack is a line drawing on purpose), and Junos Lab's corridor backdrop fits. The ComfyUI queue stays at 0.
- The character bubbles covering text on a phone, and the older code comments (see Open findings).

Needs her decision
- Pockle ideas 1 and 2 (dragons that grow, train ride run), and idea 4 (exam sprint).
- Whether the character bubbles may move on a phone so they never cover text.

### 2026-11-28, immersion and habits pass (scheduled, all labs)

- Every lab loaded at 1440x900 and 390x844: no page errors, no sideways scroll (Junle room and classic, Git Lab, Webble Work screen fixed; on a phone the Junle room's fixed UI was off-screen and the console black).
- Habits ("not allowed in real life, not allowed in the lab"): Seqle refuses UPDATE/DELETE without WHERE in drills; Passle warns on SQL glued to a variable; Rebble stage 16 printed CSV labels unescaped (XSS), now escapeHtml with a new last check; Pyle Pocket bare except now ValueError; Pyle Box git commit, rm -rf / and rm flags behave like the real tools; Spelle shows real error names; Junle flags telnet, ftp and root-login allow; Shelle flags chmod 777, rm -rf, curl | sh, StrictHostKeyChecking=no; Git Lab M-11 no longer teaches pushing to main every time, and flags force-push, reset --hard, add .env; Webble suggests transform over animating left/top; Controle Reset asks first, role-assignment fact corrected; Opsle says php -S is a dev server; Modle "longest prefix that fits".
- Shelle open findings closed: ssh station alias works, GNU sed -i gives the real Mac error.
- Bugs: Subnle Cheat row timer stopped, Private drill no longer calls 192.0.2.x public; Meridian hero loaded once; Pyle phone toast, top bar and settings row; Lounge car interpreter closer to Python; Proxle hidden scenes stop animating; "Synology" became NAS.
- Soul: every lab's characters now react to right and wrong answers, streaks, idle time, return visits and time of day, with a real-world consequence on mistakes (Junie, Nox, Wick, Lumen and Mirethil, Bix, Roux, Maelis, Vessa, the Meridian crew, villagers; new NPCs Wenna in Shelle and Varro in Git Lab). Ambient movement per world (beacons, candle and lamp flicker, steam, stars, fireflies, searchlight). All of it pauses in a hidden tab, is off under reduced motion, and uses new *.npc keys only; saved progress unchanged.
- Tests: junos-lab 6472 passed, no-emoji clean; proxle, controle, hexle, opsle ALL OK; syncle test2-5 clean, test.js 1 known failure; vigil 4 known failures (Syncle console tables). CACHE workshop-v145.
- Left: Git Lab missions use Star Citizen place names (game places, like Rebble's movie places: her call); Vigil has no phone layout.

### 2026-11-28

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked (jsdelivr and Google Fonts 403), so pyle, sleeple, passle, seqle and rebble stay skipped; mscodex, junle and spelle taken.
- Pockle: first visit and seeded visit at 390x844 with touch, home and the three tabs. No errors, no typing fields, no sideways scroll. Numbers above. About 35 cards read in six banks (Proxle, Shelle, Modle, Rebble, Hexle, Spelle) plus every Juniper oopsie; no sentence over 16 words left in any bank, so tonight's fixes were short "why" lines that explained too little.
- Quick pass: 28 pages at 1440x900 and 390x844. No page errors, no failed local requests. Only the known Junle room scene width (html and body hide it). Service worker: every precache entry exists (12 and 27). Launcher reaches all 23 labs.
- Suites (after the changes): proxle ALL OK, pockle ALL OK (now also checks that all 39 Juniper oopsies open on a first visit), sync and typed clean, hexle assist ALL OK, opsle clean, vigil ALL OK, controle test.py plays every night clean apart from fonts the sandbox cannot reach (same as before), junos-lab 6472 passed, no-emoji and soak 8000 clean, syncle test2 to test5, t_teams, t_clock and t_ab650 FAIL 0, test.js its 1 known failure.
- Deep pass: mscodex (all 13 volumes opened at both sizes, search for TAP, licence and Set-Mailbox, every note read), junle (all eight room apps opened at both sizes, story intros, outros and ticket steps read; ticket 012 commands match ELS), spelle (all 33 quests solved with their hint and refused with an empty spell, at both sizes; the four Delve quests have prose hints, as listed before).
- CACHE now workshop-v143 (lab files and Pockle only, no js/ or css/ change).

Fixed
- Spelle: the growing-banner quest used a star emoji in the brief, the hint and the check (`"⭐".repeat(i)`), and the while brief opened with a warning sign. They are now `"*".repeat(i)` (says *, **, ***) and the word "Careful:". The check still wants the same three says and the same loop; only the character changed.
- Codex Microsoft: the bulk-rename note used a real-sounding name (Zoë Van den Broeck). It is now Zaëlith Van den Brael, which keeps the accent and the three-word surname the example is about, and the same initials as the `zvdb@` mailbox in the WhatIf example.
- Pockle: 17 Juniper oopsies (Cisco habits: copy run start, show ip interface brief, show mac address-table, hostname, reload; plus display set, show | compare, rollback 0, no-more, ping count, a missing /24, a missing l3-interface, BPDU block on an edge port and clear error bpdu, OSPF passive, vlan-id 4095, commit and-quit). All from material in Junos Lab and Junle, all ELS syntax.

Readability: 46 rewrites
- Codex Microsoft 24 (TAP, the incident blurb, AiTM, MSAL, licence codes, the bulk rename recipe). Spelle 11 (say, while, parameters, the array loop, push, hp, nested loops, Math.random, here(), the wall follower, the banner quest). Junle 3 (two ticket summaries and one intro). Pockle 8 short "why" lines (Rebble 2, Shelle 4, Hexle 1, Spelle 1); only explanations and wrong options were touched, so every card keeps its review history.
- Codex Microsoft, before: "When Exchange wins, Graph calls a method its own version has and the Exchange version does not, and Connect-MgGraph dies with 'Method not found ... WithLogging'." After: "Say Exchange wins. Graph then calls a method that only its own version has, and Connect-MgGraph dies with 'Method not found ... WithLogging'."
- Spelle, before: "Put a loop inside a loop and you sweep a GRID: the outer loop walks rows, the inner loop walks each row's columns." After: "Put a loop inside a loop and you sweep a GRID. The outer loop walks the rows. The inner loop walks the columns of each row."
- Pockle (Rebble), before: "ceil rounds up." After: "ceil rounds up, so 1.4 pages becomes 2."
- Spelle's wall follower said "any simply-connected maze"; it now says "a maze whose walls all join up", which is what the term means.

Listed
- No new art items. Junle is fully painted, Spelle's dungeon art is complete (the small map inside a large dark panel is layout, not art), and Codex Microsoft is a reference. The ComfyUI queue stays at 0.

Needs her decision
- Pockle ideas 1 and 2 (dragons that grow, train ride run), and idea 4 (exam sprint).
- Webble still holds 69 emoji (listed since 22 Nov). Spelle's two were small enough to fix tonight; Webble's change the look, so they wait for her yes.

### 2026-11-27

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked (fonts 403), so pyle, sleeple, passle, seqle and rebble stay skipped. Two labs are new since the last run, Controle (Exam SC-500) and the Lounge car (pyle-car); both joined the rotation and were taken with codex.
- Pockle: first visit and seeded visit at 390x844 with touch, home, the three tabs and a 10-card mix to the result screen. No errors, no typing fields, no sideways scroll. Numbers above. About 30 cards read (the new Controle set and the longest lines in every bank): no sentence over 18 words outside Vigil's character quotes.
- Quick pass: 28 pages at 1440x900 and 390x844. No page errors, no failed local requests, no sideways scroll (the Meridian 404s are gone since the art was placed). Service worker: every precache entry exists (12 and 27). Launcher reaches all 23 labs.
- Suites (after the changes): proxle ALL OK, pockle ALL OK (now also checks that Controle progress unlocks day 5), sync and typed clean, hexle assist ALL OK, opsle clean, vigil ALL OK, controle test.py plays every night clean (only fonts the sandbox cannot reach, same as before), junos-lab 6472 passed, no-emoji and soak 8000 clean, syncle test2 to test5, t_teams, t_clock and t_ab650 FAIL 0, test.js its 1 known failure.
- Deep pass: controle (welcome and day 1 at both sizes, a wrong typed answer and the hint, all 25 lesson checks and every night text read), pyle-car (both orders played with right and wrong code, the interpreter compared with python3), codex (search at both sizes, every volume opened, no errors).
- CACHE now workshop-v140 (lab files and Pockle only, no js/ or css/ change).

Fixed
- Lounge car: the interpreter did its maths in JavaScript. `price = "4"` then `print(drinks * price)` printed 12 and passed the first order; real Python prints 444. `"3" + 4` printed 34 (real Python: TypeError), `14 / 2` printed 7 (real: 7.0), and `7 // 2`, f-strings, `#` inside a string, `round()`, `int()`, `str()` and `len()` were refused as syntax errors or unknown names. A small evaluator now follows Python's rules for int, float and text, with Python's own error messages. 29 programs give the same output as python3 (only the wording of two SyntaxErrors and side-by-side strings differ). Names in memory now show text in quotes (`price = '4'`), so the slip is visible.
- Controle: the right answer was the top option in all 25 lesson checks, so tapping the first button always won. The options now show in a fixed mixed order per lesson; what counts as right is unchanged, and so are saves and tests.
- Controle names: Maren is Marenthe, Tobin is Tobrin (the same names Vigil uses) and Orrin is Orrivane. Only the shown names changed; the ids in saved progress (`maren`, `tobin`) stay.
- Pockle: Controle had no set. 30 cards from its five days (spray and Conditional Access, PIM, consent phishing, managed identities, Key Vault), taken from the lab's own checks and facts with new wrong answers where the lab's were jokes. They open from `controle.v1` as each day is finished.

Readability: 14 rewrites
- Controle 9 (the legacy block baseline, the access policies fact, the welcome line, two Wick lines and four night hints). Lounge car 5 (the print() book page, the first lesson's workflow line, the first answer, the second order's brief, the end screen). No test or check matches any of them; controle test.py clean after the rebuild.
- Controle, before: "Pick Azure RBAC, give billing-app Key Vault Secrets User, allow only vnet-app (or add the private endpoint), and enable purge protection or add the Delete lock." After: "Pick Azure RBAC and give billing-app Key Vault Secrets User. Allow only vnet-app, or add the private endpoint. Then enable purge protection or add the Delete lock."
- Lounge car, before: "Keep your two names, add one for the tip, store the full amount under a new name, and print that name." After: "Keep your two names and add one for the tip. Store the full amount under a new name. Then print that name."
- Lounge car, before: "print() shows the result of the sum, not the sum itself." (the sum was a multiplication) After: "print() shows the result, not the calculation you typed."

Listed
- No new art items. Controle keeps its own Gemini queue in `tools/controle/ART.md` (redo singles waiting), the Lounge car is fully painted, and Codex is a reference. The ComfyUI queue stays at 0.
- Lounge car lean-in overlap, Lounge car Python still refused, Controle's RBAC line, Controle probe.py (see Open findings).

Needs her decision
- Pockle ideas 1 and 2 (dragons that grow, train ride run), and the new idea 4 (exam sprint).

### Older (folded)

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
