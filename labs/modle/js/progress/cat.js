import { el } from "../core/dom.js";
import { P, save, dayStreak } from "../core/profile.js";
import { levelOf } from "./xp.js";

export const HATS = [
  { id: "none", name: "no hat", need: () => true },
  { id: "party", name: "party hat", need: (s) => s.solved >= 10 },
  { id: "crown", name: "crown", need: (s) => s.level >= 5 },
  { id: "witch", name: "witch hat", need: (s) => s.badges >= 6 },
  { id: "cap", name: "backwards cap", need: (s) => s.streak >= 5 },
  { id: "halo", name: "halo", need: (s) => s.built >= 3 },
  { id: "bow", name: "bow", need: (s) => s.read >= 5 }
];

const MOODS = {
  idle: { eyes: "normal", mouth: "small", tail: 0 },
  happy: { eyes: "happy", mouth: "smile", tail: 1 },
  sad: { eyes: "sad", mouth: "flat", tail: -1 },
  sleep: { eyes: "closed", mouth: "small", tail: 0 },
  proud: { eyes: "stars", mouth: "smile", tail: 1 }
};

let mood = "idle";
let bubbleTimer = null;
let idleTimer = null;

function snap() {
  return {
    solved: P.solved, level: levelOf(P.xp), badges: P.unlocked.length,
    streak: P.streak, built: P.built.length, read: P.read.length, days: dayStreak()
  };
}

export function unlockedHats() {
  const s = snap();
  return HATS.filter(h => h.need(s));
}

export const currentHat = () => P.prefs.hat || "none";

export function setHat(id) {
  P.prefs.hat = id;
  save();
  draw();
}

function hatSvg(id) {
  if (id === "party") return '<path d="M32 16 L24 34 L40 34 Z" fill="var(--wrong)"/><circle cx="32" cy="14" r="3" fill="var(--wheat2)"/>';
  if (id === "crown") return '<path d="M22 32 L22 22 L27 27 L32 19 L37 27 L42 22 L42 32 Z" fill="var(--wheat)"/><circle cx="32" cy="21" r="2" fill="var(--wrong)"/>';
  if (id === "witch") return '<path d="M32 10 L40 34 L24 34 Z" fill="var(--xp)"/><ellipse cx="32" cy="34" rx="16" ry="3.5" fill="var(--xp)"/>';
  if (id === "cap") return '<path d="M20 31 a12 12 0 0 1 24 0 Z" fill="var(--correct)"/><rect x="14" y="29" width="9" height="4" rx="2" fill="var(--correct)"/>';
  if (id === "halo") return '<ellipse cx="32" cy="16" rx="11" ry="3.5" fill="none" stroke="var(--wheat2)" stroke-width="2.5"/>';
  if (id === "bow") return '<path d="M26 28 L20 23 L20 33 Z" fill="var(--wrong)"/><path d="M30 28 L36 23 L36 33 Z" fill="var(--wrong)"/><circle cx="28" cy="28" r="2.5" fill="var(--wheat2)"/>';
  return "";
}

function eyesSvg(kind) {
  if (kind === "closed") return '<path d="M25 45 q3 3 6 0" stroke="var(--bg)" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M37 45 q3 3 6 0" stroke="var(--bg)" stroke-width="2" fill="none" stroke-linecap="round"/>';
  if (kind === "happy") return '<path d="M25 46 q3 -4 6 0" stroke="var(--bg)" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M37 46 q3 -4 6 0" stroke="var(--bg)" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  if (kind === "sad") return '<circle cx="28" cy="45" r="2.6" fill="var(--bg)"/><circle cx="40" cy="45" r="2.6" fill="var(--bg)"/><path d="M24 40 l7 3" stroke="var(--bg)" stroke-width="1.6" stroke-linecap="round"/><path d="M44 40 l-7 3" stroke="var(--bg)" stroke-width="1.6" stroke-linecap="round"/>';
  if (kind === "stars") return '<path d="M28 41 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 z" fill="var(--bg)"/><path d="M40 41 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 z" fill="var(--bg)"/>';
  return '<circle cx="28" cy="44" r="3" fill="var(--bg)"/><circle cx="40" cy="44" r="3" fill="var(--bg)"/><circle cx="29" cy="43" r="1" fill="var(--panel)"/><circle cx="41" cy="43" r="1" fill="var(--panel)"/>';
}

