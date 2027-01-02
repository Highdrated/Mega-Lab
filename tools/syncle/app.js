const KEY = "syncle.v1";
const KEYS = [["Tab", "Complete: unique match, or the longest common part"], ["Tab Tab", "No progress? The second Tab lists every possibility"], ["Ctrl+Space", "Menu of completions, pick with arrows, Enter accepts"], ["Alt+=", "List possible completions without changing the line"], ["Right arrow / Ctrl+F / End", "At the end of the line: accept the grey suggestion from history"], ["Alt+F", "At the end of the line: accept the next word of the suggestion"], ["Up / Down, Ctrl+P / Ctrl+N", "Previous / next command in history"], ["Ctrl+R / Ctrl+S", "Search history backwards / forwards, Enter runs it"], ["Ctrl+A / Ctrl+E", "Start / end of the line"], ["Ctrl+B / Ctrl+F, Alt+B / Alt+F", "Back / forward a character, a word"], ["Ctrl+U / Ctrl+K", "Cut everything before / after the cursor"], ["Ctrl+W / Alt+D", "Cut the word before / after the cursor"], ["Ctrl+Y", "Paste what you cut"], ["Alt+.", "Insert the last argument of the previous command"], ["Ctrl+T", "Swap two characters"], ["Ctrl+_", "Undo"], ["Ctrl+C", "Cancel the line"], ["Ctrl+L", "Clear the screen"], ["Ctrl+D", "Delete character (on an empty line: exit pwsh)"]];
const DAYMS = 864e5;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PHASES = [["brief", "BRIEF"], ["watch", "WATCH"], ["trace", "TRACE"], ["recall", "RECALL"], ["practice", "PRACTICE"], ["real", "FOR REAL"]];
const PASS_TXT = { brief: "What it is, why you need it, the traps", watch: "It runs on its own, step by step", trace: "Same idea, a few gaps to fill", recall: "Blank console, new ticket", practice: "Five or six more tickets, all different", real: "Read-only, on your own tenant" };
const EARN = { watch: 5, trace: 15, recall: 30, real: 20 };

let S = { v: 1, credits: 0, done: {}, journal: [], review: {}, gate: {}, drills: {}, seqSel: 0, selMem: null };
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

const R = { view: "corridor", mem: null, phase: "brief", ctx: null, setup: "none", hist: [], hpos: -1, hint: 0, watchStep: 0, busy: false, gate: false, gatePick: 0, lastRes: null, flagged: {} };

function doneOf(id) { return S.done[id] || (S.done[id] = {}); }
function synced(id) { return !!(S.done[id] && S.done[id].recall); }
function memsOf(seq) { return MEMORIES.filter((m) => m.seq === seq); }
function seqProgress(seq) { const ms = memsOf(seq); return [ms.filter((m) => synced(m.id)).length, ms.length]; }
function breaksEligible() { S.breaksDone = S.breaksDone || {}; return BREAKS.filter((b) => !S.breaksDone[b.id] && gateNeed(b).every((m) => synced(m.id))); }
function maybeBreak() {
  S.sinceBreak = (S.sinceBreak || 0) + 1;
  if (S.breakPending || S.sinceBreak < 3) return;
  const el = breaksEligible(); if (!el.length || Math.random() > 0.5) return;
  S.breakPending = el[Math.floor(Math.random() * el.length)].id; S.sinceBreak = 0;
}
function pendingBreak() { return S.breakPending ? BREAKS.find((b) => b.id === S.breakPending) || null : null; }
function renderBreakAlert() {
  const b = pendingBreak(), el = $("breakAlert");
  if (!b) { el.classList.add("hide"); return; }
  el.classList.remove("hide");
  el.innerHTML = '<small>' + esc(b.kind) + '</small><b>' + esc(b.name) + '</b><p>' + esc(b.story) + '</p><div class="row"><button class="go" type="button" id="takeBreak">TAKE IT</button><span class="mutetxt">It waits until you do.</span></div>';
  $("takeBreak").onclick = () => openGate(b);
}
const GTEXT = {
  takeover: { crumb: "Takeover · ", done: "Takeover complete", flow: [["Ticket", "what the user says"], ["Look", "Get- first"], ["Change", "only what was asked"], ["Verify", "read it back"]], flowT: "HALVARD & CO · HOW A TAKEOVER TICKET FLOWS", rules: "<h6>TAKEOVER RULES</h6>Look before you change. Read-only first, write scopes only for the tickets that need them. Changes to people who are not in a ticket count as collateral damage.", junie: "Five tickets, one tenant. Read each one twice: the ticket is what the user says, not always what the fix is." },
  incident: { crumb: "Incident · ", done: "Incident closed", flow: [["Signal", "what the user says"], ["Look", "sign-ins first"], ["Contain", "block, revoke, reset"], ["Clean + prove", "rules, recipients, evidence"]], flowT: "LIVE INCIDENT · THE ORDER THAT MATTERS", rules: "<h6>INCIDENT RULES</h6>Look first, then contain in the right order: block, revoke, reset. Touch only Theodwyn. Exchange tickets need Connect-ExchangeOnline. Evidence goes to your Desktop, Belgian Excel style.", junie: "Breathe. Look first, then contain: block, revoke, reset. Then clean, then prove. Same order as Rowenna." },
  break: { crumb: "Break · ", done: "Fixed", flow: [["Report", "what they say"], ["Diagnose", "Get- first"], ["Fix", "one change"], ["Verify", "read it back"]], flowT: "SOMETHING BROKE · DIAGNOSE BEFORE YOU FIX", rules: "<h6>BREAK RULES</h6>Something in the tenant changed and nobody told you. Find what, with a Get- command, before you change anything. Fix only that. Nothing is connected yet.", junie: "Don't guess. Look at the thing they complain about first: the answer is usually right there in one property." }
};
function gtext() { const g = curGate(); return g.text || GTEXT[g.type || "takeover"]; }
function gateFor(seq) { return GATES.find((g) => g.seq === seq) || null; }
function curGate() { return R.gateObj || GATE; }
function gst() { return R.gateReplay || S.gate; }
function gateNeed(g) { return MEMORIES.filter(g.need); }
function gateOpen(g) { return gateNeed(g || GATE).every((m) => synced(m.id)); }
const GATE_ART = { halvard: [42, "arch"], incident: [4, "pulse"], automate: [160, "script", "lines"], polder: [28, "sun", "horizon"], spring: [128, "nodes", "lattice"] };
function heroImg(g) { if (!g) return ""; if (g.type === "break") return ANIMUS.url("gate-break", { hue: 6, mood: "desync", glyph: "crack", gsize: .37, vy: .5, shards: 5 }, 1200, 340); const d = GATE_ART[g.id] || GATE_ART.halvard; return ANIMUS.url("gate-" + d[0] + d[1], { hue: d[0], glyph: d[1], scene: d[2], gsize: .37, vy: .5, speed: 0, shards: d[2] ? 3 : 5 }, 1200, 340); }
const FLY_MS = 650;
function flyOff() {
  const F = R.fly; if (!F || F.still) return 0;
  const k = .39 / 1000, now = performance.now();
  if (!F.goAt) return (now - F.s0) * k;
  const p = Math.min(1, (now - F.goAt) / FLY_MS);
  return (F.goAt - F.s0) * k + k * FLY_MS * (p - p * p / 2);
}
function gateHero(g) { return ' style="background-image:url(' + heroImg(g) + ')"'; }
function setSeqBg(seq) { R.hue = lookHue(seq); document.documentElement.style.setProperty("--art-band", "url(" + ANIMUS.url("band" + R.hue, { hue: R.hue, vx: .82, vy: .5, shards: 4 }, 1600, 300) + ")"); }
const JUNIE = '<svg class="jsvg" viewBox="0 0 200 200" aria-hidden="true"><ellipse class="jsh" cx="100" cy="188" rx="34" ry="4.5" fill="rgba(31,95,196,.12)"/><g class="jw"><g class="st s-success jsp"><path d="M40 70l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#1f5fc4" opacity=".55"/><path d="M162 58l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#1f5fc4" opacity=".45"/><path d="M168 132l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#ef9f8e" opacity=".7"/><path d="M30 138l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ef9f8e" opacity=".6"/></g><g class="st s-desync jsd"><path d="M36 74l9-4-3 10z" fill="#c2412f" opacity=".7"/><path d="M164 70l8 6-10 2z" fill="#c2412f" opacity=".6"/><path d="M170 140l-6 8-2-9z" fill="#c2412f" opacity=".55"/><path d="M28 132l9 2-6 6z" fill="#c2412f" opacity=".5"/></g><path d="M124 150c22 6 40-2 48-22-12 10-30 14-46 10z" fill="#f9fbfe" stroke="#cfd9e8" stroke-width="1.5"/><ellipse cx="100" cy="144" rx="31" ry="32" fill="#f9fbfe" stroke="#cfd9e8" stroke-width="1.5"/><ellipse cx="100" cy="150" rx="18" ry="20" fill="#f7f1ec"/><ellipse cx="84" cy="174" rx="9" ry="6" fill="#f9fbfe" stroke="#cfd9e8" stroke-width="1.5"/><ellipse cx="116" cy="174" rx="9" ry="6" fill="#f9fbfe" stroke="#cfd9e8" stroke-width="1.5"/><ellipse cx="70" cy="142" rx="7" ry="12" transform="rotate(25 70 142)" fill="#f9fbfe" stroke="#cfd9e8" stroke-width="1.5"/><ellipse class="st s-idle s-success s-desync" cx="130" cy="142" rx="7" ry="12" transform="rotate(-25 130 142)" fill="#f9fbfe" stroke="#cfd9e8" stroke-width="1.5"/><g class="st s-hint"><path d="M124 140c10-6 20-14 28-24" stroke="#cfd9e8" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M124 140c10-6 20-14 28-24" stroke="#fbfcfe" stroke-width="12" stroke-linecap="round" fill="none"/><g class="jcr"><path d="M166 88l7 11-7 13-7-13z" fill="rgba(31,95,196,.18)" stroke="#1f5fc4" stroke-width="1.5"/><path d="M159 99h14" stroke="#1f5fc4" stroke-width="1" opacity=".6"/></g></g><g class="jgill jgl-l"><path d="M62 80Q46 68 30 58M58 92Q40 91 21 90M62 103Q46 113 31 123" stroke="#ef9f8e" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M50 71l-1-8M41 65l-2-7M50 71l-8 2M41 65l-8 1M46 91l-1-7M34 91l-1-7M46 91l-1 7M34 90l-1 7M50 109l-7-3M40 115l-7-2M50 109l2 7M40 115l1 7" stroke="#f4b4a6" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M62 80Q46 68 30 58M58 92Q40 91 21 90M62 103Q46 113 31 123" stroke="#fbd9d0" stroke-width="2" stroke-linecap="round" fill="none"/></g><g class="jgill jgl-r"><g transform="matrix(-1 0 0 1 200 0)"><path d="M62 80Q46 68 30 58M58 92Q40 91 21 90M62 103Q46 113 31 123" stroke="#ef9f8e" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M50 71l-1-8M41 65l-2-7M50 71l-8 2M41 65l-8 1M46 91l-1-7M34 91l-1-7M46 91l-1 7M34 90l-1 7M50 109l-7-3M40 115l-7-2M50 109l2 7M40 115l1 7" stroke="#f4b4a6" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M62 80Q46 68 30 58M58 92Q40 91 21 90M62 103Q46 113 31 123" stroke="#fbd9d0" stroke-width="2" stroke-linecap="round" fill="none"/></g></g><ellipse cx="100" cy="92" rx="47" ry="39" fill="#f9fbfe" stroke="#cfd9e8" stroke-width="1.5"/><path d="M88 62l8-4 8 4v9l-8 4-8-4zM104 66l8-4 8 4v9l-8 4-8-4z" fill="none" stroke="rgba(31,95,196,.12)" stroke-width="1"/><ellipse cx="73" cy="104" rx="7" ry="4" fill="#f6b9ad" opacity=".55"/><ellipse cx="127" cy="104" rx="7" ry="4" fill="#f6b9ad" opacity=".55"/><g class="st s-idle s-hint s-desync jeyes"><circle cx="82" cy="92" r="6" fill="#1d232b"/><circle cx="118" cy="92" r="6" fill="#1d232b"/><circle cx="84.5" cy="89.5" r="2" fill="#fff"/><circle cx="120.5" cy="89.5" r="2" fill="#fff"/></g><g class="st s-success"><path d="M75 94q7-9 14 0M111 94q7-9 14 0" stroke="#1d232b" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M90 103q10 13 20 0z" fill="#e98c7c" stroke="#1d232b" stroke-width="2" stroke-linejoin="round"/></g><path class="st s-idle s-hint" d="M93 104q7 6 14 0" stroke="#1d232b" stroke-width="2.2" stroke-linecap="round" fill="none"/><g class="st s-desync"><path d="M75 85l12-5M125 85l-12-5" stroke="#1d232b" stroke-width="2.2" stroke-linecap="round"/><path d="M93 107q3.5-4 7 0t7 0" stroke="#1d232b" stroke-width="2.2" stroke-linecap="round" fill="none"/></g></g></svg>';
function drillKey(m, i) { return m.id + ":" + i; }
function drillsDone(m) { return (DRILLS[m.id] || []).filter((_, i) => S.drills[drillKey(m, i)]).length; }
function syncPct() { const nd = Object.values(DRILLS).reduce((a, x) => a + x.length, 0); const allT = GATES.flatMap((g) => g.tickets); const total = MEMORIES.length * 3 + allT.length + nd; const n = MEMORIES.filter((m) => synced(m.id)).length * 3 + allT.filter((t) => S.gate[t.id]).length + Object.keys(S.drills).length; return Math.min(100, Math.round(n / total * 100)); }
function dueReview(id) { const r = S.review[id]; return r && r.due <= Date.now(); }

