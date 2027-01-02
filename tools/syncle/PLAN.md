# Shell labs plan: Syncle (PowerShell) and Shelle (zsh and Docker)

First line check: if the line below reads HOLD, the scheduled run changes nothing and stops.
GO

## What she asked for (23 Dec 2026)

- "There are a lot of images in all the labs that i dont like syncle and shell"
- "i need to up my knowledge of shell and terminal and powershell so i really need a motivator"
- "improve the flow of study and replace most of the images"
- Art: "drawn in code keep it geometrical and start a schedule to improve this"
- Look she picked: Animus, but alive (colour, glow and depth, not cold and empty).
- Motivators she picked, all four: a short daily run, grind and unlocks, real work jobs, incidents and bosses.
- What stalls her: too much reading before she gets to type.
- "dont replace junie": Junie stays exactly as she is. Never redraw, restyle or swap her.

## House rules

- No generated or downloaded pictures in these two labs. All scenery is drawn by `tools/syncle/animus.js` (canvas, geometric).
- Motion is slow and calm. No mouse-follow, no parallax.
- If it does not work in real PowerShell or zsh, it does not work in the lab, error text included.
- Small bites, each lesson a gradual step from the one before, a helper nearby, plenty of typing.
- At most about 110 words on screen before she can type.
- Strict layouts: nothing overlaps, nothing overflows, no page scroll sideways.
- No emoji, no code comments, fantasy names only, never her own name. The operator is Veyra.
- Never change the shape of saved progress (`syncle.v1`, `shelle.v1`). New fields get defaults.
- Review every screen you touched in a screenshot before pushing. Fix what you find first.

## How it is built

- Syncle: edit sources in `tools/syncle/`, then `python3 build.py` (writes `labs/syncle.html` and refreshes the art block in `labs/shelle.html`).
- Shelle: one file, `labs/shelle.html`. The art block sits between `/*ANIMUS-BEGIN*/` and `/*ANIMUS-END*/`; never edit it by hand.
- Tests: `bash mknode.sh`, then `node test2.js test3.js test4.js test5.js t_teams.js t_clock.js t_ab650.js test.js` one by one (FAIL 0), `python3 t_drill.py` and `python3 t_run.py` (ALL OK).
- Art: `ANIMUS.paint(ctx, w, h, t, {hue, mood, glyph, dark, vx, vy, speed, shards})`, `ANIMUS.mount(el, optionsFn)` for a live canvas, `ANIMUS.url(key, options, w, h)` for a still.
- Shelle real jobs: `JOBS` and the `job*` functions in `labs/shelle.html`. A job is a small state machine, not a list of exact lines. Unverified output is never invented: use `jobSim` to say it is not simulated.
- Shared mistakes: each lab writes its top three missed lines to its own small list (`shelle.weak`, `syncle.weak`, plain text, rebuilt from the save). The other lab reads it: `drShelle()` in `drill.js`, `xStep()` in `labs/shelle.html`. What was cleared is kept in `S.drl.xDone` and `store.x`.
- Daily run, ranks and corridor lights: `tools/syncle/run.js`. Shelle's daily run: `todayList()` and `todayDone()` in `labs/shelle.html`.

## Backlog (top one first, one per run)

- [x] 2026-12-24. Shelle: give the backdrop room. Today it only shows through the side panels. Try a calmer, narrower terminal frame with the tunnel visible around it, in both themes. Keep the terminal fully readable.
- [x] 2026-12-25. Syncle Watch pass: one "play all" button so a memory plays itself start to finish; keep step-by-step as the second button.
- [x] 2026-12-26. Syncle: read every `say`, `ask` and ticket line; split anything over 20 words.
- [x] 2026-12-26 (evening). Real jobs: give the three run tickets a ticket number and a sender from the Halvard crew, so step 3 reads like a queue at work.
- [x] 2026-12-27. Incident day: every seventh day of a streak, step 4 is a timed break-fix instead of the rush.
- [x] 2026-12-28. Shelle: fragments and ranks like Syncle, shown in its header, earned by clean steps and daily runs.
- [ ] Shell basics in Syncle: a short Sequence for plain terminal ground rules in pwsh (where am I, list, move, pipe, history), before Connect. Ask her first: this adds curriculum.
- [x] 2026-12-29. Art: one extra glyph per gate type and a distinct still for each capstone; splash that lands on the corridor without a cut.
- [x] 2026-12-30. Shelle mistakes show up in the Syncle drill warm up, and the other way round.
- [x] 2026-12-31. Syncle full notes: the folded notes in each brief (`what`) still hold 37 sentences over 20 words, and three trap lines. Split them the same way.