function mouthSvg(kind) {
  if (kind === "smile") return '<path d="M28 52 q4 4 8 0" stroke="var(--bg)" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  if (kind === "flat") return '<path d="M29 53 l6 0" stroke="var(--bg)" stroke-width="1.8" stroke-linecap="round"/>';
  return '<path d="M30 52 q2 2 4 0" stroke="var(--bg)" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
}

function draw() {
  const host = el("catArt");
  if (!host) return;
  const m = MOODS[mood] || MOODS.idle;
  host.innerHTML =
    '<svg viewBox="0 0 64 64" width="100%" height="100%">' +
      '<path class="cat-tail" d="M46 56 q12 -2 8 -14" stroke="var(--wheat)" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M20 38 L18 26 L28 32 Z" fill="var(--wheat)"/>' +
      '<path d="M44 38 L46 26 L36 32 Z" fill="var(--wheat)"/>' +
      '<path d="M21 37 L20 30 L26 34 Z" fill="var(--wrong)" opacity="0.55"/>' +
      '<path d="M43 37 L44 30 L38 34 Z" fill="var(--wrong)" opacity="0.55"/>' +
      '<ellipse cx="32" cy="47" rx="17" ry="14" fill="var(--wheat)"/>' +
      eyesSvg(m.eyes) +
      '<path d="M31 49 l2 0 -1 1.6 z" fill="var(--bg)"/>' +
      mouthSvg(m.mouth) +
      '<path d="M12 46 l8 1.5" stroke="var(--bg)" stroke-width="1" opacity="0.5" stroke-linecap="round"/>' +
      '<path d="M12 51 l8 -0.5" stroke="var(--bg)" stroke-width="1" opacity="0.5" stroke-linecap="round"/>' +
      '<path d="M52 46 l-8 1.5" stroke="var(--bg)" stroke-width="1" opacity="0.5" stroke-linecap="round"/>' +
      '<path d="M52 51 l-8 -0.5" stroke="var(--bg)" stroke-width="1" opacity="0.5" stroke-linecap="round"/>' +
      hatSvg(currentHat()) +
    "</svg>";
  host.parentNode.classList.toggle("wag", m.tail > 0);
}

export function say(text, ms, action) {
  const b = el("catSay");
  if (!b || P.prefs.catOff) return;
  b.innerHTML = text + (action ? '<button class="cat-do" id="catDo">' + action.label + "</button>" : "");
  b.classList.toggle("wide", !!action);
  b.style.pointerEvents = action ? "auto" : "none";
  b.classList.add("show");
  if (action) {
    const btn = el("catDo");
    if (btn) btn.onclick = () => { b.classList.remove("show"); b.style.pointerEvents = "none"; action.run(); };
  }
  if (bubbleTimer) clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => { b.classList.remove("show"); b.style.pointerEvents = "none"; }, ms || 4200);
}

export function advise(tip, run) {
  feel("proud", tip.text, 11000, { label: tip.label, run: run });
}

export function feel(next, line, ms, action) {
  mood = next;
  draw();
  if (line) say(line, ms, action);
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(() => { mood = "idle"; draw(); }, 5000);
}

