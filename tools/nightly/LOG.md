# Mega Lab nightly log

First line is checked every night: if it reads HOLD, the run changes nothing and stops.

## Deep-check rotation

Top three are next. Tonight's three move to the bottom. Pockle is not in the list (it is checked every night).

1. pyle (needs the CDN, see note)
2. sleeple (needs the CDN, see note)
3. passle (needs the CDN)
4. seqle (needs the CDN)
5. rebble (needs the CDN)
6. syncle (25 Nov, fourth run; lesson texts read and split, every suite after the rebuild)
7. git-lab (25 Nov, fifth run; all 12 guided missions autoplayed to the end, lessons and Desktop tours read)
8. modle (26 Nov, fifth run; Learn pages and hints read, practice played right and wrong)
9. opsle (26 Nov, fifth run; every mission text read for long sentences)
10. vigil (26 Nov, first run; every tab at 1440, the first lesson opened, School and case texts read)
11. codex (27 Nov, sixth run; search at both sizes, every volume opened)
12. controle (27 Nov, first run; new lab added; day 1 played right and wrong at both sizes, all 25 lesson checks read, test.py plays every night)
13. pyle-car (27 Nov, first run; new lab added, the Lounge car; both orders played right and wrong, the interpreter compared with python3 on 29 programs)
14. mscodex (28 Nov, sixth run; 24 long notes split, every volume opened, search at both sizes; one real-sounding name renamed)
15. junle (28 Nov, seventh run; every room app opened at both sizes, story and ticket texts read)
16. spelle (28 Nov, seventh run; all 33 quests played with the hint and with an empty spell, briefs read)
17. shelle (29 Nov, fourth run; 9 real-world command forms added, new Wenna lines read)
18. junos-lab (29 Nov, fourth run; BGP and bridge lab texts split, 6472 checks)
19. proxle (29 Nov, fourth run; new Maelis lines checked against real Proxmox, two fixed)
20. meridian (2 Dec, fourth run; every tab at both sizes, a lesson read to the end and the save checked, four crew names and one brand name fixed)
21. hexle (2 Dec, fourth run; every tab at both sizes, rule texts read, 20 long sentences split)
22. webble (2 Dec, fifth run; every header button clicked, home at three widths, one CSS rule fixed)
Note for the rotation: the nightly sandbox cannot reach cdn.jsdelivr.net or Google Fonts (checked again 2 Dec: still blocked, no connection at all). Pyle and Sleeple (pyodide), Passle and Rebble (php-wasm) and Seqle (sql.js) cannot run their code here, so a deep pass on them is limited to reading, layout and whatever works without the runtime. Those labs are skipped until a run can reach the CDN (checked again on 23 Nov, fourth run: still blocked, 403); the next labs that can run are taken instead.

## Pockle numbers (2 Dec, 390x844, touch)

| Group | Cards | First visit can reach | With sample progress |
|---|---|---|---|
| Juniper Oopsies | 39 (+ live mistakes; 17 added 28 Nov) | 39 | 39 |
| Vigil | 142 | 0 | 6 |
| Controle | 30 (new 27 Nov) | 0 | 12 |
| Junle | 112 | 112 | 112 |
| Junos Lab | 155 | 155 | 155 |
| Proxle | 112 (9 added 29 Nov) | 0 | 37 |
| Meridian | 121 (12 added 2 Dec) | 0 | 33 |
| Subnle Pocket | 112 | 0 | 38 |
| Pyle | 151 (8 added 26 Nov) | 0 | 29 |
| Pyle Pocket | 694 | 0 | 226 |
| Sleeple | 118 | 0 | 48 |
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
4. Exam sprint. Twenty Vigil and Controle cards against the clock, with a pass mark of 70 percent, like the real exam. She would feel: "I am ready for AB-650 and SC-500", measured on the train. Size: small.
- Built 26 Nov (her "continue the build with your recommendations"): "every lab" switch and the "bring my progress" card.

## Open findings (listed, not done)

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
- Git Lab: a mission step wants the exact commit message from the briefing; your own wording commits but the step stays put. `git branch <name>`, `git restore .`, `git restore --staged <file>`, `git merge --no-ff` and options after the ref (`git reset HEAD~1 --soft`) are answered with "unknown command" or a pathspec error although they are real. Adding commands to the simulator is a feature: her call.
- Git Lab: after `git init` the lab always says branch `main`. Real git names the first branch `master` unless `init.defaultBranch` is set or you type `git init -b main`. One line in mission 0 could say so: her call.
- Git Lab: `git add <file>` stages every change, not just that file (the simulator has one staged flag, no per-file index). Real commands still answered "unknown command" in free flight: `git status -s`, `git diff --staged`, `git commit -am`, `git branch -a`, `-v`, `-d`, `git tag`, `git show`, `git stash`, `git rm --cached`, `ls -la`, `git --version`, `git config`, `git help`. `pwd` prints `~/shop` where a real shell prints the full path. Simulator scope: her call.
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