function toastPlace(t) {
  t.style.bottom = "";
  const h = t.offsetHeight, w = t.offsetWidth, x0 = (innerWidth - w) / 2, x1 = x0 + w;
  const rs = [...document.querySelectorAll("button,input,textarea,summary")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0 && r.right > x0 && r.left < x1 && r.bottom > 0 && r.top < innerHeight);
  for (let b = 22; b + h < innerHeight * 0.75; b += 6) { const top = innerHeight - b - h; if (!rs.some((r) => r.bottom > top - 8 && r.top < top + h + 8)) { t.style.bottom = b + "px"; return; } }
}
function toast(m) { const t = $("toast"); t.textContent = m; toastPlace(t); t.classList.add("show"); clearTimeout(toast.p); clearInterval(toast.i); toast.p = setTimeout(() => toastPlace(t), 90); toast.i = setInterval(() => toastPlace(t), 200); clearTimeout(toast.t); toast.t = setTimeout(() => { t.classList.remove("show"); clearInterval(toast.i); }, 2600); }
function earn(n, why) { if (n <= 0) return; S.credits += n; save(); hdr(); toast("+" + n + " fragments · " + why); }
function hdr() {
  const p = syncPct();
  $("syncbar").style.width = p + "%"; $("syncnum").textContent = p + "%"; $("credits").textContent = S.credits; runHdr();
}
function journal(id, kind, detail) {
  S.journal.unshift({ id, kind, detail: String(detail).slice(0, 220), at: Date.now() });
  S.journal = S.journal.slice(0, 120);
  S.review[id] = { due: Date.now() + DAYMS, step: 1 };
  save();
}
function reviewPassed(id) { const r = S.review[id]; if (!r) return; if (r.step >= 3) delete S.review[id]; else S.review[id] = { due: Date.now() + (r.step === 1 ? 3 : 7) * DAYMS, step: r.step + 1 }; save(); }

const POS = [[30, 84, 1], [42, 72, .9], [54, 64, .82], [66, 56, .74], [77, 47, .66], [68, 37, .58], [55, 28, .62]];

function renderCorridor() {
  closeOverlay();
  R.view = "corridor";
  $("corridor").classList.remove("hide"); $("memory").classList.add("hide"); $("desktop").classList.add("hide"); $("drill").classList.add("hide");
  renderBreakAlert();
  $("crumb").textContent = "Memory corridor · PowerShell";
  const seq = S.seqSel;
  const sq = SEQUENCES[seq];
  setSeqBg(seq);
  $("stEyebrow").textContent = "SEQUENCE " + seq + " · " + (seq <= 4 ? "DAILY" : seq <= 6 ? "BULK" : seq === 7 ? "INVESTIGATE" : seq === 8 ? "RESPOND" : seq === 9 ? "AUTOMATE" : seq === 10 ? "REAL WORLD" : seq === 11 ? "WORKLOADS" : "EXAM AB-650");
  $("stName").textContent = sq.name; $("stBlurb").textContent = sq.blurb;
  let h = "<h4>THE CURVE</h4>";
  const tiers = { 0: "DAILY · ONE USER AT A TIME", 5: "BULK · MANY USERS, SAFELY", 7: "INVESTIGATE", 8: "RESPOND", 9: "AUTOMATE", 10: "REAL WORLD", 11: "WORKLOADS · BEYOND USERS AND MAIL", 12: "EXAM AB-650 · WITH VIGIL" };
  SEQUENCES.forEach((q) => {
    if (tiers[q.id]) h += '<div class="tier">' + tiers[q.id] + "</div>";
    const pr = q.open ? seqProgress(q.id) : null;
    h += '<button class="seqb' + (q.id === seq ? " on" : "") + '" type="button" data-seq="' + q.id + '"' + (q.open ? "" : " disabled") + '><span class="k">' + q.id + "</span>" + esc(q.name) + '<span class="s">' + (pr ? pr[0] + "/" + pr[1] : "soon") + "</span></button>";
  });
  $("seqs").innerHTML = h;
  $("seqs").querySelectorAll("[data-seq]").forEach((b) => b.onclick = () => { S.seqSel = +b.dataset.seq; S.selMem = null; save(); renderCorridor(); });
  const onb = $("seqs").querySelector(".seqb.on"); if (onb && window.innerWidth <= 820) $("seqs").scrollLeft = onb.offsetLeft - 8;

  const ms = memsOf(seq);
  const items = ms.map((m) => ({ kind: "mem", m }));
  const sg = gateFor(seq);
  items.push(sg ? { kind: "gate", g: sg } : { kind: "next", to: seq + 1 });
  const pts = items.map((_, i) => POS[i]);
  let firstOpen = ms.findIndex((m) => !synced(m.id));
  if (firstOpen < 0) firstOpen = ms.length;
  if (S.selMem === null || S.selMem === undefined || !items[S.selMem]) S.selMem = Math.min(firstOpen, items.length - 1);
  $("pdone").setAttribute("points", pts.slice(0, firstOpen + 1).map((p) => p[0] + "," + p[1]).join(" "));
  $("pahead").setAttribute("points", pts.slice(firstOpen).map((p) => p[0] + "," + p[1]).join(" "));
  const last = pts[pts.length - 1];
  const gb = $("gatebg"); gb.classList.toggle("hide", !sg); gb.style.backgroundImage = sg ? "url(" + heroImg(sg) + ")" : ""; gb.style.left = last[0] + "%"; gb.style.top = last[1] + "%";
  let nh = "";
  items.forEach((it, i) => {
    const [x, y, s] = pts[i];
    let st, name, tag, due = false;
    if (it.kind === "mem") { st = synced(it.m.id) ? "done" : i === firstOpen ? "current" : "ahead"; name = it.m.name; tag = it.m.tag; due = dueReview(it.m.id); }
    else if (it.kind === "next") { const nq = SEQUENCES[it.to]; st = nq && nq.open && seqProgress(seq)[0] === ms.length ? "gate" : "ahead"; name = nq ? nq.name : "More soon"; tag = nq && nq.open ? "NEXT SEQUENCE" : "COMING SOON"; }
    else { const g = it.g; const open = gateOpen(g); const done = g.tickets.every((t) => S.gate[t.id]); st = done ? "done" : open ? "gate" : "ahead"; name = g.name; const kw = { takeover: "TAKEOVER", incident: "LIVE INCIDENT", capstone: "CAPSTONE" }[g.type] || "TAKEOVER"; tag = open ? kw : kw + " · LOCKED"; }
    nh += crystal(i, x, y, s, st, name, tag, i === S.selMem, due);
  });
  $("nodes").innerHTML = nh;
  $("nodes").querySelectorAll(".node").forEach((b) => b.onclick = () => { S.selMem = +b.dataset.i; save(); renderCorridor(); });
  $("nodes").querySelectorAll(".node").forEach((b) => b.ondblclick = () => enterSelected());
  renderDetail(items[S.selMem], ms);
  hdr();
}

function crystal(i, x, y, s, st, name, tag, sel, due) {
  const big = st === "gate";
  const w = Math.round(46 * s * (big ? 1.25 : 1)), h = Math.round(w * 1.6);
  const col = { done: "#1f5fc4", current: "#1f5fc4", ahead: "#7d8a9c", gate: "#4f74b3" }[st];
  const f = { done: [.5, .28, .4, .62, .36, .5], current: [.78, .45, .62, .9, .55, .7], ahead: [.2, .08, .14, .28, .12, .2], gate: [.85, .55, .7, .95, .65, .8] }[st];
  const glow = st === "current" ? "drop-shadow(0 0 12px rgba(31,95,196,.55))" : st === "gate" ? "drop-shadow(0 0 16px rgba(255,255,255,.95)) drop-shadow(0 0 4px rgba(17,22,29,.25))" : st === "done" ? "drop-shadow(0 0 6px rgba(31,95,196,.32))" : "drop-shadow(0 2px 4px rgba(17,22,29,.08))";
  const lit = st !== "ahead";
  const label = st === "done" ? "synced" : st === "current" ? "next memory" : st === "gate" ? "open" : "ahead";
  const id = "cr" + i;
  const fac = [["20,0 1,24 13,28", f[0]], ["20,0 13,28 27,28", f[1]], ["20,0 27,28 39,24", f[2]], ["1,24 13,28 20,64", f[3]], ["13,28 27,28 20,64", f[4]], ["27,28 39,24 20,64", f[5]]];
  return '<button class="node' + (sel ? " sel" : "") + " st-" + st + '" type="button" data-i="' + i + '" style="left:' + x + "%;top:" + y + '%" aria-label="' + esc(name + ", " + label) + '">' +
    '<div class="mem" style="width:' + Math.round(w * 2.2) + "px;height:" + Math.round(h * 1.28) + "px;color:" + col + '">' +
    (due ? '<span class="due">REVIEW</span>' : "") +
    '<svg class="plinth" viewBox="0 0 100 34" aria-hidden="true" style="width:' + Math.round(w * 1.9) + "px;height:" + Math.round(w * .65) + 'px">' +
    (lit ? '<ellipse cx="50" cy="15" rx="44" ry="13" fill="currentColor" opacity=".12"/>' : "") +
    '<polygon points="8,15 50,24 50,30 8,21" fill="#dfe5ee"/><polygon points="92,15 50,24 50,30 92,21" fill="#cdd5e1"/><polygon points="50,6 92,15 50,24 8,15" fill="#f8fafc" stroke="currentColor" stroke-opacity="' + (lit ? .55 : .25) + '" stroke-width=".8"/>' +
    '<polygon points="50,10 74,15 50,20 26,15" fill="currentColor" opacity="' + (lit ? .18 : .06) + '"/>' +
    (st === "current" || st === "gate" ? '<ellipse class="orb" cx="50" cy="15" rx="47" ry="12" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="8 7" opacity=".6" style="animation-duration:' + (16 + i * 3) + 's"/>' : "") + "</svg>" +
    (lit ? '<div class="beam" style="width:' + Math.round(w * .5) + "px;height:" + Math.round(h * .95) + 'px"></div>' : "") +
    (st === "current" ? '<div class="halo"></div><div class="spark" style="left:20%;top:40%"></div><div class="spark" style="left:78%;top:30%;animation-delay:1.7s"></div><div class="spark" style="left:55%;top:70%;animation-delay:3.3s"></div>' : "") +
    '<div class="bob" style="animation-delay:-' + (i * .9).toFixed(1) + 's"><svg class="turn" viewBox="0 0 40 64" aria-hidden="true" style="width:' + w + "px;height:" + h + "px;filter:" + glow + ";animation-duration:" + (9 + (i % 4) * 2) + "s;animation-delay:-" + (i * 1.7).toFixed(1) + 's">' +
    '<defs><clipPath id="' + id + '"><polygon points="20,0 1,24 20,64 39,24"/></clipPath><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
    '<polygon points="20,0 1,24 20,64 39,24" fill="#ffffff" fill-opacity="' + (lit ? .55 : .7) + '"/>' +
    fac.map(([p, o]) => '<polygon points="' + p + '" fill="currentColor" fill-opacity="' + o + '"/>').join("") +
    '<path d="M1 24L13 28L27 28L39 24M13 28L20 0L27 28M13 28L20 64L27 28" fill="none" stroke="#ffffff" stroke-width=".7" stroke-opacity=".85"/>' +
    '<polygon points="20,0 1,24 20,64 39,24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>' +
    '<polygon points="20,3 8,22 14,25" fill="#ffffff" fill-opacity=".55"/>' +
    (lit ? '<ellipse class="core" cx="20" cy="30" rx="5" ry="7" fill="#ffffff"/>' : "") +
    '<g clip-path="url(#' + id + ')"><rect class="sheen" x="-30" y="-10" width="14" height="90" fill="url(#' + id + 'g)" transform="rotate(18 20 32)" style="animation-delay:-' + (i * 1.3).toFixed(1) + 's"/></g>' +
    "</svg></div></div>" +
    '<div class="nlabel" style="font-size:' + Math.max(11, Math.round(14 * s)) + 'px"><b>' + esc(name) + "</b><small>" + esc(tag) + "</small></div></button>";
}

