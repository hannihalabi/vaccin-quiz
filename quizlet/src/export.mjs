// Exporterar frågebanken till Quizlet-format: Fråga<TAB>Svar, ett kort per rad.
// Kör: node quizlet/src/export.mjs
// Källor: questions.js (lathundsfrågor), fall.js (fallfrågor), vaccinnamn.js (namnmodulen), modules.js (modulindelning)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const out = join(here, "..");

// Läs questions.js (webbläsarskript) i en sandlåda
const ctx = {};
vm.createContext(ctx);
const src = ["questions.js", "modules.js", "fall.js", "vaccinnamn.js"].map((f) => readFileSync(join(root, f), "utf8")).join("\n");
vm.runInContext(src + "\nthis.RAW = RAW; this.TOPICS = TOPICS; this.MODULES = MODULES; this.FALL = FALL; this.isHist = isHist; this.namnFragor = namnFragor;", ctx);
const { RAW, TOPICS, FALL, isHist, namnFragor } = ctx;
const MODULER = ctx.MODULES.filter((m) => !m.allaFall);

// Frågor som bara fungerar med svarsalternativ → omformulerade som kort
const OVERRIDE_Q = {
  "Vilken av följande tillhör kategorin ”Stark rekommendation”?":
    "Ge exempel på vad som räknas som ”Stark rekommendation” i reserådgivningen.",
  "Vilka vacciner kan ges under graviditet enligt avsnittet (polio, tetanus, difteri)?":
    "Kan polio-, tetanus- och difterivaccin ges under graviditet?",
  "Vaccin som ges alltid ensamt – vilket nämns i MMR-rutan?":
    "Vilket (levande) chikungunyavaccin ska alltid ges ensamt?",
  "Vilken graviditetsvecka kan kikhostevaccin ges (enligt tabellen)?":
    "Under vilka graviditetsveckor kan kikhostevaccin ges?",
  "När ges HPV-vaccinet i BVP (enligt tabellen)?": "När ges HPV-vaccinet i BVP?",
};
const OVERRIDE_A = {
  "Vilka vacciner kan ges under graviditet enligt avsnittet (polio, tetanus, difteri)?":
    "Ja – polio, tetanus och difteri kan ges (t.ex. Boostrix/Triaxis)",
};


const clean = (s) => String(s).replace(/\s+/g, " ").trim();
const check = (q, a) => {
  for (const s of [q, a]) if (/[\t\r\n]/.test(s)) throw new Error("Tabb/radbrytning i: " + s);
  return `${q}\t${a}`;
};


const fakta = Object.fromEntries(MODULER.map((m) => [m.key, []]));
const fall = Object.fromEntries(MODULER.map((m) => [m.key, []]));
const praktiska = [];
const trivia = [];
for (const [topic, q, correct, , , , expl, page] of RAW) {
  const question = clean(OVERRIDE_Q[q] || q);
  let answer = clean(OVERRIDE_A[q] || correct);
  if (expl) answer += ` — ${clean(expl)}`;
  answer += ` [${TOPICS[topic]}, lathund s. ${page}]`;
  const line = check(question, answer);
  if (isHist(q)) { trivia.push(line); continue; }
  praktiska.push(line);
  const mod = MODULER.find((m) => m.topics.includes(topic));
  if (!mod) throw new Error("Ämne utan modul: " + topic);
  fakta[mod.key].push(line);
}
for (const n of namnFragor()) fakta.namn.push(check(clean(n.q), clean(n.answer) + (n.expl ? ` — ${clean(n.expl)}` : "") + " [Vaccinnamn]"));
const allaFall = [];
for (const [key, q, a] of FALL) {
  if (!fall[key]) throw new Error("Okänd modul i fall.mjs: " + key);
  const line = check(clean(q), clean(a));
  fall[key].push(line);
  allaFall.push(line);
}

const write = (name, lines) => {
  writeFileSync(join(out, name), lines.join("\n") + "\n");
  console.log(`${name}: ${lines.length} kort`);
};
mkdirSync(join(out, "moduler"), { recursive: true });
for (const f of readdirSync(join(out, "moduler"))) rmSync(join(out, "moduler", f));
const index = [];
for (const m of MODULER) {
  const slug = m.namn.toLowerCase().replace(/[åä]/g, "a").replace(/ö/g, "o").replace(/&/g, "och").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const file = `moduler/${m.nr}_${slug}.txt`;
  write(file, [...fakta[m.key], ...fall[m.key]]);
  index.push({ ...m, file, fakta: fakta[m.key].length, fall: fall[m.key].length });
}
writeFileSync(join(out, "moduler", "index.json"), JSON.stringify(index, null, 1) + "\n");
write("1_fall_bakjour.txt", allaFall);
write("2_lathund_praktiskt.txt", praktiska);
write("3_lathund_historik_statistik.txt", trivia);
write("alla_fragor.txt", [...allaFall, ...praktiska, ...fakta.namn, ...trivia]);
