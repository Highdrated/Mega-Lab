const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", "..");
const h = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); };
const plain = s => s.replace(/<[^>]+>/g, "").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const cards = [], seen = new Set();
const clean = v => typeof v === "string" ? v.replace(/[\u2060\u200b\u00ad]/g, "") : Array.isArray(v) ? v.map(clean) : v;
const add = c => { ["q", "a", "o", "s", "why"].forEach(f => { if (f in c && !(f === "a" && typeof c.a === "number")) c[f] = clean(c[f]); }); const k = c.x + "|" + c.t + "|" + c.q; if (seen.has(k)) return; seen.add(k); c.id = c.x + "-" + c.t + "-" + h(c.q); cards.push(c); };
const CMD = /^(Get|Set|New|Connect|Remove|Update|Add|Enable|Disable|Restore|Invoke)-[A-Za-z]+/;
global.POCKET = { register: b => {
  const x = b.id === "vigil" ? "ab" : "sc";
  b.cards.forEach(c => {
    if (!Array.isArray(c.o) || typeof c.a !== "number") return;
    add({ x, t: "mc", q: c.q, o: c.o, a: c.a, why: c.why || "" });
    if (CMD.test(c.o[c.a]) && c.o[c.a].length <= 70) add({ x, t: "type", q: c.q.replace(/^Which (command|cmdlet)/, "Type the $1 that").replace(/\?$/, "."), a: c.o[c.a], why: c.why || "" });
  });
} };
require(path.join(root, "tools/pockle/banks/vigil.js"));
require(path.join(root, "tools/pockle/banks/controle.js"));
const vg = fs.readFileSync(path.join(root, "labs/vigil.html"), "utf8");
const ti = vg.indexOf("TYPED = {");
if (ti >= 0) {
  let d = 0, j = vg.indexOf("{", ti), k = j;
  for (; k < vg.length; k++) { if (vg[k] === "{") d++; else if (vg[k] === "}" && --d === 0) break; }
  let TYPED = null;
  try { TYPED = new Function("return " + vg.slice(j, k + 1))(); } catch (e) { console.log("vigil TYPED not read:", e.message); }
  if (TYPED) Object.values(TYPED).forEach(list => list.forEach(c => { if (c && c.q && Array.isArray(c.a) && c.a.length) add({ x: "ab", t: "type", q: c.q, a: c.a, why: c.why || "" }); }));
}
const en = fs.readFileSync(path.join(root, "labs/enrolle.html"), "utf8");
const src = en.slice(en.indexOf("const DOCKS"), en.indexOf("const KEY ="));
const LESSONS = new Function(src + "; return LESSONS;")();
LESSONS.forEach(l => l.checks.forEach(c => add({ x: "md", t: "mc", q: plain(c.q), o: c.o.map(plain), a: c.a, why: plain(c.why) })));
[
  ["Type the command that shows the join state of a Windows device.", "dsregcmd /status", "dsregcmd /status shows AzureAdJoined, DomainJoined and WorkplaceJoined."],
  ["Type the dynamic rule that collects every Windows device.", '(device.deviceOSType -eq "Windows")', "Property, operator, value. -eq means equals."],
  ["Type the dynamic rule that collects every company-owned device.", '(device.deviceOwnership -eq "Company")', "deviceOwnership equal to Company means company-owned devices."],
  ["Type the name of the setting that decides who enrols automatically.", "MDM user scope", "None, Some or All."],
  ["Type the name of the connection Android Enterprise needs.", "Managed Google Play", "Connect Intune to Managed Google Play before any Android Enterprise enrolment."],
  ["Type the name of the file every Apple enrolment needs.", "Apple MDM push certificate", "Without it no iPhone, iPad or Mac can enrol."]
].forEach(([q, a, why]) => add({ x: "md", t: "type", q, a, why }));
require("./order.js").forEach(c => add({ x: c.x, t: "order", q: c.q, s: c.s, why: c.why }));
const out = fs.readFileSync(path.join(__dirname, "sprint.template.html"), "utf8").replace("/*CARDS*/[]", JSON.stringify(cards));
fs.writeFileSync(path.join(root, "labs/sprint.html"), out);
const n = (x, t) => cards.filter(c => (!x || c.x === x) && (!t || c.t === t)).length;
console.log("cards", cards.length, "| ab", n("ab"), "sc", n("sc"), "md", n("md"), "| mc", n(0, "mc"), "order", n(0, "order"), "type", n(0, "type"));