- Git Lab, still answered "unknown command" although real (simulator scope, her call): `git diff`, `git fetch`, `git revert HEAD` (the revert quest wants a commit id), `git mv`, `git rm`, `git commit --amend`, `mkdir -p`, `ls -a`, `echo ... > file`. `cd ..` and `cd` print the new path; a real shell prints nothing. `cd /` goes home instead of to the root.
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
- Controle: "With Azure RBAC, only Owner and User Access Administrator can hand out access." Newer built-in roles can too (Role Based Access Control Administrator, Key Vault Data Access Administrator). Not verified against Microsoft Learn from here, so not changed.
- Controle: `tools/controle/probe.py` stops at "waiting for #back" (a 30 s timeout), also on the file that was live before tonight. `test.py` is the suite that plays every night and is clean apart from fonts the sandbox cannot reach.
- Shelle and Proxle on a phone (new since 28 Nov): the character bubble covers text for about five seconds. Wenna sits on the terminal's welcome lines (the "Click the terminal" tip), Maelis sits on the Proxle title. Both fade by themselves. Moving them changes yesterday's design: her call.
- Code comments: yesterday's immersion pass added 26 comment lines in 15 labs; removed tonight (her rule). Older comments from before the rule are still in Codex (2), Junos Lab (1), the Lounge car (5) and Spelle (7); left for now.
## Entries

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

### 2026-11-26, daytime (asked by Kaatje: "continue the build with your recommendations")

- Pockle, every lab: a switch "every lab: on / off" next to Labs in the mix. On opens every card of every lab (2919), whatever this phone knows about lab progress. Rows of labs with no progress here say "0/10 done · trying". Today's reviews only list labs with real progress or with reviews due, so trying a lab adds no warm-ups until she has answered its cards. Remembered as `all` in Pockle's own save (a new optional field; old saves load as off). Reset keeps it, like the theme.
- Pockle, bring my progress: on a phone with no lab progress yet, a card under the welcome: "Your lab progress lives on the device where you studied. Pick one:" with Open every lab and Bring my progress (three steps: open the Workshop on the computer, tap Send to phone, scan the code). It hides once any lab has progress or every lab is on.
- `tools/pockle/test.py` checks the card, the steps, every card opening, no extra warm-ups, no sideways scroll, the switch surviving a reload and switching off.
- Vigil names: Brannoc Hale is Brannoc Halewyn, Corwen Fallow is Corwen Fallowmere, Pell Ambrose is Pell Ambrevale, Wren Thistlewood is Wren Thistlewyn, Idris is Idrevan, Marigold Fenn is Marigwen Fennoweth, Tobin Reed is Tobrin Reedmere (mail tobrin@), Tamsin Oakes is Tamsel Oakenrill, Odric Penn is Odric Pennowyn, Bryn Calloway is Brynwen Callowmere, Maren is Marenthe. First letters, initials, ids and mail names stay (except tobrin@), so saved case state still matches. Old oopsies are renamed on load (`RENAMED` in the template). The typed answers in case 10 now want the new names. Pockle cards for the five errands that name someone got new ids, so their review history starts again; every other card keeps its history.
- Suites: vigil ALL OK (alone), pockle ALL OK, sync and typed clean, proxle, hexle, opsle, junos-lab (6472, no-emoji, soak 8000), syncle test2 to test5, t_teams, t_clock, t_ab650 FAIL 0, test.js its 1 known failure. Quick pass on the launcher, Pockle and Vigil: no errors. CACHE workshop-v136.

