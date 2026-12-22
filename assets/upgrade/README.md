# Zona Morta — Visual Upgrade Kit 01

Pacchetto procedurale compatibile con Three.js r128. Non richiede download di modelli esterni.

## Contenuto
- Stazione di servizio abbandonata
- Casa in rovina con tetto parzialmente crollato
- Berlina incidentata
- Barricata stradale
- Macchia di vegetazione

## Installazione
Carica `assets/upgrade/visual_upgrade.js` dopo Three.js e prima del codice che lo utilizza. Il file non crea oggetti automaticamente: espone `window.ZMAssets`.

Esempio:
```js
const landmark = ZMAssets.createGasStation();
landmark.position.set(20, 0, -35);
scene.add(landmark);
```

Altri costruttori: `createRuinedHouse()`, `createWreckedSedan()`, `createRoadBarricade()`, `createOvergrowth()`.

## Nota tecnica importante
Questi sono asset procedurali composti da geometrie Three.js, non file GLB. Sono volutamente isolati: non vengono ancora inseriti nel mondo di gioco, così non alterano collisioni, spawn, salvataggi o generazione procedurale. Il prossimo passaggio è collegarli al sistema del mondo e testare posizionamento e prestazioni su mobile.