## Needs her decision

- Shell basics sequence: yes or no.
- Shelle keeps the harbour story (Wenna, the quay) in its text while the scenery is now geometric. Keep the story, or rename it to match?

## Run log (newest first, keep 14)

### 2027-01-02, scheduled run
- The backlog still only holds the "ask her first" item, so today was a readability pass plus what looking and playing turned up. All of it is Syncle on a phone.
- Readability pass: nothing left to split. This time the text that lives in the code was measured too (Junie's lines, team chat, panel help, drill and run text, the cheat sheet, gate rules). No sentence over 20 words except real PowerShell output, which stays as PowerShell prints it.
- Fix, toast: yesterday's toast found a free strip, but it appeared at the bottom first and then slid up across CONTINUE RUN for a third of a second. It now jumps to its place while it is still fading in.
- Fix, toast: it picked its place once. Pressing CONTINUE RUN within two seconds opened the brief under it, and it sat on NO HINTS NEEDED until it faded. While it shows it now checks its place five times a second and steps aside. It stops checking when it is gone.
- Fix, flow band: the last step at the top of a memory broke short words in two ("Discon / nect", at 390 and 360 wide). The step was squeezed against the right edge. Every step now gets the same width, so a word of ten letters or less stays whole.
- What she will notice: on a phone the drill end is calm, nothing slides over the button she is about to press, and the flow band reads "Disconnect".
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 471 checks (new: 27 at 390, 360 and 1440; one-word labels of all 72 memories and the gates on one line and on screen, the older overlap check again, the toast has no sliding, clear of buttons right after the round end with a slip in the round, clear of the brief buttons after CONTINUE RUN, those buttons clickable, gone on time, no movement after it is gone). Looked first: both labs at 1440 and 390 from an empty save and a save with progress, a whole daily run in each with a wrong answer first, corridor, drill, memory, gate, run bar, rank panel, Shelle day and night; no page errors, no sideways scroll. Screenshots looked at after: the round end, the brief under a live toast and the flow band on a phone, the same screens on a laptop.
- Still rough: the toast still covers part of the last result line of a round on a phone; it avoids buttons and input boxes, not text. If the screen under it changes, it jumps instead of gliding. A long name in the flow band ("Connect-ExchangeOnline") still breaks mid-word on a phone. In Shelle on a phone `ls -la` lines still wrap. Older list still stands.
- Suggested next, since only the "ask her first" item is left: (1) Shelle on a phone, stop the `diskutil list` and `ls -la` tables from wrapping (smaller type or a sideways scroll inside the terminal only; note that a real narrow terminal wraps too, so this is a comfort choice). (2) Shelle, a second real job in the same style as the SD card one (for example: find what fills the disk with `df` and `du`). (3) Shelle, fold each case lesson into three short points with the commands on their own lines.

### 2027-01-01, scheduled run
- The backlog only holds the "ask her first" item, so today was a readability pass plus two fixes found while looking and playing.
- Fix first (Syncle, phone): the "+12 fragments" toast sat on top of ANOTHER ROUND and BACK after a drill round. A toast now looks where the buttons and input boxes are and takes the first free strip above them. On a laptop it stays where it was.
- Readability pass: Syncle is clean, every sentence over 20 words that is left is code. Shelle had never been measured. All 115 task cards, case texts, job texts and Wenna's lines were checked; one clue in the deploy case was 21 words and is two sentences now. The longest Shelle task card is 39 words.
- Fix found while playing that case (Shelle): after `chmod +x deploy.sh`, running `zsh deploy.sh` still said "./deploy.sh still won't", which is no longer true at that point. The note now depends on whether the x bit is set. It also says "the shell" instead of "zsh", because the same line answers `sh` and `bash`.
- What she will notice: on a phone the buttons at the end of a drill round are free straight away. Little else, today was a small one.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 444 checks (new: 32; the toast at 1440, 390 and 360 after a drill round with a miss in it, after a synced memory with a wrong answer first, after a ticket and as a plain toast, never on a button, buttons clickable, gone after a few seconds; no Shelle sentence over 20 words, no task card over 45 words; the deploy case before and after chmod). Looked first: both labs at 1440 and 390 from an empty save and a save with progress, corridor, drill, memory, gate, run bar, rank panel, Shelle day and night; no page errors, no sideways scroll. Screenshots looked at after: the toast in four places on a phone, the deploy case with all clues at both sizes.
- Still rough: on a phone the toast now covers part of the last result line of the round for a few seconds instead of the buttons. It avoids buttons and input boxes, not text. Shelle case lessons are 70 to 90 words each; they come after the solve, so they were left alone. Older list still stands.
- Suggested next, since only the "ask her first" item is left: (1) Shelle on a phone, stop the `diskutil list` and `ls -la` tables from wrapping (smaller type or a sideways scroll inside the terminal only). (2) Shelle, a second real job in the same style as the SD card one (for example: find what fills the disk with `df` and `du`). (3) Shelle, fold each case lesson into three short points with the commands on their own lines.

### 2026-12-31, scheduled run
- Fix first, found by the suites: the PIM drill "make Hesper eligible until 31 December 2026" could not be solved any more from today on. The lab rightly refuses an end date that is not after the start, so the ticket was a dead end. The ticket, the answer and the hint now name the next 31 December that is at least a month away (2027 right now), worked out when the page loads.
- Syncle full notes: 27 long sentences in the folded FULL NOTES are now two or three short ones (24 in "What it is", 3 trap lines), across 24 memories. Meaning, names, commands and graders are untouched. The older count of 37 also counted a few places where one sentence simply started with a bold word.
- Fix found while looking at them: long names in the notes (a full UPN, a Graph URL, a long cmdlet) ran out of the panel on a phone, and out of the yellow trap cards on a laptop. They wrap inside now.
- What she will notice: open FULL NOTES on any memory and every line is one thought. On a phone nothing sticks out of the card.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 412 checks (new: 31 checks; no notes or trap sentence over 20 words, the notes of all 72 memories start folded and fit at 1440 and 390, the channel-name trap still shows every forbidden character, the brief stays under 110 words; the PIM drill solved with the clock set to today, June, 30 November, 1 and 31 December and 1 January, and a past date still refused). Looked first: both labs at 1440 and 390 from an empty save and a save with progress, corridor, drill, memory, gate, run bar, rank panel, Shelle day and night; no page errors, no sideways scroll. Screenshots looked at after: the open notes of six changed memories at both sizes.
- Still rough: the PIM ticket picks its year when the page loads, so a tab left open across 1 December keeps the old year until a reload. The check counts words between full stops, so a long line with a colon in the middle still passes. In the notes a long name now breaks mid-word where it has to. Gate rules and cheat sheet text were not part of this pass. Older list still stands.
- Suggested next, since only the "ask her first" item is left: (1) Shelle on a phone, stop the `diskutil list` and `ls -la` tables from wrapping (smaller type or a sideways scroll inside the terminal only). (2) Syncle on a phone, move the "+12 fragments" toast so it no longer sits on ANOTHER ROUND. (3) Shelle, a second real job in the same style as the SD card one (for example: find what fills the disk with `df` and `du`).

### 2026-12-30, scheduled run
- Shared mistakes, both ways. A line she missed in Shelle now opens the Syncle warm up, and a drill line she missed in Syncle opens Shelle's Today's run. One line each way, so neither run gets longer: the warm up stays four commands, the Shelle run stays eight steps.
- In Syncle the borrowed card is marked FROM SHELLE in red, has a `%` prompt instead of `PS>`, and goes ghost, fade, blank like the others. It is a zsh line, so capitals count and a PowerShell answer does not pass. Clean from memory takes it off the list; a miss keeps it for the next round.
- In Shelle the borrowed step is marked "From Syncle, in pwsh" and the prompt turns into `PS /Users/user>` for that one step. PowerShell rules apply there: capitals do not matter, and a wrong line gets the column hint, never a zsh error. A clean line takes it off the list; done with a miss keeps it for the next run. Right after it the zsh prompt is back, and PowerShell typed at zsh is "command not found" as before.
- What is shared: only steps typed as one plain line of 70 characters or less. Shortcut steps from Shelle are left out, a drill cannot check a key press.
- Saved progress: `syncle.v1` gained `drl.xDone` (empty by default). `shelle.v1` gains `x` only once a Syncle line is cleared. Older saves load untouched. The two small lists are separate keys, not part of the saves.
- What she will notice: after a rough Shelle session, the next Syncle run starts with that exact line, and the other way round.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 381 checks (new: 68 checks at 1440 and 390; both directions, wrong answers first, capitals, a miss that stays, a clean that clears, the prompts, no zsh error inside the pwsh step, word count, fit, save shape, a broken shared list). Looked first: both labs at 1440 and 390 from an empty save and a save with progress, corridor, drill, memory, gate, run bar, rank panel, Shelle day and night; no page errors, no sideways scroll, nothing broken found. Screenshots looked at after: the Shelle card in the warm up (ghost, wrong blank, round end) and the pwsh step in Shelle (open, wrong, done) at both sizes.
- Still rough: it only works in the same browser on the same device, the lists live in that browser. During the pwsh step the window title still says zsh, and the colouring is zsh colouring. Shelle checks the Syncle line as text, not in a PowerShell engine, so another form PowerShell would accept does not count there. A Shelle line in the warm up pays the normal 3 fragments. Older list still stands.

### 2026-12-29, live session with her: Shelle real job "Re-image the display card"
- She asked for a real work job in Shelle: flash a disk image onto an SD card from a Mac terminal, based on something she did at work. Her rule for it: "if it does not work in real life it should not work in the lab either".
- New rail section "Real jobs" with job J1 (`job:flash`). No steps and no ghost text: a ticket, four checks, a Hint button and a Restart button. The card is disk4, disk5 or disk6, picked fresh each time, with a disk image as a decoy when it is not disk4.
- New job engine in `labs/shelle.html` (`JOBS`, `newJob`, `jobRun`, `jobDiskutil`, `jobDd`, `renderJobBrief`). It keeps state (mounted, written, ejected, root) and answers `diskutil list`, `unmountDisk`, `unmount`, `mountDisk`, `eject`, `dd`, `sudo`, `ls`, `cd`, `pwd`. What it cannot answer truthfully it says in grey, "(not simulated in this job)", instead of inventing output.
- Real behaviour kept: `if=~/...` fails (zsh does not expand a tilde after `if=`), no sudo gives Permission denied, a mounted card gives Resource busy, `of=` without `/dev/` writes no card, eject before the write removes the card. sudo shows `Password:` and nothing while typing, an empty password gets "Sorry, try again.", and it remembers the password for the rest of the ticket. dd shows a progress line in place, then records in, records out and bytes transferred.
- Traps: dd at disk0, disk3, the disk image or a partition of the card fails the ticket at once and says what that would cost on a real Mac. Wenna's blanket refusal of `dd of=/dev/...` is lifted inside the job only.
- Debrief: plain `/dev/diskN` passes with a note (about 14 minutes instead of 91 seconds), every stumble is listed. Clean run pays 25 fragments, any other finish 10.
- Saved progress: `shelle.v1` gains `jobs` (only once a job is finished or failed). Older saves load untouched.
- Verified against sources: zsh tilde rule (zsh-workers list, MAGIC_EQUAL_SUBST is off by default), macOS dd man page (`status=progress`, size suffixes, SIGINFO), a real macOS transcript for the diskutil column layout, the unmount and eject lines, the dd progress and summary lines.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 313 checks (new: 82 checks at 1440 and 390 covering the list for all three card numbers, every error above, the password prompt, the happy path, plain disk, four traps, Tab on the image name, reload, save shape). Screenshots looked at for open, password, progress, done and failed at both sizes.
- Still rough: on a phone the `diskutil list` table wraps. `diskutil info`, pipes and `&&` are not simulated in the job. The lab accepts `bs=4M` as well as `bs=4m` (a current Mac does, an older one refuses the capital). After a real dd macOS may remount the card or show a "not readable" pop-up; the lab skips that. Fragments can be farmed by repeating the job.

### 2026-12-29, scheduled run
- Syncle gate art: every gate now has its own sign in the middle of its still. Halvard & Co (takeover) has a doorway, Voicemail (live incident) a pulse line, a break-fix a crack. The old diamond and the shared key are gone from the gates.
- Capstones: each of the three has its own still. The handover script has a prompt sign and code lines left and right, Fenmarsh Monday a low sun over flat land with a canal, Spring clean three linked dots with a small network on each side. All drawn in `animus.js` (new `scene` option: lines, horizon, lattice).
- Splash: the opening tunnel now flies to the corridor's own spot and slows down, the words fade, and the corridor appears on top of the same tunnel. One movement, no cut. It takes the same time as before, and a click or a key still skips ahead. With reduced motion on, nothing flies; it only fades.
- Fix found while looking: inside a gate the still above the tickets was squeezed to a thin line (the panel shrank it to nothing when the tickets were long). It is now a fixed 104 pixels high, so the art is visible and ticket 1 is still in view on a laptop.
- Small clean-up: the splash canvas kept running unseen after the splash was gone. It is stopped now.
- What she will notice: opening Syncle feels like one flight into the corridor, and each boss door looks like its own place.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 230 checks (new: 24 checks at 1440 and 390; the splash waits, lands and is gone within 1.2 seconds, the tunnel does not jump back, second visit has no splash, reduced motion; six different stills; every gate its own glyph and every capstone its own scene; every glyph and scene really draws; the still inside each of the five gates and a break is 100 high or more with the first ticket below it). Looked first: both labs at 1440 and 390 from an empty save and a save with progress, corridor, drill, memory, all five gates, a break, run bar, rank panel, Shelle day and night; no page errors, no sideways scroll. Screenshots looked at after: the landing frame by frame at both sizes, all six stills full size, each gate on the corridor and inside at both sizes, Shelle day and night again.
- Still rough: on a phone the splash tunnel barely has to move to reach the corridor's spot, so the landing reads as a soft fade there. The small floating shards do not line up between splash and corridor, they cross-fade. On the corridor the gate crystal stands in front of the new sign, so the sign shows best in the panel below and inside the gate. The band along the top of a capstone still uses the plain sequence tunnel. Older list still stands.

### 2026-12-28, scheduled run
- Shelle fragments and ranks: a clean step (no miss, no grey suggestion, no paste, no peek) earns 5 fragments. Finishing Today's run earns 40 more, once a day. The ladder is the same as Syncle's: Initiate, Novice at 150, Adept at 400, up to Master at 9000.
- Header: a new button after Ghost and Recall shows the rank and the fragment total, on a phone too. It flashes green with "+5" or "+40" for a moment when she earns.
- Rank panel (click the button): rank, a bar to the next one, how to earn, and five tunnel lights. Harbor green is open from the start; Azure opens at Novice, Gold at Adept, Ember at Operator, Violet at Specialist. Escape or a click outside closes it and typing goes back to the terminal.
- Rank up: one line in the terminal names the new rank and the light it opened, and Wenna says a line.
- Saved progress: `shelle.v1` gained two fields with defaults, `frag` (0) and `look` ("auto"). Older saves load untouched.
- Phone header: slightly tighter so the rank button fits at 390 and 360 wide. Between 761 and 1180 wide the grey subtitle next to the name is hidden to make room.
- What she will notice: every clean line now counts toward something, and the first new tunnel light is about two daily runs away.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 206 checks (new: 45 checks; header at 1440, 1024, 768, 390 and 360 at every rank and during a gain; clean step pays, a missed step does not; panel fits and stays under 110 words; locked lights; picking a light; rank up at 150; a full daily run pays 80; a second run the same day does not pay the 40 again; reload; an older save). Looked first: both labs at 1440 and 390 from an empty save and a save with progress, Syncle corridor, drill, memory, run bar and rank panel, Shelle day and night; no page errors, nothing broken. Screenshots looked at after: gain, panel at Initiate and Specialist, panel at night, rank up, run done, and all five lights in day and night at both sizes.
- Still rough: the tunnel lights only change the backdrop, the buttons and the progress bars stay green. Old clean steps from before today are not paid out, everyone starts at 0. Typing the same easy step again pays again (grind is allowed, but it is farmable). In Syncle on a phone the "+12 fragments" toast sits on top of ANOTHER ROUND for a few seconds after a drill round. Older list still stands.

### 2026-12-27, scheduled run
- Syncle incident day: on day 7, 14, 21 of a streak, step 4 of Today's run is a break-fix on the clock (TIMED INCIDENT) instead of the rush. The clock gives 2.5 minutes per open ticket, so 7:30 for a three-ticket break. It shows in a red strip above the tickets and next to the connection light on the console, and turns red in the last minute.
- Beat the clock: 40 bonus fragments on top of the 25 per ticket, and the end card says how much time was left. Out of time: Junie says so once, nothing locks, the fix still counts, only the bonus is gone.
- Which break: the pending one if there is one, else one she has not fixed yet, else a replay of a fixed one. A replay keeps its ticket ticks in the run only, saved progress is not touched. If no break fits her synced memories yet (the first one needs sequences 0 and 1 fully synced), day 7 ends with the normal rush and the run card says so.
- Run card on the corridor: one line that counts down ("Incident day in 3 days", "Tomorrow is incident day") once a streak is running, and names the break on the day itself.
- What she will notice: a reason to keep the streak to day 7, and a short real-work scare with a clock when she gets there.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 161 checks (new: 55 checks over three plays, in time at 1440, out of time at 390, replay at 390, each with a wrong command first; fallback to rush; countdown lines; clock in both places; panel under 110 words; console header fits at 390; bonus and no bonus; saved tickets untouched on replay; saved run shape unchanged; no clock outside a run). Own play script: FILES and back, BACK TO STEP (clock keeps running), SKIP, END RUN, RUN AGAIN. Looked first: both labs at 1440 and 390, Syncle run from an empty save and a save with progress, Shelle day and night; nothing broken found. Screenshots looked at for the incident at both sizes: card, gate, last minute, over time, mid-way, fixed, stay.
- Still rough: with one new memory a day she will have about seven synced on her first day 7, so her first incident day will most likely be the rush fallback; the clock really starts around day 14. On a timed incident the red hero picture above the tickets is left out to make room for the clock. The clock keeps running while she is in FILES or the cheat sheet (like a real incident, but worth knowing). On a phone the gate still opens scrolled to the console, so the story is one swipe up. Older list still stands.

### 2026-12-26, evening run (shell labs group)
- Syncle real jobs: step 3 of the run is now a ticket queue. Each ticket has a number (same for the whole day, three in a row), a sender from Halvard (Maelis Grey, Operations; Ysolde Marrow, Finance; and seven more) with a time, "via Elowen (IT)". Elowen announces the range in team chat. The end card reads "Queue cleared". The free practice mix is unchanged.
- Syncle crew: Lorcan warns on `Remove-Item -Recurse` without `-WhatIf` and on `rm -rf`; Elowen says one line the first time Tab finishes a long name. Engine: `Get-ChildItem -Recurse` works (it said the parameter did not exist); `whoami`, `rm` and `sudo` are the Mac programs now (`whoami` answers veyra, the other two say plainly that they are not simulated, instead of "not recognized", which a Mac would never say).
- Shelle: `ssh-copy-id` prints the three real INFO lines. Wenna greets the day streak when the run ends (first day, three, seven, any other) and says one line the first time Tab finishes a word in a step that did not demand it.
- Git Lab: Tab after `git ` completes real subcommands (`git checko` gives checkout, `git sta` lists stash and status); before, it offered file names. A force push to main shows GitHub's second line, "Cannot force-push to this protected branch", and the `To <url>` line. Varro has a line for a case closed without hints, and one for the Tab habit.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 106 checks (new: ticket numbers and senders, header fits at 390, Elowen's announcement, the engine additions, Wenna's streak line). t_run.py falls back to the system Chrome when Playwright's own browser is missing. Own play script: a Git Lab case start to finish (wrong option too), force push, Shelle "Find your way" with a wrong path first, seven risky lines all refused, Syncle memory watch to recall with the three warnings. Random-click sweeps on all three labs at 1440 and 390: no errors, no sideways scroll. Screenshots looked at: Syncle queue at 390 and 1440, Git Lab case at both, Shelle free terminal.
- Still rough: Syncle does not parse `$?`. Shelle's `curl -I` on the PHP dev server omits the Date and X-Powered-By headers. Older list still stands.

### 2026-12-26, scheduled run
- Syncle reading pass: 25 sentences over 20 words are now two or three short ones. Recall tickets (5), drill tickets (6), gate and break tickets and stories (3), "for real" tasks (4), memory summaries (2) and sequence blurbs (5). Meaning, names and graders are untouched. The Watch `say` lines were already short, nothing to change there.
- Fix found while looking: on a phone the four labels in the flow band at the top of a memory ran into each other (for example "Raw property" into "Expression", and the long PIM names), and a wrapped label could be cut at the bottom. The four steps now sit centred with a little more room, long names wrap, and the band is slightly taller on a phone. Desktop is unchanged.
- What she will notice: tickets read as one instruction per sentence, so less re-reading before typing. On a phone the flow band is tidy.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 101 checks (new: no say, ask, ticket, summary or blurb sentence over 20 words; recall tickets stay short; sequence blurbs fit at 1440 and 390; flow band labels of all 72 memories and the gates neither overlap nor get cut at 390, 360 and 1440). Screenshots looked at for both labs at 1440 and 390 before and after, plus every changed kind of text and six flow bands on a phone.
- Still rough: the folded full notes in the briefs still have 37 long sentences (new backlog item, last in the list). On a phone, Junie's hello bubble on the corridor covers a crystal label until it fades. Older list still stands: narrow gap beside the Shelle terminal at 1440, long `ls -la` lines wrap on a phone, the grey hint after the Syncle prompt is cut on a phone.

### 2026-12-25, scheduled run
- Syncle Watch pass: PLAY ALL is now the first button. It types and runs every step on its own, with a 3 to 10 second pause to read each one (longer text, longer pause) and a thin bar that shows the pause running. STEP BY STEP is the second button and works as before.
- While it plays there are two buttons: PAUSE (keeps your place, the button becomes PLAY THE REST) and NEXT NOW (skip the pause). If she is typing in the console when the next step is due, it pauses itself instead of overwriting her line.
- Fix found on the way: leaving the Watch pass while a step was still typing could run that command in the next pass and leave the console locked for a moment. A step now checks it is still on the Watch pass and lets go if not.
- What she will notice: one click and the memory plays like a short film, then GO TO TRACE. Less clicking before she gets to type.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 86 checks (new: button order, auto advance without a click, pause, next now, step by step, typing in the console, leaving mid-play, opening another memory, fit at 390, desktop window bars unchanged). Screenshots looked at for both labs at 1440 and 390, the Watch pass in every state at both sizes, also inside a daily run.
- Still rough: on a phone the console sits under the Watch panel, so with a long output you scroll a little to see all of it. Coming back to the Watch tab mid-way gives a fresh console but keeps the step number (old behaviour, REPLAY fixes it). Yesterday's rough list still stands: narrow gap beside the Shelle terminal at 1440, long `ls -la` lines wrap on a phone, the grey hint after the Syncle prompt is cut on a phone.

### 2026-12-24, scheduled run
- Shelle: the task card and the terminal now share one narrow column (780 wide at most) in the middle, so the tunnel shows left and right of it. On wide screens the scenario list and the shortcut list are floating glass cards with a gap around them. The terminal has a flat title bar and a soft green edge, and is 94 percent solid with a blur behind it.
- Shelle: the two slide-in drawers (scenarios on a phone, shortcuts on a small laptop) are now solid, because they cover the terminal. The prompt line stays in view when the terminal changes height, for example when a detective case opens.
- Syncle fix found while looking: on a phone the memory view was shifted sideways and cut off on the left. The one-column layout let wide content push the page out; it is now held to the screen width.
- What she will notice: Shelle feels like a terminal floating in the tunnel instead of a grey page, in day and night.
- Verified: every suite FAIL 0, t_drill ALL OK, t_run.py ALL OK with 72 checks (new: Shelle layout at 1440, 1920, 1024 and 390 in both themes, a full Shelle daily run on a phone with a wrong command first, Syncle memory view at 390). Screenshots looked at for both labs at 1440 and 390, Shelle also at 1920 and 1024.
- Still rough: at 1440 wide the gap beside the terminal is only about 30 pixels, the real room starts at wider screens. On a phone the terminal keeps the full width, so the tunnel only shows between the cards. Long `ls -la` lines still wrap on a phone. In Syncle on a phone, the grey hint after the prompt is cut at the right edge.

### 2026-12-23, daytime session
- Syncle: all seven pictures replaced by live, code-drawn hexagon tunnels; each sequence has its own colour; gates, desync, desktop wall, flow band and splash use the same art. Short brief (full notes folded away). Today's run (warm up, new memory, three tickets, rush or pending break), day streak, ranks from fragments, corridor lights unlocked by rank.
- Shelle: harbour picture replaced by the same art in day and night; Today's run of eight steps with a day streak.
- Tests: all Syncle suites FAIL 0, t_drill ALL OK, new t_run.py ALL OK (plays a whole run).
- Still rough: Shelle's backdrop is mostly hidden by its panels (first backlog item).