function renderDetail(it, ms) {
  const d = $("detail");
  if (it.kind === "next") {
    const cur = SEQUENCES[S.seqSel], nq = SEQUENCES[it.to];
    const [n, t] = seqProgress(S.seqSel);
    if (!nq || !nq.open) { d.innerHTML = '<div class="l"><span class="eyebrow">COMING SOON</span><h3>' + esc(nq ? nq.name : "More") + "</h3><p>" + esc(nq ? nq.blurb : "") + '</p></div><div class="r">' + mixPanel() + "</div>"; bindMix(); return; }
    d.innerHTML = '<div class="l"><span class="eyebrow">NEXT SEQUENCE</span><h3>' + esc(nq.name) + "</h3><p>" + esc(nq.blurb) + '</p><p class="mutetxt">' + (n === t ? esc(cur.name) + " is fully synced. Step through." : n + " of " + t + " " + esc(cur.name) + " memories synced. You can look ahead, but the next corridor assumes these.") + '</p></div><div class="r"><div class="row"><button class="go" type="button" id="goNext">ENTER ' + esc(nq.name.toUpperCase()) + "</button></div>" + mixPanel() + "</div>";
    $("goNext").onclick = () => { S.seqSel = it.to; S.selMem = null; save(); renderCorridor(); };
    bindMix();
    return;
  }
  if (it.kind === "gate") {
    const g = it.g, need = gateNeed(g), open = gateOpen(g);
    const done = g.tickets.filter((t) => S.gate[t.id]).length;
    d.innerHTML = '<div class="l"><span class="eyebrow">' + esc(g.kind) + '</span><h3>' + esc(g.name) + "</h3><p>" + esc(g.story) + '</p><p class="mutetxt">' + done + " of " + g.tickets.length + " tickets closed</p></div>" +
      '<div class="r"><div class="gatehero"' + gateHero(g) + ' role="img" aria-label="' + esc(g.name) + '"></div><div class="row"><button class="go" type="button" id="goGate"' + (open ? "" : " disabled") + ">" + (open ? ({ takeover: "ENTER THE TENANT", incident: "TAKE THE CALL", capstone: "BUILD THE TOOL" }[g.type] || "ENTER") : "SYNC ALL " + need.length + " MEMORIES TO OPEN") + "</button>" + (open ? "" : '<span class="mutetxt">' + need.filter((m) => synced(m.id)).length + " / " + need.length + " synced</span>") + "</div></div>";
    if (open) $("goGate").onclick = () => openGate(g);
    return;
  }
  const m = it.m, dn = S.done[m.id] || {};
  d.innerHTML = '<div class="l"><span class="eyebrow">' + esc(m.tag) + " · " + (synced(m.id) ? "SYNCED" : "NOT SYNCED") + (dueReview(m.id) ? " · REVIEW DUE" : "") + "</span><h3>" + esc(m.name) + "</h3><p>" + esc(m.summary) + '</p><div class="codebox">' + esc(m.cheat[0][0]) + "</div></div>" +
    '<div class="r"><span class="mutetxt" style="letter-spacing:.24em;font-size:11px">SIX PASSES · ' + drillsDone(m) + " OF " + (DRILLS[m.id] || []).length + ' TICKETS DONE</span><div class="passes">' +
    PHASES.map(([k, l], i) => '<div class="pass' + (dn[k] ? " done" : "") + '" title="' + esc(PASS_TXT[k]) + '"><b>' + (i + 1) + " · " + l + "</b></div>").join("") +
    '</div><div class="row"><button class="go" type="button" id="goMem">' + (synced(m.id) ? (dueReview(m.id) ? "REVIEW THIS MEMORY" : "REPLAY MEMORY") : "ENTER MEMORY") + '</button>' + (synced(m.id) ? '<button class="go ghost" type="button" id="goPrac">PRACTICE ONLY</button>' : '<span class="mutetxt">Double-click a crystal to enter it</span>') + "</div>" + mixPanel() + "</div>";
  $("goMem").onclick = () => enterSelected();
  if (synced(m.id)) $("goPrac").onclick = () => { openMemory(m); setPhase("practice"); };
  bindMix();
}

function mixPool() { const out = []; MEMORIES.filter((m) => synced(m.id)).forEach((m) => (DRILLS[m.id] || []).forEach((d, i) => out.push({ m, d, i }))); return out; }
function mixPanel() { return runCard() + vigilPanel(); }
function vigilPanel() { const v = typeof vigilOops === "function" ? vigilOops() : []; if (!v.length) return ""; return '<div class="minicard" id="vigilCard" style="display:flex;flex-wrap:wrap;align-items:center;gap:14px;justify-content:space-between;border-left:3px solid var(--blue)"><div><h6>FROM VIGIL · EXAM AB-650</h6>' + v.length + " PowerShell " + (v.length === 1 ? "mistake" : "mistakes") + " from the salary ledger case, to redo here on Halvard's SharePoint. Same commands, new tenant.</div><button class=\"go blue\" type=\"button\" id=\"goVigil\">REDO THEM</button></div>"; }
function bindMix() { const b = $("goMix"); if (b && !b.disabled) b.onclick = () => startMix(); const rb = $("goRun"); if (rb) rb.onclick = () => { if (R.run) runGo(R.run.steps[R.run.i]); else runStart(); }; const v = $("goVigil"); if (v) v.onclick = () => startVigil(); }
function startVigil() { const pick = vigilOops(); if (!pick.length) return; R.mix = pick; R.mixLabel = "Vigil oopsies"; R.pidx = 0; R.mixScore = 0; openMemory(pick[0].m, true); setPhase("practice"); }
const TICKET_FROM = [["Garrion Penhale", "Sales"], ["Ysolde Marrow", "Finance"], ["Maelis Grey", "Operations"], ["Isolde Fenn", "Legal"], ["Orrin Hallowmere", "Operations"], ["Hesper Reedmire", "Finance"], ["Caius Merrowind", "Operations"], ["Juniper Oakes", "Marketing"], ["Brannoc Vale", "Sales"]];
function ticketBase() { return 5100 + ((Math.floor(Date.now() / 864e5) * 7) % 700); }
function runTickets(pick) {
  const base = ticketBase(), day = Math.floor(Date.now() / 864e5);
  return pick.map((p, i) => { const f = TICKET_FROM[(day + i * 4 + p.m.name.length) % TICKET_FROM.length]; return Object.assign({}, p, { no: base + i, from: f[0], dept: f[1], at: String(8 + i).padStart(2, "0") + ":" + String((17 * (day + i)) % 60).padStart(2, "0") }); });
}
function startMix(cnt) {
  const pool = mixPool(); if (!pool.length) return;
  let pick = []; const used = new Set();
  const undone = pool.filter((p) => !S.drills[drillKey(p.m, p.i)]);
  const src = undone.length >= (cnt || 10) ? undone : pool;
  while (pick.length < Math.min(cnt || 10, src.length)) { const k = Math.floor(Math.random() * src.length); if (!used.has(k)) { used.add(k); pick.push(src[k]); } }
  const job = !!R.run && runIs("job");
  if (job) pick = runTickets(pick);
  R.mix = pick; R.mixLabel = job ? "Ticket queue" : null; R.pidx = 0; R.mixScore = 0;
  openMemory(pick[0].m, true); setPhase("practice");
  if (job) setTimeout(() => crewSay("Elowen", pick.length === 1 ? "One ticket in the queue, number " + pick[0].no + ". It is yours." : pick.length + " tickets in the queue, " + pick[0].no + " to " + pick[pick.length - 1].no + ". Take them in order."), 900);
}
function enterSelected() {
  const ms = memsOf(S.seqSel);
  if (S.selMem < ms.length) openMemory(ms[S.selMem]);
  else if (gateFor(S.seqSel)) { if (gateOpen(gateFor(S.seqSel))) openGate(gateFor(S.seqSel)); }
  else if (SEQUENCES[S.seqSel + 1] && SEQUENCES[S.seqSel + 1].open) { S.seqSel = S.seqSel + 1; S.selMem = null; save(); renderCorridor(); }
}

function resetConsole(setup, pre) {
  R.setup = setup; R.pre = pre || null; R.sessHist = [];
  R.ctx = GRADER.makeCtx(setup, pre);
  $("tout").innerHTML = "";
  tline(setup === "none" ? "Fresh pwsh window. Nothing is connected yet." : "Lab session. " + GRADER.describe(setup), "n");
  tstate();
}
function promptStr() { return "PS " + (R.ctx && R.ctx.cwd ? R.ctx.cwd : "/Users/veyra") + ">"; }
function setPrompt() { const t = $("tprompt"); if (t) t.textContent = promptStr(); }
function tstate() {
  setPrompt(); const c = R.ctx; const sc = c.mg ? c.mg.scopes.filter((s) => /\./.test(s) && s !== "User.Read").reverse() : []; $("tstate").title = sc.join(", "); $("tled").classList.toggle("on", !!(c.mg || c.exo || c.teams || c.spo)); $("tstate").textContent = (c.mg ? "GRAPH · " + sc.join(", ") : "NOT CONNECTED") + (c.exo ? " · EXCHANGE" : "") + (c.teams ? " · TEAMS" : "") + (c.spo ? " · SHAREPOINT" : ""); }
