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

## Rendering e integrazione nel gioco esistente
Il gioco contiene già un percorso PBR (MeshStandardMaterial), texture fotografiche e normal map. La modalità GRIM è il preset predefinito; lo stile precedente resta selezionabile con ?stile=cartoon.

Il profilo grafico adattivo del renderer è stato aggiornato in game.js: risoluzione interna, anisotropic filtering e shadow map variano in base al dispositivo. La foschia diurna/notturna è stata estesa per aumentare la profondità visiva. Queste modifiche non rigenerano la mappa e non cambiano la logica di gioco.

Nota: gli asset di questo kit restano una libreria di landmark opzionale, non vengono aggiunti automaticamente ai chunk e non sostituiscono gli asset già presenti.

## Camera terza persona — preset stabile
La camera è stata avvicinata e resa più stabile, con follow ammortizzato, rotazione orizzontale meno nervosa e correzione degli ostacoli più graduale. Il sistema di collisione con edifici e alberi resta attivo; la logica di visuale interna alle case, guida e grotte è conservata. Il feeling finale va verificato giocando su touch e desktop, soprattutto passando vicino agli edifici.
