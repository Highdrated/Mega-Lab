# Sprint

A 90-second game mode over all three exam labs: Vigil (AB-650), Controle (SC-500) and Enrolle (MD-102).
She asked for it on 2 Dec 2026: "a game mode that mixes all three that includes thing like drills - typing out commands fast as possible", then "do multi choice question but also flowchart questions like organise in order".

- Build: `node tools/sprint/build.js` writes `labs/sprint.html` from `sprint.template.html`. Never edit the built file.
- Cards come from `tools/pockle/banks/vigil.js` and `controle.js` (pick one), the TYPED list inside `labs/vigil.html` and a short list in build.js (type it), Enrolle's lesson checks, and `order.js` (put in order, shown as a flow).
- Rules: no new facts are invented here. A card is only as right as its source lab. Put-in-order cards must be real sequences.
- Game: 90 seconds, the clock stops while a wrong answer is explained, combo up to x5, missed cards go to a miss pile and come back first. Saved under `sprint.v1` (best per exam, miss pile, streak, theme, pick).
- Test: `python3 tools/sprint/test.py` plays every card right at 1280x800, wrong once per card type, checks scoring, the miss pile, saving and layout at three sizes. Must end with ALL OK.
