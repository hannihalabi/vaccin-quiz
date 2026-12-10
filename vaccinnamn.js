// Vaccinnamn och förkortningar – vad de skyddar mot. Används av modulen "namn" (steg 1),
// översiktsbilden och Quizlet-exporten. Frågorna genereras automatiskt av namnFragor().
// Format: [namn, skyddar mot, typ, kommentar, grupp]
const VACCINNAMN = [
  // Barn & BVP
  ["M-M-RVAXPRO / Priorix (MPR/MMR)", "Mässling, påssjuka och röda hund", "Levande", "MPR = mässling, påssjuka, rubella (MMR på engelska: measles, mumps, rubella)", "Barn & BVP"],
  ["Varivax / Varilrix", "Vattkoppor (varicella)", "Levande", "2 doser; PEP inom 72 h", "Barn & BVP"],
  ["Infanrix hexa / Hexyon", "Difteri, stelkramp, kikhosta, polio, Hib och hepatit B", "Inaktiverat", "Sexvalent – BVP 3, 5 och 12 mån", "Barn & BVP"],
  ["Rotarix / RotaTeq", "Rotavirus (magsjuka hos spädbarn)", "Levande", "Oralt – BVP från 6 veckor", "Barn & BVP"],
  ["Gardasil 9", "HPV – humant papillomvirus (9 typer)", "Inaktiverat", "Typ 6, 11, 16, 18, 31, 33, 45, 52, 58", "Barn & BVP"],
  ["BCG", "Tuberkulos (svåra former hos barn)", "Levande", "Bacillus Calmette-Guérin, ges ID", "Barn & BVP"],
  ["PPD", "Inget – det är ett tuberkulintest, inte ett vaccin", "Test", "Purified protein derivative, avläses efter 72 h", "Barn & BVP"],
  // Difteri, stelkramp, kikhosta, polio
  ["Boostrix / Triaxis / DiTeKi (dTp)", "Difteri, stelkramp och kikhosta", "Inaktiverat", "Liten bokstav (dTp) = lägre antigendos för påfyllnad; Triaxis till gravida", "Difteri, stelkramp, kikhosta, polio"],
  ["Boostrix Polio", "Difteri, stelkramp, kikhosta och polio", "Inaktiverat", "Booster till vuxna som även behöver polio", "Difteri, stelkramp, kikhosta, polio"],
  ["Tetravac", "Difteri, stelkramp, kikhosta och polio", "Inaktiverat", "Från 2 mån – används vid grundvaccination", "Difteri, stelkramp, kikhosta, polio"],
  ["Imovax Polio (IPV)", "Polio", "Inaktiverat", "IPV = inaktiverat poliovaccin (Salk); OPV = oralt levande (Sabin)", "Difteri, stelkramp, kikhosta, polio"],
  // Luftvägar & äldre
  ["Vaxigrip / Fluarix / Influvac", "Influensa", "Inaktiverat", "Standarddos, från 6 mån", "Luftvägar & äldre"],
  ["Fluenz", "Influensa", "Levande", "Nässpray till barn 2–17 år", "Luftvägar & äldre"],
  ["Efluelda", "Influensa", "Inaktiverat", "Högdos (4× antigen) – 50+", "Luftvägar & äldre"],
  ["Prevenar 20 (PCV20)", "Pneumokocker (20 serotyper)", "Inaktiverat", "PCV = konjugerat vaccin; från 6 veckor", "Luftvägar & äldre"],
  ["Capvaxive (PCV21)", "Pneumokocker (21 serotyper)", "Inaktiverat", "Konjugerat, från 18 år", "Luftvägar & äldre"],
  ["Pneumovax (PPV23)", "Pneumokocker (23 serotyper)", "Inaktiverat", "PPV = polysackaridvaccin; skydd ~5 år", "Luftvägar & äldre"],
  ["Shingrix", "Bältros (herpes zoster)", "Inaktiverat", "Adjuvanterat, 2 doser", "Luftvägar & äldre"],
  ["Zostavax", "Bältros (herpes zoster)", "Levande", "Fasas ut – erbjuds inte på VD", "Luftvägar & äldre"],
  ["Comirnaty", "Covid-19", "Inaktiverat", "mRNA-vaccin", "Luftvägar & äldre"],
  ["Bimervax", "Covid-19", "Inaktiverat", "Proteinbaserat – 7 dagar till andra vaccin", "Luftvägar & äldre"],
  ["Arexvy", "RSV – respiratoriskt syncytialvirus", "Inaktiverat", "Äldre (VD: 60+), inte gravida", "Luftvägar & äldre"],
  ["Abrysvo", "RSV – respiratoriskt syncytialvirus", "Inaktiverat", "Gravida v 30–36 skyddar barnet", "Luftvägar & äldre"],
  ["Beyfortus", "RSV hos spädbarn – antikroppar, inte vaccin", "Antikropp", "Monoklonal antikropp via BB under RSV-säsong", "Luftvägar & äldre"],
  // Hepatit
  ["Havrix / Vaqta", "Hepatit A", "Inaktiverat", "2 doser = ~40 års skydd", "Hepatit"],
  ["Engerix-B / HBVaxPro", "Hepatit B", "Inaktiverat", "Skyddar också mot hepatit D", "Hepatit"],
  ["Fendrix", "Hepatit B", "Inaktiverat", "Adjuvanterat – till non-responders (recept)", "Hepatit"],
  ["Twinrix", "Hepatit A och hepatit B", "Inaktiverat", "Halva hep A-dosen jämfört med Havrix", "Hepatit"],
  ["Ambirix", "Hepatit A och hepatit B", "Inaktiverat", "Barn 1–15 år, 2 doser", "Hepatit"],
  // Resa – mat & vatten
  ["Vivotif", "Tyfoid (tyfus)", "Levande", "Orala kapslar dag 0, 2, 4", "Resa – mat & vatten"],
  ["Typhim Vi", "Tyfoid (tyfus)", "Inaktiverat", "Injektion, 1 dos", "Resa – mat & vatten"],
  ["Dukoral", "Kolera (och delvis ETEC-turistdiarré)", "Inaktiverat", "Oralt, blandas med buffert", "Resa – mat & vatten"],
  ["Vaxchora", "Kolera", "Levande", "Oralt, 1 dos", "Resa – mat & vatten"],
  // Resa – myggor, fästingar & djur
  ["Stamaril", "Gula febern", "Levande", "Intyg giltigt från dag 10", "Resa – myggor, fästingar & djur"],
  ["Ixiaro", "Japansk encefalit (JE)", "Inaktiverat", "Culex-mygga, risfält", "Resa – myggor, fästingar & djur"],
  ["Qdenga", "Dengue", "Levande", "SC, 2 doser", "Resa – myggor, fästingar & djur"],
  ["Vimkunya", "Chikungunya", "Inaktiverat", "VLP-vaccin – förstahandsval", "Resa – myggor, fästingar & djur"],
  ["Ixchiq", "Chikungunya", "Levande", "Ej ≥ 60 år", "Resa – myggor, fästingar & djur"],
  ["Encepur / FSME-Immun", "TBE – fästingburen hjärninflammation", "Inaktiverat", "TBE = tick-borne encephalitis", "Resa – myggor, fästingar & djur"],
  ["Verorab / Rabipur", "Rabies", "Inaktiverat", "PrEP dag 0 och 7", "Resa – myggor, fästingar & djur"],
  ["Imvanex / Jynneos", "Mpox (apkoppor) och smittkoppor", "Levande", "Icke-förökningsbart (MVA) – ges inte på VD", "Resa – myggor, fästingar & djur"],
  ["Nimenrix / Menveo (MenACWY)", "Meningokocker grupp A, C, W och Y", "Inaktiverat", "Konjugerat – krav vid Hajj/Umrah", "Resa – myggor, fästingar & djur"],
  ["Bexsero", "Meningokocker grupp B", "Inaktiverat", "Delvis korsskydd mot gonorré", "Resa – myggor, fästingar & djur"],
];

