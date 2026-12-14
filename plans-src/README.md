# Plans d'étage stylisés (source)

- `mock/plan-tb1..4.js` : géométrie de chaque étage (coordonnées des plans archi).
- `mock/floors.json` : export des 24 étages.
- `deck/build.js` : génère le PPTX (pptxgenjs). Statuts : `deck/statuts.json` (Dashboard, onglet DATA) puis `data.json` Team Lounge en secours.

Régénérer : copier `data.json` dans `deck/`, `npm i pptxgenjs`, puis `node build.js`.
