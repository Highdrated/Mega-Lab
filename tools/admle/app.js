const KEY = "admle.v1";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const q1 = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const fresh = () => ({ v: 1, theme: "night", mode: "normal", credits: 0, cur: 0, done: {}, tk: null, journal: [], slips: [], hist: [], view: "term" });
let S = fresh();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) {}
if (S.theme !== "night" && S.theme !== "paper") S.theme = "night";
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

const RANKS = [[0, "Apprentice"], [30, "Clerk"], [80, "Dispatcher"], [160, "Postmaster"]];
const SKU_NAMES = { SPE_E3: "Microsoft 365 E3", EXCHANGESTANDARD: "Exchange Online (Plan 1)", POWER_BI_PRO: "Power BI Pro", FLOW_FREE: "Microsoft Power Automate Free", TEAMS_EXPLORATORY: "Microsoft Teams Exploratory" };
const PLACES = [["BE", "Belgium"], ["NL", "Netherlands"], ["FR", "France"], ["DE", "Germany"], ["GB", "United Kingdom"], ["US", "United States"]];
const BASE_SCOPES = ["openid", "profile", "user.read", "email"];

let T, ctx, pctx;
function replay(j, sc) {
  try {
    if (j.k === "ps") PS.run(j.s, sc.ctx);
    else if (j.k === "session") sc.ctx = ADM.ctxFor(T);
    else if (j.k === "portal") PS.run(j.s, pctx);
    else if (j.k === "mdm") ADM.setMdm(T, j.scope, j.groups);
    else if (j.k === "oobe") ADM.enrol(T, j.serial, j.upn);
    else if (j.k === "reset") ADM.resetBox(T, j.serial);
  } catch (e) {}
}
function bootTenant() {
  T = ADM.freshTenant();
  pctx = ADM.ctxFor(T, true);
  const sc = { ctx: ADM.ctxFor(T) };
  for (const j of S.journal) replay(j, sc);
  ctx = ADM.ctxFor(T);
  if (S.journal.length > 600) S.journal = S.journal.filter((j) => !(j.k === "ps" && /^\s*Get-[\w-]+[^|;=]*$/.test(j.s)));
  if (!S.journal.length || S.journal[S.journal.length - 1].k !== "session") S.journal.push({ k: "session" });
}
function log(j) { S.journal.push(j); }

function ticket() { return TICKETS[S.cur] || null; }
function newTk(id) { return { id, stage: "arrive", slide: 0, hints: 0, conn: false, extra: [], looked: false, whatif: false, whatifFirst: false, psChanged: false, changed: "", verified: false }; }
function ensureTk() { const t = ticket(); if (t && (!S.tk || S.tk.id !== t.id)) S.tk = newTk(t.id); if (!t) S.tk = null; }
function sig() {
  return JSON.stringify([T.users.length, T.users.map((u) => [u.AccountEnabled, u.UsageLocation, u.Department, u.AssignedLicenses.length].join("|")).join(), T.groups.map((g) => g.members.length).join(), T.mdm, T.managed.length, T.managed.map((d) => d._syncs || 0).join(), Object.keys(T.shelf).map((k) => T.shelf[k].state).join()]);
}
function noteChange(by) { const k = S.tk; if (!k) return; if (by === "ps" && !k.psChanged) { k.psChanged = true; k.whatifFirst = k.whatif; } k.changed = k.changed && k.changed !== by ? "both" : by; k.verified = false; }
function noteLook() { const k = S.tk; if (!k) return; if (k.changed) k.verified = true; else k.looked = true; }
function checksOk() { const t = ticket(); return !!t && t.checks.every((c) => { try { return c.test(T); } catch (e) { return false; } }); }
function rank() { let r = RANKS[0][1]; for (const [n, name] of RANKS) if (S.credits >= n) r = name; return r; }
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2600); }