// Förkortningar som återkommer i lathunden
const FORKORTNINGAR = [
  ["MPR / MMR", "Mässling, påssjuka, röda hund (rubella)"],
  ["dTp / DTP", "Difteri, tetanus (stelkramp), pertussis (kikhosta) – liten bokstav = lägre påfyllnadsdos"],
  ["Hib", "Haemophilus influenzae typ b"],
  ["IPV / OPV", "Inaktiverat (injektion) / oralt levande poliovaccin"],
  ["PCV / PPV", "Pneumokock-konjugatvaccin / pneumokock-polysackaridvaccin"],
  ["HPV", "Humant papillomvirus"],
  ["RSV", "Respiratoriskt syncytialvirus"],
  ["TBE", "Tick-borne encephalitis – fästingburen hjärninflammation"],
  ["JE", "Japansk encefalit"],
  ["ETEC", "Enterotoxisk E. coli – vanligaste turistdiarrén"],
  ["ACWY / MenB", "Meningokockgrupper A, C, W, Y / grupp B"],
  ["BCG", "Bacillus Calmette-Guérin – tuberkulosvaccin"],
  ["PPD / IGRA", "Tuberkulintest på huden / blodprov för tuberkulos"],
  ["PrEP / PEP", "Förebyggande före / efter exponering"],
  ["RIG", "Rabiesimmunglobulin"],
];