function hl(s) {
  let out = "", cmdNext = true, m;
  const re = /(\s+)|('(?:[^']|'')*'?|"(?:[^"`]|`.)*"?)|(\$(?:\{[^}]*\}?|[\w:?]+))|(-(?:eq|ne|gt|ge|lt|le|like|notlike|match|notmatch|contains|notcontains|in|notin|and|or|not|is|isnot|replace|split|join)\b)|(-[A-Za-z][\w]*:?)|(\d+(?:\.\d+)?(?:[kmgt]b)?\b)|(#.*$)|([|;({})\[\],=@+*/%<>!.])|([^\s|;({})\[\],='"$#]+)/gi;
  while ((m = re.exec(s)) !== null) {
    const t = m[0];
    if (m[1]) { out += t; continue; }
    let c = "";
    if (m[2]) c = "hs"; else if (m[3]) c = "hv"; else if (m[4]) c = "ho"; else if (m[5]) c = "hp"; else if (m[6]) c = "hn"; else if (m[7]) c = "hm";
    else if (m[8]) c = "ho";
    else if (m[9]) c = cmdNext ? "hc2" : "";
    out += c ? '<b class="' + c + '">' + esc(t) + "</b>" : esc(t);
    if (m[8]) cmdNext = /[|;({]/.test(t) || (t === "=" ) ; else if (!m[1]) cmdNext = false;
  }
  return out;
}
function scrollCon() { const s = $("tscroll"); if (s) s.scrollTop = s.scrollHeight; }
function tline(t, cls) { const o = $("tout"); const d = document.createElement("div"); if (cls) d.className = cls; d.textContent = t; o.appendChild(d); scrollCon(); }
function tcols() { const o = $("tout"), cs = getComputedStyle(o), w = o.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - 2; if (!tcols.cw) { const s = document.createElement("div"); s.style.cssText = "position:absolute;visibility:hidden;white-space:pre;width:auto"; s.textContent = "x".repeat(100); o.appendChild(s); tcols.cw = s.getBoundingClientRect().width / 100 || 8.1; s.remove(); } return Math.max(40, Math.floor(w / tcols.cw)); }

function exec(src, opts) {
  opts = opts || {};
  const o = $("tout");
  const echo = document.createElement("div");
  echo.className = "echo";
  echo.innerHTML = '<span class="p">' + esc(promptStr()) + ' </span><span class="c">' + hl(src) + "</span>";
  o.appendChild(echo);
  const res = PS.run(src, R.ctx);
  for (const h of res.host) { if (h.clear) { o.innerHTML = ""; continue; } if (h.err) tline(h.err, "e"); else if (h.warn) tline(h.warn, "w"); else if (h.text !== undefined) tline(h.text, h.color ? "hc" : "h"); }
  const txt = PS.formatOut(res.out, tcols());
  if (txt && txt.trim()) tline(txt.replace(/^\n+/, "").replace(/\s+$/, "") + "\n", "");
  if (res.error) tline(res.error.text ? res.error.text() : String(res.error.message), "e");
  scrollCon();
  R.lastRes = res;
  if (R.ctx.ui && !R.ctx.ui.done) { const u = R.ctx.ui; u.done = true; openDesktop(); openCode(u.open); }
  tstate();
  lastRun(res, src);
  return res;
}
function lastRun(res, src) {
  const el = $("lastrun"); if (!el) return;
  el.textContent = res.error ? "last run: error" : "last run: " + res.out.length + (res.out.length === 1 ? " object" : " objects");
}

function errHelp(text) { for (const [re, msg] of ERR_HELP) if (re.test(text)) return msg; return null; }

function openMemory(m, keepMix) {
  closeOverlay(); watchStop();
  if (!keepMix) R.mix = null;
  R.view = "memory"; R.gate = false; R.mem = m; R.hint = 0; R.watchStep = 0; R.pidx = keepMix ? R.pidx : firstOpenDrill(m);
  $("corridor").classList.add("hide"); $("memory").classList.remove("hide"); $("desktop").classList.add("hide"); $("drill").classList.add("hide"); if (typeof drStopRush === "function") drStopRush();
  $("crumb").textContent = SEQUENCES[m.seq].name + " · " + m.name;
  const dn = doneOf(m.id);
  R.phase = !dn.brief ? "brief" : !dn.watch ? "watch" : !dn.trace ? "trace" : !dn.recall ? "recall" : dueReview(m.id) ? "recall" : "brief";
  flowband(m.brief.flow, "HOW " + m.name.toUpperCase() + " WORKS");
  setPhase(R.phase);
  $("cmd").focus();
  R.announced = R.announced || {};
  if (!R.announced[m.id] && !synced(m.id)) { R.announced[m.id] = true; const no = 4810 + MEMORIES.indexOf(m); setTimeout(() => crewSay("Elowen", "Ticket " + no + " is yours: " + m.title.toLowerCase() + ". Start with the Get- half, shout if it bites."), 1400); }
}

function firstOpenDrill(m) { const ds = DRILLS[m.id] || []; const i = ds.findIndex((_, k) => !S.drills[drillKey(m, k)]); return i < 0 ? 0 : i; }
function flowband(flow, label) {
  const n = flow.length;
  let h = '<div class="fbg" aria-hidden="true"></div><div class="fline" aria-hidden="true"></div><span class="flowlabel">' + esc(label) + '</span><span class="lastrun" id="lastrun"></span>';
  flow.forEach((f, i) => {
    const x = 10 + (80 / (n - 1)) * i;
    h += '<div class="fnode' + (i === n - 1 ? " lit last" : "") + (i === 0 ? " first" : "") + '" style="left:' + x + '%"><div class="d"></div><b>' + esc(f[0]) + "</b><small>" + esc(f[1]) + "</small></div>";
  });
  for (let i = 0; i < 6; i++) h += '<div class="frag" aria-hidden="true" style="animation-delay:' + (i * 2.3).toFixed(1) + 's"></div>';
  $("flowband").innerHTML = h;
}

function setPhase(p) {
  watchStop();
  R.phase = p; R.hint = 0;
  const m = R.mem, dn = doneOf(m.id);
  $("tabs").innerHTML = PHASES.map(([k, l]) => '<button class="tab' + (k === p ? " on" : "") + (dn[k] ? " done" : "") + '" role="tab" type="button" data-p="' + k + '" aria-selected="' + (k === p) + '">' + l + "</button>").join("");
  $("tabs").querySelectorAll(".tab").forEach((b) => b.onclick = () => setPhase(b.dataset.p));
  const setup = p === "trace" ? (m.trace.setup || m.setup) : p === "recall" ? m.recall.setup : p === "real" ? "none" : p === "practice" ? null : m.setup;
  if (setup) resetConsole(setup, p === "recall" ? m.recall.pre : p === "trace" ? m.trace.pre : null);
  if (p === "brief") renderBrief(m);
  if (p === "watch") renderWatch(m);
  if (p === "trace") renderTrace(m);
  if (p === "recall") renderRecall(m);
  if (p === "practice") renderPractice();
  if (p === "real") renderReal(m);
  sidecard(m);
  junie();
}

function renderBrief(m) {
  const b = m.brief;
  $("pbody").innerHTML = '<p class="lead">' + esc(m.summary) + "</p>" +
    '<h5>Read it like a sentence</h5><div class="chips">' + b.parts.map(([c, t]) => '<div class="chip"><code>' + esc(c) + "</code><span>" + esc(t) + "</span></div>").join("") + "</div>" +
    '<div class="traps"><div class="trapc"><b>Trap: ' + esc(b.traps[0][0]) + "</b>" + esc(b.traps[0][1]) + "</div></div>" +
    '<div class="row" style="margin-top:6px"><button class="go" type="button" id="toWatch">WATCH IT RUN</button></div>' +
    '<details class="more"><summary>FULL NOTES · ' + (b.what.length + b.daily.length + b.traps.length - 1) + " MORE POINTS</summary><h5>What it is</h5>" + b.what.map((x) => "<p>" + x + "</p>").join("") +
    "<h5>You will use it</h5><ul>" + b.daily.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" +
    (b.traps.length > 1 ? '<h5>More traps in a real tenant</h5><div class="traps">' + b.traps.slice(1).map(([t, x]) => '<div class="trapc"><b>' + esc(t) + "</b>" + esc(x) + "</div>").join("") + "</div>" : "") + "</details>";
  $("toWatch").onclick = () => { doneOf(m.id).brief = true; save(); setPhase("watch"); };
  $("cmd").placeholder = "The console is live. Try anything.";
}

function watchLive(m) { return R.view === "memory" && !R.gate && R.mem === m && R.phase === "watch"; }
function watchStop() { clearTimeout(R.autoT); R.autoT = null; R.auto = false; R.autoWait = 0; }
function watchRead(st) { return Math.max(3000, Math.min(10000, 1800 + 300 * st.say.split(/\s+/).length)); }
function renderWatch(m) {
  const i = R.watchStep, steps = m.watch, st = steps[Math.min(i, steps.length - 1)];
  const fin = i >= steps.length, auto = !!R.auto && !fin;
  $("pbody").innerHTML = '<div class="steps">' + steps.map((_, k) => "<i" + (k < i ? ' class="on"' : "") + "></i>").join("") + "</div>" +
    '<h5>Step ' + Math.min(i + 1, steps.length) + " of " + steps.length + (auto ? " · PLAYING ALL" : "") + "</h5>" +
    '<div class="codebox">' + esc(st.code) + '</div><p class="say">' + esc(fin ? "That is the whole memory in motion. Next, you fill in the gaps yourself." : st.say) + "</p>" +
    (auto ? '<div class="wpause" aria-hidden="true">' + (R.autoWait ? '<i style="animation-duration:' + R.autoWait + 'ms"></i>' : "") + "</div>" : "") +
    '<div class="row">' + (fin ? '<button class="go blue" type="button" id="toTrace">GO TO TRACE</button><button class="go ghost" type="button" id="replay">REPLAY</button>' : auto ? '<button class="go" type="button" id="pauseAll">PAUSE</button>' + (R.autoWait ? '<button class="go ghost" type="button" id="nextNow">NEXT NOW</button>' : "") : '<button class="go" type="button" id="playAll">' + (i === 0 ? "PLAY ALL" : "PLAY THE REST") + '</button><button class="go ghost" type="button" id="play">' + (i === 0 ? "STEP BY STEP" : "NEXT STEP") + "</button>") + "</div>" +
    '<p class="mutetxt">' + (fin ? "Replay starts again from a fresh console." : auto ? "It pauses after each step so you can read. Pause any time." : "Play all runs every step, with a pause to read each one. Every command runs for real, errors included.") + "</p>";
  if (fin) { $("toTrace").onclick = () => setPhase("trace"); $("replay").onclick = () => { R.watchStep = 0; resetConsole(m.setup); renderWatch(m); }; }
  else if (auto) { $("pauseAll").onclick = () => { watchStop(); renderWatch(m); }; if ($("nextNow")) $("nextNow").onclick = () => { clearTimeout(R.autoT); R.autoT = null; R.autoWait = 0; renderWatch(m); playStep(m); }; }
  else { $("play").onclick = () => playStep(m); $("playAll").onclick = () => { if (R.busy) return; R.auto = true; R.autoWait = 0; renderWatch(m); playStep(m); }; }
  $("cmd").placeholder = "Watching. You can still type here.";
}
function playStep(m) {
  if (R.busy) return;
  const inp = $("cmd");
  if (R.auto && inp.value) { watchStop(); renderWatch(m); return; }
  const st = m.watch[R.watchStep]; R.busy = true;
  $("tin").classList.add("busy");
  let k = 0;
  const drop = () => { inp.value = ""; $("tin").classList.remove("busy"); R.busy = false; watchStop(); };
  const tick = () => {
    if (!watchLive(m)) return drop();
    inp.value = st.code.slice(0, ++k);
    if (k < st.code.length) setTimeout(tick, 18);
    else setTimeout(() => {
      if (!watchLive(m)) return drop();
      inp.value = ""; $("tin").classList.remove("busy"); R.busy = false;
      exec(st.code);
      R.watchStep++;
      const fin = R.watchStep >= m.watch.length;
      if (fin && !doneOf(m.id).watch) { doneOf(m.id).watch = true; save(); earn(EARN.watch, "watched " + m.name); }
      if (fin) watchStop();
      else if (R.auto) { R.autoWait = watchRead(m.watch[R.watchStep]); R.autoT = setTimeout(() => { R.autoT = null; R.autoWait = 0; if (!R.auto || !watchLive(m)) return watchStop(); renderWatch(m); playStep(m); }, R.autoWait); }
      renderWatch(m); junie();
    }, 260);
  };
  tick();
}

function renderTrace(m) {
  const t = m.trace;
  let gi = 0;
  const tpl = esc(t.tpl).replace(/\[\[([^\[\]]*)\]\]/g, (_, a) => '<input class="gap" data-g="' + (gi++) + '" style="--w:' + Math.max(90, a.length * 9 + 26) + 'px" aria-label="Gap ' + gi + '" autocomplete="off" spellcheck="false">');
  $("pbody").innerHTML = '<p class="ask">' + esc(t.ask) + '</p><div class="tpl">' + tpl + "</div>" +
    (t.after ? '<p class="mutetxt">Runs afterwards automatically: <code>' + esc(t.after.join("; ")) + "</code></p>" : "") +
    '<div class="row"><button class="go blue" type="button" id="runTrace">RUN</button><span class="mutetxt">Enter in a gap also runs it</span></div>';
  const gaps = $("pbody").querySelectorAll(".gap");
  gaps.forEach((g) => g.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); runTrace(m); } }));
  $("runTrace").onclick = () => runTrace(m);
  if (gaps[0]) gaps[0].focus();
  $("cmd").placeholder = "Fill the gaps on the left, or experiment here first.";
}
function runTrace(m) {
  const t = m.trace;
  const vals = Array.from($("pbody").querySelectorAll(".gap")).map((g) => g.value.trim());
  if (vals.some((v) => !v)) { R.jlineOverride = "Fill every gap first. An empty gap is still a mistake PowerShell would refuse."; junie(); return; }
  const cmd = GRADER.fillTpl(t.tpl, vals);
  resetConsole(t.setup || m.setup);
  let res = exec(cmd);
  if (!res.error) for (const a of t.after || []) { const r2 = exec(a); if (r2.error) res = r2; }
  const ok = GRADER.verdict(t.check, t.setup || m.setup, R.ctx, res);
  if (ok) {
    const first = !doneOf(m.id).trace;
    doneOf(m.id).trace = true; save();
    if (first) earn(Math.max(5, EARN.trace - R.hint * 3), "traced " + m.name);
    synced_overlay("Trace complete", "The command ran exactly as it would in your real tenant. Now the gaps disappear.", () => setPhase("recall"), "GO TO RECALL");
  } else desync(m, cmd, res, t.wrong, t.check);
}