### 2026-11-26

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked (403), so pyle, sleeple, passle, seqle and rebble stay skipped. Vigil is new since the last run (merged live on 25 Nov) and joined the rotation; vigil, modle and opsle taken.
- Pockle: first visit and seeded visit at 390x844 with touch, home, the three tabs and a 10-card mix played to the result screen. No errors, no typing fields, no sideways scroll. Numbers above.
- Quick pass: 26 pages at 1440x900 and 390x844. No page errors, no sideways scroll. Only the two known Meridian 404s and fonts and CDN files the sandbox cannot reach. Service worker: every precache entry exists (12 and 27). Launcher reaches all 21 labs.
- Suites (after the changes): proxle ALL OK, pockle ALL OK, sync and typed clean, hexle assist ALL OK, opsle clean, junos-lab 6472 passed, no-emoji and soak 8000 clean, syncle test2 to test5, t_teams, t_clock and t_ab650 FAIL 0, syncle test.js 1 known failure, vigil ALL OK.
- Deep pass: vigil (every tab at 1440, the first lesson opened, School facts, intros and case texts read; no page errors, no overflow), modle (every main screen clicked, practice answered right and wrong: each miss explains the answer; Learn pages and hints read), opsle (every mission story, step, hint and expected result read).
- CACHE now workshop-v134 (lab files and Pockle only, no js/ or css/ change).

Fixed
- No lab bugs found tonight.
- Pockle: 4 Spelle, 12 Webble and 8 Pyle cards (see Pockle numbers). Opsle rebuilt because it carries those banks.

Readability: 25 rewrites
- Vigil 14 (the Identities intro, the agent registry fact, the attack simulation fact, and 11 case texts: the closed-case summaries of the MFA, password reset, PIM, guest, phishing clean-up, DLP, simulation and preset policy cases, plus three case letters). Modle 7 (modulo, the grid wrap, the float trap twice, discounts, range edge cases, negative indexes). Opsle 4 (the log rows step, the status board step and its await hint, the intake expected result; each step stays one step, so saved ticks still line up). No test or check matches any of them; vigil and opsle suites green after the rebuild.
- Vigil, before: "Every person, guest and admin is an identity in Microsoft Entra. This group covers creating them, grouping them, giving them only the admin rights they need, and doing it in bulk with Microsoft Graph PowerShell." After: "... This part of the exam covers four jobs. You create identities and put them in groups. You give admins only the rights they need. And you do it in bulk with Microsoft Graph PowerShell." ("This group" meant the skill group, in a lesson that is also about Entra groups.)
- Modle, before: "Two edge cases: a step can be negative to count downwards, and if the start is already past the stop you get nothing at all — an empty range, length 0." After: "Two edge cases. A step can be negative, to count downwards. And if the start is already past the stop, you get nothing at all: an empty range, length 0."
- Opsle, before: "Fetch status.json, await the JSON and build one card per host with the host name, disk % and the state as its class." After: "Fetch status.json and await the JSON. Build one card per host. Show the host name and disk %, and use the state as the card's class."