// Bygger flervalsfrågor: vad skyddar X mot, levande eller inaktiverat, vad betyder förkortningen
function namnFragor() {
  const h = (s) => { let x = 5381; for (const c of s) x = ((x << 5) + x + c.charCodeAt(0)) >>> 0; return x; };
  const pick = (seed, pool, correct, n = 3) => {
    const seen = new Set([correct]);
    return pool.filter((p) => !seen.has(p) && seen.add(p)).sort((a, b) => h(seed + a) - h(seed + b)).slice(0, n);
  };
  const out = [];
  for (const [namn, mot, typ, not, grupp] of VACCINNAMN) {
    const ok = (v) => v[2] !== "Test" && v[2] !== "Antikropp";
    const same = VACCINNAMN.filter((v) => v[4] === grupp && ok(v)).map((v) => v[1]);
    const other = VACCINNAMN.filter((v) => v[4] !== grupp && ok(v)).map((v) => v[1]);
    let wrong = pick(namn, same, mot);
    if (wrong.length < 3) wrong = [...wrong, ...pick(namn + "x", other, mot).filter((w) => !wrong.includes(w))].slice(0, 3);
    out.push({ q: `Vad skyddar ${namn} mot?`, answer: mot, wrong, expl: `${typ === "Test" || typ === "Antikropp" ? typ : typ + " vaccin"}. ${not}.` });
  }
  for (const [namn, mot, typ, not] of VACCINNAMN) {
    if (typ !== "Levande" && typ !== "Inaktiverat") continue;
    out.push({ q: `Levande eller inaktiverat: ${namn} – mot ${mot.split(" (")[0].replace(/^[A-ZÅÄÖ][a-zåäö]/, (s) => s.toLowerCase())}?`, answer: typ === "Levande" ? "Levande" : "Inaktiverat (avdödat, subenhet, mRNA eller konjugat)", wrong: [typ === "Levande" ? "Inaktiverat (avdödat, subenhet, mRNA eller konjugat)" : "Levande"], expl: `${not}.` });
  }
  const forkMot = FORKORTNINGAR.map((f) => f[1]);
  for (const [f, b] of FORKORTNINGAR) out.push({ q: `Vad står förkortningen ${f} för?`, answer: b, wrong: pick(f, forkMot, b), expl: "" });
  return out.map((o) => ({ ...o, id: "n" + h(o.q).toString(36) }));
}
