const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..", ".."), BANK = path.join(ROOT, "tools", "pockle", "banks", "enrolle.js");
const plain = s => String(s).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
(async () => {
  const exe = fs.existsSync("/usr/bin/google-chrome") ? { executablePath: "/usr/bin/google-chrome" } : {};
  const b = await chromium.launch(Object.assign({ args: ["--no-sandbox"] }, exe));
  const pg = await b.newPage();
  await pg.goto("file://" + path.join(ROOT, "labs", "enrolle.html"));
  const L = await pg.evaluate(() => window.ENROLLE.LESSONS.map(l => ({ id: l.id, checks: l.checks.map(c => ({ q: c.q, o: c.o, a: c.a, why: c.why })) })));
  await b.close();
  const R = {};
  L.forEach(l => l.checks.forEach((c, i) => { R[l.id + ":" + i] = [plain(c.q), c.o.map(plain), c.a, plain(c.why)]; }));
  let src = fs.readFileSync(BANK, "utf8");
  const line = "  repair: " + JSON.stringify(R) + ",\n";
  const live = `  live: function (get) {
try { var s = get("enrolle.v1"), R = this.repair; if (!s || !Array.isArray(s.mistakes) || !R) return []; var out = [], seen = {}; s.mistakes.forEach(function (k) { var c = R[k]; if (!c || seen[k]) return; seen[k] = 1; out.push({ key: "enrolle:" + k, q: c[0], o: c[1].slice(), a: c[2], why: c[3] + " It is waiting in the Repair bay of Enrolle.", u: "oops", ut: "Repair bay", at: 1 }); }); return out; } catch (e) { return []; }
},
`;
  src = src.replace(/^  repair: .*,\n/m, "").replace(/^  live: function \(get\) \{\n[^\n]*\n\},\n/m, "");
  if (!/^  sample: /m.test(src)) throw new Error("no sample line in the bank");
  src = src.replace(/^  sample: /m, m => live + line + m);
  fs.writeFileSync(BANK, src);
  console.log("wrote", BANK, Object.keys(R).length, "repair cards", (src.length / 1024).toFixed(1) + " KB");
})();