let hasRoom = false;
function loadRoom() {
  const sc = $("scene"), old = sc.querySelector("img");
  if (old) old.remove();
  hasRoom = false; document.body.classList.remove("has-room");
  const im = new Image();
  im.alt = "";
  im.onload = () => { sc.prepend(im); hasRoom = true; document.body.classList.add("has-room"); };
  im.src = "img/admle/room-" + S.theme + ".webp";
}
function renderBar() {
  document.body.className = "t-" + S.theme + " m-" + S.mode + (hasRoom ? " has-room" : "");
  $("rank").innerHTML = esc(rank()) + " · <b>" + S.credits + "</b>";
  $("modeBtn").textContent = S.mode === "exam" ? "Exam" : "Normal";
  $("themeBtn").textContent = S.theme === "night" ? "Night" : "Paper";
  const t = ticket();
  $("steps").innerHTML = STEPS.map((s) => {
    const mine = TICKETS.filter((x) => x.step === s.n);
    const done = mine.length && mine.every((x) => S.done[x.id]);
    const cls = !s.open ? "later" : done ? "done" : t && t.step === s.n ? "on" : "";
    return '<i class="step ' + cls + '" title="' + esc("Step " + s.n + ": " + s.name + (s.open ? "" : ", a later build")) + '"></i>';
  }).join("") + '<span class="now">' + (t ? "Step " + t.step + " · " + esc(STEPS[t.step].name) + " · ticket " + (S.cur + 1) + " of " + TICKETS.length : "Steps 0 and 1 done") + "</span>";
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
function jobList(t, why) {
  return '<ul class="jobs">' + t.checks.map((c, i) => { let ok = false; try { ok = c.test(T); } catch (e) {} return '<li class="' + (ok ? "ok" : "") + '"><i>' + ROMAN[i] + '</i><span><span class="t">' + esc(c.text) + "</span>" + (why ? '<span class="why">' + esc(c.why) + "</span>" : "") + "</span></li>"; }).join("") + "</ul>";
}
function diagram(d) { let n = 0; return '<div class="dg' + (d.filter((x) => typeof x !== "string").length > 3 ? " long" : "") + '">' + d.map((x) => typeof x === "string" ? '<div class="ar"><span>' + esc(x) + "</span></div>" : '<div class="nd' + (x[2] ? " hot" : "") + '"><em>N' + String(++n).padStart(2, "0") + "</em><b>" + esc(x[0]) + "</b><small>" + esc(x[1] || "") + "</small>" + (x[3] ? "<dl>" + x[3].map((r) => "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>").join("") + "</dl>" : "") + "</div>").join("") + "</div>"; }
function kitTable(t) {
  const head = t.kitHead || ["Command", "Module", "Scope", "What it does"];
  const rows = t.kitHead ? t.kit : t.kit.map((r) => { const c = PS.CMDS[r[0].toLowerCase()]; return [r[0], c && c.module ? c.module : "", r[1] || "none", r[2]]; });
  return '<div class="scroll"><table class="kit"><tr>' + head.map((h) => "<th>" + esc(h) + "</th>").join("") + "</tr>" + rows.map((r) => "<tr>" + r.map((x, i) => "<td" + (i < r.length - 1 ? ' class="m"' : "") + ">" + esc(x) + "</td>").join("") + "</tr>").join("") + "</table></div>";
}
function slides(t) { return S.mode === "exam" ? t.brief : t.brief.concat([{ h: t.kitHead ? "The setting, value by value" : "Toolkit for this job", kit: true }]); }
function workOrder(t) {
  const mods = t.kitHead ? [] : Array.from(new Set(t.kit.map((r) => (PS.CMDS[r[0].toLowerCase()] || {}).module).filter(Boolean)));
  const need = t.kitHead ? [] : Array.from(new Set(t.kit.map((r) => r[1]).filter(Boolean)));
  const row = (k, v) => "<dt>" + k + "</dt><dd>" + v + "</dd>";
  return '<dl class="wo">' + row("Work order", esc(t.no)) + row("System", esc(t.sys)) + row("Tenant", esc(ADM.DOMAIN)) + row("Route", t.portalOnly ? "Portal only" : "PowerShell, or the portal") + (mods.length ? row("Modules", mods.map(esc).join("<br>")) : "") + (need.length ? row("Scopes in play", need.map(esc).join("<br>")) : "") + row("Portal path", esc(t.gui)) + "</dl>";
}
function buildPath() {
  const t = ticket(), u = pip(T), g = grp(T), d = box(T), slot = T.shelf[BOX];
  const st = [
    ["Account", !!u, u ? u.UserPrincipalName.split("@")[0] : "not created", u ? (u.AccountEnabled ? "enabled" : "blocked") + " · " + (u.UsageLocation || "no location") : "Entra ID user"],
    ["Licence", !!u && ADM.hasIntune(u), u && ADM.hasIntune(u) ? "SPE_E3" : "none", "Intune + Entra ID P1"],
    ["Group", !!g && !!u && g.members.includes(u.Id), g ? g.g.DisplayName : "not created", g ? g.members.length + " member" + (g.members.length === 1 ? "" : "s") : "security group"],
    ["MDM scope", T.mdm.scope === "Some" && !!g && T.mdm.groups.includes(g.g.Id), T.mdm.scope, T.mdm.scope === "Some" ? T.mdm.groups.length + " group" + (T.mdm.groups.length === 1 ? "" : "s") : "automatic enrolment"],
    ["Device", !!d, d ? d.DeviceName : BOX, d ? d.ComplianceState + " · " + (d._syncs || 0) + " sync" + (d._syncs === 1 ? "" : "s") : slot.state === "joined" ? "joined, not managed" : slot.state === "failed" ? "sign-in failed" : "in the box"]
  ];
  return '<ol class="path" id="path">' + st.map((x, i) => '<li class="' + (x[1] ? "ok" : "") + (t && t.station === i ? " now" : "") + '"><i></i><span class="k">' + x[0] + '</span><span class="v">' + esc(x[2]) + '</span><span class="d">' + esc(x[3]) + "</span></li>").join("") + "</ol>";
}
function renderRail() {
  const el = $("rail"); if (!el) return;
  $("pipe").innerHTML = '<span class="pl">Build path<br>Pip</span>' + buildPath();
  const t = ticket(), e3 = T.skus.find((x) => x.SkuId === ADM.E3), used = T.users.filter((u) => ADM.hasIntune(u)).length;
  const scopes = ctx.mg ? ctx.mg.scopes.filter((x) => !BASE_SCOPES.includes(x.toLowerCase())) : [];
  const cell = (k, v, cls) => '<span class="rc' + (cls ? " " + cls : "") + '"><em>' + k + '</em><span class="val">' + v + "</span></span>";
  el.innerHTML = cell("Graph", ctx.mg ? '<i class="dot on"></i>' + esc(ctx.mg.account) : '<i class="dot"></i>not connected', ctx.mg ? "live" : "") +
    cell("Scopes", scopes.length ? scopes.map((x) => '<b class="' + (t && !t.scopes.some((a) => a.toLowerCase() === x.toLowerCase()) ? "over" : "") + '" title="' + (t && !t.scopes.some((a) => a.toLowerCase() === x.toLowerCase()) ? "More than this job needs" : "In use for this job") + '">' + esc(x) + "</b>").join("") : "none", "grow") +
    cell("Users", String(T.users.length)) + cell("Groups", String(T.groups.length)) + cell("E3 seats", used + " / " + (e3 ? e3.PrepaidUnits.Enabled : "?")) + cell("Devices", String(T.managed.length)) + cell("MDM", esc(T.mdm.scope));
}
function stage() { const t = ticket(); return !t ? "desk" : (S.tk && S.tk.stage) || "arrive"; }
function setStage(st) { if (S.tk) { S.tk.stage = st; if (st === "brief") S.tk.slide = 0; } save(); renderStage(); }
function renderStage() {
  ensureTk();
  const t = ticket(), st = stage();
  $("room").dataset.stage = st;
  $("arrive").innerHTML = ""; $("brief").innerHTML = "";
  if (st === "arrive") {
    $("arrive").innerHTML = '<img class="port" src="img/admle/' + esc(t.from.toLowerCase()) + '.webp" alt="" onerror="this.remove()"><div class="card glass"><div class="in"><p class="eb"><b>' + esc(t.from) + "</b> " + esc(t.role) + " · ticket " + (S.cur + 1) + " of " + TICKETS.length + "</p><h1>" + esc(t.title) + "</h1><p>" + esc(t.ask) + "</p>" + workOrder(t) + '<p class="eb">The job</p>' + jobList(t, false) + '<div class="foot"><button class="go" id="takeBtn">Take the ticket</button></div></div></div>';
    $("takeBtn").onclick = () => setStage(S.mode === "exam" ? "desk" : "brief");
  } else if (st === "brief") {
    const k = S.tk, all = slides(t), i = Math.min(k.slide || 0, all.length - 1), sl = all[i], last = i === all.length - 1;
    $("brief").innerHTML = '<div class="screen glass"><div class="hd"><p class="eb">Briefing · ticket ' + (S.cur + 1) + " · " + esc(t.no) + " · " + (i + 1) + " / " + all.length + '</p><p class="eb">space next · left back · esc skip</p></div><h1>' + esc(sl.h) + "</h1>" + (sl.kit ? '<div class="slide one">' + kitTable(t) + "</div>" : '<div class="slide"><div>' + sl.p.map((x) => "<p>" + x + "</p>").join("") + "</div>" + diagram(sl.d) + "</div>") + '<div class="ft"><div class="dots">' + all.map((x, j) => '<i class="' + (j === i ? "on" : "") + '"></i>').join("") + '</div><button class="go quiet" id="bBack"' + (i ? "" : " disabled") + '>Back</button><button class="go" id="bNext">' + (last ? "Sit down" : "Next") + "</button></div></div>";
    $("bBack").onclick = () => slideBy(-1);
    $("bNext").onclick = () => slideBy(1);
  }
  renderTicket();
  if (st === "desk") applyView();
}
function slideBy(n) {
  const t = ticket(), k = S.tk; if (!t || stage() !== "brief") return;
  const i = (k.slide || 0) + n;
  if (i >= slides(t).length) { setStage("desk"); return; }
  k.slide = Math.max(0, i); save(); renderStage();
}
function narrow() { return !window.matchMedia("(min-width: 1100px)").matches; }
function applyView() {
  let v = S.view || "term";
  if (narrow() && v === "split") v = "term";
  if (!narrow() && v === "job") v = "term";
  $("deskv").dataset.view = v;
  $("panes").dataset.view = v === "job" ? "term" : v;
  for (const b of document.querySelectorAll(".vt")) b.classList.toggle("on", b.dataset.view === v);
  if ((v === "term" || v === "split") && !narrow() && $("modal").hidden && stage() === "desk") cmd.focus();
  scrollTerm();
}
function setView(v) { S.view = v; save(); applyView(); }

function renderTicket() {
  ensureTk();
  renderRail();
  const t = ticket(), el = $("ticket");
  if (!t) {
    $("acts").innerHTML = "";
    el.innerHTML = '<p class="eb">The Sky Post</p><h2>Steps 0 and 1 are done</h2><p>Pip has an account, a licence, a group and a managed laptop. Step 2, find and inspect, is the next build.</p><p class="why">The tenant stays as you left it, so the terminal and the browser are free to practise in.</p>';
    return;
  }
  const k = S.tk;
  let hint = "";
  if (k.hints > 0) {
    hint = '<div class="junie"><img src="img/junie/' + (k.hints >= 3 ? "junie-point" : "junie-peek") + '.webp" alt="" onerror="this.parentNode.style.gridTemplateColumns=\'1fr\';this.remove()"><div>';
    for (let i = 0; i < k.hints; i++) hint += i === 2 ? '<pre class="' + (k.shown ? "" : "blur") + '" id="hintCmd" title="Click to show">' + esc(t.hints[2]) + "</pre>" : "<p>" + esc(t.hints[i]) + "</p>";
    hint += "</div></div>";
  }
  el.innerHTML = '<p class="eb"><b>' + esc(t.no) + "</b> " + esc(t.from) + " · " + esc(t.role) + "</p><h2>" + esc(t.title) + '</h2><table class="facts">' + t.facts.map((f) => "<tr><td>" + esc(f[0]) + "</td><td>" + esc(f[1]) + "</td></tr>").join("") + '</table><hr><p class="eb">The job</p>' + jobList(t, true) + '<p class="where">In the portal: <b>' + esc(t.gui) + "</b>" + (t.portalOnly ? "" : ". PowerShell earns more credits.") + "</p>" + hint + '<button class="lnk" id="reBrief">Briefing and toolkit</button>';
  $("acts").innerHTML = '<button class="go quiet" id="hintBtn"' + (k.hints >= 3 || S.mode === "exam" ? " disabled" : "") + ">" + (S.mode === "exam" ? "No hints" : k.hints >= 3 ? "No more hints" : k.hints ? "Another hint" : "Ask Junie") + '</button><button class="go" id="closeBtn"' + (checksOk() ? "" : " disabled") + ">Close ticket</button>";
  $("hintBtn").onclick = () => { k.hints++; save(); renderTicket(); const j = document.querySelector("#ticket .junie"); if (j) j.scrollIntoView({ block: "nearest" }); };
  $("closeBtn").onclick = openClose;
  $("reBrief").onclick = () => setStage("brief");
  const hc = $("hintCmd"); if (hc) hc.onclick = () => { k.shown = true; save(); renderTicket(); };
}

function renderShelf() {
  const names = { new: "New in the box", joined: "Joined, not managed", managed: "Managed by Intune", failed: "Sign-in failed" };
  $("shelf").innerHTML = ADM.SHELF.map((b) => { const s = T.shelf[b.serial]; return '<button class="lap s-' + s.state + '" data-box="' + b.serial + '"><svg viewBox="0 0 30 22"><rect x="5" y="2" width="20" height="13" rx="1.5"/><path d="M2 19h26l-2-3H4z"/></svg><b>' + b.serial + "</b><small>" + names[s.state] + "</small></button>"; }).join("");
  for (const b of document.querySelectorAll("[data-box]")) b.onclick = () => openBox(b.dataset.box);
}

function habits() {
  const k = S.tk, t = ticket(), out = [];
  const add = (text, state, tip) => out.push({ text, state, tip });
  if (t.portalOnly) add("Connected with only the scopes this job needs", "na", "A portal job. Nothing to connect.");
  else add("Connected with only the scopes this job needs", !k.conn ? "na" : k.extra.length ? "x" : "y", !k.conn ? "You stayed in the portal." : k.extra.length ? "Asked for more than needed: " + k.extra.join(", ") + "." : "");
  add("Looked before changing", k.looked ? "y" : "x", k.looked ? "" : "Run a Get, or open the list, before the first change.");
  add("Rehearsed with -WhatIf", !k.psChanged ? "na" : k.whatifFirst ? "y" : "x", !k.psChanged ? "No PowerShell change in this ticket." : k.whatifFirst ? "" : "Add -WhatIf once before the real run.");
  add("Verified after the change", k.verified ? "y" : "x", k.verified ? "" : "Read it back with a Get, or refresh the portal, after the last change.");
  add("Disconnected at the end", !k.conn ? "na" : ctx.mg ? "x" : "y", !k.conn ? "" : ctx.mg ? "Disconnect-MgGraph before you close the ticket." : "");
  return out;
}
function openClose() {
  if (!checksOk()) return;
  const t = ticket(), label = { y: "done", x: "missed", na: "n/a" };
  const render = () => {
    const h = habits();
    $("sheet").innerHTML = '<p class="eb">Close the ticket</p><h2>' + esc(t.title) + '</h2><p>Good habits on this ticket. Missed ones can still be fixed before you close.</p><ul class="habits">' + h.map((x) => '<li class="' + x.state + '"><em>' + label[x.state] + "</em><span>" + esc(x.text) + (x.tip ? '<span class="why">' + esc(x.tip) + "</span>" : "") + "</span></li>").join("") + '</ul><p class="eb">Change log · one or two lines on what you did</p><textarea id="note" placeholder="What changed, for whom, and how you checked it."></textarea><div class="foot"><button class="go quiet" id="backBtn">Back to the desk</button><button class="go" id="doClose">Close ticket</button></div>';
    $("backBtn").onclick = closeModal;
    $("doClose").onclick = () => {
      const note = $("note").value.trim();
      if (note.length < 12) { toast("Write a line in the change log first."); $("note").focus(); return; }
      finish(note, habits());
    };
  };
  render(); $("modal").hidden = false; $("note").focus();
}
function finish(note, h) {
  const t = ticket(), k = S.tk;
  const good = h.filter((x) => x.state === "y").length;
  const cost = [0, 1, 3, 6][Math.min(k.hints, 3)];
  const earned = Math.max(4, 10 + good * 2 - cost);
  S.credits += earned;
  S.done[t.id] = { at: Date.now(), credits: earned, hints: k.hints, missed: h.filter((x) => x.state === "x").map((x) => x.text), note, by: k.changed };
  S.cur++; S.tk = null; ensureTk(); save();
  $("sheet").innerHTML = '<p class="eb">Ticket closed · <b>+' + earned + ' credits</b></p><h2>' + esc(t.from) + "</h2><p>" + esc(t.reply) + "</p><p>" + esc(t.debrief) + '</p><p class="eb">' + (t.portalOnly ? "The path" : "The PowerShell way, start to finish") + "</p><pre>" + esc(t.solution.join("\n")) + '</pre><div class="foot"><button class="go" id="nextBtn">' + (ticket() ? "Next ticket" : "Back to the desk") + "</button></div>";
  $("nextBtn").onclick = closeModal;
  renderAll();
}
function closeModal() { $("modal").hidden = true; if (stage() === "desk") applyView(); }

function openBox(serial) {
  const b = ADM.SHELF.find((x) => x.serial === serial), s = T.shelf[serial];
  let h = '<p class="eb">On the workbench · ' + esc(b.maker) + " " + esc(b.model) + " · serial " + serial + "</p>";
  if (s.state === "new" || s.state === "failed") {
    h += '<form class="oobe" id="oobe"><h3>Let\'s set things up for your work or school</h3><p>' + (s.state === "failed" ? esc(s.err) : "You'll use this info to sign in to your devices.") + '</p><input id="oobeUpn" placeholder="someone@example.com" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(s.state === "failed" ? s.upn || "" : "") + '"><button type="submit">Next</button></form><p class="why">The person signs in with their own work account. They type their own password, you never do.</p>';
  } else {
    h += '<div class="oobe"><h3>' + (s.state === "managed" ? "This device is managed by The Sky Post" : "Connected to The Sky Post") + "</h3><p>Signed in as " + esc(s.upn) + ".\n" + (s.state === "managed" ? "Settings > Accounts > Access work or school shows the work account and a management connection." : "Settings > Accounts > Access work or school shows the work account, and no management connection. Intune does not know this laptop.") + '</p><button id="resetBox">Reset this PC</button></div><p class="why">Reset this PC wipes the laptop back to the first screen. The device records already made in Entra ID and Intune stay behind, as in real life.</p>';
  }
  h += '<div class="foot"><button class="go quiet" id="backBtn">Back to the desk</button></div>';
  $("sheet").innerHTML = h; $("modal").hidden = false;
  $("backBtn").onclick = closeModal;
  const f = $("oobe");
  if (f) { $("oobeUpn").focus(); f.onsubmit = (e) => { e.preventDefault(); const upn = $("oobeUpn").value.trim(); if (!upn) return; const before = sig(); if (s.state === "failed") { ADM.resetBox(T, serial); log({ k: "reset", serial }); } ADM.enrol(T, serial, upn); log({ k: "oobe", serial, upn }); if (sig() !== before && T.shelf[serial].state !== "failed") noteChange("gui"); save(); renderTicket(); renderShelf(); openBox(serial); }; }
  const r = $("resetBox");
  if (r) r.onclick = () => { ADM.resetBox(T, serial); log({ k: "reset", serial }); save(); renderTicket(); renderShelf(); openBox(serial); };
}

const out = $("out"), cmd = $("cmd");
function tline(text, cls) { const d = document.createElement("div"); d.className = cls; d.textContent = text; out.appendChild(d); }
function cols() { if (!out.clientWidth) return 110; const probe = document.createElement("span"); probe.textContent = "MMMMMMMMMM"; probe.style.cssText = "visibility:hidden;position:absolute;white-space:pre"; out.appendChild(probe); const w = probe.getBoundingClientRect().width / 10 || 7.5; probe.remove(); return Math.max(60, Math.min(160, Math.floor((out.clientWidth - 24) / w))); }
function scrollTerm() { const b = $("termBody"); b.scrollTop = b.scrollHeight; }
function coach(html) { $("coach").innerHTML = html || ""; }
function runLine(src) {
  const d = document.createElement("div"); d.className = "c"; d.innerHTML = "<i>PS /Users/veyra&gt;</i> " + esc(src); out.appendChild(d);
  if (!src.trim()) { scrollTerm(); return; }
  if (S.hist[S.hist.length - 1] !== src) S.hist.push(src); S.hist = S.hist.slice(-200); hpos = S.hist.length;
  const before = sig();
  const res = PS.run(src, ctx);
  for (const h of res.host) { if (h.clear) { out.innerHTML = ""; continue; } if (h.err) tline(h.err, "e"); else if (h.warn) tline(h.warn, "w"); else if (h.text !== undefined) tline(h.text, "h"); }
  const text = PS.formatOut(res.out, cols());
  if (text.trim()) tline(text.replace(/^\n+/, "\n").replace(/\n+$/, "\n"), "h");
  if (res.error) tline(res.error.text ? res.error.text() : String(res.error.message), "e");
  log({ k: "ps", s: src });
  const clean = !res.error && !res.host.some((h) => h.err), k = S.tk, t = ticket();
  let note = "";
  for (const [re, msg] of LEGACY) if (re.test(src)) note = "<b>Junie:</b> " + esc(msg);
  if (k && t) {
    if (/^\s*Connect-MgGraph\b/i.test(src) && ctx.mg) {
      k.conn = true;
      const asked = ctx.mg.scopes.filter((s) => !BASE_SCOPES.includes(s.toLowerCase()));
      k.extra = asked.filter((s) => !t.scopes.some((a) => a.toLowerCase() === s.toLowerCase()));
      if (k.extra.length && S.mode !== "exam") note = "<b>Junie:</b> that session holds more than this job needs (" + esc(k.extra.join(", ")) + "). Disconnect and connect again with less, or accept the lost credit.";
    }
    if (sig() !== before) noteChange("ps");
    else if (clean && /-WhatIf\b/i.test(src)) k.whatif = true;
    else if (clean && /^\s*(?:\$\w+\s*=\s*)?Get-[\w-]+/i.test(src)) noteLook();
    if (res.error && res.error.kind === "scope" && S.mode !== "exam" && !note) note = "<b>Junie:</b> 403 means your session lacks a scope for that command. Connect-MgGraph again with the scope added. Get-MgContext shows what you hold.";
    if (res.error && res.error.kind === "auth" && S.mode !== "exam" && !note) note = "<b>Junie:</b> nothing works until you sign in. Connect-MgGraph -Scopes '...' with the scopes this ticket needs.";
  }
  if (res.error) { S.slips.push({ t: t ? t.id : "free", kind: res.error.kind || "error", cmd: src.slice(0, 160), at: Date.now() }); S.slips = S.slips.slice(-200); }
  coach(note);
  save(); renderTicket(); scrollTerm();
}
let hpos = S.hist.length, tab = null;
function complete(back) {
  if (!tab || tab.text !== cmd.value) {
    const pos = cmd.selectionStart, text = cmd.value, before = text.slice(0, pos);
    const word = /[^\s|;({,]*$/.exec(before)[0], start = pos - word.length;
    const segStart = Math.max(before.lastIndexOf("|"), before.lastIndexOf(";"), before.lastIndexOf("{"), before.lastIndexOf("("), before.lastIndexOf("="));
    const seg = before.slice(segStart + 1, start).trim(), first = seg.split(/\s+/)[0] || "";
    let list = [];
    if (word.startsWith("-") && first) {
      const spec = PS.CMDS[(PS.ALIASES[first.toLowerCase()] || first).toLowerCase()];
      if (spec) list = Object.keys(spec.params || {}).concat(spec.whatif ? ["WhatIf", "Confirm"] : [], ["ErrorAction", "Verbose"]).filter((n) => n.toLowerCase().startsWith(word.slice(1).toLowerCase())).map((n) => "-" + n);
    } else if (word.startsWith("$")) {
      const names = []; for (const sc of ctx.scopes) for (const n of sc.keys()) names.push(n);
      list = names.filter((n) => n.startsWith(word.slice(1).toLowerCase())).map((n) => "$" + n);
    } else if (!seg && word) list = Object.keys(PS.CMDS).map((n) => PS.CMDS[n].name).filter((n) => n && n.toLowerCase().startsWith(word.toLowerCase())).sort();
    if (!list.length) return;
    tab = { start, rest: text.slice(pos), list, i: back ? 0 : -1 };
  }
  tab.i = (tab.i + (back ? -1 : 1) + tab.list.length) % tab.list.length;
  const ins = tab.list[tab.i];
  cmd.value = cmd.value.slice(0, tab.start) + ins + tab.rest;
  const p = tab.start + ins.length; cmd.setSelectionRange(p, p);
  tab.text = cmd.value;
  tab.rest = cmd.value.slice(p);
}
$("line").addEventListener("submit", (e) => { e.preventDefault(); const v = cmd.value; cmd.value = ""; tab = null; runLine(v); });
cmd.addEventListener("keydown", (e) => {
  if (e.key === "Tab") { e.preventDefault(); complete(e.shiftKey); return; }
  tab = null;
  if (e.key === "ArrowUp") { e.preventDefault(); if (hpos > 0) { hpos--; cmd.value = S.hist[hpos]; } }
  else if (e.key === "ArrowDown") { e.preventDefault(); if (hpos < S.hist.length) { hpos++; cmd.value = S.hist[hpos] || ""; } }
  else if (e.ctrlKey && e.key.toLowerCase() === "l") { e.preventDefault(); out.innerHTML = ""; }
  else if (e.ctrlKey && e.key.toLowerCase() === "c" && cmd.selectionStart === cmd.selectionEnd) { e.preventDefault(); tline("PS /Users/veyra> " + cmd.value + "^C", "n"); cmd.value = ""; scrollTerm(); }
  else if (e.ctrlKey && e.key.toLowerCase() === "u") { e.preventDefault(); cmd.value = cmd.value.slice(cmd.selectionStart); cmd.setSelectionRange(0, 0); }
  else if (e.key === "Escape") { cmd.value = ""; }
});
$("termBody").addEventListener("click", () => { if (!window.getSelection().toString()) cmd.focus(); });

const P = { app: "intune", route: "home", msg: null, draft: null };
const INTUNE_NAV = [["home", "Home"], ["dashboard", "Dashboard"], ["services", "All services"], ["devices", "Devices"], ["apps", "Apps"], ["security", "Endpoint security"], ["reports", "Reports"], ["users", "Users"], ["groups", "Groups"], ["tenant", "Tenant administration"], ["support", "Troubleshooting + support"]];
const DEV_NAV = [[null, "", [["devices", "Overview"], ["devices/all", "All devices"], [null, "Monitor"]]], [null, "By platform", [[null, "Windows"], [null, "iOS/iPadOS"], [null, "macOS"], [null, "Android"], [null, "Linux"]]], [null, "Device onboarding", [[null, "Windows 365"], ["devices/enroll", "Enrollment"]]], [null, "Manage devices", [[null, "Configuration"], [null, "Compliance"], [null, "Conditional access"], [null, "Scripts and remediations"], [null, "Group Policy analytics"]]], [null, "Manage updates", [[null, "Windows updates"], [null, "Apple updates"]]], [null, "Organize devices", [[null, "Device clean-up rules"], [null, "Device categories"], [null, "Filters"]]]];
const M365_NAV = [["m/home", "Home"], ["m/users", "Users"], [null, "Teams & groups"], [null, "Roles"], [null, "Resources"], [null, "Billing"], [null, "Support"], [null, "Settings"], [null, "Setup"], [null, "Reports"], [null, "Health"]];
let lookOk = false;
function pLook() { if (lookOk) noteLook(); }
function go(route) { P.route = route; P.msg = null; P.draft = null; lookOk = true; renderPortal(); }
function fmtDate(d) { return d ? PS.dateShort(d) : ""; }
function equiv(text) { $("equiv").innerHTML = text ? '<span class="keys">PowerShell for what you just did</span><pre>' + esc(text) + "</pre>" : ""; }
function portalRun(cmds) {
  const before = sig();
  for (const c of cmds) { const res = PS.run(c, pctx); const e = res.error ? res.error.message : (res.host.find((h) => h.err) || {}).err; if (e) return String(e).split("\n\n")[0]; log({ k: "portal", s: c }); }
  if (sig() !== before) noteChange("gui");
  equiv(cmds.join("\n")); save(); renderTicket();
  return null;
}
function later(name) { return "<h3>" + esc(name) + '</h3><div class="pinfo">This area opens in a later step of the lab.</div>'; }
function msgHtml() { return P.msg ? '<div class="' + (P.msg.ok ? "pok" : "perr") + '">' + esc(P.msg.text) + "</div>" : ""; }
function licNames(u) { return u.AssignedLicenses.map((l) => { const s = T.skus.find((x) => x.SkuId === l.SkuId); return s ? SKU_NAMES[s.SkuPartNumber] || s.SkuPartNumber : l.SkuId; }); }
function groupsOf(u) { return T.groups.filter((g) => g.members.includes(u.Id)).map((g) => g.g.DisplayName); }

function pageIntune(r) {
  if (r === "home") return '<h3>Microsoft Intune admin center</h3><p class="crumb">The Sky Post · ' + ADM.DOMAIN + '</p><div class="kv"><span>Tenant name</span><span>The Sky Post</span><span>MDM authority</span><span>Microsoft Intune</span><span>Enrolled devices</span><span>' + T.managed.length + '</span></div><h4>Open in this lab</h4><p><a class="plink" data-go="devices/all">Devices &gt; All devices</a><br><a class="plink" data-go="devices/enroll">Devices &gt; Device onboarding &gt; Enrollment</a><br><a class="plink" data-go="users">Users &gt; All users</a><br><a class="plink" data-go="groups">Groups &gt; All groups</a></p>';
  if (r === "devices") { const by = {}; for (const d of T.managed) by[d.OperatingSystem] = (by[d.OperatingSystem] || 0) + 1; return '<p class="crumb">Home &gt; Devices</p><h3>Devices | Overview</h3><h4>Enrolled devices by platform</h4><table class="ptable"><tr><th>Platform</th><th>Devices</th></tr>' + Object.keys(by).sort().map((k) => "<tr><td>" + esc(k) + "</td><td>" + by[k] + "</td></tr>").join("") + "</table>"; }
  if (r === "devices/all") {
    pLook();
    const f = (P.find || "").toLowerCase();
    const rows = T.managed.filter((d) => !f || [d.DeviceName, d.UserPrincipalName, d.SerialNumber, d.OperatingSystem].some((x) => String(x).toLowerCase().includes(f))).sort((a, b) => b.EnrolledDateTime - a.EnrolledDateTime);
    return '<p class="crumb">Home &gt; Devices</p><h3>Devices | All devices</h3><div class="cmdbar"><button data-act="refresh">Refresh</button><button disabled>Export</button><button disabled>Columns</button><button disabled>Bulk device actions</button></div><p><input class="pin" id="find" placeholder="Search" value="' + esc(P.find || "") + '"></p><div class="scroll"><table class="ptable"><tr><th>Device name</th><th>Managed by</th><th>Ownership</th><th>Compliance</th><th>OS</th><th>OS version</th><th>Primary user UPN</th><th>Last check-in</th></tr>' + rows.map((d) => '<tr class="rg" data-go="devices/d:' + d.Id + '"><td><a>' + esc(d.DeviceName) + "</a></td><td>Intune</td><td>" + (d.ManagedDeviceOwnerType === "company" ? "Corporate" : "Personal") + "</td><td>" + (d.ComplianceState === "compliant" ? "Compliant" : "Not compliant") + "</td><td>" + esc(d.OperatingSystem) + "</td><td>" + esc(d.OSVersion) + "</td><td>" + esc(d.UserPrincipalName) + "</td><td>" + esc(fmtDate(d.LastSyncDateTime)) + "</td></tr>").join("") + "</table></div><p class=\"crumb\">" + rows.length + " devices</p>";
  }
  if (r.startsWith("devices/d:")) {
    const d = T.managed.find((x) => x.Id === r.slice(10)); if (!d) return later("Device");
    pLook();
    return '<p class="crumb"><a data-go="devices/all">Devices | All devices</a> &gt; ' + esc(d.DeviceName) + "</p><h3>" + esc(d.DeviceName) + '</h3><div class="cmdbar"><button disabled>Retire</button><button disabled>Wipe</button><button disabled>Delete</button><button disabled>Remote lock</button><button data-act="sync" data-id="' + d.Id + '">Sync</button><button disabled>Reset passcode</button><button disabled>Restart</button></div>' + msgHtml() + '<h4>Essentials</h4><div class="kv"><span>Device name</span><span>' + esc(d.DeviceName) + "</span><span>Management name</span><span>" + esc(d.UserPrincipalName.split("@")[0] + "_" + d.OperatingSystem + "_" + fmtDate(d.EnrolledDateTime).split(" ")[0]) + "</span><span>Ownership</span><span>" + (d.ManagedDeviceOwnerType === "company" ? "Corporate" : "Personal") + "</span><span>Serial number</span><span>" + esc(d.SerialNumber) + "</span><span>Device manufacturer</span><span>" + esc(d.Manufacturer) + "</span><span>Device model</span><span>" + esc(d.Model) + "</span><span>Primary user</span><span>" + esc(d.UserDisplayName) + "</span><span>Enrolled by</span><span>" + esc(d.UserPrincipalName) + "</span><span>Compliance</span><span>" + (d.ComplianceState === "compliant" ? "Compliant" : "Not compliant") + "</span><span>Operating system</span><span>" + esc(d.OperatingSystem) + "</span><span>Last check-in time</span><span>" + esc(fmtDate(d.LastSyncDateTime)) + "</span></div>";
  }
  if (r === "devices/enroll") return '<p class="crumb">Home &gt; Devices</p><h3>Devices | Enrollment</h3><div class="ptabs"><button class="on">Windows</button><button disabled>Apple</button><button disabled>Android</button></div><h4>Enrollment options</h4><p><a class="plink" data-go="devices/enroll/auto">Automatic Enrollment</a><br><span class="crumb">Configure Windows devices to enroll when they join or register with Microsoft Entra ID.</span></p><p>CNAME Validation<br>Enrollment Status Page<br>Windows Hello for Business</p><h4>Windows Autopilot</h4><p>Deployment profiles<br>Devices</p><div class="pinfo">Only Automatic Enrollment is open in this step.</div>';
  if (r === "devices/enroll/auto") {
    pLook();
    if (!P.draft) P.draft = { scope: T.mdm.scope, groups: T.mdm.groups.slice() };
    const d = P.draft;
    const radio = (name, val) => '<div class="radio">' + ["None", "Some", "All"].map((o) => "<button " + (name === "mdm" ? 'data-act="mdm" data-v="' + o + '"' : "disabled") + ' class="' + (val === o ? "on" : "") + '">' + o + "</button>").join("") + "</div>";
    return '<p class="crumb"><a data-go="devices/enroll">Devices | Enrollment</a> &gt; Automatic Enrollment</p><h3>Configure</h3><p class="crumb">Microsoft Intune</p>' + msgHtml() + '<div class="pfield"><label>MDM user scope</label>' + radio("mdm", d.scope) + (d.scope === "Some" ? '<label>Groups</label><div class="plist">' + T.groups.map((g) => '<label><input type="checkbox" data-grp="' + g.g.Id + '"' + (d.groups.includes(g.g.Id) ? " checked" : "") + "> " + esc(g.g.DisplayName) + "</label>").join("") + "</div><small>" + d.groups.length + " group(s) selected</small>" : "") + '</div><div class="pfield"><label>MDM terms of use URL</label><input class="pin" disabled value="https://portal.manage.microsoft.com/TermsofUse.aspx"></div><div class="pfield"><label>MDM discovery URL</label><input class="pin" disabled value="https://enrollment.manage.microsoft.com/enrollmentserver/discovery.svc"></div><div class="pfield"><label>MDM compliance URL</label><input class="pin" disabled value="https://portal.manage.microsoft.com/?portalAction=Compliance"></div><div class="pfield"><label>Windows Information Protection (WIP) user scope</label>' + radio("wip", "None") + '</div><button class="pbtn pri" data-act="mdmSave">Save</button> <button class="pbtn" data-go="devices/enroll">Discard</button>';
  }
  if (r === "users") {
    pLook();
    const f = (P.find || "").toLowerCase();
    const rows = T.users.filter((u) => !f || (u.DisplayName + " " + u.UserPrincipalName).toLowerCase().includes(f)).sort((a, b) => a.DisplayName.localeCompare(b.DisplayName));
    return '<p class="crumb">Home &gt; Users</p><h3>Users | All users</h3><div class="cmdbar"><button data-go="users/new">New user &gt; Create new user</button><button disabled>Invite external user</button><button data-act="refresh">Refresh</button><button disabled>Delete</button></div>' + msgHtml() + '<p><input class="pin" id="find" placeholder="Search" value="' + esc(P.find || "") + '"></p><div class="scroll"><table class="ptable"><tr><th>Display name</th><th>User principal name</th><th>User type</th><th>Account enabled</th><th>Department</th></tr>' + rows.map((u) => '<tr class="rg" data-go="users/u:' + u.Id + '"><td><a>' + esc(u.DisplayName) + "</a></td><td>" + esc(u.UserPrincipalName) + "</td><td>" + esc(u.UserType) + "</td><td>" + (u.AccountEnabled ? "Yes" : "No") + "</td><td>" + esc(u.Department || "") + "</td></tr>").join("") + "</table></div><p class=\"crumb\">" + rows.length + " users found</p>";
  }
  if (r === "users/new") {
    if (!P.draft) P.draft = { tab: 0, upn: "", name: "", first: "", last: "", title: "", dept: "", loc: "", on: true };
    const d = P.draft, tabs = ["Basics", "Properties", "Assignments", "Review + create"];
    const inp = (k, label, extra) => '<div class="pfield"><label>' + label + '</label><input class="pin" data-f="' + k + '" value="' + esc(d[k]) + '"' + (extra || "") + "></div>";
    let body = "";
    if (d.tab === 0) body = '<div class="pfield"><label>User principal name</label><input class="pin" data-f="upn" value="' + esc(d.upn) + '" style="max-width:170px"> @ ' + ADM.DOMAIN + "<small>Mail nickname is derived from the user principal name.</small></div>" + inp("name", "Display name") + '<div class="pfield"><label>Password</label><input class="pin" disabled value="Auto-generate password"><small>The user must change it at first sign-in.</small></div><div class="pfield"><label><input type="checkbox" data-f="on"' + (d.on ? " checked" : "") + "> Account enabled</label></div>";
    else if (d.tab === 1) body = "<h4>Identity</h4>" + inp("first", "First name") + inp("last", "Last name") + "<h4>Job information</h4>" + inp("title", "Job title") + inp("dept", "Department") + '<h4>Settings</h4><div class="pfield"><label>Usage location</label><select class="pin" data-f="loc"><option value="">Select</option>' + PLACES.map((p) => '<option value="' + p[0] + '"' + (d.loc === p[0] ? " selected" : "") + ">" + p[1] + "</option>").join("") + "</select></div>";
    else if (d.tab === 2) body = '<div class="pinfo">Groups and roles can be added here. In this lab you add group membership from the group itself.</div>';
    else body = '<div class="kv"><span>User principal name</span><span>' + esc(d.upn ? d.upn + "@" + ADM.DOMAIN : "") + "</span><span>Display name</span><span>" + esc(d.name) + "</span><span>Mail nickname</span><span>" + esc(d.upn) + "</span><span>Account enabled</span><span>" + (d.on ? "Yes" : "No") + "</span><span>Job title</span><span>" + esc(d.title) + "</span><span>Department</span><span>" + esc(d.dept) + "</span><span>Usage location</span><span>" + esc((PLACES.find((p) => p[0] === d.loc) || ["", ""])[1]) + "</span></div>";
    return '<p class="crumb"><a data-go="users">Users</a> &gt; Create new user</p><h3>Create new user</h3><p class="crumb">Create a new internal user in your organization</p><div class="ptabs">' + tabs.map((t, i) => '<button data-act="utab" data-v="' + i + '" class="' + (d.tab === i ? "on" : "") + '">' + t + "</button>").join("") + "</div>" + msgHtml() + body + '<p style="margin-top:14px">' + (d.tab === 3 ? '<button class="pbtn pri" data-act="ucreate">Create</button>' : '<button class="pbtn pri" data-act="utab" data-v="3">Review + create</button>') + ' <button class="pbtn" data-act="utab" data-v="' + Math.max(0, d.tab - 1) + '"' + (d.tab === 0 ? " disabled" : "") + '>&lt; Previous</button> <button class="pbtn" data-act="utab" data-v="' + Math.min(3, d.tab + 1) + '"' + (d.tab === 3 ? " disabled" : "") + ">Next &gt;</button></p>";
  }
  if (r.startsWith("users/u:")) {
    const u = T.users.find((x) => x.Id === r.slice(8)); if (!u) return later("User");
    pLook();
    return '<p class="crumb"><a data-go="users">Users</a> &gt; ' + esc(u.DisplayName) + "</p><h3>" + esc(u.DisplayName) + '</h3><p class="crumb">User</p><h4>Basic info</h4><div class="kv"><span>User principal name</span><span>' + esc(u.UserPrincipalName) + "</span><span>Object ID</span><span>" + esc(u.Id) + "</span><span>User type</span><span>" + esc(u.UserType) + "</span><span>Account enabled</span><span>" + (u.AccountEnabled ? "Yes" : "No") + "</span><span>Job title</span><span>" + esc(u.JobTitle || "") + "</span><span>Department</span><span>" + esc(u.Department || "") + "</span><span>Usage location</span><span>" + esc(u.UsageLocation || "") + "</span></div><h4>Group memberships</h4><p>" + (groupsOf(u).map(esc).join("<br>") || "None") + "</p><h4>Assigned licenses</h4><p>" + (licNames(u).map(esc).join("<br>") || "None") + '</p><div class="pinfo">Licences are assigned in the Microsoft 365 admin center: Users &gt; Active users &gt; the user &gt; Licenses and apps.</div>';
  }
  if (r === "groups") {
    pLook();
    return '<p class="crumb">Home &gt; Groups</p><h3>Groups | All groups</h3><div class="cmdbar"><button data-go="groups/new">New group</button><button data-act="refresh">Refresh</button><button disabled>Delete</button></div>' + msgHtml() + '<div class="scroll"><table class="ptable"><tr><th>Name</th><th>Group type</th><th>Membership type</th><th>Members</th></tr>' + T.groups.map((g) => '<tr class="rg" data-go="groups/g:' + g.g.Id + '"><td><a>' + esc(g.g.DisplayName) + "</a></td><td>" + (g.g.GroupTypes.includes("Unified") ? "Microsoft 365" : "Security") + "</td><td>Assigned</td><td>" + g.members.length + "</td></tr>").join("") + "</table></div>";
  }
  if (r === "groups/new") {
    if (!P.draft) P.draft = { type: "Security", name: "", desc: "", members: [], find: "" };
    const d = P.draft, f = d.find.toLowerCase();
    return '<p class="crumb"><a data-go="groups">Groups</a> &gt; New Group</p><h3>New Group</h3>' + msgHtml() + '<div class="pfield"><label>Group type</label><select class="pin" data-f="type"><option' + (d.type === "Security" ? " selected" : "") + ">Security</option><option" + (d.type === "Microsoft 365" ? " selected" : "") + '>Microsoft 365</option></select></div><div class="pfield"><label>Group name</label><input class="pin" data-f="name" value="' + esc(d.name) + '"></div><div class="pfield"><label>Group description</label><input class="pin" data-f="desc" value="' + esc(d.desc) + '"></div><div class="pfield"><label>Membership type</label><select class="pin" disabled><option>Assigned</option></select></div><div class="pfield"><label>Members</label><input class="pin" id="mfind" placeholder="Search" value="' + esc(d.find) + '"><div class="plist" style="margin-top:6px">' + T.users.filter((u) => !f || (u.DisplayName + u.UserPrincipalName).toLowerCase().includes(f)).sort((a, b) => a.DisplayName.localeCompare(b.DisplayName)).map((u) => '<label><input type="checkbox" data-mem="' + u.Id + '"' + (d.members.includes(u.Id) ? " checked" : "") + "> " + esc(u.DisplayName) + "</label>").join("") + "</div><small>" + d.members.length + ' member(s) selected</small></div><button class="pbtn pri" data-act="gcreate">Create</button>';
  }
  if (r.startsWith("groups/g:")) {
    const g = T.groups.find((x) => x.g.Id === r.slice(9)); if (!g) return later("Group");
    pLook();
    if (!P.draft) P.draft = { add: "" };
    const cand = T.users.filter((u) => !g.members.includes(u.Id)).sort((a, b) => a.DisplayName.localeCompare(b.DisplayName));
    return '<p class="crumb"><a data-go="groups">Groups</a> &gt; ' + esc(g.g.DisplayName) + "</p><h3>" + esc(g.g.DisplayName) + '</h3><div class="kv"><span>Group type</span><span>' + (g.g.GroupTypes.includes("Unified") ? "Microsoft 365" : "Security") + "</span><span>Membership type</span><span>Assigned</span><span>Object Id</span><span>" + esc(g.g.Id) + "</span><span>Description</span><span>" + esc(g.g.Description || "") + "</span></div>" + msgHtml() + '<h4>Members</h4><div class="cmdbar"><select class="pin" id="addSel" style="max-width:220px"><option value="">Add members: choose a user</option>' + cand.map((u) => '<option value="' + u.Id + '">' + esc(u.DisplayName) + '</option>').join("") + '</select><button data-act="gadd" data-id="' + g.g.Id + '">Add</button><button data-act="refresh">Refresh</button></div><table class="ptable"><tr><th>Name</th><th>User principal name</th></tr>' + (g.members.map((id) => T.users.find((u) => u.Id === id)).filter(Boolean).map((u) => "<tr><td>" + esc(u.DisplayName) + "</td><td>" + esc(u.UserPrincipalName) + "</td></tr>").join("") || '<tr><td colspan="2">No members</td></tr>') + "</table>";
  }
  const nav = INTUNE_NAV.find((n) => n[0] === r);
  return later(nav ? nav[1] : "Page");
}
function pageM365(r) {
  if (r === "m/home") return '<h3>Microsoft 365 admin center</h3><p class="crumb">The Sky Post</p><p><a class="plink" data-go="m/users">Users &gt; Active users</a></p><div class="pinfo">Licences live here. Users &gt; Active users &gt; pick a user &gt; Licenses and apps.</div>';
  if (r === "m/users") {
    pLook();
    const f = (P.find || "").toLowerCase();
    const rows = T.users.filter((u) => u.UserType === "Member" && (!f || (u.DisplayName + " " + u.UserPrincipalName).toLowerCase().includes(f))).sort((a, b) => a.DisplayName.localeCompare(b.DisplayName));
    return '<p class="crumb">Home &gt; Active users</p><h3>Active users</h3><div class="cmdbar"><button disabled>Add a user</button><button disabled>User templates</button><button data-act="refresh">Refresh</button></div><p><input class="pin" id="find" placeholder="Search active users list" value="' + esc(P.find || "") + '"></p><div class="scroll"><table class="ptable"><tr><th>Display name</th><th>Username</th><th>Licenses</th></tr>' + rows.map((u) => '<tr class="rg" data-go="m/u:' + u.Id + '"><td><a>' + esc(u.DisplayName) + "</a></td><td>" + esc(u.UserPrincipalName) + "</td><td>" + (licNames(u).map(esc).join(", ") || "Unlicensed") + "</td></tr>").join("") + "</table></div>";
  }
  if (r.startsWith("m/u:")) {
    const u = T.users.find((x) => x.Id === r.slice(4)); if (!u) return later("User");
    pLook();
    if (!P.draft) P.draft = { tab: 2, loc: u.UsageLocation || "", lic: u.AssignedLicenses.map((l) => l.SkuId) };
    const d = P.draft, tabs = ["Account", "Devices", "Licenses and apps", "Mail", "OneDrive"];
    let body;
    if (d.tab === 0) body = '<div class="kv"><span>Username</span><span>' + esc(u.UserPrincipalName) + "</span><span>Sign-in status</span><span>" + (u.AccountEnabled ? "Sign-in allowed" : "Sign-in blocked") + "</span><span>Groups</span><span>" + (groupsOf(u).map(esc).join(", ") || "None") + "</span></div>";
    else if (d.tab === 2) body = '<div class="pfield"><label>Select location *</label><select class="pin" data-f="loc"><option value="">Select location</option>' + PLACES.map((p) => '<option value="' + p[0] + '"' + (d.loc === p[0] ? " selected" : "") + ">" + p[1] + "</option>").join("") + '</select></div><h4>Licenses (' + d.lic.length + ')</h4><div class="plist" style="max-height:none">' + T.skus.map((s) => { const used = T.users.filter((x) => x.AssignedLicenses.some((l) => l.SkuId === s.SkuId)).length; return '<label><input type="checkbox" data-lic="' + s.SkuId + '"' + (d.lic.includes(s.SkuId) ? " checked" : "") + "> <span>" + esc(SKU_NAMES[s.SkuPartNumber] || s.SkuPartNumber) + '<br><span class="crumb">' + Math.max(0, s.PrepaidUnits.Enabled - used) + " of " + s.PrepaidUnits.Enabled + " licenses available</span></span></label>"; }).join("") + '</div><p style="margin-top:12px"><button class="pbtn pri" data-act="licSave" data-id="' + u.Id + '">Save changes</button></p>';
    else body = '<div class="pinfo">This tab opens in a later step of the lab.</div>';
    return '<p class="crumb"><a data-go="m/users">Active users</a> &gt; ' + esc(u.DisplayName) + "</p><h3>" + esc(u.DisplayName) + '</h3><p class="crumb">' + esc(u.UserPrincipalName) + '</p><div class="ptabs">' + tabs.map((t, i) => '<button data-act="mtab" data-v="' + i + '" class="' + (d.tab === i ? "on" : "") + '">' + t + "</button>").join("") + "</div>" + msgHtml() + body;
  }
  return later(r.startsWith("m/x:") ? r.slice(4) : "Page");
}
function renderPortal() {
  const el = $("portal"), r = P.route, m = P.app === "m365";
  for (const b of document.querySelectorAll(".tabb")) b.classList.toggle("on", b.dataset.app === P.app);
  $("addr").textContent = m ? "https://admin.microsoft.com" : "https://intune.microsoft.com";
  const top = r.split("/")[0];
  let h = '<nav class="pnav">' + (m ? M365_NAV.map((n) => '<button data-go="' + (n[0] || "m/x:" + n[1]) + '" class="' + (n[0] && (r === n[0] || (n[0] === "m/users" && r.startsWith("m/u"))) ? "on" : "") + '">' + n[1] + "</button>") : INTUNE_NAV.map((n) => '<button data-go="' + n[0] + '" class="' + (top === n[0] ? "on" : "") + '">' + n[1] + "</button>")).join("") + "</nav>";
  if (!m && top === "devices") h += '<nav class="pnav sub">' + DEV_NAV.map((g) => (g[1] ? '<div class="grp">' + g[1] + "</div>" : "") + g[2].map((n) => "<button " + (n[0] ? 'data-go="' + n[0] + '"' : 'class="off" disabled') + (n[0] && (r === n[0] || (n[0] !== "devices" && r.startsWith(n[0])) || (n[0] === "devices/all" && r.startsWith("devices/d:"))) ? ' class="on"' : "") + ">" + n[1] + "</button>").join("")).join("") + "</nav>";
  h += '<div class="pmain">' + (m ? pageM365(r) : pageIntune(r)) + "</div>";
  el.innerHTML = h;
  lookOk = false;
  save(); renderTicketSoft();
}
function renderTicketSoft() { const b = $("closeBtn"); if (b) b.disabled = !checksOk(); }
function readDraft() {
  const d = P.draft; if (!d) return;
  for (const i of document.querySelectorAll("#portal [data-f]")) d[i.dataset.f] = i.type === "checkbox" ? i.checked : i.value;
}
$("portal").addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "find") { P.find = t.value; const pos = t.selectionStart; renderPortal(); const n = $("find"); n.focus(); n.setSelectionRange(pos, pos); return; }
  if (t.id === "mfind") { readDraft(); P.draft.find = t.value; const pos = t.selectionStart; renderPortal(); const n = $("mfind"); n.focus(); n.setSelectionRange(pos, pos); return; }
  readDraft();
});
$("portal").addEventListener("change", (e) => {
  const t = e.target, d = P.draft;
  if (t.dataset.grp) { d.groups = t.checked ? d.groups.concat(t.dataset.grp) : d.groups.filter((x) => x !== t.dataset.grp); renderPortal(); }
  else if (t.dataset.mem) { readDraft(); d.members = t.checked ? d.members.concat(t.dataset.mem) : d.members.filter((x) => x !== t.dataset.mem); renderPortal(); }
  else if (t.dataset.lic) { readDraft(); d.lic = t.checked ? d.lic.concat(t.dataset.lic) : d.lic.filter((x) => x !== t.dataset.lic); renderPortal(); }
  else readDraft();
});
$("portal").addEventListener("click", (e) => {
  const g = e.target.closest("[data-go]");
  const a = e.target.closest("[data-act]");
  if (a) {
    const act = a.dataset.act, d = P.draft;
    if (act === "refresh") { P.msg = null; lookOk = true; renderPortal(); toast("Reloaded"); }
    else if (act === "sync") { const id = a.dataset.id; const err = portalRun(["Sync-MgDeviceManagementManagedDevice -ManagedDeviceId " + q1(id)]); P.msg = err ? { text: err } : { ok: true, text: "Sync initiated. The device checks in the next time it is online." }; renderPortal(); }
    else if (act === "mdm") { d.scope = a.dataset.v; if (d.scope !== "Some") d.groups = []; renderPortal(); }
    else if (act === "mdmSave") {
      if (d.scope === "Some" && !d.groups.length) { P.msg = { text: "Select at least one group." }; renderPortal(); return; }
      const before = sig(); ADM.setMdm(T, d.scope, d.groups); log({ k: "mdm", scope: d.scope, groups: d.groups.slice() });
      if (sig() !== before) noteChange("gui");
      P.msg = { ok: true, text: "Successfully saved the automatic enrollment settings." }; P.draft = null; equiv("There is no everyday cmdlet for this setting. Admins set it here, or under Mobility in the Entra admin center."); save(); renderTicket(); renderPortal();
    }
    else if (act === "utab") { readDraft(); d.tab = +a.dataset.v; P.msg = null; renderPortal(); }
    else if (act === "ucreate") {
      const upn = d.upn.trim(), name = d.name.trim();
      if (!upn || !name) { P.msg = { text: "User principal name and Display name are required." }; d.tab = 0; renderPortal(); return; }
      const pw = "Sky-" + Math.abs(upn.split("").reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)).toString(36).slice(0, 6) + "-2026!";
      let c = "New-MgUser -DisplayName " + q1(name) + " -UserPrincipalName " + q1(upn + "@" + ADM.DOMAIN) + " -MailNickname " + q1(upn) + " -AccountEnabled" + (d.on ? "" : ":$false") + " -PasswordProfile @{ Password = " + q1(pw) + "; ForceChangePasswordNextSignIn = $true }";
      if (d.loc) c += " -UsageLocation " + q1(d.loc);
      if (d.dept.trim()) c += " -Department " + q1(d.dept.trim());
      if (d.title.trim()) c += " -JobTitle " + q1(d.title.trim());
      if (d.first.trim()) c += " -GivenName " + q1(d.first.trim());
      if (d.last.trim()) c += " -Surname " + q1(d.last.trim());
      const err = portalRun([c]);
      if (err) { P.msg = { text: err }; renderPortal(); return; }
      P.route = "users"; P.draft = null; P.msg = { ok: true, text: "Successfully created user " + name + "." }; renderPortal();
    }
    else if (act === "gcreate") {
      readDraft();
      const name = d.name.trim();
      if (!name) { P.msg = { text: "Group name is required." }; renderPortal(); return; }
      const nick = name.replace(/[^A-Za-z0-9._-]/g, "");
      const unified = d.type === "Microsoft 365";
      const cmds = ["$g = New-MgGroup -DisplayName " + q1(name) + (unified ? " -MailEnabled -GroupTypes 'Unified'" : " -MailEnabled:$false") + " -MailNickname " + q1(nick) + " -SecurityEnabled" + (unified ? ":$false" : "") + (d.desc.trim() ? " -Description " + q1(d.desc.trim()) : "")];
      for (const id of d.members) cmds.push("New-MgGroupMember -GroupId $g.Id -DirectoryObjectId " + q1(id));
      const err = portalRun(cmds);
      if (err) { P.msg = { text: err }; renderPortal(); return; }
      P.route = "groups"; P.draft = null; P.msg = { ok: true, text: "Successfully created group " + name + "." }; renderPortal();
    }
    else if (act === "gadd") {
      const id = $("addSel").value; if (!id) return;
      const err = portalRun(["New-MgGroupMember -GroupId " + q1(a.dataset.id) + " -DirectoryObjectId " + q1(id)]);
      P.msg = err ? { text: err } : { ok: true, text: "Member added." }; P.draft = null; renderPortal();
    }
    else if (act === "mtab") { readDraft(); d.tab = +a.dataset.v; P.msg = null; renderPortal(); }
    else if (act === "licSave") {
      readDraft();
      const u = T.users.find((x) => x.Id === a.dataset.id), have = u.AssignedLicenses.map((l) => l.SkuId);
      const add = d.lic.filter((x) => !have.includes(x)), rem = have.filter((x) => !d.lic.includes(x));
      if (add.length && !d.loc) { P.msg = { text: "Select a location before you assign a licence." }; renderPortal(); return; }
      const cmds = [];
      if (d.loc && d.loc !== (u.UsageLocation || "")) cmds.push("Update-MgUser -UserId " + q1(u.UserPrincipalName) + " -UsageLocation " + q1(d.loc));
      if (add.length || rem.length) cmds.push("Set-MgUserLicense -UserId " + q1(u.UserPrincipalName) + " -AddLicenses " + (add.length ? add.map((x) => "@{ SkuId = " + q1(x) + " }").join(", ") : "@()") + " -RemoveLicenses @(" + rem.map(q1).join(", ") + ")");
      if (!cmds.length) { P.msg = { ok: true, text: "No changes to save." }; renderPortal(); return; }
      const err = portalRun(cmds);
      P.msg = err ? { text: err } : { ok: true, text: "Licence changes saved." }; P.draft = null; renderPortal();
    }
    return;
  }
  if (g && !g.disabled) go(g.dataset.go);
});
for (const b of document.querySelectorAll(".tabb")) b.onclick = () => { P.app = b.dataset.app; P.find = ""; go(P.app === "m365" ? "m/home" : "home"); };
$("refresh").onclick = () => { P.msg = null; P.draft = null; lookOk = true; renderPortal(); toast("Reloaded"); };

