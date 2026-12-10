// Exporterar frågebanken till Quizlet-format: Fråga<TAB>Svar, ett kort per rad.
// Kör: node quizlet/src/export.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";
import { FALL } from "./fall.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const out = join(here, "..");

// Läs questions.js (webbläsarskript) i en sandlåda
const ctx = {};
vm.createContext(ctx);
vm.runInContext(readFileSync(join(root, "questions.js"), "utf8") + "\nthis.RAW = RAW; this.TOPICS = TOPICS;", ctx);
const { RAW, TOPICS } = ctx;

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

// Historik/årtal/statistik – inte praktiskt för bakjour → egen fil
const TRIVIA = [
  "Vem utvecklade den inaktiverade poliovaccinet",
  "När deklarerades vild polio typ 2",
  "Sedan vilket år har Sverige varit fritt från polio",
  "När infördes det acellulära kikhostevaccinet",
  "Vilken produkt användes historiskt vid misstänkt tetanus",
  "Hur mycket minskade Shingrix incidensen",
  "Var utvecklades HPV-vaccinet",
  "När fasades Gardasil (4-valent) ut",
  "Vilka födda erbjöds HPV-vaccination i BVP sedan 2010",
  "Hur mycket lägre är risken för livmoderhalscancer",
  "Vad visar långtidsstudier om skyddet efter HPV",
  "Vem utvecklade tuberkulin",
  "När upphörde allmän BCG-vaccination",
  "Från när finns ett nationellt vaccinationsprogram mot pneumokocker",
  "Hur många stammar täckte det första konjugerade pneumokockvaccinet",
  "När slutade VaccinDirekt erbjuda Pneumovax",
  "Vilken är effekten av Arexvy första säsongen",
  "Hur mycket av alla hepatocellulära cancrar",
  "När infördes Hep B i barnvaccinationsprogrammet",
  "Vem utvecklade första rabiesvaccinet",
  "Hur stor andel av de som blir infekterade av JE",
  "Vilken bakgrund har Stamarils vaccinutveckling",
  "Vilka tre aspekter ska man tänka på vid gula febern",
];

const clean = (s) => String(s).replace(/\s+/g, " ").trim();
const check = (q, a) => {
  for (const s of [q, a]) if (/[\t\r\n]/.test(s)) throw new Error("Tabb/radbrytning i: " + s);
  return `${q}\t${a}`;
};

// Studieordning: grunder → vaccin för vaccin → särskilda patienter → blandade fall
export const MODULER = [
  { steg: "Steg 1 – Grunderna", nr: "01", key: "grund", namn: "Grundprinciper & samvaccination", topics: ["allm", "sam"] },
  { steg: "Steg 2 – Resevaccin", nr: "02", key: "hep", namn: "Hepatit A & B", topics: ["hep"] },
  { steg: "Steg 2 – Resevaccin", nr: "03", key: "tyf", namn: "Tyfoid, kolera & ETEC", topics: ["tyf"] },
  { steg: "Steg 2 – Resevaccin", nr: "04", key: "gul", namn: "Gula febern & japansk encefalit", topics: ["gul"] },
  { steg: "Steg 2 – Resevaccin", nr: "05", key: "rab", namn: "Rabies", topics: ["rab"] },
  { steg: "Steg 2 – Resevaccin", nr: "06", key: "men", namn: "Meningokocker", topics: ["men"] },
  { steg: "Steg 2 – Resevaccin", nr: "07", key: "den", namn: "Dengue, chikungunya & mpox", topics: ["den"] },
  { steg: "Steg 2 – Resevaccin", nr: "08", key: "rad", namn: "Reserådgivning & rekommendationsgrad", topics: ["rad"] },
  { steg: "Steg 3 – Svenska program", nr: "09", key: "tbe", namn: "TBE", topics: ["tbe"] },
  { steg: "Steg 3 – Svenska program", nr: "10", key: "barn", namn: "Barnvaccinationsprogrammet", topics: ["barn"] },
  { steg: "Steg 3 – Svenska program", nr: "11", key: "dtp", namn: "Difteri, stelkramp, kikhosta & polio", topics: ["dtp"] },
  { steg: "Steg 3 – Svenska program", nr: "12", key: "mpr", namn: "MPR & vattkoppor", topics: ["mpr"] },
  { steg: "Steg 3 – Svenska program", nr: "13", key: "hpv", namn: "HPV", topics: ["hpv"] },
  { steg: "Steg 3 – Svenska program", nr: "14", key: "tb", namn: "PPD & BCG", topics: ["tb"] },
  { steg: "Steg 4 – Vuxna & riskgrupper", nr: "15", key: "inf", namn: "Influensa", topics: ["inf"] },
  { steg: "Steg 4 – Vuxna & riskgrupper", nr: "16", key: "pne", namn: "Pneumokocker", topics: ["pne"] },
  { steg: "Steg 4 – Vuxna & riskgrupper", nr: "17", key: "bal", namn: "Bältros", topics: ["bal"] },
  { steg: "Steg 4 – Vuxna & riskgrupper", nr: "18", key: "cov", namn: "Covid-19 & RSV", topics: ["cov"] },
  { steg: "Steg 5 – Särskilda patienter", nr: "19", key: "grav", namn: "Graviditet & amning", topics: ["grav"] },
  { steg: "Steg 5 – Särskilda patienter", nr: "20", key: "sar", namn: "Immunsuppression, blödning & allergi", topics: ["sar", "all"] },
  { steg: "Steg 6 – Slutprov", nr: "21", key: "fam", namn: "Blandade familjefall", topics: [] },
];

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
  if (TRIVIA.some((t) => q.startsWith(t))) { trivia.push(line); continue; }
  praktiska.push(line);
  const mod = MODULER.find((m) => m.topics.includes(topic));
  if (!mod) throw new Error("Ämne utan modul: " + topic);
  fakta[mod.key].push(line);
}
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
write("alla_fragor.txt", [...allaFall, ...praktiska, ...trivia]);
