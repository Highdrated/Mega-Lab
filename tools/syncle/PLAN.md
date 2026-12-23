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
- Daily run, ranks and corridor lights: `tools/syncle/run.js`. Shelle's daily run: `todayList()` and `todayDone()` in `labs/shelle.html`.

## Backlog (top one first, one per run)

- [ ] Shelle: give the backdrop room. Today it only shows through the side panels. Try a calmer, narrower terminal frame with the tunnel visible around it, in both themes. Keep the terminal fully readable.
- [ ] Syncle Watch pass: one "play all" button so a memory plays itself start to finish; keep step-by-step as the second button.
- [ ] Syncle: read every `say`, `ask` and ticket line; split anything over 20 words.
- [ ] Real jobs: give the three run tickets a ticket number and a sender from the Halvard crew, so step 3 reads like a queue at work.
- [ ] Incident day: every seventh day of a streak, step 4 is a timed break-fix instead of the rush.
- [ ] Shelle: fragments and ranks like Syncle, shown in its header, earned by clean steps and daily runs.
- [ ] Shell basics in Syncle: a short Sequence for plain terminal ground rules in pwsh (where am I, list, move, pipe, history), before Connect. Ask her first: this adds curriculum.
- [ ] Art: one extra glyph per gate type and a distinct still for each capstone; splash that lands on the corridor without a cut.
- [ ] Shelle mistakes show up in the Syncle drill warm up, and the other way round.

## Needs her decision

- Shell basics sequence: yes or no.
- Shelle keeps the harbour story (Wenna, the quay) in its text while the scenery is now geometric. Keep the story, or rename it to match?

## Run log (newest first, keep 14)

### 2026-12-23, daytime session
- Syncle: all seven pictures replaced by live, code-drawn hexagon tunnels; each sequence has its own colour; gates, desync, desktop wall, flow band and splash use the same art. Short brief (full notes folded away). Today's run (warm up, new memory, three tickets, rush or pending break), day streak, ranks from fragments, corridor lights unlocked by rank.
- Shelle: harbour picture replaced by the same art in day and night; Today's run of eight steps with a day streak.
- Tests: all Syncle suites FAIL 0, t_drill ALL OK, new t_run.py ALL OK (plays a whole run).
- Still rough: Shelle's backdrop is mostly hidden by its panels (first backlog item).
