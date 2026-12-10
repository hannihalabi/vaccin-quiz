# VaccinQuiz

Quizlet-liknande övning i praktisk vaccinologi, baserad på *VaccinDirekt Lathund Vaccinationer* (uppdaterad 27/11/2026).

- **23 moduler i studieordning**: grunder (inkl. vaccinnamn och vad de skyddar mot) → resevaccin → svenska program → vuxna & riskgrupper → särskilda patienter → blandade fall
- 392 flervalsfrågor från lathunden + 118 fallfrågor för bakjour (familjer, graviditet, immunsuppression, luringar)
- **Lär dig**: rätt svar går direkt vidare, fel svar visar facit och förklaring. Fallfrågor är flashcards (Visa svar → Kunde / Kunde inte)
- **Spårning**: varje fråga är *ny*, *pågår* eller *sitter* (rätt två gånger i rad); en modul bockas av när alla dess frågor sitter
- **Översiktsbild** för varje modul (scheman, fönster, intervallregler)
- **Prov** per modul, repetera felsvar, slumpat prov
- Framgång sparas i webbläsaren (localStorage). Ren statisk sajt – ingen build behövs.

| Fil | Innehåll |
|---|---|
| `modules.js` | Modulindelning och studieordning |
| `questions.js` | Lathundens flervalsfrågor |
| `fall.js` | Fallfrågor (modulnyckel, fråga, svar) |
| `vaccinnamn.js` | Preparatnamn, förkortningar och vad de skyddar mot (frågorna genereras automatiskt) |
| `figures.js` | Översiktsbilder per modul |
| `quizlet/` | Samma frågor exporterade till Quizlet (`node quizlet/src/export.mjs`) |

Kör lokalt: öppna `index.html`, eller `npx serve .`

> Inofficiellt övningsmaterial. Kontrollera alltid mot aktuell lathund/FASS.
