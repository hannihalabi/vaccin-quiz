# Quizlet-export

Kort i formatet `Fråga<TAB>Svar`, ett kort per rad.

| Fil | Innehåll |
|---|---|
| `1_fall_bakjour.txt` | Patientfall och luringar för bakjour (familjer, graviditet, immunsuppression, intervall, antikoagulantia m.m.) |
| `2_lathund_praktiskt.txt` | Lathundens frågor omgjorda till kort; svaret innehåller förklaring + ämne och sida |
| `3_lathund_historik_statistik.txt` | Historik, årtal och effektsiffror (mindre viktigt i praktiken) |
| `alla_fragor.txt` | Alla ovan i en fil |

**Importera i Quizlet:** Skapa set → *Importera* → klistra in filens innehåll →
"Mellan term och definition": **Tabb**, "Mellan kort": **Ny rad**.

**Uppdatera efter ändringar** i `questions.js` eller `src/fall.mjs`:

```bash
node quizlet/src/export.mjs
```

> Inofficiellt övningsmaterial. Kontrollera alltid mot aktuell lathund/FASS.