function renderRecall(m) {
  const due = dueReview(m.id) && synced(m.id);
  $("pbody").innerHTML = (due ? '<span class="badge ok">REVIEW · KEEP IT IN MEMORY</span>' : "") + '<h5>New ticket</h5><p class="ask">' + esc(m.recall.ask) + "</p>" +
    '<p class="mutetxt">Type it in the console. Each command runs for real, and Junie checks the result. Explore freely: Get-Command, Get-Help and Get-Member all work.</p>' +
    '<div class="minicard" style="border-style:dashed"><h6>STARTING STATE</h6>' + esc(GRADER.describe(m.recall.setup)) + "</div>";
  $("cmd").placeholder = "Your turn. No gaps this time.";
  $("cmd").focus();
}
function checkRecall(res) {
  const m = R.mem;
  if (res.error) {
    $("term").classList.remove("flash"); void $("term").offsetWidth; $("term").classList.add("flash");
    const help = errHelp(res.error.text ? res.error.text() : "");
    R.jlineOverride = help ? "That error is real PowerShell talking. " + help : "Read the red text slowly: the first line usually names the problem.";
    R.jstate = "desync";
    const key = m.id + ":" + (res.error.kind || "e");
    if (!R.flagged[key]) { R.flagged[key] = true; journal(m.id, "error", res.error.text ? res.error.text() : ""); }
    junie();
    return;
  }
  const ok = GRADER.verdict(m.recall.check, m.recall.setup, R.ctx, res, R.sessHist, m.recall.pre);
  showCompare(ok ? "" : cmpHTML(m.recall.check, m.recall.setup, m.recall.pre, R.sessHist[R.sessHist.length - 1], res));
  if (ok) {
    const first = !doneOf(m.id).recall;
    doneOf(m.id).recall = true;
    if (!first) reviewPassed(m.id);
    if (first) maybeBreak();
    save();
    earn(first ? Math.max(8, EARN.recall - R.hint * 6) : 10, (first ? "synced " : "reviewed ") + m.name);
    $("term").classList.remove("good"); void $("term").offsetWidth; $("term").classList.add("good");
    const nxt = nextMemory(m);
    if (first) { const c = CREW_SYNC[Math.floor(Math.random() * CREW_SYNC.length)]; setTimeout(() => crewSay(c[0], c[1], false), 900); }
    synced_overlay("Synchronized", first ? "Memory " + m.name + " is yours. Now practice it: " + (DRILLS[m.id] || []).length + " different tickets, so it sticks." : "Review done. This one comes back later, spaced further apart.", runMark("learn") ? () => runNext() : () => setPhase("practice"), R.run ? "CONTINUE RUN" : "PRACTICE", R.run ? null : nxt ? () => openMemory(nxt) : null);
  }
}
function nextMemory(m) { const i = MEMORIES.indexOf(m); return MEMORIES[i + 1] && MEMORIES[i + 1].seq === m.seq ? MEMORIES[i + 1] : null; }

function renderReal(m) {
  const dn = doneOf(m.id);
  $("pbody").innerHTML = '<span class="badge' + (dn.real ? " ok" : "") + '">' + (dn.real ? "DONE ON A REAL TENANT" : "OPTIONAL · READ-ONLY UNLESS IT SAYS TEST ACCOUNT") + "</span>" +
    "<p>Everything in the lab behaves like the real thing. This pass proves it: open pwsh on your Mac and do the same on your own tenant.</p>" +
    '<ol class="realsteps">' + m.real.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ol>" +
    '<p class="mutetxt">Compare what you see with the lab. If anything behaves differently, note it in the journal: the lab has to match reality, not the other way round.</p>' +
    '<div class="row"><button class="go" type="button" id="realDone"' + (dn.real ? " disabled" : "") + ">" + (dn.real ? "DONE" : "I DID IT FOR REAL") + "</button>" + (nextMemory(m) ? '<button class="go ghost" type="button" id="nextMem">NEXT MEMORY</button>' : '<button class="go ghost" type="button" id="backC">BACK TO THE CORRIDOR</button>') + "</div>";
  if (!dn.real) $("realDone").onclick = () => { dn.real = true; save(); earn(EARN.real, "did " + m.name + " for real"); renderReal(m); };
  const nx = nextMemory(m);
  if (nx) $("nextMem").onclick = () => openMemory(nx); else $("backC").onclick = () => renderCorridor();
  $("cmd").placeholder = "This console is the lab. The For Real steps happen in your own Terminal.";
}

function curDrill() {
  if (R.mix) { const p = R.mix[R.pidx]; return p ? { m: p.m, d: p.d, i: p.i, no: p.no, from: p.from, dept: p.dept, at: p.at } : null; }
  const ds = DRILLS[R.mem.id] || []; return ds[R.pidx] ? { m: R.mem, d: ds[R.pidx], i: R.pidx } : null;
}
function renderPractice() {
  const cd = curDrill();
  if (!cd) { $("pbody").innerHTML = "<p>No practice tickets for this memory yet.</p>"; return; }
  const { m, d, i } = cd;
  if (R.mix && R.mem !== m) { R.mem = m; $("crumb").textContent = (R.mixLabel || "Practice mix") + " · " + m.name; flowband(m.brief.flow, "HOW " + m.name.toUpperCase() + " WORKS"); sidecard(m); }
  const setup = d.setup || m.recall.setup;
  clearTimeout(R.advT);
  resetConsole(setup, d.pre);
  const list = R.mix ? R.mix.map((p) => ({ done: !!S.drills[drillKey(p.m, p.i)], label: p.m.name })) : (DRILLS[m.id] || []).map((_, k) => ({ done: !!S.drills[drillKey(m, k)], label: "#" + (k + 1) }));
  const done = !!S.drills[drillKey(m, i)];
  $("pbody").innerHTML = '<div class="steps">' + list.map((x, k) => "<i" + (x.done ? ' class="on"' : "") + (k === R.pidx ? ' style="outline:1px solid var(--ink);outline-offset:2px"' : "") + "></i>").join("") + "</div>" +
    "<h5>" + (R.mix ? (cd.no ? "Ticket " + cd.no : esc(R.mixLabel || "Practice mix")) + " · " + (R.pidx + 1) + " of " + R.mix.length + " · " + esc(m.name) : "Practice ticket " + (R.pidx + 1) + " of " + list.length) + (done ? ' · <span style="color:var(--blue)">DONE BEFORE</span>' : "") + "</h5>" +
    (cd.no ? '<p class="mutetxt tkfrom">From ' + esc(cd.from) + ", " + esc(cd.dept) + " · " + esc(cd.at) + " · via Elowen (IT)</p>" : "") +
    '<p class="ask">' + esc(d.q) + "</p>" + (R.mixLabel === "Vigil oopsies" && R.mix[R.pidx] ? '<p class="mutetxt">You got this one wrong in Vigil\'s PowerShell window (Exam AB-650). Same idea, Halvard\'s tenant.</p>' : "") +
    '<div class="minicard" style="border-style:dashed"><h6>STARTING STATE</h6>' + esc(GRADER.describe(setup)) + (d.pre ? " Something already happened in this tenant today (see the ticket)." : "") + "</div>" +
    '<div class="row"><button class="go ghost" type="button" id="pPrev"' + (R.pidx === 0 ? " disabled" : "") + '>PREVIOUS</button><button class="go ghost" type="button" id="pNext">' + (R.pidx >= list.length - 1 ? (R.mix ? "FINISH MIX" : "BACK TO CORRIDOR") : "SKIP / NEXT") + "</button></div>" +
    '<p class="mutetxt">No gaps, no multiple choice. Junie has one hint and then the answer, which goes to your journal.</p>';
  $("pPrev").onclick = () => { if (R.pidx > 0) { R.pidx--; R.hint = 0; renderPractice(); junie(); } };
  $("pNext").onclick = () => advanceDrill();
  $("cmd").placeholder = "Practice ticket. Type it from memory.";
  $("cmd").focus();
}
function advanceDrill() {
  const n = R.mix ? R.mix.length : (DRILLS[R.mem.id] || []).length;
  if (R.pidx >= n - 1) {
    if (R.mix) { const sc = R.mixScore, vg = R.mixLabel === "Vigil oopsies", q = R.mixLabel === "Ticket queue"; R.mix = null; R.mixLabel = null; synced_overlay(vg ? "Vigil oopsies redone" : q ? "Queue cleared" : "Mix complete", sc + " of " + n + " tickets solved." + (vg ? " The same mistakes still wait in Vigil's Tonight watch and in Pockle until you get them right there too." : " Mistakes went to the journal and come back tomorrow."), runMark("job") ? () => runNext() : () => renderCorridor(), R.run ? "CONTINUE RUN" : "BACK TO THE CORRIDOR"); }
    else renderCorridor();
    return;
  }
  R.pidx++; R.hint = 0; renderPractice(); junie();
}
function checkPractice(res) {
  const cd = curDrill(); if (!cd) return;
  const { m, d, i } = cd;
  const setup = d.setup || m.recall.setup;
  if (res.error) {
    $("term").classList.remove("flash"); void $("term").offsetWidth; $("term").classList.add("flash");
    const help = errHelp(res.error.text ? res.error.text() : "");
    R.jlineOverride = help ? help : "Read the red text slowly: the first line usually names the problem."; R.jstate = "desync"; junie();
    jwPractice(false);
  }
  const ok = GRADER.verdict(GRADER.drillCheck(d), setup, R.ctx, res, R.sessHist, d.pre);
  const cmp = ok ? "" : cmpHTML(GRADER.drillCheck(d), setup, d.pre, R.sessHist[R.sessHist.length - 1], res);
  if (!ok && !res.error && !cmp) {
    showCompare('<p class="cmpnote">' + (res.out.length ? "It ran without errors, but this output isn't what the ticket asks for." : "It ran without errors, but nothing came back. The tenant didn't change the way the ticket asks either.") + " Read the ticket once more. Hint is there if you need it.</p>");
    $("term").classList.remove("soft"); void $("term").offsetWidth; $("term").classList.add("soft");
    jwPractice(false);
    R.jlineOverride = R.pmiss >= 2 ? jwPick("miss") : "Ran clean, not synced yet. Compare what you got with what the ticket asks."; R.jstate = "hint"; junie();
    return;
  }
  showCompare(cmp);
  if (!ok) { jwPractice(false); return; }
  const k = drillKey(m, i), first = !S.drills[k];
  S.drills[k] = true; if (R.mix) R.mixScore++;
  save();
  if (first) earn(R.hint ? 4 : 8, "practice: " + m.name); else toast("Solved again");
  R.jlineOverride = jwPractice(true); R.jstate = "ok"; junie();
  clearTimeout(R.advT); R.advT = setTimeout(() => { if (R.view === "memory" && R.phase === "practice") advanceDrill(); }, 1400);
}
function sidecard(m) {
  if (R.gate) { $("sidecard").innerHTML = gtext().rules; return; }
  $("sidecard").innerHTML = "<h6>IN THE CHEAT SHEET</h6>" + m.cheat.map(([c, d]) => '<div style="margin:6px 0"><code style="font-size:12px;word-break:break-word">' + esc(c).replace(/([a-z])([A-Z])/g, "$1<wbr>$2") + '</code><div class="mutetxt" style="font-size:12px">' + esc(d) + "</div></div>").join("") + '<button class="hbtn" type="button" id="openCheat" style="margin-top:8px">OPEN FULL SHEET</button>';
  $("openCheat").onclick = () => drawer(true);
}