const NUDGE = {
  correct: ["nice one.", "that's it.", "yep, exactly.", "clean.", "you had that one.", "purr. that's the one.", "right, and quick too."],
  wrong: ["happens. read the working below.", "worth a second look.", "that one's sneaky.", "no shame, it comes back later.", "in real code that bug would run without a word. good you caught it here."],
  streak: ["five in a row.", "you're on a run.", "don't stop now.", "five clean. my tail approves."],
  three: ["three clean. keep going.", "three in a row. the lamp burns a little brighter."],
  retrywon: ["second go, and it stuck. that is the one you remember.", "got it on the retry. the first miss did its job."],
  idle: ["still here. no rush.", "take a breath. the puzzle waits.", "*yawn*. tap me if you want your stats."],
  back: ["you're back. i kept your seat warm.", "welcome back. the lamp is still lit."],
  first: ["hi. i'm the cat. i watch, i purr, i give hints."],
  night: ["late one. a few puzzles, then sleep.", "night owl. me too."],
  morn: ["morning. let's wake the brain up.", "early start. good."],
  level: ["level up!", "new level. tidy."],
  welcome: ["ready when you are.", "let's do a few.", "morning."],
  due: ["you've got reviews waiting.", "some bits are due back."],
  fresh: ["new shelf. start with the first card, i'll keep the candle lit.", "nothing to review yet. these are all new puzzles."],
  bugok: ["found it. that one would have shipped quietly.", "good eye. a test would have needed luck to catch that.", "that's the line. read the fix anyway."],
  synok: ["right. that file would not even start.", "yep. python refuses the whole file for that one."],
  synno: ["that one runs fine. the broken card stops the file before line 1 even runs.", "close. read the broken card's last line slowly."],
  library: ["the candles are low tonight. good light for reading code.", "i dusted the stats shelf. well, i sat on it.", "quiet in the stacks. just you, me and the puzzles."],
  wing: ["that wing is still dark. no shelves stocked there yet.", "locked for now. the python wing is open all night."],
  ahead: ["nothing due. you're ahead.", "all caught up."],
  away: ["a few days away. reviews first: they fade fastest after a gap.", "you're back after a while. start with the due pile, it's the quickest win."],
  buildok: ["every test green. you wrote that, you didn't just read it.", "passed. hidden tests don't care how it looks, only that it's right.", "solved. now read it once more and see if a name could be clearer."],
  buildsome: ["some green, some red. read one failing test: what did it get, what did it want?", "close. look at the edge cases: zero, empty, negative. that's where tests bite."],
  buildnone: ["nothing passing yet. run the first test in your head with real numbers.", "all red is normal on a first try. start with the simplest test."],
  buildcrash: ["it didn't run at all. read the last line of the error first.", "python stopped before the tests. the traceback names the line."],
  habit: ["i stopped that one. code review would bounce it at work too.", "not that way. real teams reject it in review, so i do too.", "habits first. fix that line, then the tests run."],
  ambient: ["the candle gutters. somewhere a page turns.", "rain on the library windows tonight.", "a book slides an inch on the shelf. just the draught.", "the stacks creak as the building cools.", "i chased a moth off the stats ledger."]
};

const TIP = {
  basics: "tip: * and / go before + and -.",
  powers: "tip: ** binds tighter than a minus sign. -2 ** 2 is -4.",
  binary: "tip: each place is worth double the one to its right.",
  strings: "tip: a slice stops just before its end index.",
  webmath: "tip: page counts round up. 41 items at 10 a page is 5 pages.",
  modulo: "tip: % keeps only the remainder. 17 % 5 is 2.",
  ranges: "tip: range stops before the end. range(1, 5) is 1 to 4.",
  indexing: "tip: indexes start at 0, so the last one is len - 1.",
  stats: "tip: the median is the middle value once the list is sorted.",
  coordinates: "tip: x is across, y is up. change one at a time.",
  cycles: "tip: % wraps around. (i + 1) % n goes back to 0.",
  rounding: "tip: round() sends a half to the even side. round(2.5) is 2.",
  subnets: "tip: usable hosts is 2 ** host bits - 2."
};
const BUG = {
  "off-by-one": "off by one. in a real report the last row just goes missing, and nobody notices for weeks.",
  logic: "the original value was overwritten first. the data is gone before anyone sees it.",
  mutation: "editing a list while looping skips items. a cleanup script would leave some behind.",
  "shared-state": "a shared default leaks between calls. one customer's items end up in the next basket.",
  rounding: "rounding down drops the last page. those items are simply unreachable.",
  operator: "with or, every number passes. that gate lets 500 and -20 straight through.",
  identity: "is checks the object, not the value. fine with 7 in testing, wrong with 1000 in production.",
  types: "text += glues '1' and '2' into '12'. no error, just a wrong total on the invoice.",
  "control-flow": "return inside the loop quits after the first item. the count is never right.",
  shadowing: "reusing the name list breaks python's own list() for every line after it.",
  reference: "two names, one list. the caller's original changes behind their back.",
  floats: "0.1 * 3 is not exactly 0.3. compare money with == and the till disagrees with itself.",
  modulo: "only one edge wraps. position -1 falls off the end instead of going round to 9.",
  collections: "append put a whole list inside the list. the next loop trips over it."
};
let lastLine = "", lastIdle = 0, lastInput = Date.now();
const one = (k) => { const a = NUDGE[k]; let x; do x = a[Math.floor(Math.random() * a.length)]; while (a.length > 1 && x === lastLine); lastLine = x; return x; };

