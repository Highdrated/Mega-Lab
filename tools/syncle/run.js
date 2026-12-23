const RANKS = [[0, "Initiate"], [150, "Novice"], [400, "Adept"], [900, "Operator"], [1800, "Specialist"], [3200, "Architect"], [5500, "Mentor"], [9000, "Master"]];
const RLOOKS = [["auto", "Sequence", 0, "Each sequence has its own light"], ["azure", "Azure", 1, "The classic blue"], ["aurora", "Aurora", 2, "Sea green"], ["ember", "Ember", 3, "Warm red"], ["jade", "Jade", 4, "Deep green"], ["gold", "Gold", 5, "Amber"], ["violet", "Violet", 6, "Purple"]];
const RUN_LABEL = { warm: "WARM UP", learn: "NEW MEMORY", review: "REVIEW", job: "REAL JOB", boss: "INCIDENT", rush: "RUSH" };
const RUN_SAY = { warm: "Four commands, typed three times each", learn: "Watch it, fill the gaps, then solo", review: "One memory again, from a blank console", job: "Three tickets from the queue", boss: "Something broke. Find it and fix it", rush: "Beat the fuse until your lives run out" };
function runS() { const r = S.run = S.run || {}; r.streak = r.streak || 0; r.last = r.last || ""; r.best = r.best || 0; r.runs = r.runs || 0; r.look = r.look || "auto"; return r; }
function dayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function runStreak() { const r = runS(), y = new Date(); y.setDate(y.getDate() - 1); return r.last === dayKey() || r.last === dayKey(y) ? r.streak : 0; }
function runDoneToday() { return runS().last === dayKey(); }
function rankIdx(c) { c = c === undefined ? S.credits : c; let i = 0; RANKS.forEach((r, k) => { if (c >= r[0]) i = k; }); return i; }
function lookHue(seq) { const l = runS().look, d = RLOOKS.find((x) => x[0] === l); return d && l !== "auto" && rankIdx() >= d[2] ? ANIMUS.LOOKS[l] : ANIMUS.seqHue(seq); }
function runNextMem() { return MEMORIES.find((m) => SEQUENCES[m.seq] && SEQUENCES[m.seq].open && !synced(m.id)) || null; }
function runPlan() {
  const steps = [{ k: "warm" }];
  const nm = runNextMem();
  if (nm) steps.push({ k: "learn", m: nm });
  else { const pool = MEMORIES.filter((m) => synced(m.id)); const due = pool.filter((m) => dueReview(m.id)); const src = due.length ? due : pool; if (src.length) steps.push({ k: "review", m: src[Math.floor(Math.random() * src.length)] }); }
  if (mixPool().length || nm) steps.push({ k: "job" });
  steps.push({ k: pendingBreak() ? "boss" : "rush" });
  return steps;
}
function runGo(st) {
  if (st.k === "warm") { openDrill(); drStartFlow(); }
  else if (st.k === "learn") { S.seqSel = st.m.seq; S.selMem = null; save(); openMemory(st.m); }
  else if (st.k === "review") { openMemory(st.m); setPhase("recall"); }
  else if (st.k === "job") { if (!mixPool().length) { toast("No synced memory yet, so no tickets today."); st.done = true; st.skip = true; return runNext(); } startMix(3); }
  else if (st.k === "boss") { const b = pendingBreak(); if (b) openGate(b); else { st.k = "rush"; openDrill(); drStartRush(); } }
  else { openDrill(); drStartRush(); }
}
function runStart() { R.run = { steps: runPlan(), i: -1, c0: S.credits, r0: rankIdx() }; runNext(); }
function runNext() {
  const U = R.run; if (!U) return;
  closeOverlay();
  U.i++;
  if (U.i >= U.steps.length) return runFinish();
  runBar(); runGo(U.steps[U.i]); runBar();
}
function runIs(k) { const U = R.run, st = U && U.steps[U.i]; return !!st && !st.done && (st.k === k || (k === "learn" && st.k === "review")); }
function runMark(k) { if (!runIs(k)) return false; R.run.steps[R.run.i].done = true; runBar(); return true; }
function runEnd() { R.run = null; runBar(); if (typeof drStopRush === "function") drStopRush(); renderCorridor(); }
function runBar() {
  const el = $("runbar"), U = R.run;
  if (!U) { el.classList.add("hide"); el.innerHTML = ""; return; }
  el.classList.remove("hide");
  const st = U.steps[U.i], nx = U.steps[U.i + 1];
  el.innerHTML = '<b class="rb-t">TODAY\'S RUN</b><ol class="rb-steps">' + U.steps.map((s, i) => '<li class="' + (i < U.i || s.done ? "done" : "") + (i === U.i ? " on" : "") + '"><i>' + (i + 1) + "</i>" + RUN_LABEL[s.k] + "</li>").join("") + '</ol><span class="rb-say">' + (st ? esc(st.done ? "Step done." : RUN_SAY[st.k]) : "") + '</span><span class="grow"></span>' +
    (st && st.done ? '<button class="go blue" type="button" id="rbNext">' + (nx ? "NEXT · " + RUN_LABEL[nx.k] : "FINISH RUN") + "</button>" : '<button class="rb-b" type="button" id="rbGo">BACK TO STEP</button><button class="rb-b" type="button" id="rbSkip">SKIP</button>') + '<button class="rb-b" type="button" id="rbEnd">END RUN</button>';
  if ($("rbNext")) $("rbNext").onclick = () => runNext();
  if ($("rbGo")) $("rbGo").onclick = () => runGo(st);
  if ($("rbSkip")) $("rbSkip").onclick = () => { st.skip = true; st.done = true; if (typeof drStopRush === "function") drStopRush(); runNext(); };
  $("rbEnd").onclick = () => runEnd();
}
function runFinish() {
  const U = R.run, r = runS(), real = U.steps.filter((s) => s.done && !s.skip).length, counts = real >= Math.min(3, U.steps.length);
  let bonus = 0; const first = !runDoneToday();
  if (counts && first) { r.streak = runStreak() + 1; r.last = dayKey(); r.best = Math.max(r.best, r.streak); r.runs++; bonus = 15 + 5 * Math.min(r.streak, 7); S.credits += bonus; }
  save();
  const gained = S.credits - U.c0, ri = rankIdx(), up = ri > U.r0, nxt = RANKS[ri + 1];
  const pct = nxt ? Math.round(100 * (S.credits - RANKS[ri][0]) / (nxt[0] - RANKS[ri][0])) : 100;
  const unlock = up ? RLOOKS.find((l) => l[2] === ri) : null;
  R.run = null; runBar(); if (typeof drStopRush === "function") drStopRush(); renderCorridor();
  overlay('<div class="sy runfin" role="dialog" aria-label="Run complete"><div class="jimg j-success" role="img" aria-label="Junie, happy">' + JUNIE + "</div><small>" + (counts ? "TODAY IS DONE" : "RUN ENDED EARLY") + "</small><h2>" + (counts ? "RUN COMPLETE" : "SHORT RUN") + '</h2><div class="rf-stats"><div><b>' + runStreak() + "</b>DAY STREAK</div><div><b>+" + gained + "</b>FRAGMENTS" + (bonus ? " · " + bonus + " BONUS" : "") + "</div><div><b>" + esc(RANKS[ri][1]) + "</b>RANK</div></div>" +
    '<div class="rf-bar"><i style="width:' + pct + '%"></i></div><p>' + (up ? "New rank: " + esc(RANKS[ri][1]) + "." + (unlock ? " Unlocked the " + esc(unlock[1]) + " corridor light. Pick it under RANK." : "") : nxt ? (nxt[0] - S.credits) + " fragments to " + esc(nxt[1]) + "." : "Top rank reached.") + (counts ? first ? " See you tomorrow." : " The streak already counted today." : " Finish three steps for the streak to count.") + '</p><div class="row" style="justify-content:center"><button class="go blue" type="button" id="rfOk">BACK TO THE CORRIDOR</button></div></div>');
  $("rfOk").onclick = () => closeOverlay();
}
function runCard() {
  const plan = R.run ? R.run.steps : runPlan(), done = runDoneToday(), st = runStreak();
  return '<div class="runcard"><div class="rc-h"><h6>TODAY\'S RUN · ABOUT 10 MIN</h6><span class="rc-streak">' + (done ? "DONE TODAY · " : "") + "STREAK <b>" + st + "</b></span></div><ol class=\"rc-steps\">" + plan.map((s, i) => "<li><i>" + (i + 1) + "</i>" + RUN_LABEL[s.k] + (s.m ? "<span>" + esc(s.m.name) + "</span>" : "") + "</li>").join("") + '</ol><div class="row"><button class="go blue" type="button" id="goRun">' + (R.run ? "RUN IN PROGRESS" : done ? "RUN AGAIN" : "START TODAY'S RUN") + '</button><button class="go ghost" type="button" id="goMix"' + (mixPool().length ? "" : " disabled") + ">FREE MIX</button></div></div>";
}
function rankPanel() {
  const ri = rankIdx(), nxt = RANKS[ri + 1], r = runS();
  overlay('<div class="sy rankp" role="dialog" aria-label="Rank and unlocks"><small>RANK · ' + S.credits + " FRAGMENTS</small><h2>" + esc(RANKS[ri][1].toUpperCase()) + "</h2><p>" + (nxt ? (nxt[0] - S.credits) + " fragments to " + esc(nxt[1]) + ". " : "") + "Best streak " + r.best + " · " + r.runs + ' runs done.</p><h6>CORRIDOR LIGHT</h6><div class="looks">' +
    RLOOKS.map((l) => { const open = ri >= l[2]; return '<button type="button" class="look' + (r.look === l[0] ? " on" : "") + '" data-look="' + l[0] + '"' + (open ? "" : " disabled") + '><i style="background:' + (l[0] === "auto" ? "linear-gradient(90deg,hsl(215,80%,60%),hsl(160,70%,55%),hsl(38,90%,60%),hsl(285,70%,65%))" : "hsl(" + ANIMUS.LOOKS[l[0]] + ",78%,56%)") + '"></i><b>' + l[1] + "</b><span>" + (open ? l[3] : "Unlocks at " + RANKS[l[2]][1]) + "</span></button>"; }).join("") +
    '</div><div class="row" style="justify-content:center"><button class="go" type="button" id="rkOk">CLOSE</button></div></div>');
  $("ov").querySelectorAll(".look").forEach((b) => b.onclick = () => { r.look = b.dataset.look; save(); setSeqBg(S.seqSel); rankPanel(); });
  $("rkOk").onclick = () => closeOverlay();
}
function runHdr() { const a = $("rank"), b = $("streak"); if (a) a.textContent = RANKS[rankIdx()][1]; if (b) b.textContent = runStreak(); }
