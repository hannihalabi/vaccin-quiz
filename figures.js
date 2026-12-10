// Översiktsbilder per modul – egna figurer byggda på lathunden, ritade som HTML/CSS (följer tema och skärmbredd).
// Blocktyper:
//   { h: "Rubrik" }                                  mellanrubrik
//   { tl: "Vaccin", d: ["Dag 0", ["Dag 7","not"]], n: "kommentar" }   dosschema som tidslinje
//   { range: [från, till, "enhet"], ticks: [...], bars: [["Namn", från, till, "etikett"]] }   fönster på en skala
//   { rules: [["A", "B", "regel"]] }                 A + B → regel
//   { facts: [["stort", "förklaring"]] }             faktarutor
//   { steps: ["...", "..."] }                        numrerad checklista
//   { tbl: [["namn", "skyddar mot", "typ"]] }        namnlista
const FIGURES = {
  grund: { title: "Intervall & samvaccination", lead: "De regler som återkommer i alla moduler.", blocks: [
    { rules: [
      ["Levande", "Levande", "Samma dag eller ≥ 4 veckor"],
      ["Inaktiverat", "Vad som helst", "Ingen tidsgräns"],
      ["Gula febern", "MMR", "Samma dag eller ≥ 4 v – alltid jourärende"],
      ["Vivotif/Vaxchora", "Levande", "Oberoende av varandra"],
      ["Shingrix", "Arexvy/Pneumovax", "Skilj helst 7 dagar"],
    ] },
    { facts: [
      ["En dos = en dos", "Börja inte om (immunfrisk). Undantag: slemhinnevacciner"],
      ["Från dos 1", "Schemats intervall räknas alltid från första dosen"],
      ["≥ 2,5 cm", "Mellan injektionsställen vid 3 eller fler vaccin"],
      ["Efter, inte före", "Paracetamol – undantag Bexsero (profylax ok)"],
      ["Lång nål", "BMI > 30"],
      ["Annan arm", "Lymfkörtelutrymning, CGM-sensor, ny tatuering"],
    ] },
  ] },

  hep: { title: "Hepatit A & B – scheman", lead: "Hepatit C har inget vaccin.", blocks: [
    { tl: "Hepatit A (Havrix/Vaqta)", d: ["Dos 1", ["6–12 mån", "livslångt ~40 år"]], n: "Kan ges ända till avresedagen (inkubation ~4 v)" },
    { tl: "Hepatit B (Engerix)", d: ["Dos 1", "1 mån", "6–12 mån"], n: "3 doser = livslångt. Titer 1–2 mån efter vid behov" },
    { tl: "Snabbschema Engerix/Twinrix", d: ["Dag 0", "Dag 7", "Dag 21", ["12 mån", "alltid"]], n: "Minst 2 doser före avresa" },
    { facts: [
      ["½ hep A", "Twinrix har halva hep A-dosen → sista minuten: Havrix"],
      ["≥ 3 v", "Minsta intervall Twinrix dos 1–2"],
      ["Extrados", "Hep A vid 6–11 mån – börja om efter 12 mån"],
      ["Fendrix", "Non-responder hep B (recept)"],
      ["2 veckor", "Blodgivning efter hep B-vaccin"],
      ["Infektion", "PEP hep B görs aldrig på VD"],
    ] },
  ] },

  tyf: { title: "Tyfoid, kolera & ETEC", lead: "Orala vaccin – timing och antibiotika är fällorna.", blocks: [
    { tl: "Vivotif (levande, ≥ 5 år)", d: ["Dag 0", "Dag 2", "Dag 4", ["≥ 1 v", "före avresa"]], n: "Max 3 veckor mellan doser, annars börja om. Kylskåp, max 24 h ute" },
    { tl: "Dukoral vuxna/≥ 6 år", d: ["Dag 0", "Dag 7"], n: "Kolera 2 år · ETEC ~60 % i ~3 mån (off-label)" },
    { tl: "Dukoral 2–5 år", d: ["Dag 0", "Dag 7", "Dag 14"], n: "Häll bort halva bufferten – hela vaccinet" },
    { tl: "Typhim Vi (≥ 2 år)", d: [["1 dos IM", "skydd ~2 v"]], n: "3 år · max 4 doser · val vid graviditet och amning" },
    { rules: [
      ["Vivotif", "Antibiotika / Lariam", "± 3 dagar"],
      ["Vaxchora", "Antibiotika", "Avsluta 14 d före · undvik 10 d efter"],
      ["Vivotif", "Vaxchora", "≥ 2 timmar (helst olika dagar)"],
      ["Vaxchora", "Dukoral-booster", "Går inte"],
    ] },
    { facts: [["Paratyfoid", "Typhim Vi skyddar inte – Vivotif bara delvis"], ["Laktos m.m.", "Vivotif ej vid laktasbrist, galaktos-/fruktosintolerans"]] },
  ] },

  gul: { title: "Gula febern & japansk encefalit", lead: "Intyget är lika viktigt som skyddet.", blocks: [
    { tl: "Stamaril (levande, ≥ 9 mån)", d: ["Vaccin", ["Dag 10", "intyget giltigt"], ["Livslångt", "från 2 års ålder"]], n: "HIV: intyg 10 år · 9–24 mån: intyg max 1 år" },
    { tl: "Barn vaccinerat 9–24 mån", d: ["Dos 1", ["≥ 1 år senare", "och fyllt 2 år"]], n: "Revaccinera inför ny resa" },
    { tl: "Ixiaro (JE, från 2 mån)", d: ["Dag 0", "Dag 28"], n: "Snabb 18–64 år: dag 0 + 7 · under 3 år: halv dos" },
    { facts: [
      ["Ej Stamaril", "Gravid, ammar barn < 9 mån, immunsuppression"],
      ["Äggallergi", "Stamaril → allergikunnig läkare, inte VD"],
      ["Aedes", "Sprider gula febern"],
      ["Culex", "Sprider JE (risfält)"],
      ["Imojev", "Ej kompatibelt med Ixiaro (Green Cross JE-vax är det)"],
    ] },
  ] },

  rab: { title: "Rabies – PrEP och PEP", lead: "100 % dödligt. Vid tvekan: hänvisa.", blocks: [
    { tl: "PrEP", d: ["Dag 0", "Dag 7"], n: "IM, eller ID 0,1 ml i båda armarna" },
    { tl: "PrEP ≥ 50 år / immunnedsatt", d: ["Dag 0", "Dag 7", "Dag 21–28"] },
    { tl: "PEP efter tidigare PrEP", d: ["Dag 0", "Dag 3"], n: "Inget immunglobulin behövs" },
    { tl: "PEP utan PrEP (IM 2-1-1)", d: [["Dag 0", "2 doser"], "Dag 7", "Dag 21"], n: "+ RIG inom 7 dagar efter första dosen" },
    { facts: [
      ["Infektion/akut", "PEP görs aldrig på VD"],
      ["Inget maxavstånd", "PEP även månader efter exposition"],
      ["Vart 5:e år", "Titer för riskgrupper – booster om < 0,5 IU/ml"],
      ["Äggallergi ok", "Rabipur ges på mottagningen"],
    ] },
  ] },

  men: { title: "Meningokocker", lead: "ACWY (Nimenrix/Menveo) och B (Bexsero).", blocks: [
    { tl: "Nimenrix 6 v–6 mån", d: ["Dos 1", "2 mån", ["≥ 12 mån", "booster"]] },
    { tl: "Nimenrix från 1 år", d: [["1 dos", "skydd 10 år"]], n: "Menveo från 2 år: 5 år · krav från USA → Menveo" },
    { tl: "Bexsero 2–5 mån", d: ["Dos 1", "2 mån", ["12–15 mån", "booster"]] },
    { tl: "Bexsero från 2 år", d: ["Dos 1", "1 mån"], n: "Paracetamolprofylax ok" },
    { facts: [
      ["5 år", "ACWY-intyg vid Hajj/Umrah"],
      ["Sahel", "Bara ACWY (ingen MenB) – torrperiod dec–juni"],
      ["Aldrig SC", "ACWY ges IM"],
      ["Tetanus först?", "Vänta 4 v – eller ge samma dag"],
      ["Splenektomi", "ACWY + B"],
    ] },
  ] },

  den: { title: "Dengue, chikungunya & mpox", lead: "Nya vaccin – många intervallregler.", blocks: [
    { tl: "Qdenga (levande, SC, 4–60 år)", d: ["Dos 1", "3 mån"], n: "Immunitet ~2 v · skydd DEN-1/2 · ej gravid/amning/HIV" },
    { tl: "Vimkunya (förstahandsval, ≥ 12 år)", d: [["1 dos IM", "skakas"]], n: "Ges ensamt – 7 dagar till andra vaccin" },
    { tl: "Imvanex (mpox)", d: ["Dos 1", "4 v"], n: "Ges inte på VD – 1177/smittskydd" },
    { rules: [
      ["Qdenga", "MMR", "≥ 4 veckor"],
      ["Qdenga", "Stamaril", "Samma dag ok, helst 4 v"],
      ["Ixchiq", "Levande / avdödat", "4 v / 7 d – ej ≥ 60 år"],
      ["Imvanex", "Levande / avdödat", "4 v / 14 d"],
    ] },
    { facts: [
      ["A", "Har haft dengue → rekommenderas (dos 1 ≥ 6 mån efter)"],
      ["B", "Ej haft dengue → samlad riskbedömning"],
      ["C", "Kundens eget val"],
      ["≥ 1 mån", "Grundrisk: myggexponerad vistelse"],
    ] },
  ] },

  rad: { title: "Reserådgivning", lead: "Rådgivning är riskkommunikation.", blocks: [
    { facts: [
      ["Stark rekommendation", "Gula febern, malariaprofylax, hep A, polio vid krav, meningokocker till Saudiarabien, myggskydd"],
      ["Rekommendation", "Efter riskbedömning – resmål, längd, boende"],
      ["Kundens eget val", "T.ex. Dukoral vid kort resa med hög standard, dengue < 4 v"],
      ["Säg aldrig", "\"Du behöver inte\" – beskriv graden av rekommendation"],
    ] },
    { h: "Snabba tumregler" },
    { facts: [
      ["VFR", "Besöker släkt – högre risk"],
      ["≥ 4 veckor", "Ökad tyfoidrisk i endemiska områden"],
      ["Var 20:e år", "dTp-booster"],
      ["≤ 12 mån", "Poliodos vid resa till länder med krav"],
      ["Före 1960", "Troligen haft mässling · 1960–70: 2 doser MMR · 1970–80: kontrollera"],
      ["> 3000 möh", "Diamox 125 mg × 2 från dagen före – aldrig för att stiga vid symtom"],
    ] },
  ] },

  tbe: { title: "TBE – grundschema och booster", lead: "Åldern 50 år styr boosterintervallet.", blocks: [
    { tl: "Under 50 år, immunfrisk", d: ["Dos 1", "1 mån", "6–12 mån", ["+3 år", "alltid"], "var 10:e år"] },
    { tl: "50+ eller immunsupprimerad", d: ["Dos 1", "1 mån", "3 mån", "8–12 mån", "+3 år", "var 5:e år"] },
    { tl: "Snabbschema Encepur (ej barn)", d: ["Dag 0", "Dag 7", "Dag 21", "6–12 mån"] },
    { facts: [
      ["< 50: en dos = en dos", "≥ 50 med bara 1 dos och > 1 år → börja om"],
      ["Encepur", "Barn 1–11 år · vuxen ≥ 12 år · innehåller klortetracyklin"],
      ["FSME", "Barn 1–15 år · vuxen ≥ 16 år · innehåller humant albumin"],
      ["Tetracyklinallergi", "→ FSME"],
      ["Jehovas vittne", "→ Encepur"],
      ["IM", "SC ger sämre svar · booster före fästingsäsongen"],
    ] },
  ] },

  barn: { title: "Barnvaccinationsprogrammet", lead: "Vattkoppor ingår för barn födda från 1 juli 2025 (start 1 jan 2027).", blocks: [
    { tl: "Spädbarn", d: [["6 v", "rota 1"], ["3 mån", "DTP-polio-Hib-hepB-pneumo, rota 2"], ["5 mån", "samma + rota 3"], ["12 mån", "DTP-polio-Hib-hepB-pneumo 3"]] },
    { tl: "Barn och skola", d: [["18 mån", "MPR 1 + vattkoppor 1"], ["5 år", "DTP-polio 4"], ["Åk 1–2", "MPR 2 + vattkoppor 2"], ["Åk 5", "HPV"], ["Åk 8–9", "dTp 5"]] },
    { h: "Lägsta ålder (resevaccin)" },
    { facts: [
      ["Födseln", "Hep B, BCG, rabies"],
      ["2 mån", "Ixiaro, Nimenrix, Imovax Polio"],
      ["6 mån", "Influensa (inaktiverat)"],
      ["9 mån", "Stamaril, MMR"],
      ["12 mån", "Hep A, Twinrix, vattkoppor, TBE"],
      ["2 år", "Fluenz, Typhim Vi, Dukoral, Vaxchora"],
      ["4 år", "Qdenga (WHO: 6 år)"],
      ["5 år", "Vivotif"],
    ] },
    { facts: [["Extrados", "MMR/hep A/vattkoppor före 12 mån räknas inte"], ["Fråga alltid", "PKU/nyföddhetsscreening före levande vaccin < 1 år"]] },
  ] },

  dtp: { title: "Difteri, stelkramp, kikhosta & polio", lead: "", blocks: [
    { range: [0, 25, "år"], ticks: [0, 5, 10, 15, 20, 25], bars: [["Difteri/stelkramp", 0, 20, "≥ 20 år"], ["Kikhosta", 0, 5, "~5 år"]] },
    { facts: [
      ["Var 20:e år", "dTp-booster (vårdpersonal: kikhosta var 5:e år efter bedömning)"],
      ["v 16+0–37+6", "Kikhosta till gravida – Triaxis"],
      ["14 dagar", "Mellan kikhostevaccin och Abrysvo"],
      ["4 doser polio", "Livslångt skydd – men färsk dos vid resa (smittbärare)"],
      ["Pakistan/Afghanistan > 4 v", "Polio ≤ 12 mån vid utresa + intyg"],
      ["IM", "Boostrix/Triaxis/DiTeKi ges aldrig SC"],
    ] },
    { facts: [["Sår + senaste dos > 20 år", "Booster (stelkramps-PEP görs på VD)"], ["Ovaccinerad + smutsigt sår", "Vaccin + immunglobulin (akut)"]] },
  ] },

  mpr: { title: "MPR & vattkoppor", lead: "Två levande vaccin med många fällor.", blocks: [
    { tl: "MMR vuxen", d: ["Dos 1", ["1 år", "minst 4 v"]], n: "2 doser = livslångt · reaktion dag 5–12" },
    { tl: "Vattkoppor (Varivax/Varilrix)", d: ["Dos 1", ["2 mån", "minst 4 v vid utbrott"]], n: "Immunitet ~2 v · PEP inom 72 h" },
    { facts: [
      ["< 12 mån", "Extrados – ordinarie schema ändå"],
      ["1 månad", "Undvik graviditet efter levande vaccin"],
      ["Efter PPD", "MMR först efter avläsning (annars vänta 4 v)"],
      ["6 veckor", "Inga salicylater efter vattkoppsvaccin (Reye)"],
      ["Utslag", "Undvik icke-immuna, gravida, immunsupprimerade"],
      ["Max 2", "Rubella-boostrar meningsfullt"],
    ] },
  ] },

  hpv: { title: "HPV (Gardasil 9)", lead: "Typ 6, 11, 16, 18, 31, 33, 45, 52, 58.", blocks: [
    { tl: "9–26 år", d: ["Dos 1", "6 mån"] },
    { tl: "27 år+ och immunnedsatta", d: ["Dos 1", "2 mån", "6 mån"] },
    { facts: [
      ["En dos = en dos", "Fortsätt där kunden slutade"],
      ["Gardasil 4 tidigare", "3 nya doser Gardasil 9"],
      ["IM", "Aldrig SC"],
      ["Gravid", "Skjut upp (onödigt under graviditet)"],
    ] },
  ] },

  tb: { title: "PPD & BCG", lead: "", blocks: [
    { tl: "PPD (2 TU 0,1 ml ID)", d: [["Mån–ons", "sätt"], ["72 ± 2 h", "avläs induration"]], n: "Aldrig på torsdagar · inte oftare än var 3:e år" },
    { tl: "BCG (ID)", d: ["Vaccin", ["≥ 6 v", "skydd"], ["3 mån", "armen fri"]], n: "< 12 mån 0,05 ml · ≥ 12 mån 0,1 ml · blandat håller 4 h" },
    { facts: [
      ["≥ 10 mm", "BCG-vaccinerad → läkare/VC"],
      ["≥ 6 mm", "Immunsupprimerad eller ovaccinerat barn → vidare"],
      ["7–17 år", "BCG på VD (< 7 år → BVC)"],
      ["Aldrig", "Vuxna, positiv PPD/IGRA, immunbrist, revaccination"],
      ["< 6 v till avresa", "Avstå BCG"],
      ["Falskt negativ", "Spädbarn, HIV, MMR, sarkoidos, undernäring"],
    ] },
  ] },

  inf: { title: "Influensa", lead: "Skydd 6–12 månader.", blocks: [
    { tl: "Barn < 9 år, aldrig vaccinerat", d: ["Dos 1", "4 v"] },
    { facts: [
      ["Vaxigrip", "Standard, inaktiverat, från 6 mån"],
      ["Fluenz", "Nässpray, levande, 2–17 år"],
      ["Ej Fluenz", "Svår astma, svår äggallergi, immunsuppression"],
      ["1 vecka", "Fluenz-barn undviker kraftigt immunsupprimerade"],
      ["4 veckor", "Inga salicylater efter Fluenz"],
      ["Efluelda", "Högdos – förstahandsval 50+"],
      ["Mars–sep", "Södra halvklotets säsong – resindikation"],
      ["Gravid", "Efter första trimestern"],
    ] },
  ] },

  pne: { title: "Pneumokocker", lead: "Konjugat (PCV20/PCV21) först.", blocks: [
    { tl: "Aspleni / mycket grav immunbrist", d: [["PCV20/21", "Prevenar20/Capvaxive"], ["≥ 2 mån", "Pneumovax"], ["5 år", "Pneumovax igen"]] },
    { rules: [
      ["Tidigare PCV", "PCV20/21", "≥ 1 år"],
      ["Pneumovax", "PCV20/21", "≥ 1 år"],
      ["Särskilt behov", "Konjugat", "Minst 8 v – bakjour"],
    ] },
    { facts: [
      ["50+", "VD:s rekommendation, betalande"],
      ["Mycket hög risk", "Aspleni, immunbrist, likvorläckage, cochleaimplantat, nefros, CF"],
      ["~5 år", "Skydd Pneumovax"],
      ["IM", "Prevenar20/Capvaxive aldrig SC"],
    ] },
  ] },

  bal: { title: "Bältros (Shingrix)", lead: "Inaktiverat · blandas · 2 ml spruta.", blocks: [
    { tl: "Shingrix", d: ["Dos 1", "2 mån"], n: "Försenad dos 2: ge den – ingen omstart" },
    { facts: [
      ["≥ 50 år", "Eller ≥ 18 år med immunpåverkan, diabetes, njur-/lungsjukdom"],
      ["Ingen serologi", "Behövs inte före Shingrix"],
      ["Utläkt", "Ge efter att bältrosutslagen läkt"],
      ["1 år", "Efter Zostavax/vattkoppsvaccin (minst 2 mån)"],
      ["4 veckor", "Om bara adjuvans gavs – vänta, ge sedan rätt"],
      ["7 dagar", "Skilj från Arexvy och Pneumovax"],
    ] },
  ] },

  cov: { title: "Covid-19 & RSV", lead: "", blocks: [
    { facts: [
      ["Comirnaty", "0,33 ml IM, VD från 18 år · skaka inte · tidsoberoende"],
      ["Bimervax", "7 dagar till andra vaccin"],
      ["Myokardit", "Sällsynt – främst män 12–30 år"],
      ["Arexvy", "RSV ≥ 60 år (VD) · ej gravida · ingen booster (≥ 3 säsonger)"],
      ["Abrysvo", "Gravid v 29+0–35+6 · 14 d till kikhostevaccin"],
      ["Beyfortus", "Antikroppar till spädbarn via BB under RSV-säsong"],
    ] },
    { range: [12, 40, "v"], ticks: [12, 16, 20, 24, 28, 32, 36, 40], bars: [["Kikhosta (Triaxis)", 16, 37.9, "16+0–37+6"], ["RSV (Abrysvo)", 29, 35.9, "29+0–35+6"]] },
  ] },

  grav: { title: "Graviditet & amning", lead: "Fönster i graviditetsveckor – och 14 dagar mellan kikhosta och RSV.", blocks: [
    { range: [12, 40, "v"], ticks: [12, 16, 20, 24, 28, 32, 36, 40], bars: [["Influensa", 13, 38, "efter v 12"], ["Kikhosta (Triaxis)", 16, 37.9, "16+0–37+6"], ["RSV (Abrysvo)", 29, 35.9, "29+0–35+6"]] },
    { facts: [
      ["Aldrig gravid", "MMR, vattkoppor, Stamaril, Qdenga, Vivotif, Vaxchora"],
      ["Onödigt", "HPV, Shingrix, Hib – skjut upp"],
      ["Reell risk", "TBE, rabies, hep B, JE, mening, Typhim Vi, chik → bakjour"],
      ["Ej vid amning", "Stamaril (barn < 9 mån), Qdenga, Vaxchora"],
      ["Anti-D", "Levande virusvaccin 3 mån efter"],
      ["Zika", "Vänta 2 mån (3 mån om manlig partner rest)"],
    ] },
  ] },

  sar: { title: "Immunsuppression, blödning & allergi", lead: "Siffrorna du måste kunna utantill.", blocks: [
    { h: "Blödningsrisk" },
    { facts: [
      ["INR ≤ 3,0", "Waran – minst ett värde senaste 2 veckorna"],
      ["INR ≤ 2,0", "Waran + trombocythämmare – inom 7 dagar"],
      ["≥ 2 h före", "NOAK + trombocythämmare: vaccin före nästa dos"],
      ["Ingen paus", "NOAK, LMH eller trombocythämning ensamt"],
      ["TPK < 20", "Ingen IM-vaccination"],
      ["Hemofili", "Dagen efter profylax · 23G · komprimera 5 min · ej NSAID"],
    ] },
    { h: "Immunsuppression" },
    { tl: "Rituximab", d: [["Infusion", ""], ["≥ 6 mån", "vaccinera"], ["≥ 4 v före", "nästa infusion"]] },
    { facts: [
      ["3 mån", "Immunglobulin → levande vaccin (ej Vivotif)"],
      ["14 dagar", "Levande vaccin → antikroppsprodukt"],
      ["Levande = nej", "Under immunmodulerande behandling"],
      ["Börja om", "Efter benmärgstransplantation"],
    ] },
    { h: "Allergi & övrigt" },
    { facts: [
      ["Äggallergi ok", "MMR, TBE, Rabipur"],
      ["Äggallergi nej", "Stamaril → allergiläkare · svår: Fluenz"],
      ["24 h / 2 v / 4 v", "Blodgivning efter inaktiverat / hep B / levande"],
      ["2 veckor", "Mellan vaccin och hyposensibilisering"],
    ] },
  ] },

  fam: { title: "Checklista för familjefall", lead: "Gå igenom varje person, i samma ordning varje gång.", blocks: [
    { steps: [
      "Resmål och krav: gula febern-intyg, polio (> 4 v), Hajj (ACWY), malaria",
      "Varje person: ålder, graviditet/amning (barnets ålder!), immunstatus, läkemedel (Waran, antibiotika, kortison)",
      "Levande vaccin: kontraindikationer och 4-veckorsregeln (YF + MMR!)",
      "Tid till avresa: intyg giltigt dag 10, ≥ 2 doser hep B, Vivotif klart ≥ 1 v, BCG ≥ 6 v",
      "Barnens åldersgränser och extradoser (< 12 mån räknas inte)",
      "Dokumentera avvikelser – ring bakjour vid minsta osäkerhet",
    ] },
  ] },

  hist: { title: "Vaccinhistoria", lead: "Bra att känna till – mindre viktigt på bakjouren.", blocks: [
    { tl: "", d: [["1885", "Pasteur: rabies"], ["1907", "Mantoux-test"], ["1937", "17D gula febern"], ["1954–55", "Salk IPV, Sabin OPV"], ["1963", "Sverige poliofritt"]] },
    { tl: "", d: [["1975", "BCG till nyfödda upphör"], ["1996", "Acellulärt kikhostevaccin"], ["2000", "Prevenar 7"], ["2019", "Gardasil 9 ersätter Gardasil"], ["2027", "Vattkoppor i BVP"]] },
  ] },
};
FIGURES.slut = FIGURES.fam;
FIGURES.namn = { title: "Vaccinnamn – vad skyddar de mot?", lead: "Preparatnamn, sjukdom och om vaccinet är levande. Levande vaccin är markerade i magenta.", blocks: [
  ...[...new Set(VACCINNAMN.map((v) => v[4]))].flatMap((g) => [{ h: g }, { tbl: VACCINNAMN.filter((v) => v[4] === g).map((v) => [v[0], v[1], v[2]]) }]),
  { h: "Förkortningar" },
  { tbl: FORKORTNINGAR.map(([f, b]) => [f, b, ""]) },
] };