function hintsFor() {
  if (R.gate) { const t = curGate().tickets[R.gatePick]; return t ? [t.hint] : []; }
  const m = R.mem;
  if (R.phase === "trace") return m.traceHints;
  if (R.phase === "recall") return m.recallHints;
  if (R.phase === "practice") { const cd = curDrill(); if (!cd) return []; const s = cd.d.sol || [cd.d.out]; return [cd.d.hint, "Answer: " + s.join("   then   ")]; }
  return [];
}
function junie() {
  const hs = hintsFor(), max = hs.length;
  let cls = "j-idle", step = "STANDING BY", line;
  const m = R.mem;
  if (R.gate) line = gtext().junie;
  else line = { brief: "The short version. Press the button and watch it run. The full notes are folded away below.", watch: R.watchStep >= (m ? m.watch.length : 0) ? "Seen it all. Ready to try with gaps?" : "Watch what changes between the steps, not just the result.", trace: "Fill the gaps and run. I am here if you get stuck.", recall: "Your turn, no gaps. Ask me if you need a nudge.", practice: "Different ticket, same skill. If you blank, one hint, then the answer.", real: "Lab and reality should match exactly. This is where you check." }[R.phase];
  if (R.hint > 0) { cls = "j-hint"; step = "HINT " + R.hint + " OF " + max; line = hs[R.hint - 1]; }
  if (R.jlineOverride) { line = R.jlineOverride; cls = R.jstate === "desync" ? "j-desync" : R.jstate === "ok" ? "j-success" : R.jstate === "hint" ? "j-hint" : cls; step = R.jstate === "desync" ? "SOMETHING WENT WRONG" : R.jstate === "ok" ? "SYNCHRONIZED" : R.jstate === "hint" ? "NOT SYNCED YET" : step; R.jlineOverride = null; R.jstate = null; }
  if (!$("jimg").firstChild) $("jimg").innerHTML = JUNIE;
  $("jimg").className = "jimg " + cls;
  $("jstep").textContent = "JUNIE · " + step;
  $("jline").textContent = line;
  const b = $("askj");
  b.disabled = max === 0 || R.hint >= max;
  b.textContent = max === 0 ? "NO HINTS NEEDED" : R.hint >= max ? "ALL HINTS USED" : R.hint === 0 ? "ASK JUNIE" : "NEXT HINT";
  $("jleft").textContent = max && R.hint < max ? (max - R.hint) + " left" : "";
}
$("askj").onclick = () => {
  const hs = hintsFor(); if (R.hint >= hs.length) return;
  R.hint++;
  if (!R.gate && R.hint === hs.length) journal(R.mem.id, "answer shown", hs[hs.length - 1]);
  junie();
};