function slipLine(raw, pz, cat) {
  if (!pz || typeof pz.answer !== "number") return null;
  const n = Number(String(raw).replace(/\s+/g, "").replace(",", ".").replace(/^−/, "-"));
  if (!Number.isFinite(n)) return null;
  const code = pz.code || "", k = pz.kind, a = pz.answer;
  let m;
  if (k === "negative" && (m = code.match(/^-\d+ % (\d+)$/)) && n === a - Number(m[1])) return "you kept the sign of the top number. python's % follows the bottom one.";
  if (k === "negfloor" && n === a + 1) return "you cut towards zero. // always goes down the number line.";
  if (k === "negint" && n === a - 1) return "int() does not floor. it chops the decimal off, towards zero.";
  if (k === "bankers" && n === a + 1) return "you sent the half up. python sends it to the even neighbour.";
  if ((k === "precedence" || k === "mixed") && (m = code.match(/^(\d+) ([+-]) (\d+) \* (\d+)$/))) {
    const lr = (m[2] === "+" ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3])) * Number(m[4]);
    if (n === lr) return "you went left to right. python does the × first, every time.";
  }
  if (k === "hosts" && n === a + 2) return "you counted the network and broadcast addresses too. those two are never usable.";
  if (k === "size" && n === a - 2) return "addresses, not hosts. the block itself holds all of them, the two reserved ones included.";
  if ((cat === "indexing" || cat === "strings" || cat === "ranges") && Math.abs(n - a) === 1) return "off by one. python counts from 0, and a stop is never included.";
  return null;
}

export function onAnswer(correct, cat, info) {
  lastInput = Date.now();
  if (correct) {
    if (P.streak > 0 && P.streak % 5 === 0) feel("proud", one("streak"));
    else if (info && info.retry) feel("happy", one("retrywon"), 2800);
    else if (P.streak === 3) feel("happy", one("three"), 2600);
    else feel("happy", one("correct"), 2200);
  } else {
    const slip = info ? slipLine(info.raw, info.pz, cat) : null;
    feel("sad", slip || (TIP[cat] && Math.random() < 0.6 ? TIP[cat] : one("wrong")), slip ? 5600 : 4200);
  }
}

function greetVisit() {
  let last = 0;
  try { last = Number(localStorage.getItem("modle.cat.seen")) || 0; localStorage.setItem("modle.cat.seen", String(Date.now())); } catch (e) {}
  if (last && Date.now() - last < 6 * 3600000) return;
  const h = new Date().getHours();
  const away = last && Date.now() - last > 3 * 864e5;
  setTimeout(() => feel("happy", one(!last ? "first" : away ? "away" : h < 5 || h >= 23 ? "night" : h < 11 ? "morn" : "back"), 4600), 1200);
}

function idleCheck() {
  if (document.hidden || P.prefs.catOff || Date.now() - lastInput < 120000 || Date.now() - lastIdle < 600000) return;
  lastIdle = lastInput = Date.now();
  const scr = document.body.dataset.screen;
  feel("sleep", one(scr === "home" || scr === "learn" || scr === "stats" ? (Math.random() < 0.5 ? "library" : "ambient") : "idle"), 4200);
}