Listed
- Two art items added to the ComfyUI queue, both for Vigil and both "needs her yes first" (Vigil's look is her own design): a line-engraving portrait of Keeper Mirethil instead of the outline person icon, and a blueprint observatory window behind the case lock screen. Modle (2) and Opsle (1) already have items waiting. 35 open.
- Vigil names and the one-off Vigil test flake (see Open findings).

Needs her decision
- Pockle ideas 1 and 5 (try any lab, bring my progress).
- Vigil: which household names should get a more fantasy-sounding name.

### 2026-11-25

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked, so pyle, sleeple, passle, seqle and rebble stay skipped; webble, syncle and git-lab taken.
- Pockle: first visit and seeded visit at 390x844 with touch, home, the three tabs and a 10-card mix played on each. No errors, no typing fields, no sideways scroll. Numbers above. About 30 Webble, Git Lab and Syncle cards read; no sentence over 18 words in any bank.
- Quick pass: 25 pages at 1440x900 and 390x844. No page errors. Only the two known Meridian 404s, fonts the sandbox cannot reach, and the known Junle room scene width (at 1440 the page is 1545 px wide, but html and body hide the overflow, so nobody can scroll it). Service worker: every precache entry exists (12 and 27).
- Suites (after the changes): proxle ALL OK, pockle ALL OK, sync and typed clean, hexle assist ALL OK, opsle clean, junos-lab 6472 passed, no-emoji and soak 8000 clean, syncle test2 to test5, t_teams and t_clock FAIL 0, syncle test.js 1 known failure.
- Deep pass: webble (briefs and hints read, theme switch survives a reload, School chapter 0 opened, 24 buttons clicked, no errors), syncle (lesson texts in all content files read, 60 map and sequence buttons clicked, no errors), git-lab (all 12 guided missions autoplayed to ALL MISSIONS COMPLETE in 93 commands, lessons and Desktop tours read).
- CACHE now workshop-v125 (lab files and Pockle only, no js/ or css/ change).

Fixed
- Git Lab: `git push` a second time, with nothing new, printed "Enumerating objects... done." and pushed again. Real git says "Everything up-to-date". It does now. A push from a branch with no commits said "everything up-to-date (no commits yet)"; real git refuses with "error: src refspec main does not match any". It does now, with one line that says to commit first.
- Pockle: 12 Sleeple, 4 Proxle and 6 Subnle Pocket cards (see Pockle numbers). Opsle rebuilt because it carries those banks.

Readability: 35 rewrites
- Git Lab 12 (untracking a file, detached HEAD, conflict markers, git clone, fast-forward, deleted files in history, the Desktop tours: Commit button, diff habit, History, local-only repo, the terminal echo, the 0 changes note). Syncle 13 (Get-MgUser -UserId, delegated tenant check, Where-Object, Select-Object before Export-Csv, look before you loop, a bad row in a loop, distribution list members, inbox rules, 429 throttling, running a script by path, parameter attributes, try/catch per item, reporting). Webble 5 (follow-the-mouse hint, tilt hint, SVG map brief, studio intro, Hero brief). Pockle 5. No test or check matches any of them; all suites green after the Syncle rebuild.
- Git Lab, before: "To stop tracking it: git rm --cached secrets.env (out of the index, still on disk), commit, and from then on the rule does its job." After: "To stop tracking it, run git rm --cached secrets.env. That takes it out of the index but leaves it on disk. Then commit. From then on, the .gitignore rule does its job."
- Syncle, before: "Decorate parameters so PowerShell checks input for you: [Parameter(Mandatory)] refuses to run without it, a type like [string] or [int] converts or refuses, a default ([int]$Top = 5) fills it in, ..." After: "Decorate parameters, and PowerShell checks the input for you. [Parameter(Mandatory)] refuses to run without it. A type like [string] or [int] converts the value or refuses it. A default ([int]$Top = 5) fills it in. ..."
- Webble, before: "A studio intro: a thin orange bar fills from the left, then the whole dark loader screen lifts away to reveal the page." After: "A studio intro. A thin orange bar fills from the left. Then the whole dark loader screen lifts away and shows the page."

Listed
- No new art items: Webble (4), Git Lab (1) and Pockle (2) already have items waiting; Syncle's white Memory Corridor looks complete. 33 open.
- Webble School, z-index: "higher number wins, inside the same parent". Strictly it is inside the same stacking context, which is not always the parent. A fair beginner shortcut, so left; her call if she wants the real term.
- Git Lab: the output of a real push lists object counts and an `old..new main -> main` line; the lab prints a short `branch main -> origin/main`. Simplified on purpose, left.

Needs her decision
- Pockle ideas 1 and 5 (try any lab, bring my progress).

### 2026-11-24, daytime (asked by Kaatje)

- Hexle editor, Assist (her note: Tab did not complete anything, unlike a real editor): Tab now finishes a tag the way Emmet does in VS Code (`h2`, `h2#log`, `.card`, `ul>li*3`, `p>a`, `!` for the page skeleton). Typing `>` adds the closing tag, `</` finishes the open tag, quotes after `=` and brackets in CSS and JavaScript come in pairs, Enter after an opening tag or `{` indents. Like VS Code, typing a closing tag by hand after the editor already added one leaves two. Switch in the editor bar (Assist on / off); always off in From memory. Works in the Target editor, the School play box and the Tourney.
- Hexle code review, six new habits: alt text that fits the picture (Fix when it is the alt of another lab picture, Tip when it shares no word with the file name), stray spaces inside a tag, closing tags that do not line up and children that are not indented, outdated tags (Fix), links that go nowhere, a title still called Document, a last CSS declaration without a semicolon. All 47 solutions and starters still review clean for the new notes.
- Hexle: 11 habit drills for the new habits (627 drills). `tools/hexle/test_assist.py` types 30 cases into the editor and ends with ALL OK. CACHE workshop-v124.

### 2026-11-24, third run

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked, so pyle, sleeple, passle, seqle and rebble stay skipped; proxle, meridian and hexle taken. Main had moved (Junle room daytime work, CACHE workshop-v122); this run starts from it.
- Pockle: first visit and seeded visit at 390x844 with touch, home, the three tabs and a 10-card mix played to the end on each. No errors, no typing fields, no sideways scroll. Numbers above. About 30 cards read (the Seqle and Proxle units that got new cards): short and clear, nothing to rewrite.
- Quick pass: 25 pages at 1440x900 and 390x844. No page errors. Only the two known Meridian 404s, fonts the sandbox cannot reach, and the known Junle room scene width (also after today's room changes). Service worker: every precache entry exists (12 and 27). `labs/dockle.html` is a redirect to Sleeple, not linked anywhere; fine.
- Suites (after the changes): proxle ALL OK, pockle ALL OK, sync and typed clean, opsle clean, junos-lab 6472 passed, no-emoji and soak 8000 clean, syncle test2 to test5, t_teams and t_clock FAIL 0, syncle test.js 1 known failure.
- Deep pass: proxle (all scenario stories, learn lines and step reasons read; the commit confirmed timer is a cheap 1 s tick that must keep running, so left), meridian (School lessons read; every tab at 1440), hexle (lesson texts read; every tab clicked at 1440; no timers left running outside the lesson examples).
- CACHE now workshop-v123 (lab files and Pockle only, no js/ or css/ change).

Fixed
- Seqle: the lesson and a fix drill said `COUNT()` with empty brackets is an error. In SQLite, the database Seqle runs, `SELECT COUNT() FROM bills` works and gives the same number as `COUNT(*)` (checked with python3's sqlite3). So the fix drill passed without fixing anything. The drill now starts from `SELECT COUNT * FROM bills ...`, which really is a syntax error in SQLite; the lesson's mistake line and the Pockle card say the same.
- Pockle: 13 Proxle and 5 Seqle cards (see Pockle numbers). Opsle rebuilt because it carries the Seqle bank.

Readability: 33 rewrites
- Meridian 13 (vCenter, Windows on the ship, snapshot merge, maintenance mode, sizing a VM, anti-affinity, admission control, hypervisor, the patch job, the debrief, support lines, the rule size). Proxle 11 (choosing an address, the 1U server, switch ports, the network file, quorum refusal, the USB stick, the wrong port, the join output, port 8006, VLAN 1). Hexle 9 (text-transform, clamp with vw, labels, :checked, image paths, setInterval, ===, await, border-box). No test or check matches any of them; proxle test.py green after.
- Proxle, before: "The address is your choice, inside rules: free in the IP register, outside the DHCP range, and fixed, because cluster nodes find each other by address." After: "You choose the address, within three rules. It must be free in the IP register. It must be outside the DHCP range. And it must be fixed, because cluster nodes find each other by address."
- Meridian, before: "Turn on HA admission control so the cluster refuses a new VM that would break N+1, instead of you finding out during a failure." After: "Turn on HA admission control. Then the cluster refuses a new VM that would break N+1, and you do not find out during a failure."
- Hexle, before: "Every field needs a label: for on the label matches id on the input, so clicking the words focuses the field and screen readers announce it." After: "Every field needs a label. The for on the label matches the id on the input. Now clicking the words puts the cursor in the field, and screen readers announce it."

Listed
- No new art items: Proxle (1), Meridian (9) and Hexle (7) already have items waiting. 33 open.
- Meridian: one long line ("Third line asks why it was off at all, ...") sits around a bold tag and was not changed tonight.

Needs her decision
- Pockle ideas 1 and 5 (try any lab, bring my progress).

### 2026-11-24, second run

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked, so pyle, sleeple, passle, seqle and rebble stay skipped; spelle, shelle and junos-lab taken.
- Pockle: first visit and seeded visit at 390x844 with touch, home and the three tabs. No errors, no typing fields, no sideways scroll. Numbers above.
- Quick pass: 25 pages at 1440x900 and 390x844. No page errors. Only the two known Meridian 404s, fonts the sandbox cannot reach, and the known Junle room scene width. Service worker: every precache entry exists (12 and 27).
- Suites (after the changes): proxle ALL OK, pockle ALL OK, sync and typed clean, opsle clean, junos-lab 6472 passed, no-emoji and soak 8000 clean, syncle test2 to test5, t_teams and t_clock FAIL 0, syncle test.js 1 known failure.
- Deep pass: spelle (learner texts scanned: none over 20 words, nothing to fix), shelle (all lessons and tasks read, Processes & ports played, the Practice list checked), junos-lab (lesson, ticket, mock exam and protocol explanations read; timers checked: the tablet and monitor timers stop when hidden).
- CACHE now workshop-v121; Junos Lab APP_VERSION 3.30.8 and junoslab-v57.

Fixed
- Shelle: after one missed step the Practice list said "1 steps you missed before". It now says "1 step".
- Pockle: 20 Syncle and 10 Git Lab cards (see Pockle numbers).

Readability: 40 rewrites
- Junos Lab 25 (BGP lab 6, Bridges 1, Colo 7, Juno 1, mock exam 3, Ops 1, two scenarios, Site work 1, the access-versus-trunk lesson, two protocol explanations). Shelle 10 (tasks and lessons in Search, Docker, SSH, Processes, Permissions, Compose and the keys tip). Pockle 5. No test or check matches any of them; all suites green after.
- Junos Lab, before: "This is the entire point of running BGP here — a typed static route can't detect the provider going down; a LEARNED one disappears the instant the session does, protecting you from blackholing traffic." After: "This is the whole point of running BGP here. A typed static route can't tell that the provider went down. A LEARNED route disappears the moment the session does, so you never send traffic into a black hole."
- Shelle, before: "SSH protects you from yourself: if a private key file can be read by anyone but you, ssh ignores it and the server never sees a key, so you get 'Permission denied (publickey)'." After: "SSH protects you from yourself. Can anyone but you read a private key file? Then ssh ignores it. The server never sees a key, so you get 'Permission denied (publickey)'."
- Junos Lab, before: "IPv6 removed broadcast entirely and uses multicast instead, which is why a message to all nodes on a link goes to ff02::1 rather than to a broadcast address." After: "IPv6 has no broadcast at all. It uses multicast instead. That is why a message to all nodes on a link goes to ff02::1, not to a broadcast address."

Listed
- No new art items: Spelle (2), Shelle (1) and Junos Lab (1) already have items waiting. 33 open.
- Syncle stale report: the trap says an empty LastSignInDateTime "is not -lt anything". In PowerShell `$null -lt <date>` may well be true (null sorts first), which would make never-used accounts count as stale. Could not run pwsh or confirm in Microsoft Learn tonight, so not changed and no Pockle card written for it. The lab's own command filters empty dates out first, so its result is right either way.

Needs her decision
- Pockle ideas 1 and 5 (try any lab, bring my progress).

### 2026-11-24

Checked
- Setup: push access works (dry run accepted). LOG first line not HOLD. CDN still blocked, so pyle, sleeple, passle, seqle and rebble stay skipped; codex, mscodex and junle taken.
- Pockle: first visit and seeded visit at 390x844 with touch, home, every tab and a mix card. No errors, no typing fields, no sideways scroll. Numbers above. Pockle card texts read: none has a sentence over 18 words any more, so no Pockle rewrites were needed.
- Quick pass: 25 pages at 1440x900 and 390x844. No page errors. Only the two known Meridian 404s, fonts the sandbox cannot reach, and the known Junle room scene width. One stray 404 on Pyle and one on Junle came once and did not come back in three reloads (the blocked CDN).
- Service worker: CACHE now workshop-v120 (lab files and Pockle only, no js/ or css/ change).
- Suites (after the changes): proxle ALL OK, pockle ALL OK, sync and typed clean, opsle clean, junos-lab 6472 passed, no-emoji and soak 8000 clean, syncle test2 to test5, t_teams and t_clock FAIL 0, syncle test.js 1 known failure.
- Deep pass: codex (Hexle and Passle rulebooks read, so every Codex volume has now been read; search at both sizes), mscodex (every long explanation read; search at both sizes), junle (field guides, recaps, the rehearsal questions in the room, and the drill texts checked for Junos facts).

Fixed
- Junle: four places said that two Virtual Chassis members with equal priority become two masters ("split brain"), and a quiz question rewarded that answer. Juniper's docs say the opposite: with equal priority, tie-breakers still pick one master (the last master, then the member in the stack longest, then the lowest MAC). Two masters means the members lost each other over the VC links. The guide step, the gotcha, the drill explanation and the quiz question and answer now say so.
- Pockle: 9 Junle, 9 Spelle and 7 Sleeple cards (see Pockle numbers).

Readability: 39 rewrites
- Codex 16 (Hexle rulebook: pre, overflow, box-sizing, cascade order, :checked, absolute; Passle rulebook: regex modifiers, yield, callables, fopen and fgetcsv, fopen modes, sessions, cookies, backed enums, abstract classes, new static). Codex Microsoft 13 (TAP, the Purview role delay, Graph scopes, Where-Object and Select-Object, filter left, the Teams SIP address, careful scripts, recreating a TAP, the investigation order, token replay, the library clash, Behind every team). Junle 10 (eight guide recaps and gotchas, two room ticket texts). No test or check matches any of them. Search still finds every rewritten entry.
- Codex, before: "By default, width is only the content: padding and border are added on top, so a 200px box with 20px padding and a 4px border is 248px wide." After: "By default, width is only the content. Padding and border are added on top. So a 200px box with 20px padding and a 4px border is 248px wide."
- Codex Microsoft, before: "It takes 15 to 60 minutes before the role works, so do it at the start of an incident, not when you need it." After: "The role takes 15 to 60 minutes to start working. So assign it at the start of an incident, not when you need it."
- Junle, before: "VLAN 20 now has a gateway (irb.20), it's correctly bound so the interface is actually up, and a default route lets it reach beyond the switch." After: "VLAN 20 now has a gateway: irb.20. It is bound to its VLAN, so the interface is really up. A default route lets it reach beyond the switch."

Listed
- No new art items: Junle, Codex and Codex Microsoft already have items waiting. 33 open.
- Junle Split Chassis outputs (see Open findings).

Needs her decision
- Pockle ideas 1 and 5 (try any lab, bring my progress).

### 2026-11-23, fourth run

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked (403), so pyle, sleeple, passle, seqle and rebble stay skipped; git-lab, modle and opsle taken.
- Pockle: first visit and seeded visit at 390x844 with touch, every tab, a 10-card mix played to the end screen. No errors, no typing fields, no sideways scroll. Numbers above.
- Quick pass: 25 pages at 1440x900 and 390x844. No page errors. Only the two known Meridian 404s and fonts the sandbox cannot reach; Junle room's 1545 px is the known cover-cropped scene.
- Service worker: every precache entry exists. CACHE now workshop-v119.
- Suites (after the changes): proxle ALL OK, pockle ALL OK, sync and typed clean, opsle clean, junos-lab 6472 passed, no-emoji and soak 8000 clean, syncle test2 to test5, t_teams and t_clock FAIL 0, syncle test.js 1 known failure.
- Deep pass: git-lab (guided missions autoplayed from M-00 to the revert step, then the revert step with a wrong and a right id), modle (all 16 Learn pages scanned for long sentences), opsle (every story, step, hint and expected result read against each other).

Fixed
- Git Lab: the revert step passed for ANY commit id, so `git revert c1` (the wrong commit) moved the mission on. It now passes only when the newest commit was reverted. A wrong id gets a hint: "that undid a different commit. Run git log and revert the top one."
- Opsle: the onboarding raw list still said `BRAM,sales` (missed in the name sweep), while the expected result says Bryndel. A cleaner run would have printed Bram. Now `BRYNDEL,sales`.
- Pockle: 11 Shelle and 10 Subnle Pocket cards (see Pockle numbers).

Readability: 18 rewrites
- Git Lab 5 briefings (conflict markers, .gitignore, reset versus revert, the four undo stages, why restore changes nothing after --soft). Modle 4 Learn lines (ceil bug, banker's rounding, range(5), algorithm explained). Opsle 3 stories and 4 long steps (one step stays one step, so saved ticks still line up). Pockle 2 Passle explanations. No test or check matched any of them.
- Git Lab, before: "One more. Reset only works on commits nobody else has seen. If a bad commit is already pushed, you use revert instead." After: "One more. Only use reset on commits nobody else has seen. Is the bad commit already pushed? Then use revert instead." (The old line was also not true: reset works, it is just unsafe on shared commits.)
- Modle, before: "This is the single most common place beginners ship a bug: use normal rounding and 53 items becomes 7 pages, but 51 items becomes 6 pages and three items vanish off the end of your site." After: "Beginners ship this bug more than any other. Use normal rounding and 53 items gives 7 pages, which is right. But 51 items gives 6 pages, and three items vanish off the end of your site."
- Opsle, before: "Run it detached with port 8080 on your Mac mapped to 80 in the container, named ops-portal." After: "Run it detached and name it ops-portal. Map port 8080 on your Mac to port 80 in the container."

Listed
- No new art items: Git Lab (2026-11-20-7), Modle (2026-11-20-9, 2026-11-21-3) and Opsle (2026-11-20-8) already have items waiting. 33 open.
- Opsle ops portal promises a pwsh smoke test that no stage builds (see Open findings).

Needs her decision
- Pockle ideas 1 and 5 (try any lab, bring my progress).

### 2026-11-23, third run (paused at her request, resumed the same afternoon)

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. LOG first line not HOLD. CDN still blocked, so pyle, sleeple, passle, seqle and rebble stay skipped; hexle, webble and syncle taken.
- Pockle: first visit and seeded visit at 390x844 with touch, every tab, a 10-card mix played to the end screen. No errors, no typing fields, no sideways scroll. Numbers above.
- Quick pass: 25 pages at 1440x900 and 390x844. No page errors. Only the two known Meridian 404s and fonts the sandbox cannot reach. Junle room reports 1545 px of page width at 1440: that is the cover-cropped room scene (`.stage`), already listed; html and body hide it.
- Service worker: precache entries exist, Junos Lab's 27 too. Launcher reaches all 20 labs. CACHE now workshop-v112 (lab files and Pockle, no js/ or css/ change).
- Suites (after the changes): proxle ALL OK, pockle ALL OK, sync and typed clean, opsle clean, junos-lab, no-emoji and soak 8000 clean, syncle test2 to test5, t_teams and t_clock FAIL 0, syncle test.js 1 known failure.
- Deep pass: hexle (every tab clicked at both sizes, all lesson texts read), webble (home, School and the path at both sizes, briefs and lessons read), syncle (stories, blurbs and tasks read; rebuilt and every suite run). No new bugs, no overflow, no stray errors.

Fixed
- No lab bugs found tonight.
- Pockle: 15 Git Lab and 15 Meridian cards (see Pockle numbers).

Readability (new job, first run): 33 rewrites
- Hexle 19 lesson lines, Webble 6 (intro, School, two briefs, the review page), Syncle 4 (the Connect blurb, the Teams story and summary, the Get-JobTitle task), Pockle 4 card explanations. Facts, terms and code left as they were; no test or check matched any of them.
- Hexle, before: "pre is preformatted text: normally HTML squeezes every run of spaces and line breaks into one space, but inside pre every space and every line break stays exactly where you typed it, in a monospace font where every letter is equally wide." After: "pre is preformatted text. Normally HTML squeezes spaces and line breaks into one space. Inside pre, every space and line break stays exactly where you typed it. The font is monospace: every letter is equally wide."
- Webble, before: "Every motion on a site like Moonwright's is the same trick: an element has a state A, something changes it to state B, and the browser animates the in-between." After: "Every motion on a site like Moonwright's is the same trick. An element has a state A. Something changes it to state B. The browser animates the in-between."
- Syncle, before: "Before you touch a tenant you sign in with the right permissions, check where you are, and learn how to find any command on your own." After: "Before you touch a tenant, sign in with the right permissions and check where you are. Then learn how to find any command on your own."
- Most of Webble and Syncle already read in short lines; Hexle's lessons had the longest sentences.

Listed
- No new art items: Hexle and Webble already have 11 items waiting between them; Syncle's Memory Corridor is on theme. 33 open.

Needs her decision
- Pockle ideas 1 and 5 (try any lab, bring my progress).
- Is the readability style right (short sentences, the action first)?

### 2026-11-23, second run

Checked
- Setup: push access works (dry run accepted); remote set to Highdrated/Mega-Lab. Catch-up already done. LOG first line not HOLD. CDN still blocked (403), so pyle, sleeple, passle, seqle and rebble stay skipped; junos-lab, proxle and meridian taken.
- Pockle: first visit and seeded visit at 390x844 with touch, every tab, a 10-card mix, no errors, no typing fields, no sideways scroll. Numbers above.
- Quick pass: 26 pages at 1440x900 and 390x844 (now with mobile emulation). No page errors. Only the two known Meridian 404s and fonts the sandbox cannot reach. Junle room measured 4985 px of hidden page width (fixed, see below).
- Service worker: precache entries exist, Junos Lab's 27 too. CACHE now workshop-v108; Junos Lab APP_VERSION 3.30.6 and junoslab-v55.
- Suites (after the fixes): proxle ALL OK, pockle test, sync and typed clean, opsle clean, junos-lab 6472 passed, no-emoji clean, soak 8000 clean, syncle test2 to test5, t_teams and t_clock clean, syncle test.js 1 known failure.
- Deep pass: junos-lab (where the keyboard goes while a dialog is open), proxle (11 real commands on a fresh node: qm list, pvesm status, pvecm nodes, hostname -f, /etc/hosts, qm status, pct list, pveversion, systemctl, ip -br a), meridian (every tab at both sizes, overflow scan: clean).

Fixed
- Junos Lab: while a dialog was open (Predict before you commit, and every other choice dialog) the keyboard still typed into the CLI behind it, so a stray Enter could send a command. Dialogs now take the focus and hand it back to the CLI when they close.
- Junle room: the mist layer is 400% wide and only its window mask hid it, so the page was 5500 px wide behind the scenes. Its window (`.sky`) now clips it; nothing changes on screen.
- Pockle: 12 Sleeple cards and 16 Modle cards (see Pockle numbers).

Listed
- No new art items: Junos Lab, Proxle and Meridian already have items in the queue. 29 open.
- Proxle `pveversion` format (see Open findings).

Needs her decision
- Pockle ideas 1 and 5 (try any lab, bring my progress).

### Older (folded)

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
