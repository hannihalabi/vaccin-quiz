// Exporterar frågebanken till Quizlet-format: Fråga<TAB>Svar, ett kort per rad.
// Kör: node quizlet/src/export.mjs
import { readFileSync, writeFileSync } from "node:fs";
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

const praktiska = [];
const trivia = [];
for (const [topic, q, correct, , , , expl, page] of RAW) {
  const question = clean(OVERRIDE_Q[q] || q);
  let answer = clean(OVERRIDE_A[q] || correct);
  if (expl) answer += ` — ${clean(expl)}`;
  answer += ` [${TOPICS[topic]}, lathund s. ${page}]`;
  const line = check(question, answer);
  (TRIVIA.some((t) => q.startsWith(t)) ? trivia : praktiska).push(line);
}
const fall = FALL.map(([q, a]) => check(clean(q), clean(a)));

const write = (name, lines) => {
  writeFileSync(join(out, name), lines.join("\n") + "\n");
  console.log(`${name}: ${lines.length} kort`);
};
write("1_fall_bakjour.txt", fall);
write("2_lathund_praktiskt.txt", praktiska);
write("3_lathund_historik_statistik.txt", trivia);
write("alla_fragor.txt", [...fall, ...praktiska, ...trivia]);