export function onBuild(kind) {
  lastInput = Date.now();
  const k = { pass: "buildok", some: "buildsome", none: "buildnone", crash: "buildcrash", habit: "habit" }[kind];
  if (!k) return;
  feel(kind === "pass" ? "proud" : kind === "habit" ? "idle" : "sad", one(k), kind === "pass" ? 3600 : 5200);
}

export function onDrill(area, correct, kind) {
  lastInput = Date.now();
  if (area === "bug") {
    if (correct) feel("happy", one("bugok"), 2600);
    else feel("sad", BUG[kind] || one("wrong"), 5200);
  } else if (area === "syntax") {
    feel(correct ? "happy" : "sad", one(correct ? "synok" : "synno"), correct ? 2400 : 4600);
  }
}

const SHELF = {
  variables: "a variable is a label on a box. the value sits in the box, the label can move.",
  functions: "a function is a recipe with a name. call it and the kitchen does the work.",
  operators: "read this one twice. * and / go first, then + and -. brackets beat them all.",
  whitespace: "python reads the indent. four spaces say: this line belongs to the one above.",
  modulo: "% is the clock arithmetic page. 17 % 5 is 2, the bit left over.",
  cycles: "(i + 1) % n is how a carousel comes back to its first slide.",
  rounding: "round(2.5) is 2. python rounds a half to the even side. it surprises everyone once.",
  subnets: "2 to the host bits, minus 2. one for the network, one for broadcast.",
  indexing: "the first item is 0. the last one is len - 1. i still count on my paws for -1.",
  slicing: "a slice stops before its end. [0:3] gives three items, not four.",
  ranges: "range(1, 5) is 1 to 4. the end is a fence, not a seat.",
  binary: "each place doubles. 1, 2, 4, 8. 0b101 is 4 + 1.",
  powers: "** binds tighter than a minus. -2 ** 2 is -4, (-2) ** 2 is 4.",
  aggregates: "sum, max, min and len each squash a list into one number. len counts items, not their total.",
  ceil: "ceil rounds up. 41 items at 10 a page is 5 pages, the last one half empty.",
  scaling: "find the value's fraction of the old range first. then stretch that fraction over the new one."
};
let lastShelf = "";
export function onLearn(slug) {
  lastInput = Date.now();
  if (!SHELF[slug] || lastShelf === slug) return;
  lastShelf = slug;
  setTimeout(() => { if (document.body.dataset.screen === "learn") feel("idle", SHELF[slug], 6500); }, 900);
}

export function wingClosed(label) {
  feel("sleep", label + ": " + one("wing"), 3800);
}

export function onLevel() { feel("proud", one("level"), 3600); }

export function greet(dueCount, freshCount) {
  if (dueCount > 0) feel("idle", one("due"), 4000);
  else if (freshCount > 0) feel("happy", one("fresh"), 4000);
  else feel("sleep", one("ahead"), 3400);
}

export function toggle() {
  P.prefs.catOff = !P.prefs.catOff;
  save();
  render();
}

export function render() {
  const host = el("cat");
  if (!host) return;
  host.classList.toggle("hidden", !!P.prefs.catOff);
  if (P.prefs.catOff) return;
  draw();
}

export function wire() {
  const host = el("cat");
  if (!host) return;
  el("catArt").onclick = () => {
    const s = snap();
    const bits = [];
    if (s.days > 0) bits.push(s.days + "-day streak");
    bits.push("level " + s.level);
    bits.push(s.badges + " badges");
    feel("happy", bits.join(" · "), 3600);
  };
  el("catHide").onclick = (e) => { e.stopPropagation(); toggle(); };
  render();
  ["keydown", "pointerdown"].forEach(t => document.addEventListener(t, () => { lastInput = Date.now(); }, true));
  document.addEventListener("visibilitychange", () => document.documentElement.classList.toggle("hid", document.hidden));
  setInterval(idleCheck, 15000);
  greetVisit();
}