for (const b of document.querySelectorAll(".vt")) b.onclick = () => setView(b.dataset.view);
$("modeBtn").onclick = () => { S.mode = S.mode === "exam" ? "normal" : "exam"; save(); renderAll(); };
$("themeBtn").onclick = () => { S.theme = S.theme === "night" ? "paper" : "night"; save(); renderBar(); loadRoom(); };
$("resetBtn").onclick = () => {
  $("sheet").innerHTML = '<h2>Start over?</h2><p>This wipes the tenant back to the first morning and clears your tickets and credits in Admle. Other labs are not touched.</p><div class="foot"><button class="go quiet" id="backBtn">Keep everything</button><button class="go" id="wipeBtn">Start over</button></div>';
  $("modal").hidden = false;
  $("backBtn").onclick = closeModal;
  $("wipeBtn").onclick = () => { const keep = { theme: S.theme, mode: S.mode, view: S.view }; S = Object.assign(fresh(), keep); bootTenant(); out.innerHTML = ""; P.route = P.app === "m365" ? "m/home" : "home"; P.draft = null; P.msg = null; save(); renderAll(); welcome(); closeModal(); };
};
document.addEventListener("keydown", (e) => {
  if (!$("modal").hidden) { if (e.key === "Escape") closeModal(); return; }
  const st = stage();
  if (st === "brief") {
    if (e.key === " " || e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); slideBy(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); slideBy(-1); }
    else if (e.key === "Escape") setStage("desk");
  } else if (st === "arrive") {
    if (e.key === "Enter") { e.preventDefault(); const b = $("takeBtn"); if (b) b.click(); }
  } else if (e.key === "F2" || e.key === "F3" || e.key === "F4") { e.preventDefault(); setView(e.key === "F2" ? "term" : e.key === "F3" ? "portal" : "split"); }
});
window.addEventListener("resize", () => { if (stage() === "desk") applyView(); });
$("modal").addEventListener("click", (e) => { if (e.target === $("modal")) closeModal(); });

function welcome() { tline("PowerShell 7.4.6", "h"); tline("Microsoft.Graph modules are installed. Nothing is connected yet.\n", "n"); }
function renderAll() { renderBar(); renderStage(); renderShelf(); renderPortal(); }
bootTenant(); ensureTk(); save();
welcome(); coach(""); equiv(""); loadRoom(); renderAll();