function overlay(html) { const o = $("ov"); o.innerHTML = html; o.classList.remove("hide"); const b = o.querySelector("button"); if (b) b.focus(); }
function closeOverlay() { $("ov").classList.add("hide"); $("ov").innerHTML = ""; }
function cmpHTML(chk, setup, pre, cmd, res, force) {
  if (!chk || !chk.out || res.error) return "";
  let exp; try { exp = GRADER.refText(chk, setup, pre); } catch (e) { return ""; }
  const mine = GRADER.text(res);
  if (!exp || mine === exp) return "";
  if (!force && !CMP.attempted(cmd, chk.out, mine, exp)) return "";
  return CMP.panel(mine, exp, esc);
}
function showCompare(html) {
  let box = $("cmpBox");
  if (!box) { box = document.createElement("div"); box.id = "cmpBox"; $("pbody").appendChild(box); }
  box.innerHTML = html ? '<h5 class="cmpt0">WHY IT DID NOT SYNC</h5>' + html : "";
  if (html) box.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function desync(m, cmd, res, wrong, chk) {
  const err = res.error ? (res.error.text ? res.error.text() : String(res.error.message)) : null;
  const help = err ? errHelp(err) : null;
  const shown = err || (PS.formatOut(res.out, 90) || "").trim() || "(no output)";
  const why = help || (wrong + (err ? "" : " The command ran without an error, but it did not produce what the ticket asked for."));
  journal(m.id, err ? "error" : "wrong result", err || cmd);
  const counts = res.error ? "PowerShell refused to run it." : "It ran, but the result is not what the memory expected.";
  overlay('<div class="ds" role="dialog" aria-label="Desynchronized"><div class="dshero"><div class="dbg" aria-hidden="true"></div><div class="scan" aria-hidden="true"></div><small>MEMORY REJECTED</small><h2>DESYNCHRONIZED</h2><p>' + esc(counts) + "</p></div>" +
    '<div class="dsbody"><div><h5>WHAT YOU RAN</h5><pre>' + esc(cmd) + "</pre>" + ((!err && chk && cmpHTML(chk, m.trace.setup || m.setup, m.trace.pre, cmd, res, true)) || ("<h5>" + (err ? "WHAT POWERSHELL SAID" : "WHAT CAME BACK") + '</h5><pre class="' + (err ? "e" : "") + '">' + esc(shown.slice(0, 900)) + "</pre>")) + "</div>" +
    '<div style="display:flex;flex-direction:column;gap:14px"><div class="dsj"><div class="jimg j-desync" role="img" aria-label="Junie, a little shaken">' + JUNIE + '</div><div><h5 style="color:var(--red)">JUNIE</h5><p style="margin:0;font-size:14px;line-height:1.55">' + esc(why) + '</p></div></div><p class="mutetxt" style="margin:0">Saved to your journal. This memory comes back for review tomorrow.</p><div class="row"><button class="go" type="button" id="resync">RESYNC</button></div></div></div></div>');
  $("resync").onclick = () => { closeOverlay(); const g = $("pbody").querySelector(".gap"); if (g) g.focus(); };
}
function synced_overlay(title, text, next, nextLabel, alt) {
  overlay('<div class="sy" role="dialog" aria-label="' + esc(title) + '"><div class="jimg j-success" role="img" aria-label="Junie, happy">' + JUNIE + '</div><small>MEMORY ACCEPTED</small><h2>' + esc(title.toUpperCase()) + "</h2><p>" + esc(text) + '</p><div class="row" style="justify-content:center"><button class="go blue" type="button" id="syNext">' + esc(nextLabel) + "</button>" + (alt ? '<button class="go ghost" type="button" id="syAlt">NEXT MEMORY</button>' : "") + '<button class="go ghost" type="button" id="syStay">STAY HERE</button></div></div>');
  $("syNext").onclick = () => { closeOverlay(); next(); };
  if (alt) $("syAlt").onclick = () => { closeOverlay(); alt(); };
  $("syStay").onclick = () => closeOverlay();
}

function openGate(g) {
  g = g || GATE; R.gateObj = g;
  closeOverlay();
  R.view = "memory"; R.gate = true; R.mem = null; R.hint = 0; R.phase = "gate";
  $("corridor").classList.add("hide"); $("memory").classList.remove("hide"); $("desktop").classList.add("hide"); $("drill").classList.add("hide"); if (typeof drStopRush === "function") drStopRush();
  const gt = gtext();
  $("crumb").textContent = gt.crumb + g.name;
  flowband(gt.flow, gt.flowT);
  $("tabs").innerHTML = '<button class="tab on" type="button">TICKETS</button>';
  resetConsole(g.setup || "none");
  if (g.mutate) g.mutate(R.ctx);
  R.gateBaseline = R.ctx.t.users.map((u) => [u.UserPrincipalName, u.AccountEnabled, u.Department, u.JobTitle].join("|"));
  R.gateHist = [];
  const ist = R.run && R.run.steps[R.run.i];
  R.inc = ist && ist.timed && ist.b === g && !ist.done ? ist : null; R.gateReplay = R.inc && R.inc.replay || null;
  R.gatePick = g.tickets.findIndex((t) => !gst()[t.id]); if (R.gatePick < 0) R.gatePick = 0;
  renderGate(); sidecard(); junie(); incWatch();
  $("cmd").placeholder = "You are in. Start with ticket 1.";
  $("cmd").focus();
}
function renderGate() {
  const g = curGate();
  $("pbody").innerHTML = (R.inc ? incStrip(R.inc) : '<div class="gatehero"' + gateHero(g) + ' role="img" aria-label="' + esc(g.name) + '"></div>') + "<p>" + esc(g.story) + '</p><div class="tickets">' +
    g.tickets.map((t, i) => '<div class="ticket' + (i === R.gatePick ? " on" : "") + (gst()[t.id] ? " done" : "") + '"><small>TICKET ' + (i + 1) + " · FROM " + esc(t.from.toUpperCase()) + (gst()[t.id] ? " · CLOSED" : "") + "</small><b>" + esc(t.title) + "</b><p>" + esc(t.body) + "</p></div>").join("") + "</div>" +
    '<p class="mutetxt">' + (R.inc ? "Beat the clock for " + INC_BONUS + " bonus fragments. Out of time? Finish anyway, the fix still counts." : "The console starts fresh: nothing connected. Each ticket closes the moment your command does what it asks.") + "</p>";
  incPaint();
}
function checkGate(res) {
  const g = curGate(); const t = g.tickets[R.gatePick];
  if (res.error) {
    const help = errHelp(res.error.text ? res.error.text() : "");
    R.jlineOverride = help || "Read the red text: the first line usually names the problem."; R.jstate = "desync"; junie();
    $("term").classList.remove("flash"); void $("term").offsetWidth; $("term").classList.add("flash");
  }
  const collateral = R.ctx.t.users.filter((u, i) => {
    const now = [u.UserPrincipalName, u.AccountEnabled, u.Department, u.JobTitle].join("|");
    return now !== R.gateBaseline[i] && !g.allow.test(u.UserPrincipalName);
  });
  if (collateral.length) { R.jlineOverride = "Careful: you changed " + collateral.map((u) => u.DisplayName).join(", ") + ", who is not in any ticket. In a real tenant that is a phone call from someone very confused."; R.jstate = "desync"; junie(); }
  if (!t) return;
  let ok = false; try { ok = t.check(R.ctx, R.gateHist, res); } catch (e) { ok = false; }
  if (ok && !gst()[t.id]) {
    gst()[t.id] = true; save(); earn(25, "closed " + t.title);
    const nx = g.tickets.findIndex((x) => !gst()[x.id]);
    if (nx < 0) { if (g.type === "break") { S.breaksDone = S.breaksDone || {}; S.breaksDone[g.id] = true; if (S.breakPending === g.id) S.breakPending = null; save(); } const inc = R.inc && !R.inc.done ? R.inc : null, live = runMark("boss"); synced_overlay(gtext().done, g.doneMsg + (inc && live ? incClose(inc) : ""), live ? () => runNext() : () => renderCorridor(), R.run ? "CONTINUE RUN" : "BACK TO THE CORRIDOR"); }
    else { R.gatePick = nx; R.hint = 0; toast("Ticket closed. Next: " + g.tickets[nx].title); }
    renderGate(); junie();
  }
}

function drawer(open, tab) {
  const d = $("drawer");
  if (open === undefined) open = !d.classList.contains("open");
  d.classList.toggle("open", open);
  if (tab) R.dtab = tab;
  if (open) { renderDrawer(); $("dsearch").focus(); }
}
function renderDrawer() {
  const tab = R.dtab || "cheat";
  $("dtCheat").classList.toggle("on", tab === "cheat"); $("dtJournal").classList.toggle("on", tab === "journal");
  $("dsearch").classList.toggle("hide", tab !== "cheat");
  if (tab === "journal") {
    const due = Object.keys(S.review).filter((id) => dueReview(id));
    $("dbody").innerHTML = '<div class="dgroup"><h6>REVIEW DUE</h6>' + (due.length ? due.map((id) => { const m = MEMORIES.find((x) => x.id === id); return '<button class="centry" type="button" data-open="' + id + '"><code>' + esc(m ? m.name : id) + "</code><span>Open its recall pass</span></button>"; }).join("") : '<p class="mutetxt">Nothing due. Mistakes come back here a day later.</p>') + "</div>" +
      '<div class="dgroup"><h6>MISTAKES AND ANSWERS SHOWN</h6>' + (S.journal.length ? S.journal.slice(0, 60).map((j) => { const m = MEMORIES.find((x) => x.id === j.id); return '<div class="jentry"><b>' + esc(m ? m.name : j.id) + "</b> · " + esc(j.kind) + "<small>" + esc(j.detail) + " · " + new Date(j.at).toLocaleString() + "</small></div>"; }).join("") : '<p class="mutetxt">Empty so far.</p>') + "</div>";
    $("dbody").querySelectorAll("[data-open]").forEach((b) => b.onclick = () => { const m = MEMORIES.find((x) => x.id === b.dataset.open); drawer(false); openMemory(m); setPhase("recall"); });
    return;
  }
  const q = $("dsearch").value.trim().toLowerCase();
  let h = '<div class="dgroup"><h6>CONSOLE KEYS · PWSH 7 ON MAC (PSREADLINE, EMACS MODE)</h6>' + KEYS.filter(([kk, d]) => !q || (kk + " " + d).toLowerCase().includes(q)).map(([kk, d]) => '<div class="centry" style="cursor:default"><code>' + esc(kk) + "</code><span>" + esc(d) + "</span></div>").join("") + '<p class="mutetxt" style="font-size:12px">Alt keys need Terminal > Settings > Profiles > Keyboard > Use Option as Meta key. On Windows pwsh uses Windows mode instead: Tab cycles and Esc clears the line.</p></div><div class="rules"><b>Golden rules</b><ol><li>Read-only scopes to look, ReadWrite only to change.</li><li>Graph first, then Exchange, in a fresh window on Mac.</li><li>Ask Graph for properties with -Property, or they come back empty.</li><li>-All for anything you count or report.</li><li>Switch values glue on: -AccountEnabled:$false.</li><li>-WhatIf before a change, Get- after it to verify.</li><li>Leaver: block first, then revoke sessions.</li></ol></div>';
  h += '<div class="row" style="margin-top:12px"><button class="hbtn" type="button" id="dMix">START A PRACTICE MIX</button></div>';
  SEQUENCES.filter((s) => s.open).forEach((s) => {
    const rows = [];
    memsOf(s.id).forEach((m) => m.cheat.forEach(([c, d]) => { if (!q || (c + " " + d + " " + m.name).toLowerCase().includes(q)) rows.push([c, d, m]); }));
    if (!rows.length) return;
    h += '<div class="dgroup"><h6>SEQUENCE ' + s.id + " · " + esc(s.name.toUpperCase()) + "</h6>" + rows.map(([c, d, m]) => '<button class="centry' + (synced(m.id) ? "" : " locked") + '" type="button" data-c="' + esc(c) + '"><code>' + esc(c) + "</code><span>" + esc(d) + (synced(m.id) ? "" : " · not synced yet") + "</span></button>").join("") + "</div>";
  });
  h += '<p class="mutetxt" style="margin-top:16px">Click a line to put it in the console, or copy it when you are in the corridor.</p>';
  $("dbody").innerHTML = h;
  $("dMix").onclick = () => { drawer(false); startMix(); };
  $("dbody").querySelectorAll("[data-c]").forEach((b) => b.onclick = () => {
    const c = b.dataset.c;
    if (R.view === "memory") { $("cmd").value = c; drawer(false); $("cmd").focus(); }
    else { try { navigator.clipboard.writeText(c).then(() => toast("Copied"), () => toast(c)); } catch (e) { toast(c); } }
  });
}
$("cheatbtn").onclick = () => drawer(undefined, "cheat");
$("dclose").onclick = () => drawer(false);
$("dtCheat").onclick = () => { R.dtab = "cheat"; renderDrawer(); };
$("dtJournal").onclick = () => { R.dtab = "journal"; renderDrawer(); };
$("dsearch").oninput = () => renderDrawer();
$("home").onclick = () => { closeOverlay(); renderCorridor(); };
if (/Mac|iPhone|iPad/.test(navigator.platform)) $("kbdhint").textContent = "Cmd K";
(function crewHello() { const h = new Date().getHours(), d = new Date().getDay(), el = $("crewMsg"); if (!el) return;
  const l = d === 0 || d === 6 ? ["Lorcan", "Weekend on-call. Only urgent tickets, so practise in peace."] : h < 5 || h >= 21 ? ["Lorcan", "Night shift. Change windows are open, users are asleep. Still, -WhatIf first."] : h < 12 ? ["Elowen", "Morning. Queue is quiet, for now."] : h < 17 ? ["Elowen", "Afternoon. Two password resets done, one guest invite pending."] : ["Lorcan", "Evening. Most of Halvard has gone home. Good time to read logs."];
  el.innerHTML = "<b>" + esc(l[0]) + "</b>" + esc(l[1]); })();
document.addEventListener("keydown", (e) => {
  if ((e.key === "k" || e.key === "K") && (e.metaKey || (e.ctrlKey && document.activeElement !== $("cmd")))) { e.preventDefault(); drawer(undefined, "cheat"); return; }
  if (e.key === "Escape" && document.activeElement !== $("cmd")) {
    if (!$("ov").classList.contains("hide")) { closeOverlay(); return; }
    if ($("drawer").classList.contains("open")) { drawer(false); return; }
  }
  if (e.key === "Escape" && !$("ov").classList.contains("hide")) { closeOverlay(); return; }
  if (R.view === "corridor" && document.activeElement && document.activeElement.tagName !== "INPUT") {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const n = memsOf(S.seqSel).length + 1;
      S.selMem = (S.selMem + (e.key === "ArrowRight" ? 1 : -1) + n) % n; save(); renderCorridor(); e.preventDefault();
    }
    if (e.key === "Enter" && document.activeElement === document.body) enterSelected();
  }
});
const JW = { at: 0, t: 0, key: Date.now(), idleAt: 0, greeted: false, recent: [], st: (() => { try { return JSON.parse(localStorage.getItem("syncle.npc")) || { visits: 0, last: 0 }; } catch (e) { return { visits: 0, last: 0 }; } })() };
const JW_LINES = {
  first: ["I'm Junie. Pick the glowing crystal and step into your first memory.", "Welcome to the corridor. Each crystal is one command you will own."],
  back: ["Welcome back. Your memories kept their glow.", "The corridor remembers you. Carry on where the path stops glowing.", "Back again. Halvard's tickets missed you."],
  long: ["It's been a while. One recall now keeps the old memories from fading.", "Long time away. Start with something you already synced, then move on."],
  due: ["Some crystals say REVIEW. Recall them before they fade.", "A memory is due for review. One clean recall pushes it further out."],
  morning: ["Morning. The helpdesk opens soon, and tickets don't wait.", "Early start. A fresh console and a quiet tenant."],
  day: ["Midday in the corridor. Good time for one memory, start to finish.", "Afternoon. One memory, then a break. That's how it sticks."],
  evening: ["Evening. One recall before you stop keeps today's memory.", "Lights are low in the corridor. A short session is enough."],
  night: ["Late in the corridor. Short sessions sync best.", "Night shift. Stop while it still feels easy."],
  idle: ["The crystals wait. Double-click one to step in.", "Hear that hum? Synced memories. The quiet ones are still waiting.", "Halvard's queue never empties. One ticket at a time is how it moves.", "Every memory starts with a Get-. Look before you change.", "No rush. The tenant isn't going anywhere.", "Arrow keys walk the corridor. Enter steps into a memory.", "Forgot a parameter? Get-Help with -Examples beats guessing.", "The cheat sheet is one Ctrl K away. Looking it up is not cheating.", "A quiet corridor. Somewhere a mailbox is filling up."],
  miss: ["Still not it. Name the noun first: which object does the ticket ask about?", "Read the ticket once more. The word it uses is usually the parameter name.", "Close, but PowerShell is exact. Compare your line with the error, word by word.", "Try it read-only first. A Get- shows you what the change would touch.", "Check the filter quotes: double outside, single around the value.", "Look at one object with Select-Object * and find the real property name.", "Pipe it to Get-Member. The property you want might be spelled differently.", "Half the misses are the wrong parameter. Get-Help shows the right one.", "Take the hint. It costs a few fragments and saves the memory."],
  ok: ["Synchronized. Next ticket in a moment.", "Clean. In a real tenant that ticket would be closed now.", "Synced. Read the output once more before you move on.", "That's the one. Next ticket coming.", "Typed from memory, not copied. That's the part that sticks.", "Good. Same command, new ticket. That's fluency.", "Ticket closed. Halvard's helpdesk queue just got shorter."],
  streak3: ["Three tickets in a row. The memory is holding.", "Three clean. The crystal behind you just brightened."],
  streak5: ["Five in a row. Halvard's helpdesk would be quiet tonight."],
  streak10: ["Ten in a row. This one is yours now."]
};
function jwPick(pool) {
  const list = JW_LINES[pool] || [], fresh = list.filter((x) => JW.recent.indexOf(x) < 0);
  const l = (fresh.length ? fresh : list)[Math.floor(Math.random() * (fresh.length || list.length))];
  JW.recent.push(l); if (JW.recent.length > 10) JW.recent.shift(); return l;
}
function jwSay(line) {
  const el = $("cwhisper"); if (!el || !line || R.view !== "corridor" || !$("breakAlert").classList.contains("hide")) return;
  if (!$("cwj").firstChild) $("cwj").innerHTML = JUNIE;
  $("cwtxt").textContent = line; el.classList.add("show"); JW.at = Date.now();
  clearTimeout(JW.t); JW.t = setTimeout(() => el.classList.remove("show"), Math.min(6500, 3800 + line.length * 22));
}
function jwHide() { clearTimeout(JW.t); const el = $("cwhisper"); if (el) el.classList.remove("show"); }
function jwGreet() {
  if (JW.greeted) return; JW.greeted = true;
  const h = new Date().getHours(), st = JW.st, gap = st.last ? Date.now() - st.last : 0;
  const anyDue = MEMORIES.some((m) => synced(m.id) && dueReview(m.id));
  let line;
  if (!st.visits && !Object.keys(S.done).length) line = jwPick("first");
  else if (anyDue) line = jwPick("due");
  else if (gap > 5 * DAYMS) line = jwPick("long");
  else if (gap > 4 * 3600e3) line = jwPick(h < 5 || h >= 22 ? "night" : h < 12 ? "morning" : h < 17 ? "day" : "evening");
  else line = jwPick("back");
  st.visits = (st.visits || 0) + 1; st.last = Date.now();
  try { localStorage.setItem("syncle.npc", JSON.stringify(st)); } catch (e) {}
  setTimeout(() => jwSay(line), $("splash") ? 3400 : 1200);
}
function jwPractice(ok) {
  R.pstreak = ok ? (R.pstreak || 0) + 1 : 0;
  R.pmiss = ok ? 0 : (R.pmiss || 0) + 1;
  if (!ok) return null;
  const n = R.pstreak;
  return n === 3 || n === 5 || n === 10 ? jwPick("streak" + n) : jwPick("ok");
}
const CREW = { at: 0, said: [], chatAt: Date.now() };
const CREW_HABITS = [
  [/^(?!.*-WhatIf)(?=.*(\||foreach|ForEach-Object|%\s*\{)).*\b(Update|Remove|Set|Revoke|New)-Mg\w+/i, "Lorcan", "A bulk change without -WhatIf. Last spring a script like that touched 400 accounts before anyone looked.", true],
  [/-Confirm:\$false/i, "Lorcan", "-Confirm:$false removes the last question. Keep it for scripts you already tested with -WhatIf.", true],
  [/Connect-MgGraph\b.*Directory\.ReadWrite\.All/i, "Lorcan", "Directory.ReadWrite.All is the master key. Ask for the narrowest scope that does the job.", true],
  [/Set-ExecutionPolicy\b.*\b(Unrestricted|Bypass)\b/i, "Lorcan", "Unrestricted runs any script, signed or not. On a Windows box, RemoteSigned is the sane choice. On a Mac pwsh refuses to change it.", true],
  [/ConvertTo-SecureString\b.*-AsPlainText/i, "Lorcan", "That password now sits in your history file in plain text. Use Read-Host -AsSecureString.", true],
  [/^Remove-MgUser\b(?!.*-WhatIf)/i, "Elowen", "Deleted users wait 30 days in the recycle bin. Still, check the name twice. The angry call comes to me.", true],
  [/^Remove-Item\b(?!.*-WhatIf).*-Recurse\b/i, "Lorcan", "Remove-Item -Recurse without -WhatIf. The Mac has no bin for that. Dry run first, then the real one.", true],
  [/^(sudo\s+)?rm\s+-\w*[rf]/i, "Lorcan", "rm -rf on a Mac asks nothing and keeps nothing. In pwsh, Remove-Item -WhatIf shows the damage before it happens.", true],
  [/-WhatIf\b/i, "Lorcan", "-WhatIf first. That dry run is why my phone stays quiet at night.", false],
  [/Connect-MgGraph\b(?!.*ReadWrite).*-Scopes\b/i, "Lorcan", "Read-only scopes for looking. Least privilege, and the auditors smile.", false],
  [/^Revoke-MgUserSignInSession\b/i, "Lorcan", "Block, then revoke. Without the revoke, open sessions keep working for a while.", false],
  [/^Disconnect-(MgGraph|ExchangeOnline)\b/i, "Elowen", "Signed out at the end. Tidy desk, tidy token.", false],
  [/\(Get-MgUser\b.*-All\b.*\)\.Count/i, "Elowen", "Counted with -All. HR's numbers and ours finally match.", false],
  [/^Get-MgContext\b/i, "Lorcan", "Checking who you are signed in as before changing things. Good reflex.", false]
];
const CREW_CHAT = [
  ["Elowen", "Printer on floor three is jammed again. Not your ticket, just venting."],
  ["Lorcan", "MFA prompts are spiking this morning. Probably the new phones."],
  ["Elowen", "Someone named a group 'test test final'. We will find them."],
  ["Lorcan", "Reminder: Friday changes need a rollback plan. Or a very good reason."],
  ["Elowen", "Coffee machine rebooted itself. Unlike our users."],
  ["Lorcan", "Audit log export is running. If Graph feels slow, that's me."],
  ["Elowen", "New starters on Monday. Three accounts, three laptops, one very long morning."],
  ["Lorcan", "Change board signed off Thursday's licence clean-up. Rollback plan attached, of course."],
  ["Elowen", "Garrion asked if we can 'just give everyone admin'. I said no, nicely."],
  ["Lorcan", "Guest accounts review is due. Anyone not signed in for 90 days gets a polite question."],
  ["Elowen", "Rain on the roof of the server cupboard again. The cupboard is fine. My nerves less so."],
  ["Lorcan", "Someone shared a password in team chat. Rotated it. Please don't."],
  ["Elowen", "Tamsin found the old onboarding script. It used -Confirm:$false everywhere. Retired it."],
  ["Lorcan", "Tenant health is green. Message centre has two notes about Exchange. Reading them now."],
  ["Elowen", "Ysolde wants a list of who can see Finance. That's a Get- job, not a Set- job."],
  ["Tamsin", "Finance asked why their shared mailbox needs a licence. It doesn't, until it grows past 50 GB. Told them."],
  ["Lorcan", "Conditional Access report-only mode for two weeks first. Then we switch it on. No surprises on a Monday."],
  ["Tamsin", "Found a Get-MgUser without -All in the old report script. It only ever counted the first page. Years."],
  ["Elowen", "The lift in the east wing is stuck between floors. Not a ticket. Not our ticket, anyway."],
  ["Lorcan", "Break-glass account got tested this morning. Still works, still excluded from CA, still in the safe."],
  ["Tamsin", "Someone piped Get-MgGroup into Remove-MgGroup in the test tenant. The test tenant. Breathe."]
];
const CREW_SYNC = [
  ["Lorcan", "Saw that sync come through. Now practise it on tickets you haven't seen."],
  ["Elowen", "Nice. Write the command in the journal in your own words. Future you says thanks."],
  ["Lorcan", "One more memory in the bank. Tomorrow, try it once without the cheat sheet."],
  ["Elowen", "That one would have saved me a whole morning last year."],
  ["Lorcan", "Synced. If it went into a script, it would need -WhatIf and a log line."],
  ["Elowen", "Good work. When you try it on the real tenant, start with the Get- half."],
  ["Tamsin", "Synced. Put a -WhatIf version in your notes next to it. Future ticket, future you."],
  ["Lorcan", "Clean. The best admins I know type slower than you and check twice. Keep both."]
];
const HABIT_BLOCK = [
  [(src, ctx) => !!(ctx && ctx.mg && ctx.mg.scopes.some((x) => /^Directory\.ReadWrite\.All$/i.test(x))), "That session holds Directory.ReadWrite.All, the master key. It doesn't count here. Disconnect-MgGraph, then connect with the narrow scope."],
  [(src) => /ConvertTo-SecureString\b[^|;]*["'][^"']+["'][^|;]*-AsPlainText|-AsPlainText[^|;]*["'][^"']+["']/i.test(src), "A real password typed in plain text lands in your history file. It doesn't count. Use Read-Host -AsSecureString instead."]
];
function habitBlock(src) {
  if (!R.gate && R.phase !== "recall" && R.phase !== "practice") return false;
  for (const [test, line] of HABIT_BLOCK) {
    if (!test(String(src || ""), R.ctx)) continue;
    $("term").classList.remove("flash"); void $("term").offsetWidth; $("term").classList.add("flash");
    R.jlineOverride = line; R.jstate = "desync"; junie();
    if (R.phase === "practice" && !R.gate) jwPractice(false);
    return true;
  }
  return false;
}
function crewSay(who, line, warn) {
  const box = $("crew"), msg = $("crewMsg"); if (!box || !msg) return;
  CREW.at = Date.now();
  msg.classList.add("fade");
  const ty = $("crewTyping"); if (ty) { ty.classList.add("on"); clearTimeout(CREW.ty); CREW.ty = setTimeout(() => ty.classList.remove("on"), 900); }
  setTimeout(() => { msg.innerHTML = "<b>" + esc(who) + "</b>" + esc(line); box.classList.toggle("warn", !!warn); msg.classList.remove("fade"); }, 260);
}
function crewTab(word) {
  if (CREW.tab || !word || word.length < 6 || R.view !== "memory") return;
  CREW.tab = true;
  const line = /^-/.test(word) ? "Tab finished that parameter. No guessing at the spelling, no 'parameter cannot be found'." : "Tab did the spelling for you. Fewer typos, fewer wrong objects. That is how the fast admins type.";
  setTimeout(() => crewSay("Elowen", line, false), 500);
}
function crewHabit(src, res) {
  const t = String(src || "").trim(); if (!t) return;
  for (const [re, who, line, warn] of CREW_HABITS) {
    if (!re.test(t)) continue;
    if (!warn && res && res.error) return;
    if (!warn && CREW.said.indexOf(line) >= 0) return;
    if (!warn && Date.now() - CREW.at < 15000) return;
    CREW.said.push(line); crewSay(who, line, warn); return;
  }
}
setInterval(() => {
  if (document.hidden || R.view === "corridor") return;
  const now = Date.now();
  if (now - JW.key > 45000 && now - CREW.at > 300000 && now - CREW.chatAt > 300000) { CREW.chatAt = now; const c = CREW_CHAT[Math.floor(Math.random() * CREW_CHAT.length)]; crewSay(c[0], c[1], false); }
}, 30000);
setInterval(() => {
  if (document.hidden || R.view !== "corridor") return;
  const now = Date.now();
  if (now - JW.key > 150000 && now - JW.idleAt > 300000 && now - JW.at > 20000) { JW.idleAt = now; jwSay(jwPick("idle")); }
}, 30000);
["keydown", "pointerdown"].forEach((ev) => document.addEventListener(ev, () => { JW.key = Date.now(); }, true));
document.addEventListener("visibilitychange", () => { document.documentElement.classList.toggle("hid", document.hidden); if (!document.hidden) JW.key = Date.now(); });
(function motes() { let h = ""; for (let i = 0; i < 12; i++) h += '<div class="mote" style="left:' + (8 + (i * 37) % 84) + "%;top:" + (40 + (i * 23) % 50) + "%;animation-delay:" + (i * 1.3).toFixed(1) + 's"></div>'; $("motes").innerHTML = h; })();
window.SYNCLE = { S, R, openMemory, openGate, renderCorridor, setPhase, maybeBreak };
(function art() {
  const rs = document.documentElement.style;
  rs.setProperty("--art-desync", "url(" + ANIMUS.url("desync", { hue: 6, mood: "desync", shards: 6 }, 900, 500) + ")");
  rs.setProperty("--art-wall", "url(" + ANIMUS.url("wall", { hue: 205, vx: .5, vy: .46, shards: 7 }, 1600, 900) + ")");
  const cbg = document.querySelector("#corridor .bg"), chue = () => (R.hue === undefined ? 215 : R.hue);
  ANIMUS.mount(cbg, () => ({ hue: chue(), vx: .6, vy: .34, off: flyOff() }));
  const sp = $("splash");
  if (sp) {
    const lay = document.createElement("div"); lay.className = "spart"; sp.prepend(lay);
    const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    R.fly = { s0: performance.now(), goAt: 0, still };
    R.fly.art = ANIMUS.mount(lay, () => {
      const F = R.fly || { goAt: 1 }, st = cbg.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
      const p = still || !R.fly ? 1 : F.goAt ? Math.min(1, (performance.now() - F.goAt) / FLY_MS) : 0, e = p * p * (3 - 2 * p);
      if (!st.width || !st.height) return { hue: 205, vy: .5, off: flyOff() };
      const tx = (st.left + .6 * st.width) / W, ty = (st.top + .34 * st.height) / H, tz = Math.min(st.width, st.height) / Math.min(W, H);
      return { hue: e > 0 ? chue() : 205, vx: .5 + (tx - .5) * e, vy: .5 + (ty - .5) * e, zoom: 1 + (tz - 1) * e, off: flyOff() };
    });
  }
  $("runbtn").onclick = () => { if (R.run) runGo(R.run.steps[R.run.i]); else runStart(); };
  $("rankm").onclick = () => rankPanel();
})();
renderCorridor();
jwGreet();

(function splash() {
  let seen = false; try { seen = sessionStorage.getItem("syncle-splash") === "1"; sessionStorage.setItem("syncle-splash", "1"); } catch (e) {}
  const s = document.getElementById("splash"); if (!s) return;
  const drop = () => { if (R.fly && R.fly.art) { R.fly.art.stop(); R.fly.art = null; } s.remove(); };
  if (seen) { R.fly = null; drop(); return; }
  const go = () => { if (!R.fly || R.fly.goAt) return; R.fly.goAt = performance.now(); s.classList.add("out"); setTimeout(drop, FLY_MS + 400); };
  s.onclick = go; document.addEventListener("keydown", go, { once: true }); setTimeout(go, 2400);
})();