function renderFigure(key) {
  const f = FIGURES[key];
  if (!f) return "";
  const e = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const block = (b) => {
    if (b.h) return `<h4 class="fh">${e(b.h)}</h4>`;
    if (b.tl !== undefined) return `<div class="ftl">${b.tl ? `<div class="ftl-name">${e(b.tl)}</div>` : ""}
      <ol class="ftl-line" style="--n:${b.d.length}">${b.d.map((d) => { const [a, s] = Array.isArray(d) ? d : [d, ""];
        return `<li><span class="dot"></span><b>${e(a)}</b>${s ? `<small>${e(s)}</small>` : ""}</li>`; }).join("")}</ol>
      ${b.n ? `<div class="fnote">${e(b.n)}</div>` : ""}</div>`;
    if (b.range) {
      const [lo, hi, u] = b.range, x = (v) => ((v - lo) / (hi - lo)) * 100;
      return `<div class="frange">${b.bars.map(([n, a, z, l]) => `<div class="fr-row"><span class="fr-n">${e(n)}</span>
        <span class="fr-track"><i style="left:${x(a)}%;width:${x(z) - x(a)}%"></i></span><span class="fr-l">${e(l)}</span></div>`).join("")}
        <div class="fr-row fr-axis"><span class="fr-n"></span><span class="fr-track">${b.ticks.map((t) => `<em style="left:${x(t)}%">${t}${t === b.ticks[0] ? " " + e(u) : ""}</em>`).join("")}</span><span class="fr-l"></span></div></div>`;
    }
    if (b.rules) return `<div class="frules">${b.rules.map(([a, c, r]) => `<div class="fru"><span class="pill">${e(a)}</span><span class="op">+</span><span class="pill">${e(c)}</span><span class="op">→</span><span class="res">${e(r)}</span></div>`).join("")}</div>`;
    if (b.facts) return `<div class="ffacts">${b.facts.map(([a, s]) => `<div class="ff"><b>${e(a)}</b><span>${e(s)}</span></div>`).join("")}</div>`;
    if (b.tbl) return `<div class="ftbl">${b.tbl.map(([a, m, ty]) => `<div class="ft-row"><b>${e(a)}</b><span>${e(m)}</span>${ty ? `<em class="${ty === "Levande" ? "live" : ""}">${e(ty)}</em>` : "<em></em>"}</div>`).join("")}</div>`;
    if (b.steps) return `<ol class="fsteps">${b.steps.map((s) => `<li>${e(s)}</li>`).join("")}</ol>`;
    return "";
  };
  return `<figure class="fig-card"><figcaption><b>${e(f.title)}</b>${f.lead ? `<span>${e(f.lead)}</span>` : ""}</figcaption>${f.blocks.map(block).join("")}</figure>`;
}
