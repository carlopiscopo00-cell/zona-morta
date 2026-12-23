'use strict';
/* Zona Morta — mondo infinito, case esplorabili, furtività, inventario a slot, equipaggiamento, crafting, base. */
{
const T = THREE, $ = id => document.getElementById(id), PI = Math.PI;
const CS = 32, CYC = 1200, DK = CYC / 480, SAVE = 'zm3d_save2', RESPAWN = 600;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const mod = (a, n) => ((a % n) + n) % n;
const angDiff = (a, b) => { let d = a - b; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
const lerpAngle = (a, b, t) => a + angDiff(b, a) * t;
function hi(x, z, s) { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return h >>> 0; }
const h01 = (x, z, s) => hi(x, z, s) / 4294967296;
function rng(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function vn(x, z, s) { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf); return lerp(lerp(h01(xi, zi, s), h01(xi + 1, zi, s), u), lerp(h01(xi, zi + 1, s), h01(xi + 1, zi + 1, s), u), v); }
const RND = Math.random, pick = (a, b) => a + ((RND() * (b - a + 1)) | 0);

/* ================= OGGETTI ================= */
const IT = {
  legno: { n: 'Legno', st: 20, d: 'Materiale da costruzione' }, pietra: { n: 'Pietra', st: 20, d: 'Materiale da costruzione' },
  metallo: { n: 'Rottami', st: 20, d: 'Metallo recuperato' }, stoffa: { n: 'Stoffa', st: 20, d: 'Per bende, zaini e armi' }, chiodi: { n: 'Chiodi', st: 40, d: 'Si fanno al banco con i rottami' },
  smartwatch: { n: 'Smartwatch', slot: 'polso', leg: 1, d: 'LEGGENDARIO. Indossalo al polso: minimappa, avvisi sugli eventi e 3 punti da segnare. Funziona a pile' },
  pile: { n: 'Pile', st: 10, use: {}, d: 'Ricaricano lo smartwatch: usale per caricarlo' },
  bacche: { n: 'Bacche', st: 10, use: { hun: 8, thi: 3 }, d: '+8 fame, +3 sete' }, verdura: { n: 'Verdure dell\'orto', st: 10, use: { hun: 16, thi: 6 }, d: '+16 fame, +6 sete. Le coltivi nell\'orto' }, cibo: { n: 'Scatoletta', st: 5, use: { hun: 35 }, d: '+35 fame' },
  carne: { n: 'Carne cruda', st: 10, use: { hun: 10, hp: -6 }, d: 'Cuocila al fuoco: cruda fa male (-6 vita)' }, carnecotta: { n: 'Carne cotta', st: 10, use: { hun: 38 }, d: '+38 fame' },
  acqua: { n: 'Bottiglia d\'acqua', st: 5, use: { thi: 40 }, d: '+40 sete' }, bende: { n: 'Bende', st: 5, use: { hp: 30 }, d: '+30 vita' }, medkit: { n: 'Kit medico', st: 3, use: { hp: 75 }, d: '+75 vita' },
  ascia: { n: 'Ascia di pietra', slot: 'mano', tool: 'axe', dmg: 14, rng: 1.9, dur: 60, d: 'Taglia alberi più in fretta' },
  piccone: { n: 'Piccone di pietra', slot: 'mano', tool: 'pick', dmg: 10, rng: 1.8, dur: 60, d: 'Scava pietra più in fretta' },
  lancia: { n: 'Lancia', slot: 'mano', dmg: 20, rng: 2.7, dur: 45, d: 'Colpisce da lontano' },
  libro_patente: { n: "La patente", book: 'patente', col: '#c83a3a', d: 'Libro di sopravvivenza' },
  libro_scasso: { n: "Scassinare per principianti", book: 'scasso', col: '#3a3a4a', d: 'Libro di sopravvivenza' },
  libro_soccorso: { n: "Primo soccorso", book: 'soccorso', col: '#e8e8e0', d: 'Libro di sopravvivenza' },
  libro_trappole: { n: "Trappole fai da te", book: 'trappole', col: '#8a6a3a', d: 'Libro di sopravvivenza' },
  libro_caccia: { n: "Il manuale del cacciatore", book: 'caccia', col: '#3a6a3a', d: 'Libro di sopravvivenza' },
  libro_cucina: { n: "La cucina della nonna", book: 'cucina', col: '#e8b040', d: 'Libro di sopravvivenza' },
  libro_orto: { n: "Orto sul balcone", book: 'orto', col: '#6aaa4a', d: 'Libro di sopravvivenza' },
  libro_pesca: { n: "Pesca per tutti", book: 'pesca', col: '#3a7ab8', d: 'Libro di sopravvivenza' },
  libro_fabbro: { n: "Il fabbro", book: 'fabbro', col: '#5a5a62', d: 'Libro di sopravvivenza' },
  libro_furtivo: { n: "L'arte di non farsi notare", book: 'furtivo', col: '#2a2a2a', d: 'Libro di sopravvivenza' },
  medicinali: { n: 'Medicinali dell\'ospedale', st: 1, d: 'Una cassetta piena di farmaci: Greta li vuole' }, daticura: { n: 'Dati sulla cura', st: 1, d: 'Il disco del Laboratorio Kronos' }, campioni: { n: 'Campioni del virus', st: 1, d: 'Provette con il logo di Kronos' },
  ruota: { n: 'Ruota', st: 2, d: 'Pezzo per auto' }, batteria: { n: 'Batteria d\'auto', st: 1, d: 'Pezzo per auto' }, tanica: { n: 'Tanica di benzina', st: 2, d: '+10 litri per un\'auto' },
  torcia: { n: 'Torcia', st: 10, use: {}, d: 'Usala per tenerla accesa in mano (5 minuti) o piantala a terra da Zaino → Base. Dove c\'è luce gli zombie non nascono' },
  stufato: { n: 'Stufato della nonna', st: 5, use: { hun: 60, hp: 15, thi: 10 }, d: '' }, canna: { n: 'Canna da pesca', st: 1, d: 'Per pescare al lago' },
  pesce: { n: 'Pesce crudo', st: 10, use: { hun: 8, hp: -4 }, d: 'Cuocilo al fuoco' }, pescecotto: { n: 'Pesce alla brace', st: 10, use: { hun: 32 }, d: '' },
  katana: { n: 'Katana fatta in casa', slot: 'mano', dmg: 34, rng: 2.1, dur: 170, d: '' },
  coltello: { n: 'Coltello', slot: 'mano', dmg: 13, rng: 1.6, dur: 70, d: 'Piccolo ma meglio dei pugni' },
  mazza: { n: 'Mazza da baseball', slot: 'mano', dmg: 22, rng: 2, dur: 90, d: 'Si trova frugando' },
  asciaf: { n: 'Ascia di ferro', slot: 'mano', tool: 'axe', dmg: 24, rng: 2, dur: 150, d: 'Arma e attrezzo robusto' },
  chiodata: { n: 'Mazza chiodata', slot: 'mano', dmg: 32, rng: 2.1, dur: 110, d: 'Fa malissimo' },
  machete: { n: 'Machete', slot: 'mano', dmg: 28, rng: 2, dur: 130, d: 'Lama lunga e affilata. Si trova frugando' },
  spranga: { n: 'Piede di porco', slot: 'mano', dmg: 20, rng: 1.9, dur: 220, d: 'Robustissimo, quasi non si rompe' },
  cappello: { n: 'Cappello', slot: 'testa', arm: 4, d: 'Armatura +4' }, elmetto: { n: 'Elmetto', slot: 'testa', arm: 12, d: 'Armatura +12' },
  giacca: { n: 'Giacca', slot: 'corpo', arm: 8, d: 'Armatura +8' }, giubbotto: { n: 'Giubbotto antiproiettile', slot: 'corpo', arm: 22, d: 'Armatura +22' },
  jeans: { n: 'Jeans', slot: 'gambe', arm: 5, d: 'Armatura +5' }, scarponi: { n: 'Scarponi', slot: 'piedi', arm: 4, d: 'Armatura +4, passi più silenziosi' },
  picconef: { n: 'Piccone di ferro', slot: 'mano', tool: 'pick', dmg: 18, rng: 1.9, dur: 150, d: 'Scava il triplo della pietra' },
  pistola: { n: 'Pistola', slot: 'mano', gun: 1, dmg: 60, rng: 11, dur: 220, cd: .55, d: 'Spara a distanza. Rumorosissima: attira tutti gli zombie' },
  fucile: { n: 'Fucile', slot: 'mano', gun: 1, dmg: 110, rng: 17, dur: 160, cd: 1.1, d: 'Potentissimo e lontano. Il rumore si sente da lontanissimo' },
  pompa: { n: 'Fucile a pompa', slot: 'mano', gun: 1, pel: 1, dmg: 70, rng: 8, dur: 150, cd: 1, d: 'Da vicino colpisce più zombie insieme. Rumorosissimo' },
  mitra: { n: 'Mitra', slot: 'mano', gun: 1, dmg: 24, rng: 11, dur: 200, cd: .16, d: 'Spara a raffica: consuma munizioni in fretta' },
  revolver: { n: 'Revolver', slot: 'mano', gun: 1, dmg: 85, rng: 12, dur: 240, cd: .8, d: 'Lento ma preciso, un colpo pesante' },
  cecchino: { n: 'Fucile di precisione', slot: 'mano', gun: 1, dmg: 180, rng: 26, dur: 120, cd: 1.6, d: 'Colpisce lontanissimo. Da fermo è quasi infallibile' },
  pala: { n: 'Pala', slot: 'mano', dmg: 22, rng: 2.1, dur: 200, d: 'Pesante e robusta. Si trova nei campi e nelle basi' },
  munizioni: { n: 'Munizioni', st: 30, d: 'Rare. Servono per tutte le armi da fuoco' },
  zaino: { n: 'Zaino', slot: 'zaino', bag: 8, d: '+8 posti' }, zainog: { n: 'Zaino grande', slot: 'zaino', bag: 16, d: '+16 posti' }
};
IT.braccialetto = { n: 'Il braccialetto di Lia', leg: 1, d: 'Cuoio consumato e un nodo fatto male. Non serve a niente, e non lo daresti via per niente al mondo.' };
IT.lingotto = { n: 'Lingotto di ferro', d: 'Si fa alla fornace: 2 rottami e 1 legno. Serve per armi e attrezzi di ferro' };
IT.spadaf = { n: 'Spada di ferro', slot: 'mano', dmg: 30, rng: 2.1, dur: 170, d: 'Forgiata col ferro della fornace' };
IT.tanicav = { n: 'Tanica vuota', st: 3, d: 'Riempila travasando la benzina da un\'auto' };
// pile come in Minecraft: 20 per quasi tutto, 1 per armi/attrezzi/vestiti, pochi per i pezzi d'auto
for (const k in IT) { const it = IT[k]; if (it.slot || it.book || k === 'canna') it.st = 1; else if (k === 'ruota') it.st = 4; else if (k === 'batteria') it.st = 2; else if (k === 'tanica' || k === 'tanicav') it.st = 3; else if (k !== 'chiodi' && k !== 'munizioni') it.st = Math.max(20, it.st || 1); else it.st = Math.max(40, it.st); }
const FLAV = {"coltello": ["Piccolo, affilato e regalato di nascosto. Il più bel regalo che tu abbia mai ricevuto.", ""], "legno": ["Ha battuto ogni tecnologia moderna nella costruzione di capanne dal 10.000 a.C. a oggi.", "Materiale da costruzione"], "pietra": ["Non fa domande, non si lamenta e non si trasforma in zombie. L'amica ideale.", "Materiale da costruzione"], "metallo": ["Pezzi di qualcosa che una volta era importante. Adesso lo è ancora di più.", "Si lavora al banco"], "stoffa": ["Ex tende, ex magliette, ex calzini. Meglio non chiedere quali.", "Per bende, zaini e armi"], "chiodi": ["Piccoli, appuntiti e sempre finiti proprio quando servono.", "Si fanno al banco con i rottami"], "smartwatch": ["Conta ancora i passi. Peccato che l'obiettivo giornaliero ora sia «non morire».", "LEGGENDARIO · Al polso: minimappa, avvisi e 3 punti da segnare. Va a pile"], "pile": ["Energia in scatola. Leccarle per sentire se sono cariche è sconsigliato, ma comprensibile.", "Ricaricano lo smartwatch"], "bacche": ["Probabilmente commestibili. Il «probabilmente» fa parte del sapore.", ""], "cibo": ["Scaduta nel 2019. Il sapore è rimasto fedele alla linea: discutibile.", ""], "carne": ["Fresca di caccia. Mangiarla cruda è da veri duri. E da veri ricoverati.", "Cuocila al fuoco"], "carnecotta": ["Profumo di grigliata della domenica. Per un attimo dimentichi l'apocalisse.", ""], "acqua": ["L'unica cosa che nel mondo di prima costava meno di adesso.", ""], "bende": ["Rimedio universale per tagli, graffi e cuori spezzati. Più o meno.", ""], "medkit": ["Contiene tutto il necessario per rimetterti in piedi, tranne un medico.", ""], "ascia": ["Una pietra legata a un bastone. Gli uomini delle caverne sarebbero fieri di te.", "Taglia gli alberi"], "piccone": ["Per scavare la pietra. Nessuno ti giudicherà se lo usi anche per altro.", "Scava la pietra"], "lancia": ["Tiene gli zombie a distanza di sicurezza. La distanza di sicurezza è di circa due metri.", "Colpisce da lontano"], "mazza": ["Ha visto partite migliori. E crani peggiori.", ""], "asciaf": ["Ferro vero. Gli alberi tremano. Anche gli zombie, ma per altri motivi.", "Taglia gli alberi"], "chiodata": ["Una mazza da baseball con un po' di carattere in più. Parecchio carattere.", ""], "machete": ["Taglia la giungla, le corde e qualsiasi discussione.", ""], "spranga": ["Apre porte, casse e teste. Il vero passe-partout dell'apocalisse.", "Quasi non si rompe"], "cappello": ["Protegge dal sole e, in teoria, da un morso in testa. In teoria.", ""], "elmetto": ["Testato contro le schegge. Ora testato contro i denti.", ""], "giacca": ["Spalline anni '80 e tasche ovunque. Gli zombie odiano lo stile, mordono meno.", ""], "giubbotto": ["Fermava i proiettili. Ora ferma i morsi e ti fa sembrare uno importante.", ""], "jeans": ["Il denim sopravvive a tutto. Anche alla fine del mondo.", ""], "scarponi": ["Comodi, robusti e silenziosi. Gli zombie non ti sentiranno arrivare.", "Passi più silenziosi"], "picconef": ["Scava il triplo della pietra. Per chi ha ambizioni edilizie.", "Scava la pietra"], "pistola": ["Fa un rumore che si sente fino al paese vicino. E infatti arrivano tutti.", "Attira gli zombie da lontano"], "fucile": ["Ogni colpo è anche un invito a cena per tutti gli zombie nel raggio di un chilometro.", "Attira gli zombie da lontanissimo"], "munizioni": ["Rare come la gentilezza. Contale prima di sparare.", "Per pistola e fucile"], "zaino": ["Più posti per più roba: la regola d'oro del sopravvissuto.", ""], "zainog": ["Ci sta dentro mezza casa. Anche il lavandino, se ti impegni.", ""]};
for (const k in FLAV) if (IT[k]) { IT[k].f = FLAV[k][0]; IT[k].x = FLAV[k][1]; }
function statLine(id, s) { const it = IT[id], u = it.use || {}, P = [];
  if (it.x) P.push(it.x); if (u.hun) P.push('+' + u.hun + ' fame'); if (u.thi) P.push('+' + u.thi + ' sete'); if (u.hp) P.push((u.hp > 0 ? '+' : '') + u.hp + ' vita');
  if (it.arm) P.push('armatura +' + it.arm); if (it.bag) P.push('+' + it.bag + ' posti'); if (it.dmg) P.push('danno ' + it.dmg); if (it.dur && s) P.push('usura ' + s.d + '/' + it.dur); return P.join(' · '); }

const EQS = [['testa', 'Testa'], ['corpo', 'Corpo'], ['gambe', 'Gambe'], ['piedi', 'Piedi'], ['mano', 'Mano'], ['zaino', 'Zaino'], ['polso', 'Polso']];
const RECIPES = [
  { id: 'ascia', c: { legno: 3, pietra: 3 } }, { id: 'piccone', c: { legno: 3, pietra: 4 } }, { id: 'lancia', c: { legno: 4, pietra: 1, stoffa: 1 } },
  { id: 'torcia', c: { legno: 1, stoffa: 1 }, n: 2 }, { id: 'bende', c: { stoffa: 2 } }, { id: 'zaino', c: { stoffa: 6, legno: 2 } },
  { id: 'chiodi', c: { metallo: 1 }, n: 5, bench: 1 }, { id: 'asciaf', c: { legno: 2, lingotto: 2 }, bench: 1 }, { id: 'picconef', c: { legno: 2, lingotto: 3 }, bench: 1 }, { id: 'spadaf', c: { legno: 1, lingotto: 3 }, bench: 1 }, { id: 'chiodata', c: { legno: 4, chiodi: 6, stoffa: 1 }, bench: 1 },
  { id: 'medkit', c: { bende: 2, acqua: 1 }, bench: 1 }, { id: 'zainog', c: { stoffa: 12, metallo: 2, chiodi: 4 }, bench: 1 },
  { id: 'stufato', c: { carne: 1, bacche: 2, acqua: 1 }, fire: 1, book: 'cucina' }, { id: 'canna', c: { legno: 2, stoffa: 1, chiodi: 1 }, book: 'pesca' },
  { id: 'katana', c: { lingotto: 3, legno: 1, stoffa: 1 }, bench: 1, book: 'fabbro' }, { id: 'elmetto', c: { lingotto: 2, stoffa: 1 }, bench: 1, book: 'fabbro' }, { id: 'giubbotto', c: { lingotto: 4, stoffa: 4, chiodi: 4 }, bench: 1, book: 'fabbro' }
];
const PIECES = {
  falo: { n: 'Falò', c: { legno: 5, pietra: 3 }, hp: 999, d: 'Luce, cure; gli zombie lo evitano' },
  torcia: { n: 'Torcia a terra', c: { torcia: 1 }, hp: 999, d: 'Luce che non si spegne: qui intorno non nascono zombie' },
  banco: { n: 'Banco da lavoro', c: { legno: 10, pietra: 6 }, hp: 999, d: 'Sblocca muri, porte e armi migliori' },
  muro: { n: 'Muro di pali', c: { legno: 4, chiodi: 2 }, hp: 140, d: 'Blocca gli zombie', bench: 1, grid: 'edge' },
  porta: { n: 'Porta', c: { legno: 5, chiodi: 4, metallo: 1 }, hp: 170, d: 'Tu passi, loro no', bench: 1, grid: 'edge' },
  pavimento: { n: 'Pavimento', c: { legno: 3, chiodi: 1 }, hp: 999, d: 'Per una base ordinata', bench: 1, grid: 'cell' },
  cassa: { n: 'Baule', c: { legno: 8, chiodi: 4 }, hp: 999, d: 'Il tuo baule: 16 posti, la roba resta al sicuro', bench: 1 },
  bandiera: { n: 'Bandiera della comunità', c: { legno: 6, stoffa: 3 }, hp: 999, d: 'Fonda qui la tua comunità (una sola)' },
  fornace: { n: 'Fornace', c: { pietra: 12, legno: 4 }, hp: 999, d: 'Fonde i rottami in lingotti di ferro' },
  murop: { n: 'Muro di pietra', c: { pietra: 8, legno: 1 }, hp: 320, d: 'Il muro più robusto', bench: 1, grid: 'edge' },
  finestra: { n: 'Muro con finestra', c: { legno: 5, chiodi: 2 }, hp: 120, d: 'Vedi fuori, gli zombie non entrano', bench: 1, grid: 'edge' },
  portaf: { n: 'Porta di ferro', c: { lingotto: 3, legno: 2 }, hp: 420, d: 'Tu passi, loro proprio no', bench: 1, grid: 'edge' },
  recinto: { n: 'Staccionata', c: { legno: 2 }, hp: 60, d: 'Bassa: si scavalca, rallenta gli zombie', grid: 'edge' },
  pavimp: { n: 'Pavimento di pietra', c: { pietra: 4 }, hp: 999, d: 'Pavimento robusto', grid: 'cell' },
  tetto: { n: 'Tetto', c: { legno: 4, chiodi: 2 }, hp: 999, d: 'Copre 2x2 metri: la tua base diventa una casa', bench: 1, grid: 'cell' },
  letto: { n: 'Letto', c: { legno: 6, stoffa: 2 }, hp: 999, d: 'Dormi, salta la notte e rinasci qui', bench: 1 },
  sacco: { n: 'Sacco a pelo', c: { stoffa: 5 }, hp: 999, d: 'Dormi anche lontano da casa e rinasci qui' },
  punte: { n: 'Trappola a punte', c: { legno: 4, chiodi: 3 }, hp: 999, d: 'Ferisce e rallenta gli zombie che ci passano', book: 'trappole' },
  lattine: { n: 'Allarme di lattine', c: { metallo: 1, stoffa: 1, chiodi: 1 }, hp: 999, d: 'Suona quando qualcosa si avvicina', book: 'trappole' },
  orto: { n: 'Orto', c: { legno: 4, pietra: 2, bacche: 3 }, hp: 999, d: 'Ogni mezza giornata: bacche e verdure', book: 'orto' },
  tavolo: { n: 'Tavolo del sopravvissuto', c: { legno: 8, pietra: 4, stoffa: 3, metallo: 2 }, hp: 999, d: 'Spendi i livelli per migliorare le abilità', bench: 1 }
};
const LOOT = {
  cv: { n: 'Cassa verde', empty: .08, t: [['cibo', 1, 2, .75], ['acqua', 1, 2, .7], ['bacche', 2, 4, .25], ['bende', 1, 1, .3], ['stoffa', 1, 2, .3]] },
  cg: { n: 'Cassa verde grande', empty: .05, t: [['legno', 2, 4, .6], ['stoffa', 1, 3, .65], ['metallo', 1, 3, .5], ['chiodi', 2, 6, .5], ['giacca', 1, 1, .12], ['jeans', 1, 1, .12], ['cappello', 1, 1, .1], ['scarponi', 1, 1, .08], ['zaino', 1, 1, .07], ['pile', 1, 1, .12]] },
  cr: { n: 'Cassa rossa', empty: .05, t: [['revolver', 1, 1, .04], ['bende', 1, 3, .75], ['medkit', 1, 1, .3], ['munizioni', 2, 6, .3], ['acqua', 1, 1, .3], ['coltello', 1, 1, .08], ['mazza', 1, 1, .06], ['pistola', 1, 1, .04], ['elmetto', 1, 1, .06]] },
  auto: { n: 'Bagagliaio', empty: .25, t: [['metallo', 1, 3, .9], ['stoffa', 1, 2, .5], ['acqua', 1, 1, .35], ['cibo', 1, 1, .25], ['chiodi', 2, 6, .25], ['bende', 1, 1, .12], ['mazza', 1, 1, .05], ['scarponi', 1, 1, .04], ['munizioni', 2, 5, .06], ['pistola', 1, 1, .012], ['spranga', 1, 1, .05], ['pile', 1, 2, .14], ['tanica', 1, 1, .08], ['ruota', 1, 1, .1]] },
  crate: { n: 'Cassa abbandonata', empty: .1, t: [['legno', 2, 4, .7], ['stoffa', 1, 2, .6], ['metallo', 1, 2, .45], ['chiodi', 2, 5, .35], ['cibo', 1, 1, .35]] },
  frigo: { n: 'Frigorifero', empty: .4, t: [['cibo', 1, 2, .6], ['acqua', 1, 2, .55], ['bacche', 2, 4, .2]] },
  credenza: { n: 'Credenza', empty: .35, t: [['cibo', 1, 3, .55], ['stoffa', 1, 2, .3], ['chiodi', 2, 5, .25], ['acqua', 1, 1, .2]] },
  armadio: { n: 'Armadio', empty: .3, t: [['stoffa', 1, 3, .7], ['giacca', 1, 1, .14], ['cappello', 1, 1, .12], ['jeans', 1, 1, .12], ['scarponi', 1, 1, .08], ['zaino', 1, 1, .07]] },
  comodino: { n: 'Comodino', empty: .45, t: [['bende', 1, 1, .35], ['chiodi', 1, 4, .3], ['acqua', 1, 1, .25], ['medkit', 1, 1, .04], ['munizioni', 2, 4, .06], ['pistola', 1, 1, .015]] },
  libreria: { n: 'Libreria', empty: .5, t: [['stoffa', 1, 1, .4], ['chiodi', 2, 4, .3], ['metallo', 1, 1, .25], ['legno', 1, 2, .3]] },
  lavabo: { n: 'Mobiletto del bagno', empty: .35, t: [['bende', 1, 2, .55], ['medkit', 1, 1, .1], ['acqua', 1, 1, .2]] },
  campeggio: { n: 'Cassa del campeggio', empty: .1, t: [['cibo', 1, 3, .7], ['acqua', 1, 2, .6], ['stoffa', 1, 3, .5], ['bende', 1, 2, .35], ['pile', 1, 2, .25], ['zaino', 1, 1, .06], ['ascia', 1, 1, .08]] },
  chiesa: { n: 'Dietro l\'altare', empty: .1, t: [['bende', 1, 3, .6], ['acqua', 1, 2, .5], ['cibo', 1, 2, .5], ['medkit', 1, 1, .2], ['stoffa', 1, 2, .4], ['munizioni', 2, 6, .15]] },
  antenna: { n: 'Quadro elettrico', empty: .1, t: [['pile', 1, 3, .7], ['metallo', 2, 4, .6], ['chiodi', 2, 6, .4], ['spranga', 1, 1, .12], ['munizioni', 2, 5, .1]] },
  barca: { n: 'Barca', empty: .1, t: [['cibo', 1, 3, .6], ['acqua', 1, 3, .6], ['stoffa', 1, 2, .4], ['chiodi', 2, 5, .3], ['pistola', 1, 1, .05], ['munizioni', 2, 5, .15]] },
  frutteto: { n: 'Cassetta di frutta', empty: .05, t: [['bacche', 3, 7, .9], ['cibo', 1, 2, .35], ['acqua', 1, 1, .25]] },
  bandit: { n: 'Bandito', empty: 0, t: [['cibo', 1, 3, .7], ['acqua', 1, 2, .6], ['bende', 1, 2, .45], ['chiodi', 3, 8, .4], ['metallo', 1, 3, .4], ['medkit', 1, 1, .15], ['giacca', 1, 1, .12], ['elmetto', 1, 1, .06], ['munizioni', 3, 8, .3], ['pistola', 1, 1, .07]] },
  npc: { n: 'Sopravvissuto', empty: .2, t: [['cibo', 1, 1, .4], ['acqua', 1, 1, .4], ['stoffa', 1, 2, .4]] },
  airdrop: { n: 'Rifornimenti', empty: 0, t: [['mitra', 1, 1, .12], ['pompa', 1, 1, .12], ['pile', 2, 4, .6], ['munizioni', 6, 16, .8], ['pistola', 1, 1, .25], ['fucile', 1, 1, .15], ['medkit', 1, 2, .6], ['cibo', 2, 4, .7], ['acqua', 2, 4, .7], ['giubbotto', 1, 1, .2], ['elmetto', 1, 1, .25], ['zainog', 1, 1, .12], ['machete', 1, 1, .15], ['metallo', 3, 6, .4]] },
  zombie: { n: 'Zombie', empty: .45, t: [['stoffa', 1, 2, .5], ['cibo', 1, 1, .2], ['bende', 1, 1, .12], ['acqua', 1, 1, .12], ['chiodi', 1, 3, .15], ['cappello', 1, 1, .03], ['mazza', 1, 1, .02], ['pile', 1, 1, .06]] },
  super: { n: 'Scaffale del supermercato', empty: .12, t: [['cibo', 1, 4, .8], ['acqua', 1, 3, .7], ['bacche', 2, 5, .3], ['bende', 1, 2, .2], ['stoffa', 1, 2, .2]] },
  ambulanza: { n: 'Ambulanza', empty: .1, t: [['bende', 1, 3, .85], ['medkit', 1, 1, .4], ['acqua', 1, 2, .35], ['stoffa', 1, 2, .3]] },
  volante: { n: 'Auto della polizia', empty: .2, t: [['munizioni', 2, 8, .5], ['pistola', 1, 1, .08], ['bende', 1, 1, .3], ['acqua', 1, 1, .25], ['metallo', 1, 2, .4]] },
  farmacia: { n: 'Scaffale della farmacia', empty: .15, t: [['bende', 1, 3, .8], ['medkit', 1, 1, .35], ['acqua', 1, 2, .3]] },
  polizia: { n: 'Armadietto della polizia', empty: .15, t: [['munizioni', 3, 10, .55], ['pistola', 1, 1, .12], ['elmetto', 1, 1, .18], ['giubbotto', 1, 1, .1], ['bende', 1, 2, .3], ['scarponi', 1, 1, .12]] },
  ferramenta: { n: 'Scaffale della ferramenta', empty: .1, t: [['pile', 1, 3, .35], ['chiodi', 5, 15, .8], ['metallo', 2, 5, .7], ['legno', 2, 5, .4], ['asciaf', 1, 1, .08], ['picconef', 1, 1, .08], ['machete', 1, 1, .1], ['spranga', 1, 1, .12]] },
  fattoria: { n: 'Dispensa della fattoria', empty: .2, t: [['cibo', 1, 3, .6], ['bacche', 3, 6, .5], ['acqua', 1, 2, .45], ['stoffa', 1, 3, .4], ['legno', 2, 4, .4], ['scarponi', 1, 1, .08]] },
  benzina: { n: 'Scaffale del distributore', empty: .2, t: [['cibo', 1, 3, .6], ['acqua', 1, 3, .6], ['pile', 1, 2, .3], ['stoffa', 1, 2, .2], ['bende', 1, 1, .2], ['tanica', 1, 2, .45], ['batteria', 1, 1, .1]] },
  motel: { n: 'Armadio del motel', empty: .3, t: [['stoffa', 1, 3, .5], ['bende', 1, 2, .3], ['acqua', 1, 2, .3], ['zaino', 1, 1, .06], ['munizioni', 2, 5, .1], ['pistola', 1, 1, .03], ['giacca', 1, 1, .1]] },
  militare: { n: 'Cassa militare', empty: .05, t: [['mitra', 1, 1, .06], ['pompa', 1, 1, .07], ['cecchino', 1, 1, .03], ['munizioni', 5, 15, .75], ['fucile', 1, 1, .12], ['machete', 1, 1, .15], ['pistola', 1, 1, .2], ['giubbotto', 1, 1, .2], ['elmetto', 1, 1, .25], ['medkit', 1, 2, .35], ['zainog', 1, 1, .08], ['tanica', 1, 1, .2]] },
  bunker: { n: 'Scorte del bunker', empty: .05, t: [['cibo', 2, 5, .8], ['acqua', 2, 5, .8], ['medkit', 1, 2, .4], ['munizioni', 4, 10, .5], ['zainog', 1, 1, .15], ['fucile', 1, 1, .06]] },
  garage: { n: 'Scaffale', empty: .25, t: [['pala', 1, 1, .08], ['metallo', 1, 3, .6], ['chiodi', 3, 8, .5], ['legno', 1, 3, .4], ['elmetto', 1, 1, .05], ['giubbotto', 1, 1, .03], ['munizioni', 2, 6, .1], ['fucile', 1, 1, .015], ['spranga', 1, 1, .08], ['machete', 1, 1, .05], ['ruota', 1, 1, .25], ['batteria', 1, 1, .15], ['tanica', 1, 1, .2]] }
};

/* ================= STATO ================= */
let G = null;
let VR = 1; // raggio di chunk visibili (1 = 3x3, 2 = 5x5)
const S = { sneak: false, search: null, build: null, hold: false, cd: 0, sw: 0, hurt: 0, walk: 0, noiseT: 0, paused: true, dead: false, joy: { x: 0, y: 0 }, keys: {}, uiT: 0, mapT: 0, saveT: 0, ctx: null, yaw: .75, inside: null, spawnT: 0 };
function newG(mode) {
  const g = { mode: mode || 'libera', marks: [], v: 2, cyc: CYC, seed: (Math.random() * 1e9) | 0, t: 20, bid: 1, p: { x: 6, z: 6, rot: PI, hp: 100, hun: 85, thi: 80 }, inv: [], eq: { testa: null, corpo: null, gambe: null, piedi: null, mano: null, zaino: null, polso: null }, cont: {}, taken: {}, builds: [], kills: 0, loots: 0, npcGone: {}, followers: [], xp: 0, lvl: 0, sk: {} };
  g.inv = Array(8).fill(null); g.inv[0] = { id: 'bacche', n: 3 }; g.inv[1] = { id: 'acqua', n: 1 };
  g.p.x = ROCCA.P0[0]; g.p.z = ROCCA.P0[1]; g.tut = { s: 0, ask: 1 };
  return g;
}

/* ================= INVENTARIO ================= */
const capacity = () => 8 + (G.eq.zaino ? IT[G.eq.zaino.id].bag : 0);
function fitInv() { const c = capacity(); while (G.inv.length < c) G.inv.push(null); }
const mkItem = (id, n) => { const o = { id, n }; if (IT[id].dur) o.d = IT[id].dur; return o; };
function addTo(arr, id, n, cap) {
  const st = IT[id].st;
  if (st > 1) for (const s of arr) if (s && s.id === id && s.n < st) { const k = Math.min(n, st - s.n); s.n += k; n -= k; if (!n) return 0; }
  for (let i = 0; i < cap && n > 0; i++) if (!arr[i]) { const k = Math.min(n, st); arr[i] = mkItem(id, k); n -= k; }
  return n;
}
const addItem = (id, n) => { if (IT[id] && IT[id].book) { learnBook(IT[id].book); return 0; } const left = addTo(G.inv, id, n, capacity()); if (left < n) discover(id); return left; };
// scoperte: una ricetta compare quando hai visto tutti i suoi ingredienti
function recipeKnown(c) { G.seen = G.seen || {}; return Object.keys(c).every(k => G.seen[k]); }
function discover(id) {
  if (!G) return; G.seen = G.seen || {}; if (G.seen[id]) return; G.seen[id] = 1;
  const news = []; G.newIds = G.newIds || {}; for (const r of RECIPES) if (Object.keys(r.c).includes(id) && recipeKnown(r.c)) { news.push(IT[r.id].n); G.newIds[r.id] = 1; } for (const k in PIECES) if (Object.keys(PIECES[k].c).includes(id) && recipeKnown(PIECES[k].c)) { news.push(PIECES[k].n); G.newIds[k] = 1; }
  if (news.length) { G.newR = (G.newR || 0) + news.length; setTimeout(() => { toast('Nuova ricetta: ' + news.slice(0, 2).join(', ') + (news.length > 2 ? ' e altre ' + (news.length - 2) : ''), '#9fe36a'); SFX.pickup(); }, 400); }
}
const count = id => G.inv.reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0);
function take(id, n) { for (let i = G.inv.length - 1; i >= 0 && n > 0; i--) { const s = G.inv[i]; if (s && s.id === id) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) G.inv[i] = null; } } }
const hasAll = c => Object.entries(c).every(([k, v]) => count(k) >= v);
const armor = () => EQS.reduce((a, [k]) => a + (G.eq[k] && IT[G.eq[k].id].arm || 0), 0);
const weapon = () => G.eq.mano ? IT[G.eq.mano.id] : null;
/* ================= ESPERIENZA E ABILITÀ ================= */
const SKILLS = [
  ['corsa', 'Corsa', 'Ti muovi più veloce', '+7% velocità'],
  ['resistenza', 'Resistenza', 'Fame e sete calano più piano', '-10% fame e sete'],
  ['furtivita', 'Furtività', 'Fai meno rumore', '-12% rumore'],
  ['forza', 'Forza', 'Colpisci più forte', '+12% danno'],
  ['robustezza', 'Robustezza', 'Subisci meno danni', '-7% danni subiti'],
  ['saccheggio', 'Saccheggio', 'Frughi più in fretta e trovi di più', '-12% tempo, meno casse vuote'],
  ['artigiano', 'Artigiano', 'Gli attrezzi durano di più', '+15% durata']
];
const SKMAX = 5;
const sk = k => (G && G.sk && G.sk[k]) || 0;
const xpNeed = L => 14 + L * 7;
function gainXP(n, x, z) {
  if (!G || S.dead) return; if (partyHas('insegnante')) n = Math.round(n * 1.15 + .3); G.xp = (G.xp || 0) + n;
  if (n >= 3 && x !== undefined) { S.xpAcc = (S.xpAcc || 0) + n; S.xpT = 2.2; } // l'XP compare tutta insieme a fine scontro
  let up = false; while (G.xp >= xpNeed(G.lvl || 0)) { G.xp -= xpNeed(G.lvl || 0); G.lvl = (G.lvl || 0) + 1; up = true; }
  if (up) { SFX.levelup(); toast('Livello ' + G.lvl + '! Spendilo al Tavolo del sopravvissuto', '#9fe36a'); }
  xpBar();
}
function xpBar() { if (!G) return; const e = $('xp'); e.firstChild.style.width = Math.min(100, (G.xp || 0) / xpNeed(G.lvl || 0) * 100) + '%'; e.lastChild.textContent = G.lvl || 0; e.lastChild.hidden = !G.lvl; }
const takenMul = () => (1 - Math.min(.6, armor() / 100)) * (1 - .07 * sk('robustezza')) * (G && G.mode === 'estrema' ? 1.25 : 1);
function wear() { const w = G.eq.mano; if (!w) return; if (partyHas('meccanico') && RND() < .5) return; if (RND() < .15 * sk('artigiano')) return; w.d--; if (w.d <= 0) { toast(IT[w.id].n + ' si è rotta!', '#ff6a5a'); G.eq.mano = null; refreshHero(); } }

/* ================= RENDERER ================= */
const cv = $('c'), ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
ren.setPixelRatio(Math.min(1.6, devicePixelRatio || 1)); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping;
// atmosfera da apocalisse: colori un po' spenti e polverosi, su tutto il mondo 3D (l'interfaccia resta com'è)
const STYLE = (() => { try { const q = location.search; if (/stile=crudo/.test(q)) localStorage.setItem('zmStyle', 'grim'); if (/stile=cartoon/.test(q)) localStorage.setItem('zmStyle', 'cartoon'); if (/stile=(nuovo|fn)/.test(q)) localStorage.removeItem('zmStyle'); return localStorage.getItem('zmStyle') || 'fn'; } catch (e) { return 'fn'; } })();
const GRIM = STYLE === 'grim', FN = STYLE === 'fn', SMOOTH = GRIM || FN, HFD = GRIM ? 'assets/hf/' : 'assets/fn/'; // FN: 3D stilizzato pulito e colorato (stile predefinito)
// stile crudo: teste un po' più piccole, proporzioni meno da cartone
if (SMOOTH) { const U0 = T.AnimationMixer.prototype.update; T.AnimationMixer.prototype.update = function (dt) { const r = U0.call(this, dt), h = this._root && this._root.userData && this._root.userData.head; if (h) h.scale.setScalar(.76); return r; }; }
T.ShaderChunk.tonemapping_fragment = T.ShaderChunk.tonemapping_fragment + (FN ? `
#if defined( TONE_MAPPING )
{ float lum = dot( gl_FragColor.rgb, vec3( 0.299, 0.587, 0.114 ) );
  gl_FragColor.rgb = mix( vec3( lum ), gl_FragColor.rgb, 1.16 );
  gl_FragColor.rgb *= mix( vec3( 0.94, 0.98, 1.06 ), vec3( 1.04, 1.0, 0.95 ), smoothstep( 0.1, 0.7, lum ) );
  gl_FragColor.rgb = ( gl_FragColor.rgb - 0.5 ) * 1.05 + 0.5; }
#endif` : GRIM ? `
#if defined( TONE_MAPPING )
{ float lum = dot( gl_FragColor.rgb, vec3( 0.299, 0.587, 0.114 ) );
  gl_FragColor.rgb = mix( vec3( lum ), gl_FragColor.rgb, 0.62 );
  gl_FragColor.rgb *= mix( vec3( 0.86, 0.92, 1.0 ), vec3( 1.1, 0.97, 0.8 ), smoothstep( 0.05, 0.6, lum ) );
  gl_FragColor.rgb = ( gl_FragColor.rgb - 0.45 ) * 1.1 + 0.45; }
#endif` : `
#if defined( TONE_MAPPING )
{ float lum = dot( gl_FragColor.rgb, vec3( 0.299, 0.587, 0.114 ) );
  gl_FragColor.rgb = mix( vec3( lum ), gl_FragColor.rgb, 0.74 );
  gl_FragColor.rgb *= vec3( 1.04, 0.99, 0.88 );
  gl_FragColor.rgb = ( gl_FragColor.rgb - 0.5 ) * 1.06 + 0.5; }
#endif`);
if (GRIM) { const v = document.createElement('div'); v.id = 'vign'; v.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 45%,rgba(10,12,8,.55) 100%)'; cv.after(v); }
const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .5, 160);
const L = c => new T.Color(c).convertSRGBToLinear();
scene.fog = new T.Fog(L('#c4bda4'), 26, 64);
/* ===== stile cartoon: materiali "toon" a gradini ===== */
const TOON = true;
// stile "crudo" (prova): stessi modelli, ma luce realistica morbida invece dei gradini cartoon
if (SMOOTH) { const Std = T.MeshStandardMaterial, RG = GRIM ? .92 : .78; T.MeshToonMaterial = class extends Std { constructor(p) { p = Object.assign({ roughness: RG, metalness: 0 }, p || {}); delete p.gradientMap; super(p); } }; }
// modelli compatti: scarica il .glb.gz (5 volte più leggero), lo scompatta nel browser; se qualcosa va storto usa il vecchio .json
const ASSETV = 'm1';
(() => {
  const L0 = T.GLTFLoader.prototype.load, canGz = typeof DecompressionStream === 'function';
  T.GLTFLoader.prototype.load = function (url, onLoad, onProg, onErr) {
    const old = () => L0.call(this, url, onLoad, onProg, onErr);
    if (!/^assets\/.*\.json$/.test(url) || url.endsWith('anims.json')) return old();
    const path = url.slice(0, url.lastIndexOf('/') + 1);
    fetch(url.replace(/\.json$/, '.glb.gz') + '?v=' + ASSETV).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(buf => {
      const h = new Uint8Array(buf, 0, 2);
      if (h[0] === 0x1f && h[1] === 0x8b) { if (!canGz) throw 0; return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
      return buf; // il server l'ha già scompattato
    }).then(buf => this.parse(buf, path, onLoad, () => old())).catch(() => old());
  };
})();
const GRAD = (() => { const d = new Uint8Array([70, 70, 70, 150, 150, 150, 230, 230, 230, 255, 255, 255]); const t = new T.DataTexture(d, 4, 1, T.RGBFormat); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })();
function SM(o) { if (!TOON) return new T.MeshStandardMaterial(o); const p = Object.assign({}, o); for (const k of ['roughness', 'metalness', 'flatShading', 'normalMap', 'normalScale', 'envMap']) delete p[k]; p.gradientMap = GRAD; return new T.MeshToonMaterial(p); }
function toonify(root) { if (!TOON) return; root.traverse(o => { if (!o.isMesh) return; const conv = m => { const n = new T.MeshToonMaterial({ color: m.color, map: m.map, gradientMap: GRAD, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, vertexColors: m.vertexColors }); n.skinning = !!o.isSkinnedMesh; n.name = m.name; return n; }; o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); }); }
const VM = SM({ vertexColors: true, flatShading: true, roughness: .9 });
const WATER = SM({ color: L('#2c4e4a'), transparent: true, opacity: .9, roughness: .08, metalness: .3 });
const GHOST_OK = new T.MeshBasicMaterial({ color: '#7dff6a', transparent: true, opacity: .45 }), GHOST_NO = new T.MeshBasicMaterial({ color: '#ff4a3a', transparent: true, opacity: .45 });

/* ================= GEOMETRIE ================= */
const V3 = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), M4 = new T.Matrix4(), SC = new T.Vector3();
function part(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  M4.compose(V3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), SC.set(sx, sy, sz)); g.applyMatrix4(M4);
  const c = L(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
}
function merge(parts) {
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const g of parts) { P.set(g.attributes.position.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const Bx = (w, h, d) => new T.BoxGeometry(w, h, d), Cy = (a, b, h, s = 7) => new T.CylinderGeometry(a, b, h, s), Co = (r, h, s = 7) => new T.ConeGeometry(r, h, s), Ic = r => new T.IcosahedronGeometry(r, 0);
/* ===== CASSE RICONOSCIBILI: le uniche cose che si aprono (verde, verde grande, rossa) ===== */
const CRATE = {}, CRN = { v: 'Cassa verde', g: 'Cassa verde grande', r: 'Cassa rossa' };
function crateGeo(t) {
  if (CRATE[t]) return CRATE[t];
  const [w, h, d, col, dk, lt] = t === 'g' ? [1.15, .74, .74, '#3f9a3c', '#23592a', '#6cc25e'] : t === 'r' ? [.9, .62, .62, '#d23a2e', '#7a1d18', '#ff6a52'] : [.72, .5, .52, '#45ab42', '#23592a', '#6cc25e'];
  const bh = h - .13, B = [], Lp = [];
  B.push(part(Bx(w, bh, d), col, 0, bh / 2, 0));
  B.push(part(Bx(w + .05, .09, d + .05), dk, 0, .045, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.push(part(Bx(.09, bh + .01, .09), dk, sx * (w / 2 - .02), bh / 2, sz * (d / 2 - .02)));
  B.push(part(Bx(w - .1, .045, d + .03), dk, 0, bh * .52, 0));
  for (const sz of [-1, 1]) B.push(part(Bx(w * .5, .06, .02), lt, 0, bh * .3, sz * (d / 2 + .012)));
  if (t === 'r') for (const sz of [-1, 1]) { B.push(part(Bx(.2, .06, .02), '#fff3e6', 0, bh * .3, sz * (d / 2 + .02))); B.push(part(Bx(.06, .2, .02), '#fff3e6', 0, bh * .3, sz * (d / 2 + .02))); }
  B.push(part(Bx(.16, .17, .05), '#f2c230', 0, bh - .08, d / 2 + .02));
  B.push(part(Bx(.05, .12, .12), '#2a2a26', -w / 2 - .03, bh * .62, 0)); B.push(part(Bx(.05, .12, .12), '#2a2a26', w / 2 + .03, bh * .62, 0));
  // coperchio: il perno sta sul bordo posteriore
  const ld = d + .06;
  Lp.push(part(Bx(w + .06, .13, ld), col, 0, .065, ld / 2));
  Lp.push(part(Bx(w + .08, .04, ld + .02), dk, 0, .02, ld / 2));
  Lp.push(part(Bx(w * .7, .03, ld * .55), lt, 0, .14, ld / 2));
  Lp.push(part(Bx(.16, .07, .05), '#f2c230', 0, .03, ld + .01));
  return CRATE[t] = { body: merge(B), lid: merge(Lp), w, d, h };
}
function crateMesh(t, open) {
  const C = crateGeo(t), grp = new T.Group(), b = new T.Mesh(C.body, VM), l = new T.Mesh(C.lid, VM);
  l.position.set(0, C.h - .13, -C.d / 2 - .03); b.castShadow = l.castShadow = true; b.receiveShadow = true;
  grp.add(b, l); grp.userData.lid = l; if (open) l.rotation.x = -1.95; return grp;
}
function placeCrate(par, x, z, ry, t, id) { const m = crateMesh(t, !!(id && G && G.cont[id])); m.position.set(x, 0, z); m.rotation.y = ry; par.add(m); return m; }
const CONTACT = {};
function contactMat(W, D) { const k = Math.round(W) + 'x' + Math.round(D); if (CONTACT[k]) return CONTACT[k];
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'), fw = W + 3, fd = D + 3, ix = 1.5 / fw * s, iz = 1.5 / fd * s, im = x.createImageData(s, s);
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const dx = Math.max(0, ix - i, i - (s - ix)) / ix, dz = Math.max(0, iz - j, j - (s - iz)) / iz, d = Math.hypot(dx, dz), inside = dx === 0 && dz === 0, a = inside ? 0 : Math.max(0, 1 - d) ** 1.6 * .5; im.data[(j * s + i) * 4 + 3] = a * 255; }
  x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c);
  return CONTACT[k] = new T.MeshBasicMaterial({ map: t, color: '#1a140e', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); }
const CRATE_OPEN = [];
function openCrate(c) { if (c.crate && c.crate.userData.lid && c.crate.userData.lid.rotation.x > -1.9 && !CRATE_OPEN.includes(c.crate)) CRATE_OPEN.push(c.crate); }
function crateTick(dt) { for (let i = CRATE_OPEN.length - 1; i >= 0; i--) { const l = CRATE_OPEN[i].userData.lid; l.rotation.x = Math.max(-1.95, l.rotation.x - dt * 7); if (l.rotation.x <= -1.95) CRATE_OPEN.splice(i, 1); } }
// che colore di cassa usa ogni tipo di bottino
const CRATE_OF = { cv: 'v', cg: 'g', cr: 'r', crate: 'g', garage: 'g', super: 'v', fattoria: 'v', benzina: 'v', motel: 'v', campeggio: 'v', frutteto: 'v', ferramenta: 'g', antenna: 'g', farmacia: 'r', polizia: 'r', militare: 'r', bunker: 'r', chiesa: 'r' };
function crateName(c) { const t = CRATE_OF[c.k]; return t ? CRN[t] : null; }
const GR = rng(99);
function rockGeo(v) {
  const g = new T.DodecahedronGeometry(1, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .78 + .4 * h01(Math.round(x * 50) + Math.round(z * 50) * 131, Math.round(y * 50), v + 3); p.setXYZ(i, x * k, y * k * .62, z * k); }
  return merge([part(g, ['#7b7b72', '#68695f', '#86847a'][v], 0, .3, 0)]);
}
function carGeo(col) {
  const ps = [part(Bx(4, .8, 1.9), col, 0, .75), part(Bx(2.1, .7, 1.7), col, -.3, 1.5), part(Bx(2.16, .46, 1.62), '#10161a', -.3, 1.52),
    part(Bx(.9, .06, .6), '#8a4a2a', 1.2, 1.16, .4), part(Bx(.7, .06, .5), '#8a4a2a', -1.5, .8, -.6), part(Bx(.1, .25, .35), '#ffe7a8', 2.02, .85, .6), part(Bx(.1, .25, .35), '#ffe7a8', 2.02, .85, -.6), part(Bx(.08, .2, 1.5), '#2a2a28', -2.02, .7, 0)];
  for (const [x, z] of [[1.3, 1], [-1.3, 1], [1.3, -1], [-1.3, -1]]) ps.push(part(Cy(.42, .42, .3, 10), '#1c1c1a', x, .4, z, PI / 2));
  return merge(ps);
}
/* --- texture fotografiche (Poly Haven, CC0) --- */
const TL = new T.TextureLoader();
function ldTex(name, srgb) { const t = TL.load('assets/tex/' + name + '.jpg'); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
const TEXN = { grass: 'aerial_grass_rock', forest: 'forrest_ground_01', mud: 'brown_mud_leaves_01', asphalt: 'asphalt_02', concrete: 'concrete_floor_worn_001', plaster: 'painted_plaster_wall', brick: 'red_brick_03', roof: 'clay_roof_tiles_02', laminate: 'laminate_floor_02', tiles: 'floor_tiles_06', planks: 'weathered_planks', woodgrey: 'wood_planks_grey', rust: 'rusty_metal_02' };
const TM = {};
const TOONCOL = { grass: '#9ccf5e', forest: '#78a84a', mud: '#a8a060', asphalt: '#6e6e76', concrete: '#bdb7aa', plaster: '#f4e8cf', brick: '#c96a4c', roof: '#cf5a3c', laminate: '#cc9e66', tiles: '#dedbd0', planks: '#b0804c', woodgrey: '#a09484', rust: '#c06a3a' };
// texture dipinte a mano (generate al volo): tolgono l'effetto "plastica/modellino" ai colori piatti
const PTEX = (() => {
  let sd = 1234567; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const mk = (s, fn) => { const c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'); fn(x, s); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  const base = (x, s, v) => { x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, 0, s, s); };
  const blot = (x, s, n, r0, r1, a0, a1, dark) => { for (let i = 0; i < n; i++) { const px = R() * s, py = R() * s, r = r0 + R() * (r1 - r0), gr = x.createRadialGradient(px, py, 0, px, py, r), a = (a0 + R() * (a1 - a0)) * .55; const col = dark ? `rgba(40,30,20,${a})` : `rgba(255,255,255,${a})`; gr.addColorStop(0, col); gr.addColorStop(1, dark ? 'rgba(40,30,20,0)' : 'rgba(255,255,255,0)'); x.fillStyle = gr; for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { x.save(); x.translate(ox, oy); x.fillRect(px - r, py - r, r * 2, r * 2); x.restore(); } } };
  const speck = (x, s, n, a, sz) => { for (let i = 0; i < n; i++) { const v = R() < .5 ? 0 : 255; x.fillStyle = `rgba(${v},${v},${v},${a * .5 * R()})`; x.fillRect(R() * s, R() * s, sz, sz); } };
  const crack = (x, s, n, a) => { x.strokeStyle = `rgba(30,22,16,${a * .6})`; x.lineWidth = 1.2; for (let i = 0; i < n; i++) { let px = R() * s, py = R() * s; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (R() - .5) * 22; py += R() * 16; x.lineTo(px, py); } x.stroke(); } };
  return {
    plaster: mk(256, (x, s) => { base(x, s, 236); blot(x, s, 26, 20, 70, .05, .14, true); blot(x, s, 14, 20, 60, .05, .12, false); speck(x, s, 900, .18, 2); crack(x, s, 3, .35);
      for (let i = 0; i < 7; i++) { const px = R() * s, w = 3 + R() * 6, gr = x.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, 'rgba(60,45,30,.14)'); gr.addColorStop(1, 'rgba(60,45,30,0)'); x.fillStyle = gr; x.fillRect(px, 0, w, s * (.3 + R() * .5)); } }),
    brick: mk(256, (x, s) => { base(x, s, 175); const rows = 8, bw = s / 3, bh = s / rows; for (let r = 0; r < rows; r++) for (let c = -1; c < 4; c++) { const ox = c * bw + (r % 2) * bw / 2, v = 222 + R() * 26 | 0; x.fillStyle = `rgb(${v},${v - 8 + R() * 10 | 0},${v - 14 + R() * 10 | 0})`; x.fillRect(ox + 3, r * bh + 3, bw - 6, bh - 6); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(ox + 3, r * bh + 3, bw - 6, 3); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(ox + 3, r * bh + bh - 6, bw - 6, 3); }
      blot(x, s, 12, 20, 60, .06, .16, true); speck(x, s, 600, .2, 2); }),
    roof: mk(256, (x, s) => { base(x, s, 222); const rows = 6, rh = s / rows; for (let r = 0; r < rows; r++) { const y = r * rh, gr = x.createLinearGradient(0, y, 0, y + rh); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.32)'); x.fillStyle = gr; x.fillRect(0, y, s, rh); const n = 5, tw = s / n; for (let c = 0; c <= n; c++) { const px = c * tw + (r % 2) * tw / 2; x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(px, y, 2, rh); }
        for (let c = 0; c < n; c++) if (R() < .25) { x.fillStyle = `rgba(${R() < .5 ? '40,30,20' : '255,255,255'},.12)`; x.fillRect(c * tw + (r % 2) * tw / 2 + 2, y, tw - 3, rh - 2); } }
      blot(x, s, 14, 25, 70, .08, .2, true); speck(x, s, 400, .2, 2); }),
    planks: mk(256, (x, s) => { base(x, s, 215); const n = 5, pw = s / n; for (let i = 0; i < n; i++) { const v = 200 + R() * 45 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i * pw + 2, 0, pw - 4, s); x.strokeStyle = 'rgba(60,40,20,.18)'; x.lineWidth = 1; for (let k = 0; k < 5; k++) { const ox = i * pw + 6 + R() * (pw - 12); x.beginPath(); x.moveTo(ox, 0); x.bezierCurveTo(ox + (R() - .5) * 10, s * .33, ox + (R() - .5) * 10, s * .66, ox, s); x.stroke(); } x.fillStyle = 'rgba(30,20,10,.45)'; x.fillRect(i * pw, 0, 2.5, s); const ky = R() * s; x.fillRect(i * pw + 2, ky, pw - 4, 2); x.fillStyle = 'rgba(30,20,10,.5)'; for (const yy of [ky - 12, ky + 12]) { x.beginPath(); x.arc(i * pw + 8, yy, 1.6, 0, 7); x.arc(i * pw + pw - 8, yy, 1.6, 0, 7); x.fill(); } } blot(x, s, 10, 20, 60, .06, .14, true); }),
    concrete: mk(256, (x, s) => { base(x, s, 228); blot(x, s, 30, 15, 60, .05, .14, true); speck(x, s, 1400, .22, 2); crack(x, s, 4, .3); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, 0, s, 2); x.fillRect(0, 0, 2, s); }),
    asphalt: mk(256, (x, s) => { base(x, s, 225); speck(x, s, 2600, .28, 2); blot(x, s, 18, 20, 70, .06, .14, true); crack(x, s, 5, .35); }),
    woodgrey: mk(256, (x, s) => { base(x, s, 220); const n = 4, ph = s / n; for (let i = 0; i < n; i++) { const v = 205 + R() * 40 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, i * ph + 2, s, ph - 4); x.fillStyle = 'rgba(30,20,10,.4)'; x.fillRect(0, i * ph, s, 2.5); x.strokeStyle = 'rgba(40,30,20,.15)'; for (let k = 0; k < 4; k++) { const oy = i * ph + 5 + R() * (ph - 10); x.beginPath(); x.moveTo(0, oy); x.bezierCurveTo(s * .3, oy + (R() - .5) * 8, s * .6, oy + (R() - .5) * 8, s, oy); x.stroke(); } } blot(x, s, 10, 20, 60, .06, .14, true); }),
    laminate: mk(256, (x, s) => { base(x, s, 225); const n = 4, ph = s / n; for (let i = 0; i < n; i++) { const off = R() * s; for (const ox of [off - s, off]) { x.fillStyle = 'rgba(40,25,10,.3)'; x.fillRect(ox, i * ph, 2, ph); } x.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},.06)`; x.fillRect(0, i * ph, s, ph); x.fillStyle = 'rgba(40,25,10,.3)'; x.fillRect(0, i * ph, s, 1.5); } blot(x, s, 8, 20, 60, .04, .1, true); }),
    tiles: mk(256, (x, s) => { base(x, s, 235); const n = 4, tw = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${.03 + R() * .05})`; x.fillRect(i * tw, j * tw, tw, tw); } x.fillStyle = 'rgba(60,55,50,.35)'; for (let i = 0; i < n; i++) { x.fillRect(i * tw, 0, 2, s); x.fillRect(0, i * tw, s, 2); } blot(x, s, 10, 20, 50, .04, .1, true); }),
    rust: mk(256, (x, s) => { base(x, s, 210); blot(x, s, 40, 10, 50, .1, .3, true); blot(x, s, 20, 10, 40, .08, .2, false); speck(x, s, 800, .25, 2); }),
  };
})();
// stile crudo: texture fotografiche nuove (Poly Haven + ShareTextures, CC0)
if (GRIM) Object.assign(TEXN, { asphalt: 'aerial_asphalt_01', plaster: 'damaged_plaster', brick: 'mixed_brick_wall', roof: 'roof_26', concrete: 'cracked_concrete', rust: 'rusty_metal_03', planks: 'wood_peeling_paint_weathered', laminate: 'wood_floor_worn', mud: 'dirt_floor', forest: 'forest_ground_04' });
if (TOON && !GRIM) for (const k in TEXN) TM[k] = new T.MeshToonMaterial({ color: L(TOONCOL[k]), vertexColors: true, gradientMap: GRAD, map: PTEX[k] || null });
else for (const k in TEXN) TM[k] = new T.MeshStandardMaterial({ map: ldTex(TEXN[k], true), normalMap: ldTex(TEXN[k] + '_n', false), normalScale: new T.Vector2(.9, .9), vertexColors: true, roughness: k === 'rust' ? .7 : .92, metalness: k === 'rust' ? .2 : 0 });
// coordinate UV "a scatola": ogni faccia prende le coordinate del mondo, così la texture ha sempre la stessa scala
function boxUV(g, tile) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
    let u, v; if (ny >= nx && ny >= nz) { u = p.getX(i); v = p.getZ(i); } else if (nx >= nz) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u / tile; uv[i * 2 + 1] = v / tile;
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g;
}
const tpart = (tile, ...a) => boxUV(part(...a), tile);
function mergeT(parts) {
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
  for (const g of parts) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); C.set(g.attributes.color.array, o * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2); o += c; g.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
function buckets() { const b = {}; b.add = (k, g) => { (b[k] = b[k] || []).push(g); }; return b; }
function bucketGroup(b, ch) {
  const grp = new T.Group();
  for (const k in b) { if (k === 'add' || !b[k].length) continue; const geo = k === 'vm' ? merge(b[k]) : mergeT(b[k]); const m = new T.Mesh(geo, k === 'vm' ? VM : TM[k]); m.castShadow = m.receiveShadow = true; grp.add(m); ch.disp.push(geo); }
  return grp;
}
/* --- modelli d'arredo (Poly Haven, CC0) --- */
const PROPS = {};
const PROP_LIST = ['Barrel_01', 'barrel_03', 'ammo_box', 'can_rusted', 'wooden_crate_01', 'wooden_crate_02', 'wooden_bookshelf_worn', 'painted_wooden_nightstand', 'round_wooden_table_01', 'Sofa_01', 'steel_frame_shelves_01'];
const PROP_RY = {};
const PROP_EXTRA = ['painted_wooden_cabinet', 'vintage_wooden_drawer_01', 'painted_wooden_table', 'sofa_02', 'Television_01', 'steel_frame_shelves_02', 'wooden_display_shelves_01', 'metal_office_desk', 'CashRegister_01',
  'old_tyre', 'trashbag', 'cement_bag', 'plastic_crate_02', 'metal_jerrycan_green', 'propane_tank', 'Barrel_02', 'utility_box_01', 'old_military_crate', 'medical_box', 'stone_fire_pit', 'wooden_picnic_table', 'painted_wooden_bench',
  'ar_car', 'ar_electric_pole_1', 'ar_road_barrier', 'ar_wooden_spike_barricade', 'ar_tire', 'ar_barrel', 'ar_pallet_cluster_1', 'ar_metal_board_1', 'ar_metal_board_2', 'ar_metal_board_3', 'ar_jerry_can_with_nozzle', 'ar_sleeping_bag', 'hatchet', 'wooden_axe', 'baseball_bat', 'machete', 'crowbar_01'];
const PROP_FOR = { libreria: ['wooden_bookshelf_worn'], comodino: ['painted_wooden_nightstand', 'vintage_wooden_drawer_01'], tavolo: ['round_wooden_table_01', 'painted_wooden_table'], divano: ['Sofa_01', 'sofa_02'], scaffale: ['steel_frame_shelves_01', 'steel_frame_shelves_02'], credenza: ['painted_wooden_cabinet'], tv: ['Television_01'] };
const Q_PROPS = ['q_Barrel', 'q_Chest', 'q_Chest_Special', 'q_CinderBlock', 'q_Container_Green', 'q_Container_Red', 'q_Couch', 'q_FireHydrant', 'q_Pallet', 'q_Pallet_Broken', 'q_Pipes', 'q_PlasticBarrier', 'q_StreetLights', 'q_TownSign', 'q_TrafficBarrier_1', 'q_TrafficBarrier_2', 'q_TrafficCone_1', 'q_TrafficCone_2', 'q_TrafficLight_1', 'q_TrashBag_1', 'q_TrashBag_2', 'q_WaterTower', 'q_Wheels_Stack', 'q_Vehicle_Pickup', 'q_Vehicle_Pickup_Armored', 'q_Vehicle_Sports', 'q_Vehicle_Sports_Armored', 'q_Vehicle_Truck', 'q_Vehicle_Truck_Armored'];
if (TOON) { for (const k in PROP_FOR) PROP_FOR[k] = []; PROP_LIST.length = 0; PROP_EXTRA.length = 0; PROP_EXTRA.push(...Q_PROPS, 'ar_car', 'ar_electric_pole_1', 'ar_road_barrier', 'ar_wooden_spike_barricade', 'ar_tire', 'ar_barrel', 'ar_pallet_cluster_1', 'ar_metal_board_1', 'ar_metal_board_3', 'ar_jerry_can_with_nozzle', 'ar_sleeping_bag'); }
const propURL = n => n.startsWith('v_') ? 'assets/v/' + n.slice(2) + '.json' : n.startsWith('w_') ? 'assets/w/' + n.slice(2) + '.json' : n.startsWith('dk_') ? 'assets/dk/' + n.slice(3) + '.json' : n.startsWith('ck_') ? 'assets/ck/' + n.slice(3) + '.json' : n.startsWith('b_') ? 'assets/b/' + n.slice(2) + '.json' : n.startsWith('t_') ? 'assets/t/' + n.slice(2) + '.json' : n.startsWith('k_') ? 'assets/k/' + n.slice(2) + '.json' : n.startsWith('q_') ? 'assets/q/' + n.slice(2) + '.json' : n.startsWith('n_') ? 'assets/n/' + n.slice(2) + '.json' : 'assets/props/' + n + '.json';
const N_CARS = ['n_car_NormalCar1', 'n_car_NormalCar2', 'n_car_SUV', 'n_car_SportsCar', 'n_car_SportsCar2', 'n_car_Taxi', 'n_car_Cop'];
const N_FARM = ['n_farm_Barn', 'n_farm_BigBarn', 'n_farm_SmallBarn', 'n_farm_OpenBarn', 'n_farm_Silo', 'n_farm_Silo_House', 'n_farm_Windmill', 'n_farm_TowerWindmill', 'n_farm_Well', 'n_farm_WaterTower', 'n_farm_ChickenCoop', 'n_farm_Fence'];
if (TOON) PROP_EXTRA.push(...N_CARS, ...N_FARM);
// pacchetti aggiunti: Toon Shooter (stesso autore) e alcuni pezzi del Survival Kit, ricolorati
const T_PROPS = ['t_SackTrench', 't_SackTrench_Small', 't_Landmine', 't_BearTrap_Open', 't_ExplodingBarrel', 't_Debris_BrokenCar', 't_Debris_Pile', 't_Debris_Tires', 't_Tank', 't_Container_Small', 't_Barrier_Large', 't_MetalFence', 't_WaterTank_Platform', 't_Structure_2', 't_GasCan', 't_Shovel'];
const K_PROPS = ['k_tent', 'k_tent-canvas', 'k_workbench-anvil', 'k_fence-fortified', 'k_structure-metal', 'k_campfire-pit', 'k_bedroll', 'k_signpost'];
if (TOON) PROP_EXTRA.push(...T_PROPS, ...K_PROPS);
/* attrezzi KayKit (CC0): solo decorazione di banco, fornace e bandiera della comunità */
const B_PROPS = ['b_anvil', 'b_grindstone', 'b_lantern', 'b_bucket_metal', 'b_rope_bundle_A', 'b_saw', 'b_hammer', 'b_wrench_A', 'b_tongs', 'b_map_rolled', 'b_journal_closed', 'b_blueprint_stacked'];
PROP_EXTRA.push(...B_PROPS);
/* veicoli (Free Low Poly Vehicles Pack di rgsdev, CC0) e barche (Kenney Watercraft Kit, CC0) */
const V_CARS = ['v_Van', 'v_Pickup', 'v_Police_SUV', 'v_Police_Sedan', 'v_Truck', 'v_Ambulance'];
const W_PROPS = ['w_boat-row-small', 'w_boat-fishing-small', 'w_boat-speed-a', 'w_ship-small', 'w_buoy', 'w_cargo-container-a'];
PROP_EXTRA.push(...V_CARS, 'v_Bus', 'v_Firetruck', ...W_PROPS);
/* pezzi dei dungeon (Kenney Modular Dungeon Kit e Modular Cave Kit, CC0): corridoi da 4 m come le caselle delle grotte */
const KIT_PIECES = ['corridor', 'corridor-end', 'corridor-corner', 'corridor-junction', 'corridor-intersection', 'gate-metal-bars'];
PROP_EXTRA.push(...KIT_PIECES.map(n => 'dk_' + n), ...KIT_PIECES.filter(n => n !== 'gate-metal-bars').map(n => 'ck_' + n));
const BUILD_DECOR = { banco: [['b_saw', .62, -.45, .98, .1, .3], ['b_hammer', .34, .3, .98, .18, 1.2], ['b_wrench_A', .26, .62, .98, -.05, -.4], ['b_blueprint_stacked', .5, .05, .98, -.22, .1], ['b_grindstone', .7, 1.35, 0, .1, 1.57]],
  fornace: [['b_anvil', .62, 1.15, 0, .15, .4], ['b_tongs', .4, 1.12, .52, .1, 1.1], ['b_bucket_metal', .38, -1.05, 0, .3, 0]],
  bandiera: [['b_lantern', .32, .45, 0, .35, 0], ['b_map_rolled', .42, -.5, 0, .3, .8], ['b_journal_closed', .3, -.3, 0, .55, .3]],
  cassa: [['b_rope_bundle_A', .42, .85, 0, .1, .5]] };
function decorBuild(o) { const D = BUILD_DECOR[o.k]; if (!D || o.decor) return; if (!D.every(d => PROPS[d[0]])) return; o.decor = 1; for (const [n, w, x, y, z, ry] of D) { const pm = propInst(n, w); pm.position.set(x, y, z); pm.rotation.y = ry; pm.traverse(q => { if (q.isMesh) q.castShadow = true; }); o.mesh.add(pm); } }
const SPEC_FOR = { super: { scaffale: ['wooden_display_shelves_01', 'steel_frame_shelves_02'] }, polizia: { credenza: ['metal_office_desk'] }, militare: { credenza: ['old_military_crate'], scaffale: ['steel_frame_shelves_02'] }, farmacia: { comodino: ['medical_box'] } };
if (TOON) for (const sp in SPEC_FOR) SPEC_FOR[sp] = {};
function propFor(k, spec, r) { const L2 = ((spec && SPEC_FOR[spec] && SPEC_FOR[spec][k]) || PROP_FOR[k] || []).filter(n => PROPS[n]); return L2.length ? L2[(r() * L2.length) | 0] : null; }
function propInst(name, w, d) {
  const src = PROPS[name]; if (!src) return null;
  const o = src.clone(true), s = src.userData;
  const k = Math.min(w / s.sx, d ? d / s.sz : 1e9); o.scale.setScalar(k);
  o.position.set(-s.cx * k, -s.my * k, -s.cz * k);
  const g = new T.Group(); g.add(o); return g;
}
const GEO = {
  pine: [0, 1].map(v => merge([part(Cy(.15, .22, 1.2, 6), '#5a3d22', 0, .6), part(Co(1.5, 1.9), v ? '#2b4a26' : '#244020', 0, 1.5), part(Co(1.15, 1.6), '#355a2c', 0, 2.5, 0, 0, .4), part(Co(.75, 1.3), v ? '#2b4a26' : '#1f3a1e', 0, 3.4, 0, 0, .8)])),
  oak: [0, 1].map(v => { const pal = v ? ['#8a7a2e', '#a3612a', '#5d7a2e'] : ['#4f6a2a', '#5d7a2e', '#6b7a2e']; const ps = [part(Cy(.18, .28, 1.8, 6), '#4f3520', 0, .9)]; for (let i = 0; i < 4; i++) ps.push(part(Ic(.9 + GR() * .4), pal[i % 3], (GR() - .5) * 1.3, 2.2 + GR() * .7, (GR() - .5) * 1.3, GR() * 3, GR() * 3, 0)); return merge(ps); }),
  rock: [0, 1, 2].map(rockGeo),
  bush: merge([part(Ic(.5), '#335226', -.3, .35, 0), part(Ic(.55), '#2c4820', .3, .38, .1), part(Ic(.45), '#3a5c2a', 0, .55, -.25)]),
  berry: merge([[-.4, .5, .3], [.2, .75, .3], [.45, .4, -.2], [-.1, .6, -.45], [.05, .35, .5]].map(([x, y, z]) => part(new T.SphereGeometry(.09, 6, 4), '#d23a3a', x, y, z))),
  grass: merge([part(Co(.07, .5, 3), '#7f8a36', 0, .25), part(Co(.06, .4, 3), '#6a7430', .12, .2, .05, .2), part(Co(.06, .42, 3), '#a89a4a', -.1, .21, -.06, -.2)]),
  crate: [0, 1].map(o => merge([part(Bx(1, .8, .8), '#8a6232', 0, .4), part(Bx(1.04, .1, .84), '#5a3d1c', 0, .4), ...(o ? [part(Bx(1, .08, .8), '#8a6232', -.2, 1, -.35, -1.1)] : [part(Bx(1.04, .06, .84), '#6b4a26', 0, .82)])])),
  car: ['#4f7a78', '#8a4a2a', '#6a6a70', '#9a8a5a', '#3a4a6a'].map(carGeo),
  muro: merge([...[-.8, -.4, 0, .4, .8].map((x, i) => part(Cy(.19, .21, 2.1 + (i % 2) * .2, 6), i % 2 ? '#7d5a30' : '#6b4a26', x, 1.05)), ...[-.8, -.4, 0, .4, .8].map(x => part(Co(.19, .4, 6), '#8a6a3c', x, 2.35)), part(Bx(2, .14, .1), '#4a321a', 0, .7, .2), part(Bx(2, .14, .1), '#4a321a', 0, 1.6, .2)]),
  porta: merge([part(Bx(.22, 2.4, .22), '#5a3d22', -.9, 1.2), part(Bx(.22, 2.4, .22), '#5a3d22', .9, 1.2), part(Bx(2, .2, .22), '#5a3d22', 0, 2.3), part(Bx(1.55, 1.9, .12), '#8a6232', 0, 1.0), part(Bx(1.6, .12, .16), '#77776e', 0, .5), part(Bx(1.6, .12, .16), '#77776e', 0, 1.5)]),
  pavimento: merge([part(Bx(2, .1, .62), '#8a6232', 0, .05, -.66), part(Bx(2, .1, .62), '#7d5a30', 0, .05, 0), part(Bx(2, .1, .62), '#8a6a3c', 0, .05, .66)]),
  falo: merge([...Array.from({ length: 9 }, (_, i) => part(new T.DodecahedronGeometry(.2, 0), '#5c5c55', Math.cos(i / 9 * 6.28) * .7, .1, Math.sin(i / 9 * 6.28) * .7)), ...[0, 1, 2, 3].map(i => part(Cy(.09, .11, 1.1, 6), '#4a321a', Math.cos(i * PI / 2) * .2, .2, -Math.sin(i * PI / 2) * .2, 0, i * PI / 2, PI / 2.6))]),
  banco: merge([part(Bx(1.8, .12, .9), '#8a6232', 0, .9), ...[[-.8, -.38], [.8, -.38], [-.8, .38], [.8, .38]].map(([x, z]) => part(Bx(.12, .9, .12), '#5a3d22', x, .45, z)), part(Bx(1.6, .08, .7), '#6b4a26', 0, .3), part(Bx(.4, .2, .25), '#77776e', .5, 1.06, -.1), part(Bx(.5, .04, .12), '#c8ccd2', -.3, .99, .1, 0, .4), part(Bx(.1, .4, .1), '#5a3d22', -.75, 1.15, -.35)]),
  cassa: merge([part(Bx(1.2, .7, .8), '#8a6232', 0, .35), part(Bx(1.24, .16, .84), '#a07440', 0, .75), part(Bx(1.24, .08, .84), '#5a3d1c', 0, .5), part(Bx(.2, .25, .05), '#c9b48a', 0, .62, .43)]),
  tavolo: merge([part(Bx(1.6, .1, 1), '#6b4a26', 0, .85), ...[[-.7, -.4], [.7, -.4], [-.7, .4], [.7, .4]].map(([x, z]) => part(Bx(.1, .85, .1), '#4a321a', x, .42, z)), part(Bx(.6, .05, .42), '#e8dfc8', -.2, .92, 0, 0, .15), part(Bx(.04, .07, .42), '#7a2a1a', -.2, .93, 0, 0, .15), part(Bx(.12, .22, .12), '#efe6d2', .5, 1.01, -.2), part(Bx(.05, .08, .05), '#ffcc55', .5, 1.16, -.2), part(Bx(.3, .2, .24), '#4a5a3a', .45, .98, .25)]),
  letto: merge([part(Bx(1.1, .35, 2.1), '#6b4a26', 0, .18), part(Bx(1, .14, 1.95), '#d6d0c0', 0, .42, .05), part(Bx(.9, .12, .4), '#efe9dc', 0, .53, -.72), part(Bx(1.04, .16, 1.2), '#7a5a3a', 0, .48, .42), part(Bx(1.1, .8, .08), '#5a3d22', 0, .4, -1.06)])
};
// pezzi da costruzione in stile "blocchi": muro di pietra, finestra, porta di ferro, staccionata, pavimento di pietra, tetto, fornace
(() => {
  const R = rng(77), P = [];
  // muro di pietra: file di blocchi sfalsati
  for (let r = 0; r < 5; r++) { let x = -1 + (r % 2 ? -.25 : 0); while (x < 1) { const w = .42 + R() * .3, x0 = Math.max(-1, x), x1 = Math.min(1, x + w); if (x1 - x0 > .05) { const v = (R() * 30) | 0; P.push(part(Bx(x1 - x0 - .03, .45, .42), `rgb(${120 + v},${117 + v},${108 + v})`, (x0 + x1) / 2, r * .48 + .24, 0)); } x += w; } }
  P.push(part(Bx(2.04, .08, .46), '#6e6b64', 0, 2.44, 0)); GEO.murop = merge(P.splice(0));
  // muro con finestra: assi + cornice
  const plank = (x0, x1, y0, y1) => { for (let x = x0; x < x1 - .01; x += .25) { const w = Math.min(.24, x1 - x); P.push(part(Bx(w, y1 - y0, .12), R() < .5 ? '#a7784a' : '#9a6c40', x + w / 2, (y0 + y1) / 2, 0)); } };
  plank(-1, -.5, 0, 2.3); plank(.5, 1, 0, 2.3); plank(-.5, .5, 0, .9); plank(-.5, .5, 1.75, 2.3);
  for (const [w, h, x, y] of [[1.1, .1, 0, .9], [1.1, .1, 0, 1.75], [.1, .95, -.5, 1.32], [.1, .95, .5, 1.32], [.05, .85, 0, 1.32], [1, .05, 0, 1.32]]) P.push(part(Bx(w, h, .18), '#5a3a1e', x, y, 0));
  P.push(part(Bx(.14, 2.4, .2), '#6b4a26', -1, 1.2, 0), part(Bx(.14, 2.4, .2), '#6b4a26', 1, 1.2, 0), part(Bx(2.1, .12, .2), '#6b4a26', 0, 2.34, 0)); GEO.finestra = merge(P.splice(0));
  // porta di ferro
  P.push(part(Bx(.24, 2.5, .26), '#55595f', -.95, 1.25, 0), part(Bx(.24, 2.5, .26), '#55595f', .95, 1.25, 0), part(Bx(2.1, .22, .26), '#55595f', 0, 2.4, 0), part(Bx(1.6, 2.15, .1), '#8a9098', 0, 1.1, 0));
  for (const y of [.45, 1.1, 1.75]) P.push(part(Bx(1.6, .12, .14), '#6a7078', 0, y, 0));
  for (const x of [-.7, .7]) for (const y of [.2, 2.05]) P.push(part(Bx(.07, .07, .16), '#3a3e44', x, y, 0));
  P.push(part(Bx(.1, .1, .2), '#d8b04a', .55, 1.1, .05)); GEO.portaf = merge(P.splice(0));
  // staccionata bassa
  for (const x of [-.95, 0, .95]) P.push(part(Bx(.12, 1, .12), '#8a6232', x, .5, 0), part(Co(.09, .14, 4), '#8a6232', x, 1.07, 0, 0, PI / 4));
  for (const y of [.35, .75]) P.push(part(Bx(2, .1, .06), '#b0804c', 0, y, .07)); GEO.recinto = merge(P.splice(0));
  // pavimento di pietra 2x2
  for (const sx of [-.5, .5]) for (const sz of [-.5, .5]) { const v = (R() * 26) | 0; P.push(part(Bx(.96, .1, .96), `rgb(${140 + v},${137 + v},${128 + v})`, sx, .05, sz)); } P.push(part(Bx(2, .04, 2), '#5e5c56', 0, .02, 0)); GEO.pavimp = merge(P.splice(0));
  // tetto 2x2: travi + tegole in legno
  for (let i = 0; i < 7; i++) P.push(part(Bx(2.16, .07, .32), R() < .5 ? '#8a4a32' : '#7a4029', 0, 2.52 + (i % 2) * .02, -.96 + i * .32));
  for (const sx of [-1, 1]) P.push(part(Bx(.12, .16, 2.16), '#5a3a1e', sx * 1.02, 2.44, 0)); P.push(part(Bx(2.16, .16, .12), '#5a3a1e', 0, 2.44, 0)); GEO.tetto = merge(P.splice(0));
  // fornace: pietre, bocca, camino
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const v = (R() * 28) | 0; P.push(part(Bx(.4, .3, 1), `rgb(${112 + v},${108 + v},${100 + v})`, -.4 + c * .4 + (r % 2) * .04, .15 + r * .3, 0)); }
  P.push(part(Bx(1.3, .12, 1.1), '#5e5c56', 0, 1.26, 0), part(Bx(.5, .3, .08), '#1a120c', 0, .42, .5), part(Bx(.36, .9, .36), '#6a6860', .3, 1.72, -.2), part(Bx(.44, .1, .44), '#4e4c46', .3, 2.2, -.2));
  GEO.fornace = merge(P.splice(0));
  // bandiera della comunità
  P.push(part(Cy(.06, .07, 3.4, 6), '#6b4a26', 0, 1.7, 0), part(Bx(1.1, .66, .04), '#d8a838', .58, 3, 0), part(Bx(.5, .3, .045), '#b8452e', .6, 3, 0), part(Cy(.35, .45, .25, 8), '#7d7a72', 0, .12, 0)); GEO.bandiera = merge(P.splice(0));
})();

/* ================= NATURA E AUTO REALISTICHE ================= */
// texture dipinte col codice: foglie, aghi di pino, ciuffi d'erba, corteccia
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
const TR = rng(4242);
function leafPaint(g, w, h, pal, n, lw, lh) {
  for (let i = 0; i < n; i++) {
    const x = TR() * w, y = TR() * h, a = TR() * 6.28, c = pal[(TR() * pal.length) | 0], k = .75 + TR() * .5;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.globalAlpha = 1;
    g.beginPath(); g.ellipse(0, 0, lw * k, lh * k, 0, 0, 6.28); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-lw * k, 0); g.lineTo(lw * k, 0); g.stroke(); g.restore();
    for (const dx of [-w, w]) if (x + dx > -20 && x + dx < w + 20) { g.save(); g.translate(x + dx, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, lw * k, lh * k, 0, 0, 6.28); g.fill(); g.restore(); }
  }
}
function clumpPaint(g, w, h, pal, n, lw, lh) {
  for (let i = 0; i < n; i++) { const a0 = TR() * 6.28, d = Math.sqrt(TR()) * w * .44, x = w / 2 + Math.cos(a0) * d, y = h / 2 + Math.sin(a0) * d * .9, a = TR() * 6.28, k = .7 + TR() * .6;
    const sh = 1 - d / (w * .5) * .35; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = pal[(TR() * pal.length) | 0]; g.globalAlpha = 1; g.filter = 'brightness(' + (0.75 + sh * .45).toFixed(2) + ')';
    g.beginPath(); g.ellipse(0, 0, lw * k, lh * k, 0, 0, 6.28); g.fill(); g.restore(); }
}
const LEAF_TEX = canvasTex(256, 256, (g, w, h) => clumpPaint(g, w, h, ['#3f5e22', '#4c6e28', '#58792c', '#36521e', '#6b8a34', '#2e4a1a', '#7a8a30'], 900, 10, 5));
const AUT_TEX = canvasTex(256, 256, (g, w, h) => clumpPaint(g, w, h, ['#8a6a24', '#a0582a', '#6e7a2a', '#b88a30', '#7a4a20', '#5d6a26'], 900, 10, 5));
const CORE_TEX = canvasTex(128, 128, (g, w, h) => leafPaint(g, w, h, ['#2e4a1a', '#36521e', '#3f5e22', '#2a4418'], 900, 7, 3.5));
const PINE_TEX = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 2600; i++) { const x = TR() * w, y = TR() * h, l = 6 + TR() * 9, a = Math.PI / 2 + (TR() - .5) * .9; g.strokeStyle = ['#34582a', '#3e6630', '#2c4a24', '#4a7036', '#56783a'][(TR() * 5) | 0]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
const GRASS_TEX = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 70; i++) { const x = 6 + TR() * (w - 12), hh = h * (.45 + TR() * .55), b = (TR() - .5) * 26; g.fillStyle = ['#6f8a34', '#5f7a2c', '#809a40', '#4f6a26', '#8fa04a', '#9a9a52'][(TR() * 6) | 0]; g.beginPath(); g.moveTo(x - 2.2, h); g.quadraticCurveTo(x + b * .3, h - hh * .6, x + b, h - hh); g.quadraticCurveTo(x + b * .3 + 1, h - hh * .5, x + 2.2, h); g.fill(); } });
const BARK_TEX = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#4a3624'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const x = TR() * w; g.strokeStyle = TR() < .5 ? 'rgba(20,12,6,.55)' : 'rgba(120,96,70,.35)'; g.lineWidth = 1 + TR() * 2.5; g.beginPath(); g.moveTo(x, TR() * h); g.lineTo(x + (TR() - .5) * 4, TR() * h); g.stroke(); } });
const FOLM = SM({ map: LEAF_TEX, alphaTest: .5, side: T.DoubleSide, vertexColors: true, roughness: .85 });
const AUTM = SM({ map: AUT_TEX, alphaTest: .5, side: T.DoubleSide, vertexColors: true, roughness: .85 });
const PINEM = SM({ map: PINE_TEX, alphaTest: .4, side: T.DoubleSide, vertexColors: true, roughness: .9 });
const GRASSM = SM({ map: GRASS_TEX, alphaTest: .45, side: T.DoubleSide, vertexColors: true, roughness: 1 });
for (const m of [FOLM, AUTM, PINEM, GRASSM]) m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('normal = normal * faceDirection;', '')); };
const COREM = SM({ map: CORE_TEX, vertexColors: true, roughness: .9 });
const COREA = SM({ map: canvasTex(128, 128, (g, w, h) => leafPaint(g, w, h, ['#6a5020', '#7a4a20', '#5a5a22', '#6e4418'], 900, 7, 3.5)), vertexColors: true, roughness: .9 });
const BARKM = SM({ map: BARK_TEX, vertexColors: true, roughness: .95 });
const ROCKM = SM({ map: TM.concrete.map, normalMap: TM.concrete.normalMap, vertexColors: true, roughness: .95 });
const CARM = SM({ vertexColors: true, roughness: .5, metalness: .35 });
// un pezzo con uv, colore e normali proprie
function vpart(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  g = g.index ? g.toNonIndexed() : g.clone(); M4.compose(V3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), SC.set(sx, sy, sz)); g.applyMatrix4(M4);
  if (!g.attributes.normal) g.computeVertexNormals();
  const c = L(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); return g;
}
// unisce pezzi tenendo normali e uv; con più liste crea gruppi (un materiale per lista)
function mergeG(lists) {
  let n = 0; for (const L2 of lists) for (const g of L2) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2), out = new T.BufferGeometry(); let o = 0;
  lists.forEach((L2, gi) => { const s = o; for (const g of L2) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); U.set(g.attributes.uv.array, o * 2); o += c; g.dispose(); } out.addGroup(s, o - s, gi); });
  out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('color', new T.BufferAttribute(C, 3)); out.setAttribute('uv', new T.BufferAttribute(U, 2));
  if (lists.length === 1) out.clearGroups(); return out;
}
// ciuffo di foglie: sfera irregolare, normali verso l'esterno, più scuro in basso (finta ombra interna)
function leafBall(cx, cy, cz, r, seed, uvs = 2.2) {
  const g = (G0 => G0.index ? G0.toNonIndexed() : G0)(new T.IcosahedronGeometry(r, 1)), p = g.attributes.position, n = p.count;
  const nr = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3), R2 = rng(seed);
  const jit = {}; for (let i = 0; i < n; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); if (!(k in jit)) jit[k] = .82 + R2() * .36; }
  for (let i = 0; i < n; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = jit[x.toFixed(3) + y.toFixed(3) + z.toFixed(3)]; x *= k; y *= k * .85; z *= k;
    const l = Math.hypot(x, y + r * .3, z) || 1; nr[i * 3] = x / l; nr[i * 3 + 1] = (y + r * .3) / l; nr[i * 3 + 2] = z / l;
    uv[i * 2] = (Math.atan2(z, x) / 6.28 + .5) * uvs; uv[i * 2 + 1] = (y / r * .5 + .5) * uvs * .6;
    const sh = .55 + .45 * (y / r * .5 + .5); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = sh;
    p.setXYZ(i, x + cx, y + cy, z + cz);
  }
  g.setAttribute('normal', new T.BufferAttribute(nr, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); return g;
}
function leafCards(cx, cy, cz, r, seed, n, ccx, ccy, ccz) {
  const R2 = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const a = R2() * 6.28, b = Math.acos(2 * R2() - 1), d = Math.cbrt(R2()) * r * .6;
    const px = cx + Math.sin(b) * Math.cos(a) * d, py = cy + Math.cos(b) * d * .8, pz = cz + Math.sin(b) * Math.sin(a) * d, sz = r * (1 + R2() * .5);
    const g = new T.PlaneGeometry(sz, sz).toNonIndexed(); M4.compose(V3.set(px, py, pz), Q.setFromEuler(E.set(R2() * 6.28, R2() * 6.28, R2() * 6.28)), SC.set(1, 1, 1)); g.applyMatrix4(M4);
    const p = g.attributes.position, nr = g.attributes.normal, col = new Float32Array(p.count * 3);
    for (let k = 0; k < p.count; k++) { const x = p.getX(k) - ccx, y = p.getY(k) - ccy, z = p.getZ(k) - ccz, l = Math.hypot(x, y * 1.3, z) || 1; nr.setXYZ(k, x / l, (y * 1.3) / l + .25, z / l); const sh = .6 + .4 * Math.min(1, Math.max(0, (p.getY(k) - ccy) / (r * 1.6) + .5)); col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = sh; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); out.push(g);
  }
  return out;
}
function trunk(h, r0, r1, extra) {
  const ps = [vpart(new T.CylinderGeometry(r1, r0, h, 8, 3), '#ffffff', 0, h / 2)];
  for (const [a, y, l, t] of extra || []) ps.push(vpart(new T.CylinderGeometry(r1 * .45, r1 * .75, l, 6), '#e8e0d8', Math.sin(a) * l * .35, y, Math.cos(a) * l * .35, Math.cos(a) * t, 0, -Math.sin(a) * t));
  for (const g of ps) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, Math.atan2(p.getZ(i), p.getX(i)) / 6.28 * 2, p.getY(i) / 2); }
  return ps;
}
function oakGeo(v) {
  const R2 = rng(77 + v), cards = [], core = [];
  const n = 6 + (v % 2) * 2; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + R2(), d = i ? .7 + R2() * .5 : 0, x = Math.cos(a) * d, y = 2.7 + R2() * .8 + (i ? 0 : .6), z = Math.sin(a) * d, r = .85 + R2() * .4; cards.push(...leafCards(x, y, z, r, v * 50 + i, 9, 0, 3, 0)); if (i < 4) core.push(leafBall(x * .7, y - .1, z * .7, r * .72, v * 60 + i, 1.4)); }
  return mergeG([trunk(2.6, .3, .2, [[R2() * 6, 1.9, 1.1, .7], [R2() * 6, 2.1, 1, .8]]), core, cards]);
}
function pineGeo(v) {
  const R2 = rng(91 + v), ps = []; const L3 = 4 + v;
  for (let i = 0; i < L3; i++) {
    const t = i / (L3 - 1), r = 1.55 - t * 1.1 + R2() * .15, h = 1.3 - t * .4, y = 1.05 + t * 2.7;
    const g = new T.ConeGeometry(r, h, 10, 2, true).toNonIndexed(), p = g.attributes.position, nr = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2), col = new Float32Array(p.count * 3);
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), yy = p.getY(k), z = p.getZ(k), rr = Math.hypot(x, z) || 1, j = 1 + (R2() - .5) * .12;
      p.setXYZ(k, x * j, yy - (rr / r) * .18, z * j); const l = Math.hypot(x, r * .8, z) || 1; nr[k * 3] = x / l; nr[k * 3 + 1] = r * .8 / l; nr[k * 3 + 2] = z / l;
      uv[k * 2] = (Math.atan2(z, x) / 6.28 + .5) * 3; uv[k * 2 + 1] = (yy / h + .5) * 1.2; const sh = .5 + .5 * (yy / h + .5) * (.7 + t * .3); col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = sh; }
    g.translate(0, y, 0); g.setAttribute('normal', new T.BufferAttribute(nr, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); ps.push(g);
  }
  return mergeG([trunk(3.2, .24, .14), ps]);
}
function bushGeo() { return mergeG([[leafBall(0, .4, 0, .5, 5, 1.2)], [...leafCards(-.3, .45, 0, .55, 5, 6, 0, .35, 0), ...leafCards(.32, .5, .1, .6, 6, 6, 0, .35, 0), ...leafCards(0, .65, -.25, .5, 7, 5, 0, .35, 0)]]); }
function rockGeo2(v) {
  const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, R2 = rng(300 + v), seen = {};
  for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); const f = seen[k] = seen[k] || .75 + R2() * .4; p.setXYZ(i, p.getX(i) * f * 1.1, Math.max(-.25, p.getY(i)) * f * .7, p.getZ(i) * f); }
  g.computeVertexNormals(); const q = vpart(g, ['#9a978c', '#8a887e', '#a6a398'][v], 0, .25, 0); boxUV(q, 1.6);
  const pp = q.attributes.position, c = q.attributes.color; for (let i = 0; i < pp.count; i++) { const s = .62 + .38 * Math.min(1, (pp.getY(i)) / .8); c.setXYZ(i, c.getX(i) * s, c.getY(i) * s, c.getZ(i) * s); }
  q.computeVertexNormals(); return mergeG([[q]]);
}
function grassGeo() {
  const ps = []; for (let i = 0; i < 3; i++) { const g = vpart(new T.PlaneGeometry(.7, .5), '#ffffff', 0, .25, 0, 0, i * PI / 3); const p = g.attributes.position, c = g.attributes.color, nr = g.attributes.normal; for (let k = 0; k < p.count; k++) { const s = p.getY(k) < .1 ? .55 : 1; c.setXYZ(k, s, s, s); nr.setXYZ(k, 0, 1, 0); } ps.push(g); }
  return mergeG([ps]);
}
// auto: sagoma laterale estrusa con passaruota, vetri, paraurti, fari e ruote con cerchione
function carGeo2(col) {
  const s = new T.Shape(); s.moveTo(-2.1, .42); s.lineTo(-2.12, .9); s.lineTo(-1.85, 1.02); s.lineTo(-1.05, 1.06); s.lineTo(-.7, 1.55); s.lineTo(.55, 1.57); s.lineTo(1.05, 1.08); s.lineTo(1.95, 1); s.lineTo(2.12, .82); s.lineTo(2.1, .42);
  s.lineTo(1.82, .42); s.absarc(1.35, .4, .47, 0, PI, false); s.lineTo(-.88, .42); s.absarc(-1.35, .4, .47, 0, PI, false); s.lineTo(-2.1, .42);
  const body = new T.ExtrudeGeometry(s, { depth: 1.76, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 2, curveSegments: 8 }); body.translate(0, 0, -.88);
  const b = vpart(body, col); const bp = b.attributes.position, bc = b.attributes.color; for (let i = 0; i < bp.count; i++) { const y = bp.getY(i), k = y < .7 ? .55 + (y - .3) * .9 : 1; bc.setXYZ(i, bc.getX(i) * k, bc.getY(i) * k, bc.getZ(i) * k); }
  const w = new T.Shape(); w.moveTo(-.98, 1.1); w.lineTo(-.68, 1.5); w.lineTo(.52, 1.52); w.lineTo(.98, 1.1);
  const glass = vpart(new T.ExtrudeGeometry(w, { depth: 1.9, bevelEnabled: false }), '#141c22', 0, 0, -.95);
  const ps = [b, glass, vpart(new T.BoxGeometry(.05, .5, 1.6), '#141c22', .82, 1.3, 0, 0, 0, .83), vpart(new T.BoxGeometry(.05, .44, 1.6), '#141c22', -.86, 1.3, 0, 0, 0, -.9),
    vpart(new T.BoxGeometry(.16, .16, 1.96), '#2a2a28', 2.16, .5, 0), vpart(new T.BoxGeometry(.16, .16, 1.96), '#2a2a28', -2.16, .5, 0),
    vpart(new T.BoxGeometry(.06, .16, .34), '#fff2c0', 2.15, .8, .62), vpart(new T.BoxGeometry(.06, .16, .34), '#fff2c0', 2.15, .8, -.62), vpart(new T.BoxGeometry(.06, .14, .3), '#a82a1a', -2.15, .82, .66), vpart(new T.BoxGeometry(.06, .14, .3), '#a82a1a', -2.15, .82, -.66),
    vpart(new T.BoxGeometry(.04, .05, .3), '#1a1a18', .2, 1.05, .92), vpart(new T.BoxGeometry(.04, .05, .3), '#1a1a18', .2, 1.05, -.92)];
  for (const [x, z] of [[1.35, .82], [-1.35, .82], [1.35, -.82], [-1.35, -.82]]) { ps.push(vpart(new T.CylinderGeometry(.4, .4, .28, 14), '#161614', x, .4, z, PI / 2)); ps.push(vpart(new T.CylinderGeometry(.22, .22, .3, 10), '#8a8a86', x, .4, z, PI / 2)); }
  const g = mergeG([ps]); return g;
}
GEO.oak = [0, 1].map(oakGeo); GEO.pine = [0, 1].map(pineGeo); GEO.bush = bushGeo(); GEO.rock = [0, 1, 2].map(rockGeo2); GEO.grass = grassGeo();
// versione cartoon: chiome a palle morbide e pini a coni pieni
const LEAFT = new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: GRAD }), TRUNKT = new T.MeshToonMaterial({ color: L('#7a4e2c'), vertexColors: true, gradientMap: GRAD });
function tintG(g, col) { const c = L(col), a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * c.r, a.getY(i) * c.g, a.getZ(i) * c.b); return g; }
function oakToon(v) { const R2 = rng(177 + v), ps = [], cols = v ? ['#c8963c', '#b8703a', '#b0a048'] : ['#6a9a44', '#7aa64c', '#5a8a3c']; ps.push(tintG(leafBall(0, 3.1, 0, 1.35, v * 9 + 1, 1), cols[0])); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + R2(); ps.push(tintG(leafBall(Math.cos(a) * .9, 2.6 + R2() * .5, Math.sin(a) * .9, .85 + R2() * .3, v * 9 + i + 2, 1), cols[(i + 1) % 3])); } return mergeG([trunk(2.4, .3, .2, [[R2() * 6, 1.8, 1, .7]]), ps]); }
function pineToon(v) { const ps = []; for (let i = 0; i < 4; i++) { const t = i / 3, r = 1.5 - t * 1.05, h = 1.4 - t * .35, g = new T.ConeGeometry(r, h, 9, 1).toNonIndexed(); g.computeVertexNormals(); g.translate(0, 1.2 + t * 2.4, 0); const n = g.attributes.position.count, col = new Float32Array(n * 3), c = L(v ? '#3f8a4a' : '#4a9a50'); for (let k = 0; k < n; k++) { const s2 = g.attributes.position.getY(k) < 1.2 + t * 2.4 - h * .4 ? .72 : 1; col[k * 3] = c.r * s2; col[k * 3 + 1] = c.g * s2; col[k * 3 + 2] = c.b * s2; } g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); ps.push(g); } return mergeG([trunk(3, .22, .14), ps]); }
// albero secco: rami nudi e poche foglie appassite
function oakDead() { const R2 = rng(991), br = []; for (let i = 0; i < 4; i++) br.push([i * 1.6 + R2(), 1.5 + i * .35, 1 + R2() * .4, .7]); return mergeG([trunk(2.7, .28, .14, br), [tintG(leafBall(.7, 2.6, .3, .3, 31, 1), '#8a7a46'), tintG(leafBall(-.5, 2.9, -.4, .26, 32, 1), '#7a6a3e')]]); }
if (TOON) { GEO.oak = [0, 1].map(oakToon); GEO.oak.push(oakDead()); GEO.pine = [0, 1].map(pineToon); GEO.bush = mergeG([[tintG(leafBall(-.3, .42, 0, .5, 5, 1), '#58a845'), tintG(leafBall(.32, .45, .1, .55, 6, 1), '#4f9a3e'), tintG(leafBall(0, .62, -.25, .45, 7, 1), '#66b650')]]); }
GEO.car = ['#4f7a78', '#8a4a2a', '#6a6a70', '#9a8a5a', '#3a4a6a'].map(carGeo2);
// macchie a terra: olio, pozzanghere, terra, sangue secco, foglie
function blobTex(cols, n, soft) { return canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < n; i++) { const a = TR() * 6.28, d = Math.pow(TR(), .7) * w * .36, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, r = (soft ? 10 : 5) + TR() * (soft ? 18 : 10); const gr = g.createRadialGradient(x, y, 0, x, y, r); const c = cols[(TR() * cols.length) | 0]; gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.28); g.fill(); } }); }
const DECAL = {
  oil: SM({ map: blobTex(['rgba(12,10,8,.55)', 'rgba(20,16,12,.45)'], 40, 1), transparent: true, depthWrite: false, roughness: .25, metalness: .2, polygonOffset: true, polygonOffsetFactor: -2 }),
  water: SM({ map: blobTex(['rgba(40,52,56,.75)', 'rgba(60,70,72,.6)'], 30, 1), transparent: true, depthWrite: false, roughness: .05, metalness: .5, polygonOffset: true, polygonOffsetFactor: -2 }),
  dirt: SM({ map: blobTex(['rgba(96,74,46,.55)', 'rgba(120,96,60,.45)', 'rgba(70,56,36,.5)'], 70, 1), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 }),
  blood: SM({ map: blobTex(['rgba(70,10,8,.75)', 'rgba(50,8,6,.7)'], 25, 0), transparent: true, depthWrite: false, roughness: .5, polygonOffset: true, polygonOffsetFactor: -3 }),
  leaves: SM({ map: canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 160; i++) { const a = TR() * 6.28, d = Math.pow(TR(), .6) * w * .42; g.save(); g.translate(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d); g.rotate(TR() * 6.28); g.fillStyle = ['#8a6a24', '#a0582a', '#6e5a2a', '#5d4a20', '#7a7a30'][(TR() * 5) | 0]; g.beginPath(); g.ellipse(0, 0, 4, 2, 0, 0, 6.28); g.fill(); g.restore(); } }), alphaTest: .4, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 })
};
function decals(ch, list) {
  const by = {};
  for (const [k, x, z, s, a] of list) { const g = new T.PlaneGeometry(s, s * (.6 + ((x * 7.3 + z) % 1 + 1) % 1 * .5)).toNonIndexed(); M4.compose(V3.set(x, .02 + (k === 'blood' ? .01 : 0), z), Q.setFromEuler(E.set(-PI / 2, 0, a)), SC.set(1, 1, 1)); g.applyMatrix4(M4); const n = g.attributes.position.count; g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); (by[k] = by[k] || []).push(g); }
  for (const k in by) { const geo = mergeG([by[k]]); const m = new T.Mesh(geo, DECAL[k]); m.receiveShadow = true; m.renderOrder = 1; ch.group.add(m); ch.disp.push(geo); }
}
// costruzioni del giocatore: tronchi con corteccia e assi di legno vere
const PLANKM = TM.planks;
function logs(ps, x, y, z, r, h, rz = 0, ry = 0) { const g = vpart(new T.CylinderGeometry(r * .92, r, h, 8), '#ffffff', x, y, z, 0, ry, rz); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, Math.atan2(p.getZ(i) - z, p.getX(i) - x) / 6.28 * 1.5, p.getY(i) / 1.5); ps.push(g); }
function board(ps, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { ps.push(boxUV(vpart(new T.BoxGeometry(w, h, d), '#ffffff', x, y, z, rx, ry, rz), 1.2)); }
const BUILD_GEO = {
  torcia: mergeG([[vpart(new T.CylinderGeometry(.05, .065, 1.3, 6), '#6a4428', 0, .65, 0), vpart(new T.CylinderGeometry(.095, .075, .24, 7), '#c8b088', 0, 1.32, 0), vpart(new T.CylinderGeometry(.1, .1, .04, 7), '#7a5a3a', 0, 1.2, 0), vpart(new T.DodecahedronGeometry(.13, 0), '#5c5c55', .1, .06, .05), vpart(new T.DodecahedronGeometry(.11, 0), '#5c5c55', -.09, .05, -.06)]]),
  muro: (() => { const L4 = [], P = [], R4 = rng(31); [-.8, -.4, 0, .4, .8].forEach((x, i) => { const h = 2.1 + (i % 2) * .25 + R4() * .1; logs(L4, x, h / 2, 0, .19, h); L4.push(vpart(new T.ConeGeometry(.17, .45, 8), '#d8c8a8', x, h + .22, 0)); }); board(P, 2.1, .16, .08, 0, .7, .22); board(P, 2.1, .16, .08, 0, 1.6, .22); board(P, .14, 1.3, .08, 0, 1.15, .24, 0, 0, .55); return mergeG([L4, P]); })(),
  porta: (() => { const L4 = [], P = [], M = []; logs(L4, -.95, 1.25, 0, .16, 2.5); logs(L4, .95, 1.25, 0, .16, 2.5); logs(L4, 0, 2.42, 0, .13, 2.2, PI / 2); for (let i = 0; i < 5; i++) board(P, .3, 1.95, .1, -.62 + i * .31, 1.02, 0); board(P, .16, 1.6, .1, 0, 1, .08, 0, 0, .75); M.push(vpart(new T.BoxGeometry(1.6, .1, .14), '#5a5a54', 0, .45, .04), vpart(new T.BoxGeometry(1.6, .1, .14), '#5a5a54', 0, 1.6, .04)); return mergeG([L4, P, M]); })(),
  pavimento: (() => { const P = []; for (let i = 0; i < 6; i++) board(P, 2, .1, .32, 0, .05, -.83 + i * .333); return mergeG([P]); })(),
  banco: (() => { const L4 = [], P = [], M = []; for (const [x, z] of [[-.8, -.36], [.8, -.36], [-.8, .36], [.8, .36]]) logs(L4, x, .45, z, .07, .9); for (let i = 0; i < 3; i++) board(P, 1.9, .08, .3, 0, .92, -.3 + i * .3); board(P, 1.7, .06, .7, 0, .3, 0);
    M.push(vpart(new T.BoxGeometry(.25, .18, .2), '#4a5a6a', .7, 1.05, .25), vpart(new T.BoxGeometry(.06, .06, .3), '#8a8a86', .7, 1.05, .45), vpart(new T.BoxGeometry(.5, .04, .08), '#7a5a3a', -.3, .98, .1, 0, .4), vpart(new T.BoxGeometry(.12, .1, .06), '#6a6a66', -.08, .98, .02, 0, .4), vpart(new T.CylinderGeometry(.12, .12, .25, 10), '#7a7a74', -.6, 1.08, -.2)); return mergeG([L4, P, M]); })(),
  faloLogs: (() => { const L4 = []; for (let i = 0; i < 4; i++) logs(L4, Math.cos(i * PI / 2) * .2, .25, -Math.sin(i * PI / 2) * .2, .09, 1.1, PI / 2.6, i * PI / 2); return mergeG([L4]); })(),
};
const BUILD_MAT = { muro: [BARKM, PLANKM], porta: [BARKM, PLANKM, CARM], pavimento: PLANKM, banco: [BARKM, PLANKM, CARM] };
const BUILD_PROP = TOON ? { cassa: ['q_Chest_Special', 1.2], sacco: ['ar_sleeping_bag', 1.1] } : { falo: ['stone_fire_pit', 1.7], cassa: ['wooden_crate_02', 1.1], sacco: ['ar_sleeping_bag', 1.1] };
const GROUNDT = new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: GRAD });
const INST_MAT = k => TOON ? (k === 'berry' ? VM : k === 'bush' ? LEAFT : k.startsWith('oak') || k.startsWith('pine') ? [TRUNKT, LEAFT] : k.startsWith('rock') ? ROCKM : VM) : k === 'berry' ? VM : k === 'bush' ? [COREM, FOLM] : k.startsWith('oak1') ? [BARKM, COREA, AUTM] : k.startsWith('oak') ? [BARKM, COREM, FOLM] : k.startsWith('pine') ? [BARKM, PINEM] : k.startsWith('rock') ? ROCKM : VM;


/* ================= MOBILI ================= */
const FURN = {
  frigo: { w: .8, d: .7, c: 'frigo', p: [[Bx(.8, 1.9, .7), '#d8d8d0', 0, .95, 0], [Bx(.82, .03, .72), '#a0a09a', 0, 1.25, 0], [Bx(.05, .5, .06), '#77776e', .3, 1.6, .37], [Bx(.05, .4, .06), '#77776e', .3, .9, .37]] },
  credenza: { w: 1.6, d: .6, c: 'credenza', p: [[Bx(1.6, .86, .6), '#7a5a3a', 0, .43, 0], [Bx(1.64, .06, .64), '#b8ae98', 0, .89, 0], [Bx(.02, .7, .02), '#3a2a1a', 0, .45, .31], [Bx(.2, .03, .03), '#c9b48a', -.4, .7, .31], [Bx(.2, .03, .03), '#c9b48a', .4, .7, .31]] },
  tavolo: { w: 1.4, d: .9, center: 1, p: [[Bx(1.4, .06, .9), '#8a6a42', 0, .75, 0], ...[[-.6, -.35], [.6, -.35], [-.6, .35], [.6, .35]].map(([x, z]) => [Bx(.07, .72, .07), '#5a3d22', x, .36, z]), [Bx(.45, .05, .45), '#6b4a26', -.4, .45, .72], [Bx(.45, .5, .05), '#6b4a26', -.4, .7, .93], [Bx(.45, .05, .45), '#6b4a26', .4, .45, -.72], [Bx(.45, .5, .05), '#6b4a26', .4, .7, -.93]] },
  letto: { w: 1.5, d: 2.1, p: [[Bx(1.5, .38, 2.1), '#6b4a26', 0, .19, 0], [Bx(1.4, .15, 1.95), '#d6d0c0', 0, .45, .04], [Bx(1.2, .12, .38), '#efe9dc', 0, .57, -.75], [Bx(1.44, .17, 1.2), '#5a6e8a', 0, .52, .42], [Bx(1.5, .9, .08), '#5a3d22', 0, .45, -1.06]] },
  armadio: { w: 1.4, d: .6, c: 'armadio', p: [[Bx(1.4, 2, .6), '#6b4a2a', 0, 1, 0], [Bx(.02, 1.8, .02), '#3a2a1a', 0, 1, .31], [Bx(.04, .25, .04), '#c9b48a', -.1, 1.1, .32], [Bx(.04, .25, .04), '#c9b48a', .1, 1.1, .32], [Bx(1.44, .06, .64), '#5a3d22', 0, 2.02, 0]] },
  comodino: { w: .5, d: .45, c: 'comodino', p: [[Bx(.5, .55, .45), '#7a5a3a', 0, .28, 0], [Bx(.12, .03, .03), '#c9b48a', 0, .4, .23], [Bx(.14, .3, .14), '#d9c9a0', .1, .7, 0]] },
  divano: { w: 2, d: .9, p: [[Bx(2, .4, .9), '#5a5a7a', 0, .2, 0], [Bx(2, .5, .22), '#4e4e6c', 0, .6, -.34], [Bx(.2, .3, .9), '#4e4e6c', -.9, .55, 0], [Bx(.2, .3, .9), '#4e4e6c', .9, .55, 0], [Bx(.8, .1, .6), '#6a6a8a', -.4, .45, .08], [Bx(.8, .1, .6), '#6a6a8a', .4, .45, .08]] },
  libreria: { w: 1.2, d: .35, c: 'libreria', p: [[Bx(1.2, 1.8, .35), '#5a3d22', 0, .9, 0], ...[.45, .95, 1.45].map(y => [Bx(1.1, .3, .26), ['#8a3a2a', '#3a5a7a', '#6a7a3a'][Math.round(y * 2) % 3], 0, y, .03])] },
  tv: { w: 1.1, d: .45, p: [[Bx(1.1, .5, .45), '#3a3a3a', 0, .25, 0], [Bx(.9, .55, .06), '#111418', 0, .8, -.05], [Bx(.2, .06, .15), '#2a2a2a', 0, .52, -.05]] },
  vasca: { w: 1.6, d: .75, p: [[Bx(1.6, .55, .75), '#e8e8e2', 0, .28, 0], [Bx(1.45, .05, .6), '#9ab8c8', 0, .5, 0]] },
  wc: { w: .45, d: .65, p: [[Bx(.4, .4, .5), '#efefea', 0, .2, .05], [Bx(.42, .4, .16), '#efefea', 0, .5, -.24]] },
  lavabo: { w: .7, d: .5, c: 'lavabo', p: [[Bx(.7, .8, .5), '#9aa8a8', 0, .4, 0], [Bx(.72, .08, .52), '#e8e8e2', 0, .84, 0], [Bx(.6, .6, .04), '#a8c0c8', 0, 1.4, -.23]] },
  scaffale: { w: 1.6, d: .5, c: 'garage', p: [[Bx(1.6, .05, .5), '#77776e', 0, .4, 0], [Bx(1.6, .05, .5), '#77776e', 0, 1.1, 0], [Bx(1.6, .05, .5), '#77776e', 0, 1.8, 0], ...[[-.78, -.23], [.78, -.23], [-.78, .23], [.78, .23]].map(([x, z]) => [Bx(.05, 1.9, .05), '#5a5a54', x, .95, z]), [Bx(.4, .3, .3), '#8a6232', -.4, .58, 0], [Bx(.3, .2, .3), '#6a3a2a', .4, 1.23, 0]] }
};
const ROOMS = { ripostiglio: ['scaffale', 'credenza'], soggiorno: ['divano', 'tv', 'tavolo'], cucina: ['frigo', 'credenza', 'tavolo'], camera: ['letto', 'armadio', 'comodino'], bagno: ['vasca', 'lavabo', 'wc'], garage: ['scaffale', 'scaffale', 'credenza'] };
const ROOMS_X = { soggiorno: 'libreria', cucina: 'credenza', camera: 'libreria' }; // a volte un mobile in più
/* luoghi speciali: edifici trasformati, con bottino e pericoli propri */
const SPEC = {
  super: { n: 'Supermercato', sign: 'SUPERMERCATO', bg: '#b3261e', fg: '#fff6e0', wall: '#e4ecee', mat: 'plaster', floor: 'tiles', rooms: ['scaffale', 'frigo', 'scaffale', 'scaffale', 'frigo'], loot: 'super', z: [3, 5], col: '#ff5a4a', ic: 'S' },
  farmacia: { n: 'Farmacia', sign: '+ FARMACIA', bg: '#1f8a4c', fg: '#ffffff', wall: '#f2f2ee', mat: 'plaster', floor: 'tiles', rooms: ['scaffale', 'lavabo', 'comodino', 'scaffale'], loot: 'farmacia', z: [2, 3], col: '#5fe08a', ic: '+' },
  polizia: { n: 'Stazione di polizia', sign: 'POLIZIA', bg: '#1c3f8a', fg: '#ffffff', wall: '#c9ccd2', mat: 'brick', floor: 'tiles', rooms: ['armadio', 'scaffale', 'comodino', 'credenza'], loot: 'polizia', z: [3, 5], col: '#5a9aff', ic: 'P' },
  ferramenta: { n: 'Ferramenta', sign: 'FERRAMENTA', bg: '#e08a1e', fg: '#1d1207', wall: '#d8cbb0', mat: 'plaster', floor: 'concrete', rooms: ['scaffale', 'scaffale', 'credenza', 'scaffale'], loot: 'ferramenta', z: [2, 3], col: '#ffb040', ic: 'F' },
  fattoria: { n: 'Fattoria', sign: 'FATTORIA', bg: '#7a2a1a', fg: '#f6e7c4', wall: '#9a3a2a', mat: 'plaster', floor: 'laminate', rooms: ['credenza', 'frigo', 'scaffale', 'credenza'], loot: 'fattoria', z: [1, 3], col: '#e0c070', ic: 'C' },
  militare: { n: 'Base militare', sign: 'ZONA MILITARE', bg: '#3a4a2a', fg: '#e8e0b0', wall: '#a9b384', mat: 'concrete', floor: 'concrete', rooms: ['armadio', 'scaffale', 'scaffale', 'credenza'], loot: 'militare', z: [5, 8], col: '#c8d860', ic: 'M' },
  benzina: { n: 'Distributore', sign: 'BENZINA', bg: '#d8a020', fg: '#1d1207', wall: '#f0e8d8', mat: 'plaster', floor: 'tiles', rooms: ['scaffale', 'frigo', 'scaffale'], loot: 'benzina', z: [2, 4], col: '#ffc040', ic: 'G' },
  officina: { n: 'Officina', sign: 'OFFICINA', bg: '#3a4a5a', fg: '#f0f0f0', wall: '#c8c4b8', mat: 'concrete', floor: 'concrete', rooms: ['scaffale', 'scaffale'], loot: 'ferramenta', z: [1, 3], col: '#9ab8d8', ic: 'O' },
  motel: { n: 'Motel', sign: 'MOTEL', bg: '#c03a7a', fg: '#fff2f8', wall: '#e8d8c0', mat: 'brick', floor: 'laminate', rooms: ['letto', 'armadio', 'comodino'], loot: 'motel', z: [3, 5], col: '#ff7ab8', ic: 'H' },
  baita: { n: 'Baita nel bosco', wall: '#9a7048', mat: 'planks', floor: 'planks', rooms: ['letto', 'credenza', 'armadio'], z: [0, 1], col: '#c8a070', ic: 'b' },
  bunker: { n: 'Bunker', sign: 'BUNKER', bg: '#2a2a28', fg: '#e8c040', wall: '#c4c4bc', mat: 'concrete', floor: 'concrete', rooms: ['scaffale', 'credenza', 'armadio'], loot: 'bunker', z: [3, 5], col: '#ffd840', ic: 'B' }
};
const signTex = {};
function signMat(k) {
  if (signTex[k]) return signTex[k];
  const sp = SPEC[k], c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
  g.fillStyle = sp.bg; g.fillRect(0, 0, 512, 96); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 88);
  g.fillStyle = sp.fg; g.font = '800 54px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sp.sign, 256, 52, 480);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
  return signTex[k] = SM({ map: t, roughness: .8 });
}
const FLOOR = { soggiorno: '#8a6a4a', cucina: '#b8b0a0', camera: '#7a5a42', bagno: '#9ab0b8', garage: '#6a6a64' };

/* ================= LUCI ================= */
const hemi = new T.HemisphereLight('#ffffff', '#3a4a2a', .6); scene.add(hemi);
const sun = new T.DirectionalLight('#ffffff', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006;
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); scene.add(sun, sun.target);
const fill = new T.DirectionalLight(FN ? '#cfe2ff' : '#dfe4d2', 0); if (SMOOTH) scene.add(fill, fill.target);
const torch = new T.SpotLight('#ffe9b8', 0, 16, .5, .6, 1.4); scene.add(torch, torch.target);
const handL = new T.PointLight('#ffa040', 0, 12, 2); scene.add(handL);
const HT = (() => { const g = new T.Group(), st = new T.Mesh(new T.CylinderGeometry(.03, .04, .62, 6), new T.MeshLambertMaterial({ color: '#6a4428' })); st.position.y = -.25; g.add(st); const w = new T.Mesh(new T.CylinderGeometry(.06, .05, .14, 7), new T.MeshLambertMaterial({ color: '#c8b088' })); g.add(w); g.fl = []; for (let i = 0; i < 5; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ color: '#ffffff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); sp.userData = { ph: i / 5 }; g.fl.push(sp); scene.add(sp); } g.visible = false; scene.add(g); return g; })();
const fireLights = [0, 1, 2].map(() => { const l = new T.PointLight('#ff7a2a', 0, 14, 2); scene.add(l); return l; });
const PAL = {
  day: { bg: new T.Color('#c4bda4'), sky: L('#f6e6c8'), gr: L('#5e5e3a'), sun: L('#ffe6c0'), hi: .75, si: 2.05, exp: 1.05 },
  ...(FN ? { day: { bg: new T.Color('#86bfea'), sky: L('#b4dcff'), gr: L('#6f8a45'), sun: L('#fff1d6'), hi: 1.1, si: 2.5, exp: .92 } } : {}),
  ...(GRIM ? { day: { bg: new T.Color('#c39a72'), sky: L('#eed3ac'), gr: L('#54503a'), sun: L('#ffcf94'), hi: 1.25, si: 2.3, exp: .95 } } : {}),
  dusk: { bg: new T.Color('#c98a5c'), sky: L('#ffd2a1'), gr: L('#3a4a2a'), sun: L('#ffb070'), hi: .6, si: 1.6, exp: 1.05 },
  ...(FN ? { dusk: { bg: new T.Color('#f0a070'), sky: L('#ffc8a0'), gr: L('#4a5a34'), sun: L('#ffa86a'), hi: .9, si: 2.0, exp: 1.0 } } : {}),
  night: { bg: new T.Color('#0a0f1e'), sky: L('#4a5e8a'), gr: L('#0e140c'), sun: L('#8fabe6'), hi: .38, si: .45, exp: 1.25 },
  ...(FN ? { night: { bg: new T.Color('#141d38'), sky: L('#5b70b0'), gr: L('#1a2414'), sun: L('#9db8ff'), hi: .5, si: .55, exp: 1.2 } } : {}),
  ...(GRIM ? { night: { bg: new T.Color('#06080e'), sky: L('#33415e'), gr: L('#0a0d08'), sun: L('#7f97c8'), hi: .3, si: .38, exp: 1.2 } } : {})
};
const cBg = new T.Color(), cSky = new T.Color(), cGr = new T.Color(), cSun = new T.Color();
let nightW = 0;

/* ================= PERSONAGGI ================= */
const MAT = {}; const mat = c => MAT[c] || (MAT[c] = SM({ color: L(c), flatShading: true, roughness: .85 }));
function mk(geo, m, x, y, z, parent) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; }
function person(o) {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const legs = [1, -1].map(s => { const l = new T.Group(); l.position.set(s * .14, .76, 0); mk(Bx(.22, .76, .24), mat(o.pants), 0, -.38, 0, l); if (o.boots) mk(Bx(.24, .2, .32), mat(o.boots), 0, -.68, .04, l); body.add(l); return l; });
  mk(Bx(.6, .72, .36), mat(o.shirt), 0, 1.12, 0, body);
  if (o.vest) mk(Bx(.64, .5, .4), mat(o.vest), 0, 1.18, 0, body);
  if (o.pack) mk(Bx(o.pack > 8 ? .56 : .46, o.pack > 8 ? .7 : .52, .26), mat(o.pack > 8 ? '#4f5a34' : '#5a4426'), 0, 1.15, -.31, body);
  const head = new T.Group(); head.position.set(0, 1.7, 0); body.add(head);
  mk(Bx(.42, .42, .42), mat(o.skin), 0, 0, 0, head);
  if (o.hair) mk(Bx(.46, .14, .46), mat(o.hair), 0, .23, 0, head);
  if (o.hat === 'elmetto') mk(new T.SphereGeometry(.3, 8, 5, 0, 6.29, 0, 1.6), mat('#4f5a34'), 0, .15, 0, head);
  else if (o.hat) { mk(Bx(.46, .16, .46), mat('#4a5a6a'), 0, .27, 0, head); mk(Bx(.46, .04, .2), mat('#3a4856'), 0, .2, .3, head); }
  for (const s of [-1, 1]) { const e = new T.Mesh(Bx(.07, .05, .02), o.eyes ? new T.MeshBasicMaterial({ color: '#ff2a1a' }) : mat('#1a1410')); e.position.set(s * .1, .04, .215); head.add(e); }
  const arms = [1, -1].map(s => { const a = new T.Group(); a.position.set(s * .4, 1.42, 0); mk(Bx(.18, .66, .2), mat(o.arms || o.shirt), 0, -.3, 0, a); body.add(a); return a; });
  scene.add(g); return { g, body, legs, arms, head };
}
const WPROP = { pala: ['t_Shovel', 1.15, PI], ascia: ['hatchet', .62, PI], asciaf: ['wooden_axe', .85, PI], mazza: ['baseball_bat', .95, -PI / 2], chiodata: ['baseball_bat', .95, -PI / 2], machete: ['machete', .8, PI], spranga: ['crowbar_01', .78, PI] };
function weaponMesh(id) {
  const w = new T.Group(); if (!id) return w;
  const wp = WPROP[id];
  if (wp && PROPS[wp[0]]) {
    const inner = PROPS[wp[0]].clone(true), wrap = new T.Group(); inner.rotation.x = wp[2]; wrap.add(inner);
    let bb = new T.Box3().setFromObject(wrap); const sz = bb.getSize(new T.Vector3()); wrap.scale.setScalar(wp[1] / Math.max(sz.y, .01));
    bb = new T.Box3().setFromObject(wrap); const c = bb.getCenter(new T.Vector3()); wrap.position.set(-c.x, -bb.max.y + .08, -c.z);
    inner.traverse(o => { if (o.isMesh) o.castShadow = true; }); w.add(wrap);
    if (id === 'chiodata') for (let i = 0; i < 6; i++) mk(Bx(.22, .025, .025), mat('#9a9a90'), 0, -.55 - i * .065, 0, w).rotation.y = i * 1.1;
    w.position.set(0, -.58, 0); w.rotation.x = 1.25; return w;
  }
  const Lg = id === 'lancia' ? 1.8 : 1;
  mk(Cy(.04, .04, Lg, 6), mat('#5a3d22'), 0, -Lg / 2, 0, w);
  if (id === 'ascia' || id === 'asciaf') mk(Bx(.06, .26, .3), mat(id === 'asciaf' ? '#c8ccd2' : '#8a8a82'), 0, -.85, .14, w);
  else if (id === 'piccone' || id === 'picconef') mk(Bx(.06, .1, .7), mat(id === 'picconef' ? '#c8ccd2' : '#8a8a82'), 0, -.92, 0, w);
  else if (id === 'pistola' || id === 'fucile') { w.clear(); const g = id === 'fucile'; mk(Bx(.07, .14, g ? 1.1 : .32), mat('#2a2a28'), 0, 0, g ? .35 : .12, w); mk(Bx(.06, .2, .09), mat(g ? '#5a3d22' : '#3a3a36'), 0, -.13, 0, w); if (g) mk(Bx(.08, .16, .4), mat('#5a3d22'), 0, -.03, -.3, w); w.position.set(0, -.1, .05); return w; }
  else if (id === 'lancia') mk(Co(.07, .3, 5), mat('#cfcfc4'), 0, -Lg - .1, 0, w).rotation.x = PI;
  else { mk(Cy(.09, .05, .7, 7), mat(id === 'chiodata' ? '#6b4a26' : '#c9a46a'), 0, -.7, 0, w); if (id === 'chiodata') for (let i = 0; i < 5; i++) mk(Bx(.24, .03, .03), mat('#9a9a90'), 0, -.5 - i * .09, 0, w).rotation.y = i; }
  w.position.set(0, -.58, 0); w.rotation.x = 1.25; return w;
}
/* --- modelli Mixamo --- */
const ASSETS = { ok: false, chars: {}, clips: {} };
const HERO = () => FN && ASSETS.chars.kevin3d && ASSETS.clips.p_idle ? 'kevin3d' : ASSETS.chars.q_Characters_Matt ? 'q_Characters_Matt' : ASSETS.chars.alex ? 'alex' : 'survivor';
const QSCALE = .58;
const QP = { jump: 'Jump', no: 'No', wave: 'Wave', idle: 'Idle', walk: 'Walk', run: 'Run', sneak: 'Walk', attack: 'Slash', punch: 'Punch', pick: 'Duck', die: 'Death', talk: 'Yes', hit: 'HitReact', idle_gun: 'Idle_Gun', walk_gun: 'Walk_Gun', run_gun: 'Run_Gun', shoot: 'Idle_Gun' };
const QZ = { idle: 'Idle', walk: 'Walk', run: 'Run_Arms', attack: 'Punch', death: 'Death', crawl: 'Crawl', biting: 'Idle_Attack', scream: 'Idle_Attack', hit: 'HitReact' };
const QWEAP = { pompa: 'Shotgun', mitra: 'SMG', revolver: 'Pistol', cecchino: 'Rifle', coltello: 'Knife', ascia: 'Axe', asciaf: 'Axe', lancia: 'Spear', mazza: 'WoodenBat_Saw', chiodata: 'WoodenBat_Barbed', machete: 'Knife', spranga: 'WoodenBat_Saw', pistola: 'Pistol', fucile: 'Rifle', piccone: 'Axe', picconef: 'Axe' };
const QWNAMES = ['Axe', 'Guitar', 'Knife', 'Pistol', 'Rifle', 'Shotgun', 'SMG', 'Spear', 'WoodenBat_Barbed', 'WoodenBat_Saw', 'AK', 'GrenadeLauncher', 'Knife_1', 'Knife_2', 'Revolver', 'Revolver_Small', 'RocketLauncher', 'ShortCannon', 'Shovel', 'Sniper', 'Sniper_2'];
async function loadAssets(onp) {
  try {
    const GL = new T.GLTFLoader(), files = TOON ? ['q_Characters_Matt', 'q_Characters_Lis', 'q_Characters_Sam', 'q_Characters_Shaun', 't_Character_Soldier', 't_Character_Enemy', 't_Character_Hazmat', 'q_Zombie_Basic', 'q_Zombie_Chubby', 'q_Zombie_Ribcage', 'q_Zombie_Arm'] : ['survivor', 'zgirl', 'zcop', 'alex', 'jody']; let done = 0;
    const get = u => new Promise((res, rej) => GL.load(u, g => { onp(++done / (files.length + 1)); res(g); }, undefined, rej));
    const opt = f => f.startsWith('q_') || f.startsWith('t_') ? get(propURL(f)).catch(() => null) : ['alex', 'jody', 'hz1', 'hz2', 'kevin3d', 'lia3d'].includes(f) ? get('assets/' + f + '.json').catch(() => null) : get('assets/' + f + '.json');
    if (TOON && GRIM) files.push('hz1', 'hz2'); if (TOON && FN) files.push('kevin3d', 'lia3d');
    const [aj, ...gs] = await Promise.all([(TOON && !SMOOTH ? Promise.resolve({}) : fetch('assets/anims.json').then(r => { if (!r.ok) throw new Error('anims'); return r.json(); }).catch(e => { if (TOON) return {}; throw e; })).then(j => { onp(++done / (files.length + 1)); return j; }), ...files.map(opt)]);
    gs.forEach((g, i) => { if (!g) return; if (files[i].startsWith('q_') || files[i].startsWith('t_')) { g.scene.userData.anims = g.animations; g.scene.userData.q = 1; toonify(g.scene); }
      const sc = g.scene; sc.updateMatrixWorld(true);
      let lo = 1e9, hi2 = -1e9; const wp = new T.Vector3();
      sc.traverse(o => { if (o.isBone) { o.getWorldPosition(wp); lo = Math.min(lo, wp.y); hi2 = Math.max(hi2, wp.y); } });
      const h = (hi2 - lo) * 1.04;
      sc.userData.k = h > .01 ? 1.78 / h : 1;
      sc.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; } });
      ASSETS.chars[files[i]] = sc;
    });
    if (ASSETS.chars.q_Characters_Matt) { const kq = ASSETS.chars.q_Characters_Matt.userData.k; for (const n in ASSETS.chars) if (n.startsWith('q_')) ASSETS.chars[n].userData.k = kq * QSCALE * (n.includes('Zombie') ? .85 : 1); else if (n.startsWith('t_')) ASSETS.chars[n].userData.k *= QSCALE; }
    for (const [n, ht] of [['hz1', 1.42], ['hz2', 1.36], ['kevin3d', 1.55], ['lia3d', 1.47]]) if (ASSETS.chars[n]) { const sc = ASSETS.chars[n], b = new T.Box3().setFromObject(sc); sc.userData.k = ht / Math.max(.01, b.max.y - b.min.y); } // altezza come i personaggi stilizzati
    for (const k in aj) ASSETS.clips[k] = T.AnimationClip.parse(aj[k]);
    await Promise.all(PROP_LIST.map(n => new Promise(res => GL.load(propURL(n), g => {
      const sc = g.scene; sc.updateMatrixWorld(true); const b = new T.Box3().setFromObject(sc), sz = b.getSize(new T.Vector3());
      sc.userData = { sx: sz.x || 1, sz: sz.z || 1, cx: (b.min.x + b.max.x) / 2, cz: (b.min.z + b.max.z) / 2, my: b.min.y, ry: PROP_RY[n] || 0 };
      PROPS[n] = sc; res();
    }, undefined, () => res()))));
    ASSETS.ok = TOON ? !!(T.SkeletonUtils && ASSETS.chars.q_Characters_Matt) : !!(T.SkeletonUtils && ASSETS.clips.p_idle && ASSETS.clips.z_run);
    loadExtraProps(GL);
  } catch (e) { console.warn('Modelli non caricati, uso quelli semplici', e); }
}
// gli oggetti in più arrivano dopo, a gioco già partito: poi il mondo vicino si ricostruisce con i modelli nuovi
function fixMats(sc) { sc.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.metalness = Math.min(m.metalness, .1); m.roughness = Math.max(m.roughness, .6); }); }); }
/* ===== NATURA (Quaternius Stylized Nature): alberi, rocce, cespugli, erba e dettagli, solo per i chunk vicini ===== */
const GEO_HI = {}; let HI_OK = false; const USE_NATURE = false; // natura Quaternius spenta: si preferisce lo stile cartoon originale
const HI_SETS = { oak: ['CommonTree_2', 'CommonTree_3', 'CommonTree_4', 'CommonTree_5'], pine: ['Pine_1', 'Pine_2', 'Pine_4', 'Pine_5'], dead: ['DeadTree_1', 'DeadTree_3'], rock: ['Rock_Medium_1', 'Rock_Medium_2', 'Rock_Medium_3'], bush: ['Bush_Common'], grass: ['Grass_Common_Short', 'Grass_Wispy_Short'],
  fiori: ['Flower_3_Group', 'Flower_4_Group', 'Clover_1', 'Bush_Common_Flowers'], bosco: ['Fern_1', 'Mushroom_Common', 'Plant_1_Big', 'Fern_1'], sassi: ['Pebble_Round_1', 'Pebble_Round_3', 'Pebble_Square_2'] };
function geoBox(g) { g.computeBoundingBox(); return g.boundingBox.getSize(new T.Vector3()); }
function mergeNode(node, maps) {
  node.updateMatrixWorld(true); const pos = [], nor = [], uv = [], col = [], idx = [], groups = [], mats = []; let vo = 0;
  node.traverse(o => { if (!o.isMesh) return; const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = g.attributes.position.count, m = o.material;
    let mi = mats.indexOf(m); if (mi < 0) { mats.push(m); mi = mats.length - 1; }
    const P = g.attributes.position.array, N = g.attributes.normal ? g.attributes.normal.array : null, U = g.attributes.uv ? g.attributes.uv.array : null, C = g.attributes.color;
    for (let i = 0; i < n; i++) { pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); nor.push(N ? N[i * 3] : 0, N ? N[i * 3 + 1] : 1, N ? N[i * 3 + 2] : 0); uv.push(U ? U[i * 2] : 0, U ? U[i * 2 + 1] : 0); if (C) { const q = C.normalized ? (C.array instanceof Uint16Array ? 65535 : C.array instanceof Uint8Array ? 255 : 1) : 1; col.push(C.getX(i) / q, C.getY(i) / q, C.getZ(i) / q); } else col.push(1, 1, 1); }
    const I = g.index ? g.index.array : [...Array(n).keys()], st = idx.length; for (const k of I) idx.push(k + vo); groups.push([st, I.length, mi]); vo += n; });
  const G2 = new T.BufferGeometry(); G2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G2.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G2.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G2.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  G2.setIndex(idx); for (const [s, c, m] of groups) G2.addGroup(s, c, m);
  G2.userData.mats = mats.map(m => { const nm = m.name || '', leaf = /Leaf|Leaves|Grass|Flower/.test(nm), map = nm === 'Leaves_TwistedTree' && maps && maps.Leaves_NormalTree ? maps.Leaves_NormalTree : m.map;
    return new T.MeshToonMaterial({ map, gradientMap: GRAD, alphaTest: leaf ? .42 : 0, side: T.DoubleSide, vertexColors: true, color: L(nm === 'Grass' ? '#9ccc5e' : nm === 'Leaves_TwistedTree' ? '#b8e08a' : leaf ? '#ffffff' : '#f2f2f2') }); });
  return G2;
}
async function loadNature(GL) {
  const g = await new Promise((res, rej) => GL.load('assets/n/nature.json', res, undefined, rej)); const by = {};
  for (const c of g.scene.children) by[c.name] = c; const maps = {}; g.scene.traverse(o => { if (o.isMesh && o.material.map) maps[o.material.name] = o.material.map; });
  const fit = (geo, h, w) => { const s = geoBox(geo), k = h ? h / s.y : w / Math.max(s.x, s.z); geo.scale(k, k, k); geo.computeBoundingBox(); geo.translate(0, -geo.boundingBox.min.y, 0); return geo; };
  const hOf = gg => geoBox(gg).y, wOf = gg => { const s = geoBox(gg); return Math.max(s.x, s.z); };
  const tgt = { oak: [hOf(GEO.oak[0]) * 1.15], pine: [hOf(GEO.pine[0]) * 1.1], dead: [hOf(GEO.oak[0]) * 1.05], rock: [0, wOf(GEO.rock[0]) * 1.05], bush: [0, wOf(GEO.bush) * 1.1], grass: [hOf(GEO.grass) * 1.2], fiori: [.42], bosco: [.55], sassi: [0, .38] };
  for (const k in HI_SETS) GEO_HI[k] = HI_SETS[k].filter(n => by[n]).map(n => { const gg = mergeNode(by[n], maps); const [h, w] = tgt[k]; if (k === 'fiori' && n.startsWith('Bush')) return fit(gg, 0, .9); return fit(gg, h, w); });
  HI_OK = GEO_HI.oak.length > 0 && GEO_HI.pine.length > 0 && GEO_HI.rock.length > 0;
}
/* ===== ANIMALI ANIMATI: cervo, mucca, cane ===== */
const ANM = {};
const ANM_H = { cervo: 1.95, mucca: 1.55, cane: .8, cavallo: 1.9 };
async function loadAnimals(GL) {
  await Promise.all(Object.keys(ANM_H).map(k => new Promise(res => GL.load('assets/n/' + k + '.json', g => { const sc = g.scene; toonify(sc); sc.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    sc.updateMatrixWorld(true); const b = new T.Box3().setFromObject(sc), s = b.getSize(new T.Vector3()); const clips = {}; for (const a of g.animations) clips[a.name.split('|').pop()] = a;
    ANM[k] = { sc, k: ANM_H[k] / (s.y || 1), clips }; res(); }, undefined, () => res()))));
}
function animalModel(A) {
  const M = ANM[A.k]; if (!M || !T.SkeletonUtils) return false;
  const o = T.SkeletonUtils.clone(M.sc); o.scale.setScalar(M.k * (A.k === 'cervo' && !A.male ? .9 : 1)); A.g.add(o);
  const mixer = new T.AnimationMixer(o), acts = {}; for (const n in M.clips) acts[n] = mixer.clipAction(M.clips[n]);
  if (acts.Death) { acts.Death.setLoop(T.LoopOnce, 1); acts.Death.clampWhenFinished = true; }
  A.mix = { mixer, acts, cur: null }; return true;
}
function animalAnim(a, name, dt) {
  const m = a.mix; if (!m) return; const act = m.acts[name] || m.acts.Idle;
  if (m.cur !== act) { if (m.cur) m.cur.fadeOut(.25); act.reset().fadeIn(.25).play(); m.cur = act; }
  m.mixer.update(dt);
}
function loadExtraProps(GL) {
  let left = PROP_EXTRA.length + (TOON ? 1 : 0) + (TOON && USE_NATURE ? 1 : 0);
  if (TOON) { if (USE_NATURE) loadNature(GL).then(done, done); loadAnimals(GL).then(done, done); }
  loadUAL();
  for (const n of PROP_EXTRA) GL.load(propURL(n), g => {
    const sc = g.scene; if (n.startsWith('n_car_')) sc.rotation.x = -PI / 2; sc.updateMatrixWorld(true); fixMats(sc); toonify(sc); if (n.startsWith('k_')) sc.traverse(o => { if (o.isMesh && o.material && o.material.color) { o.material = o.material.clone(); o.material.color.multiply(new T.Color('#a89a86')); } }); /* colori pastello di Kenney: più spenti, da apocalisse */ const b = new T.Box3().setFromObject(sc), sz = b.getSize(new T.Vector3());
    sc.userData = { sx: sz.x || 1, sz: sz.z || 1, cx: (b.min.x + b.max.x) / 2, cz: (b.min.z + b.max.z) / 2, my: b.min.y, ry: PROP_RY[n] || 0 };
    PROPS[n] = sc; done();
  }, undefined, done);
  function done() { if (--left > 0) return; ASSETS.extra = true; buildIcons(); for (const b of builds) decorBuild(b); for (const k in evObjs) { scene.remove(evObjs[k].g); delete evObjs[k]; } if (G && hero) { refreshHero(); for (const n of npcs) if (n.weapon) attachWeapon(n.c, n.weapon); } if (G && chunks.size) { for (const [k, ch] of [...chunks]) dropChunk(k, ch); S.inside = null; updateChunks(); } }
}
/* ===== ICONE 3D: disegnate dal gioco stesso, nello stesso stile cartoon ===== */
async function buildIcons() {
  if (!TOON || !window.ICON) return;
  const R = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(112, 112); R.setPixelRatio(1); R.outputEncoding = T.sRGBEncoding;
  const sc = new T.Scene(); sc.add(new T.HemisphereLight('#ffffff', '#6a5a4a', 1.15)); const dl = new T.DirectionalLight('#fff4e0', 1.4); dl.position.set(2, 4, 3); sc.add(dl);
  const cam = new T.PerspectiveCamera(28, 1, .01, 100);
  const M = c => new T.MeshToonMaterial({ color: L(c), gradientMap: GRAD });
  const ms = (geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, typeof c === 'string' ? M(c) : c); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
  const grp = (...k) => { const g = new T.Group(); k.forEach(o => g.add(o)); return g; };
  const Cyl = (a, b, h, s = 12) => new T.CylinderGeometry(a, b, h, s), Box = (w, h, d) => new T.BoxGeometry(w, h, d), Sph = (r, w = 12, hh = 8) => new T.SphereGeometry(r, w, hh);
  const q = {}; await Promise.all(['Axe', 'Spear', 'WoodenBat_Saw', 'WoodenBat_Barbed', 'Knife', 'Pistol', 'Rifle', 'Shotgun', 'SMG'].map(n => new Promise(res => new T.GLTFLoader().load('assets/q/' + n + '.json', g => { toonify(g.scene); q[n] = g.scene; res(); }, undefined, () => res()))));
  const qm = (n, rz = 0, rx = 0) => { if (!q[n]) return null; const o = q[n].clone(true); o.rotation.set(rx, 0, rz); return grp(o); };
  const log = (x, y, z) => grp(ms(Cyl(.17, .17, 1.1, 12), '#8a5a32', x, y, z, 0, 0, PI / 2), ms(Cyl(.14, .14, 1.12, 12), '#e0b27a', x, y, z, 0, 0, PI / 2));
  const boot = x => grp(ms(Box(.28, .42, .3), '#6a4428', x, .21, 0), ms(Box(.3, .2, .5), '#5a3a22', x, .1, .12), ms(Box(.32, .05, .52), '#2a2a2a', x, .01, .12));
  const D = {
    torcia: () => grp(ms(Cyl(.05, .065, .9, 8), '#6a4428', 0, 0, 0, 0, 0, .5), ms(Cyl(.1, .08, .22, 8), '#c8b088', -.2, .38, 0, 0, 0, .5), ms(new T.ConeGeometry(.14, .38, 8), '#ff9a2a', -.27, .6, 0, 0, 0, .5), ms(new T.ConeGeometry(.08, .22, 8), '#ffe07a', -.25, .56, .05, 0, 0, .5)),
    legno: () => grp(log(0, 0, -.2), log(0, 0, .2), log(0, .32, 0)),
    pietra: () => grp(ms(new T.DodecahedronGeometry(.38, 0), '#9a978c', -.12, .2, 0), ms(new T.DodecahedronGeometry(.26, 0), '#7e7c72', .3, .12, .15, .5, .5, 0)),
    metallo: () => grp(ms(Box(.9, .05, .55), '#8a8e94', 0, .1, 0, 0, .3, .15), ms(Box(.6, .05, .4), '#c06a3a', .1, .2, .1, .2, -.4, -.1), ms(Cyl(.06, .06, .8, 10), '#6a6e74', -.1, .3, -.1, 0, .6, PI / 2)),
    stoffa: () => grp(ms(Box(.8, .14, .55), '#d8c8a0', 0, .07, 0), ms(Box(.75, .14, .5), '#6a8ab0', .03, .21, 0, 0, .15, 0), ms(Box(.7, .12, .48), '#b05a4a', -.02, .34, .02, 0, -.1, 0)),
    chiodi: () => { const g = new T.Group(); for (let i = 0; i < 6; i++) { const a = i * 1.1; g.add(grp(ms(Cyl(.025, .025, .55, 6), '#a8a8a0', 0, 0, 0), ms(Cyl(.07, .07, .03, 10), '#8a8a84', 0, .28, 0))); g.children[i].position.set(Math.cos(a) * .2, .05, Math.sin(a) * .2); g.children[i].rotation.set(PI / 2, a, .3); } return g; },
    bacche: () => { const g = new T.Group(); [[0, .15, 0], [.18, .12, .1], [-.16, .12, .1], [.05, .12, -.18], [-.1, .3, -.02], [.12, .3, .02]].forEach(([x, y, z]) => g.add(ms(Sph(.13), '#d23a3a', x, y, z))); g.add(ms(Sph(.25, 8, 4), '#4f9a3e', -.15, .35, -.15, 0, 0, .8)); g.children[g.children.length - 1].scale.set(1, .25, .6); return g; },
    carne: () => grp(ms(new T.SphereGeometry(.42, 14, 8), '#c8404a', 0, .14, 0, 0, 0, 0), ms(new T.SphereGeometry(.3, 12, 8), '#f0d8c8', .18, .2, .1), ms(Cyl(.06, .06, .6, 8), '#f2ece0', -.35, .16, 0, 0, 0, PI / 2), ms(new T.SphereGeometry(.09, 8, 6), '#f2ece0', -.66, .16, 0)),
    carnecotta: () => grp(ms(new T.SphereGeometry(.42, 14, 8), '#8a4a22', 0, .14, 0), ms(Box(.5, .03, .06), '#4a2410', 0, .4, .1, 0, .5, 0), ms(Box(.5, .03, .06), '#4a2410', 0, .4, -.1, 0, .5, 0), ms(Cyl(.06, .06, .6, 8), '#f2ece0', -.35, .16, 0, 0, 0, PI / 2), ms(new T.SphereGeometry(.09, 8, 6), '#f2ece0', -.66, .16, 0)),
    libro_patente: () => grp(ms(Box(.62, .14, .82), '#c83a3a', 0, .07, 0), ms(Box(.56, .12, .78), '#f2ead6', .04, .07, 0), ms(Box(.4, .02, .5), '#ffffff', 0, .145, -.05)),
    libro_scasso: () => grp(ms(Box(.62, .14, .82), '#3a3a4a', 0, .07, 0), ms(Box(.56, .12, .78), '#f2ead6', .04, .07, 0), ms(Box(.4, .02, .5), '#ffffff', 0, .145, -.05)),
    libro_soccorso: () => grp(ms(Box(.62, .14, .82), '#e8e8e0', 0, .07, 0), ms(Box(.56, .12, .78), '#f2ead6', .04, .07, 0), ms(Box(.4, .02, .5), '#ffffff', 0, .145, -.05)),
    libro_trappole: () => grp(ms(Box(.62, .14, .82), '#8a6a3a', 0, .07, 0), ms(Box(.56, .12, .78), '#f2ead6', .04, .07, 0), ms(Box(.4, .02, .5), '#ffffff', 0, .145, -.05)),
    libro_caccia: () => grp(ms(Box(.62, .14, .82), '#3a6a3a', 0, .07, 0), ms(Box(.56, .12, .78), '#f2ead6', .04, .07, 0), ms(Box(.4, .02, .5), '#ffffff', 0, .145, -.05)),
    libro_cucina: () => grp(ms(Box(.62, .14, .82), '#e8b040', 0, .07, 0), ms(Box(.56, .12, .78), '#f2ead6', .04, .07, 0), ms(Box(.4, .02, .5), '#ffffff', 0, .145, -.05)),
    libro_orto: () => grp(ms(Box(.62, .14, .82), '#6aaa4a', 0, .07, 0), ms(Box(.56, .12, .78), '#f2ead6', .04, .07, 0), ms(Box(.4, .02, .5), '#ffffff', 0, .145, -.05)),
    libro_pesca: () => grp(ms(Box(.62, .14, .82), '#3a7ab8', 0, .07, 0), ms(Box(.56, .12, .78), '#f2ead6', .04, .07, 0), ms(Box(.4, .02, .5), '#ffffff', 0, .145, -.05)),
    libro_fabbro: () => grp(ms(Box(.62, .14, .82), '#5a5a62', 0, .07, 0), ms(Box(.56, .12, .78), '#f2ead6', .04, .07, 0), ms(Box(.4, .02, .5), '#ffffff', 0, .145, -.05)),
    libro_furtivo: () => grp(ms(Box(.62, .14, .82), '#2a2a2a', 0, .07, 0), ms(Box(.56, .12, .78), '#f2ead6', .04, .07, 0), ms(Box(.4, .02, .5), '#ffffff', 0, .145, -.05)),
    medicinali: () => grp(ms(Box(.7, .45, .5), '#f2f2ee', 0, .22, 0), ms(Box(.42, .12, .02), '#d0282a', 0, .26, .26), ms(Box(.12, .38, .02), '#d0282a', 0, .26, .26)),
    daticura: () => grp(ms(Box(.6, .14, .44), '#4a5058', 0, .07, 0), ms(Box(.4, .02, .28), '#6ad0ff', 0, .15, 0)),
    campioni: () => grp(ms(Box(.7, .12, .3), '#d8dce0', 0, .06, 0), ...[-.22, 0, .22].map((a, i) => ms(Cyl(.06, .06, .4, 8), ['#7ad07a', '#d05a5a', '#5ab0e0'][i], a, .3, 0))),
    ruota: () => grp(ms(new T.TorusGeometry(.36, .15, 10, 20), '#2a2a2a', 0, .4, 0), ms(Cyl(.22, .22, .2, 14), '#b8bcc0', 0, .4, 0, PI / 2, 0, 0)),
    batteria: () => grp(ms(Box(.7, .45, .45), '#2a2e34', 0, .22, 0), ms(Box(.72, .06, .47), '#3a7ab8', 0, .46, 0), ms(Cyl(.06, .06, .1, 8), '#d84a3a', -.22, .52, 0), ms(Cyl(.06, .06, .1, 8), '#2a2a2a', .22, .52, 0)),
    tanica: () => grp(ms(Box(.5, .62, .3), '#c8302a', 0, .31, 0), ms(Cyl(.06, .06, .2, 8), '#2a2a2a', .15, .7, 0, 0, 0, -.5), ms(Box(.3, .08, .08), '#a8261f', -.05, .66, 0)),
    braccialetto: () => { const g2 = new T.Group(); const m = new T.Mesh(new T.TorusGeometry(.34, .07, 8, 22), new T.MeshToonMaterial({ color: L('#8a5a32'), gradientMap: GRAD })); m.rotation.x = 1.1; g2.add(m); const k = new T.Mesh(new T.SphereGeometry(.09, 8, 6), new T.MeshToonMaterial({ color: L('#c8a070'), gradientMap: GRAD })); k.position.set(.33, .1, 0); g2.add(k); return g2; },
    tanicav: () => grp(ms(Box(.5, .62, .3), '#7a7a72', 0, .31, 0), ms(Cyl(.06, .06, .2, 8), '#2a2a2a', .15, .7, 0, 0, 0, -.5), ms(Box(.3, .08, .08), '#5a5a54', -.05, .66, 0)),
    stufato: () => grp(ms(Cyl(.36, .3, .32, 16), '#3a3a3e', 0, .16, 0), ms(Cyl(.33, .33, .04, 16), '#a8562a', 0, .31, 0), ms(Sph(.07), '#e8a040', .1, .34, .05), ms(Sph(.06), '#c8302a', -.1, .34, -.05)),
    canna: () => grp(ms(Cyl(.025, .04, 1.6, 6), '#8a5a2e', 0, .1, 0, 0, 0, 1.2), ms(Cyl(.08, .08, .08, 10), '#3a3a3a', -.45, -.14, 0, PI / 2, 0, 0)),
    pesce: () => grp(ms(Sph(.24, 12, 8), '#8ab0c8', 0, .2, 0), ms(Box(.04, .3, .3), '#7aa0b8', -.34, .2, 0)),
    pescecotto: () => grp(ms(Sph(.24, 12, 8), '#b8783a', 0, .2, 0), ms(Box(.04, .3, .3), '#9a6030', -.34, .2, 0)),
    katana: () => grp(ms(Box(.05, 1.3, .14), '#d8dce0', 0, .65, 0), ms(Box(.05, .36, .1), '#2a1a12', 0, -.18, 0), ms(Box(.08, .04, .3), '#c8a040', 0, .02, 0)),
    punte: () => grp(ms(Box(1.4, .14, .3), '#7a5434', 0, .07, 0), ...[-.5, -.17, .17, .5].map(x => ms(new T.ConeGeometry(.07, .6, 5), '#c8a878', x, .38, 0, .4, 0, 0))),
    lattine: () => grp(ms(Cyl(.04, .04, .9), '#7a5434', -.5, .45, 0), ms(Cyl(.04, .04, .9), '#7a5434', .5, .45, 0), ms(Box(1, .01, .01), '#d8d0c0', 0, .7, 0), ms(Cyl(.07, .07, .16, 8), '#b8bcc0', -.15, .55, 0), ms(Cyl(.07, .07, .16, 8), '#c8302a', .15, .55, 0)),
    orto: () => grp(ms(Box(1.2, .3, .8), '#7a5434', 0, .15, 0), ms(Box(1.1, .05, .7), '#4a3020', 0, .31, 0), ms(Sph(.16), '#5aa83a', -.3, .42, 0), ms(Sph(.16), '#5aa83a', .3, .42, 0), ms(Sph(.05), '#d23a3a', .35, .52, .08)),
    cibo: () => grp(ms(Cyl(.3, .3, .5, 16), '#c8c8c0', 0, .25, 0), ms(Cyl(.305, .305, .28, 16), '#d84a2a', 0, .25, 0), ms(Cyl(.26, .26, .02, 16), '#e8e8e0', 0, .51, 0)),
    acqua: () => grp(ms(Cyl(.2, .2, .6, 14), '#7ac8f0', 0, .3, 0), ms(Cyl(.08, .2, .2, 14), '#7ac8f0', 0, .7, 0), ms(Cyl(.085, .085, .14, 12), '#2a5ab0', 0, .86, 0), ms(Cyl(.205, .205, .2, 14), '#f0f0f0', 0, .32, 0)),
    bende: () => grp(ms(Cyl(.28, .28, .34, 18), '#f2efe6', 0, .28, 0, PI / 2, 0, 0), ms(Cyl(.08, .08, .35, 10), '#d8d4c8', 0, .28, 0, PI / 2, 0, 0), ms(Box(.34, .02, .5), '#f2efe6', .1, .02, .35, 0, .3, 0)),
    medkit: () => grp(ms(Box(.8, .5, .45), '#f0f0ea', 0, .25, 0), ms(Box(.36, .1, .02), '#d83a2a', 0, .27, .23), ms(Box(.1, .36, .02), '#d83a2a', 0, .27, .23), ms(Box(.3, .08, .08), '#3a3a3a', 0, .55, 0)),
    pile: () => grp(ms(Cyl(.12, .12, .55, 14), '#2a2a2a', -.14, .28, 0), ms(Cyl(.125, .125, .2, 14), '#d8a020', -.14, .4, 0), ms(Cyl(.04, .04, .05, 8), '#c8c8c0', -.14, .58, 0), ms(Cyl(.12, .12, .55, 14), '#2a2a2a', .16, .28, 0, 0, 0, .25), ms(Cyl(.125, .125, .2, 14), '#d8a020', .2, .38, 0, 0, 0, .25)),
    smartwatch: () => grp(ms(Box(.36, .1, .42), '#2a2a32', 0, .1, 0), ms(Box(.3, .02, .34), new T.MeshBasicMaterial({ color: '#6ad0ff' }), 0, .16, 0), ms(Box(.24, .05, .5), '#3a3a42', 0, .04, -.42, -.25, 0, 0), ms(Box(.24, .05, .5), '#3a3a42', 0, .04, .42, .25, 0, 0), ms(Box(.06, .06, .08), '#c8c8d0', .2, .1, 0)),
    piccone: () => grp(ms(Cyl(.04, .04, 1.1, 8), '#8a5a32', 0, 0, 0), ms(Box(.9, .1, .08), '#8a8a82', 0, .5, 0, 0, 0, .12)),
    picconef: () => grp(ms(Cyl(.04, .04, 1.1, 8), '#8a5a32', 0, 0, 0), ms(Box(.9, .1, .08), '#c8ccd2', 0, .5, 0, 0, 0, .12)),
    spranga: () => grp(ms(Cyl(.035, .035, 1.1, 8), '#3a3a44', 0, 0, 0, 0, 0, .1), ms(Cyl(.035, .035, .25, 8), '#3a3a44', .1, .6, 0, 0, 0, -1)),
    munizioni: () => { const g = new T.Group(); [-.18, 0, .18].forEach((x, i) => g.add(grp(ms(Cyl(.07, .07, .35, 12), '#c9a24a', x, .18, i * .05), ms(new T.ConeGeometry(.07, .15, 12), '#b87333', x, .42, i * .05)))); return g; },
    cappello: () => grp(ms(new T.SphereGeometry(.32, 14, 8, 0, 6.3, 0, 1.6), '#3a6a3a', 0, 0, 0), ms(Box(.4, .03, .3), '#2f5a2f', 0, 0, .28)),
    elmetto: () => grp(ms(new T.SphereGeometry(.38, 14, 8, 0, 6.3, 0, 1.6), '#4a5a3a', 0, 0, 0), ms(Cyl(.42, .42, .05, 16), '#3f4e30', 0, 0, 0)),
    giacca: () => grp(ms(Box(.6, .7, .3), '#c07a2a', 0, .35, 0), ms(Cyl(.1, .09, .65, 8), '#b06a22', -.38, .38, 0, 0, 0, .25), ms(Cyl(.1, .09, .65, 8), '#b06a22', .38, .38, 0, 0, 0, -.25), ms(Box(.3, .1, .32), '#8a5a22', 0, .72, 0)),
    giubbotto: () => grp(ms(Box(.6, .7, .32), '#3a4a3a', 0, .35, 0), ms(Box(.18, .16, .04), '#2f3c2f', -.14, .3, .17), ms(Box(.18, .16, .04), '#2f3c2f', .14, .3, .17), ms(Box(.16, .2, .3), '#3a4a3a', -.22, .75, 0), ms(Box(.16, .2, .3), '#3a4a3a', .22, .75, 0)),
    jeans: () => grp(ms(Box(.6, .14, .3), '#3a5a8a', 0, .75, 0), ms(Box(.26, .7, .26), '#3a5a8a', -.15, .35, 0, 0, 0, .05), ms(Box(.26, .7, .26), '#3a5a8a', .15, .35, 0, 0, 0, -.05)),
    scarponi: () => grp(boot(-.18), boot(.18)),
    zaino: () => grp(ms(Box(.6, .75, .35), '#6a7a3a', 0, .38, 0), ms(Box(.62, .22, .38), '#5a6a30', 0, .7, .02), ms(Box(.4, .3, .1), '#5a6a30', 0, .25, .2)),
    zainog: () => grp(ms(Box(.7, .9, .4), '#5a4a2a', 0, .45, 0), ms(Box(.72, .24, .42), '#4a3a20', 0, .86, .02), ms(Cyl(.16, .16, .8, 12), '#3a6a8a', 0, 1.05, 0, 0, 0, PI / 2), ms(Box(.45, .3, .1), '#4a3a20', 0, .3, .24)),
    ascia: () => qm('Axe'), asciaf: () => qm('Axe'), lancia: () => qm('Spear'), mazza: () => qm('WoodenBat_Saw'), chiodata: () => qm('WoodenBat_Barbed'), machete: () => qm('Knife'), coltello: () => qm('Knife', .3), pistola: () => qm('Pistol'), fucile: () => qm('Rifle'), pompa: () => qm('Shotgun'), mitra: () => qm('SMG'), revolver: () => qm('Pistol'), cecchino: () => qm('Rifle'), pala: () => PROPS.t_Shovel ? grp(PROPS.t_Shovel.clone(true)) : null,
    falo: () => { const g = new T.Group(); for (let i = 0; i < 8; i++) g.add(ms(new T.DodecahedronGeometry(.15, 0), '#8a887e', Math.cos(i / 8 * 6.28) * .5, .08, Math.sin(i / 8 * 6.28) * .5)); g.add(log(0, .12, 0), ms(new T.ConeGeometry(.25, .6, 8), new T.MeshBasicMaterial({ color: '#ff9a2a' }), 0, .45, 0), ms(new T.ConeGeometry(.13, .4, 8), new T.MeshBasicMaterial({ color: '#ffe07a' }), 0, .4, .02)); return g; },
    banco: () => new T.Mesh(BUILD_GEO.banco, BUILD_MAT.banco), muro: () => new T.Mesh(BUILD_GEO.muro, BUILD_MAT.muro), porta: () => new T.Mesh(BUILD_GEO.porta, BUILD_MAT.porta), pavimento: () => new T.Mesh(BUILD_GEO.pavimento, BUILD_MAT.pavimento),
    cassa: () => PROPS.q_Chest_Special ? PROPS.q_Chest_Special.clone(true) : new T.Mesh(GEO.cassa, VM), letto: () => new T.Mesh(BUILD_GEO.letto, VM), sacco: () => PROPS.ar_sleeping_bag ? PROPS.ar_sleeping_bag.clone(true) : new T.Mesh(BUILD_GEO.letto, VM), tavolo: () => new T.Mesh(GEO.tavolo, VM)
  };
  for (const id in D) {
    let o; try { o = D[id](); } catch (e) { o = null; } if (!o) continue;
    const root = new T.Group(); root.add(o); root.rotation.y = -.6; sc.add(root); root.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(root), c = bb.getCenter(new T.Vector3()), r = bb.getSize(new T.Vector3()).length() / 2 || 1;
    const dist = r / Math.sin(cam.fov * PI / 360) * .86; cam.position.set(c.x + dist * .35, c.y + dist * .55, c.z + dist * .76); cam.lookAt(c);
    R.render(sc, cam); ICON[id] = `<img src="${R.domElement.toDataURL('image/png')}" alt="">`; sc.remove(root);
  }
  R.dispose(); hotSig = ''; if (G) hotbar();
}
/* animazioni extra (Quaternius Universal Animation Library 1 e 2, CC0), riadattate allo scheletro dei nostri personaggi */
const UAL = {}; let UALok = false;
const UAL_P = { sneak: 'Crouch_Fwd_Loop', crouch: 'Crouch_Idle_Loop', sit: 'Sitting_Idle_Loop', sittalk: 'Sitting_Talking_Loop', fix: 'Fixing_Kneeling', pickup: 'PickUp_Table', interact: 'Interact', torch: 'Idle_Torch_Loop', chest: 'Chest_Open', eat: 'Consume', harvest: 'Farm_Harvest', plant: 'Farm_PlantSeed', water: 'Farm_Watering', knock: 'Hit_Knockback', fold: 'Idle_FoldArms_Loop', lantern: 'Idle_Lantern_Loop', wake: 'LayToIdle', throw: 'OverhandThrow', sw1: 'Sword_Regular_A', sw2: 'Sword_Regular_B', sw3: 'Sword_Regular_C', chop: 'TreeChopping_Loop', carry: 'Walk_Carry_Loop', talk2: 'Idle_Talking_Loop', dance: 'Dance_Loop', nod: 'Yes', nope: 'Idle_No_Loop' };
const UAL_Z = { walk2: 'Zombie_Walk_Fwd_Loop', idle2: 'Zombie_Idle_Loop', scratch: 'Zombie_Scratch' };
function loadUAL() { try { new T.GLTFLoader().load('assets/ual.json', g => { for (const a of g.animations) UAL[a.name.replace(/^U_/, '')] = a; UALok = true; }, undefined, () => {}); } catch (e) {} }
function addUAL(c, zombie) { if (!UALok || c.ual) return; c.ual = 1; const M = zombie ? UAL_Z : UAL_P; for (const k in M) { const cl = UAL[M[k]]; if (cl) c.acts[k] = c.mixer.clipAction(cl); }
  if (zombie && c.acts.walk2 && RND() < .6) { c.acts.walk = c.acts.walk2; c.acts.walk.timeScale = .9; } if (zombie && c.acts.idle2 && RND() < .6) c.acts.idle = c.acts.idle2; if (zombie && c.acts.scratch && RND() < .5) { c.acts.attack = c.acts.scratch; c.acts.attack.timeScale = 1.4; } }
const WORK_POSE = { legna: 'chop', orto: 'harvest', fornace: 'fix', officina: 'fix', ricerca: 'interact', guardia: 'fold', riposo: 'sit' };
function npcPose(n) { if (n.pose) return n.pose; if (n.mode === 'com' && n.work) return WORK_POSE[n.work]; if (n.type === 'guard' && !n.follow) return 'fold'; if (DLG && DLG.n === n) return 'talk2'; return null; }
function makeMx(kind, into) {
  const src = ASSETS.chars[kind], m = T.SkeletonUtils.clone(src), g = new T.Group();
  m.scale.setScalar(src.userData.k); g.add(m);
  const mixer = new T.AnimationMixer(m), acts = {}, pre = ZK.has(kind) ? 'z_' : 'p_';
  if (src.userData.q) {
    const map = ZK.has(kind) ? QZ : QP;
    const ALIAS = { Slash: 'Punch', Idle_Gun: 'Idle_Shoot', Walk_Gun: 'Walk_Shoot' };
    for (const k in map) { const c = src.userData.anims.find(a => a.name === map[k]) || src.userData.anims.find(a => a.name === ALIAS[map[k]]) || (k === 'run' && src.userData.anims.find(a => a.name === 'Run')) || (k === 'attack' && src.userData.anims.find(a => a.name === 'Run_Attack')); if (c) acts[k] = mixer.clipAction(c); }
    if (acts.sneak) acts.sneak.timeScale = .55;
    if (SMOOTH) m.traverse(o => { if (o.isBone && o.name === 'Head' && !m.userData.head) m.userData.head = o; });
    const qw = {}; m.traverse(o => { if (QWNAMES.includes(o.name)) { qw[o.name] = o; o.visible = false; } });
    let hand = null; m.traverse(o => { if (o.isBone && /^(Fist|Hand|Wrist|LowerArm)\.R$/.test(o.name) && !hand) hand = o; });
    (into || scene).add(g);
    const C = { g, m, mixer, acts, cur: null, kind: 'mx', hand, sid: -1, w: null, qw, zk: ZK.has(kind) }; addUAL(C, C.zk); return C;
  }
  if (!src.userData.clips) {
    const names = new Set(); src.traverse(o => { if (o.isBone) names.add(o.name); });
    src.userData.clips = {};
    for (const k in ASSETS.clips) { const c = ASSETS.clips[k].clone(); c.tracks = c.tracks.filter(t => names.has(t.name.split('.')[0])); src.userData.clips[k] = c; }
  }
  const CL = src.userData.clips;
  for (const k in CL) if (k.startsWith(pre)) acts[k.slice(2)] = mixer.clipAction(CL[k]);
  if (!acts.walk && CL.z_run) { const c = CL.z_run.clone(); c.name = 'z_walk2'; acts.walk = mixer.clipAction(c); acts.walk.timeScale = .45; }
  let hand = null; m.traverse(o => { if (o.isBone && o.name === 'RightHand') hand = o; });
  (into || scene).add(g);
  return { g, m, mixer, acts, cur: null, kind: 'mx', hand, sid: -1, w: null, zk: ZK.has(kind) };
}
function playA(c, name, fade = .2, once = false, restart = false) {
  if (!c.ual && UALok && c.qw) addUAL(c, c.zk); if (c.cur === name && !restart) return;
  const a = c.acts[name]; if (!a) return;
  const prev = c.cur && c.acts[c.cur];
  a.reset(); a.setLoop(once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = once; a.play();
  if (prev && prev !== a) a.crossFadeFrom(prev, fade, false);
  c.cur = name;
}
let hero, PREV = null;
function attachWeapon(c, id) {
  if (c.w && c.w.parent) c.w.parent.remove(c.w);
  if (c.qw) { for (const k in c.qw) c.qw[k].visible = false; c.w = null; let nm = QWEAP[id]; if (nm && !c.qw[nm]) nm = { Rifle: 'AK', Knife: 'Knife_1', Pistol: 'Revolver' }[nm]; if (nm && c.qw[nm]) { c.qw[nm].visible = true; return; } if (!id) return; }
  c.w = null; if (!id || !c.hand) return;
  const wm = weaponMesh(id); wm.position.set(0, .35, 0); wm.rotation.set(0, 0, 0);
  const holder = new T.Group(); holder.add(wm); c.hand.add(holder);
  c.m.updateMatrixWorld(true); const ws = new T.Vector3(); c.hand.getWorldScale(ws);
  holder.scale.setScalar(1 / ws.x); holder.position.set(0, 8, 2); holder.rotation.set(PI / 2, 0, 0);
  c.w = holder;
}
/* anteprima 3D del personaggio nello zaino */
function makePreview() {
  if (PREV || !ASSETS.ok) return PREV;
  const canvas = document.createElement('canvas'); canvas.className = 'pv'; canvas.setAttribute('aria-label', 'Il tuo personaggio: trascina per ruotarlo');
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(150, 230, false); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping;
  const sc = new T.Scene(); sc.add(new T.HemisphereLight(L('#fff3dc'), L('#3a4a2a'), .9));
  const dl = new T.DirectionalLight(L('#fff1d6'), 1.6); dl.position.set(2, 4, 3); sc.add(dl);
  const cm = new T.PerspectiveCamera(30, 150 / 230, .1, 20); cm.position.set(0, TOON ? 1.2 : 1.05, TOON ? 5.8 : 4.2); cm.lookAt(0, TOON ? 1.05 : .9, 0);
  const c = makeMx(HERO(), sc); playA(c, 'idle');
  PREV = { canvas, r, sc, cm, c, yaw: .4 };
  let px = null;
  canvas.addEventListener('pointerdown', e => { px = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
  canvas.addEventListener('pointermove', e => { if (px != null) { PREV.yaw += (e.clientX - px) * .02; px = e.clientX; } });
  const up = () => px = null; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  attachWeapon(c, G.eq.mano && G.eq.mano.id);
  return PREV;
}
function renderPreview(dt) {
  if (!PREV || $('bag').hidden || panelMode !== 'bag' || tab !== 'inv' || !PREV.canvas.isConnected) return;
  PREV.c.mixer.update(dt); PREV.c.g.rotation.y = PREV.yaw; PREV.r.render(PREV.sc, PREV.cm);
}
// sagoma del personaggio: si vede attraverso alberi, muri e auto quando lo coprono
const SILM = new T.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: .5, depthWrite: false, depthFunc: T.GreaterDepth, skinning: true, fog: false,
  stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, stencilWriteMask: 0, stencilFail: T.KeepStencilOp, stencilZFail: T.KeepStencilOp, stencilZPass: T.KeepStencilOp });
// il personaggio "marca" i pixel in cui si vede: lì la sagoma non si disegna (niente parti trasparenti addosso)
const heroStencil = m => { m = m.clone(); m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = T.AlwaysStencilFunc; m.stencilZPass = T.ReplaceStencilOp; m.stencilWriteMask = 0xff; return m; };
function addSilhouette(c) { const L = []; c.g.traverse(o => { if (o.isSkinnedMesh && !o.userData.sil) L.push(o); }); for (const m of L) { m.renderOrder = 10; m.material = Array.isArray(m.material) ? m.material.map(heroStencil) : heroStencil(m.material); const s = new T.SkinnedMesh(m.geometry, SILM); s.userData.sil = 1; s.bind(m.skeleton, m.bindMatrix); s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale); s.renderOrder = 20; s.frustumCulled = false; m.parent.add(s); } }
function refreshHero() {
  if (ASSETS.ok) {
    if (!hero || hero.kind !== 'mx') { if (hero) scene.remove(hero.g); hero = makeMx(HERO()); playA(hero, 'idle'); addSilhouette(hero); }
    attachWeapon(hero, G.eq.mano && G.eq.mano.id);
    if (PREV) attachWeapon(PREV.c, G.eq.mano && G.eq.mano.id);
    return;
  }
  if (hero) scene.remove(hero.g);
  const e = G.eq, id = k => e[k] && e[k].id;
  hero = person({ pants: id('gambe') ? '#3a5a8a' : '#2f3b4a', shirt: '#6b5a3a', skin: '#d9b48a', hair: id('testa') ? null : '#3a2a1a', vest: id('corpo') === 'giubbotto' ? '#2f3438' : id('corpo') === 'giacca' ? '#7a6440' : '#e2662b', pack: e.zaino ? IT[e.zaino.id].bag : 0, hat: id('testa'), boots: id('piedi') ? '#5a3e26' : null });
  hero.arms[0].add(weaponMesh(id('mano')));
}

/* ================= MONDO ================= */
const chunks = new Map();
/*<atlas>*/
/* ================= LA MAPPA DEFINITIVA: Valle di Ripalta, 12 x 8 km =================
   Tutto viene dalla cartina disegnata (3200 x 2100 px, 3,75 m per pixel): mare, laghi, monti, palude, boschi, vigneti,
   paesi, strade, basi delle fazioni e dungeon. La Rocca è il centro: (1450, 1120) px = chunk (1, -2). */
const ATLAS = (() => {
  const W = 3200, H = 2100, RX = 1450, RY = 1120, MPP = 3.75;
  let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const P = []; for (let i = 0; i < 512; i++) P.push(R());
  const h2 = (i, j) => P[((i * 73856093) ^ (j * 19349663)) & 511], sm = t => t * t * (3 - 2 * t);
  const vn2 = (px, py) => { const i = Math.floor(px), j = Math.floor(py), fx = sm(px - i), fy = sm(py - j), a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  const fbm = (px, py) => { let v = 0, a = .5, f = 1; for (let k = 0; k < 5; k++) { v += vn2(px * f, py * f) * a; a *= .5; f *= 2.03; } return v; };
  const coastX = ny => .83 + (fbm(ny * 5, 3) - .5) * .12;
  const elev = (X, Y) => { const nx = X / W, ny = Y / H; let e = .42 + (fbm(nx * 5, ny * 5) - .5) * .5; const cx = coastX(ny); if (nx > cx) e -= (nx - cx) * 6;
    const isl = Math.hypot((nx - .93) * 1.3, ny - .2); if (isl < .045 + fbm(nx * 15, ny * 15) * .03) e = .4;
    const lake = Math.hypot(nx - .3, ny - .44); if (lake < .04 + fbm(nx * 20, ny * 20) * .025) e = .1;
    const lake2 = Math.hypot(nx - .58, ny - .13); if (lake2 < .028 + fbm(nx * 20, ny * 20) * .02) e = .1; return e; };
  const mtn = (X, Y) => { const nx = X / W, ny = Y / H; return Math.max(0, (.2 - ny)) * 3.6 * fbm(nx * 6 + 3, ny * 6) + Math.max(0, .13 - Math.hypot(nx - .12, ny - .9)) * 3 * fbm(nx * 8, ny * 8); };
  const forestF = (nx, ny) => fbm(nx * 7 + 11, ny * 7) + Math.max(0, .3 - nx) * .9 > .6;
  const swampF = (nx, ny) => fbm(nx * 9, ny * 9) + Math.max(0, .17 - Math.hypot(nx - .16, ny - .62)) * 2.6 > .72;
  const vineF = (nx, ny) => Math.hypot(nx - .5, ny - .82) < .12 && fbm(nx * 12, ny * 12) > .45;
  // pixel della cartina <-> metri e chunk del gioco
  const toX = x => RX + (x - 32) / MPP, toY = z => RY + (z + 64) / MPP;
  const fromX = X => (X - RX) * MPP + 32, fromY = Y => (Y - RY) * MPP - 64;
  const cOf = (X, Y) => [Math.round(fromX(X) / CS), Math.round(fromY(Y) / CS)];
  const B = { cx0: Math.ceil(fromX(60) / CS), cx1: Math.floor(fromX(W - 60) / CS), cz0: Math.ceil(fromY(60) / CS), cz1: Math.floor(fromY(H - 60) / CS) };
  B.x0 = B.cx0 * CS - CS / 2 + 2; B.x1 = B.cx1 * CS + CS / 2 - 2; B.z0 = B.cz0 * CS - CS / 2 + 2; B.z1 = B.cz1 * CS + CS / 2 - 2;
  const inB = (cx, cz) => cx >= B.cx0 && cx <= B.cx1 && cz >= B.cz0 && cz <= B.cz1;
  // paesi e città
  const TOWNS = [['Ripalta', 0, 0, 1.7, 'town'], ['Varena', ...cOf(2140, 560), 8, 'city'], ['Monteverde', ...cOf(1340, 1520), 6, 'city'], ['Borgo Sole', ...cOf(1700, 1350), 2.3, 'town'], ['Castelmonte', ...cOf(700, 430), 2.3, 'town'],
    ['Porto Vecchio', ...cOf(2560, 1180), 2.6, 'town'], ['San Lupo', ...cOf(960, 1820), 2.1, 'town'], ['Cala Rossa', ...cOf(2300, 1900), 2.1, 'town']].map(([n, x, z, r, t]) => ({ n, cx: x, cz: z, r, t }));
  // basi delle fazioni
  const FACT = [
    { k: 'rocca', n: 'La Rocca', sub: 'i sopravvissuti del Capo', X: RX, Y: RY, r: 330, col: '#f0c846', em: 'R', rel: 'casa' },
    { k: 'guarnigione', n: 'La Guarnigione', sub: 'resti dell\'esercito: ordine e armi, a caro prezzo', X: 2420, Y: 300, r: 420, col: '#6e8c50', em: 'G', rel: 'neutrale', npc: 'guard' },
    { k: 'corvi', n: 'I Corvi', sub: 'predoni in auto e a cavallo', X: 1950, Y: 1720, r: 440, col: '#c83c32', em: 'C', rel: 'ostile', npc: 'bandit' },
    { k: 'cenere', n: 'Figli della Cenere', sub: 'setta che venera gli zombie', X: 420, Y: 1280, r: 400, col: '#965aaa', em: 'F', rel: 'ostile', npc: 'bandit' },
    { k: 'porto', n: 'Lega del Porto', sub: 'mercanti e pescatori: si commercia', X: 2520, Y: 1120, r: 360, col: '#3c8cc8', em: 'L', rel: 'amica', npc: 'civ' },
    { k: 'varena', n: 'I Liberi di Varena', sub: 'vivono sui tetti della città', X: 2060, Y: 640, r: 300, col: '#e68c3c', em: 'V', rel: 'neutrale', npc: 'civ' },
    { k: 'kronos', n: 'Kronos', sub: 'scienziati: sanno da dove viene il virus', X: 360, Y: 380, r: 260, col: '#dce6f0', em: 'K', rel: 'misteriosa', npc: 'civ' }];
  for (const f of FACT) { [f.cx, f.cz] = f.k === 'rocca' ? [1, -2] : cOf(f.X, f.Y); f.x = f.cx * CS; f.z = f.cz * CS; }
  // dungeon: [X, Y, numero, nome, stelle]
  const DUNG = [[1860, 200, 1, 'La Diga', 2], [2230, 470, 2, 'Ospedale San Lazzaro', 3], [1990, 700, 3, 'Centro commerciale', 2], [2760, 1330, 4, 'La nave arenata', 3], [300, 250, 5, 'Laboratorio Kronos', 5], [1150, 1660, 6, 'Prigione di Valcupa', 4],
    [760, 180, 7, 'Miniera del Lupo', 3], [2700, 180, 8, 'Base militare Echo', 5], [330, 1480, 9, 'Villa della palude', 4], [880, 1440, 10, 'Galleria ferroviaria', 2], [2980, 250, 11, 'Il faro', 3], [1440, 1760, 12, 'Cantina dei vigneti', 2],
    [2050, 1900, 13, 'Autodromo dei Corvi', 5], [600, 1160, 14, 'Cattedrale della Cenere', 4], [1250, 480, 15, 'Stazione sciistica', 3], [1700, 980, 16, 'Centrale elettrica', 3]].map(([X, Y, i, n, st]) => { const [cx, cz] = cOf(X, Y); return { id: 'dg' + i, i, n, st, cx, cz, X, Y }; });
  // terreno di ogni chunk (memorizzato)
  const TK = new Map();
  function tkRaw(cx, cz) {
    const X = toX(cx * CS), Y = toY(cz * CS), nx = X / W, ny = Y / H;
    if (!inB(cx, cz)) return nx > .7 ? 'sea' : 'mount';
    const e = elev(X, Y); if (e < .22) return nx > .72 && Math.hypot(nx - .58, ny - .13) > .06 ? 'sea' : 'lake';
    if (e < .25) return 'beach';
    if (mtn(X, Y) > .16) return 'mount';
    if (swampF(nx, ny)) return 'swamp'; if (forestF(nx, ny)) return 'forest'; if (vineF(nx, ny)) return 'vine'; return 'field';
  }
  const tk = (cx, cz) => { const k = cx + ',' + cz; let v = TK.get(k); if (v === undefined) { v = tkRaw(cx, cz); if (TK.size > 200000) TK.clear(); TK.set(k, v); } return v; };
  const wet = (cx, cz) => { const t = tk(cx, cz); return t === 'sea' || t === 'lake'; };
  const dry = (cx, cz) => { for (let r = 0; r < 30; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue; if (!wet(cx + dx, cz + dz) && inB(cx + dx, cz + dz)) return [cx + dx, cz + dz]; } return [cx, cz]; };
  for (const d of DUNG) [d.cx, d.cz] = dry(d.cx, d.cz);
  // paesi: chunk -> paese
  const SET = new Map();
  for (const t of TOWNS) { const r = Math.ceil(t.r) + 1; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { const cx = t.cx + dx, cz = t.cz + dz; if (wet(cx, cz)) continue; const d = Math.hypot(dx, dz) + (h2(cx & 511, cz & 511) - .5) * (t.t === 'city' ? 1.6 : .6); if (t.t === 'town' && t.r < 2 ? Math.abs(dx) + Math.abs(dz) <= 1 : d <= t.r) SET.set(cx + ',' + cz, t); } }
  // strade: le linee della cartina diventano tratti dritti nord-sud / est-ovest
  const RD = new Map(), mark = (cx, cz, f) => { if (wet(cx, cz)) return; const k = cx + ',' + cz; RD.set(k, (RD.get(k) || 0) | f); };
  const legH = (cz, a, b) => { for (let cx = Math.min(a, b); cx <= Math.max(a, b); cx++) mark(cx, cz, 1); }, legV = (cx, a, b) => { for (let cz = Math.min(a, b); cz <= Math.max(a, b); cz++) mark(cx, cz, 2); };
  function route(pts) { // a gradini lunghi: prima orizzontale poi verticale, ogni ~14 chunk
    for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = cOf(...pts[i]), [bx, bz] = cOf(...pts[i + 1]); const n = Math.max(1, Math.round(Math.max(Math.abs(bx - ax), Math.abs(bz - az)) / 14));
      let px = ax, pz = az; for (let k = 1; k <= n; k++) { const qx = Math.round(ax + (bx - ax) * k / n), qz = Math.round(az + (bz - az) * k / n); legH(pz, px, qx); legV(qx, pz, qz); px = qx; pz = qz; } } }
  const HW = [[120, 1560], [700, 1400], [1200, 1280], [RX, RY], [1900, 860], [2140, 560], [2500, 420], [2760, 300]];
  const ROADS = [HW, [[RX, RY], [1300, 760], [1180, 420], [960, 180]], [[RX, RY], [1400, 1500], [1340, 1900]], [[RX, RY], [1900, 1300], [1950, 1720]], [[RX, RY], [2000, 1160], [2560, 1180]], [[1200, 1280], [800, 1300], [420, 1280]], [[1180, 420], [700, 420], [360, 380]],
    [[2140, 560], [2420, 300]], [[1340, 1900], [900, 1800], [540, 1900]], [[2560, 1180], [2700, 1600], [2400, 1900]], [[1700, 1350], [1900, 1300]], [[960, 1820], [1150, 1660]], [[1440, 1760], [1400, 1500]]];
  for (const r of ROADS) route(r);
  legH(0, -7, 7); legV(0, -8, 7); legV(1, -2, 0); // Ripalta e la strada per la Rocca
  for (const t of TOWNS) { const r = Math.ceil(t.r); for (let d = -r; d <= r; d++) { if (SET.get((t.cx + d) + ',' + t.cz) === t) mark(t.cx + d, t.cz, 1); if (SET.get(t.cx + ',' + (t.cz + d)) === t) mark(t.cx, t.cz + d, 2); } }
  const town = (cx, cz) => SET.get(cx + ',' + cz) || null;
  const FB = new Set(FACT.filter(f => f.k !== 'rocca').map(f => f.cx + ',' + f.cz));
  const road = (cx, cz) => { if (FB.has(cx + ',' + cz)) return 0; let f = RD.get(cx + ',' + cz) || 0; const t = town(cx, cz); if (t) { const m = t.t === 'city' ? 2 : 3; if (mod(cz - t.cz, m) === 0) f |= 1; if (mod(cx - t.cx, m) === 0) f |= 2; } return f; };
  // nome del posto (per l'avviso quando ci entri)
  const terrName = (cx, cz) => { const t = tk(cx, cz), X = toX(cx * CS), Y = toY(cz * CS), nx = X / W, ny = Y / H;
    if (t === 'mount') return ny < .3 ? 'Monti del Lupo' : 'Colline di San Lupo'; if (t === 'swamp') return 'Palude Morta'; if (t === 'vine') return 'Vigneti';
    if (t === 'lake') return Math.hypot(nx - .3, ny - .44) < .1 ? 'Lago Scuro' : 'La Diga'; if (t === 'sea' || t === 'beach') return nx > .9 && ny < .3 ? 'Isola del Faro' : 'Costa Adriatica';
    if (nx < .3 && t === 'forest') return 'Bosco Nero'; return 'Valle di Ripalta'; };
  const factAt = (cx, cz) => { const X = toX(cx * CS), Y = toY(cz * CS); let best = null, bv = 0; for (const f of FACT) { const v = 1 - Math.hypot(X - f.X, Y - f.Y) / (f.r * .75); if (v > bv) { bv = v; best = f; } } return best; };
  function placeName(cx, cz) { const t = town(cx, cz); if (t) return { n: t.n, sub: t.t === 'city' ? 'città' : 'paese' }; const f = factAt(cx, cz); return { n: terrName(cx, cz), sub: f ? 'territorio: ' + f.n : '' }; }
  return { W, H, RX, RY, MPP, toX, toY, fromX, fromY, cOf, B, inB, tk, wet, dry, town, road, TOWNS, FACT, DUNG, ROADS, placeName, factAt, terrName, elev, mtn };
})();
/*</atlas>*/
/* paesi e città: agli incroci delle strade principali, uno ogni 9 chunk (circa 290 m); in un terzo degli incroci non c'è niente */
const SG = 9;
function settle(ix, iz) { if (ix === 0 && iz === 0) return 'town'; const h = h01(ix, iz, G.seed + 21); return h < .15 ? 'city' : h < .66 ? 'town' : null; }
function settlementAt(cx, cz) { const t = ATLAS.town(cx, cz); return t ? t.t : null; }
const TK_BIOME = { sea: 'lake', lake: 'lake', beach: 'field', mount: 'forest', swamp: 'lake', forest: 'forest', vine: 'field', field: 'field' };
function biomeOf(cx, cz) {
  const t = ATLAS.tk(cx, cz); if (t === 'sea' || t === 'lake') return 'lake';
  if (settlementAt(cx, cz)) return 'town';
  if (Math.abs(cx) + Math.abs(cz) <= 1 || (cx === ROCCA.cx && cz === ROCCA.cz) || (cx === DEPOT.cx && cz === DEPOT.cz) || FACT_AT.has(cx + ',' + cz)) return 'field';
  return TK_BIOME[t];
}
const FACT_AT = new Map(ATLAS.FACT.filter(f => f.k !== 'rocca').map(f => [f.cx + ',' + f.cz, f]));
const DUNG_AT = new Map(ATLAS.DUNG.map(d => [d.cx + ',' + d.cz, d]));
const roadX = (cx, cz) => (ATLAS.road(cx, cz) & 1) > 0;
const roadZ = (cx, cz) => (ATLAS.road(cx, cz) & 2) > 0;
const GROUND_TK = { mount: ['#8e8a7c', '#7c786c', '#a29c8a'], swamp: ['#5e6c3c', '#526036', '#6e6e46'], beach: ['#d6c690', '#cbb982', '#e2d6a2'], sea: ['#c8b884', '#bca872', '#d4c894'], lake: ['#7a8a50', '#6a7a46', '#8a8a5a'], vine: ['#a0a244', '#8e9a3c', '#b4a454'] };
const GROUND = TOON ? { forest: ['#4c7a34', '#41692c', '#6a7a3c'], field: ['#8a9a42', '#a09a4c', '#a8925a'], town: ['#8a8a58', '#8e8256', '#7a7258'], lake: ['#6a8a3e', '#7a9446', '#a8a060'] } : { forest: ['#3d4f26', '#33441f', '#4a5a2c'], field: ['#62722f', '#72803a', '#55642a'], town: ['#5f6648', '#6b7050', '#585e42'], lake: ['#55662f', '#627236', '#7a7a50'] };

/* --- case --- */
const HKD = { villa: [15, 13], campagna: [14.5, 12.5], palazzina: [17, 14] };
// scritte sui muri, fatte con la bomboletta (atlante 4x3)
const GRAFF_TXT = ['SOS', 'NON ENTRARE', 'INFETTI DENTRO', 'AIUTO', 'SIAMO VIVI', 'NO CIBO', 'VIA DI QUI', 'TUTTI A NORD', 'MORTI DENTRO', 'X', 'TORNO SUBITO', 'PERDONATECI'];
TM.graffiti = new T.MeshLambertMaterial({ map: canvasTex(1024, 768, (g, w, h) => { const cw = w / 4, chh = h / 3; g.lineJoin = 'round';
  GRAFF_TXT.forEach((t, i) => { const cx = (i % 4) * cw + cw / 2, cy = ((i / 4) | 0) * chh + chh / 2, col = ['#c8221a', '#1a1a1a', '#c8221a', '#2a3a8a', '#1a1a1a', '#c8221a', '#1a1a1a', '#2a6a2a', '#c8221a', '#c8221a', '#1a1a1a', '#1a1a1a'][i];
    g.save(); g.translate(cx, cy); g.rotate((i % 3 - 1) * .06); let fs = t.length > 9 ? 30 : t.length > 5 ? 44 : 78; g.font = `900 ${fs}px Impact, "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (t === 'X') { g.strokeStyle = col; g.lineWidth = 16; g.beginPath(); g.moveTo(-60, -60); g.lineTo(60, 60); g.moveTo(60, -60); g.lineTo(-60, 60); g.stroke(); g.font = '900 26px Impact, sans-serif'; g.fillStyle = col; g.fillText('3', -70, 0); g.fillText('12/3', 0, -78); }
    else { g.fillStyle = col; g.globalAlpha = .9; g.fillText(t, 0, 0); g.globalAlpha = .5; g.fillText(t, 2, 2); g.globalAlpha = .85; for (let k = 0; k < 7; k++) { const dx = (Math.random() - .5) * g.measureText(t).width, dl = 8 + Math.random() * 26; g.fillRect(dx, fs * .32, 3, dl); } }
    g.restore(); }); }), transparent: true, alphaTest: .25, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexColors: true });
function graffPart(i, w, h, x, y, z, ry) { const g = new T.PlaneGeometry(w, h).toNonIndexed(), uv = g.attributes.uv, u0 = (i % 4) / 4, v0 = 1 - (((i / 4) | 0) + 1) / 3; for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) / 4, v0 + uv.getY(k) / 3); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(1), 3)); g.rotateY(ry); g.translate(x, y, z); return g; }
function genHouse(ch, r, hx, hz, rot, id, garage, spec, zroad, kind) {
  const SP = spec && SPEC[spec], big = spec === 'super' || spec === 'militare' || spec === 'motel'; if (SP || garage) kind = null;
  const W = kind ? HKD[kind][0] : garage ? 6 : big ? 12 : (r() < .5 ? 10.5 : 11.5), D = kind ? HKD[kind][1] : garage ? 6 : big ? 9.5 : (r() < .5 ? 9 : 10), H = SP && !garage ? 3 : 2.6, TH = .2;
  let wc = [['#efe6d2', '#6b3a2a'], ['#dfe6da', '#4a4a4e'], ['#f0d8c4', '#4a3a2e'], ['#ffffff', '#7a5a3a']][(r() * 4) | 0];
  let wallM = !garage && r() < .35 ? 'brick' : 'plaster';
  if (SP) { wc = [SP.wall, '#4a4a4e']; wallM = SP.mat; }
  const flip = rot ? -1 : 1, wx = (lx) => hx + lx * flip, wz = (lz) => hz + lz * flip;
  const vr = rng(hi((hx * 10) | 0, (hz * 10) | 0, 91)), ruin = !SP && !garage && vr() < .12, looted = !SP && vr() < .3;
  const br = rng(hi((hx * 10) | 0, (hz * 10) | 0, 555)), burnt = !SP && !garage && br() < (ch.biome === 'town' ? .16 : .07), graffOn = !SP && br() < (ch.biome === "town" ? .55 : .3); let gfDone = false;
  if (burnt) wc = [wc[0] === '#ffffff' ? '#8a8078' : '#7a706a', '#2a2624'];
  const dr = rng(hi((hx * 10) | 0, (hz * 10) | 0, 77)), trim = SP ? '#3a3a3a' : ['#e8e0d0', '#4a3a2e', '#2f4a4a', '#6b2a22', '#3a3a3a'][(dr() * 5) | 0], aband = dr();
  // sporco: la parte bassa dei muri è più scura
  const grime = (g, h, k = .62) => { const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, p.getY(i) / h)), m = k + (1 - k) * Math.pow(t, .6); c.setXYZ(i, c.getX(i) * m, c.getY(i) * m, c.getZ(i) * m); } return g; };
  function addWindow(axis, lx, lz, ww) {
    const T2 = TH + .08, ax = axis === 'x', B = (a, h, b, col, x, y, z) => full.add('vm', part(Bx(ax ? a : b, h, ax ? b : a), col, x, y, z)), wh = .95, y0 = 1.55;
    const st = dr(), boarded = !kind && st < .22 + aband * .2, broken = !boarded && st < .45 + aband * .25; wins.push({ lx, lz, ax: axis, ww, pre: boarded, broken });
    B(ww, wh, T2 - .04, broken ? '#0c0f12' : '#26343e', lx, y0, lz);
    if (burnt) { full.add('vm', part(Bx(ax ? ww + .3 : T2 + .03, .32, ax ? T2 + .03 : ww + .3), '#2a2420', lx, y0 + wh / 2 + .2, lz)); full.add('vm', part(Bx(ax ? ww - .2 : T2 + .025, .3, ax ? T2 + .025 : ww - .2), '#4a403a', lx, y0 + wh / 2 + .5, lz)); }
    // vista da dentro (muri tagliati): la parte bassa della finestra resta visibile, così si vede dove sono
    { const C = (a, h, b, col, x, y, z) => cut.add('vm', part(Bx(ax ? a : b, h, ax ? b : a), col, x, y, z));
      C(ww + .2, .07, T2 + .04, trim, lx, .955, lz); C(ww, .34, T2 - .06, broken ? '#14181c' : boarded ? '#b89a72' : '#8fc4e0', lx, 1.16, lz); C(ww + .2, .06, T2 + .02, trim, lx, 1.36, lz);
      for (const sx of [-1, 1]) C(.09, .42, T2, trim, ax ? lx + sx * (ww / 2 + .05) : lx, 1.15, ax ? lz : lz + sx * (ww / 2 + .05));
      if (!broken && !boarded) C(.05, .34, T2 - .03, trim, lx, 1.16, lz); }
    B(ww + .16, .09, T2, trim, lx, y0 + wh / 2 + .04, lz); B(ww + .16, .07, T2 + .1, trim, lx, y0 - wh / 2 - .03, lz);
    for (const sx of [-1, 1]) { const ox = ax ? lx + sx * (ww / 2 + .04) : lx, oz = ax ? lz : lz + sx * (ww / 2 + .04); B(.09, wh + .1, T2, trim, ox, y0, oz); }
    if (!broken) { B(.05, wh, T2 - .02, trim, lx, y0, lz); B(ww, .05, T2 - .02, trim, lx, y0 + .05, lz); }
    else for (let i = 0; i < 3; i++) { const a = dr() * ww - ww / 2; full.add('vm', part(Bx(ax ? .12 : T2 - .03, .18 + dr() * .2, ax ? T2 - .03 : .12), '#9ab0b8', ax ? lx + a : lx, y0 + wh / 2 - .15, ax ? lz : lz + a, 0, 0, (dr() - .5) * 1.2)); }
    if (boarded) for (let i = 0; i < 3; i++) { const y = y0 - .3 + i * .3 + (dr() - .5) * .08; full.add('planks', tpart(1.2, Bx(ax ? ww + .3 : T2 + .06, .16, ax ? T2 + .06 : ww + .3), '#c8b49a', lx, y, lz, ax ? 0 : (dr() - .5) * .3, 0, ax ? (dr() - .5) * .3 : 0)); }
    else if (!SP && dr() < .4) for (const sx of [-1, 1]) { const o = ww / 2 + .3; B(.42, wh + .05, T2 + .05, trim, ax ? lx + sx * o : lx, y0, ax ? lz : lz + sx * o); }
  }
  // muri divisi per lato: da dentro si abbassano solo quelli tra te e la telecamera
  const SIDES = ['b', 'y', 'i', 'n', 's', 'e', 'w'], FB = {}, CB = {}; for (const k of SIDES) { FB[k] = buckets(); CB[k] = buckets(); } let side = 'b';
  const wins = [], rooms = [], gaps = [], full = { add: (k, g) => FB[side].add(k, g) }, cut = { add: (k, g) => CB[side].add(k, g) }, floor = buckets(), cols = [], doors = [], propsIn = [];
  const X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
  if (garage) {
    rooms.push({ t: 'garage', x0: X0, x1: X1, z0: Z0, z1: Z1 });
    gaps.push({ x: 0, z: Z1, w: 2.6, ext: 1 });
  } else if (kind === 'villa') {
    const sx = X0 + W * (.52 + r() * .06), lz = Z0 + D * .45, zb = Z0 + D * .4, lc = (X0 + sx) / 2;
    rooms.push({ t: 'soggiorno', x0: X0, x1: sx, z0: lz, z1: Z1 }, { t: 'cucina', x0: X0, x1: sx, z0: Z0, z1: lz }, { t: 'camera', x0: sx, x1: X1, z0: zb, z1: Z1 }, { t: 'bagno', x0: sx, x1: X1, z0: Z0, z1: zb });
    gaps.push({ x: lc, z: Z1, w: 1.5, ext: 1 }, { x: lc - 1, z: lz, w: 1.5 }, { x: sx, z: (zb + Z1) / 2, w: 1.3, v: 1 }, { x: sx, z: (Z0 + zb) / 2, w: 1.2, v: 1 });
    if (r() < .6) gaps.push({ x: lc + 1, z: Z0, w: 1.3, ext: 1 });
    wallLine('x', lz, X0, sx); wallLine('z', sx, Z0, Z1); wallLine('x', zb, sx, X1);
  } else if (kind === 'campagna') {
    const sx = X0 + W * .5, lz = Z0 + D * .5, lc = (X0 + sx) / 2;
    rooms.push({ t: 'soggiorno', x0: X0, x1: sx, z0: lz, z1: Z1 }, { t: 'cucina', x0: X0, x1: sx, z0: Z0, z1: lz }, { t: 'camera', x0: sx, x1: X1, z0: lz, z1: Z1 }, { t: r() < .5 ? 'bagno' : 'ripostiglio', x0: sx, x1: X1, z0: Z0, z1: lz });
    gaps.push({ x: lc, z: Z1, w: 1.5, ext: 1 }, { x: lc, z: Z0, w: 1.3, ext: 1 }, { x: lc, z: lz, w: 1.5 }, { x: sx, z: (lz + Z1) / 2, w: 1.3, v: 1 }, { x: sx, z: (Z0 + lz) / 2, w: 1.2, v: 1 });
    wallLine('x', lz, X0, X1); wallLine('z', sx, Z0, Z1);
  } else if (kind === 'palazzina') {
    const lz = Z0 + D * .5;
    for (const hs of [-1, 1]) { const xa = hs < 0 ? X0 : 0, xb = hs < 0 ? 0 : X1, sx = xa + (xb - xa) * .55, lc = (xa + sx) / 2;
      rooms.push({ t: 'soggiorno', x0: xa, x1: sx, z0: lz, z1: Z1 }, { t: 'cucina', x0: xa, x1: sx, z0: Z0, z1: lz }, { t: 'camera', x0: sx, x1: xb, z0: lz, z1: Z1 }, { t: 'bagno', x0: sx, x1: xb, z0: Z0, z1: lz });
      gaps.push({ x: lc, z: Z1, w: 1.4, ext: 1 }, { x: lc, z: lz, w: 1.4 }, { x: sx, z: (lz + Z1) / 2, w: 1.2, v: 1 }, { x: sx, z: (Z0 + lz) / 2, w: 1.1, v: 1 });
      wallLine('x', lz, xa, xb); wallLine('z', sx, Z0, Z1); }
    wallLine('z', 0, Z0, Z1);
  } else {
    const sx = X0 + W * (.46 + r() * .08), lz = Z0 + D * (.42 + r() * .08), sz = Z0 + D * (.45 + r() * .1);
    rooms.push({ t: 'soggiorno', x0: X0, x1: sx, z0: lz, z1: Z1 }, { t: 'cucina', x0: X0, x1: sx, z0: Z0, z1: lz }, { t: 'camera', x0: sx, x1: X1, z0: sz, z1: Z1 }, { t: r() < .55 ? 'bagno' : 'camera', x0: sx, x1: X1, z0: Z0, z1: sz });
    const lc = (X0 + sx) / 2;
    gaps.push({ x: lc, z: Z1, w: 1.3, ext: 1 }, { x: lc, z: lz, w: 1.2 }, { x: sx, z: (sz + Z1) / 2, w: 1.2, v: 1 }, { x: (sx + X1) / 2, z: sz, w: 1.2 });
    if (r() < .5) gaps.push({ x: lc, z: Z0, w: 1.2, ext: 1 });
    // muri interni
    wallLine('x', lz, X0, sx); wallLine('z', sx, Z0, Z1); wallLine('x', sz, sx, X1);
  }
  wallLine('x', Z1, X0, X1, 1); wallLine('x', Z0, X0, X1, 1); wallLine('z', X0, Z0, Z1, 1); wallLine('z', X1, Z0, Z1, 1);
  function wallLine(axis, fixed, a, b, ext) {
    side = ext ? (axis === 'x' ? (fixed < 0 ? 'n' : 's') : (fixed < 0 ? 'w' : 'e')) : 'i';
    const gs = gaps.filter(g => axis === 'x' ? (!g.v && Math.abs(g.z - fixed) < .01 && g.x > a && g.x < b) : (g.v && Math.abs(g.x - fixed) < .01 && g.z > a && g.z < b)).map(g => [(axis === 'x' ? g.x : g.z) - g.w / 2, (axis === 'x' ? g.x : g.z) + g.w / 2]).sort((p, q) => p[0] - q[0]);
    let s = a - (ext ? TH / 2 : 0); const end = b + (ext ? TH / 2 : 0), segs = [];
    for (const [g0, g1] of gs) { if (g0 > s) segs.push([s, g0]); s = g1; }
    if (end > s) segs.push([s, end]);
    for (const [p0, p1] of segs) {
      if (ruin && ext && dr() < .35) { const c0 = (p0 + p1) / 2; for (let i = 0; i < 4; i++) full.add('vm', part(Bx(.4 + dr() * .5, .25 + dr() * .3, .35 + dr() * .4), dr() < .5 ? '#9a948a' : '#b88a6a', (axis === 'x' ? c0 : fixed) + (dr() - .5) * 1.5, .15, (axis === 'x' ? fixed : c0) + (dr() - .5) * 1.5, 0, dr() * 3, 0)); continue; }
      const len = p1 - p0, c = (p0 + p1) / 2, lx = axis === 'x' ? c : fixed, lz = axis === 'x' ? fixed : c, w = axis === 'x' ? len : TH, d = axis === 'x' ? TH : len;
      const wm = ext ? wallM : SP ? SP.mat : 'plaster', tint = wm === 'brick' && !SP ? '#ffffff' : wc[0];
      full.add(wm, grime(tpart(wm === 'brick' ? 1.6 : wm === 'concrete' ? 1.5 : 2.2, Bx(w, H, d), tint, lx, H / 2, lz), H, ext ? .55 : .85)); full.add('concrete', tpart(1.5, Bx(w + .03, .3, d + .03), '#8a847a', lx, .15, lz));
      cut.add(wm, tpart(wm === 'brick' ? 1.6 : 2.2, Bx(w, .9, d), tint, lx, .45, lz)); cut.add('vm', part(Bx(w + .02, .05, d + .02), '#e8e0d0', lx, .92, lz));
      if (ext && len > 1.8 && !(garage && SP)) { if (len > 4.2 && !garage) { const ww = 1; addWindow(axis, axis === 'x' ? lx - len / 4 : lx, axis === 'x' ? lz : lz - len / 4, ww); addWindow(axis, axis === 'x' ? lx + len / 4 : lx, axis === 'x' ? lz : lz + len / 4, ww); } else addWindow(axis, lx, lz, Math.min(1.1, len - .8)); }
      cols.push({ t: 'b', x: wx(lx), z: wz(lz), hw: w / 2, hd: d / 2 });
      if (ext && graffOn && !gfDone && len > 2.6 && (len <= 4.2 || len > 5)) { gfDone = true; const out = axis === 'x' ? Math.sign(fixed) : Math.sign(fixed), off = TH / 2 + .03, gi = (br() * GRAFF_TXT.length) | 0, gw = len > 4.2 ? 1.5 : Math.min(1.5, len - 1.3), gy = GRIM && HF_IVY.has(gi) ? H - gw * .375 - .03 : len > 4.2 ? 1.55 : .62;
        full.add('graffiti', axis === 'x' ? graffPart(gi, gw, gw * .75, lx, gy, lz + out * off, out > 0 ? 0 : PI) : graffPart(gi, gw, gw * .75, lx + out * off, gy, lz, out > 0 ? PI / 2 : -PI / 2)); }
    }
  }
  side = 'b';
  // pavimenti
  const FM = { soggiorno: 'laminate', camera: 'laminate', cucina: 'tiles', bagno: 'tiles', garage: 'concrete', ripostiglio: 'concrete' };
  for (const rm of rooms) { const fm = SP ? SP.floor : FM[rm.t]; floor.add(fm, tpart(fm === 'tiles' ? 1.4 : 2.5, Bx(rm.x1 - rm.x0, .06, rm.z1 - rm.z0), '#ffffff', (rm.x0 + rm.x1) / 2, .03, (rm.z0 + rm.z1) / 2)); }
  for (const g of gaps) if (g.ext) {
    floor.add('concrete', tpart(1.5, Bx(g.w + .5, .14, .9), '#ffffff', g.x, .07, g.z + Math.sign(g.z) * .5));
    const sg = Math.sign(g.z) || 1, dh = garage ? 2.3 : 2.15; side = sg < 0 ? 'n' : 's';
    for (const sx of [-1, 1]) full.add('vm', part(Bx(.12, dh, TH + .1), trim, g.x + sx * (g.w / 2 + .03), dh / 2, g.z));
    full.add('vm', part(Bx(g.w + .3, .14, TH + .12), trim, g.x, dh + .05, g.z)); full.add('vm', part(Bx(g.w, H - dh, TH), wc[0], g.x, (H + dh) / 2, g.z));
    if (garage) full.add('rust', tpart(1.2, Bx(g.w, .7 + dr() * .5, .08), '#c8c0b0', g.x, dh - .45, g.z + sg * .02));
    else { const lw = g.w - .1, hs = dr() < .5 ? 1 : -1, ph = 1.2 + dr() * .5, hxp = g.x - lw / 2 * hs, hz2 = g.z - sg * .08, dx = hs * Math.cos(ph), dz = -sg * Math.sin(ph); full.add('planks', tpart(1.3, Bx(lw, dh - .05, .06), trim === '#e8e0d0' ? '#c0a080' : trim, hxp + dx * lw / 2, (dh - .05) / 2, hz2 + dz * lw / 2, 0, Math.atan2(-dz, dx), 0)); }
    if (!SP && !garage) { full.add('vm', part(Bx(.16, .22, .12), '#2a2a28', g.x + g.w / 2 + .35, 2.1, g.z + sg * .16)); full.add('vm', part(Bx(.1, .12, .06), '#f0e0a0', g.x + g.w / 2 + .35, 2.06, g.z + sg * .24)); }
  }
  // mobili
  const placed = [], conts = [], hbeds = [];
  const gapPts = gaps.map(g => ({ x: g.x, z: g.z }));
  const rectPt = (rc, p) => Math.hypot(Math.max(0, Math.abs(p.x - rc.x) - rc.hx), Math.max(0, Math.abs(p.z - rc.z) - rc.hz));
  for (const rm of rooms) {
    for (const k of SP ? SP.rooms : ROOMS_X[rm.t] && vr() < .3 ? ROOMS[rm.t].concat(ROOMS_X[rm.t]) : ROOMS[rm.t]) {
      const F = FURN[k];
      for (let tries = 0; tries < 14; tries++) {
        let x, z, ry, hx, hzz;
        if (F.center) { x = (rm.x0 + rm.x1) / 2 + (r() - .5) * .4; z = (rm.z0 + rm.z1) / 2 + (r() - .5) * .4; ry = 0; hx = F.w / 2 + .45; hzz = F.d / 2 + .75; }
        else {
          const side = (r() * 4) | 0, m = .12 + TH / 2;
          if (side < 2) { const lo = rm.x0 + F.w / 2 + m, hiX = rm.x1 - F.w / 2 - m; if (hiX < lo) continue; x = lo + r() * (hiX - lo); z = side === 0 ? rm.z0 + F.d / 2 + m : rm.z1 - F.d / 2 - m; ry = side === 0 ? 0 : PI; hx = F.w / 2; hzz = F.d / 2; }
          else { const lo = rm.z0 + F.w / 2 + m, hiZ = rm.z1 - F.w / 2 - m; if (hiZ < lo) continue; z = lo + r() * (hiZ - lo); x = side === 2 ? rm.x0 + F.d / 2 + m : rm.x1 - F.d / 2 - m; ry = side === 2 ? PI / 2 : -PI / 2; hx = F.d / 2; hzz = F.w / 2; }
        }
        const rc = { x, z, hx, hz: hzz };
        if (x - hx < rm.x0 || x + hx > rm.x1 || z - hzz < rm.z0 || z + hzz > rm.z1) continue;
        if (gapPts.some(p => rectPt(rc, p) < 1.05)) continue;
        if (wins.some(w => rectPt(rc, { x: w.lx, z: w.lz }) < 1)) continue; // le finestre restano libere
        if (placed.some(o => Math.abs(o.x - x) < o.hx + hx + .08 && Math.abs(o.z - z) < o.hz + hzz + .08)) continue;
        placed.push(rc);
        M4.compose(V3.set(x, 0, z), Q.setFromEuler(E.set(0, ry, 0)), SC.set(1, 1, 1));
        const mtx = M4.clone();
        const pn = propFor(k, spec, rng(hi((x * 10) | 0, (z * 10) | 0, 5))), pi = pn && propInst(pn, F.w, F.d);
        if (pi) { pi.position.set(x, 0, z); pi.rotation.y = ry + (PROPS[pn].userData.ry || 0); propsIn.push(pi); }
        else for (const pp of F.p) { const g = part(pp[0], pp[1], pp[2], pp[3], pp[4]); g.applyMatrix4(mtx); floor.add('vm', g); }
        if (k === 'letto') hbeds.push({ x: wx(x), z: wz(z), hbed: 1 });
        const chx = F.center ? F.w / 2 : hx, chz = F.center ? F.d / 2 : hzz;
        cols.push({ t: 'b', x: wx(x), z: wz(z), hw: chx, hd: chz });
        break;
      }
    }
  }
  // casse: le uniche cose da aprire in casa (il resto è arredamento)
  { const cr = rng(hi((hx * 10) | 0, (hz * 10) | 0, 313)), nC = SP ? 3 + (cr() < .5 ? 1 : 0) : 1 + (cr() < .55 ? 1 : 0) + (rooms.length >= 4 && cr() < .5 ? 1 : 0);
    const order = rooms.slice().sort(() => cr() - .5);
    for (let n = 0; n < nC; n++) { const rm = order[n % order.length]; let k2, t2;
      if (SP) { k2 = SP.loot || 'cg'; t2 = CRATE_OF[k2] || 'g'; }
      else { const q = cr(); t2 = q < .5 ? 'v' : q < .85 ? 'g' : 'r'; k2 = 'c' + t2; }
      const C = crateGeo(t2);
      for (let tries = 0; tries < 18; tries++) {
        const side = (cr() * 4) | 0, m = .14 + TH / 2; let x, z, ry, hx2, hz2;
        if (side < 2) { const lo = rm.x0 + C.w / 2 + m, hiX = rm.x1 - C.w / 2 - m; if (hiX < lo) continue; x = lo + cr() * (hiX - lo); z = side === 0 ? rm.z0 + C.d / 2 + m : rm.z1 - C.d / 2 - m; ry = side === 0 ? 0 : PI; hx2 = C.w / 2; hz2 = C.d / 2; }
        else { const lo = rm.z0 + C.w / 2 + m, hiZ = rm.z1 - C.w / 2 - m; if (hiZ < lo) continue; z = lo + cr() * (hiZ - lo); x = side === 2 ? rm.x0 + C.d / 2 + m : rm.x1 - C.d / 2 - m; ry = side === 2 ? PI / 2 : -PI / 2; hx2 = C.d / 2; hz2 = C.w / 2; }
        const rc = { x, z, hx: hx2, hz: hz2 };
        if (gapPts.some(p => rectPt(rc, p) < 1.05) || wins.some(w => rectPt(rc, { x: w.lx, z: w.lz }) < .9)) continue;
        if (placed.some(o => Math.abs(o.x - x) < o.hx + hx2 + .1 && Math.abs(o.z - z) < o.hz + hz2 + .1)) continue;
        placed.push(rc); const cid = id + '/' + conts.length, cm = crateMesh(t2, !!G.cont[cid]); cm.position.set(x, 0, z); cm.rotation.y = ry; propsIn.push(cm);
        cols.push({ t: 'b', x: wx(x), z: wz(z), hw: hx2, hd: hz2 });
        const fx = Math.sin(ry), fz = Math.cos(ry), ix = x + fx * (C.d / 2 + .55), iz = z + fz * (C.d / 2 + .55);
        conts.push({ id: cid, k: k2, looted, x: wx(x), z: wz(z), ix: wx(ix), iz: wz(iz), crate: cm }); break;
      }
    }
  }
  // tetto
  const rr = 1.7 * Math.max(1, D / 8.5), roofB = buckets();
  side = 'y';
  if (kind) houseYard(kind, W, D, X0, X1, Z0, Z1, gaps, full, cols, dr, trim, ch, wx, wz, id, conts, propsIn);
  roofB.add('roof', tpart(1.6, Cy(rr, rr, W + .7, 3), '#ffffff', 0, H + rr * .5, 0, -PI / 2, 0, PI / 2, (D + .8) / (2 * .866 * rr), 1, 1));
  roofB.add('vm', part(Bx(W + .2, .2, D + .2), '#5a5248', 0, H + .05, 0));
  // spessore del tetto: bordo scuro sotto le falde (niente lamiera di carta)
  roofB.add('vm', part(new T.CylinderGeometry(rr, rr, W + .76, 3, 1, true), '#3b342d', 0, H + rr * .5 - .13, 0, -PI / 2, 0, PI / 2, (D + .9) / (2 * .866 * rr), 1, 1));
  for (const sx of [-1, 1]) roofB.add(wallM, tpart(wallM === 'brick' ? 1.6 : 2.2, Cy(rr, rr, TH, 3), wallM === 'brick' && !SP ? '#ffffff' : wc[0], sx * (W / 2), H + rr * .5 - .02, 0, -PI / 2, 0, PI / 2, (D + .1) / (2 * .866 * rr), 1, .96));
  for (const sz of [-1, 1]) { side = sz < 0 ? 'n' : 's'; roofB.add('vm', part(Bx(W + .75, .1, .12), '#3a3a36', 0, H + .02, sz * (D / 2 + .42))); full.add('vm', part(Bx(.08, H, .08), '#3a3a36', (W / 2 + .3) * (dr() < .5 ? 1 : -1), H / 2, sz * (D / 2 + .38))); }
  if (!SP && !garage && dr() < .65) { const cx2 = (dr() - .5) * W * .6, cz2 = (dr() < .5 ? -1 : 1) * D * .18; roofB.add('brick', tpart(1.6, Bx(.6, 1.6, .6), '#ffffff', cx2, H + rr * .5 + .25, cz2)); roofB.add('vm', part(Bx(.72, .1, .72), '#4a4642', cx2, H + rr * .5 + 1.07, cz2)); }
  // zoccolo in pietra/cemento: la casa poggia su fondamenta, non sull'erba
  { const pc = SP ? '#7d7a72' : ['#8f8a80', '#7a7670', '#9a9084'][(dr() * 3) | 0], ph = .26, o = W / 2 + TH / 2 + .05, q = D / 2 + TH / 2 + .05; side = 'b';
    full.add('vm', part(Bx(.12, ph, D + TH + .22), pc, -o, ph / 2, 0)); full.add('vm', part(Bx(.12, ph, D + TH + .22), pc, o, ph / 2, 0));
    full.add('vm', part(Bx(W + TH + .22, ph, .12), pc, 0, ph / 2, -q)); full.add('vm', part(Bx(W + TH + .22, ph, .12), pc, 0, ph / 2, q)); }
  const grp = new T.Group(); grp.position.set(hx, 0, hz); grp.rotation.y = rot ? PI : 0;
  side = 'b';
  const mF = new T.Group(), mC = new T.Group(); for (const k of SIDES) { const a = bucketGroup(FB[k], ch), c2 = bucketGroup(CB[k], ch); a.name = c2.name = k; mF.add(a); mC.add(c2); }
  const mFl0 = 0, mFl = bucketGroup(floor, ch), mR = bucketGroup(roofB, ch);
  if (SMOOTH && !SP && !garage && !ruin) hfHouseSigns(mF, gaps, W, H, TH, rng(hi((hx * 10) | 0, (hz * 10) | 0, 4242)), ch.biome === 'town');
  if (SP && SP.sign) { const sw = Math.min(W * .8, 7), sg = new T.PlaneGeometry(sw, sw * 96 / 512 * 1.3); const sm = new T.Mesh(sg, signMat(spec)); sm.position.set(0, H + .55, D / 2 + .32); sm.castShadow = true; mR.add(sm); ch.disp.push(sg); const bk = new T.Mesh(new T.BoxGeometry(sw + .2, sw * 96 / 512 * 1.3 + .2, .1), VM); bk.position.set(0, H + .55, D / 2 + .25); ch.disp.push(bk.geometry); mR.add(bk); }
  for (const pi of propsIn) { pi.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); mFl.add(pi); }
  grp.add(mF, mC, mFl); if (!ruin) grp.add(mR); mC.visible = false; ch.group.add(grp);
  // ombra di contatto attorno alla casa: la ancora al terreno
  { const sg = new T.PlaneGeometry(W + 3, D + 3), sm = new T.Mesh(sg, contactMat(W, D)); sm.rotation.x = -PI / 2; sm.position.set(hx, .04, hz); sm.renderOrder = 1; ch.group.add(sm); ch.disp.push(sg); }
  for (const g of gaps) if (g.ext) { const s = Math.sign(g.z); doors.push({ ox: wx(g.x), oz: wz(g.z + s * 1.1), ix: wx(g.x), iz: wz(g.z - s * 1.1) }); }
  const house = { id, beds: hbeds, spec, kind, ruin, x: hx, z: hz, hw: W / 2, hd: D / 2, full: mF, cut: mC, roof: mR, grp, flip: rot ? -1 : 1, doors, wins: wins.map((w, i) => { const sg = w.ax === 'x' ? Math.sign(w.lz) : Math.sign(w.lx); return { id: id + '/w' + i, x: wx(w.lx), z: wz(w.lz), ax: w.ax, ww: w.ww, pre: w.pre, ix: wx(w.ax === 'x' ? w.lx : w.lx - sg * .9), iz: wz(w.ax === 'x' ? w.lz - sg * .9 : w.lz), ox: wx(w.ax === 'x' ? w.lx : w.lx + sg * .9), oz: wz(w.ax === 'x' ? w.lz + sg * .9 : w.lz) }; }), rr: rooms.map(rm => { const a = wx(rm.x0), b = wx(rm.x1), c = wz(rm.z0), d = wz(rm.z1); return { x0: Math.min(a, b), x1: Math.max(a, b), z0: Math.min(c, d), z1: Math.max(c, d) }; }), wallH: H, rooms: rooms.map(rm => ({ x: wx((rm.x0 + rm.x1) / 2), z: wz((rm.z0 + rm.z1) / 2) })) };
  // CASE SBARRATE: solo alcune si aprono; le altre vanno forzate con la spranga (rumore, ma dentro nessuno ha rubato)
  const sealable = kind && !garage && !ruin && Math.hypot(hx - 6, hz - 6) > 40 && Math.hypot(hx - ROCCA.x, hz - ROCCA.z) > 45;
  if (sealable && h01((hx * 10) | 0, (hz * 10) | 0, 515) < .64 && !(G.opened && G.opened[id]) && !(G.safeH && G.safeH[id])) {
    house.sealed = true; house.sealCols = []; house.sealMesh = [];
    for (const d of doors) { const mx = (d.ix + d.ox) / 2, mz = (d.iz + d.oz) / 2, ax = Math.abs(d.oz - d.iz) > Math.abs(d.ox - d.ix), sg = ax ? Math.sign(d.oz - d.iz) : Math.sign(d.ox - d.ix);
      const c2 = ax ? { t: 'b', x: mx, z: mz, hw: .85, hd: .22 } : { t: 'b', x: mx, z: mz, hw: .22, hd: .85 }; cols.push(c2); house.sealCols.push(c2);
      const ps = []; for (let i = 0; i < 4; i++) { const y = .45 + i * .5; ps.push(tpart(1.2, Bx(ax ? 1.7 : .1, .18, ax ? .1 : 1.7), '#c8b08a', 0, y, 0, ax ? 0 : (i % 2 ? .2 : -.2), 0, ax ? (i % 2 ? .2 : -.2) : 0)); }
      const g2 = merge(ps), m2 = new T.Mesh(g2, TM.planks || VM); m2.position.set(mx + (ax ? 0 : sg * .2), 0, mz + (ax ? sg * .2 : 0)); m2.castShadow = true; ch.group.add(m2); ch.disp.push(g2); house.sealMesh.push(m2); d.sealed = house; }
    for (const w of house.wins) if (!w.pre) { w.sealed = true; barrMesh(ch, w); }
    for (const c of conts) { c.looted = false; c.sealed = 1; }
  }
  house.burnt = burnt; house.graff = graffOn; ch.houses.push(house); ch.col.push(...cols); ch.conts.push(...conts);
  return house;
}
function forceHouse(h) {
  G.opened = G.opened || {}; G.opened[h.id] = 1; h.sealed = false;
  for (const ch of chunks.values()) { if (!ch.houses.includes(h)) continue; ch.col = ch.col.filter(c => !h.sealCols.includes(c)); for (const m of h.sealMesh) ch.group.remove(m); }
  for (const d of h.doors) d.sealed = null;
  SFX.hit(true); setTimeout(() => SFX.hit(false), 180); noise(G.p.x, G.p.z, 16, true); S.shake = Math.max(S.shake || 0, .25); gainXP(5, G.p.x, G.p.z);
  toast('Hai forzato le assi: dentro nessuno ha ancora frugato', '#9fd67a'); save();
}

// cartelli d'emergenza scritti di fretta
const EVAC = [['EVACUAZIONE', 'CENTRO SOCCORSO ➜'], ['ZONA ROSSA', 'NON PROSEGUIRE'], ['ATTENZIONE', 'INFETTI IN ZONA'], ['COPRIFUOCO', 'DALLE 18:00'], ['PUNTO RACCOLTA', 'STADIO ➜']];
function evacMat(i) { return textMat('ev|' + i, 256, 160, (g, w, h) => { if (i < 0) { g.fillStyle = '#8a8a8e'; g.fillRect(0, 0, w, h); return; }
  g.fillStyle = i === 1 ? '#c8221a' : '#f2c218'; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(10, 10, w - 20, h - 20); g.clip(); g.restore();
  g.fillStyle = '#1a1a1a'; for (let k = -2; k < 14; k++) { g.save(); g.translate(k * 26, 0); g.beginPath(); g.moveTo(0, 0); g.lineTo(13, 0); g.lineTo(13 - 10, 10); g.lineTo(-10, 10); g.fill(); g.beginPath(); g.moveTo(0, h - 10); g.lineTo(13, h - 10); g.lineTo(3, h); g.lineTo(-10, h); g.fill(); g.restore(); }
  const [a, b] = EVAC[i]; g.fillStyle = i === 1 ? '#fff' : '#1a1a1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 34px system-ui,sans-serif'; g.fillText(a, w / 2, h / 2 - 18, w - 24); g.font = '800 22px system-ui,sans-serif'; g.fillText(b, w / 2, h / 2 + 22, w - 24);
  g.fillStyle = 'rgba(90,60,30,.3)'; for (let k = 0; k < 30; k++) g.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 9, 2 + Math.random() * 5); }); }
function addProp(ch, name, size, x, z, ry, r) { const pm = propInst(name, size); if (!pm) return null; pm.position.set(x, 0, z); pm.rotation.y = ry || 0; pm.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ch.group.add(pm); if (r) ch.col.push({ t: 'c', x, z, r }); return pm; }
// accampamento militare abbandonato (raro, fuori dalle città)
function militaryCamp(ch, cx, cz, ok, occ) {
  const R = rng(hi(cx, cz, G.seed + 4242)); if (R() > .035) return;
  let x = 0, z = 0, found = false; for (let t = 0; t < 12 && !found; t++) { x = ch.ox + (R() - .5) * (CS - 16); z = ch.oz + (R() - .5) * (CS - 16); found = ok(x, z, 7); } if (!found) return;
  occ.push({ x, z, hx: 7, hz: 7 }); const b = buckets(), add = (g, col) => b.add('vm', g);
  for (const [tx, tz, ry] of [[-3, -2, 0], [2.5, -2.5, .3]]) { add(part(Cy(1.5, 1.5, 3.6, 3), '#5a6a3a', x + tx, .75, z + tz, 0, ry, PI / 2, 1, 1, .95)); add(part(Bx(.05, 1.2, 1.4), '#3a4628', x + tx + Math.cos(ry) * 1.8, .6, z + tz - Math.sin(ry) * 1.8, 0, ry, 0)); ch.col.push({ t: 'c', x: x + tx, z: z + tz, r: 1.5 }); }
  // muretto di sacchi di sabbia a L (si può scavalcare)
  for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) { add(part(Bx(.62, .26, .38), k ? '#a8986a' : '#9a8a5a', x - 4 + i * .6 + (k ? .3 : 0), .14 + k * .26, z + 3.2, 0, (R() - .5) * .15, 0)); if (i < 4) add(part(Bx(.38, .26, .62), k ? '#a8986a' : '#9a8a5a', x + 3.6, .14 + k * .26, z + 3.2 - .6 - i * .6 - (k ? .3 : 0), 0, (R() - .5) * .15, 0)); }
  for (let i = 0; i < 6; i += 2) ch.col.push({ t: 'c', x: x - 3.7 + i * .6, z: z + 3.2, r: .5, low: 1 }); for (let i = 0; i < 4; i += 2) ch.col.push({ t: 'c', x: x + 3.6, z: z + 2.3 - i * .6, r: .5, low: 1 });
  // asta con la bandiera strappata
  add(part(Cy(.05, .06, 4.5, 6), '#8a8a8e', x + .5, 2.25, z + 1)); add(part(Bx(1.1, .6, .03), '#7a8a4a', x + 1.06, 4, z + 1, 0, 0, -.1)); add(part(Bx(.5, .3, .03), '#7a8a4a', x + 1.75, 3.95, z + 1, 0, 0, .2));
  // casse militari: si frugano
  for (let k = 0; k < 2; k++) { const bx = x - .8 + k * 1.1, bz = z - .6; const mid = 'mil' + cx + ',' + cz + k; ch.col.push({ t: 'c', x: bx, z: bz, r: .45, low: 1 }); ch.conts.push({ id: mid, k: 'militare', x: bx, z: bz, ix: bx, iz: bz + 1, crate: placeCrate(ch.group, bx, bz, k * .3, 'r', mid) }); }
  if (PROPS.q_Vehicle_Truck) { const pm = propInst('q_Vehicle_Truck', 2.6, 5.4), w2 = new T.Group(); pm.rotation.y = PI / 2; w2.add(pm); w2.position.set(x - 4.5, 0, z - 4.2); w2.rotation.y = .4; w2.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ch.group.add(w2); ch.col.push({ t: 'c', x: x - 5.4, z: z - 4.6, r: 1.3 }, { t: 'c', x: x - 3.6, z: z - 3.8, r: 1.3 }); }
  addProp(ch, 't_SackTrench', 2.4, x - 5.6, z + .5, PI / 2, .9); addProp(ch, 't_Landmine', .5, x + 5.5, z - 1.5, 0); addProp(ch, 't_Landmine', .5, x + 6.3, z + .6, 1); addProp(ch, 't_Container_Small', 2.6, x + 5.6, z - 4.8, .2, 1.3);
  if (R() < .5) addProp(ch, 't_Tank', 4.6, x + 9, z + 2, R() * 6, 2.2); else addProp(ch, 't_WaterTank_Platform', 2.4, x + 8.5, z + 1.5, 0, 1.1);
  plane(ch, evacMat(4), 1.5, .95, x + 5, 1.6, z + 5, PI / 4); add(part(Cy(.05, .05, 2, 6), '#7a7a7e', x + 5.05, 1, z + 5.05));
  const g = bucketGroup(b, ch); ch.group.add(g); ch.milCamp = { x, z };
}
// colonne di fumo: dalle auto bruciate (vicino) e dagli incendi lontani (all'orizzonte)
const FUMO = (() => {
  const far = [], mk = (n, col) => Array.from({ length: n }, (_, i) => { const sp = new T.Sprite(smokeMat(col, { fog: false })); sp.userData.ph = i / n; scene.add(sp); return sp; });
  function init() { if (far.length) return; const R = rng(G.seed + 2024); for (let k = 0; k < 3; k++) far.push({ a: R() * 6.28, d: 240 + R() * 160, sp: mk(14, '#5a524c') }); for (const F of far) { F.x = Math.cos(F.a) * F.d; F.z = Math.sin(F.a) * F.d; } }
  function tick(t) {
    if (!G) return; init(); const p = G.p, vis = nightW < .85 ? 1 - nightW * .8 : .15;
    for (const F of far) { const dx = F.x - p.x, dz = F.z - p.z, d = Math.hypot(dx, dz), k = d > 135 ? 135 / d : 1, bx = p.x + dx * k, bz = p.z + dz * k, sc = k;
      F.sp.forEach(s2 => { const l = ((t * .02 + s2.userData.ph) % 1 + 1) % 1; s2.position.set(bx + Math.sin(t * .1 + s2.userData.ph * 9) * 2 * l * sc, (4 + l * 46) * sc, bz); s2.scale.setScalar((5 + l * 16) * sc); s2.material.opacity = (d < 60 ? 0 : 1) * vis * Math.min(1, l * 4) * (1 - l) * .75; }); }
    for (const ch of chunks.values()) { if (!ch.carSmk) continue; if (!ch.smokeFx) ch.smokeFx = ch.carSmk.map(([x, z]) => ({ x, z, sp: Array.from({ length: 7 }, (_, i) => { const sp = new T.Sprite(smokeMat('#4a4440')); sp.userData.ph = i / 7; ch.group.add(sp); return sp; }) }));
      if (!ch.group.visible) continue; for (const S2 of ch.smokeFx) S2.sp.forEach(s2 => { const l = ((t * .09 + s2.userData.ph) % 1 + 1) % 1; s2.position.set(S2.x + Math.sin(t * .7 + s2.userData.ph * 6) * .5 * l, .8 + l * 6, S2.z); s2.scale.setScalar(.9 + l * 3.2); s2.material.opacity = Math.min(1, l * 5) * (1 - l) * .55; }); }
  }
  return { tick };
})();
// strade dopo la fine del mondo: crepe, buche, erba, sabbia, spazzatura, auto bruciate, barriere, pali caduti
function roadDecay(rb, ch, cx, cz, ox, oz, rX, rZ) {
  const R = rng(hi(cx, cz, G.seed + 717)), town = ch.biome === 'town', lvl = town ? 1 : .45;
  const lanes = []; if (rX) lanes.push(1); if (rZ) lanes.push(0);
  for (const along of lanes) {
    const P = (u, v) => along ? [ox + u, oz + v] : [ox + v, oz + u], A = along ? 0 : PI / 2, cross = rX && rZ;
    const ok = u => !cross || Math.abs(u) > 4.5;
    // crepe a zig-zag
    for (let i = 0, n = 3 + Math.round(lvl * 6); i < n; i++) { let u = (R() - .5) * (CS - 2), v = (R() - .5) * 5, a = R() * 6.28; if (!ok(u)) continue;
      for (let k = 0; k < 3; k++) { const l = .5 + R() * .9, [x0, z0] = P(u, v), [x1, z1] = P(u + Math.cos(a) * l, v + Math.sin(a) * l); rb.add('vm', part(Bx(l, .012, .07), '#3a3a3d', (x0 + x1) / 2, .047, (z0 + z1) / 2, 0, Math.atan2(-(z1 - z0), x1 - x0), 0)); u += Math.cos(a) * l * .95; v = clamp(v + Math.sin(a) * l * .95, -2.8, 2.8); a += (R() - .5) * 1.6;
        if (R() < .5 * lvl + .2) { const [gx, gz] = P(u, v); for (let t = 0; t < 3; t++) rb.add('vm', part(Co(.05, .22 + R() * .15, 3), R() < .5 ? '#7a8a3a' : '#9a9446', gx + (R() - .5) * .2, .12, gz + (R() - .5) * .2, (R() - .5) * .4, R() * 3, (R() - .5) * .4)); } } }
    // buche
    for (let i = 0, n = Math.round(lvl * 3 * R()); i < n; i++) { const u = (R() - .5) * (CS - 4); if (!ok(u)) continue; const [x, z] = P(u, (R() - .5) * 4), r0 = .3 + R() * .35; rb.add('vm', part(Cy(r0 + .08, r0 + .08, .014, 9), '#55555a', x, .044, z)); rb.add('vm', part(Cy(r0, r0, .016, 9), '#232326', x, .047, z)); }
    // sabbia e terra portate dal vento
    for (let i = 0, n = 1 + (R() < .5 ? 1 : 0); i < n; i++) { const u = (R() - .5) * (CS - 6); if (!ok(u)) continue; const [x, z] = P(u, (R() < .5 ? -1 : 1) * (1.5 + R() * 1.6)); rb.add('vm', part(Cy(1, 1, .012, 10), R() < .5 ? '#9a8a62' : '#8a7c58', x, .046, z, 0, R() * 3, 0, 1 + R() * 1.3, 1, .5 + R() * .4)); }
    // spazzatura e macerie sul marciapiede
    for (let i = 0, n = Math.round(lvl * (2 + R() * 3)); i < n; i++) { const u = (R() - .5) * (CS - 3); if (!ok(u)) continue; const sd = R() < .5 ? -1 : 1, [x, z] = P(u, sd * (3.3 + R() * .5));
      if (R() < .55) { rb.add('vm', part(new T.DodecahedronGeometry(.26, 0), R() < .7 ? '#26262a' : '#2e4a2e', x, .2, z, 0, R() * 3, 0, 1, .8, 1)); if (R() < .5) rb.add('vm', part(new T.DodecahedronGeometry(.2, 0), '#2a2a2e', x + .3, .15, z + .2, 0, R() * 3, 0, 1, .75, 1)); }
      else for (let k = 0; k < 3; k++) rb.add('vm', part(Bx(.2 + R() * .25, .12 + R() * .12, .2 + R() * .2), R() < .5 ? '#9a948a' : '#8a6a52', x + (R() - .5) * .7, .08, z + (R() - .5) * .7, 0, R() * 3, 0)); }
    // auto incidentata e bruciata sul bordo, di traverso
    if (R() < .12 + .3 * lvl) { const u = (R() - .5) * (CS - 10); if (ok(u)) { const sd = R() < .5 ? -1 : 1, [x, z] = P(u, sd * 2.75), a = A + sd * (.5 + R() * .5) + (R() < .5 ? PI : 0), burnt = R() < .6;
      const g = carGeo(burnt ? '#3b3532' : ['#6a5a4a', '#5a6a72', '#7a4a3a'][(R() * 3) | 0]).clone(); g.applyMatrix4(new T.Matrix4().makeRotationY(a)); g.translate(x, burnt ? -.12 : 0, z); rb.add('vm', g);
      rb.add('vm', part(Cy(2.2, 2.2, .012, 12), burnt ? '#1e1c1a' : '#3a3530', x, .049, z, 0, a, 0, 1.2, 1, .7));
      const fx = Math.cos(a), fz = -Math.sin(a); for (const k of [-1.1, 1.1]) ch.col.push({ t: 'c', x: x + fx * k, z: z + fz * k, r: 1, low: 1, car: 1 });
      if (burnt && R() < .5) (ch.carSmk = ch.carSmk || []).push([x, z]); } }
    // blocchi di cemento (in città)
    if (town && R() < .35) { const u = (R() - .5) * (CS - 10); if (ok(u)) { const sd = R() < .5 ? -1 : 1; for (let k = 0; k < 2; k++) { const [x, z] = P(u + k * 2.1, sd * 2.6), a = A + (R() - .5) * .25; rb.add('vm', part(Bx(1.9, .45, .55), '#bdb6a6', x, .22, z, 0, a, 0)); rb.add('vm', part(Bx(1.9, .35, .3), '#c8c2b2', x, .62, z, 0, a, 0)); rb.add('vm', part(Bx(1.92, .06, .57), '#c84a2a', x, .5, z, 0, a, 0)); ch.col.push({ t: 'c', x, z, r: .6, low: 1 }); } } }
    // mezzi di soccorso abbandonati: ambulanze e volanti con le portiere aperte (si possono frugare)
    if (R() < (town ? .2 : .08)) { const u = (R() - .5) * (CS - 10); if (ok(u)) { const sd = R() < .5 ? -1 : 1, [x, z] = P(u, sd * 1.9), a = A + (R() - .5) * .5 + (R() < .5 ? PI : 0), amb = R() < .5 || !PROPS.n_car_Cop, fx = Math.cos(a), fz = -Math.sin(a), cid = 'em' + cx + ',' + cz + (along ? 'x' : 'z');
      if (amb) { const g = merge([part(Bx(4.4, 1.7, 2), '#f2f0ea', 0, 1.15, 0), part(Bx(1.3, 1.1, 2), '#f2f0ea', 2.6, .85, 0), part(Bx(.9, .55, 1.8), '#1a2a34', 2.75, 1.25, 0), part(Bx(5.8, .25, 2.04), '#c8221a', .3, .95, 0), part(Bx(.4, .18, 1.3), '#2a5ad0', 2.2, 2.1, 0), part(Bx(.3, .18, .5), '#d02a1a', 2.2, 2.1, .7), part(Bx(.6, .6, .06), '#c8221a', -.4, 1.5, 1.03), part(Bx(.6, .2, .07), '#c8221a', -.4, 1.5, 1.03, 0, 0, PI / 2), part(Bx(.06, 1.5, .95), '#e8e6e0', -2.5, 1.1, 1.4, 0, -.9, 0), part(Bx(.06, 1.5, .95), '#e8e6e0', -2.5, 1.1, -1.4, 0, .9, 0)].concat([[1.6, 1], [-1.4, 1], [1.6, -1], [-1.4, -1]].map(([wx2, wz2]) => part(Cy(.42, .42, .3, 10), '#1c1c1a', wx2, .42, wz2, PI / 2))));
        g.applyMatrix4(new T.Matrix4().makeRotationY(a)); g.translate(x, 0, z); rb.add('vm', g); }
      else { const pm = propInst('n_car_Cop', 2, 4.5), w2 = new T.Group(); pm.rotation.y = PI / 2; w2.add(pm); const dg = new T.Mesh(merge([part(Bx(1, .8, .06), '#f4f4f4', .45, .75, 0), part(Bx(1, .3, .065), '#1a1a1a', .45, .55, 0)]), VM); dg.position.set(.5, 0, .95); dg.rotation.y = -1; w2.add(dg); w2.position.set(x, 0, z); w2.rotation.y = a; w2.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ch.group.add(w2); }
      for (const k of [-1.1, 1.1]) ch.col.push({ t: 'c', x: x + fx * k, z: z + fz * k, r: 1.05 });
      ch.conts.push({ id: cid, k: amb ? 'ambulanza' : 'volante', x, z, ix: x - fx * (amb ? 3.3 : 2.6), iz: z - fz * (amb ? 3.3 : 2.6), car: 1 }); } }
    // cartelli d'emergenza
    if (R() < (town ? .22 : .1)) { const u = (R() - .5) * (CS - 8); if (ok(u)) { const sd = R() < .5 ? -1 : 1, [x, z] = P(u, sd * 4.1), i = (R() * EVAC.length) | 0, ry = along ? (sd > 0 ? PI : 0) : (sd > 0 ? -PI / 2 : PI / 2);
      rb.add('vm', part(Cy(.05, .05, 2.4, 6), '#7a7a7e', x, 1.2, z)); plane(ch, evacMat(i), 1.5, .95, x - Math.sin(ry) * .04, 2.1, z - Math.cos(ry) * .04, ry); plane(ch, evacMat(-1), 1.5, .95, x + Math.sin(ry) * .04, 2.1, z + Math.cos(ry) * .04, ry + PI); } }
    // palo della luce abbattuto
    if (R() < .25 * lvl) { const u = (R() - .5) * (CS - 8); if (ok(u)) { const sd = R() < .5 ? -1 : 1, [bx, bz] = P(u, sd * 3.6), a = A + sd * (1 + R() * .5), L2 = 5;
      const g = new T.Group(); const pole = merge([part(Cy(.08, .11, L2, 6), '#5a5a5e', L2 / 2, .12, 0, 0, 0, PI / 2), part(Bx(.6, .12, .25), '#3a3a3e', L2, .18, 0), part(Bx(.3, .08, .2), '#e8e0a0', L2 + .1, .12, 0), part(Cy(.18, .2, .3, 7), '#4a4a4e', 0, .15, 0)]); pole.applyMatrix4(new T.Matrix4().makeRotationY(a)); pole.translate(bx, 0, bz); rb.add('vm', pole); } }
  }
}
function genChunk(cx, cz) {
  const ox = cx * CS, oz = cz * CS, biome = biomeOf(cx, cz), r = rng(hi(cx, cz, G.seed)), rX = roadX(cx, cz), rZ = roadZ(cx, cz);
  const ch = { cx, cz, ox, oz, biome, res: [], conts: [], cars: [], houses: [], col: [], water: null, group: Object.assign(new T.Group(), { userData: { chunkGroup: 1 } }), disp: [], zsp: false };
  scene.add(ch.group);
  const gg = new T.PlaneGeometry(CS, CS, 8, 8); gg.rotateX(-PI / 2);
  const cols = [], pc = gg.attributes.position, tc = new T.Color();
  for (let i = 0; i < pc.count; i++) {
    const wx = pc.getX(i) + ox, wz = pc.getZ(i) + oz, n = vn(wx * .12, wz * .12, G.seed + 1);
    const vcx = Math.round(wx / CS), vcz = Math.round(wz / CS), vt = ATLAS.tk(vcx, vcz), bp = (!settlementAt(vcx, vcz) && GROUND_TK[vt]) || GROUND[biomeOf(vcx, vcz)];
    tc.copy(L(bp[0])).lerp(L(bp[1]), n).lerp(L(bp[2]), h01(Math.round(wx), Math.round(wz), G.seed) * .5);
    if (!TOON || GRIM) tc.lerp(new T.Color(1, 1, 1), .62); const k = .78 + .22 * n; tc.multiplyScalar(TOON && !GRIM ? 1.05 * k : k);
    cols.push(tc.r, tc.g, tc.b);
  }
  gg.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); gg.translate(ox, 0, oz);
  { const p = gg.attributes.position, uv = gg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 5, p.getZ(i) / 5); uv.needsUpdate = true; }
  const ground = new T.Mesh(gg, TOON && !GRIM ? GROUNDT : TM[biome === 'forest' ? 'forest' : biome === 'lake' ? 'mud' : 'grass']); ground.receiveShadow = true; ch.group.add(ground); ch.disp.push(gg);
  const TKc = ATLAS.tk(cx, cz); ch.tk = TKc;
  if (TKc === 'sea' || TKc === 'lake') { // acqua piena: mare e grandi laghi
    const wg = new T.PlaneGeometry(CS + .02, CS + .02); wg.rotateX(-PI / 2); const wm = new T.Mesh(wg, WATER); wm.position.set(ox, .07, oz); wm.receiveShadow = true; ch.group.add(wm); ch.disp.push(wg);
    ch.water = { x: ox, z: oz, r: CS / 2, big: 1 }; ch.col.push({ t: 'b', x: ox, z: oz, hw: CS / 2, hd: CS / 2, water: 1 });
    ch.ints = []; ch.hide = []; ch.smokes = []; ch.flames = []; ch.blink = []; ch.walk = []; ch.picks = []; ch.loG = new T.Group(); ch.hiG = new T.Group(); ch.group.add(ch.loG, ch.hiG); ch.poi = null;
    const BS = boatSpot(); if (BS && BS.cx === cx && BS.cz === cz) { const addW = (n, w, x, z, ry) => { const g = propInst(n, w); if (g) { g.position.set(x, 0, z); g.rotation.y = ry; ch.group.add(g); } }; addW('w_boat-row-small', 2.4, BS.x + 4, BS.z + 6, .4); addW('w_buoy', .8, BS.x + 8, BS.z - 4, 0); addW('w_buoy', .8, BS.x + 12, BS.z + 3, 0); addW('w_boat-speed-a', 1.8, BS.x + 3, BS.z - 7, -.3); }
    chunks.set(cx + ',' + cz, ch); return ch; }
  const rb = buckets();
  if (rX) { rb.add('asphalt', tpart(5, Bx(CS, .04, 6), '#d8d8d8', ox, .02, oz)); rb.add('concrete', tpart(2, Bx(CS, .1, 1.1), '#ffffff', ox, .05, oz - 3.5)); rb.add('concrete', tpart(2, Bx(CS, .1, 1.1), '#ffffff', ox, .05, oz + 3.5)); for (let i = 0; i < 4; i++) rb.add('vm', part(Bx(3, .05, .16), '#c9b45a', ox - 12 + i * 8, .035, oz)); }
  if (rZ) { rb.add('asphalt', tpart(5, Bx(6, .045, CS), '#d8d8d8', ox, .025, oz)); for (let i = 0; i < 4; i++) rb.add('vm', part(Bx(.16, .055, 3), '#c9b45a', ox, .04, oz - 12 + i * 8)); }
  if (TOON && (rX || rZ)) roadDecay(rb, ch, cx, cz, ox, oz, rX, rZ);
  { const rg = bucketGroup(rb, ch); rg.traverse(o => { if (o.isMesh) o.castShadow = false; }); ch.group.add(rg); }
  const occ = [], spawn0 = cx === 0 && cz === 0;
  const ok = (x, z, rad, onRoad) => {
    if (Math.abs(x - ox) > CS / 2 - rad || Math.abs(z - oz) > CS / 2 - rad) return false;
    if (!onRoad && ((rX && Math.abs(z - oz) < 3 + rad) || (rZ && Math.abs(x - ox) < 3 + rad))) return false;
    if (ch.water && Math.hypot(x - ch.water.x, z - ch.water.z) < ch.water.r + rad + 1) return false;
    if (spawn0 && Math.hypot(x - 6, z - 6) < 3 + rad) return false;
    for (const o of occ) if (Math.abs(x - o.x) < o.hx + rad && Math.abs(z - o.z) < (o.hz || o.hx) + rad) return false;
    return true;
  };
  if (biome === 'lake') {
    const off = rX || rZ ? 9 : 0, wr = off ? 5 : 8.5, wx = ox + (r() < .5 ? -off : off), wz = oz + (r() < .5 ? -off : off);
    ch.water = { x: wx, z: wz, r: wr };
    const wm = new T.Mesh(new T.CircleGeometry(wr, 28), WATER); wm.rotation.x = -PI / 2; wm.position.set(wx, .06, wz); wm.receiveShadow = true; ch.group.add(wm); ch.disp.push(wm.geometry);
    const sg = merge([part(new T.CircleGeometry(wr + 1.2, 28), '#8a7c52', wx, .04, wz, -PI / 2)]); ch.group.add(new T.Mesh(sg, VM)); ch.disp.push(sg);
    ch.col.push({ t: 'c', x: wx, z: wz, r: wr - .4, water: 1 });
  }
  // luoghi tra un paese e l'altro, cartelli e cartelloni
  ch.ints = []; ch.hide = []; ch.smokes = []; ch.flames = []; ch.blink = []; ch.walk = [];
  if (cx === ROCCA.cx && cz === ROCCA.cz) genRocca(ch, occ);
  if (cx === DEPOT.cx && cz === DEPOT.cz) genDepot(ch, occ);
  { const f = FACT_AT.get(cx + ',' + cz); if (f) genBase(ch, f, occ); }
  if (cx === SCUOLA.cx && cz === SCUOLA.cz) genScuola(ch, occ);
  ch.poi = poiAt(cx, cz); if (ch.poi) buildPOI(ch, ch.poi, ok, occ);
  roadFeat(ch, cx, cz, ok, occ, rX, rZ, rng(hi(cx, cz, G.seed + 77)));
  // case
  const hid = () => cx + ',' + cz + ',h' + ch.houses.length;
  const sr = rng(hi(cx, cz, G.seed + 911)), far = Math.hypot(cx, cz) > 2.5;
  if (spawn0) { genHouse(ch, r, 9.5, -9.5, 0, hid()); occ.push({ x: 9.5, z: -9.5, hx: 7, hz: 6.5 }); }
  else if (biome === 'town' && (rX ^ rZ)) {
    const st = settlementAt(cx, cz), along = rX;
    let shop = along && sr() < (st === 'city' ? .65 : .35) ? ['super', 'farmacia', 'farmacia', 'ferramenta', 'ferramenta', 'polizia'][(sr() * 6) | 0] : null;
    for (const side of [-1, 1]) {
      if (r() < (st === 'city' ? .28 : .5)) continue;
      const kind = st === 'city' ? (r() < .6 ? 'palazzina' : 'villa') : (r() < .7 ? 'villa' : 'campagna'), garage = !shop && r() < .08;
      const sp = !garage && shop; if (sp) shop = null;
      const [W2, D2] = sp ? [sp === 'super' ? 12 : 10, 9] : garage ? [6, 6] : HKD[kind];
      const off = D2 / 2 + (sp || garage ? 4.2 : 4.5), a = (r() - .5) * 3;
      const x = along ? ox + a : ox + side * (W2 / 2 + 4.5), z = along ? oz + side * off : oz + a + (r() - .5) * 2;
      if (!ok(x, z, 0)) continue;
      genHouse(ch, r, x, z, side > 0 ? 1 : 0, hid(), garage, sp, !along, sp || garage ? null : kind);
      occ.push({ x, z, hx: W2 / 2 + 3, hz: D2 / 2 + 4.5 });
    }
  } else if (biome === 'field' && far && sr() < .06) {
    for (let t = 0; t < 8; t++) { const x = ox + (r() - .5) * 14, z = oz + (r() - .5) * 14; if (!ok(x, z, 7.5)) continue; genHouse(ch, r, x, z, r() < .5 ? 1 : 0, hid(), false, 'militare'); occ.push({ x, z, hx: 7.5, hz: 6.5 }); break; }
  } else if ((rX || rZ) && biome !== 'town' && sr() < .1) {
    const kind = ['benzina', 'benzina', 'officina', 'motel', 'blocco'][(sr() * 5) | 0];
    if (kind === 'blocco') ch.checkpoint = 1;
    else { const x = rX ? ox + (r() - .5) * 10 : ox + 9.6, z = rX ? oz + 9.6 : oz + (r() - .5) * 10; if (ok(x, z, 0)) { genHouse(ch, r, x, z, rX ? 1 : 0, hid(), kind === 'officina', kind, !rX); occ.push({ x, z, hx: 7, hz: 7 }); if (kind === 'benzina') ch.pumps = { x: rX ? x : x - 6.5, z: rX ? z - 6.2 : z, ax: !!rX }; } }
  } else if (biome === 'forest' && sr() < .05) {
    for (let t = 0; t < 6; t++) { const x = ox + (r() - .5) * 16, z = oz + (r() - .5) * 16; if (!ok(x, z, 5.5)) continue; genHouse(ch, r, x, z, r() < .5 ? 1 : 0, hid(), false, 'baita'); occ.push({ x, z, hx: 5.5, hz: 5 }); break; }
  } else if (biome === 'field' && sr() < .07) {
    const sp = 'fattoria';
    for (let t = 0; t < 6; t++) { const x = ox + (r() - .5) * 18, z = oz + (r() - .5) * 18; if (!ok(x, z, 6)) continue; genHouse(ch, r, x, z, r() < .5 ? 1 : 0, hid(), false, sp); occ.push({ x, z, hx: 6, hz: 5.5 }); ch.farmAt = { x, z }; break; }
  } else if (biome === 'forest' && far && sr() < .05) {
    for (let t = 0; t < 8; t++) { const x = ox + (r() - .5) * 16, z = oz + (r() - .5) * 16; if (!ok(x, z, 4.5)) continue; genHouse(ch, r, x, z, r() < .5 ? 1 : 0, hid(), true, 'bunker'); occ.push({ x, z, hx: 4.5, hz: 4.5 }); break; }
  }
  // auto
  const carsOn = (along, n) => {
    for (let i = 0; i < n; i++) for (let tries = 0; tries < 6; tries++) {
      const a = (r() - .5) * (CS - 6), b = (r() - .5) * 3, x = along ? ox + a : ox + b, z = along ? oz + b : oz + a;
      if (!ok(x, z, 2.2, 1)) continue;
      const rot = (along ? 0 : PI / 2) + (r() < .5 ? 0 : PI) + (r() - .5) * .9, v = (r() * 5) | 0;
      occ.push({ x, z, hx: 2.3 });
      const VQ = ['q_Vehicle_Pickup', 'q_Vehicle_Sports', 'q_Vehicle_Truck', 'ar_car', ...N_CARS.filter(n => PROPS[n] && n !== 'n_car_Cop')], vq = TOON ? (r() < .08 ? ['q_Vehicle_Pickup_Armored', 'q_Vehicle_Sports_Armored', 'q_Vehicle_Truck_Armored'][(r() * 3) | 0] : VQ[(r() * VQ.length) | 0]) : 'ar_car';
      const wr = PROPS[vq] && (TOON || r() < .35) && propInst(vq, 2, vq.includes('Truck') ? 5.2 : 4.5);
      if (wr) { const w2 = new T.Group(); wr.rotation.y = PI / 2; w2.add(wr); w2.position.set(x, 0, z); w2.rotation.y = rot; w2.traverse(o => { if (o.isMesh) o.castShadow = true; }); ch.group.add(w2); }
      else { const m = new T.Mesh(GEO.car[v], CARM); m.position.set(x, 0, z); m.rotation.y = rot; m.castShadow = m.receiveShadow = true; ch.group.add(m); }
      const fx = Math.cos(rot), fz = -Math.sin(rot);
      ch.col.push({ t: 'c', x: x + fx * 1.05, z: z + fz * 1.05, r: 1.05, low: 1 }, { t: 'c', x: x - fx * 1.05, z: z - fz * 1.05, r: 1.05, low: 1 });
      ch.conts.push({ id: cx + ',' + cz + ',a' + ch.cars.length, k: 'auto', x, z, ix: x - fx * 2.6, iz: z - fz * 2.6, car: 1 });
      ch.cars.push({ x, z }); break;
    }
  };
  const town = biome === 'town';
  if (rX) carsOn(1, (town ? 2 : 0) + (r() < .7 ? 1 : 0) + (spawn0 ? 1 : 0));
  if (rZ) carsOn(0, (town ? 1 : 0) + (r() < .5 ? 1 : 0));
  // casse all'aperto
  const nCr = town ? 1 : biome === 'field' ? (r() < .6 ? 1 : 0) : (r() < .35 ? 1 : 0);
  for (let i = 0; i < nCr; i++) for (let t = 0; t < 8; t++) {
    const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS; if (!ok(x, z, 1)) continue; occ.push({ x, z, hx: 1 });
    const id = cx + ',' + cz + ',c' + i, red = r() < .15;
    ch.conts.push({ id, k: red ? 'cr' : 'crate', x, z, ix: x, iz: z, crate: placeCrate(ch.group, x, z, r() * 6, red ? 'r' : 'g', id) }); ch.col.push({ t: 'c', x, z, r: .6 }); break;
  }
  // ingresso di una grotta (raro, lontano dai paesi)
  if (caveAt(cx, cz)) for (let t = 0; t < 10; t++) { const x = ox + (r() - .5) * (CS - 10), z = oz + (r() - .5) * (CS - 10); if (!ok(x, z, 4)) continue; occ.push({ x, z, hx: 4 }); caveEntrance(ch, x, z, r() * 6); break; }
  // rottami lungo le strade: auto distrutte, cumuli di macerie, gomme
  if ((rX || rZ || town) && r() < .45) for (let t = 0; t < 6; t++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS; if (!ok(x, z, 1.6)) continue; occ.push({ x, z, hx: 1.6 }); const q = r(); if (q < .45) addProp(ch, 't_Debris_BrokenCar', 3.6, x, z, r() * 6, 1.4); else if (q < .8) addProp(ch, 't_Debris_Pile', 2, x, z, r() * 6, .8); else addProp(ch, 't_Debris_Tires', 1.2, x, z, r() * 6, .5); break; }
  // barili e scatole abbandonate
  const nB = town ? 4 : rX || rZ ? 2 : (r() < .3 ? 1 : 0);
  for (let i = 0; i < nB; i++) for (let t = 0; t < 6; t++) {
    const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS; if (!ok(x, z, .6)) continue; occ.push({ x, z, hx: .6 });
    const kind = TOON ? (r() < .7 ? (r() < .5 ? 'q_Barrel' : 'ar_barrel') : 'q_Chest') : r() < .7 ? (r() < .5 ? 'Barrel_01' : 'barrel_03') : 'ammo_box';
    if (kind === 'ammo_box' || kind === 'q_Chest') { const id = cx + ',' + cz + ',m' + i; ch.conts.push({ id, k: 'cv', x, z, ix: x, iz: z, crate: placeCrate(ch.group, x, z, r() * 6, 'v', id) }); ch.col.push({ t: 'c', x, z, r: .4 }); break; }
    const b = propInst(kind, .62); if (!b) break; b.position.set(x, 0, z); b.rotation.y = r() * 6; b.traverse(o => { if (o.isMesh) o.castShadow = true; }); ch.group.add(b);
    ch.col.push({ t: 'c', x, z, r: .35 });
    break;
  }
  // pali della luce, rifiuti, copertoni e barricate lungo le strade
  const place = (n, w, x, z, ry, col) => { const pm = propInst(n, w); if (!pm) return null; pm.position.set(x, 0, z); pm.rotation.y = ry; pm.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ch.group.add(pm); if (col) ch.col.push({ t: 'c', x, z, r: col }); return pm; };
  if (rX) for (const dx of [-8, 8]) if (r() < .8) { const x = ox + dx + (r() - .5) * 3, z = oz + (r() < .5 ? -3.9 : 3.9); if (ok(x, z, .3, 1)) { occ.push({ x, z, hx: .4 }); place(TOON && town ? 'q_StreetLights' : 'ar_electric_pole_1', TOON && town ? .5 : 1.6, x, z, z > oz ? PI : 0, .2); } }
  const JUNK = TOON ? [['ar_tire', .75], ['q_TrashBag_1', .55], ['q_TrashBag_2', .8], ['q_TrafficCone_1', .45], ['q_TrafficCone_2', .5], ['q_Pallet', 1.1], ['q_Pallet_Broken', 1.1], ['q_Wheels_Stack', .7], ['q_CinderBlock', .5], ['q_Pipes', 1.6], ['q_PlasticBarrier', 1], ['q_Barrel', .7], ['ar_pallet_cluster_1', 1.4], ['ar_metal_board_1', 1], ['ar_jerry_can_with_nozzle', .3]] : [['ar_tire', .75], ['old_tyre', .7], ['trashbag', .6], ['trashbag', .6], ['cement_bag', .6], ['plastic_crate_02', .55], ['ar_pallet_cluster_1', 1.4], ['metal_jerrycan_green', .35], ['propane_tank', .35], ['Barrel_02', .6], ['ar_barrel', .65], ['ar_metal_board_1', 1], ['ar_metal_board_3', 1.4], ['ar_jerry_can_with_nozzle', .3], ['utility_box_01', .7]];
  const nJ = town ? 9 : rX || rZ ? 4 : 1;
  for (let i = 0; i < nJ; i++) for (let t = 0; t < 5; t++) {
    const [n, w] = JUNK[(r() * JUNK.length) | 0], nearRd = (rX || rZ) && r() < .75;
    let x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS;
    if (nearRd) { if (rX && (!rZ || r() < .5)) z = oz + (r() < .5 ? -1 : 1) * (2.6 + r() * 2); else x = ox + (r() < .5 ? -1 : 1) * (2.6 + r() * 2); }
    if (!ok(x, z, w * .5, 1)) continue; occ.push({ x, z, hx: w * .5 }); place(n, w, x, z, r() * 6.28, w > .5 ? w * .4 : 0); break;
  }
  if (ch.pumps) { const P2 = ch.pumps, ps = []; for (const [a2, b2] of [[-2.6, -1.6], [2.6, -1.6], [-2.6, 1.6], [2.6, 1.6]]) { const x = P2.x + (P2.ax ? a2 : b2), z = P2.z + (P2.ax ? b2 : a2); ps.push(part(Bx(.25, 3.2, .25), '#d8d8d0', x, 1.6, z)); ch.col.push({ t: 'c', x, z, r: .2 }); } ps.push(part(Bx(P2.ax ? 7 : 4.4, .35, P2.ax ? 4.4 : 7), '#c03a2a', P2.x, 3.35, P2.z), part(Bx(P2.ax ? 7.1 : 4.5, .1, P2.ax ? 4.5 : 7.1), '#f0e8d8', P2.x, 3.12, P2.z)); for (const k2 of [-1, 1]) { const x = P2.x + (P2.ax ? k2 * 1.3 : 0), z = P2.z + (P2.ax ? 0 : k2 * 1.3); ps.push(part(Bx(.6, 1.4, .45), '#e0e0d8', x, .7, z), part(Bx(.62, .3, .47), '#c03a2a', x, 1.25, z), part(Bx(.4, .25, .05), '#2a3a4a', x, 1, z + .24)); ch.col.push({ t: 'c', x, z, r: .4 }); } const pg = merge(ps); const pm = new T.Mesh(pg, VM); pm.castShadow = pm.receiveShadow = true; ch.group.add(pm); ch.disp.push(pg); }
  if (ch.checkpoint) { const ax = rX; addProp(ch, 't_SackTrench', 2.2, ax ? ox - 4.5 : ox + 2.5, ax ? oz + 2.5 : oz - 4.5, ax ? PI / 2 : 0, .8); addProp(ch, 't_Barrier_Large', 2.4, ax ? ox + 3.4 : ox - 2.5, ax ? oz - 2.6 : oz + 3.4, ax ? 0 : PI / 2); for (const k2 of [-1.6, 1.6]) { const x = ax ? ox : ox + k2, z = ax ? oz + k2 : oz; place('ar_wooden_spike_barricade', 1.8, x, z, ax ? PI / 2 : 0, .8); } place('q_Container_Green', 5.7, ax ? ox + 4 : ox + 6.2, ax ? oz + 6.2 : oz + 4, ax ? 0 : PI / 2); ch.col.push(ax ? { t: 'b', x: ox + 4, z: oz + 6.2, hw: 2.85, hd: 1.3 } : { t: 'b', x: ox + 6.2, z: oz + 4, hw: 1.3, hd: 2.85 }); for (let i = 0; i < 6; i++) place('q_CinderBlock', .5, (ax ? ox - 3 : ox - 4.2) + (ax ? 0 : (i % 3) * .5), (ax ? oz - 4.2 : oz - 3) + (ax ? (i % 3) * .5 : 0), 0); const id = cx + ',' + cz + ',mil'; ch.conts.push({ id, k: 'militare', x: ax ? ox - 2 : ox - 5, z: ax ? oz - 5 : oz - 2, ix: ax ? ox - 2 : ox - 5, iz: ax ? oz - 4.2 : oz - 1.2, crate: placeCrate(ch.group, ax ? ox - 2 : ox - 5, ax ? oz - 5 : oz - 2, 0, 'r', id) }); ch.col.push({ t: 'c', x: ax ? ox - 2 : ox - 5, z: ax ? oz - 5 : oz - 2, r: .45 }); }
  if (TOON) {
    if (town && r() < .5) for (let t = 0; t < 5; t++) { const x = ox + (r() - .5) * (CS - 8), z = oz + (r() - .5) * (CS - 8); if (!ok(x, z, 3)) continue; occ.push({ x, z, hx: 3 }); const ry = r() < .5 ? 0 : PI / 2; place(r() < .5 ? 'q_Container_Green' : 'q_Container_Red', 5.7, x, z, ry); ch.col.push(ry ? { t: 'b', x, z, hw: 1.3, hd: 2.85 } : { t: 'b', x, z, hw: 2.85, hd: 1.3 }); break; }
    if (rX && town) for (let i = 0; i < 2; i++) { const x = ox + (r() - .5) * (CS - 4), z = oz + (r() < .5 ? -4.3 : 4.3); if (ok(x, z, .3, 1) && r() < .5) { occ.push({ x, z, hx: .4 }); place('q_FireHydrant', .45, x, z, r() * 6, .2); } }
    if (rX && rZ) { const x = ox + 3.9, z = oz + 3.9; if (ok(x, z, .3, 1)) { occ.push({ x, z, hx: .5 }); place('q_TrafficLight_1', 1.4, x, z, PI, .2); } }
    if (biome === 'field' && sr() < .08) for (let t = 0; t < 5; t++) { const x = ox + (r() - .5) * 20, z = oz + (r() - .5) * 20; if (!ok(x, z, 2)) continue; occ.push({ x, z, hx: 2 }); place('q_WaterTower', 2.7, x, z, r() * 6, 1.1); break; }
    { // FATTORIE: fienile, silo, mulino, pozzo, pollaio e recinto intorno alla casa di campagna; qualche costruzione isolata nei campi
      const FR = rng(hi(cx, cz, G.seed + 727));
      const piece = (n, w, x, z, ry, solid) => { if (!PROPS[n]) return false; const s = PROPS[n].userData, d = s.sz * w / s.sx, sw = Math.abs(Math.sin(ry)) > .5, ex = (sw ? d : w) / 2, ez = (sw ? w : d) / 2;
        if (!ok(x, z, Math.max(ex, ez) + .4)) return false; place(n, w, x, z, ry); occ.push({ x, z, hx: ex + .4, hz: ez + .4 }); if (solid) ch.col.push({ t: 'b', x, z, hw: ex * .9, hd: ez * .9 }); return true; };
      const tryAt = (n, w, rad, solid, cxz) => { for (let k = 0; k < 14; k++) { const a = FR() * 6.28, d = rad[0] + FR() * (rad[1] - rad[0]), x = (cxz ? cxz.x : ox) + Math.cos(a) * d, z = (cxz ? cxz.z : oz) + Math.sin(a) * d; if (piece(n, w, x, z, ((FR() * 4) | 0) * PI / 2, solid)) return { x, z }; } return null; };
      if (ch.farmAt) {
        const F = ch.farmAt, barnN = ['n_farm_Barn', 'n_farm_BigBarn', 'n_farm_SmallBarn', 'n_farm_OpenBarn'][(FR() * 4) | 0], bp = tryAt(barnN, barnN.includes('Small') || barnN.includes('Open') ? 7 : 8.5, [10, 14], true, F);
        if (bp) tryAt(FR() < .5 ? 'n_farm_Silo' : 'n_farm_Silo_House', FR() < .5 ? 3.2 : 4.6, [6, 8], true, bp);
        tryAt('n_farm_Well', 1.5, [6, 8], true, F); tryAt('n_farm_ChickenCoop', 2.4, [7, 10], true, F);
        if (FR() < .7) tryAt(FR() < .5 ? 'n_farm_Windmill' : 'n_farm_TowerWindmill', FR() < .5 ? 5.5 : 6.5, [9, 14], true, F);
        const pen = tryAt('n_farm_Fence', 5.6, [9, 13], false, F); if (pen) { for (const [dx, dz, ry] of [[0, -5.4, 0], [-2.8, -2.7, PI / 2], [2.8, -2.7, PI / 2]]) { const x = pen.x + dx, z = pen.z + dz; if (ok(x, z, .5)) { place('n_farm_Fence', 5.6, x, z, ry); occ.push({ x, z, hx: 3, hz: 3 }); } } }
      } else if (biome === 'field' && !town && FR() < .12) { const [n, w] = [['n_farm_OpenBarn', 7], ['n_farm_Windmill', 5.5], ['n_farm_WaterTower', 2.8], ['n_farm_Silo', 3.2]][(FR() * 4) | 0]; tryAt(n, w, [0, 10], true); }
    }
    if (biome === 'town' && !rX && rZ && r() < .3) { const x = ox + 5, z = oz + (r() - .5) * 10; if (ok(x, z, 1, 1)) { occ.push({ x, z, hx: 1 }); place('q_TownSign', 5, x, z, PI / 2, .3); } }
  }
  if (town && rX && r() < .4) { const side = r() < .5 ? -1 : 1, x = ox + side * (CS / 2 - 2), z = oz + (r() - .5) * 3; if (ok(x, z, 1, 1)) { occ.push({ x, z, hx: 1 }); place('ar_wooden_spike_barricade', 1.8, x, z, PI / 2 + (r() - .5) * .5, .8); place(TOON ? 'q_TrafficBarrier_1' : 'ar_road_barrier', TOON ? 1.6 : 1, x, z + 2.2, PI / 2, .4); } }
  { const dl = []; const R3 = rng(hi(cx, cz, G.seed + 55));
    if (rX) for (let i = 0; i < 4; i++) dl.push([R3() < .6 ? 'oil' : 'water', ox + (R3() - .5) * CS, oz + (R3() - .5) * 5, 1 + R3() * 2.2, R3() * 6]);
    if (rZ) for (let i = 0; i < 3; i++) dl.push([R3() < .6 ? 'oil' : 'water', ox + (R3() - .5) * 5, oz + (R3() - .5) * CS, 1 + R3() * 2.2, R3() * 6]);
    for (let i = 0; i < (biome === 'field' ? 6 : biome === 'forest' ? 3 : 2); i++) { const x = ox + (R3() - .5) * CS, z = oz + (R3() - .5) * CS; if ((rX && Math.abs(z - oz) < 3.5) || (rZ && Math.abs(x - ox) < 3.5)) continue; dl.push(['dirt', x, z, 2.5 + R3() * 4, R3() * 6]); }
    if (biome === 'forest' || biome === 'lake') for (let i = 0; i < 8; i++) dl.push(['leaves', ox + (R3() - .5) * CS, oz + (R3() - .5) * CS, 1.5 + R3() * 2, R3() * 6]);
    if (R3() < (town ? .7 : .25)) dl.push(['blood', ox + (R3() - .5) * CS * .8, oz + (R3() - .5) * CS * .8, .8 + R3() * 1.2, R3() * 6]);
    decals(ch, dl); }
  // lattine da raccogliere
  ch.picks = [];
  const nP = town ? 3 : 1;
  for (let i = 0; i < nP; i++) { const id = cx + ',' + cz + ',p' + i; if (G.taken[id] != null || r() < .4) continue; const x = ox + (r() - .5) * (CS - 4), z = oz + (r() - .5) * (CS - 4); if (!ok(x, z, .3, 1)) continue; const pm = propInst('can_rusted', .12) || (TOON ? (() => { const gm = new T.Group(); const cm = new T.Mesh(CAN_GEO, CANM); cm.position.y = .09; gm.add(cm); return gm; })() : null); if (!pm) break; pm.position.set(x, 0, z); pm.rotation.set(PI / 2 * (r() < .5 ? 1 : 0), r() * 6, 0); if (pm.rotation.x) pm.position.y = .05; ch.group.add(pm); ch.picks.push({ id, x, z, item: 'cibo', mesh: pm }); }
  // risorse
  const N = (!town && { mount: [16, 22, 2], swamp: [14, 2, 5], beach: [1, 3, 1], vine: [3, 4, 16] }[ch.tk]) || { forest: [40, 6, 9], field: [8, 8, 10], town: [5, 2, 3], lake: [12, 6, 7] }[biome];
  const inst = {};
  const addRes = (k, key, x, z, s) => {
    const id = cx + ',' + cz + ',' + k + ch.res.length, tk = G.taken[id], alive = !(tk != null && G.t - tk < RESPAWN);
    const R = { id, k, x, z, s, rot: r() * 6.28, alive, hp: k === 'tree' ? 5 : k === 'rock' ? 6 : 1 };
    ch.res.push(R); (inst[key] = inst[key] || []).push(R);
    if (k === 'tree') ch.col.push({ t: 'c', x, z, r: .45 * s, res: R }); else if (k === 'rock') ch.col.push({ t: 'c', x, z, r: .85 * s, res: R });
    return R;
  };
  for (let i = 0; i < N[0]; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS, s = .8 + r() * .6; if (!ok(x, z, 1.2 * s)) continue; occ.push({ x, z, hx: 1.1 * s }); const pine = ch.tk === 'mount' ? true : biome === 'forest' ? r() < .65 : r() < .45, v = r(); addRes('tree', (pine ? 'pine' : 'oak') + (!pine && TOON && v < (biome === 'town' ? .4 : .2) ? 2 : (v * 2) | 0), x, z, s); }
  for (let i = 0; i < N[1]; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS, s = ch.tk === 'mount' ? .7 + r() * 1.5 : .45 + r() * .7; if (!ok(x, z, s)) continue; occ.push({ x, z, hx: s }); addRes('rock', 'rock' + ((r() * 3) | 0), x, z, s); }
  for (let i = 0; i < N[2]; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS, s = .9 + r() * .4; if (!ok(x, z, .8)) continue; occ.push({ x, z, hx: .8 }); const R = addRes('bush', 'bush', x, z, s); R.berries = R.alive; R.alive = true; if (R.berries) (inst.berry = inst.berry || []).push(R); }
  for (const [x, z, t] of ch.orchard || []) { if (t === 'tree') addRes('tree', 'oak' + ((r() * 2) | 0), x, z, .8); else { const R = addRes('bush', 'bush', x, z, 1); R.berries = R.alive; R.alive = true; if (R.berries) (inst.berry = inst.berry || []).push(R); } }
  const dm = new T.Object3D(); ch.loG = new T.Group(); ch.hiG = new T.Group(); ch.group.add(ch.loG, ch.hiG); ch.hiG.visible = false;
  const hiL = {}, hh = R => (hi(Math.round(R.x * 10), Math.round(R.z * 10), 77) >>> 0);
  for (const key in inst) {
    const list = inst[key], geo = key === 'berry' ? GEO.berry : key === 'bush' ? GEO.bush : GEO[key.slice(0, -1)][+key.slice(-1)];
    const im = new T.InstancedMesh(geo, INST_MAT(key), list.length); im.castShadow = key !== 'berry'; im.receiveShadow = true; im.frustumCulled = false;
    list.forEach((R, i) => { dm.position.set(R.x, 0, R.z); dm.rotation.set(0, R.rot, 0); dm.scale.setScalar((key === 'berry' ? R.berries : R.alive) ? R.s : 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); if (key === 'berry') { R.bim = im; R.bii = i; } else { R.im = im; R.ii = i; } });
    if (key === 'berry') ch.group.add(im); else ch.loG.add(im);
    if (HI_OK && key !== 'berry') for (const R of list) { const set = key.startsWith('oak') ? (town && hh(R) % 10 < 4 ? 'dead' : 'oak') : key.startsWith('pine') ? 'pine' : key.startsWith('rock') ? 'rock' : 'bush'; const hk = set + (hh(R) % GEO_HI[set].length); (hiL[hk] = hiL[hk] || []).push(R); }
  }
  for (const hk in hiL) { const list = hiL[hk], geo = GEO_HI[hk.slice(0, -1)][+hk.slice(-1)], im = new T.InstancedMesh(geo, geo.userData.mats, list.length); im.castShadow = !hk.startsWith('bush'); im.receiveShadow = true; im.frustumCulled = false;
    list.forEach((R, i) => { dm.position.set(R.x, 0, R.z); dm.rotation.set(0, R.rot, 0); dm.scale.setScalar(R.alive ? R.s : 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); R.im2 = im; R.ii2 = i; }); ch.hiG.add(im); }
  const freeAt = (x, z) => !((rX && Math.abs(z - oz) < 3.4) || (rZ && Math.abs(x - ox) < 3.4) || (ch.water && Math.hypot(x - ch.water.x, z - ch.water.z) < ch.water.r + 1.3) || ch.houses.some(h => Math.abs(x - h.x) < h.hw + .3 && Math.abs(z - h.z) < h.hd + .3));
  const ng = town ? 60 : 200, gm = new T.InstancedMesh(GEO.grass, GRASSM, ng); gm.frustumCulled = false; gm.receiveShadow = false;
  const gh = HI_OK ? GEO_HI.grass.map(g2 => new T.InstancedMesh(g2, g2.userData.mats, Math.ceil(ng / GEO_HI.grass.length))) : [];
  for (let i = 0; i < ng; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS; const bad = !freeAt(x, z); dm.position.set(x, 0, z); dm.rotation.set(0, r() * 6, 0); dm.scale.setScalar(bad ? 0 : .7 + r() * .8); dm.updateMatrix(); gm.setMatrixAt(i, dm.matrix); if (gh.length) gh[i % gh.length].setMatrixAt((i / gh.length) | 0, dm.matrix); }
  ch.loG.add(gm); for (const m of gh) { m.frustumCulled = false; m.count = Math.min(m.count, Math.ceil(ng / gh.length)); ch.hiG.add(m); }
  if (HI_OK) { // dettagli: fiori nei campi, felci e funghi nei boschi, sassi ovunque
    const R5 = rng(hi(cx, cz, G.seed + 313)), sets = biome === 'forest' ? [['bosco', 46], ['sassi', 8]] : biome === 'field' ? [['fiori', 40], ['sassi', 8]] : biome === 'lake' ? [['bosco', 18], ['fiori', 14], ['sassi', 10]] : [['fiori', 8], ['sassi', 10]];
    for (const [set, n] of sets) { const per = GEO_HI[set].map(() => []); for (let i = 0; i < n; i++) { const x = ox + (R5() - .5) * CS, z = oz + (R5() - .5) * CS; if (!freeAt(x, z) || occ.some(o => Math.abs(o.x - x) < (o.hx || 1) * .8 && Math.abs(o.z - z) < (o.hz || o.hx || 1) * .8)) continue; dm.position.set(x, 0, z); dm.rotation.set(0, R5() * 6.28, 0); dm.scale.setScalar(.8 + R5() * .5); dm.updateMatrix(); per[(R5() * per.length) | 0].push(dm.matrix.clone()); }
      per.forEach((ms, v) => { if (!ms.length) return; const g2 = GEO_HI[set][v], im = new T.InstancedMesh(g2, g2.userData.mats, ms.length); ms.forEach((m4, i) => im.setMatrixAt(i, m4)); im.frustumCulled = false; im.receiveShadow = true; ch.hiG.add(im); }); }
  }
  if (SMOOTH) hfGround(ch, ox, oz, rX, rZ, rng(hi(cx, cz, G.seed + 919)), town);
  ch.npcs = 1; genEncounter(ch, cx, cz, ok, occ);
  if (TOON && !town && biome !== 'lake' && !spawn0 && Math.abs(cx) + Math.abs(cz) > 2) militaryCamp(ch, cx, cz, ok, occ);
  chunks.set(cx + ',' + cz, ch);
  return ch;
}
function setInst(R, show, berry) { const im = berry ? R.bim : R.im, ii = berry ? R.bii : R.ii; if (!im) return; const d = new T.Object3D(); d.position.set(R.x, 0, R.z); d.rotation.set(0, R.rot, 0); d.scale.setScalar(show ? R.s : 0); d.updateMatrix(); im.setMatrixAt(ii, d.matrix); im.instanceMatrix.needsUpdate = true;  if (!berry && R.im2) { R.im2.setMatrixAt(R.ii2, d.matrix); R.im2.instanceMatrix.needsUpdate = true; } }
function dropChunk(k, ch) { for (const n of npcs.slice()) if (n.chunk === k && !n.follow) removeNpc(n); for (const f of ch.flames || []) { const i = flames.indexOf(f); if (i >= 0) flames.splice(i, 1); } scene.remove(ch.group); ch.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); for (const g of ch.disp) g.dispose(); chunks.delete(k); }
function updateChunks() {
  if (S.cave) { if (!chunks.has(S.cave.cx + ',' + S.cave.cz)) { const c2 = buildCave(G.cave.id, G.cave.lvl || 1); S.cave = c2; } return; }
  const pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS);
  for (let dx = -VR; dx <= VR; dx++) for (let dz = -VR; dz <= VR; dz++) if (!chunks.has((pcx + dx) + ',' + (pcz + dz))) {
    const ch = genChunk(pcx + dx, pcz + dz);
    for (const h of ch.houses) h.zPend = RND() < (h.sealed ? .45 : .25); // gli zombie nelle case compaiono solo quando ti avvicini
  }
  exploreAround(pcx, pcz);
  for (const ch of chunks.values()) { ch.group.visible = Math.abs(ch.cx - pcx) <= VR && Math.abs(ch.cz - pcz) <= VR; const near = HI_OK && SET.q !== 'bassa' && Math.abs(ch.cx - pcx) <= 1 && Math.abs(ch.cz - pcz) <= 1 && ch.hiG && ch.hiG.children.length > 0; if (ch.hiG) { ch.hiG.visible = near; ch.loG.visible = !near; } }
  for (const [k, ch] of chunks) if (Math.abs(ch.cx - pcx) > VR + 1 || Math.abs(ch.cz - pcz) > VR + 1) dropChunk(k, ch);
  const far = (VR + 1.6) * CS; for (const z of zs.slice()) if (z.state !== 'chase' && !(z.T && z.T.boss) && Math.hypot(z.x - G.p.x, z.z - G.p.z) > far) { z.icon.remove(); zs.splice(zs.indexOf(z), 1); scene.remove(z.m.g); }
}
const chunkAt = (x, z) => chunks.get(Math.round(x / CS) + ',' + Math.round(z / CS));
function onRoad(x, z) { const ch = chunkAt(x, z); return !!ch && ((roadX(ch.cx, ch.cz) && Math.abs(z - ch.oz) < 3.2) || (roadZ(ch.cx, ch.cz) && Math.abs(x - ch.ox) < 3.2)); }
function panOf(o) { const dx = o.x - G.p.x, dz = o.z - G.p.z; return Math.max(-1, Math.min(1, (dx * Math.cos(S.yaw) - dz * Math.sin(S.yaw)) / 10)); }
function houseAt(x, z) {
  for (const ch of chunks.values()) { if (Math.abs(ch.ox - x) > CS || Math.abs(ch.oz - z) > CS) continue; for (const h of ch.houses) if (Math.abs(x - h.x) < h.hw && Math.abs(z - h.z) < h.hd) return h; }
  return null;
}

/* ================= COLLISIONI ================= */
function pushOut(e, rad, c) {
  if (c.t === 'c') { const dx = e.x - c.x, dz = e.z - c.z, d = Math.hypot(dx, dz), m = rad + c.r; if (d < m) { const k = d > 1e-4 ? 1 / d : 0; e.x = c.x + (k ? dx * k : 1) * m; e.z = c.z + (k ? dz * k : 0) * m; return true; } return false; }
  const dx = e.x - c.x, dz = e.z - c.z, px = c.hw + rad - Math.abs(dx), pz = c.hd + rad - Math.abs(dz);
  if (px > 0 && pz > 0) { if (px < pz) e.x += (dx < 0 ? -1 : 1) * px; else e.z += (dz < 0 ? -1 : 1) * pz; return true; }
  return false;
}
function collide(e, rad, zomb) {
  let hitB = null;
  for (const ch of chunks.values()) {
    if (Math.abs(ch.ox - e.x) > CS || Math.abs(ch.oz - e.z) > CS) continue;
    const onPier = ch.walk && ch.walk.length && ch.walk.some(w => e.x > w.x0 && e.x < w.x1 && e.z > w.z0 && e.z < w.z1);
    for (const c of ch.col) { if (c.res && !c.res.alive) continue; if (onPier && c.water) continue; const ext = c.t === 'c' ? c.r : Math.max(c.hw, c.hd); if (Math.abs(c.x - e.x) > ext + 1 || Math.abs(c.z - e.z) > ext + 1) continue; pushOut(e, rad, c); }
  }
  for (const b of builds) { if (!b.col || ((b.k === 'porta' || b.k === 'portaf') && !zomb)) continue; if (Math.abs(b.x - e.x) > 3 || Math.abs(b.z - e.z) > 3) continue; if (pushOut(e, rad, b.col)) hitB = b; }
  for (const c of carCols()) if (Math.abs(c.x - e.x) < 3 && Math.abs(c.z - e.z) < 3) pushOut(e, rad, c);
  return hitB;
}
const blockedAt = (x, z, rad) => { const e = { x, z }; collide(e, rad, true); return Math.hypot(e.x - x, e.z - z) > .01; };

/* ================= COSTRUZIONI ================= */
const builds = [], flames = [];
const FIRE_TEX = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(.35, 'rgba(255,150,40,.85)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const SMOKE_TEX = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
/* animazioni a fotogrammi (Brackeys VFX Bundle, CC0): fiamme, fumo, sangue, colpi, esplosioni. Se il file non c'è si torna ai vecchi sprite */
const FLIPS = {}, FLIPA = [];
[['flame', 16, 4, 64], ['smoke', 8, 8, 64], ['blood', 6, 5, 30], ['hit', 6, 4, 24], ['boom', 6, 5, 30]].forEach(([n, c, r, k]) => { const F = FLIPS[n] = { c, r, n: k, ok: false }; F.tex = new T.TextureLoader().load('assets/fx/' + n + '.png?v=f1', () => { F.ok = true; }, undefined, () => { F.bad = true; }); F.tex.encoding = T.sRGBEncoding; });
function flipMat(n, o = {}) { const F = FLIPS[n]; const m = new T.SpriteMaterial({ map: F.tex, color: o.color || '#ffffff', transparent: true, depthWrite: false, blending: o.add ? T.AdditiveBlending : T.NormalBlending, opacity: o.opacity ?? 0, fog: o.fog ?? true });
  m.userData.F = F; m.userData.fr = { value: new T.Vector4(0, 1 - 1 / F.r, 1 / F.c, 1 / F.r) };
  m.onBeforeCompile = sh => { sh.uniforms.fr = m.userData.fr; sh.vertexShader = 'uniform vec4 fr;\n' + sh.vertexShader.replace('#include <uv_vertex>', 'vUv = uv * fr.zw + fr.xy;'); }; m.customProgramCacheKey = () => 'flipbook'; return m; }
function setFrame(m, k) { const F = m.userData.F; k = ((Math.floor(k) % F.n) + F.n) % F.n; const c = k % F.c, r = (k / F.c) | 0; m.userData.fr.value.set(c / F.c, 1 - (r + 1) / F.r, 1 / F.c, 1 / F.r); }
const flipOk = n => FLIPS[n] && FLIPS[n].ok;
/* materiale del fumo: sbuffo disegnato (fotogramma a caso, ruotato) se c'è, altrimenti il vecchio cerchio sfumato */
function smokeMat(col, o = {}) { if (!flipOk('smoke')) return new T.SpriteMaterial(Object.assign({ map: SMOKE_TEX, color: col, transparent: true, depthWrite: false, opacity: 0 }, o)); const m = flipMat('smoke', Object.assign({ color: col }, o)); setFrame(m, Math.random() * 64); m.rotation = Math.random() * 6.28; return m; }
/* fiamma animata: sprite ancorato in basso */
function flameSprite(w, h, ph) { const m = flipMat('flame', { add: true, opacity: .8, color: '#ffae6a' }), sp = new T.Sprite(m); sp.center.set(.5, .04); sp.scale.set(w, h, 1); sp.userData = { flame: 1, ph: ph || Math.random() * 64, fps: 26 + Math.random() * 8, w, h }; FLIPA.push(sp); return sp; }
function flipTick(t) { for (let i = FLIPA.length - 1; i >= 0; i--) { const sp = FLIPA[i]; if (!sp.parent) { FLIPA.splice(i, 1); continue; } const u = sp.userData; setFrame(sp.material, t * u.fps + u.ph); } }
/* schizzi a fotogrammi che si giocano una volta sola */
const SPLAT = (() => { const pool = []; let pi = 0;
  function play(n, x, y, z, size, col) { if (!flipOk(n)) return; let sp = pool[pi]; if (!sp) { sp = new T.Sprite(flipMat(n, { add: n === 'hit' || n === 'flame' })); sp.userData = {}; scene.add(sp); pool[pi] = sp; } pi = (pi + 1) % 24;
    if (sp.material.userData.F !== FLIPS[n]) { sp.material.dispose(); sp.material = flipMat(n, { add: n === 'hit' || n === 'flame' }); }
    sp.material.color.set(col || '#ffffff'); sp.material.opacity = 1; sp.material.rotation = Math.random() * 6.28; sp.position.set(x, y, z); sp.scale.setScalar(size || 1); sp.visible = true; sp.userData.t = 0; sp.userData.n = n; setFrame(sp.material, 0); }
  function tick(dt) { for (const sp of pool) { if (!sp || !sp.visible) continue; const u = sp.userData, F = FLIPS[u.n]; u.t += dt * (u.n === 'boom' ? 26 : u.n === 'smoke' ? 34 : 40); if (u.n === 'smoke') { sp.material.opacity = Math.max(0, 1 - u.t / F.n) * .8; sp.position.y += dt * .6; sp.scale.multiplyScalar(1 + dt * .4); } if (u.t >= F.n) { sp.visible = false; continue; } setFrame(sp.material, u.t); } }
  return { play, tick }; })();
function pieceCol(k, x, z, rot) {
  if (k === 'muro' || k === 'porta' || k === 'murop' || k === 'finestra' || k === 'portaf') return rot % 2 ? { t: 'b', x, z, hw: .22, hd: 1 } : { t: 'b', x, z, hw: 1, hd: .22 };
  if (k === 'recinto') return rot % 2 ? { t: 'b', x, z, hw: .12, hd: 1, low: 1 } : { t: 'b', x, z, hw: 1, hd: .12, low: 1 };
  if (k === 'fornace') return rot % 2 ? { t: 'b', x, z, hw: .55, hd: .65 } : { t: 'b', x, z, hw: .65, hd: .55 };
  if (k === 'falo') return { t: 'c', x, z, r: .7 };
  if (k === 'torcia') return { t: 'c', x, z, r: .14 };
  if (k === 'banco' || k === 'tavolo') return rot % 2 ? { t: 'b', x, z, hw: .5, hd: .8 } : { t: 'b', x, z, hw: .8, hd: .5 };
  if (k === 'cassa') return rot % 2 ? { t: 'b', x, z, hw: .4, hd: .6 } : { t: 'b', x, z, hw: .6, hd: .4 };
  if (k === 'letto') return rot % 2 ? { t: 'b', x, z, hw: 1.05, hd: .55 } : { t: 'b', x, z, hw: .55, hd: 1.05 };
  if (k === 'orto') return rot % 2 ? { t: 'b', x, z, hw: .55, hd: .9 } : { t: 'b', x, z, hw: .9, hd: .55 };
  return null;
}
const syncBuilds = () => { G.builds = builds.map(b => { const o = { id: b.id, k: b.k, x: b.x, z: b.z, rot: b.rot, hp: b.hp, gt: b.gt }; if (b.k === 'fornace') { o.fq = b.fq || 0; o.fo = b.fo || 0; o.ft = b.ft || 0; } return o; }); };
function addBuild(b) {
  let m; const bp = BUILD_PROP[b.k], pi = bp && PROPS[bp[0]] && propInst(bp[0], bp[1]);
  if (pi) { m = new T.Group(); m.add(pi); if (b.k === 'falo') m.add(new T.Mesh(BUILD_GEO.faloLogs, BARKM)); pi.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); }
  else m = new T.Mesh(BUILD_GEO[b.k] || GEO[b.k] || BUILD_GEO.letto, BUILD_MAT[b.k] || VM);
  m.position.set(b.x, 0, b.z); m.rotation.y = b.rot * PI / 2; m.castShadow = m.receiveShadow = true; scene.add(m);
  const o = Object.assign({}, b, { mesh: m, col: pieceCol(b.k, b.x, b.z, b.rot) });
  if (b.k === 'falo' && flipOk('flame')) { o.fl = []; [[0, 0, .95, 1.6], [.16, .1, .7, 1.2], [-.15, -.08, .65, 1.1]].forEach(([dx, dz, w, h], i) => { const sp = flameSprite(w, h, i * 21); sp.userData.ox = dx; sp.userData.oz = dz; sp.position.set(b.x + dx, .25, b.z + dz); scene.add(sp); o.fl.push(sp); }); for (let i = 0; i < 5; i++) { const sp = new T.Sprite(smokeMat('#6a645c')); sp.userData = { ph: i / 5 + Math.random() * .2, smoke: 1, ox: (Math.random() - .5) * .35, oz: (Math.random() - .5) * .35 }; scene.add(sp); o.fl.push(sp); } flames.push(o); }
  else if (b.k === 'falo') { o.fl = []; for (let i = 0; i < 18; i++) { const smoke = i >= 13, sp = new T.Sprite(new T.SpriteMaterial({ map: smoke ? SMOKE_TEX : FIRE_TEX, color: smoke ? '#6a645c' : '#ffffff', transparent: true, depthWrite: false, blending: smoke ? T.NormalBlending : T.AdditiveBlending, opacity: 0 })); sp.userData = { ph: i / 13 + Math.random() * .3, smoke, ox: (Math.random() - .5) * .35, oz: (Math.random() - .5) * .35 }; sp.position.set(b.x, .4, b.z); scene.add(sp); o.fl.push(sp); } flames.push(o); }
  if (b.k === 'torcia' && flipOk('flame')) { o.small = 1; o.fl = []; for (let i = 0; i < 2; i++) { const sp = flameSprite(.32 - i * .06, .62 - i * .1, i * 30); sp.userData.ox = sp.userData.oz = 0; sp.position.set(b.x, 1.36, b.z); scene.add(sp); o.fl.push(sp); } flames.push(o); }
  else if (b.k === 'torcia') { o.small = 1; o.fl = []; for (let i = 0; i < 6; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: FIRE_TEX, color: '#ffffff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); sp.userData = { ph: i / 6 + Math.random() * .2, ox: (Math.random() - .5) * .08, oz: (Math.random() - .5) * .08 }; scene.add(sp); o.fl.push(sp); } flames.push(o); }
  decorBuild(o);
  if (b.k === 'fornace') { const gl = new T.Mesh(new T.BoxGeometry(.42, .24, .04), new T.MeshBasicMaterial({ color: '#ff8a1e' })); gl.position.set(0, .41, .53); m.add(gl); o.glow = gl; gl.visible = (b.fq || 0) > 0; o.fq = b.fq || 0; o.fo = b.fo || 0; o.ft = b.ft || 0; }
  builds.push(o); return o;
}
// fornace: fonde 2 rottami (+1 legno) in un lingotto, un pezzo alla volta, anche se ti allontani
const FURN_T = 12;
function furnTick(dt) { for (const b of builds) { if (b.k !== 'fornace') continue; if (b.fq > 0) { b.ft = (b.ft || 0) + dt; b.smk = (b.smk || 0) - dt; if (b.smk <= 0) { b.smk = .5; const r = b.rot * PI / 2, cx = b.x + Math.cos(r) * .3 + Math.sin(r) * -.2, cz = b.z - Math.sin(r) * .3 + Math.cos(r) * -.2; FX.burst(cx, 2.3, cz, '#8a847a', 1, .6, 1.6); }
    if (b.ft >= FURN_T) { b.ft = 0; b.fq--; b.fo = (b.fo || 0) + 1; if (Math.hypot(b.x - G.p.x, b.z - G.p.z) < 12) { SFX.craft && SFX.craft(); floater(b.x, 1.6, b.z, '+1 lingotto', '#d8dce2'); } syncBuilds(); } }
  if (b.glow) b.glow.visible = b.fq > 0; }
  // i tetti sopra di te spariscono, così vedi dentro la tua base
  for (const b of builds) if (b.k === 'tetto' && b.mesh) b.mesh.visible = Math.hypot(b.x - G.p.x, b.z - G.p.z) > 3.6; }
function furnMenu(b) {
  const can = Math.min(Math.floor(count('metallo') / 2), count('legno')), ops = [];
  if (b.fo > 0) ops.push(['📦 Prendi ' + b.fo + (b.fo === 1 ? ' lingotto' : ' lingotti'), () => { const left = addItem('lingotto', b.fo); b.fo = left; syncBuilds(); save(); SFX.pickup && SFX.pickup(); if (left) toast('Zaino pieno', '#ff6a5a'); furnMenu(b); }]);
  if (can >= 1) ops.push(['🔥 Fondi 1 lingotto (2 rottami + 1 legno)', () => { take('metallo', 2); take('legno', 1); b.fq++; syncBuilds(); save(); SFX.build && SFX.build(); furnMenu(b); }]);
  if (can >= 2) ops.push(['🔥 Fondi tutto: ' + can + ' lingotti', () => { take('metallo', can * 2); take('legno', can); b.fq += can; syncBuilds(); save(); SFX.build && SFX.build(); furnMenu(b); }]);
  ops.push(['Chiudi', () => dlgClose()]);
  const st = b.fq > 0 ? `Sta fondendo: ${b.fq} in coda, il prossimo tra ${Math.ceil(FURN_T - (b.ft || 0))} s.` : 'È spenta.';
  sysDlg('🔥 Fornace', 'Lingotti di ferro', `${st}${b.fo ? ' Pronti da prendere: ' + b.fo + '.' : ''}\nOgni lingotto: 2 rottami e 1 legno. Continua a lavorare anche se ti allontani.${can < 1 && !b.fo ? '\nTi servono almeno 2 rottami e 1 legno.' : ''}`, ops);
}
function removeBuild(o) {
  scene.remove(o.mesh); if (o.fl) o.fl.forEach(f => scene.remove(f));
  builds.splice(builds.indexOf(o), 1); const i = flames.indexOf(o); if (i >= 0) flames.splice(i, 1);
  if (G) syncBuilds();
}
const nearBench = () => builds.some(b => b.k === 'banco' && Math.hypot(b.x - G.p.x, b.z - G.p.z) < 12);

/* ================= ZOMBIE ================= */
const zs = [];
const ZC = [['#3a3a44', '#6a6a62'], ['#4a3a2a', '#5b6e7a'], ['#2f3b4a', '#7a5a4a'], ['#45452f', '#4d5a3a'], ['#3a2a2a', '#8a7a6a']];
/* tipi di zombie: ognuno con un comportamento suo */
const ZT = {
  normal: { k: 'q_Zombie_Basic', hp: 1, sp: 1, dmg: 1, bd: 1, xp: 8 },
  runner: { k: 'q_Zombie_Ribcage', hp: .6, sp: 1.5, dmg: .8, bd: .5, xp: 10, n: 'Corridore' },
  brute: { k: 'q_Zombie_Chubby', hp: 3.5, sp: .72, dmg: 1.8, bd: 5, sc: 1.25, xp: 25, n: 'Bruto' },
  screamer: { k: 'q_Zombie_Arm', hp: .9, sp: 1, dmg: .8, bd: 1, scream: 1, xp: 14, n: 'Urlatore' },
  crawler: { k: 'q_Zombie_Basic', hp: .7, sp: .55, dmg: 1, bd: .5, crawl: 1, sight: .45, xp: 10, n: 'Strisciante' },
  boss: { k: 'q_Zombie_Chubby', hp: 14, sp: .85, dmg: 3, bd: 12, sc: 1.9, boss: 1, xp: 120, n: 'Colosso' }
};
function pickZType() { const day = Math.floor(G.t / CYC), r = RND() * (nightW > .5 ? .7 : 1); if (day >= 1 && r < .14) return 'runner'; if (day >= 2 && r < .22) return 'brute'; if (r < .32) return 'screamer'; if (r < .44) return 'crawler'; return 'normal'; }
function spawnZombie(x, z, state, type) {
  const c = ZC[(RND() * ZC.length) | 0], day = Math.floor(G.t / CYC);
  type = type || (TOON ? pickZType() : 'normal'); const TT = ZT[type];
let m;
  if (ASSETS.ok) { const hzk = GRIM && ASSETS.clips.z_run && !TT.boss ? ['hz1', 'hz2'].filter(n => ASSETS.chars[n]) : [], zk = TOON ? (hzk.length && RND() < .7 ? hzk : [TT.k]) : ['zgirl', 'zcop']; m = makeMx(zk[(RND() * zk.length) | 0]); if (TT.sc) m.g.scale.setScalar(TT.sc); if (TT.crawl && m.acts.crawl) { m.acts.walk = m.acts.run = m.acts.idle = m.acts.crawl; } if (TT.boss) tintModel(m, '#ff9a8a'); playA(m, state === 'idle' ? 'idle' : 'walk'); if (m.acts.walk) m.acts.walk.time = RND() * 2; }
  else { m = person({ pants: c[0], shirt: c[1], arms: '#7d9455', skin: RND() < .5 ? '#86a05a' : '#9aa86a', hair: RND() < .5 ? '#2a2a1e' : null, eyes: 1 }); m.head.rotation.z = (RND() - .5) * .5; }
  const hp = Math.round((40 + day * 6) * TT.hp), icon = document.createElement('div'); icon.className = 'zi'; $('fx').appendChild(icon);
  const zo = { x, z, rot: RND() * 6.28, hp, max: hp, state: state || 'wander', tx: x, tz: z, last: -99, atk: 0, wa: RND() * 6.28, ph: RND() * 6, look: 0, m, icon, hit: 0, sp: (.9 + RND() * .25) * TT.sp, T: TT, type, tag: TT.boss ? '☠ ' + TT.n : '' };
  zs.push(zo); return zo;
}
const corpses = [];
const stains = [];
const CAN_GEO = new T.CylinderGeometry(.06, .06, .17, 10), CANM = new T.MeshToonMaterial({ color: '#d8402a', gradientMap: GRAD });
function stain(x, z) { const g = new T.PlaneGeometry(1.1 + Math.random() * .8, .9 + Math.random() * .6); const m = new T.Mesh(g, DECAL.blood); m.rotation.set(-PI / 2, 0, Math.random() * 6); m.position.set(x, .035, z); m.renderOrder = 1; scene.add(m); stains.push(m); if (stains.length > 25) { const o = stains.shift(); scene.remove(o); o.geometry.dispose(); } }
/* ===== ORDE NOTTURNE ===== */
const dayN = () => Math.floor(G.t / CYC), hordeNight = d => d >= 2 && d % 3 === 2;
function baseCenter() { const p = G.p; let n = 0, x = 0, z = 0; for (const b of builds) if (Math.hypot(b.x - p.x, b.z - p.z) < 45) { x += b.x; z += b.z; n++; } return n >= 3 ? { x: x / n, z: z / n, base: 1 } : { x: p.x, z: p.z }; }
function hordeTick(dt, night) {
  const d = dayN(), ph = (G.t % CYC) / CYC; G.hd = G.hd || {};
  if (hordeNight(d) && !G.hd['w' + d] && ph > .5 && nightW < .5) { G.hd['w' + d] = 1; toast('Stanotte arriva un\'orda! Prepara la base', '#ff6a5a'); SFX.scream(20, 0); }
  if (hordeNight(d) && night && !G.hd['s' + d]) { G.hd['s' + d] = 1; const total = Math.min(34, 8 + d * 2); S.horde = { d, left: total, waves: 3, wt: 0, total, alive: [] }; toast('L\'ORDA È QUI!', '#ff6a5a'); }
  const H = S.horde; if (!H) return;
  H.wt -= dt;
  if (H.waves > 0 && H.wt <= 0) {
    H.waves--; H.wt = 25; const bc = baseCenter(), a = RND() * 6.28, n = Math.ceil(H.total / 3);
    for (let i = 0; i < n; i++) { const aa = a + (RND() - .5) * .9, r = 26 + RND() * 8, x = bc.x + Math.sin(aa) * r, z = bc.z + Math.cos(aa) * r; if (blockedAt(x, z, .5)) continue;
      const ty = H.waves === 0 && i === 0 && d >= 5 ? 'boss' : RND() < .2 ? 'runner' : RND() < .18 ? 'brute' : 'normal'; const zo = spawnZombie(x, z, 'chase', ty); zo.horde = 1; zo.tx = bc.x; zo.tz = bc.z; zo.last = G.t + 60; H.alive.push(zo); }
  }
  H.alive = H.alive.filter(z => zs.includes(z));
  for (const z of H.alive) if (z.state !== 'chase') { const bc = baseCenter(); z.state = 'chase'; z.tx = bc.x; z.tz = bc.z; z.last = G.t; }
  $('horde').hidden = false; $('horde').textContent = '🧟 Orda: ' + H.alive.length + (H.waves ? ' (+' + H.waves + ' ondate)' : '');
  if (!night || (H.waves === 0 && !H.alive.length)) {
    $('horde').hidden = true; S.horde = null; for (const z of H.alive) z.horde = 0;
    if (!H.alive.length || !night) { toast('Hai respinto l\'orda!', '#9fe36a'); gainXP(80, G.p.x, G.p.z); spawnEvent('reward'); }
  }
}
/* ===== EVENTI NEL MONDO: lanci aerei ed elicotteri caduti ===== */
const evObjs = {};
function spawnEvent(kind) {
  const p = G.p, a = RND() * 6.28, r = kind === 'reward' ? 4 : kind === 'survivor' || kind === 'pack' ? 30 + RND() * 15 : 70 + RND() * 50, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
  const dir = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest'][Math.round(((Math.atan2(x - p.x, -(z - p.z)) + 6.283) % 6.283) / .785) % 8], w = watchOn();
  if (kind === 'survivor') { if (blockedAt(x, z, .6)) return null; const n = spawnNpc({ type: 'civ', x, z, name: NAMES[(RND() * NAMES.length) | 0], id: 'res' + G.t.toFixed(0), rescued: 1, chunk: 'ev' }); if (n) n.free = 1; for (let i = 0; i < 4; i++) { const zo = spawnZombie(x + (RND() - .5) * 6, z + (RND() - .5) * 6, 'wander'); zo.guard = 1; } if (w) { navigator.vibrate && navigator.vibrate(200); toast('⌚ Qualcuno grida aiuto a ' + dir + '!', '#6ad0ff'); } else toast('Senti qualcuno gridare aiuto in lontananza…', '#ffd36a'); return null; }
  if (kind === 'pack') { const n = 4 + Math.min(4, dayN()); for (let i = 0; i < n; i++) { const zo = spawnZombie(x + (RND() - .5) * 4, z + (RND() - .5) * 4, 'inv'); zo.tx = p.x * 2 - x; zo.tz = p.z * 2 - z; zo.guard = 1; } if (w) { navigator.vibrate && navigator.vibrate([100, 60, 100]); toast('⌚ Branco di zombie in movimento a ' + dir, '#ff6a5a'); } return null; }
  const ev = { id: 'ev' + (G.evn = (G.evn || 0) + 1), kind: kind === 'reward' ? 'drop' : kind || (RND() < .6 ? 'drop' : 'crash'), x, z, t0: G.t, reward: kind === 'reward' };
  (G.ev = G.ev || []).push(ev); buildEvent(ev);
  if (!ev.reward) { if (w) { navigator.vibrate && navigator.vibrate(200); toast('⌚ ' + (ev.kind === 'drop' ? 'Lancio di rifornimenti' : 'Elicottero precipitato') + ' a ' + dir + '!', '#6ad0ff'); } else if (ev.kind === 'crash') toast('Un boato lontano… cerca il fumo all\'orizzonte', '#ffd36a'); SFX.alarm(); }
  return ev;
}
function buildEvent(ev) {
  const g = new T.Group(); g.position.set(ev.x, 0, ev.z);
  const box = propInst(ev.kind === 'drop' || ev.kind === 'start' ? 'q_Chest_Special' : 'q_Vehicle_Truck_Armored', ev.kind === 'drop' ? 1.3 : ev.kind === 'start' ? 1.55 : 2.4, ev.kind === 'crash' ? 5.5 : 0);
  if (box) { if (ev.kind === 'crash') { box.rotation.z = .35; box.position.y = .4; } box.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(box); }
  let arrow = null;
  if (ev.kind === 'start') {
    const am = new T.MeshBasicMaterial({ color: '#ffc400', toneMapped: false }), ag = new T.Group();
    const tip = new T.Mesh(new T.ConeGeometry(.55, .9, 4), am); tip.rotation.x = PI; tip.position.y = .45; ag.add(tip);
    const sh = new T.Mesh(new T.BoxGeometry(.32, .9, .32), am); sh.position.y = 1.3; ag.add(sh);
    const ol = new T.Mesh(new T.ConeGeometry(.68, 1.05, 4), new T.MeshBasicMaterial({ color: '#3a2a00', side: T.BackSide })); ol.rotation.x = PI; ol.position.y = .45; ag.add(ol);
    ag.position.y = 2.6; g.add(ag);
    const ring = new T.Mesh(new T.RingGeometry(1.25, 1.55, 32), new T.MeshBasicMaterial({ color: '#ffc400', transparent: true, opacity: .7, depthWrite: false, toneMapped: false })); ring.rotation.x = -PI / 2; ring.position.y = .05; g.add(ring);
    arrow = { ag, ring };
  }
  if (ev.kind === 'drop') { const ch2 = new T.Mesh(new T.SphereGeometry(1.6, 12, 6, 0, 6.28, 0, 1.3), new T.MeshToonMaterial({ color: L('#e8e0cc'), gradientMap: GRAD, side: T.DoubleSide })); ch2.position.set(1.8, .35, .6); ch2.rotation.set(1.4, 0, .3); ch2.scale.y = .35; g.add(ch2); }
  const smoke = []; for (let i = 0; i < (ev.kind === 'start' ? 0 : 14); i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: SMOKE_TEX, color: ev.kind === 'drop' ? '#ff5a4a' : '#3a3a3a', transparent: true, depthWrite: false, fog: false, opacity: 0 })); sp.userData.ph = i / 14; g.add(sp); smoke.push(sp); }
  scene.add(g); evObjs[ev.id] = { g, smoke, arrow, ev, cont: { id: ev.id, k: ev.kind === 'start' ? 'crate' : 'airdrop', x: ev.x, z: ev.z, ix: ev.x + 1.4, iz: ev.z + 1.4 } };
}
function removeEvent(ev) { const o = evObjs[ev.id]; if (o) { scene.remove(o.g); delete evObjs[ev.id]; } G.ev.splice(G.ev.indexOf(ev), 1); }
function eventTick(dt) {
  const p = G.p, d = dayN(), ph = (G.t % CYC) / CYC; G.ev = G.ev || [];
  if (G.evT == null) G.evT = 120 + RND() * 200;
  G.evT -= dt; if (G.evT <= 0) { G.evT = 150 + RND() * 260; if (G.t > CYC * .4 && RND() < .55) spawnEvent(['drop', 'crash', 'survivor', 'pack', 'drop'][(RND() * 5) | 0]); }
  const tt = performance.now() / 1000;
  for (const ev of G.ev.slice()) {
    const o = evObjs[ev.id]; if (!o) { buildEvent(ev); continue; }
    if (ev.kind !== 'start' && G.t - ev.t0 > CYC * 1.5 && Math.hypot(ev.x - p.x, ev.z - p.z) > 30) { removeEvent(ev); continue; }
    const looted = G.cont[ev.id] && !G.cont[ev.id].some(x => x);
    o.smoke.forEach(sp => { const l = ((tt * .18 + sp.userData.ph) % 1); sp.position.set(Math.sin(tt + l * 5) * .6 * l, 1 + l * 16, Math.cos(tt * .7) * .4 * l); sp.scale.setScalar(1.5 + l * 6); sp.material.opacity = looted ? 0 : (1 - l) * .6; });
    const dist = Math.hypot(ev.x - p.x, ev.z - p.z);
    if (!ev.guard && !ev.reward && dist < 40) { ev.guard = 1; const n = 4 + Math.min(6, d); for (let i = 0; i < n; i++) { const a = RND() * 6.28, r = 3 + RND() * 5; const zo = spawnZombie(ev.x + Math.sin(a) * r, ev.z + Math.cos(a) * r, 'idle', i === 0 && ev.kind === 'crash' && d >= 3 ? 'boss' : i < 2 ? 'brute' : undefined); zo.guard = 1; } }
  }
}
/* ===== SMARTWATCH, BUSSOLA E PUNTI SEGNATI ===== */
function watch() { if (!G) return null; const w = G.eq.polso; return w && w.id === 'smartwatch' ? w : null; }
const watchOn = () => { const w = watch(); return !!(w && (w.b == null || w.b > 0)); };
/* lo smartwatch non si toglie mai: si mette al polso da solo (nel prologo arriva col regalo di Tommaso) */
function ensureWatch() { if (G.eq.polso && G.eq.polso.id === 'smartwatch') return; if (G.intro && G.intro.normal && !G.intro.given) return; const i = G.inv.findIndex(x => x && x.id === 'smartwatch'); let w; if (i >= 0) { w = G.inv[i]; G.inv[i] = null; } else w = { id: 'smartwatch', n: 1, b: 100 }; if (G.eq.polso) { const j = G.inv.indexOf(null); if (j >= 0) G.inv[j] = G.eq.polso; } G.eq.polso = w; }
function watchTick(dt) {
  ensureWatch(); const w = watch(); if (w) { if (w.b == null) w.b = 100; if (w.b > 0) { w.b = Math.max(0, w.b - dt * 100 / (CYC * 2.5)); if (w.b <= 0) toast('⌚ Smartwatch scarico: servono pile', '#ff6a5a'); else if (w.b < 15 && !S.lowBat) { S.lowBat = 1; toast('⌚ Batteria bassa', '#ffd36a'); } } if (w.b > 20) S.lowBat = 0; }
  const on = watchOn(); if (on !== S.wOn) { S.wOn = on; $('map').hidden = !w; $('mapw').hidden = !on; $('compass').hidden = true; }
  const dead = !!(w && w.b != null && w.b <= 0); if (dead !== S.wDead) { S.wDead = dead; $('wbat').hidden = !dead; if (dead && S.wAnn !== G.t) toast('⌚ Lo smartwatch è scarico: usa delle pile (le trovi nei distributori, nelle ferramenta e sugli zombie)', '#ffd36a'); S.wAnn = G.t; }
}
function markMenu() {
  if (!watchOn()) return; G.marks = G.marks || [];
  const opts = [];
  if (G.marks.length < 3) opts.push(['📍 Segna questo punto (' + (G.marks.length + 1) + '/3)', () => { G.marks.push({ x: G.p.x, z: G.p.z, n: G.marks.length + 1 }); renum(); dlgClose(); toast('📍 Punto ' + G.marks.length + ' segnato', '#6ad0ff'); save(); }]);
  G.marks.forEach((m, i) => opts.push(['🗑️ Cancella punto ' + (i + 1) + ' (' + Math.round(Math.hypot(m.x - G.p.x, m.z - G.p.z)) + ' m)', () => { G.marks.splice(i, 1); renum(); dlgClose(); save(); }, 'red']));
  opts.push(['Chiudi', dlgClose]);
  sysDlg('Smartwatch', 'Batteria ' + Math.round(watch().b) + '%', 'Puoi segnare fino a 3 punti: li vedi sulla minimappa con la distanza.', opts);
  function renum() { G.marks.forEach((m, i) => m.n = i + 1); }
}
function killZombie(z, drop, byNpc) {
  SFX.zdie(Math.hypot(z.x - G.p.x, z.z - G.p.z), panOf(z));
  z.icon.remove(); zs.splice(zs.indexOf(z), 1);
  if (drop || byNpc) {
    storyKill(z); killBurst(z.x, z.z);
    if (!byNpc) { G.kills++; gainXP(z.T ? z.T.xp : 8, z.x, z.z); if (z.T && z.T.boss) { toast('Hai abbattuto il Colosso!', '#ffd36a'); SFX.levelup(); } } stain(z.x, z.z);
    const id = 'corpo' + (G.cid = (G.cid || 0) + 1);
    G.cont[id] = roll(z.T && (z.T.boss || z.type === 'brute') ? 'airdrop' : 'zombie');
    if (z.m.kind === 'mx') playA(z.m, 'death', .15, true); else { z.m.body.rotation.x = -PI / 2; z.m.body.position.y = .25; }
    corpses.push({ z, t: 120, c: { id, k: 'zombie', x: z.x, z: z.z, ix: z.x, iz: z.z, corpse: 1 } });
  } else scene.remove(z.m.g);
}
const rings = [];
function noise(x, z, r, show) {
  r *= wxNoise();
  for (const zb of zs) if (zb.state !== 'chase' && Math.hypot(zb.x - x, zb.z - z) < r) { zb.state = 'inv'; zb.tx = x + (RND() - .5) * 2; zb.tz = z + (RND() - .5) * 2; zb.look = 0; }
  if (show) { const m = new T.Mesh(new T.RingGeometry(.9, 1, 40), new T.MeshBasicMaterial({ color: '#ffe7a8', transparent: true, opacity: .6, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, .1, z); scene.add(m); rings.push({ m, r, t: 0 }); }
}
function navPoint(z, tx, tz) {
  const hz = houseAt(z.x, z.z), ht = houseAt(tx, tz);
  if (hz === ht) return [tx, tz];
  if (ht && !hz) { const d = nearestDoor(ht, z.x, z.z); return Math.hypot(z.x - d.ox, z.z - d.oz) > .9 ? [d.ox, d.oz] : [d.ix, d.iz]; }
  if (hz) { const d = nearestDoor(hz, z.x, z.z); return Math.hypot(z.x - d.ix, z.z - d.iz) > .9 && Math.hypot(z.x - d.ox, z.z - d.oz) > 1.5 ? [d.ix, d.iz] : [d.ox, d.oz]; }
  return [tx, tz];
}
const nearestDoor = (h, x, z) => h.doors.reduce((b, d) => !b || Math.hypot(d.ix - x, d.iz - z) < Math.hypot(b.ix - x, b.iz - z) ? d : b, null);

/* ================= UI ================= */
function toast(t, c) { const e = $('toast'); e.textContent = t; e.style.color = c || '#efe6d2'; e.style.opacity = 1; clearTimeout(toast.h); toast.h = setTimeout(() => e.style.opacity = 0, 2200); }
const fls = [], PV = new T.Vector3();
function floater(x, y, z, txt, c) { if (fls.length > 24) { const o = fls.shift(); o.e.remove(); } const e = document.createElement('div'); e.className = 'fl'; e.textContent = txt; e.style.color = c; $('fx').appendChild(e); fls.push({ e, x, y, z, t: 1.4 }); }
function onScr(x, z) { PV.set(x, 1, z).project(cam); return PV.z < 1 && Math.abs(PV.x) < 1.15 && Math.abs(PV.y) < 1.15; }
const litAt = (x, z) => flames.some(f => Math.hypot(f.x - x, f.z - z) < (f.small ? 8 : 10));
function toScreen(x, y, z) { PV.set(x, y, z).project(cam); return [(PV.x + 1) / 2 * innerWidth, (1 - PV.y) / 2 * innerHeight, PV.z < 1]; }
function bars() {
  const p = G.p;
  for (const [id, v] of [['bHp', p.hp], ['bHu', p.hun], ['bTh', p.thi]]) { const e = $(id), val = clamp(Math.round(v), 0, 100); e.querySelector('.tr i').style.width = val + '%'; const em = e.lastChild; if (em.textContent !== String(val)) em.textContent = val; e.classList.toggle('low', val < 25); }
  const ph = G.t % CYC, h = (7 + ph / CYC * 24) % 24, hh = Math.floor(h), mm = Math.floor((h - hh) * 6) * 10;
  $('day').textContent = 'Giorno ' + (Math.floor(G.t / CYC) + 1); $('hour').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  const wk = (G.wx && G.wx.k) || 'sereno', night = nightW > .5; $('wxi').textContent = wk === 'pioggia' ? '🌧️' : wk === 'temporale' ? '⛈️' : wk === 'nebbia' ? '🌫️' : wk === 'nuvoloso' ? '☁️' : night ? '🌙' : '☀️';
  const fx = Math.sin(p.rot), fz = Math.cos(p.rot), DIR = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'], di = DIR[(Math.round(Math.atan2(fx, -fz) / (PI / 4)) + 8) % 8];
  $('coords').textContent = 'X ' + Math.round(p.x) + ' · Z ' + Math.round(p.z) + ' · ' + di;
}
let stealthState = '';
function setStealth(t, cls) { const k = t + cls; if (k === stealthState) return; stealthState = k; const e = $('stealth'); e.textContent = t; e.className = 'chip ' + cls; }
const ico = id => (GRIM && HF_ICO(id)) || (window.ICON && ICON[id]) || '';
function cellHtml(s, attrs, extra) {
  if (!s) return `<button class="cell ${extra || ''}" ${attrs}></button>`;
  const it = IT[s.id], dur = it.dur ? `<i><b style="width:${Math.max(4, s.d / it.dur * 100)}%"></b></i>` : '';
  const bat = s.id === 'smartwatch' ? `<i><b style="width:${Math.max(3, s.b == null ? 100 : s.b)}%;background:#6ad0ff"></b></i>` : '';
  return `<button class="cell ${extra || ''}${it.leg ? ' leg' : ''}" ${attrs} aria-label="${it.n}">${ico(s.id)}${s.n > 1 ? `<em>${s.n}</em>` : ''}${dur}${bat}</button>`;
}
const CRAFT_CATS = [['armi', '⚔️ Armi'], ['attrezzi', '🪓 Attrezzi'], ['vestiti', '🦺 Protezioni'], ['zaini', '🎒 Zaini'], ['cibo', '🍲 Cibo e cure'], ['materiali', '🔩 Materiali']];
const craftCat = r => { const it = IT[r.id]; return it.slot === 'mano' ? (it.tool ? 'attrezzi' : 'armi') : it.slot === 'zaino' ? 'zaini' : it.slot ? 'vestiti' : it.use ? 'cibo' : r.id === 'canna' ? 'attrezzi' : 'materiali'; };
const needHtml = c => `<div class="need">${Object.entries(c).map(([k, v]) => `<span class="${count(k) < v ? 'no' : ''}">${ico(k)}${count(k)}/${v}</span>`).join('')}</div>`;
const FIG = `<svg viewBox="0 0 100 200"><g fill="#3a4230" stroke="#5a6448" stroke-width="2"><circle cx="50" cy="26" r="17"/><path d="M28 50 h44 l8 60 h-10 l-4 -40 v52 h-32 v-52 l-4 40 h-10 z"/><path d="M34 124 h14 l-2 66 h-12 z M52 124 h14 l0 66 h-12 z"/></g></svg>`;
let tab = 'inv', sel = null, panelMode = 'bag', openCont = null;
function renderPanel() {
  const tabsOn = panelMode === 'bag';
  $('tabs').hidden = !tabsOn; $('ptitle').hidden = tabsOn;
  document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab));
  let h = '';
  const invGrid = () => { const c = capacity(); let g = '<div class="grid">'; for (let i = 0, N = Math.max(16, Math.ceil(c / 4) * 4); i < N; i++) g += i < c ? cellHtml(G.inv[i], `data-inv="${i}"`, sel && sel.src === 'inv' && sel.i === i ? 'sel' : '') : '<span class="cell lock"></span>'; return g + '</div>'; };
  if (panelMode === 'skills') {
    $('ptitle').textContent = 'Tavolo del sopravvissuto';
    h += `<div class="lvlbox"><b>${G.lvl}</b><span>${G.lvl === 1 ? 'livello da spendere' : 'livelli da spendere'}</span><i><u style="width:${Math.min(100, G.xp / xpNeed(G.lvl) * 100)}%"></u></i><small>${G.xp}/${xpNeed(G.lvl)} XP al prossimo livello</small></div>`;
    h += '<div class="skl">' + SKILLS.map(([k, n, d, e]) => { const L = sk(k), cost = L + 1, max = L >= SKMAX; return `<div class="skr"><div class="skt"><b>${n}</b><small>${d} · ${e} per livello</small><div class="pips">${Array.from({ length: SKMAX }, (_, i) => `<span class="${i < L ? 'on' : ''}"></span>`).join('')}</div></div><button class="mini" data-sk="${k}" ${max || G.lvl < cost ? 'disabled' : ''}>${max ? 'Max' : 'Costa ' + cost}</button></div>`; }).join('') + '</div>';
    h += '<div class="empty" style="padding:8px 0">Guadagni XP uccidendo, frugando, costruendo, reclutando e sopravvivendo alle notti.</div>';
  } else if (panelMode === 'cont') {
    $('ptitle').textContent = openCont.title || crateName(openCont) || (LOOT[openCont.k] ? LOOT[openCont.k].n : 'Cassa');
    const arr = G.cont[openCont.id], cap = openCont.cap || 6;
    h += `<div class="sec"><span>Contenuto</span>${arr.some(x => x) ? '<button class="mini" data-all="1">Prendi tutto</button>' : ''}</div><div class="grid">`;
    for (let i = 0; i < cap; i++) h += cellHtml(arr[i], `data-cont="${i}"`, sel && sel.src === 'cont' && sel.i === i ? 'sel' : '');
    h += '</div>' + (arr.some(x => x) ? '' : '<div class="empty">Vuoto.</div>');
    h += `<div class="sec"><span>Il tuo inventario</span><span>${G.inv.filter(x => x).length}/${capacity()}</span></div>` + invGrid();
    h += '<div class="empty" style="padding:8px 0">Tocca un oggetto per vederlo, toccalo di nuovo per spostarlo.</div>';
  } else if (tab === 'inv') {
    const slot = k => cellHtml(G.eq[k], `data-eq="${k}"`, 'eq ' + (G.eq[k] ? 'has ' : '') + (sel && sel.src === 'eq' && sel.i === k ? 'sel' : '')).replace('</button>', `<small>${EQS.find(e => e[0] === k)[1]}</small></button>`);
    h += `<div class="invL"><div class="invA">` + `<div class="eqw"><div class="eqcol">${slot('testa')}${slot('corpo')}${slot('gambe')}<div class="cell eq ghost"></div></div><div class="fig">${FIG}</div><div class="eqcol">${slot('mano')}${slot('zaino')}${slot('piedi')}${slot('polso')}</div></div>`;
    const w = weapon();
    h += `<div class="stats"><span>Danno <b>${w ? w.dmg : 8}</b></span><span>Armatura <b>${armor()}</b></span><span>Posti <b>${G.inv.filter(x => x).length}/${capacity()}</b></span><span>Zombie <b>${G.kills}</b></span></div></div><div class="invB">`;
    h += `<div class="sec"><span>Tasche${G.eq.zaino ? ' e zaino' : ''}</span><span>${G.eq.zaino ? '' : 'Trova o crea uno zaino'}</span></div>` + invGrid() + '</div></div>';
  } else if (tab === 'diario') { h += diaryHtml();
  } else if (tab === 'craft') {
    const nb = nearBench();
    G.newR = 0; void nb;
    // tutte le ricette, divise per tipo: prima quelle che puoi fare subito
    const ready = r => hasAll(r.c) && (!r.bench || nearBench());
    for (const [cat, lab] of CRAFT_CATS) { const L2 = RECIPES.filter(r => craftCat(r) === cat).sort((a, b) => ready(b) - ready(a)); if (!L2.length) continue; h += `<div class="sec"><span>${lab}</span><span>${L2.filter(ready).length ? L2.filter(ready).length + ' pronte' : ''}</span></div><div class="cards">` + L2.map(cardR).join('') + '</div>'; }
    G.newIds = {};
  } else {
    const nb = nearBench();
    const pk = Object.keys(PIECES);
    h += '<div class="sec"><span>Ovunque</span></div><div class="cards">' + `<button class="card2 ready" data-build="smonta"><div class="ic">${ico('smonta')}</div><b>Smonta</b><div class="need">Recuperi metà dei materiali</div></button>` + pk.filter(k => !PIECES[k].bench).map(cardP).join('') + '</div>';
    h += `<div class="sec"><span>Vicino al banco</span><span>${nb ? '' : 'Serve un banco entro 12 m'}</span></div><div class="cards">` + pk.filter(k => PIECES[k].bench).map(cardP).join('') + '</div>';
    G.newIds = {};
  }
  $('pbody').innerHTML = h;
  const fig = $('pbody').querySelector('.fig'); if (fig && makePreview()) { fig.innerHTML = ''; fig.appendChild(PREV.canvas); }
  renderDetail();
  function cardR(r) { const it = IT[r.id], nob = r.book && !hasBook(r.book), nof = r.fire && !nearFlame(4), lock = (r.bench && !nearBench()) || nob || nof, ok = hasAll(r.c) && !lock, nw = G.newIds && G.newIds[r.id]; return `<button class="card2${ok ? ' ready' : ''}" data-craft="${r.id}" ${ok ? '' : 'disabled'}>${nw ? '<i class="newb">Nuovo!</i>' : ''}<div class="ic">${ico(r.id)}</div><b>${it.n}${r.n ? ' ×' + r.n : ''}</b>${needHtml(r.c)}${nob ? `<div class="lockb">📕 Serve «${BOOKS[r.book].n}»</div>` : r.bench ? `<div class="lockb${r.bench && !nearBench() ? '' : ' okb'}">🔨 ${!nearBench() ? 'Serve il banco' : 'Banco'}</div>` : r.fire ? `<div class="lockb${nof ? '' : ' okb'}">🔥 ${nof ? 'Serve un fuoco vicino' : 'Fuoco'}</div>` : ''}</button>`; }
  function cardP(k) { const p = PIECES[k], nob = p.book && !hasBook(p.book), lock = (p.bench && !nearBench()) || nob, ok = hasAll(p.c) && !lock; return `<button class="card2${ok ? ' ready' : ''}" data-build="${k}" ${ok ? '' : 'disabled'}>${G.newIds && G.newIds[k] ? '<i class="newb">Nuovo!</i>' : ''}<div class="ic">${ico(k)}</div><b>${p.n}</b>${needHtml(p.c)}${lock ? '<div class="lockb">Serve il banco</div>' : ''}</button>`; }
}
function selItem() { if (!sel) return null; return sel.src === 'inv' ? G.inv[sel.i] : sel.src === 'eq' ? G.eq[sel.i] : sel.src === 'cont' && openCont ? (G.cont[openCont.id] || [])[sel.i] : null; }
function takeFromCont(i) { const arr = G.cont[openCont.id], s = arr[i]; if (!s) return; const left = addItem(s.id, s.n); if (left === s.n) { toast('Inventario pieno', '#ff6a5a'); return; } if (left) s.n = left; else arr[i] = null; sel = null; SFX.pickup(); renderPanel(); save(); }
function putInCont(i) { const s = G.inv[i]; if (!s) return; const left = addTo(G.cont[openCont.id], s.id, s.n, openCont.cap || 6); if (left === s.n) { toast('Contenitore pieno'); return; } if (left) s.n = left; else G.inv[i] = null; sel = null; renderPanel(); save(); }
function renderDetail() {
  const d = $('detail'), s = selItem();
  if (!s || !((panelMode === 'bag' && tab === 'inv') || panelMode === 'cont')) { d.hidden = true; return; }
  const it = IT[s.id]; let btn = '';
  if (panelMode === 'cont') btn = sel.src === 'cont' ? '<button class="go" data-act="take">Prendi</button>' : '<button class="go" data-act="put">Metti dentro</button>';
  else if (sel.src === 'inv') { if (it.use) btn += '<button class="go" data-act="use">Usa</button>'; if (it.slot) btn += '<button class="go" data-act="equip">Equipaggia</button>'; btn += '<button data-act="drop">Butta</button>'; }
  else btn += '<button class="go" data-act="unequip">Togli</button>';
  d.innerHTML = `<div class="dic">${ico(s.id)}</div><b>${it.n}${s.n > 1 ? ' ×' + s.n : ''}</b><small>${it.f ? '<i class="flav">' + it.f + '</i>' : it.d || ''}<span class="stl">${statLine(s.id, s)}</span></small><div class="btns">${btn}</div>`;
  d.hidden = false;
}
function useItem(s, i) {
  if (s.id === 'torcia') { G.torchT = 300; s.n--; if (!s.n) { G.inv[i] = null; sel = null; } SFX.fire ? SFX.fire() : SFX.craft(); toast('🔥 Torcia accesa: dura 5 minuti. La luce si vede da lontano!', '#ffb050'); if (!G.tipTorch) { G.tipTorch = 1; setTimeout(() => tipNote('Piantane una a terra (Zaino → Base): lì intorno di notte non nascono zombie', '#9fd67a'), 3500); } hotbar(); return; }
  if (s.id === 'pile') { const w = watch() || G.inv.find(x => x && x.id === 'smartwatch'); if (!w) { toast('Non hai uno smartwatch da ricaricare'); return; } if ((w.b || 0) >= 99) { toast('Lo smartwatch è già carico'); return; } w.b = Math.min(100, (w.b || 0) + 50); s.n--; if (!s.n) { G.inv[i] = null; sel = null; } toast('⌚ Smartwatch al ' + Math.round(w.b) + '%', '#6ad0ff'); SFX.pickup(); return; }
  const u = IT[s.id].use, p = G.p; if (G.tut && u && (u.hun || u.thi)) G.tut.eat = 1;
  if (s.id === 'acqua' && G.mode === 'storia') SF().drink = 1;
  p.hp = Math.min(100, p.hp + (u.hp > 0 && hasBook('soccorso') && (s.id === 'bende' || s.id === 'medkit') ? u.hp * 2 : (u.hp || 0))); p.hun = Math.min(100, p.hun + (u.hun || 0)); p.thi = Math.min(100, p.thi + (u.thi || 0));
  S.heroAct = { n: 'eat', t: 1.1 }; (s.id === 'acqua' ? SFX.drink : SFX.eat)(); s.n--; if (!s.n) { G.inv[i] = null; sel = null; } toast(s.id === 'acqua' ? 'Bevi' : u.hp > 0 ? 'Ti curi le ferite' : 'Mangi'); bars();
}
function equip(i) {
  const s = G.inv[i], it = IT[s.id], old = G.eq[it.slot];
  if (it.slot === 'zaino' && old) { const extra = G.inv.slice(4).filter(x => x).length, newCap = 4 + it.bag; if (G.inv.filter(x => x).length > newCap) { toast('Svuota prima un po\' lo zaino', '#ff6a5a'); return; } }
  G.inv[i] = old; G.eq[it.slot] = s;
  if (it.slot === 'zaino') { fitInv(); compact(); }
  sel = null; refreshHero();
}
function unequip(k) {
  const s = G.eq[k]; if (s && s.id === 'smartwatch') { toast('Lo smartwatch resta sempre al polso', '#c9c0aa'); return; }
  if (k === 'zaino') { const items = G.inv.filter(x => x).length; if (items >= 8) { toast('Le tasche sono piene: svuota lo zaino', '#ff6a5a'); return; } G.eq.zaino = null; compact(); G.inv.length = 8; const i = G.inv.indexOf(null); G.inv[i] = s; }
  else { const i = G.inv.indexOf(null); if (i < 0 || i >= capacity()) { toast('Non c\'è spazio', '#ff6a5a'); return; } G.inv[i] = s; G.eq[k] = null; }
  sel = null; refreshHero();
}
function compact() { const items = G.inv.filter(x => x); const c = capacity(); G.inv = Array(c).fill(null); items.forEach((x, i) => G.inv[i] = x); }
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.inv != null) {
    const i = +b.dataset.inv;
    if (panelMode === 'cont') { if (!G.inv[i]) return; if (sel && sel.src === 'inv' && sel.i === i) putInCont(i); else { sel = { src: 'inv', i }; renderPanel(); } return; }
    if (sel && sel.src === 'inv' && sel.i !== i) { const t = G.inv[i]; G.inv[i] = G.inv[sel.i]; G.inv[sel.i] = t; sel = null; }
    else sel = G.inv[i] ? { src: 'inv', i } : null;
    renderPanel(); return;
  }
  if (b.dataset.eq) { sel = G.eq[b.dataset.eq] ? { src: 'eq', i: b.dataset.eq } : null; renderPanel(); return; }
  if (b.dataset.cont != null) { const i = +b.dataset.cont; if (!G.cont[openCont.id][i]) return; if (sel && sel.src === 'cont' && sel.i === i) takeFromCont(i); else { sel = { src: 'cont', i }; renderPanel(); } return; }
  if (b.dataset.all) { sel = null; const arr = G.cont[openCont.id]; let full = false; arr.forEach((s, i) => { if (!s) return; const left = addItem(s.id, s.n); if (left) { s.n = left; full = true; } else arr[i] = null; }); if (full) toast('Inventario pieno', '#ff6a5a'); renderPanel(); save(); return; }
  if (b.dataset.sk) { const k = b.dataset.sk, cost = sk(k) + 1; if (G.lvl < cost || sk(k) >= SKMAX) return; G.lvl -= cost; G.sk[k] = sk(k) + 1; SFX.levelup(); toast(SKILLS.find(x => x[0] === k)[1] + ' livello ' + G.sk[k], '#9fe36a'); xpBar(); renderPanel(); save(); return; }
  if (b.dataset.craft) {
    const r = RECIPES.find(x => x.id === b.dataset.craft); if (!hasAll(r.c) || (r.bench && !nearBench()) || (r.book && !hasBook(r.book)) || (r.fire && !nearFlame(4))) return;
    if (IT[r.id].st === 1 && G.inv.indexOf(null) < 0 && !Object.keys(r.c).some(k => count(k) === r.c[k])) { toast('Non hai spazio', '#ff6a5a'); return; }
    for (const k in r.c) take(k, r.c[k]); SFX.craft(); gainXP(2); if (G.tut && r.id === 'ascia') G.tut.ax = 1;
    const left = addItem(r.id, r.n || 1); if (left) toast('Inventario pieno: ' + IT[r.id].n + ' persa', '#ff6a5a'); else toast(IT[r.id].n + ' pronta');
    noise(G.p.x, G.p.z, 3, false); renderPanel(); save(); return;
  }
  if (b.dataset.build) { closePanel(); startBuild(b.dataset.build); }
});
$('detail').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const s = selItem(); if (!s) return; const a = b.dataset.act;
  if (a === 'take') return takeFromCont(sel.i); if (a === 'put') return putInCont(sel.i);
  if (a === 'use') useItem(s, sel.i); else if (a === 'equip') equip(sel.i); else if (a === 'unequip') unequip(sel.i);
  else if (a === 'drop') { G.inv[sel.i] = null; sel = null; toast('Buttato'); }
  renderPanel(); save();
});
document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; sel = null; renderPanel(); }));
function openPanel(t) { if (S.dead) return; cancelSearch(); panelMode = 'bag'; tab = t; sel = null; S.paused = true; renderPanel(); $('bag').hidden = false; }
function openContainer(c, cap) { openCrate(c); panelMode = 'cont'; cap = Math.max(cap || 6, (G.cont[c.id] || []).length); openCont = Object.assign({}, c, { cap }); sel = null; S.paused = true; renderPanel(); $('bag').hidden = false; }
function openSkills() { cancelSearch(); panelMode = 'skills'; sel = null; S.paused = true; renderPanel(); $('bag').hidden = false; }
function closePanel() { $('bag').hidden = true; S.paused = false; sel = null; hotSig = ''; }
$('bClose').onclick = closePanel; $('bag').addEventListener('click', e => { if (e.target.id === 'bag') closePanel(); });
/* --- barra rapida stile Minecraft --- */
let hotSig = '';
function hotbar() {
  const items = [G.eq.mano, G.inv[0], G.inv[1], G.inv[2], G.inv[3]];
  const sig = items.map(s => s ? s.id + s.n + (s.d || '') : '-').join('|');
  if (sig === hotSig) return; hotSig = sig;
  const cell = (s, i) => { const it = s && IT[s.id]; return `<button class="hs ${i === 0 ? 'hand' : ''}" data-h="${i}" aria-label="${it ? it.n : 'vuoto'}">${s ? ico(s.id) : ''}${s && s.n > 1 ? `<em>${s.n}</em>` : ''}${s && it.dur ? `<i><b style="width:${Math.max(4, s.d / it.dur * 100)}%"></b></i>` : ''}</button>`; };
  $('hotbar').innerHTML = items.map(cell).join('') + '<span class="sep"></span><button class="hs bag" data-h="bag" aria-label="Zaino">' + ico(G.eq.zaino ? G.eq.zaino.id : 'zaino') + '</button>';
}
$('hotbar').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || S.dead || S.paused) return;
  const h = b.dataset.h;
  if (h === 'bag') { openPanel('inv'); return; }
  if (h === '0') { if (G.eq.mano) { const i = G.inv.indexOf(null); if (i >= 0 && i < capacity()) { G.inv[i] = G.eq.mano; G.eq.mano = null; refreshHero(); toast('Mani libere'); } } }
  else { const i = +h - 1, s = G.inv[i]; if (!s) return; const it = IT[s.id];
    if (it.use) useItem(s, i);
    else if (it.slot === 'mano') { G.inv[i] = G.eq.mano; G.eq.mano = s; refreshHero(); toast('Impugni: ' + it.n); }
    else if (it.slot) equip(i);
    else toast(it.n); }
  hotSig = ''; hotbar(); save();
});
/* --- pausa e impostazioni --- */
const SET = Object.assign({ q: 'media', sens: 1, dist: 1.4, vol: .8, mus: .6, view: 'spalla', sndfx: true, aim: 'assistita', joy: 'mobile', vib: true }, (() => { try { return JSON.parse(localStorage.getItem('zm_settings')) || {}; } catch (_) { return {}; } })());
if (SET.distV !== 1) { SET.dist = 1.4; SET.distV = 1; } if (SET.aimV !== 2) { SET.aim = 'assistita'; SET.aimV = 2; } // si torna alla mira automatica sul più vicino
SET.view = 'spalla'; S.pitch = 0; // visuale definitiva: alle spalle, si gira solo a destra e sinistra
function applySettings() {
  const dpr = devicePixelRatio || 1;
  ren.setPixelRatio(SET.q === 'bassa' ? 1 : SET.q === 'media' ? Math.min(1.4, dpr) : Math.min(2, dpr));
  sun.castShadow = SET.q !== 'bassa'; const ms = SET.q === 'alta' ? 2048 : 1024;
  if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  document.querySelectorAll('#segQ button').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === SET.q));
  $('rSens').value = SET.sens; $('rDist').value = SET.dist; $('rVol').value = SET.vol; $('rMus').value = SET.mus; SFX.setVolume(SET.vol, SET.mus); S.zoomSet = SET.dist; VR = SET.q === 'bassa' ? 1 : 2; document.querySelectorAll('#segV button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === SET.view)); document.querySelectorAll('#segJ button').forEach(b => b.setAttribute('aria-pressed', b.dataset.j === (SET.joy || 'mobile'))); document.querySelectorAll('#segV2 button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v2 === '1') === (SET.vib !== false))); document.body.classList.toggle('joyfix', SET.joy === 'fisso'); document.querySelectorAll('#segA button').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === (SET.aim || 'assistita'))); document.querySelectorAll('#segS button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.s === '1') === (SET.sndfx !== false))); resize();
  try { localStorage.setItem('zm_settings', JSON.stringify(SET)); } catch (_) {}
}
$('segQ').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SET.q = b.dataset.q; applySettings(); } });
$('segV').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SET.view = b.dataset.v; S.pitch = SET.view === 'alto' ? 1 : 0; applySettings(); } });
$('segJ').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SET.joy = b.dataset.j; applySettings(); jHome(); } });
$('segV2').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SET.vib = b.dataset.v2 === '1'; applySettings(); if (SET.vib) buzz(40); } });
$('segA').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SET.aim = b.dataset.a; applySettings(); } });
$('segS').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SET.sndfx = b.dataset.s === '1'; applySettings(); } });

$('rSens').addEventListener('input', e => { SET.sens = +e.target.value; applySettings(); });
$('rDist').addEventListener('input', e => { SET.dist = +e.target.value; applySettings(); });
$('rVol').addEventListener('input', e => { SET.vol = +e.target.value; applySettings(); });
$('rMus').addEventListener('input', e => { SET.mus = +e.target.value; applySettings(); });
addEventListener('pointerdown', () => SFX.init(), true); addEventListener('keydown', () => SFX.init(), true);
document.addEventListener('click', e => { if (e.target.closest('button,.hs,.slot')) SFX.click(); }, true);
$('bPause').onclick = () => { if (!G || S.dead) return; cancelSearch(); S.paused = true; $('pauseMenu').hidden = false; };
$('bResume').onclick = () => { $('pauseMenu').hidden = true; S.paused = false; };
$('bQuit').onclick = () => { if (S.drive) exitCar(); save(); $('pauseMenu').hidden = true; S.paused = true; refreshStart(); $('start').hidden = false; };
$('bSneak').onclick = () => { S.sneak = !S.sneak; $('bSneak').setAttribute('aria-pressed', S.sneak); };

/* ================= COSTRUZIONE ================= */
let ghost = null;
function startBuild(k) { const fr = G.p.rot, rot0 = Math.abs(Math.cos(fr)) > Math.abs(Math.sin(fr)) ? 0 : 1; S.build = { k, rot: PIECES[k] && PIECES[k].grid === 'edge' ? rot0 : 0, ok: false, x: 0, z: 0 }; ghost = new T.Mesh(k === 'smonta' ? new T.BoxGeometry(1, 1, 1) : GEO[k], GHOST_OK); scene.add(ghost); $('acts').hidden = true; $('buildbar').hidden = false; $('bName').textContent = k === 'smonta' ? 'Smonta' : PIECES[k].n; $('bRot').hidden = k === 'smonta'; $('bPlace').textContent = k === 'smonta' ? 'Smonta' : 'Piazza'; }
function stopBuild() { if (ghost) scene.remove(ghost); ghost = null; S.build = null; $('bRot').hidden = false; $('bPlace').textContent = 'Piazza'; $('acts').hidden = false; $('buildbar').hidden = true; }
function updateGhost() {
  const b = S.build, p = G.p;
  if (b.k === 'smonta') { let best = null, bd = 1e9; const fx = Math.sin(p.rot), fz = Math.cos(p.rot); for (const o of builds) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > 3.2 || (d > .6 && (dx * fx + dz * fz) / d < .3)) continue; const s = d - (dx * fx + dz * fz) * .4; if (s < bd) { bd = s; best = o; } }
    b.tg = best; b.ok = !!best; ghost.visible = !!best; if (best) { const c = best.col, flat = !c; ghost.position.set(best.x, flat ? (best.k === 'tetto' ? 2.5 : .15) : 1.2, best.z); ghost.rotation.y = 0; ghost.scale.set(c && c.t === 'b' ? c.hw * 2 + .1 : c ? c.r * 2 + .1 : 2.1, flat ? .35 : 2.5, c && c.t === 'b' ? c.hd * 2 + .1 : c ? c.r * 2 + .1 : 2.1); } ghost.material = GHOST_NO; return; }
  const P = PIECES[b.k], ax = p.x + Math.sin(p.rot) * 2.1, az = p.z + Math.cos(p.rot) * 2.1; let x = Math.round(p.x + Math.sin(p.rot) * 2.3), z = Math.round(p.z + Math.cos(p.rot) * 2.3);
  // griglia da 2 m: i muri vanno sui lati delle caselle, pavimenti e tetti al centro
  if (P.grid === 'cell') { x = Math.floor(ax / 2) * 2 + 1; z = Math.floor(az / 2) * 2 + 1; }
  else if (P.grid === 'edge') { if (b.rot % 2) { x = Math.round(ax / 2) * 2; z = Math.floor(az / 2) * 2 + 1; } else { x = Math.floor(ax / 2) * 2 + 1; z = Math.round(az / 2) * 2; } }
  b.x = x; b.z = z; ghost.position.set(x, .02, z); ghost.rotation.y = b.rot * PI / 2;
  let ok = hasAll(P.c) && (!P.bench || nearBench());
  const c = pieceCol(b.k, x, z, b.rot);
  if (ok && c) { const e = { x: p.x, z: p.z }; if (pushOut(e, .4, c)) ok = false; }
  if (ok) { const ch = chunkAt(x, z); if (ch && ch.water && Math.hypot(x - ch.water.x, z - ch.water.z) < ch.water.r + 1) ok = false; }
  if (ok && houseAt(x, z)) ok = false;
  const FLAT = { pavimento: 1, pavimp: 1, tetto: 1 };
  if (ok && !FLAT[b.k]) { if (blockedAt(x, z, .3)) ok = false; for (const o of builds) if (!FLAT[o.k] && Math.hypot(o.x - x, o.z - z) < .5 && o.rot % 2 === b.rot % 2) ok = false; }
  if (ok && FLAT[b.k]) for (const o of builds) if (FLAT[o.k] && (o.k === 'tetto') === (b.k === 'tetto') && Math.hypot(o.x - x, o.z - z) < .9) ok = false;
  b.ok = ok; ghost.material = ok ? GHOST_OK : GHOST_NO;
}
$('bRot').onclick = () => { if (S.build) S.build.rot = (S.build.rot + 1) % 4; };
$('bStop').onclick = stopBuild;
$('bPlace').onclick = () => {
  const b = S.build; if (!b) return;
  if (b.k === 'smonta') { const o = b.tg; if (!o) { toast('Avvicinati a una tua costruzione', '#ff6a5a'); return; }
    if (o.k === 'cassa' && (G.cont['b' + o.id] || []).some(x => x)) { toast('Svuota il baule prima di smontarlo', '#ff6a5a'); return; }
    const P0 = PIECES[o.k] || { c: {} }; let got = []; for (const k in P0.c) { const n = Math.floor(P0.c[k] / 2); if (n > 0) { addItem(k, n); got.push(n + ' ' + IT[k].n.toLowerCase()); } }
    if (o.k === 'fornace' && o.fo) addItem('lingotto', o.fo); if (o.k === 'bandiera' && G.com) { for (const n of comMembers()) n.mode = 'wait', n.wx = n.x, n.wz = n.z; dropBag(o.x, o.z, store()); delete G.cont[COM_STORE]; G.com = null; saveFollowers(); toast('Comunità sciolta: il magazzino è in uno zaino a terra', '#ffb48a'); } removeBuild(o); SFX.chop && SFX.chop(); toast(got.length ? 'Smontato: recuperi ' + got.join(', ') : 'Smontato', '#9fd67a'); save(); return; }
  const P = PIECES[b.k];
  if (!b.ok) { toast(!hasAll(P.c) ? 'Materiali insufficienti' : P.bench && !nearBench() ? 'Serve un banco da lavoro vicino' : 'Non c\'è spazio qui', '#ff6a5a'); return; }
  for (const k in P.c) take(k, P.c[k]);
  if (b.k === 'bandiera' && G.com) { toast('Hai già una comunità: smonta la vecchia bandiera per spostarla', '#ff6a5a'); return; }
  addBuild({ id: G.bid++, k: b.k, x: b.x, z: b.z, rot: P.grid === 'cell' ? 0 : b.rot, hp: P.hp, gt: G.t }); syncBuilds(); SFX.build(); gainXP(3); if (b.k === 'bandiera') { comFound(b.x, b.z); stopBuild(); openCom(); return; }
  noise(b.x, b.z, 7, true); save();
  if (!hasAll(P.c)) { toast('Materiali finiti'); stopBuild(); }
};

/* ================= AZIONI ================= */
const LABEL = { force: 'Forza', barr: 'Barrica', fixw: 'Ripara', barrdoor: 'Barrica', exit: 'Scendi', car: 'Auto', locked: 'Chiuso', harvest: 'Raccogli', grow: 'Cresce…', fish: 'Pesca', revive: 'Rialza', cook: 'Cuoci', climb: 'Sali', read: 'Leggi', talk: 'Parla', grab: 'Raccogli', chop: 'Taglia', mine: 'Scava', pick: 'Raccogli', search: 'Fruga', open: 'Apri', drink: 'Bevi', sleep: 'Dormi', bench: 'Banco', smelt: 'Fornace', com: 'Comunità', cave: 'Entra', caveexit: 'Esci', cavedown: 'Scendi', caveup: 'Risali', ore: 'Scava', table: 'Abilità', none: '' };
const CTXI = { force: '🔨', barr: '🪵', fixw: '🔨', barrdoor: '🚪', exit: '🚪', car: '🚗', locked: '🔒', harvest: '🌱', grow: '🌱', fish: '🎣', revive: '🩹', cook: '🍖', climb: '🪜', read: '📜', talk: '💬', grab: '✋', chop: '🪓', mine: '⛏️', pick: '🫐', search: '🔍', open: '📦', drink: '💧', sleep: '🛏️', bench: '🔨', smelt: '🔥', com: '🤝', cave: '🚪', caveexit: '🚪', cavedown: '🪜', caveup: '🪜', ore: '⛏', table: '📖', none: '✋' };
function context() {
  const p = G.p, w = weapon(), wr = w ? (w.gun && !count('munizioni') ? 1.6 : w.rng) : 1.6;
  let best = null, bd = 1e9;
  if (S.drive) return { k: 'exit', tg: S.drive };
  for (const n of npcs) if (n.down != null && Math.hypot(n.x - p.x, n.z - p.z) < 2.2) return { k: 'revive', tg: n };
  for (const n of npcs) { if (n.follow || n.down != null || n.hostile || n.stealing || n.type === 'bandit' || n.mount) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < 2.2 && d < bd) { bd = d; best = { k: 'talk', tg: n }; } } // ai compagni si parla dal loro ritratto
  if (best) return best;
  bd = 2.4;
  for (const ch of chunks.values()) {
    if (Math.abs(ch.ox - p.x) > CS || Math.abs(ch.oz - p.z) > CS) continue;
    for (const c of ch.conts) { const d0 = Math.hypot(c.ix - p.x, c.iz - p.z) - (c.car ? .4 : 0), dC = d0 < 1.25 ? 9 : Math.hypot(c.x - p.x, c.z - p.z) - (c.car ? 2.3 : .85), d = d0 < 1.25 ? d0 : dC < .9 && houseAt(c.x, c.z) === S.inside ? 1.2 : d0; if (d < 1.25 && G.cont[c.id] && G.contT && G.contT[c.id] != null && G.t - G.contT[c.id] > 3 * CYC && !G.cont[c.id].some(x => x)) { delete G.cont[c.id]; delete G.contT[c.id]; } if (d < 1.25 && d < bd) { bd = d; best = { k: G.cont[c.id] ? 'open' : isLocked(c) && !hasBook('scasso') ? 'locked' : 'search', tg: c }; } }
    if (best) continue;
    for (const R of ch.res) {
      if (Math.abs(R.x - p.x) > 4 || Math.abs(R.z - p.z) > 4) continue;
      const d = Math.hypot(R.x - p.x, R.z - p.z) - (R.k === 'tree' ? .45 * R.s : R.k === 'rock' ? .85 * R.s : .3);
      if ((R.k === 'bush' ? R.berries : R.alive) && d < bd) { bd = d; best = { k: R.k === 'tree' ? 'chop' : R.k === 'rock' ? 'mine' : 'pick', tg: R }; }
    }
    if (ch.water) { const d = Math.hypot(ch.water.x - p.x, ch.water.z - p.z) - ch.water.r; if (d < 1.8 && d < bd) { bd = d; best = { k: 'drink', tg: ch.water }; } }
    for (const it of ch.ints || []) { if (it.k === 'read' && G.poi && G.poi['d' + it.P.id]) continue; const d = Math.hypot(it.x - p.x, it.z - p.z) - (it.r || 0); if (d < 1.6 && d < bd + .4) { bd = d; best = { k: it.k, tg: it }; } }
    for (const pk of ch.picks || []) { if (pk.done) continue; const d = Math.hypot(pk.x - p.x, pk.z - p.z); if (d < 1.4 && d < bd + .3) { bd = d; best = { k: 'grab', tg: pk }; } }
  }
  if ((count('carne') || count('pesce')) && nearFlame(2.6) && bd > .8) { bd = .8; best = { k: 'cook', tg: G.p }; }
  { const car = nearCar(); if (car && bd > 1) { bd = 1; best = { k: 'car', tg: car }; } }
  if (bd > 1.1) { const w = nearWin(p, 1.3); if (w) { const hp = barrHp(w); if (hp <= 0) { bd = 1.1; best = { k: 'barr', tg: w }; } else if (hp < 70 && !w.pre) { bd = 1.1; best = { k: 'fixw', tg: w }; } } }
  if (bd > 1.2) { const dg = nearDoorGap(p); if (dg) { bd = 1.2; best = { k: 'barrdoor', tg: dg }; } }
  for (const b of builds) if (b.k === 'orto' && Math.hypot(b.x - p.x, b.z - p.z) < 1.8 && bd > .9) { bd = .9; best = { k: ortoReady(b) ? 'harvest' : 'grow', tg: b }; }
  if (!best && count('canna') && fishSpot()) best = { k: 'fish', tg: p };
  for (const k in evObjs) { const c = evObjs[k].cont, d = Math.hypot(c.ix - p.x, c.iz - p.z); if (d < 2 && d < bd + .5) { bd = d; best = { k: G.cont[c.id] ? 'open' : 'search', tg: c }; } }
  for (const f of feasts) { const c = f.c, d = Math.hypot(c.x - p.x, c.z - p.z); if (d < 1.8 && d < bd + .5) { bd = d; best = { k: G.cont[c.id] ? 'open' : 'search', tg: c }; } }
  for (const cp of corpses) { const d = Math.hypot(cp.c.x - p.x, cp.c.z - p.z); if (d < 1.8 && d < bd + .5 && G.cont[cp.c.id]) { bd = d; best = { k: 'open', tg: cp.c }; } }
  if (!S.inside) for (const ch of chunks.values()) { if (Math.abs(ch.ox - p.x) > CS || Math.abs(ch.oz - p.z) > CS) continue; for (const h of ch.houses) if (h.sealed) for (const d of h.doors) { const dd = Math.hypot(d.ox - p.x, d.oz - p.z); if (dd < 1.7 && dd < bd + .3) { bd = dd - .3; best = { k: 'force', tg: { force: h, x: (d.ox + d.ix) / 2, z: (d.oz + d.iz) / 2, ix: d.ox, iz: d.oz, k: 'force', id: 'force' + h.id } }; } } }
  if (S.inside && S.inside.beds) for (const hb of S.inside.beds) { const d = Math.hypot(hb.x - p.x, hb.z - p.z); if (d < 1.9 && d < bd + .6) { bd = d; best = { k: 'sleep', tg: Object.assign(hb, { house: S.inside }) }; } }
  for (const b of builds) {
    const d = Math.hypot(b.x - p.x, b.z - p.z);
    if (d < 2 && d < bd + .6) {
      if (b.k === 'cassa') { bd = d; best = { k: 'open', tg: { id: 'b' + b.id, k: 'cassa', x: b.x, z: b.z }, cap: 16 }; }
      else if (b.k === 'letto' || b.k === 'sacco') { bd = d; best = { k: 'sleep', tg: b }; }
      else if (b.k === 'banco') { bd = d; best = { k: 'bench', tg: b }; }
      else if (b.k === 'fornace') { bd = d; best = { k: 'smelt', tg: b }; }
      else if (b.k === 'bandiera') { bd = d; best = { k: 'com', tg: b }; }
      else if (b.k === 'tavolo') { bd = d; best = { k: 'table', tg: b }; }
    }
  }
  return best || { k: 'none' };
}

/* ================= MIRA AUTOMATICA ================= */
const isFoe = n => n.hostile || n.stealing || (n.type === 'bandit' && !n.follow);
function wRange() { const w = weapon(); return w ? (w.gun && !count('munizioni') ? 1.6 : w.rng) : 1.6; }
// sceglie il nemico: il più vicino, preferendo quello verso cui spingi il joystick
function pickTarget(range) {
  const p = G.p, mv = moveDir() || { x: Math.sin(p.rot), z: Math.cos(p.rot) }; let best = null, bs = 1e9;
  const test = (o) => { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > range + .5) return; let sc = d; const dot = (dx * mv.x + dz * mv.z) / (d || 1); sc -= dot * Math.min(4, range * .5); if (dot < -.2 && d > 1.6) sc += 3; if (S.tgt === o) sc -= .6; if (sc < bs) { bs = sc; best = o; } };
  for (const z of zs) if (z.hp > 0) test(z);
  for (const n of npcs) if (isFoe(n)) test(n);
  for (const a of ans) if (a.hp > 0 && a.k !== 'corvo' && (a.k === 'cane' || a.d < range)) test(a);
  return best;
}
function moveDir() {
  let jx = S.joy.x, jy = S.joy.y; if (S.keys.a) jx -= 1; if (S.keys.d) jx += 1; if (S.keys.w) jy -= 1; if (S.keys.s) jy += 1;
  const m = Math.hypot(jx, jy); if (m < .2) return null;
  const sy = Math.sin(camYaw), cy = Math.cos(camYaw); return { x: (jx * cy + jy * sy) / m, z: (-jx * sy + jy * cy) / m };
}
const buzz = ms => { if (SET.vib !== false && navigator.vibrate) try { navigator.vibrate(ms); } catch (_) {} };
function hitFoe(z, dmg, sneaky, push) {
  buzz(18);
  const p = G.p; dmg = Math.round(dmg);
  if (dmg >= 15 || sneaky) floater(z.x, 2.3, z.z, String(dmg), sneaky ? '#9fd67a' : '#ffd36a'); blood(z.x, z.z);
  if (z.isNpc) { npcHit(z, dmg, true); return; }
  if (z.isAn) { animalHit(z, dmg); return; }
  z.hp -= dmg; z.hit = .18; juiceHit(dmg, z.hp <= 0, z.T && (z.T.boss || z.type === 'brute'));
  { const d = Math.hypot(z.x - p.x, z.z - p.z) || 1, ux = (z.x - p.x) / d, uz = (z.z - p.z) / d, heavy = dmg >= 25 || (z.T && z.T.boss);
    if (push) { const k = (z.T && (z.T.boss || z.type === 'brute') ? .45 : 1) * push * 7.5; z.kb = [ux * k, uz * k]; z.stun = Math.max(z.stun || 0, .32 + push * .25); }
    z.rec = .32; z.sq = 1; FX.burst(z.x - ux * .35, 1.35, z.z - uz * .35, '#fff4c8', heavy ? 9 : 5, heavy ? 4.2 : 3.2, 1.4); SPLAT.play('hit', z.x - ux * .35, 1.35, z.z - uz * .35, heavy ? 1.3 : .9);
    if (SFX.impact) SFX.impact(heavy); S.hitstop = Math.max(S.hitstop || 0, heavy ? .09 : .045);
    if (d < 2.2 && !S.drive) { const e = { x: p.x + ux * .14, z: p.z + uz * .14 }; collide(e, .36, false); p.x = e.x; p.z = e.z; } }
  if (z.hp <= 0) { const d2 = Math.hypot(z.x - p.x, z.z - p.z) || 1, k2 = dmg >= 25 ? 9 : 5; z.flyV = [(z.x - p.x) / d2 * k2, (z.z - p.z) / d2 * k2]; killZombie(z, true); } else { z.state = 'chase'; z.last = G.t; z.tx = p.x; z.tz = p.z; }
}
function blood(x, z) { FX.burst(x, 1.15, z, '#8a0e0a', 8, 2.6, 2.4); SPLAT.play('blood', x, 1.2, z, 1.3); }
/* ===== SCAVALCARE E SCHIVARE ===== */
const lowCol = c => c.low || c.car; // solo staccionate e auto: i piccoli oggetti si aggirano, non si saltano
function lowAt(x, z) { const e = { x, z }; for (const ch of chunks.values()) { if (Math.abs(ch.ox - x) > CS || Math.abs(ch.oz - z) > CS) continue; for (const c of ch.col) if (lowCol(c) && pushOut({ x, z }, .12, c)) return c; } for (const c of carCols()) if (pushOut({ x, z }, .12, c)) return c; return null; }
function vaultTarget() {
  const p = G.p; if (S.drive || S.search || S.build || S.dead || S.vault || S.dodge) return null;
  // finestra aperta (non barricata): salti dall'altra parte, solo se non c'è niente dietro
  const w = nearWin(p, 1.25);
  if (w && barrHp(w) <= 0 && !w.sealed) { const inH = Math.hypot(w.ix - p.x, w.iz - p.z) < Math.hypot(w.ox - p.x, w.oz - p.z), tx = inH ? w.ox : w.ix, tz = inH ? w.oz : w.iz; if (Math.hypot(tx - p.x, tz - p.z) > .3 && !blockedAt(tx, tz, .3) && !blockedAt((tx + w.x) / 2, (tz + w.z) / 2, .12)) return { x: tx, z: tz, dur: .6, win: 1 }; }
  // staccionata o auto davanti a te (direzione in cui guardi, poi un po' di lato)
  const hp0 = houseAt(p.x, p.z);
  for (const da of [0, .45, -.45, .9, -.9]) {
    const a = p.rot + da, dx = Math.sin(a), dz = Math.cos(a); let c = null;
    for (const r of [.45, .7, .95]) { c = lowAt(p.x + dx * r, p.z + dz * r); if (c) break; } if (!c) continue;
    for (let L = 1.1; L <= (c.car ? 5.2 : 3.4); L += .3) { const lx = p.x + dx * L, lz = p.z + dz * L; if (!blockedAt(lx, lz, .38) && houseAt(lx, lz) === hp0) return { x: lx, z: lz, dur: c.car ? (L > 3.4 ? .85 : .62) : .5 }; }
  }
  return null;
}
function doVault() { if ((S.vaultCd || 0) > G.t) return; const v = vaultTarget(); if (!v) return; cancelSearch(); setAutoRun && S.autoRun && setAutoRun(false); startVault(v.x, v.z, v.dur); S.vt = null; }
function startVault(x, z, dur) { const p = G.p; S.vault = { x0: p.x, z0: p.z, x1: x, z1: z, t: 0, dur }; S.vaultCd = G.t + dur + .35; S.inv = Math.max(S.inv || 0, dur * .6); SFX.swing && SFX.swing(); noise(p.x, p.z, 4, false); }
function dodge() {
  if (!G || S.dead || S.paused || S.drive || S.search || S.vault || S.dodge || (S.dodgeCd || 0) > 0) return;
  const p = G.p; let d = S.mdir || S.lastDir; let dx, dz; if (d) { const l = Math.hypot(d.x, d.z) || 1; dx = d.x / l; dz = d.z / l; } else { dx = -Math.sin(p.rot); dz = -Math.cos(p.rot); }
  S.dodge = { dx, dz, t: .26 }; S.dodgeCd = 1.8; S.inv = .42; SFX.swing && SFX.swing(); floater(p.x, 1.2, p.z, '💨', '#efe6d2'); cancelSearch();
}
/* ===== MIRA LIBERA con le armi da fuoco (come Fortnite): spari dove punta il mirino ===== */
const freeAim = () => { const w = weapon(); return !!(G && w && w.gun && SET.aim !== 'assistita' && !S.drive && !S.inside && !S.build); };
const AV = new T.Vector3(), AO = new T.Vector3();
function aimRay(spread) { cam.updateMatrixWorld(); cam.getWorldDirection(AV); if (spread) { AV.x += (RND() - .5) * spread; AV.y += (RND() - .5) * spread; AV.z += (RND() - .5) * spread; AV.normalize(); } AO.copy(cam.position); return [AO, AV]; }
function rayVert(o, d, x, z, h, rad) { // il raggio colpisce un "cilindro" verticale alto h?
  const wx = o.x - x, wy = o.y, wz = o.z - z, b = d.y, dd = d.x * wx + d.y * wy + d.z * wz, den = 1 - b * b; if (den < 1e-4) return null;
  let u = (wy - b * dd) / den; u = clamp(u, 0, h); let s = (x - o.x) * d.x + (u - o.y) * d.y + (z - o.z) * d.z; if (s < 0) return null;
  const px = o.x + d.x * s - x, py = o.y + d.y * s - u, pz = o.z + d.z * s - z; return Math.hypot(px, py, pz) < rad ? { s, y: u, h } : null;
}
const aimTargets = () => { const L2 = []; for (const z of zs) if (z.hp > 0) L2.push([z, z.T && z.T.boss ? 2.6 : 1.75]); for (const n of npcs) if (isFoe(n)) L2.push([n, 1.8]); for (const a of ans) if (a.hp > 0 && a.k !== 'corvo') L2.push([a, a.k === 'cane' ? .85 : a.k === 'coniglio' ? .45 : 1.55]); return L2; };
function aimPick(range, spread) {
  const [o, d] = aimRay(spread), p = G.p; let best = null, bs = 1e9;
  for (const [e, h] of aimTargets()) { if (Math.hypot(e.x - p.x, e.z - p.z) > range + 1) continue; const r = rayVert(o, d, e.x, e.z, h, .42); if (r && r.s < bs) { bs = r.s; best = { e, head: r.y > h * .8 && h > 1.2, s: r.s }; } }
  if (best) return best;
  // piccolo aiuto alla mira: entro 4 gradi dal mirino
  for (const [e, h] of aimTargets()) { const dd2 = Math.hypot(e.x - p.x, e.z - p.z); if (dd2 > range) continue; const r = rayVert(o, d, e.x, e.z, h, .42 + Math.hypot(e.x - o.x, e.z - o.z) * .055); if (r && r.s < bs) { bs = r.s; best = { e, head: false, s: r.s, assist: 1 }; } }
  return best;
}
const tracer = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(0, 0, 1)]), new T.LineBasicMaterial({ color: '#ffe6a0', transparent: true, opacity: 0 })); tracer.frustumCulled = false; scene.add(tracer); let tracerT = 0;
function shootFree(w, fm) {
  const p = G.p, mv = !!moveDir(), spread = (mv ? .05 : .012) * (G.eq.mano.id === 'fucile' ? .6 : 1) * (S.sneak && !mv ? .5 : 1);
  const hit = aimPick(w.rng, spread); cam.getWorldDirection(AV); p.rot = Math.atan2(AV.x, AV.z);
  S.sw = .3; S.swing = (S.swing || 0) + 1; S.cd = w.cd; take('munizioni', 1); SFX.gun(G.eq.mano.id); muzzle(); noise(p.x, p.z, G.eq.mano.id === 'fucile' ? 55 : 40, true); wear(); hotSig = '';
  const sx = p.x + Math.sin(p.rot) * .8, sz = p.z + Math.cos(p.rot) * .8, end = hit ? new T.Vector3(hit.e.x, hit.head ? 1.6 : 1.1, hit.e.z) : AO.clone().addScaledVector(AV, w.rng + 4);
  tracer.geometry.setFromPoints([new T.Vector3(sx, 1.25, sz), end]); tracer.material.opacity = .9; tracerT = .08;
  if (!hit) return;
  const e = hit.e; if (hit.head) { floater(e.x, 2.6, e.z, 'TESTA!', '#ffd36a'); FX.burst(e.x, 1.6, e.z, '#8a0e0a', 10, 3, 2.5); SPLAT.play('hit', e.x, 1.7, e.z, 1.4, '#ffe9a8'); }
  hitFoe(e, w.dmg * fm * (hit.head ? 2 : 1), false, .4); if (w.pel) shotSpread(e, w, fm);
}
// fucile a pompa: i pallini colpiscono anche gli altri nemici nel cono davanti
function shotSpread(z0, w, fm) { const p = G.p, fx = Math.sin(p.rot), fz = Math.cos(p.rot); let n = 0; for (const z of [...zs]) { if (z === z0 || z.hp <= 0 || n >= 3) continue; const dx = z.x - p.x, dz = z.z - p.z, d = Math.hypot(dx, dz); if (d > w.rng || d < .2 || (dx * fx + dz * fz) / d < .88) continue; hitFoe(z, w.dmg * fm * .6 * (1 - d / w.rng * .5), false, .5); n++; } }
function attack() {
  if (S.cd > 0 || S.search || S.dead || S.paused || S.build) return;
  cancelSearch();
  const p = G.p, w = weapon(), fm = 1 + .12 * sk('forza'), gun = w && w.gun && count('munizioni');
  if (gun && freeAim()) { shootFree(w, fm); return; }
  let z = pickTarget(gun ? w.rng : wRange());
  // affondo: se il nemico è appena fuori portata (dopo il rinculo), fai un passo verso di lui invece di colpire l'aria
  if (!z && !gun) { const zz = pickTarget(wRange() + .9); if (zz) { const dx = zz.x - p.x, dz = zz.z - p.z, d = Math.hypot(dx, dz), st = Math.min(.75, d - wRange() + .25); if (st > 0) { const e = { x: p.x + dx / d * st, z: p.z + dz / d * st }; collide(e, .36, false); p.x = e.x; p.z = e.z; } p.rot = Math.atan2(dx, dz); z = pickTarget(wRange()); } }
  S.tgt = z;
  if (gun) {
    if (!z) return;
    face(z.x, z.z); S.sw = .3; S.swing = (S.swing || 0) + 1; S.cd = w.cd;
    take('munizioni', 1); SFX.gun(G.eq.mano.id); muzzle(); noise(p.x, p.z, G.eq.mano.id === 'fucile' ? 55 : 40, true); wear(); hotSig = '';
    const d = Math.hypot(z.x - p.x, z.z - p.z), mv = !!moveDir();
    const acc = clamp(.97 - Math.max(0, d - 3) * .045 - (mv ? .25 : 0) + (S.sneak && !mv ? .1 : 0) + (G.eq.mano.id === 'fucile' ? .08 : G.eq.mano.id === 'cecchino' ? .14 : G.eq.mano.id === 'revolver' ? .05 : G.eq.mano.id === 'pompa' ? .12 : 0), .2, .97);
    if (RND() > acc) { floater(z.x, 2.3, z.z, 'Mancato', '#c9c0aa'); if (!z.isNpc) { z.state = 'chase'; z.last = G.t; z.tx = p.x; z.tz = p.z; } return; }
    hitFoe(z, w.dmg * fm, false, .4); if (w.pel) shotSpread(z, w, fm); return;
  }
  S.sw = .3; S.swing = (S.swing || 0) + 1; S.cd = w && w.gun ? .7 : .5; SFX.swing(); slash();
  if (!z) { noise(p.x, p.z, 3, false); return; }
  face(z.x, z.z);
  if (w && w.gun) { SFX.hit(false); hitFoe(z, 8 * fm, false, .5); noise(p.x, p.z, 7, true); return; }
  if (z.isNpc) { const sn = !z.hostile && !z.stealing; SFX.hit(sn); wear(); noise(p.x, p.z, 7, true); hitFoe(z, (w ? w.dmg : 8) * (sn ? 2 : 1) * fm, sn, 0); return; }
  const sneaky = z.state !== 'chase', dmg = (w ? w.dmg : 8) * (sneaky ? 3 * (hasBook('furtivo') ? 1.5 : 1) : 1) * fm;
  wear(); SFX.hit(sneaky); if (sneaky) floater(z.x, 2.8, z.z, 'Colpo furtivo!', '#9fd67a');
  noise(p.x, p.z, sneaky ? 4 : 7, !sneaky); hitFoe(z, dmg, sneaky, w && w.dmg >= 25 ? 1.1 : .7);
}
// effetti: arco del fendente, lampo dello sparo, cerchio della portata, segno sul bersaglio, linea di mira
const FXM = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide });
const slashM = new T.Mesh(new T.RingGeometry(.7, 1.5, 20, 1, -.9, 1.8), FXM('#fff2d0', 0)); slashM.rotation.x = -PI / 2; scene.add(slashM);
const flashM = new T.Mesh(new T.SphereGeometry(.18, 8, 6), FXM('#ffd36a', 0)); scene.add(flashM);
const rangeM = new T.Mesh(new T.RingGeometry(.97, 1, 48), FXM('#ffffff', 0)); rangeM.rotation.x = -PI / 2; scene.add(rangeM);
const tgtM = new T.Mesh(new T.RingGeometry(.5, .62, 24), FXM('#ff4a3a', 0)); tgtM.rotation.x = -PI / 2; scene.add(tgtM);
const aimM = new T.Mesh(new T.PlaneGeometry(.05, 1), FXM('#ff3a2a', 0)); aimM.rotation.x = -PI / 2; const aimG = new T.Group(); aimG.add(aimM); scene.add(aimG);
let slashT = 0, flashT = 0;
function slash() { slashT = .18; }
function muzzle() { flashT = .07; }
function combatFx(dt) {
  const p = G.p, w = weapon(), gun = w && w.gun && count('munizioni'), r = gun ? w.rng : wRange();
  slashT -= dt; slashM.material.opacity = Math.max(0, slashT / .18) * .55; if (slashT > 0) { slashM.position.set(p.x + Math.sin(p.rot) * .2, .9, p.z + Math.cos(p.rot) * .2); slashM.rotation.z = p.rot - PI / 2; slashM.rotation.order = 'YXZ'; slashM.rotation.y = 0; }
  flashT -= dt; flashM.material.opacity = flashT > 0 ? 1 : 0; flashM.position.set(p.x + Math.sin(p.rot) * .8, 1.25, p.z + Math.cos(p.rot) * .8);
  const show = S.atk && !S.paused;
  rangeM.material.opacity += ((show ? .35 : 0) - rangeM.material.opacity) * Math.min(1, dt * 10); rangeM.scale.setScalar(r); rangeM.position.set(p.x, .06, p.z);
  const z = S.paused ? null : pickTarget(r); S.tgtShow = z;
  tgtM.material.opacity = z && !freeAim() ? .85 : 0; if (z) { tgtM.position.set(z.x, .07, z.z); tgtM.scale.setScalar(1 + Math.sin(performance.now() / 120) * .08); }
  aimM.material.opacity = show && gun && z && !freeAim() ? .55 : 0;
  tracerT -= dt; tracer.material.opacity = Math.max(0, tracerT / .08) * .9;
  const xh = $('xhair'), fa = freeAim() && !S.paused; if (xh) { xh.hidden = !fa; if (fa) { S.xhT = (S.xhT || 0) - dt; if (S.xhT <= 0) { S.xhT = .1; const h2 = aimPick(w.rng, 0); xh.classList.toggle('on', !!h2 && !h2.assist); xh.classList.toggle('near', !!h2 && !!h2.assist); } } }
  if (show && gun && z) { const d = Math.hypot(z.x - p.x, z.z - p.z); aimG.position.set(p.x, 1.1, p.z); aimG.rotation.y = Math.atan2(z.x - p.x, z.z - p.z); aimM.scale.y = d; aimM.position.set(0, 0, d / 2); }
}
function face(x, z) { const p = G.p; p.rot = Math.atan2(x - p.x, z - p.z); }
function gain(id, n, x, z, y = 1.8) { const left = addItem(id, n); if (left === n) { floater(x, y, z, 'Inventario pieno', '#ff6a5a'); return false; } floater(x, y, z, '+' + (n - left) + ' ' + IT[id].n.toLowerCase(), '#efe6d2'); return true; }
// tocca direttamente un corpo, una cassa, un'auto o una persona per aprirla/parlarci (come in Minecraft/Fortnite)
function tapWorld(sx, sy) {
  if (!G || S.paused || S.dead || S.drive || S.build || S.search || S.cd > 0) return false;
  const p = G.p, C = [];
  const add = (x, y, z, ctx, reach, ix, iz) => { const r = toScreen(x, y, z); if (!r[2]) return; const d = Math.hypot(r[0] - sx, r[1] - sy); if (d < 52) C.push({ d, ctx, x, z, reach, ix: ix ?? x, iz: iz ?? z }); };
  for (const cp of corpses) if (G.cont[cp.c.id]) add(cp.c.x, .35, cp.c.z, { k: 'open', tg: cp.c }, 1.9);
  for (const ch of chunks.values()) { if (Math.abs(ch.ox - p.x) > CS * 1.2 || Math.abs(ch.oz - p.z) > CS * 1.2) continue; for (const c of ch.conts) { if (Math.hypot(c.x - p.x, c.z - p.z) > 16) continue; add(c.x, c.car ? .9 : .45, c.z, { k: G.cont[c.id] ? 'open' : isLocked(c) && !hasBook('scasso') ? 'locked' : 'search', tg: c }, c.car ? 3 : 1.9, c.ix, c.iz); }
    for (const it of ch.ints || []) if (it.k === 'ore' || it.k === 'cave' || it.k === 'caveexit' || it.k === 'cavedown' || it.k === 'caveup') add(it.x, .7, it.z, { k: it.k, tg: it }, 1.8); }
  for (const b of builds) { if (Math.hypot(b.x - p.x, b.z - p.z) > 16) continue; const k = b.k === 'cassa' ? { k: 'open', tg: { id: 'b' + b.id, k: 'cassa', x: b.x, z: b.z }, cap: 16 } : b.k === 'fornace' ? { k: 'smelt', tg: b } : b.k === 'bandiera' ? { k: 'com', tg: b } : b.k === 'banco' ? { k: 'bench', tg: b } : b.k === 'tavolo' ? { k: 'table', tg: b } : (b.k === 'letto' || b.k === 'sacco') ? { k: 'sleep', tg: b } : null; if (k) add(b.x, .6, b.z, k, 2.1); }
  for (const n of npcs) { if (n.hostile || n.stealing || n.mount || (n.type === 'bandit' && !n.follow) || Math.hypot(n.x - p.x, n.z - p.z) > 16) continue; add(n.x, 1.1, n.z, n.down != null ? { k: 'revive', tg: n } : { k: 'talk', tg: n }, 2.2); }
  if (!C.length) return false; C.sort((a, b) => a.d - b.d); const T2 = C[0];
  if (T2.ctx.k === 'talk' && T2.ctx.tg.follow) { followerMenu(T2.ctx.tg); return true; }
  const dist = Math.hypot(T2.ix - p.x, T2.iz - p.z), near = Math.hypot(T2.x - p.x, T2.z - p.z) <= T2.reach;
  pingTap(T2.x, T2.z);
  if (near) { face(T2.x, T2.z); S.ctx = T2.ctx; S.noAuto = 1; act(); S.noAuto = 0; return true; }
  if (dist > 15) return false;
  S.auto = { x: T2.ix, z: T2.iz, fx: T2.x, fz: T2.z, t: 8, tg: T2.ctx.tg, ctx: T2.ctx, sk: 0 }; return true;
}
const TAPR = new T.Mesh(new T.RingGeometry(.35, .5, 20), new T.MeshBasicMaterial({ color: '#ffd36a', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); TAPR.rotation.x = -PI / 2; scene.add(TAPR);
function pingTap(x, z) { TAPR.position.set(x, .06, z); TAPR.material.opacity = .9; TAPR.scale.setScalar(1); TAPR.userData.t = .6; }
function act() {
  if (S.cd > 0 || S.search || S.dead || S.paused) return;
  const c = S.ctx || context(), p = G.p, w = weapon();
  if (!S.noAuto && (c.k === 'search' || c.k === 'open' || c.k === 'locked') && c.tg && c.tg.ix != null && !c.tg.corpse && Math.hypot(c.tg.ix - c.tg.x, c.tg.iz - c.tg.z) > .4 && Math.hypot(c.tg.ix - p.x, c.tg.iz - p.z) > .8 + (c.tg.car ? .4 : 0)) { const T2 = c.tg; S.auto = { x: T2.ix, z: T2.iz, fx: T2.x, fz: T2.z, tg: T2, t: 5 };
    if (T2.car) { const bx = T2.x - T2.ix, bz = T2.z - T2.iz, bl = Math.hypot(bx, bz) || 1, fx = bx / bl, fz = bz / bl, px = p.x - T2.x, pz = p.z - T2.z, along = px * fx + pz * fz, side = -px * fz + pz * fx; if (along > -1.8) { const sg = side >= 0 ? 1 : -1; S.auto.wp = { x: T2.x - fx * 1.6 - fz * sg * 2, z: T2.z - fz * 1.6 + fx * sg * 2 }; } }
    S.hold = false; return; }
  if (c.k === 'force') { S.hold = false; if (!count('spranga') && !(G.eq.mano && G.eq.mano.id === 'spranga')) { toast('Porta sbarrata. Serve una spranga per forzare le assi', '#ffb48a'); S.cd = .8; return; } startSearch(c.tg); return; }
  if (c.k === 'search') { startSearch(c.tg); return; }
  if (c.k === 'open') { S.hold = false; if (!G.cont[c.tg.id]) G.cont[c.tg.id] = []; if (c.tg.fav && FAVS) FAVS.opened = 1; openContainer(c.tg, c.cap || 6); return; }
  if (c.k === 'bench') { S.hold = false; openPanel('craft'); return; }
  if (c.k === 'smelt') { S.hold = false; furnMenu(c.tg); return; }
  if (c.k === 'com') { S.hold = false; openCom(); return; }
  if (c.k === 'cave') { S.hold = false; S.cd = 1; enterCave(c.tg); return; }
  if (c.k === 'caveexit') { S.hold = false; S.cd = 1; exitCave(); return; }
  if (c.k === 'cavedown') { S.hold = false; S.cd = 1; caveLevel(1); return; }
  if (c.k === 'caveup') { S.hold = false; S.cd = 1; caveLevel(-1); return; }
  if (c.k === 'ore') { mineOre(c.tg); return; }
  if (c.k === 'table') { S.hold = false; openSkills(); return; }
  if (c.k === 'sleep') { S.hold = false; sleep(c.tg); return; }
  if (c.k === 'talk') { S.hold = false; openDialog(c.tg); return; }
  if (c.k === 'barr') { S.hold = false; S.cd = .8; barricadeWin(c.tg); return; }
  if (c.k === 'fixw') { S.hold = false; S.cd = .8; repairWin(c.tg); return; }
  if (c.k === 'barrdoor') { S.hold = false; S.cd = .8; barrHouseDlg(c.tg); return; }
  if (c.k === 'exit') { S.hold = false; S.cd = .6; exitCar(); return; }
  if (c.k === 'car') { S.hold = false; S.cd = .5; carMenu(c.tg); return; }
  if (c.k === 'locked') { S.hold = false; S.cd = 1; toast('🔒 È chiuso a chiave. Ti servirebbe il libro «Scassinare per principianti»', '#ffb48a'); return; }
  if (c.k === 'grow') { S.hold = false; S.cd = 1; toast('🌱 Sta ancora crescendo', '#9fd67a'); return; }
  if (c.k === 'harvest') { S.hold = false; S.cd = .6; c.tg.gt = G.t; syncBuilds(); gain('bacche', 2 + ((RND() * 2) | 0), c.tg.x, c.tg.z, 1.2); gain('verdura', 1 + (RND() < .5 ? 1 : 0), c.tg.x, c.tg.z, 1.6); SFX.pickup(); save(); return; }
  if (c.k === 'fish') { S.hold = false; goFish(); return; }
  if (c.k === 'revive') { S.hold = false; S.cd = .6; reviveNpc(c.tg); return; }
  if (c.k === 'cook') { S.hold = false; S.cd = .6; cookMeat(); return; }
  if (c.k === 'climb') { S.hold = false; S.cd = 1; towerView(c.tg.P); return; }
  if (c.k === 'read') { S.hold = false; readDiary(c.tg); return; }
  if (c.k === 'none') return;
  if (c.k === 'grab') { const pk = c.tg; if (gain(pk.item, 1, pk.x, pk.z, 1)) { SFX.pickup(); pk.done = true; G.taken[pk.id] = G.t; pk.mesh.visible = false; S.swing = (S.swing || 0); S.cd = .3; } return; }
  S.sw = .3; S.swing = (S.swing || 0) + 1;
  S.cd = .45;
  const R = c.tg; face(R.x, R.z);
  if ((c.k === 'chop' || c.k === 'mine') && hero.acts.chop) { S.heroAct = { n: 'chop', t: .6 }; S.swing--; }
  if (c.k === 'chop') { SFX.chop(); FX.burst(R.x + (G.p.x - R.x) * .25, 1.2, R.z + (G.p.z - R.z) * .25, '#9a6a3a', 6, 2.2, 2); const ax = w && w.tool === 'axe'; if (!ax) { S.cd = .8; if (!S.tipAxe) { S.tipAxe = 1; tipNote('A mani nude raccogli solo qualche ramo: serve un\'ascia', '#ffd36a'); } if (RND() < .4) gain('legno', 1, R.x, R.z, 2.5); noise(p.x, p.z, 3, false); return; } gainXP(1); const n = 2; if (gain('legno', n, R.x, R.z, 2.5)) { R.hp -= n; wear(); } noise(p.x, p.z, 6, true); if (R.hp <= 0) { SFX.fell(); R.alive = false; G.taken[R.id] = G.t; setInst(R, false); } }
  else if (c.k === 'mine') { SFX.stone(); FX.burst(R.x + (G.p.x - R.x) * .3, .6, R.z + (G.p.z - R.z) * .3, '#9a9a94', 6, 2.4, 2.2); const pk = w && w.tool === 'pick'; if (!pk) { S.cd = .8; if (!S.tipPick) { S.tipPick = 1; tipNote('A mani nude raccogli solo qualche sasso: serve un piccone', '#ffd36a'); } if (RND() < .4) gain('pietra', 1, R.x, R.z, 1.5); noise(p.x, p.z, 3, false); return; } gainXP(1); const n = G.eq.mano.id === 'picconef' ? 3 : 2; if (gain('pietra', n, R.x, R.z, 1.5)) { R.hp -= n; wear(); } noise(p.x, p.z, 7, true); if (R.hp <= 0) { R.alive = false; G.taken[R.id] = G.t; setInst(R, false); } }
  else if (c.k === 'pick') { SFX.rustle(); if (gain('bacche', 2 + ((RND() * 2) | 0), R.x, R.z, 1.4)) { R.berries = false; G.taken[R.id] = G.t; setInst(R, false, true); } noise(p.x, p.z, 1.5, false); }
  else if (c.k === 'drink') { if (G.tut) G.tut.eat = 1; if (G.mode === 'storia') SF().drink = 1; SFX.drink(); p.thi = Math.min(100, p.thi + 22); floater(p.x, 2.2, p.z, '+sete', '#5fb0d9'); S.cd = .7; noise(p.x, p.z, 2, false); }
}
function setSpawn(tg) { if (!tg) return; const was = G.spawn; G.spawn = { x: tg.x + .9, z: tg.z + .9 }; if (!was || Math.hypot(was.x - G.spawn.x, was.z - G.spawn.z) > 1.5) toast('🛏️ Punto di rinascita impostato', '#9fd67a'); }
function sleep(tg) {
  if (tg && tg.hbed && !(G.safeH && G.safeH[tg.house.id])) { toast('Per dormirci barrica la casa: vai alla porta d\'ingresso e tocca Barrica', '#ffb48a'); return; }
  setSpawn(tg);
  if (nightW < .12) { toast('Dormi dal tramonto in poi. Il letto ora è il tuo punto di rinascita', '#c9c0aa'); save(); return; }
  // al chiuso (casa resa sicura) ti fermano solo gli zombie già dentro; fuori solo quelli molto vicini o che ti inseguono
  const safeIn = S.inside && G.safeH && G.safeH[S.inside.id];
  if (zs.some(z => { const d = Math.hypot(z.x - G.p.x, z.z - G.p.z); return safeIn ? houseAt(z.x, z.z) === S.inside : d < 5 || (z.state === 'chase' && d < 15); })) { toast('Uno zombie ti sta addosso: allontanalo prima di dormire', '#ff6a5a'); return; }
  if (G.mode === 'storia' && liaN() && !SF().liaFire && !S.cineL) { liaFire(liaN(), () => sleep(tg)); return; }
  if (G.mode === 'storia' && storyCh() && storyCh().id === 'fuori' && SF().liaFire && !SF().ferito && !S.cineL) { feritoEvent(() => sleep(tg)); return; }
  G.t = (Math.floor(G.t / CYC) + 1) * CYC + 5; G.p.hun = Math.max(0, G.p.hun - 20); G.p.thi = Math.max(0, G.p.thi - 25); G.p.hp = Math.min(100, G.p.hp + 30);
  while (zs.length) killZombie(zs[0], false);
  nightW = 0; S.heroAct = { n: 'wake', t: 2.2 }; toast('Ti svegli al mattino. Giorno ' + (Math.floor(G.t / CYC) + 1)); save();
}
const DUR = { cv: 1.2, cg: 1.6, cr: 1.8, force: 4, airdrop: 2.5, auto: 2.2, crate: 1.4, frigo: 1.4, credenza: 1.8, armadio: 2, comodino: 1.2, libreria: 1.6, lavabo: 1.2, garage: 1.8 };
function startSearch(c) {
  face(c.x, c.z); S.search = { c, t: 0, dur: (DUR[c.k] || 1.5) * (1 - .12 * sk('saccheggio')), nt: 0 }; SFX.rustle();
  noise(G.p.x, G.p.z, c.car ? 4 : 3, true);
  if (c.car && RND() < .15) { SFX.alarm(); SENSE.ping(c.x, c.z, 'allarme', 6); noise(c.x, c.z, 30, true); toast('ALLARME! Scappa o preparati', '#ff6a5a'); }
}
function cancelSearch(msg) { if (!S.search) return; S.search = null; bA.style.setProperty('--p', 0); if (msg) toast(msg); }
function roll(k) {
  const T2 = LOOT[k], out = [];
  if (RND() < T2.empty * (1 - .15 * sk('saccheggio'))) return out;
  for (const [id, a, b, ch] of T2.t) if (RND() < ch) addTo(out, id, pick(a, b), 6);
  bookDrops(k, out);
  return out;
}
function finishSearch(c) {
  S.search = null; bA.style.setProperty('--p', 0); S.hold = false; if (G.tut) G.tut.f = 1;
  if (c.force) { forceHouse(c.force); return; }
  if (c.barrH) { finishBarrHouse(c); return; }
  G.cont[c.id] = c.looted && RND() < .75 ? [] : roll(c.k);
  if (c.qItem && !count(c.qItem)) { G.cont[c.id].unshift({ id: c.qItem, n: 1 }); toast('📦 Eccolo: ' + IT[c.qItem].n, '#ffd36a'); }
  if (c.sealed) for (const s2 of roll(c.k)) addTo(G.cont[c.id], s2.id, s2.n, 6);
  if (isLocked(c)) { for (const s2 of roll(c.k)) addTo(G.cont[c.id], s2.id, s2.n, 6); if (!G.cont[c.id].length) G.cont[c.id] = roll(c.k); }
  if (c.depot) { G.cont[c.id] = [{ id: 'libro_fabbro', n: 1 }, { id: 'fucile', n: 1, d: 140 }, { id: 'munizioni', n: 14 }, { id: 'medkit', n: 2 }, { id: 'cibo', n: 4 }, { id: 'tanica', n: 1 }]; if (G.mode === 'storia') SF().proof = 1; } G.contT = G.contT || {}; G.contT[c.id] = G.t; G.loots++; gainXP(3, c.x, c.z); if (c.looted && !G.cont[c.id].length && !S.tipLoot) { S.tipLoot = 1; tipNote('Qualcuno è passato prima di te…', '#c9c0aa'); }
  if (c.mesh) c.mesh.geometry = GEO.crate[1];
  openCrate(c);
  if (!G.cont[c.id].length) { toast('Vuoto. Niente di utile.'); floater(c.x, 2, c.z, 'vuoto', '#a89f8a'); save(); return; }
  openContainer(c, 6); save();
}

/* ================= SOPRAVVISSUTI (fase 3) ================= */
const NAMES = ['Marco', 'Giulia', 'Luca', 'Sara', 'Paolo', 'Elena', 'Davide', 'Chiara', 'Andrea', 'Francesca', 'Matteo', 'Valentina', 'Stefano', 'Martina', 'Roberto', 'Alessia', 'Giorgio', 'Federica', 'Nicola', 'Ilaria', 'Tommaso', 'Rita', 'Bruno', 'Anna'];
const BANDIT_NAMES = ['Lo Sfregiato', 'Ratto', 'Il Corvo', 'Dente', 'Mastino', 'Il Muto', 'Vipera', 'Sciacallo'];
const NPC_KIND = TOON ? { guard: ['t_Character_Soldier', 't_Character_Soldier', 'q_Characters_Shaun'], civ: ['q_Characters_Lis', 'q_Characters_Sam', 'q_Characters_Shaun', 'q_Characters_Lis', 'q_Characters_Sam', 't_Character_Hazmat'], trait: ['q_Characters_Lis', 'q_Characters_Sam', 'q_Characters_Shaun'], bandit: ['t_Character_Enemy', 't_Character_Enemy', 'q_Characters_Shaun'] } : { civ: ['jody', 'survivor', 'leonard'], trait: ['jody', 'survivor', 'leonard'], bandit: ['gasmask'] };
const VAL = { legno: 1, pietra: 1, metallo: 2, stoffa: 1, chiodi: .4, bacche: 1, cibo: 3, acqua: 3, bende: 3, medkit: 9 };
const LINES = {
  hello: ['Calmo, calmo. Non sono uno di loro.', 'Un altro vivo! Pensavo di essere rimasto solo.', 'Abbassa l\'arma, per favore. Voglio solo parlare.', 'Ehi. Hai l\'aria di chi sa cavarsela.'],
  who_civ: ['Ero un infermiere. Adesso sono solo uno che scappa.', 'Cerco mia sorella, l\'ho persa al ponte quando è cominciato tutto.', 'Vivevo in questa zona. Non è rimasto niente di casa mia.', 'Facevo il meccanico. Le auto qui intorno le conosco tutte.'],
  who_trait: ['Io? Commerciante, più o meno. Tu invece hai una base, vero? Ben fornita?', 'Mi sono perso. Hai un posto sicuro? Con scorte, acqua, tutto quanto?', 'Ero con un gruppo, ma… è andata male. Tu da quanto tempo sopravvivi da solo?'],
  clue_trait: ['Continua a fissare il tuo zaino.', 'Gli spunta una lama dalla manica.', 'Ti fa troppe domande sulla tua base e sulle tue scorte.', 'Sorride, ma non ti guarda mai negli occhi.'],
  clue_civ: ['Gli tremano le mani: sembra solo spaventato.', 'Ha fame, si vede da come guarda il cibo.', 'Stringe una vecchia foto di famiglia.', 'Ha una benda sporca sul braccio, ma niente armi nascoste.'],
  clue_vague: ['Difficile capire cosa pensi.', 'Ti guarda in modo strano… o forse è solo stanco.']
};
const npcs = [];
const ZK = new Set(['hz1', 'hz2', 'zgirl', 'zcop', 'yaku', 'warzombie', 'q_Zombie_Basic', 'q_Zombie_Chubby', 'q_Zombie_Ribcage', 'q_Zombie_Arm']);
function tintModel(c, col) { const t = new T.Color(col); c.m.traverse(o => { if (o.isMesh) { const f = m => { const n = m.clone(); n.color.multiply(t); return n; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); } }); }
function npcModel(type, kind, r) {
  if (!ASSETS.ok) return null;
  if (kind && ASSETS.chars[kind]) { const c = makeMx(kind); if (TOON && type === 'bandit') tintModel(c, '#c89090'); return c; }
  const c = makeMx('survivor');
  tintModel(c, type === 'bandit' ? '#9a7070' : ['#a8b8ff', '#ffd8a8', '#c8ffc8', '#e0c8ff'][(r() * 4) | 0]);
  return c;
}
function spawnNpc(o) {
  if (o.id != null) { const ex = npcs.find(q => q.id === o.id); if (ex) return ex; }
  const r = rng(hi((o.x * 10) | 0, (o.z * 10) | 0, 7));
  let opts = (NPC_KIND[o.type] || []).filter(k => ASSETS.chars[k]);
  if (o.type === 'civ' && o.name && !o.kind && TOON) { const fem = FEM.has(o.name), o2 = opts.filter(k => (k === 'q_Characters_Lis') === fem); if (o2.length) opts = o2; } // il modello corrisponde al nome
  const kind = o.kind || (opts.length ? opts[(r() * opts.length) | 0] : null);
  const c = npcModel(o.type, kind, r); if (!c) return null;
  if (o.weapon) attachWeapon(c, o.weapon);
  const lab = document.createElement('div'); lab.className = 'nl'; $('fx').appendChild(lab);
  const n = Object.assign({ isNpc: true, hp: o.type === 'bandit' ? 70 : 80, max: 80, rot: r() * 6.28, cd: 0, atkT: 0, c, lab, kind, mode: 'follow', inv: [] }, o);
  if (!n.inv.length && n.type !== 'bandit') { const pool = ['bende', 'acqua', 'cibo', 'chiodi', 'medkit', 'stoffa', 'metallo']; for (let i = 0; i < 2 + ((r() * 2) | 0); i++) { const id = pool[(r() * pool.length) | 0]; if (!n.inv.find(s => s.id === id)) n.inv.push({ id, n: id === 'chiodi' ? 6 : id === 'medkit' ? 1 : 2 }); } }
  playA(c, o.sit && c.acts.sit ? 'sit' : 'idle'); c.g.position.set(n.x, 0, n.z);
  npcs.push(n); return n;
}
function removeNpc(n) { scene.remove(n.c.g); n.lab.remove(); const i = npcs.indexOf(n); if (i >= 0) npcs.splice(i, 1); }
function genEncounter(ch, cx, cz, ok, occ) {
  const er = rng(hi(cx, cz, G.seed + 99)), roll = er();
  if (cx === 0 && cz === 0) return;
  const pickType = () => er() < .62 ? 'civ' : 'bandit';
  const id0 = cx + ',' + cz + ',n';
  if (roll < .05 && ch.biome !== 'lake') {
    for (let t = 0; t < 10; t++) {
      const x = ch.ox + (er() - .5) * (CS - 10), z = ch.oz + (er() - .5) * (CS - 10); if (!ok(x, z, 3.5)) continue;
      occ.push({ x, z, hx: 3.5 });
      const type = pickType(), n = type === 'bandit' ? 2 : 1 + (er() < .35 ? 1 : 0);
      const fm = new T.Mesh(GEO.falo, VM); fm.position.set(x, 0, z); ch.group.add(fm);
      const fl = new T.Mesh(Co(.3, .9, 6), new T.MeshBasicMaterial({ color: '#ff8a2a' })); fl.position.set(x, .6, z); ch.group.add(fl);
      const tent = merge([part(Cy(1.2, 1.2, 2.4, 3), type === 'bandit' ? '#5a5a48' : '#9c8a5c', 0, .6, 0, 0, 0, PI / 2, 1, 1, .9)]); const tm = new T.Mesh(tent, VM); tm.position.set(x + 2.4, 0, z - 1); tm.rotation.y = er() * 6; tm.castShadow = true; ch.group.add(tm); ch.disp.push(tent);
      ch.col.push({ t: 'c', x: x + 2.4, z: z - 1, r: 1 });
      for (let k = 0; k < n; k++) {
        const id = id0 + k; if (G.npcGone[id] || npcs.some(q => q.id === id)) continue;
        const a = k * 2.4 + er(), nx = x + Math.cos(a) * 1.6, nz = z + Math.sin(a) * 1.6;
        spawnNpc({ id, chunk: cx + ',' + cz, type, name: type === 'bandit' ? BANDIT_NAMES[(er() * BANDIT_NAMES.length) | 0] : NAMES[(er() * NAMES.length) | 0], x: nx, z: nz, hx: x, hz: z, sit: true, weapon: type === 'bandit' ? (er() < .5 ? 'chiodata' : 'mazza') : (er() < .5 ? 'ascia' : null) });
      }
      return;
    }
  } else if (roll < .075 && (roadX(cx, cz) || roadZ(cx, cz))) {
    const id = id0 + 'w'; if (G.npcGone[id] || npcs.some(q => q.id === id)) return;
    const type = pickType(), along = roadX(cx, cz), x = along ? ch.ox + (er() - .5) * 20 : ch.ox + 2, z = along ? ch.oz + 2 : ch.oz + (er() - .5) * 20;
    spawnNpc({ id, chunk: cx + ',' + cz, type, name: type === 'bandit' ? BANDIT_NAMES[(er() * BANDIT_NAMES.length) | 0] : NAMES[(er() * NAMES.length) | 0], x, z, hx: x, hz: z, roam: 1, weapon: type === 'bandit' ? 'mazza' : null });
  }
}
function npcSees(n, d, night, hidden) {
  let range = (night ? 8 : 14) * (S.sneak ? .55 : 1); if (hidden) return false;
  if (houseAt(n.x, n.z) !== S.inside && d > 2.5) return false;
  return d < range && (Math.abs(angDiff(Math.atan2(G.p.x - n.x, G.p.z - n.z), n.rot)) < 1.3 || d < 3);
}
function npcHit(n, dmg, byPlayer) {
  if (n.type === 'guard') { if (byPlayer) floater(n.x, 2.3, n.z, 'Ehi! Giù le mani!', '#ffb48a'); return; }
  if (n.follow && !byPlayer) dmg *= .6;
  n.hp -= dmg; n.hit = .2; floater(n.x, 2.3, n.z, '-' + Math.round(dmg), '#ffb48a');
  if ((byPlayer || n.type === 'bandit') && n.type === 'bandit') npcs.forEach(q => { if (q.type === 'bandit' && Math.hypot(q.x - n.x, q.z - n.z) < 14) { q.hostile = true; q.sit = false; q.paid = false; if (q.mount) raidDismount(q); } });
  if (byPlayer && !n.hostile && !n.stealing) { n.hostile = true; n.follow = false; if (n.type !== 'bandit') toast(n.name + ' ora è ostile!', '#ff6a5a'); }
  if (n.down != null) { if (byPlayer) n.down -= 5; return; }
  if (n.lia) { if (n.hp < 25) n.hp = 60; return; }
  if (n.hp <= 0 && n.follow && !byPlayer) { downNpc(n); return; }
  if (n.hp <= 0) { if (byPlayer) gainXP(n.type === 'bandit' ? 15 : 6, n.x, n.z); npcDie(n); }
}
function npcDie(n) {
  n.dead = true; G.npcGone[n.id] = 1; n.lab.remove(); npcs.splice(npcs.indexOf(n), 1);
  if (n.follow) toast(n.name + ' è morto.', '#ff6a5a');
  const id = 'npc' + n.id;
  const loot = roll(n.type === 'bandit' ? 'bandit' : 'npc'); for (const s of n.inv) addTo(loot, s.id, s.n, 8); for (const k of [bagT(n), bagP(n)]) { for (const s of G.cont[k] || []) if (s) loot.push(Object.assign({}, s)); delete G.cont[k]; }
  if (G.fav && G.fav.id === n.id) { G.fav = null; favorClear(); toast(n.name + ' è morto: il favore non serve più', '#ff6a5a'); } if (n.weapon && RND() < .6) addTo(loot, n.weapon, 1, 8);
  G.cont[id] = loot; playA(n.c, 'die', .15, true);
  corpses.push({ z: { m: n.c, x: n.x, z: n.z }, t: 180, c: { id, k: n.type === 'bandit' ? 'bandit' : 'npc', x: n.x, z: n.z, ix: n.x, iz: n.z, corpse: 1 } });
  saveFollowers();
}
function betray(n) {
  n.follow = false; n.stealing = true; n.betrayT = null;
  const slots = G.inv.map((s, i) => s ? i : -1).filter(i => i >= 0).sort(() => RND() - .5).slice(0, 2);
  const names = [];
  for (const i of slots) { const s = G.inv[i]; n.inv.push({ id: s.id, n: s.n, d: s.d }); names.push(IT[s.id].n.toLowerCase()); G.inv[i] = null; }
  toast(names.length ? `${n.name} ti ha derubato (${names.join(', ')}) ed è scappato!` : `${n.name} ha provato a derubarti ed è scappato!`, '#ff6a5a');
  floater(n.x, 2.4, n.z, 'Grazie per le provviste!', '#ff6a5a'); hotSig = ''; saveFollowers(); save();
}
const followers = () => npcs.filter(n => n.follow);
function saveFollowers() { if (G) G.followers = followers().map(n => ({ id: n.id, type: n.type, name: n.name, kind: n.kind, hp: Math.max(1, n.hp), max: n.max, weapon: n.weapon, mode: n.mode, betrayT: n.betrayT, inv: n.inv, mor: n.mor, miss: n.miss, lastMeal: n.lastMeal, lia: n.lia, freeUntil: n.freeUntil, rar: n.rar, lvl: n.lvl, xp: n.xp, work: n.work })); }
function updateNpcs(dt, night, hidden) {
  S.hiddenNow = hidden; const p = G.p, bench = builds.find(b => b.k === 'banco');
  let bf = null, bw = null;
  for (let i = npcs.length - 1; i >= 0; i--) {
    const n = npcs[i], dx = p.x - n.x, dz = p.z - n.z, d = Math.hypot(dx, dz); n.d = d; n.cd -= dt; n.hit = (n.hit || 0) - dt;
    if (n.ride) continue;
    if (n.mount) { n.x = n.mount.x; n.z = n.mount.z; n.rot = n.mount.rot; playA(n.c, 'pick', .3); continue; }
    if (n.down != null) { n.down -= dt; if (n.down <= 0) { n.down = null; npcDie(n); } continue; }
    if (d > 60 && !n.follow && !(n.raid && RAID)) { if (n.stealing) G.npcGone[n.id] = 1; removeNpc(n); continue; }
    let tx = null, tz = null, sp = 0, st = n.sit ? 'sit' : 'idle';
    let zt = null, zd = n.follow ? 9 : 6; for (const z of zs) { const q = Math.hypot(z.x - n.x, z.z - n.z); if (q < zd) { zd = q; zt = z; } }
    if (n.stealing) { const k = 1 / (d || 1); tx = n.x - dx * k * 5; tz = n.z - dz * k * 5; sp = 4.8; st = 'run'; }
    else if (n.type === 'bandit' && n.hostile) {
      n.sit = false; let fo = null, fd = d - .8; for (const q of npcs) if (q.follow && q.down == null && !q.ride) { const qd = Math.hypot(q.x - n.x, q.z - n.z); if (qd < fd) { fd = qd; fo = q; } }
      if (fo) { tx = fo.x; tz = fo.z; sp = fd > 1.6 ? 4.2 : 0; st = sp ? 'run' : 'idle'; if (fd < 1.7) { n.rot = Math.atan2(fo.x - n.x, fo.z - n.z); if (n.cd <= 0) { n.cd = 1.1; n.atkT = .5; playA(n.c, 'attack', .08, true, true); fo.hp -= 10; fo.hit = .2; floater(fo.x, 2.3, fo.z, '-10', '#ff9a8a'); if (fo.hp <= 0) downNpc(fo); } } }
      else { tx = p.x; tz = p.z; sp = d > 2 ? 4.2 : 0; st = sp ? 'run' : 'idle'; }
      if (!fo && d < 1.6) { n.rot = Math.atan2(dx, dz); if (n.cd <= 0) { n.cd = 1; n.atkT = .5; playA(n.c, 'attack', .08, true, true); n.c.acts.attack && (n.c.acts.attack.timeScale = 2.2); const dmg = Math.round(12 * takenMul()); p.hp -= dmg; S.hurt = .3; SFX.hurt(); floater(p.x, 2.2, p.z, '-' + dmg, '#ff6a5a'); cancelSearch(); noise(p.x, p.z, 6, false); } }
    } else if (n.type === 'bandit' && !n.paid) {
      if (!n.alert && npcSees(n, d, night, hidden)) { n.alert = true; n.sit = false; floater(n.x, 2.5, n.z, '!', '#ff6a5a'); if (n.favGuard) npcs.forEach(q => { if (q.favGuard) { q.hostile = true; q.sit = false; } }); }
      if (n.alert) { if (d > 3.2) { tx = p.x; tz = p.z; sp = 3.2; st = 'walk'; } else if (!n.demanded) { n.demanded = true; S.hold = false; openDialog(n, 'demand'); } }
      else if (n.travel) { tx = n.x + n.travel.dx * 3; tz = n.z + n.travel.dz * 3; sp = 1.6; st = 'walk'; }
    } else if (n.paid) { if (n.raid && RAID) { const v = raidHome(n); tx = v.x; tz = v.z; sp = 2.6; st = 'walk'; if (Math.hypot(v.x - n.x, v.z - n.z) < 1.6) raidBoard(n); } else { tx = n.hx + 30; tz = n.hz + 30; sp = 2; st = 'walk'; } }
    else if (n.follow && !n.lia_off && (bf = npcs.find(q => q.type === 'bandit' && q.hostile && !q.mount && q.hp > 0 && Math.hypot(q.x - n.x, q.z - n.z) < 16))) {
      // i compagni difendono il gruppo dai banditi
      const bd2 = Math.hypot(bf.x - n.x, bf.z - n.z); n.sit = false; tx = bf.x; tz = bf.z; sp = bd2 > 1.5 ? 4.4 : 0; st = sp ? 'run' : 'idle';
      if (bd2 < 1.7 && n.cd <= 0) { n.cd = .95; n.atkT = .5; playA(n.c, 'attack', .08, true, true); n.c.acts.attack && (n.c.acts.attack.timeScale = 2.4); n.rot = Math.atan2(bf.x - n.x, bf.z - n.z); npcHit(bf, (n.weapon ? 18 : 10) * ({ cacciatore: 1.4, poliziotto: 1.3 }[bio(n).job.k] || 1), false); SFX.hit(false); }
    } else if (n.follow && (bw = npcs.find(q => q.type === 'bandit' && q.alert && !q.paid && !q.hostile && Math.hypot(q.x - p.x, q.z - p.z) < 10))) {
      // banditi che minacciano: i compagni si mettono al tuo fianco, pronti
      const sx = p.x + (bw.z - p.z) * .25 * (n.id.length % 2 ? 1 : -1), sz = p.z - (bw.x - p.x) * .25 * (n.id.length % 2 ? 1 : -1), sd = Math.hypot(sx - n.x, sz - n.z); if (sd > .8) { tx = sx; tz = sz; sp = 4.2; st = 'run'; } n.rot = Math.atan2(bw.x - n.x, bw.z - n.z);
      if (!n.warned) { n.warned = 1; floater(n.x, 2.5, n.z, n.lia ? 'Stammi vicino!' : 'Ci sono io', '#9fd67a'); }
    }
    else if (zt && (n.follow || zd < 4)) {
      n.sit = false; tx = zt.x; tz = zt.z; sp = zd > 1.4 ? 3.8 : 0; st = sp ? 'run' : 'idle';
      if (zd < 1.6 && n.cd <= 0) { n.cd = .9; n.atkT = .5; playA(n.c, 'attack', .08, true, true); n.c.acts.attack && (n.c.acts.attack.timeScale = 2.4); n.rot = Math.atan2(zt.x - n.x, zt.z - n.z); zt.hp -= (n.weapon ? 20 : 11) * (n.follow ? ({ cacciatore: 1.5, poliziotto: 1.25 }[bio(n).job.k] || 1) : 1); zt.hit = .18; if (zt.state !== 'chase') { zt.state = 'inv'; zt.tx = n.x; zt.tz = n.z; } noise(n.x, n.z, 5, false); if (zt.hp <= 0) killZombie(zt, false, true); }
    } else if (n.follow) {
      n.sit = false;
      const goal = n.mode === 'com' && G.com ? comGoal(n) : n.mode === 'base' && bench ? { x: bench.x + 1.5, z: bench.z + 1.5 } : n.mode === 'wait' ? { x: n.wx, z: n.wz } : null;
      if (goal) { const gd = Math.hypot(goal.x - n.x, goal.z - n.z); if (gd > 1) { tx = goal.x; tz = goal.z; sp = gd > 6 ? 4.4 : 2.4; st = sp > 3 ? 'run' : 'walk'; } }
      else if (d > 2.8) { tx = p.x - dx / d * 2; tz = p.z - dz / d * 2; sp = d > 7 ? 4.6 : 2.8; st = sp > 3 ? 'run' : 'walk'; if (d > 30) { n.x = p.x - 2; n.z = p.z - 2; }
        // entra ed esce dalle case passando dalla porta, non attraverso i muri
        const hP = S.inside || houseAt(p.x, p.z), hN = houseAt(n.x, n.z);
        if (hP && hP !== hN && !n.lia || (hP && hP !== hN && n.lia && !n.thru)) { // tu sei in casa: fanno la guardia fuori dalla porta
          let bd3 = 1e9, dr3 = null; for (const q of hP.doors || []) { const qq = Math.hypot(q.ox - n.x, q.oz - n.z); if (qq < bd3) { bd3 = qq; dr3 = q; } }
          if (dr3) { const ox2 = dr3.ox + (dr3.ox - dr3.ix) * .8, oz2 = dr3.oz + (dr3.oz - dr3.ix * 0 - dr3.iz) * .8, k2 = followers().indexOf(n); tx = ox2 + (k2 % 2 ? 1.2 : -1.2) * (Math.abs(dr3.oz - dr3.iz) > .5 ? 1 : 0); tz = oz2 + (k2 % 2 ? 1.2 : -1.2) * (Math.abs(dr3.ox - dr3.ix) > .5 ? 1 : 0); if (Math.hypot(tx - n.x, tz - n.z) < .6) { sp = 0; st = 'idle'; } n.stk = 0; n.guardDoor = 1; }
        } else if (hP !== hN) { const H = hN || hP, inN = hN === H; let bd2 = 1e9, dr = null; for (const q of H.doors || []) { const qq = Math.hypot((inN ? q.ix : q.ox) - n.x, (inN ? q.iz : q.oz) - n.z); if (qq < bd2) { bd2 = qq; dr = q; } }
          if (dr) { const ax = inN ? dr.ix : dr.ox, az = inN ? dr.iz : dr.oz, bx = inN ? dr.ox : dr.ix, bz = inN ? dr.oz : dr.iz; if (Math.hypot(ax - n.x, az - n.z) > .7 && !n.thru) { tx = ax; tz = az; } else { n.thru = 1; tx = bx; tz = bz; } } } else n.thru = 0;
        // bloccato da qualche parte: ti raggiunge alle spalle
        if (n.guardDoor && !(hP && hP !== hN)) n.guardDoor = 0;
        n.stk = n.guardDoor ? 0 : (n.pd != null && n.pd - d < dt * .5) ? (n.stk || 0) + dt : Math.max(0, (n.stk || 0) - dt); n.pd = d;
        if (n.stk > 2.5) { n.stk = 0; n.thru = 0; const bx2 = p.x - Math.sin(p.rot) * 1.6, bz2 = p.z - Math.cos(p.rot) * 1.6; if (!blockedAt(bx2, bz2, .35) && houseAt(bx2, bz2) === hP) { n.x = bx2; n.z = bz2; } else { n.x = p.x + .8; n.z = p.z + .8; } } }
      else { n.pd = null; n.stk = 0; n.thru = 0; }
      if (n.betrayT != null) { n.betrayT -= dt; if (n.betrayT <= 0 || (p.hp < 40 && zs.some(z => z.state === 'chase'))) betray(n); }
    } else {
      if (d < 7) { n.rot += angDiff(Math.atan2(dx, dz), n.rot) * Math.min(1, dt * 3); if (n.sit && d < 4) n.sit = false; }
      else if (n.travel) { tx = n.x + n.travel.dx * 3; tz = n.z + n.travel.dz * 3; sp = 1.5; st = 'walk'; }
      else if (n.roam) { n.wa = n.wa ?? RND() * 6.28; if (RND() < dt * .3) n.wa += (RND() - .5) * 2; tx = n.x + Math.sin(n.wa); tz = n.z + Math.cos(n.wa); if (Math.hypot(n.x - n.hx, n.z - n.hz) > 12) { tx = n.hx; tz = n.hz; } sp = 1.2; st = 'walk'; }
    }
    if (tx != null && sp > 0) { const vx = tx - n.x, vz = tz - n.z, vd = Math.hypot(vx, vz); if (vd > .2) { n.x += vx / vd * sp * dt; n.z += vz / vd * sp * dt; n.rot += angDiff(Math.atan2(vx, vz), n.rot) * Math.min(1, dt * 8); } }
    collide(n, .35, false);
    const pd = Math.hypot(n.x - p.x, n.z - p.z); if (pd < .75 && pd > .01) { n.x += (n.x - p.x) / pd * (.75 - pd); n.z += (n.z - p.z) / pd * (.75 - pd); }
    n.atkT -= dt; if (n.atkT <= 0) { const ps = st === 'idle' ? npcPose(n) : null; playA(n.c, ps && n.c.acts[ps] ? ps : n.c.acts[st] ? st : 'idle', .25); }
  }
}
function animNpcs(dt) {
  for (const n of npcs) {
    n.c.g.position.set(n.x, n.mount ? .92 : n.hit > 0 ? .1 : 0, n.z); n.c.g.rotation.y = n.rot;
    if (n.d < 45) n.c.mixer.update(dt);
    const show = n.d < 14 && !S.paused && !n.ride && !(S.inside && houseAt(n.x, n.z) !== S.inside);
    if (show) {
      const col = n.hostile || n.stealing ? '#ff6a5a' : n.lia ? '#ffb0cc' : n.follow ? '#9fd67a' : n.type === 'bandit' && n.alert ? '#ffb48a' : '#efe6d2';
      const txt = n.name + (n.follow ? ' ★' : '');
      if (n.lab.textContent !== txt) n.lab.textContent = txt; n.lab.style.color = col;
      const [x, y, vis] = toScreen(n.x, 2.25, n.z); n.lab.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; n.lab.style.display = vis ? '' : 'none';
    } else n.lab.style.display = 'none';
  }
}
/* --- dialoghi --- */
let DLG = null;
/* ===== DIALOGHI DA GIOCO: inquadratura, ritratto 3D, testo che si scrive, risposte con icone ===== */
const OPT_ICON = t2 => /recluta|unisciti|vieni con me|seguimi|con noi/i.test(t2) ? '🤝' : /scambi|baratt|compra|vendi|zaino|commerci/i.test(t2) ? '🎒' : /ciao|arrivederci|chiudi|addio|niente|annulla|lascia|basta|^ok$|^…$|grazie/i.test(t2) ? '👋' : /attacc|minacc|ruba|uccid/i.test(t2) ? '⚔️' : /monta|smonta|versa|travasa|guida|bagagliaio/i.test(t2) ? '🔧' : /\?\s*$/.test(t2) ? '💬' : '▸';
let PORT = null, DLG_BAN = null;
const HF_PORTS = [[/\bLia\b/, 'lia'], [/Guardia Tommaso|^Tommaso/, 'tommaso'], [/\bCapo\b/, 'capo'], [/\bNico\b/, 'nico'], [/\bKevin\b/, 'kevin'], [/\bBruno\b/, 'bruno']];
function hfPortKey(n, t) { if (n) { if (n.lia) return 'lia'; const ID = { roccaGuardia: 'tommaso', roccaCapo: 'capo', nico: 'nico', bruno: 'bruno', kevin: 'kevin' }; return ID[n.id] || null; } if (!t) return null; for (const [re, k] of HF_PORTS) if (re.test(t)) return k; return null; }
const HF_CHAP = { fuori: 1, patente: 2, ruote: 3, porto: 4, gente: 4, registro: 5, palude: 6, kronos: 7, deposito: 7, ritorno: 8 };
function portModel(n) {
  if (!n || !n.kind || !ASSETS.chars[n.kind]) return false;
  if (!PORT) { const canvas = $('dCv'), r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(96, 112, false); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping;
    const sc = new T.Scene(); sc.add(new T.HemisphereLight(L('#fff3dc'), L('#3a4a2a'), 1)); const dl = new T.DirectionalLight(L('#fff1d6'), 1.5); dl.position.set(1.5, 3, 3); sc.add(dl);
    const cm = new T.PerspectiveCamera(26, 96 / 112, .1, 20); PORT = { r, sc, cm, c: null, id: null }; }
  if (PORT.id !== n.id) { if (PORT.c) PORT.sc.remove(PORT.c.g); PORT.c = makeMx(n.kind, PORT.sc); playA(PORT.c, PORT.c.acts.talk2 ? 'talk2' : PORT.c.acts.talk ? 'talk' : 'idle'); PORT.id = n.id; if (n.lia) liaScarf({ c: PORT.c }); attachWeapon && n.weapon && attachWeapon(PORT.c, n.weapon);
    PORT.c.m.updateMatrixWorld(true); const b = new T.Box3().setFromObject(PORT.c.m), hgt = b.max.y; PORT.cm.position.set(.3, hgt * .8, 1.75); PORT.cm.lookAt(0, hgt * .74, 0); PORT.c.g.rotation.y = .35; }
  return true;
}
function dlgFrame(n, text, opts, title, tag, emo) {
  { const e = $('toast'); if (e) { e.style.opacity = 0; clearTimeout(toast.h); } } // niente scritte sovrapposte al dialogo
  const fresh = !DLG; DLG = { n, opts, a: fresh ? null : DLG.a, tw: { s: text, i: 0 } };
  $('dName').textContent = title; $('dTag').textContent = tag;
  const pk = SMOOTH && hfPortKey(n, title), ban = DLG_BAN; DLG_BAN = null; $('dBan').hidden = !ban; if (ban) $('dBan').src = ban; $('dlg').querySelector('.dlg').classList.toggle('ban', !!ban);
  $('dImg').hidden = !pk; if (pk) $('dImg').src = HFD + 'port/' + pk + '.jpg';
  const hasP = !pk && n && portModel(n); $('dCv').hidden = !hasP; $('dEmo').hidden = !!hasP || !!pk; $('dEmo').innerHTML = ZICO.svg(ZICO.EM[(emo || '❔').replace('\uFE0F', '')] || 'question');
  let tr = ''; if (n && n.lia) tr = '❤'.repeat(Math.min(5, 1 + (SF().liaTalk || 0))); else if (n && n.follow) tr = '❤'.repeat(Math.max(1, Math.round((n.mor ?? 70) / 20))); else if (n) { const m = Math.max(1, Math.min(5, (mem(n).talks || 0) + (mem(n).fed ? 2 : 0))); tr = '●'.repeat(m) + '○'.repeat(5 - m); }
  $('dTrust').textContent = tr; $('dTrust').title = n && n.follow ? 'Morale' : 'Fiducia'; $('dTrust').className = 'dtrust' + (n && (n.follow || n.lia) ? ' love' : '');
  $('dText').textContent = ''; $('dlg').classList.remove('done');
  $('dOpts').innerHTML = opts.map((o, i) => { const m = /^(\p{Extended_Pictographic}\uFE0F?)\s*/u.exec(o.t), ic = m ? m[1] : OPT_ICON(o.t), tx = m ? o.t.slice(m[0].length) : o.t; return `<button class="dob ${o.cls || ''}" data-i="${i}" ${o.dis ? 'disabled' : ''}><i>${ic}</i><span>${tx}</span></button>`; }).join('');
  $('dlg').hidden = false; S.paused = true; if (n && n.c) document.body.classList.add('cine');
}
function dlgShow(n, text, opts) {
  const jk = n.follow && !n.lia ? bio(n).job.k : ''; dlgFrame(n, text, opts, n.name, n.follow ? (n.lia ? 'Compagna' : 'Nel tuo gruppo' + (jk ? ' · ' + jk[0].toUpperCase() + jk.slice(1) : '')) : n.type === 'bandit' ? 'Bandito' : FEM.has(n.name) ? 'Sopravvissuta' : 'Sopravvissuto');
  if ((n.c.acts.talk2 || n.c.acts.talk) && !n.hostile) playA(n.c, n.c.acts.talk2 ? 'talk2' : 'talk', .2);
}
function sysDlg(title, tag, text, opts) { const m = /^(\p{Extended_Pictographic}️?)\s*/u.exec(title); dlgFrame(null, text, opts.map(([t2, f2, cls]) => ({ t: t2, f: f2, cls })), m ? title.slice(m[0].length) : title, tag, m ? m[1] : '📜'); }
function dlgClose() { $('dlg').hidden = true; S.paused = false; DLG = null; hotSig = ''; if (!S.cineL) document.body.classList.remove('cine'); save(); }
function voicePitch(n) { if (n.vp) return n.vp; let h = 0; for (const c of n.name || '') h = (h * 31 + c.charCodeAt(0)) % 997; const f = n.lia || FEM.has(n.name) ? 230 : n.type === 'bandit' ? 105 : 125; return n.vp = n.lia ? 260 : f * (.88 + (h % 25) / 100); }
/* voci anche nei sottotitoli delle scene (intro, falò, ecc.) */
let BAB = null;
function babble(who, text) { if (!text) { BAB = null; return; } const n = who && typeof who === 'object' ? who : npcs.find(m => m.name === who); const pitch = n ? voicePitch(n) : who === 'Lia' ? 260 : who === 'Tu' ? 140 : FEM.has(who) ? 225 : 120; BAB = { s: text, i: 0, vt: 0, pitch }; }
function babTick(dt) { if (!BAB || !SFX.voice) return; const k0 = BAB.i | 0; BAB.i += dt * 55; BAB.vt -= dt; const k1 = Math.min(BAB.s.length, BAB.i | 0); if (k1 >= BAB.s.length) { BAB = null; return; } if (BAB.vt <= 0 && /[a-zàèéìòù]/i.test(BAB.s.slice(k0, k1 + 1))) { const v = (BAB.s.slice(k1, k1 + 4).match(/[aeiouàèéìòù]/i) || ['a'])[0].normalize('NFD')[0].toLowerCase(); SFX.voice(BAB.pitch, v); BAB.vt = .085 + Math.random() * .04; } }
function dlgTick(dt) {
  if (!DLG || !DLG.tw) return; const T2 = DLG.tw; T2.vt = (T2.vt || 0) - dt;
  if (T2.i < T2.s.length) { const k0 = T2.i | 0; T2.i = Math.min(T2.s.length, T2.i + dt * 55); const k1 = T2.i | 0; if (k1 !== k0) { $('dText').textContent = T2.s.slice(0, k1); if (DLG.n && SFX.voice) { const seg = T2.s.slice(k0, k1); if (T2.vt <= 0 && /[a-zàèéìòù]/i.test(seg)) { const v = (T2.s.slice(k1 - 1, k1 + 3).match(/[aeiouàèéìòù]/i) || ['a'])[0].normalize('NFD')[0].toLowerCase(); SFX.voice(voicePitch(DLG.n), v); T2.vt = .085 + Math.random() * .04; } } else if (((k1 / 4) | 0) !== ((k0 / 4) | 0) && SFX.tick) SFX.tick(); } if (T2.i >= T2.s.length) $('dlg').classList.add('done'); }
  if (PORT && DLG.n && !$('dCv').hidden) { PORT.c.mixer.update(dt); PORT.r.render(PORT.sc, PORT.cm); }
}
$('dlg').addEventListener('pointerdown', e => { if (e.target.closest('button') || !DLG || !DLG.tw) return; DLG.tw.i = DLG.tw.s.length; $('dText').textContent = DLG.tw.s; $('dlg').classList.add('done'); });
$('dOpts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !DLG) return; DLG.opts[+b.dataset.i].f(); });
const pickLine = a => a[(RND() * a.length) | 0];
/* ===== RITRATTI DEI COMPAGNI: tocchi il ritratto per parlarci ===== */
let partySig = '';
function partyHUD() {
  const el = $('party'); if (!el || !G) return; const fs = followers();
  const sig = fs.map(n => n.id + ':' + Math.round(n.hp / (n.max || 80) * 20) + ':' + (n.down != null ? 1 : 0) + ':' + Math.round((n.mor ?? 70) / 20)).join('|');
  if (sig === partySig) return; partySig = sig;
  el.innerHTML = fs.map(n => { const hp = Math.max(0, n.hp / (n.max || 80)), down = n.down != null, col = n.lia ? '#ff8fb5' : '#7ad04a';
    return `<button class="pp${down ? ' down' : ''}" data-id="${n.id}" style="--hp:${(hp * 100).toFixed(0)}%;--c:${col}" aria-label="${n.name}"><b>${down ? '🩹' : n.name[0]}</b><small>${n.name}</small></button>`; }).join('');
}
$('party').addEventListener('click', e => { const b = e.target.closest('.pp'); if (!b || !G || S.paused) return; const n = npcs.find(q => q.id === b.dataset.id); if (!n) return; if (n.down != null) { toast(Math.hypot(n.x - G.p.x, n.z - G.p.z) < 2.5 ? 'Usa il tasto azione per rialzarlo' : n.name + ' è a terra: raggiungilo e rialzalo con le bende!', '#ff6a5a'); return; } SFX.click && SFX.click(); openDialog(n); });
function openDialog(n, mode) {
  if (n && !n.follow) { const M2 = mem(n); M2.talks = Math.min(5, (M2.talks || 0) + 1); }
  n.rot = Math.atan2(G.p.x - n.x, G.p.z - n.z);
  if (mode === 'demand') {
    return dlgShow(n, 'Fermo lì. Metà del tuo cibo e della tua acqua, e nessuno si fa male.', [
      { t: 'Paga', f: () => { for (const k of ['cibo', 'acqua', 'bacche']) { const c = count(k); if (c) take(k, Math.ceil(c / 2)); } npcs.filter(q => q.type === 'bandit' && Math.hypot(q.x - n.x, q.z - n.z) < 10).forEach(q => { q.paid = true; q.alert = false; }); dlgShow(n, 'Bravo. Ora sparisci, prima che cambi idea.', [{ t: 'Vai', f: dlgClose }]); } },
      { t: 'Rifiuta e combatti', cls: 'red', f: () => { npcs.filter(q => q.type === 'bandit' && Math.hypot(q.x - n.x, q.z - n.z) < 12).forEach(q => { q.hostile = true; q.sit = false; }); dlgClose(); toast('Preparati a combattere!', '#ff6a5a'); } }
    ]);
  }
  if (n.type === 'bandit') return dlgShow(n, n.paid ? 'Hai già pagato. Ora sparisci, prima che cambi idea.' : 'Cosa guardi? Fila via.', [{ t: 'Vattene', f: dlgClose }, { t: 'Attaccali', cls: 'red', f: () => { npcs.filter(q => q.type === 'bandit' && Math.hypot(q.x - n.x, q.z - n.z) < 14).forEach(q => { q.hostile = true; q.sit = false; q.paid = false; }); dlgClose(); toast('Preparati a combattere!', '#ff6a5a'); } }]);
  if (n.lia && n.follow) return liaMenu(n);
  if (n.follow) return followerMenu(n);
  if (n.type === 'guard') return guardTalk(n);
  if (false) return dlgShow(n, n.id === 'roccaCapo' ? 'Sei ancora qui? Sparisci, prima che cambi idea.' : (G.mode === 'estrema' ? 'Mi dispiace, amico. Non posso aiutarti. Il Capo ci guarda.' : 'Shh! Non farti vedere con me. Le pile le trovi nei distributori, nelle ferramenta e sugli zombie.'), [{ t: 'Ciao', f: dlgClose }]);
  greet(n);
}
function tradeMenu(n) {
  const mats = ['legno', 'pietra', 'metallo', 'stoffa', 'chiodi', 'cibo', 'acqua', 'bacche'].filter(k => count(k) > 0).sort((a, b) => count(b) * VAL[b] - count(a) * VAL[a]);
  const opts = n.inv.map((s, i) => {
    const val = (VAL[s.id] || 3) * 1, want = mats.find(k => k !== s.id && count(k) >= Math.ceil(val / VAL[k])) || null, q = want ? Math.ceil(val / VAL[want]) : 0;
    const card = (id, k) => `<span class="tri">${ico(id)}<b>×${k}</b></span>`;
    return { cls: 'trade', t: want ? `<span class="trr">${card(s.id, 1)}<em>⇄</em>${card(want, q)}</span><small>Ricevi ${IT[s.id].n.toLowerCase()} · dai ${q} ${IT[want].n.toLowerCase()}</small>` : `<span class="trr">${card(s.id, 1)}<em>⇄</em><span class="tri none">?</span></span><small>${IT[s.id].n}: non hai niente da dare in cambio</small>`, dis: !want, f: () => {
      if (addItem(s.id, 1)) { toast('Inventario pieno', '#ff6a5a'); return; }
      take(want, q); s.n--; if (!s.n) n.inv.splice(i, 1); toast('Scambio fatto'); tradeMenu(n);
    } };
  });
  opts.push({ t: 'Basta così', f: () => talkMenu(n, 'Torna quando vuoi.') });
  dlgShow(n, n.inv.length ? 'Ecco cosa posso darti.' : 'Non mi è rimasto niente.', opts);
}

/* ================= INPUT ================= */
const joy = $('joy'), knob = joy.firstChild, bA = $('bAct'), jLock = $('jLock'); let jid = null, jc = { x: 0, y: 0 }, camId = null, camX = 0, camY = 0, jLockArm = false;
const jHome = () => { joy.style.left = ''; joy.style.top = ''; joy.style.bottom = ''; knob.style.transform = ''; joy.classList.remove('on', 'run'); jLock.classList.remove('arm'); };
const joyCenter = () => { const r = joy.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
function setAutoRun(on) { S.autoRun = on; joy.classList.toggle('lock', on); jLock.classList.toggle('on', on); if (on) { S.joy = { x: 0, y: -1 }; knob.style.transform = 'translate(0px,-48px)'; joy.classList.add('run'); toast('🔒 Corsa automatica: tocca il joystick per fermarti', '#ffcf6a'); } else { S.joy = { x: 0, y: 0 }; jHome(); } }
let joyTap = 0;
cv.addEventListener('pointerdown', e => {
  const left = e.clientX < innerWidth * .5;
  if (left) { const now = performance.now(); if (now - joyTap < 300 && !S.autoRun) dodge(); joyTap = now; }
  if (left && S.autoRun) { setAutoRun(false); }
  if (left) { if (jid !== null) return;
    if (SET.joy === 'fisso') { const c = joyCenter(); if (Math.hypot(e.clientX - c.x, e.clientY - c.y) > 110) { if (camId === null) { camId = e.pointerId; camX = e.clientX; camY = e.clientY; } return; } jid = e.pointerId; jc = c; }
    else { jid = e.pointerId; jc = { x: e.clientX, y: e.clientY }; joy.style.left = (e.clientX - 58) + 'px'; joy.style.top = (e.clientY - 58) + 'px'; joy.style.bottom = 'auto'; }
    joy.classList.add('on'); jLockArm = false; }
  else { if (camId !== null) return; camId = e.pointerId; camX = e.clientX; camY = e.clientY; S.tap0 = { x: e.clientX, y: e.clientY, t: performance.now(), m: 0 }; }
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId === jid) { let x = e.clientX - jc.x, y = e.clientY - jc.y; const d = Math.hypot(x, y), mx = 48;
    jLockArm = y < -mx * 1.5 && Math.abs(x) < mx * .7; jLock.classList.toggle('arm', jLockArm); // spingi tutto in su per bloccare la corsa
    if (d > mx) { x = x / d * mx; y = y / d * mx; } knob.style.transform = `translate(${x}px,${y}px)`; S.joy = { x: x / mx, y: y / mx };
    knob.style.setProperty('--a', Math.atan2(x, -y) + 'rad'); joy.classList.toggle('run', Math.hypot(x, y) / mx > .6); }
  else if (e.pointerId === camId) { if (S.tap0) S.tap0.m = Math.max(S.tap0.m, Math.hypot(e.clientX - S.tap0.x, e.clientY - S.tap0.y)); S.yaw -= (e.clientX - camX) * .008 * (SET.sens || 1); S.camT = performance.now(); camX = e.clientX; camY = e.clientY; }
});
const pEnd = e => { if (e.pointerId === jid) { jid = null; if (jLockArm) { jLockArm = false; setAutoRun(true); } else { S.joy = { x: 0, y: 0 }; jHome(); } } if (e.pointerId === camId) { camId = null; const T0 = S.tap0; S.tap0 = null; if (T0 && T0.m < 12 && performance.now() - T0.t < 320 && e.type === 'pointerup') tapWorld(e.clientX, e.clientY); } };
cv.addEventListener('pointerup', pEnd); cv.addEventListener('pointercancel', pEnd);
bA.addEventListener('pointerdown', e => { e.preventDefault(); S.hold = true; act(); });
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) bA.addEventListener(ev, () => S.hold = false);
const bV = $('bVault'); bV.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); doVault(); });
const bK = $('bAtk');
bK.addEventListener('pointerdown', e => { e.preventDefault(); S.atk = true; attack(); });
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) bK.addEventListener(ev, () => S.atk = false);
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); S.keys[k] = true;
  if (k === ' ') { e.preventDefault(); if (!e.repeat) { S.atk = true; attack(); } }
  if (k === 'f' && !e.repeat) { S.hold = true; act(); }
  if (k === 'c' && !e.repeat) $('bSneak').click();
  if (k === 'shift' && !e.repeat) dodge();
  if (k === 'v' && !e.repeat) doVault();
  if (k === 'q') S.yaw += .06; if (k === 'e') S.yaw -= .06;
  if (k === 'i' && !e.repeat) $('bag').hidden ? openPanel('inv') : closePanel();
  if (k === 'b' && !e.repeat) $('bag').hidden ? openPanel('build') : closePanel();
  if (S.build) { if (k === 'r') $('bRot').click(); if (k === 'enter') $('bPlace').click(); if (k === 'escape') stopBuild(); }
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); S.keys[k] = false; if (k === ' ') S.atk = false; if (k === 'f') S.hold = false; });
addEventListener('blur', () => { S.keys = {}; S.hold = false; S.atk = false; });

/* ================= SALVATAGGIO ================= */
function save() { if (!G || S.dead) return; saveFollowers(); try { localStorage.setItem(saveKey(G.mode), JSON.stringify(G)); } catch (_) {} }
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === 2 ? s : null; } catch (_) { return null; } }
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
addEventListener('pagehide', () => save()); addEventListener('beforeunload', () => save());
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (_) {}

/* ================= CICLO ================= */
/* confini della valle: oltre non si va */
function worldEdge() { if (S.cave || !G) return; const B = ATLAS.B, p = G.p, c = S.drive; let hit = false; const cl = o => { const x = Math.min(B.x1, Math.max(B.x0, o.x)), z = Math.min(B.z1, Math.max(B.z0, o.z)); if (x !== o.x || z !== o.z) { o.x = x; o.z = z; hit = true; } };
  cl(p); if (c) { cl(c); if (hit) c.v *= -.3; } if (hit && (S.edgeT || 0) < G.t) { S.edgeT = G.t + 12; toast('Oltre non si passa: frane, rovi e filo spinato. La valle finisce qui.', '#c9c0aa'); } }
function step(dt) {
  worldEdge();
  const p = G.p;
  G.t += dt;
  const ph = G.t % CYC, wasNight = nightW > .5;
  nightW = sstep(285 * DK, 335 * DK, ph) * (1 - sstep(445 * DK, 472 * DK, ph));
  if (!wasNight && nightW > .5) toast('Cala la notte. Ora escono in tanti.', '#ffb48a');
  if (wasNight && nightW <= .5) { toast('Giorno ' + (Math.floor(G.t / CYC) + 1) + ': sei ancora vivo'); gainXP(20, p.x, p.z); save(); }
  let jx = S.joy.x + ((S.keys.d || S.keys.arrowright) ? 1 : 0) - ((S.keys.a || S.keys.arrowleft) ? 1 : 0);
  let jy = S.joy.y + ((S.keys.s || S.keys.arrowdown) ? 1 : 0) - ((S.keys.w || S.keys.arrowup) ? 1 : 0);
  if (S.autoRun && (S.drive || S.dead || S.search || S.build)) setAutoRun(false);
  let jm = Math.hypot(jx, jy); if (jm > 1) { jx /= jm; jy /= jm; }
  if (S.auto) { // va da solo nel punto giusto per frugare
    if (jm > .2 || S.drive || S.search || S.paused) S.auto = null;
    else { const A = S.auto; if (A.wp && Math.hypot(A.wp.x - p.x, A.wp.z - p.z) < .5) A.wp = null; const tx2 = A.wp ? A.wp.x : A.x, tz2 = A.wp ? A.wp.z : A.z, dx = tx2 - p.x, dz = tz2 - p.z, d = Math.hypot(dx, dz) + (A.wp ? 5 : 0); A.t -= dt;
      const stuck = A.ld != null && A.ld - d < dt * .6; A.sk = stuck ? (A.sk || 0) + dt : 0; A.ld = d;
      if (d < .45 || A.t <= 0 || A.sk > .35) { S.auto = null; face(A.fx, A.fz); S.ctx = A.ctx || context(); if (A.ctx || (S.ctx && S.ctx.tg === A.tg)) { S.cd = 0; S.noAuto = 1; act(); S.noAuto = 0; } }
      else { const Y = S.yaw, fx = -Math.sin(Y), fz = -Math.cos(Y), rx = Math.cos(Y), rz = -Math.sin(Y), dr = Math.hypot(dx, dz) || 1, k = Math.min(.85, .35 + dr) / dr; jx = (dx * rx + dz * rz) * k; jy = -(dx * fx + dz * fz) * k; jm = Math.hypot(jx, jy); } }
  }
  S.jm = jm;
  if (S.search && jm > .4) cancelSearch('Interrotto');
  S.inv = (S.inv || 0) - dt; S.dodgeCd = (S.dodgeCd || 0) - dt;
  if (S.vault) { const V = S.vault; V.t += dt; const k = Math.min(1, V.t / V.dur); p.x = lerp(V.x0, V.x1, k); p.z = lerp(V.z0, V.z1, k); p.rot = Math.atan2(V.x1 - V.x0, V.z1 - V.z0); if (k >= 1) S.vault = null; }
  else if (S.dodge) { const D2 = S.dodge; D2.t -= dt; p.x += D2.dx * 9.5 * dt; p.z += D2.dz * 9.5 * dt; p.rot = Math.atan2(D2.dx, D2.dz); collide(p, .36, false); if (D2.t <= 0) S.dodge = null; }
  const moving = jm > .15 && !S.search && !S.drive && !S.vault && !S.dodge, pre0x = p.x, pre0z = p.z;
  if (moving) {
    const Y = S.yaw, fx = -Math.sin(Y), fz = -Math.cos(Y), rx = Math.cos(Y), rz = -Math.sin(Y);
    const mx = rx * jx - fx * jy, mz = rz * jx - fz * jy, sp = (S.sneak ? 2.1 * (hasBook('furtivo') ? 1.35 : 1) : 4.6) * Math.min(1, jm) * (1 + .07 * sk('corsa'));
    p.x += mx * sp * dt; p.z += mz * sp * dt; p.rot = Math.atan2(mx, mz); S.walk += dt * sp * 2.2; S.mdir = { x: mx, z: mz, run: jm > .6 && !S.sneak }; S.lastDir = S.mdir;
    S.stepT = (S.stepT || 0) - dt * sp; if (S.stepT <= 0) { S.stepT = 1.6; SFX.step(S.inside ? 'wood' : onRoad(p.x, p.z) ? 'asphalt' : 'grass', S.sneak); }
    S.noiseT -= dt; if (S.noiseT <= 0 && !S.sneak) { S.noiseT = .5; noise(p.x, p.z, (jm > .7 ? 6 : 4) * (G.eq.piedi ? .75 : 1) * (1 - .12 * sk('furtivita')), false); }
  }
  if (!moving) S.mdir = null;
  if (S.drive) driveTick(dt, jx, jy); else if (!S.vault && !S.dodge) { const ix0 = p.x, iz0 = p.z; collide(p, .36, false); }
  if (p.hp < (S.lhp ?? p.hp) - 2) { buzz(Math.min(90, 30 + (S.lhp - p.hp) * 2)); S.shake = Math.max(S.shake || 0, Math.min(.6, (S.lhp - p.hp) / 30 + .25)); const hf = $('hurtFx'); hf.style.transition = 'none'; hf.style.opacity = Math.min(.75, .35 + (S.lhp - p.hp) / 40); requestAnimationFrame(() => { hf.style.transition = 'opacity .5s ease-out'; hf.style.opacity = 0; }); } S.lhp = p.hp;
  S.cd -= dt; S.sw -= dt; S.hurt -= dt;
  if (S.hold && !S.build && S.ctx && S.ctx.k !== 'none') act();
  if (S.atk && !S.build && !S.drive) attack();
  if (S.tgt && S.atk && S.tgt.hp > 0 && !moveDir()) face(S.tgt.x, S.tgt.z);
  if (S.search) {
    const s = S.search, c = s.c; s.t += dt; s.nt -= dt;
    if (Math.hypot(c.ix - p.x, c.iz - p.z) > 2.4) cancelSearch('Troppo lontano');
    else { if (c.barrH) { if (s.nt <= 0) { s.nt = .55; noise(p.x, p.z, 6, false); SFX.build(); const q = c.pts[(c.pi = (c.pi || 0) + 1) % c.pts.length]; SPLAT.play('smoke', q[0], 1.2, q[1], 1.8, '#bdb6aa'); FX.burst(q[0], 1.4, q[1], '#c8b08a', 4, 2, 2); } }
    else if (s.nt <= 0) { s.nt = 1; noise(p.x, p.z, (c.force ? 9 : 3) * (1 - .12 * sk('furtivita')), false); if (c.force) SFX.hit(false); else SFX.rustle(); } bA.style.setProperty('--p', Math.min(100, s.t / s.dur * 100)); if (s.t >= s.dur) finishSearch(c); }
  }
  const rs = (1 - .1 * sk('resistenza')) * (G.t < 2 * CYC ? .75 : 1); p.hun -= dt * .1 * rs; p.thi -= dt * .14 * rs;
  if (p.hun <= 0) { p.hun = 0; p.hp -= dt * 1.5; } if (p.thi <= 0) { p.thi = 0; p.hp -= dt * 1.8; }
  if (p.hun > 50 && p.thi > 50 && p.hp < 100) p.hp = Math.min(100, p.hp + dt * .5);
  let nearFire = false; for (const f of flames) if (!f.small && Math.hypot(f.x - p.x, f.z - p.z) < 4.5) nearFire = true;
  if (nearFire) p.hp = Math.min(100, p.hp + dt * 2);
  // casa
  const inH = houseAt(p.x, p.z);
  if (inH !== S.inside) { if (S.inside) houseWalls(S.inside, false); if (!inH) interiorRestore(); S.inside = inH; }
  let hidden = false;
  if (S.sneak) for (const c2 of chunks.values()) for (const h of c2.hide || []) if (p.x > h.x0 && p.x < h.x1 && p.z > h.z0 && p.z < h.z1) hidden = true;
  if (S.sneak) for (const c2 of chunks.values()) { if (Math.abs(c2.ox - p.x) > CS || Math.abs(c2.oz - p.z) > CS) continue; for (const R of c2.res) if (R.k === 'bush' && Math.abs(R.x - p.x) < 1.3 && Math.abs(R.z - p.z) < 1.3 && Math.hypot(R.x - p.x, R.z - p.z) < 1.2) { hidden = true; break; } if (hidden) break; }
  const ch = chunkAt(p.x, p.z), night = nightW > .5, hard = G.mode === 'estrema' ? 1.4 : 1, want = Math.min(night ? 16 : 12, Math.round(((night ? 10 : 3) + (ch && ch.biome === 'town' ? 2 : 0) + Math.floor(G.t / CYC / 2)) * hard));
  corpseFly(dt); liaTick(dt); comTick(dt); if (!S.cave) { houseTick(dt); eventTick(dt); } watchTick(dt); worldTick(dt); if (!S.cave) { lifeTick(dt); folkTick(dt); } partyTick(dt); if (!S.cave) { carTick(dt); raidTick(dt); favorTick(dt); } trapTick(dt);
  S.stT = (S.stT || 0) - dt; if (S.stT <= 0) { S.stT = .5; storyTick(); sagaTick(); pageTick(); questLine(); }
  // torcia in mano: si consuma, poi se ne accende un'altra se ce l'hai
  if (G.torchT > 0) { G.torchT -= dt; if (G.torchT <= 0) { const k = G.inv.findIndex(x => x && x.id === 'torcia'); if (k >= 0 && night) { useItem(G.inv[k], k); } else toast('La torcia si è spenta', '#ffb050'); } }
  // come in Minecraft: al buio nascono più zombie, ma mai vicino alla luce e mai davanti ai tuoi occhi
  S.spawnT -= dt;
  if (zs.length < want && S.spawnT <= 0 && !S.cave) {
    S.spawnT = night ? 2.2 : 7;
    for (let tr = 0; tr < 5; tr++) {
      const a = RND() * 6.28, d = (night ? 20 : 24) + RND() * 10, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d;
      if (houseAt(x, z) || inRocca(x, z) || litAt(x, z) || blockedAt(x, z, .5) || onScr(x, z)) continue;
      if (nightW < .25) { const bc = chunkAt(x, z); if (!bc || bc.biome !== 'forest') continue; } // di giorno nascono solo all'ombra del bosco
      const nz = spawnZombie(x, z); if (nz && night) nz.nt = 1; break;
    }
  }
  // la luce attira: di notte qualche zombie in giro va a vedere cosa brilla
  S.lgT = (S.lgT || 0) - dt;
  if (night && S.lgT <= 0) { S.lgT = 3;
    const lights = flames.filter(f => Math.hypot(f.x - p.x, f.z - p.z) < 45); if (G.torchT > 0) lights.push({ x: p.x, z: p.z, me: 1 });
    for (const f of lights) { if (RND() > (f.me ? .5 : .3)) continue; let best = null, bd = f.me ? 34 : 30; for (const z of zs) { if (z.state === 'chase' || z.state === 'feed' || z.state === 'trap' || z.guard) continue; const d = Math.hypot(z.x - f.x, z.z - f.z); if (d < bd && d > 6) { bd = d; best = z; } } if (best) { best.state = 'inv'; best.tx = f.x + (RND() - .5) * 6; best.tz = f.z + (RND() - .5) * 6; best.last = G.t; } } }
  // all'alba gli zombie della notte si disperdono pian piano (mai sotto i tuoi occhi)
  if (!night && nightW < .25) for (const z of zs) if (z.nt && z.state !== 'chase' && (z.d || 0) > 16 && !onScr(z.x, z.z) && RND() < dt * .15) { killZombie(z, false); break; }
  S.plT = (S.plT || 0) - dt;
  if (S.plT <= 0) { S.plT = 1; G.found = G.found || {}; G.guard = G.guard || {};
    for (const c2 of chunks.values()) for (const h of c2.houses) if (h.zPend && Math.hypot(h.x - p.x, h.z - p.z) < 30 && Math.hypot(h.x - p.x, h.z - p.z) > 9) { h.zPend = false; const rm = h.rooms[(RND() * h.rooms.length) | 0]; if (rm) spawnZombie(rm.x, rm.z, 'idle'); }
    for (const c2 of chunks.values()) for (const h of c2.houses) { if (!h.spec) continue; const d = Math.hypot(h.x - p.x, h.z - p.z);
      if (d < 34 && !G.guard[h.id]) { G.guard[h.id] = G.t + .01; const [a, b] = SPEC[h.spec].z, n = pick(a, b) + (nightW > .5 ? 2 : 0); for (let i = 0; i < n; i++) { const dd = h.doors[i % h.doors.length], ang = RND() * 6.28, rr = 1 + RND() * 3; const x = (i % 2 && h.rooms[i % h.rooms.length]) ? h.rooms[i % h.rooms.length].x : dd.ox + Math.sin(ang) * rr, z = (i % 2 && h.rooms[i % h.rooms.length]) ? h.rooms[i % h.rooms.length].z : dd.oz + Math.cos(ang) * rr; if (!blockedAt(x, z, .4)) spawnZombie(x, z, 'idle'); } }
      if (d < 13 && !G.found[h.id]) { G.found[h.id] = 1; gainXP(15, h.x, h.z); toast('Hai scoperto: ' + SPEC[h.spec].n, SPEC[h.spec].col); SFX.levelup(); } } }
  let chasing = 0, sus = 0;
  const litNear = night && (nearFire || G.torchT > 0);
  for (let i = zs.length - 1; i >= 0; i--) {
    const z = zs[i], dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz);
    if (d > 55 && !z.horde && !z.guard) { killZombie(z, false); continue; }
    // come in Minecraft, ma senza bruciare: col sole gli zombie all'aperto corrono al riparo (case, bosco)
    const sunny = nightW < .25 && !S.cave && !z.guard && !z.horde && !z.favG && !(z.T && z.T.boss) && z.state !== 'migr' && z.state !== 'trap' && z.state !== 'feed';
    if (sunny && z.state !== 'shelter' && !(z.state === 'chase' && d < 4)) { const bc = chunkAt(z.x, z.z); if (!houseAt(z.x, z.z) && !(bc && bc.biome === 'forest')) { z.state = 'shelter'; z.sh = shelterFor(z);
      if (!G.tipSun && d < 30) { G.tipSun = 1; tipNote('Col sole gli zombie scappano al riparo: corrono nelle case e all\'ombra del bosco. Di giorno sono le case i posti più pericolosi!', '#ffd36a'); } } }
    if (!sunny && z.state === 'shelter') { z.state = 'wander'; z.sh = null; }
    let range = (night ? 7.5 : 12.5) * (S.sneak ? .55 : 1) * (z.state === 'chase' ? 1.6 : 1) * (litNear ? 1.6 : 1) * (z.T && z.state !== 'chase' ? z.T.sight || 1 : 1);
    range *= wxSight(); if (z.state === 'feed') range *= .35; if (z.state === 'trap') range = 0; if (z.state === 'shelter') range = Math.min(range, 2.5);
    if (hidden && !(z.state === 'chase' && d < 2.5)) range = 0;
    const zh = houseAt(z.x, z.z); if (zh !== inH && d > 2.5 && z.state !== 'chase') range = 0;
    const seen = d < range && (Math.abs(angDiff(Math.atan2(dx, dz), z.rot)) < 1.05 || d < 2 || z.state === 'chase');
    if (seen) { if (z.state !== 'chase' && z.T && z.T.scream) { z.scream = 1.6; SFX.scream(d, panOf(z)); SENSE.ping(z.x, z.z, 'grido', 2); let nC = 0; const maxC = Math.min(6, 1 + Math.floor(G.t / CYC)); for (const o of zs.filter(o => o !== z && Math.hypot(o.x - z.x, o.z - z.z) < 30).sort((a, b) => Math.hypot(a.x - z.x, a.z - z.z) - Math.hypot(b.x - z.x, b.z - z.z)).slice(0, maxC)) { o.state = 'chase'; o.tx = p.x; o.tz = p.z; o.last = G.t; nC++; } toast(nC ? (nC === 1 ? 'Un urlatore ha chiamato uno zombie!' : 'Un urlatore ha chiamato ' + nC + ' zombie!') : 'Un urlatore ti ha visto e urla!', '#ff6a5a'); }
      if (z.state !== 'chase') { floater(z.x, 2.6, z.z, '!', '#ff6a5a'); noise(z.x, z.z, 6, false); if (d > 5 && RND() < .5) { z.scream = 1.4; SFX.scream(d, panOf(z)); SENSE.ping(z.x, z.z, 'grido', 2); } else SFX.groan(d, panOf(z)); } z.state = 'chase'; z.tx = p.x; z.tz = p.z; z.last = G.t; }
    z.d = d; if (z.scream > 0) z.scream -= dt;
    else if (z.state === 'chase' && G.t - z.last > 3.5) z.state = 'inv';
    let ax = 0, az = 0, sp = 0;
    if (z.state === 'chase' || z.state === 'inv') {
      const [tx, tz] = navPoint(z, z.tx, z.tz), vx = tx - z.x, vz = tz - z.z, td = Math.hypot(vx, vz), real = Math.hypot(z.tx - z.x, z.tz - z.z);
      if (z.state === 'inv' && real < 1.2) { z.state = 'look'; z.look = 3; }
      else if (td > .05) { ax = vx / td; az = vz / td; sp = z.state === 'chase' ? (night ? 4.3 : 3.6) : 2.5; }
    } else if (z.state === 'shelter') { const H2 = z.sh;
      if (!H2) { const fd = d || 1; ax = -dx / fd; az = -dz / fd; sp = 3.2; if (d > 24 && !onScr(z.x, z.z)) { killZombie(z, false); continue; } }
      else { const gx = H2.st ? H2.ix : H2.ox, gz = H2.st ? H2.iz : H2.oz, [tx, tz] = H2.st ? [gx, gz] : navPoint(z, gx, gz), vx = tx - z.x, vz = tz - z.z, td = Math.hypot(vx, vz); if (td > .05) { ax = vx / td; az = vz / td; sp = 3.3; }
        if (!H2.st && Math.hypot(H2.ox - z.x, H2.oz - z.z) < 1) H2.st = 1;
        z.stk = (z.stk || 0) + dt; if (z.stk > 2.5) { const mv = Math.hypot(z.x - (z.skx ?? z.x + 9), z.z - (z.skz ?? 0)); z.stk = 0; if (mv < .5) { if (!onScr(z.x, z.z)) { killZombie(z, false); continue; } z.sh = null; } z.skx = z.x; z.skz = z.z; } if (houseAt(z.x, z.z)) { z.state = 'look'; z.look = 6; z.sh = null; } else if ((z.shT = (z.shT || 0) + dt) > 40 && !onScr(z.x, z.z)) { killZombie(z, false); continue; } } }
    else if (z.state === 'feed' || z.state === 'trap') { sp = 0; } else if (z.state === 'migr') { ax = z.mx; az = z.mz; sp = 1.25; } else if (z.state === 'look' || z.state === 'idle') { z.look -= dt; z.rot += Math.sin(G.t * 1.3 + i) * dt * .8; if (z.state === 'look' && z.look <= 0) z.state = 'wander'; }
    else { if (RND() < dt * .4) z.wa += (RND() - .5) * 2; ax = Math.sin(z.wa); az = Math.cos(z.wa); sp = 1.1; }
    for (const f of flames) { const fx = z.x - f.x, fz = z.z - f.z, fd = Math.hypot(fx, fz); if (fd < (f.small ? 3 : 7.5) && fd > .01) { ax += fx / fd * 2.5; az += fz / fd * 2.5; sp = Math.max(sp, 2.5); } }
    for (const o of zs) if (o !== z) { const ox = z.x - o.x, oz2 = z.z - o.z, od = Math.hypot(ox, oz2); if (od < .9 && od > .01) { z.x += ox / od * (.9 - od) * .5; z.z += oz2 / od * (.9 - od) * .5; } }
    if (z.state !== 'chase' && z.state !== 'trap' && npcs.length) { let tn = null, td = 7; for (const q of npcs) { const qd = Math.hypot(q.x - z.x, q.z - z.z); if (qd < td) { td = qd; tn = q; } } if (tn && tn.down == null) { ax = (tn.x - z.x) / (td || 1); az = (tn.z - z.z) / (td || 1); sp = 3; if (td < 1.4) { z.atkN = (z.atkN || 0) + dt; if (z.atkN > .8) { z.atkN = 0; npcHit(tn, 8, false); } } } }
    if (z.kb) { const e = { x: z.x + z.kb[0] * dt, z: z.z + z.kb[1] * dt }; collide(e, .34, true); z.x = e.x; z.z = e.z; const f = Math.pow(.0008, dt); z.kb[0] *= f; z.kb[1] *= f; if (Math.hypot(z.kb[0], z.kb[1]) < .15) z.kb = null; }
    if (z.stun > 0) { z.stun -= dt; sp = 0; z.atk = 0; }
    const am = Math.hypot(ax, az);
    if (z.scream > 0) { sp = 0; z.rot += angDiff(Math.atan2(dx, dz), z.rot) * Math.min(1, dt * 6); }
    if (z.state === 'chase' && d < 1.05) { sp = 0; z.rot += angDiff(Math.atan2(dx, dz), z.rot) * Math.min(1, dt * 10); }
    if (am > .01 && sp > 0) { ax /= am; az /= am; z.x += ax * sp * z.sp * dt; z.z += az * sp * z.sp * dt; z.rot += angDiff(Math.atan2(ax, az), z.rot) * Math.min(1, dt * 8); z.ph += dt * sp * 2.4; }
    { const px = z.x - p.x, pz = z.z - p.z, pd = Math.hypot(px, pz); if (pd < .9 && pd > .001) { z.x = p.x + px / pd * .9; z.z = p.z + pz / pd * .9; } }
    for (const q of npcs) { const qx = z.x - q.x, qz = z.z - q.z, qd = Math.hypot(qx, qz); if (qd < .85 && qd > .001) { z.x = q.x + qx / qd * .85; z.z = q.z + qz / qd * .85; } }
    const hb = z.state === 'trap' ? null : collide(z, .38, true);
    if (hb && z.state === 'chase' && hb.hp < 900) { hb.hp -= dt * 15 * (z.T ? z.T.bd : 1); if (hb.hp <= 0) { removeBuild(hb); toast(PIECES[hb.k].n + ' distrutto!', '#ff6a5a'); } }
    if (z.state === 'chase' && d < 1.35 && !(z.stun > 0)) { z.atk += dt; if (z.atk > .75) { z.atk = 0; if (Math.hypot(p.x - z.x, p.z - z.z) < 1.7 && !(S.inv > 0)) { const dmg = Math.round((night ? 12 : 9) * takenMul() * (z.T ? z.T.dmg : 1)); p.hp -= dmg; S.hurt = .3; SFX.hurt(); floater(p.x, 2.2, p.z, '-' + dmg, '#ff6a5a'); cancelSearch(); } } } else z.atk = 0;
    if (z.state === 'chase') chasing++; else if (z.state === 'inv' || z.state === 'look') sus++;
    z.hit -= dt;
  }
  updateNpcs(dt, night, hidden);
  if (npcs.some(n => n.hostile && n.d < 20)) chasing++;
  if (ans.some(a => a.state === 'chase')) chasing++;
  S.grT = (S.grT || 0) - dt; if (S.grT <= 0) { S.grT = 2 + RND() * 3; let nz = null, nd = 99; for (const z of zs) { const d = Math.hypot(z.x - p.x, z.z - p.z); if (d < nd) { nd = d; nz = z; } } if (nz) SENSE.ping(nz.x, nz.z, 'verso', 1.4); if (nz) SFX.groan(nd, panOf(nz)); }
  let fd = 99; for (const f of flames) fd = Math.min(fd, Math.hypot(f.x - p.x, f.z - p.z)); SFX.fire(fd);
  // livello della musica: 0 esplori, 1 ti notano, 2 combatti, 3 boss o orda
  { let ml = 0; if (sus > 0 || zs.some(z => z.hp > 0 && Math.hypot(z.x - p.x, z.z - p.z) < 10)) ml = 1; if (chasing >= 1) ml = Math.max(ml, chasing >= 3 || npcs.some(n => n.hostile && n.d < 20) ? 2 : 1); if (chasing >= 2 && zs.some(z => z.state === 'chase' && Math.hypot(z.x - p.x, z.z - p.z) < 6)) ml = 2; if (S.horde || zs.some(z => z.T && z.T.boss && z.hp > 0 && Math.hypot(z.x - p.x, z.z - p.z) < 30)) ml = 3; if (S.inside && ml < 2 && !chasing) ml = 0;
    SFX.update(dt, nightW, chasing > 0, p.hp, ml); }
  if (chasing) setStealth('Ti hanno visto!', 'bad'); else if (hidden) setStealth('Nascosto', 'ok'); else if (sus) setStealth('Sospetto…', 'warn'); else setStealth(S.sneak ? 'Furtivo' : 'Visibile', S.sneak ? 'ok' : '');
  if (p.hp <= 0) die();
  for (let i = rings.length - 1; i >= 0; i--) { const R = rings[i]; R.t += dt * 1.6; const s = Math.max(.01, R.r * R.t); R.m.scale.set(s, s, 1); R.m.material.opacity = .55 * (1 - R.t); if (R.t >= 1) { scene.remove(R.m); R.m.geometry.dispose(); R.m.material.dispose(); rings.splice(i, 1); } }
  if (S.build) updateGhost();
  S.ctx = S.build ? null : context();
  S.saveT -= dt; if (S.saveT <= 0) { S.saveT = 8; save(); }
  updateChunks();
}
function die() {
  S.dead = true; S.paused = true; cancelSearch(); stopBuild();
  if (G.mode !== 'estrema') {
    // lo smartwatch resta al polso: così sulla mappa ritrovi lo zaino
    const keep = [...G.inv, ...Object.values(G.eq)].filter(x => x && x.id === 'smartwatch'), items = [...G.inv, ...Object.values(G.eq)].filter(x => x && x.id !== 'smartwatch'); const id = 'zaino' + (G.cid = (G.cid || 0) + 1); G.cont[id] = items; G.inv = Array(4).fill(null); for (const k in G.eq) G.eq[k] = null; keep.forEach((s, i) => G.inv[i] = s);
    (G.ev = G.ev || []).push({ id, kind: 'start', x: G.p.x, z: G.p.z, t0: G.t, reward: 1, bag: 1 }); G.p.dead = 1; save();
    S.deadMsg = `Il tuo zaino è rimasto dove sei caduto, segnato sulla mappa. Rinasci ${G.spawn || builds.some(b => b.k === 'letto' || b.k === 'sacco') ? 'dove hai dormito l\'ultima volta' : 'al punto di partenza'}.`; $('bAgain').textContent = 'Rinasci';
  } else { S.deadMsg = ''; try { localStorage.removeItem(saveKey(G.mode)); } catch (_) {} $('bAgain').textContent = 'Nuovo mondo'; }
  $('dsum').textContent = `Sei sopravvissuto fino al giorno ${Math.floor(G.t / CYC) + 1}, hai frugato ${G.loots} posti e abbattuto ${G.kills} zombie.` + (S.deadMsg ? ' ' + S.deadMsg : '');
  if (hero.kind === 'mx') { playA(hero, 'die', .2, true); setTimeout(() => { if (S.dead) $('dead').hidden = false; }, 2600); } else $('dead').hidden = false;
}

/* ================= CIELO: cupola a gradiente, sole, luna, stelle, nuvole ================= */
const SKY = (() => {
  const g = new T.Group(); g.renderOrder = -10;
  const mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new T.Color() }, hor: { value: new T.Color() }, sunD: { value: new T.Vector3(0, 1, 0) }, sunC: { value: new T.Color() }, glow: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 sunD; uniform vec3 sunC; uniform float glow; varying vec3 vD; void main(){ float h = clamp(vD.y, 0., 1.); vec3 c = mix(hor, top, pow(smoothstep(0., .55, h), .8)); float s = max(0., dot(normalize(vD), sunD)); c += sunC * (pow(s, 24.) * .55 + pow(s, 4.) * .12) * glow; gl_FragColor = vec4(c, 1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' });
  const dome = new T.Mesh(new T.SphereGeometry(140, 24, 14), mat); dome.renderOrder = -10; dome.frustumCulled = false; g.add(dome);
  const disc = (r, c) => { const m = new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: c, fog: false, transparent: true, depthWrite: false })); m.renderOrder = -9; m.frustumCulled = false; g.add(m); return m; };
  const sunM = disc(7, '#fff3c4'), moonM = disc(4.6, '#eef0ff');
  const shade = new T.Mesh(new T.CircleGeometry(4.1, 28), new T.MeshBasicMaterial({ color: '#0d1426', fog: false, transparent: true, depthWrite: false })); shade.renderOrder = -8; moonM.add(shade); shade.position.set(1.7, .9, .05);
  const sp = []; for (let i = 0; i < 420; i++) { const a = Math.random() * 6.283, y = .08 + Math.random() * .92, rr = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * rr * 130, y * 130, Math.sin(a) * rr * 130); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  const stars = new T.Points(sg, new T.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false })); stars.renderOrder = -9; stars.frustumCulled = false; g.add(stars);
  const cm = new T.MeshLambertMaterial({ color: GRIM ? '#e8b48a' : '#ffffff', emissive: GRIM ? '#c98a60' : '#ffffff', emissiveIntensity: .55, fog: false, transparent: true, opacity: .92, depthWrite: false });
  const blob = new T.SphereGeometry(1, 9, 6), clouds = [];
  for (let i = 0; i < 14; i++) { const c = new T.Group(), n = 3 + (Math.random() * 4 | 0); for (let j = 0; j < n; j++) { const b = new T.Mesh(blob, cm); b.scale.set(5 + Math.random() * 5, 2.2 + Math.random() * 1.6, 4 + Math.random() * 4); b.position.set(j * 5.5 - n * 2.7 + Math.random() * 2, Math.random() * 1.5, (Math.random() - .5) * 4); b.renderOrder = -7; b.frustumCulled = false; c.add(b); } c.userData = { a: Math.random() * 6.283, d: 45 + Math.random() * 70, h: 34 + Math.random() * 14, v: .4 + Math.random() * .5 }; c.rotation.y = Math.random() * 3; g.add(c); clouds.push(c); }
  scene.add(g);
  const tmp = new T.Color(), blue = L('#7a92a8'), nightTop = L('#070c1c'), V = new T.Vector3();
  function tick(dt, ph) {
    const show = camP < .985 || S.drive; hfSkyTick(1 - nightW, show && !S.cave && !S.inside); g.visible = show; if (!show) return;
    g.position.copy(cam.position);
    const fogF = Math.min(1, (S.fogI || 0) + (S.rainI || 0) * .6 + (S.cloudI || 0) * .35);
    mat.uniforms.hor.value.copy(scene.fog.color);
    tmp.copy(scene.fog.color).lerp(blue, .62 * (1 - nightW) * (1 - fogF)); tmp.lerp(nightTop, nightW * .75); mat.uniforms.top.value.copy(tmp);
    const sa = (ph / CYC) * 6.283 - 1.2; V.set(Math.cos(sa) * .75, Math.sin(sa) * .85 + .1, -.5).normalize();
    if (nightW > .5) V.set(-V.x, Math.max(.25, -V.y + .4), V.z).normalize();
    const day = 1 - nightW; mat.uniforms.sunD.value.copy(V); mat.uniforms.sunC.value.set(GRIM ? '#ffb46a' : '#ffe2a8'); mat.uniforms.glow.value = day * (1 - fogF);
    sunM.position.copy(V).multiplyScalar(120); sunM.lookAt(cam.position); sunM.material.opacity = GRIM ? 0 : day * (1 - fogF * .9);
    const mv = V.clone(); if (nightW <= .5) mv.set(-V.x, .55, -V.z).normalize(); moonM.position.copy(mv).multiplyScalar(118); moonM.lookAt(cam.position); moonM.material.opacity = Math.max(.12, nightW) * (1 - fogF * .8); shade.material.opacity = moonM.material.opacity;
    stars.material.opacity = Math.max(0, nightW - .25) * 1.3 * (1 - fogF);
    cm.color.copy(scene.fog.color).lerp(tmp.set('#ffffff'), .7 * (1 - nightW * .8)); cm.emissive.copy(cm.color); cm.opacity = .9 - nightW * .45;
    for (const c of clouds) { const u = c.userData; c.visible = !GRIM && !S.cave && !S.inside; u.a += dt * u.v * .004; c.position.set(Math.cos(u.a) * u.d, u.h, Math.sin(u.a) * u.d); }
  }
  return { tick };
})();
/*<hf>*/
// stile crudo: grafica generata con Higgsfield (Nano Banana 3 / Seedream) — icone, scritte, erba, cielo, schermata iniziale
const HF = 'assets/hf/';
const HF_ICONS = new Set('carne acqua ascia piccone lancia libro medicinali ruota torcia stufato pesce katana coltello mazza asciaf chiodata machete spranga cappello giacca jeans picconef pistola fucile pompa mitra revolver cecchino pala munizioni zaino smartwatch tanica lingotto braccialetto spada legno metallo pile bacche'.split(' '));
function HF_ICO(id) { const f = id.startsWith('libro') ? 'libro' : id === 'tanicav' ? 'tanica' : id === 'spadaf' ? 'spada' : id; return HF_ICONS.has(f) ? `<img src="${HF}icons/${f}.png" alt="" draggable="false">` : ''; }
const HF_IVY = new Set([10, 11]);
const hfImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = HF + src; });
const hfTex = (src, rep) => { const t = new T.TextureLoader().load(HF + src); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
if (GRIM) {
  // scritte vere con la bomboletta e edera, nello stesso atlante 4x3 delle scritte
  Promise.all(['g_zona', 'g_aiuto', 'g_infetti', 'g_x', 'g_freccia', 'g_teschio', 'g_zona', 'g_infetti', 'g_x', 'g_aiuto', 'v_edera', 'v_edera'].map((n, i) => hfImg((i >= 10 ? 'veg/' : 'decals/') + n + '.png'))).then(ims => {
    if (ims.some(x => !x)) return; const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 768; const g = cv.getContext('2d'), cw = 256, chh = 256;
    ims.forEach((im, i) => { const k = Math.min((cw - 12) / im.width, (chh - 12) / im.height), w = im.width * k, h = im.height * k, x = (i % 4) * cw + (cw - w) / 2, y = ((i / 4) | 0) * chh + (i >= 10 ? 6 : (chh - h) / 2); g.drawImage(im, x, y, w, h); });
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; TM.graffiti.map = t; TM.graffiti.alphaTest = .08; TM.graffiti.needsUpdate = true; });
  // erba alta vera al posto dei ciuffi disegnati
  GRASSM.map = hfTex('veg/v_erba.png'); GRASSM.alphaTest = .35; GRASSM.needsUpdate = true;
  // titolo: illustrazione dietro il menu iniziale
  const st = document.getElementById('start'); if (st) st.style.background = `linear-gradient(rgba(10,8,6,.35),rgba(10,8,6,.78)),url(${HF}title.jpg) center/cover`;
}
// cielo del tramonto: panorama sul fondo, solo di giorno e all'aperto
const HF_SKY = GRIM ? (() => { const t = hfTex('sky_tramonto.jpg'); t.wrapS = T.MirroredRepeatWrapping; t.repeat.set(4, 1);
  const m = new T.Mesh(new T.CylinderGeometry(132, 132, 95, 48, 1, true), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false, transparent: true }));
  m.renderOrder = -9; m.frustumCulled = false; scene.add(m); return m; })() : null;
function hfSkyTick(dayK, on) { if (!HF_SKY) return; HF_SKY.visible = on && dayK > .02; if (!HF_SKY.visible) return; HF_SKY.position.set(cam.position.x, cam.position.y + 30, cam.position.z); HF_SKY.material.opacity = Math.min(1, dayK * 1.2); HF_SKY.material.color.setScalar(.55 + .45 * dayK); }
// crepe e sangue secco sulle strade
const HF_DEC = GRIM ? ['d_crepe', 'd_blood'].map(n => new T.MeshLambertMaterial({ map: hfTex('decals/' + n + '.png'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })) : null;
const HF_DGEO = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
function hfGround(ch, ox, oz, rX, rZ, r, town) {
  if (!rX && !rZ) return; if (r() < (town ? .55 : .25)) hfRoadSign(ch, ox, oz, rX, rZ, r); if (!HF_DEC) return; const n = town ? 6 : 3;
  for (let i = 0; i < n; i++) { const along = (r() - .5) * 30, side = (r() - .5) * 5, blood = r() < .25, m = new T.Mesh(HF_DGEO, HF_DEC[blood ? 1 : 0]);
    const s = blood ? .9 + r() * .9 : 2.2 + r() * 2.2; m.scale.set(s, 1, s); m.rotation.y = r() * 6.28; if (rX && (!rZ || r() < .5)) m.position.set(ox + along, .025 + i * .001, oz + side); else m.position.set(ox + side, .025 + i * .001, oz + along);
    m.renderOrder = 1; m.receiveShadow = true; ch.group.add(m); }
}
/* insegne italiane, manifesti e cartelli stradali veri (Higgsfield), solo stile crudo */
const HF_SG = FN ? { p_coprifuoco: .82, p_disperso: .84, r_50: 1, r_infetti: 1.26, r_ospedale: 2.42, r_stop: .99, r_zonarossa: 1.37, s_alimentari: 1.62, s_bar: 1.51, s_edicola: 1.82, s_farmacia: 1.02, s_ferramenta: 1.73, s_macelleria: 1.86, s_panificio: 1.65, s_tabacchi: 1, s_trattoria: 1.44 } : { s_farmacia: 1.42, s_tabacchi: .72, s_bar: 1.99, s_alimentari: 2.6, s_panificio: 2.58, s_macelleria: 2.79, s_ferramenta: 2.85, s_trattoria: 2.16, s_edicola: 2.77, p_coprifuoco: .71, p_disperso: .71, r_stop: 1, r_ripalta: 2.17, r_50: 1, r_zonarossa: 1.44, r_infetti: 1.77, r_ospedale: 1.44 };
const HF_SGM = {}, HF_SGEO = new T.PlaneGeometry(1, 1), HF_POLE = SMOOTH ? new T.MeshStandardMaterial({ color: L(FN ? '#8a8f96' : '#6f6a62'), roughness: .7, metalness: .3 }) : null, HF_POLEG = new T.CylinderGeometry(.035, .035, 1, 6);
function hfSignMat(n) { if (HF_SGM[n]) return HF_SGM[n]; const t = new T.TextureLoader().load(HFD + 'signs/' + n + '.png'); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return HF_SGM[n] = new T.MeshStandardMaterial({ map: t, alphaTest: .45, roughness: .85, metalness: 0, side: T.DoubleSide }); }
function hfSign(n, w) { const a = HF_SG[n] || 1, h = w / a, m = new T.Mesh(HF_SGEO, hfSignMat(n)); m.scale.set(w, h, 1); m.castShadow = true; m.receiveShadow = true; m.userData.h = h; return m; }
const HF_SHOPS = ['s_bar', 's_tabacchi', 's_alimentari', 's_panificio', 's_macelleria', 's_trattoria', 's_edicola', 's_bar', 's_alimentari'];
function hfHouseSigns(mF, gaps, W, H, TH, r, town) {
  const ext = gaps.filter(g => g.ext); if (!ext.length) return; const g = ext[0], s = Math.sign(g.z) || 1, face = mF.getObjectByName(s > 0 ? 's' : 'n') || mF, zz = g.z + s * (TH / 2 + .035), ry = s > 0 ? 0 : PI;
  if (town && r() < .45) { const n = HF_SHOPS[(r() * HF_SHOPS.length) | 0], w = n === 's_tabacchi' ? (FN ? .7 : .58) : n === 's_bar' ? (FN ? .95 : 1.15) : (FN ? 1.05 : 1.3), m = hfSign(n, w); m.position.set(g.x, Math.min(H - m.userData.h / 2 - .04, 2.08 + m.userData.h / 2), zz); m.rotation.y = ry; face.add(m); }
  if (r() < (town ? .4 : .2)) { const n = r() < .5 ? 'p_coprifuoco' : 'p_disperso', m = hfSign(n, .5), dx = (r() < .5 ? -1 : 1) * (1.25 + r() * .6); if (Math.abs(g.x + dx) < W / 2 - .4) { m.position.set(g.x + dx, 1.35 + r() * .2, zz + s * .004); m.rotation.set(0, ry, (r() - .5) * .12); face.add(m); } }
}
function hfRoadSign(ch, ox, oz, rX, rZ, r) {
  const n = ['r_stop', 'r_50', 'r_zonarossa', 'r_ospedale', 'r_infetti', 'r_50', 'r_stop'][(r() * 7) | 0], along = (r() - .5) * 20, sd = r() < .5 ? -1 : 1, alX = rX && (!rZ || r() < .5);
  const x = alX ? ox + along : ox + sd * 3.7, z = alX ? oz + sd * 3.7 : oz + along, low = n === 'r_infetti';
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.set(0, (alX ? (sd > 0 ? 0 : PI) + PI / 2 : (sd > 0 ? PI / 2 : -PI / 2) + PI / 2) + (r() - .5) * .5, (r() - .5) * .14);
  const w = n === 'r_stop' || n === 'r_50' ? .62 : .8, sg = hfSign(n, w), ph = low ? .9 : 2.05; sg.position.set(0, ph + sg.userData.h / 2 - .05, .05); g.add(sg);
  if (!low) { const p = new T.Mesh(HF_POLEG, HF_POLE); p.scale.y = ph + sg.userData.h * .5; p.position.y = p.scale.y / 2; p.castShadow = true; g.add(p); }
  else { for (const sx of [-1, 1]) { const p = new T.Mesh(HF_POLEG, HF_POLE); p.material = HF_POLE; p.scale.set(1.3, 1.2, 1.3); p.position.set(sx * w * .36, .6, 0); g.add(p); } }
  ch.group.add(g);
}
/* polvere nell'aria: puntini caldi che fluttuano nella luce (solo stile crudo) */
const DUST = (() => { if (!SMOOTH) return null; const N = 260, pos = new Float32Array(N * 3), sd = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 24; pos[i * 3 + 1] = Math.random() * 5; pos[i * 3 + 2] = (Math.random() - .5) * 24; sd[i * 3] = Math.random() * 6.28; sd[i * 3 + 1] = .3 + Math.random() * .7; sd[i * 3 + 2] = Math.random() * 6.28; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(.4, 'rgba(255,225,180,.45)'); gr.addColorStop(1, 'rgba(255,220,170,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  const m = new T.PointsMaterial({ size: .09, map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, opacity: .7, color: '#ffe2b8', blending: T.AdditiveBlending, fog: false });
  const pt = new T.Points(g, m); pt.frustumCulled = false; pt.renderOrder = 5; scene.add(pt); return { pt, pos, sd, N, ox: 0, oz: 0 }; })();
function dustTick(t, p) { const D = DUST; if (!D) return; const show = !S.cave && !S.dead; D.pt.visible = show; if (!show) return;
  const w = S.rainI || 0; D.pt.material.opacity = (S.inside ? .85 : (FN ? .35 : .6) * (1 - nightW * .75)) * (1 - Math.min(1, w)); D.pt.material.size = S.inside ? .06 : .09;
  const a = D.pos, s = D.sd; for (let i = 0; i < D.N; i++) { const k = i * 3; let dx = a[k] - p.x, dz = a[k + 2] - p.z;
    if (dx > 12) a[k] -= 24; else if (dx < -12) a[k] += 24; if (dz > 12) a[k + 2] -= 24; else if (dz < -12) a[k + 2] += 24;
    a[k] += Math.sin(t * .4 * s[k + 1] + s[k]) * .004 + .002; a[k + 2] += Math.cos(t * .33 * s[k + 1] + s[k + 2]) * .004; a[k + 1] += Math.sin(t * .5 + s[k]) * .002;
    if (a[k + 1] > 5) a[k + 1] = 0; else if (a[k + 1] < 0) a[k + 1] = 5; }
  D.pt.geometry.attributes.position.needsUpdate = true; }
/*</hf>*/
/* ================= DISEGNO ================= */
function light(t) {
  const ph = G.t % CYC;
  const duskW = sstep(230 * DK, 285 * DK, ph) * (1 - sstep(295 * DK, 340 * DK, ph)) + sstep(440 * DK, 458 * DK, ph) * (1 - sstep(462 * DK, 480 * DK, ph));
  const A = PAL.day, B = PAL.dusk, C = PAL.night;
  cBg.copy(A.bg).lerp(B.bg, duskW).lerp(C.bg, nightW); cSky.copy(A.sky).lerp(B.sky, duskW).lerp(C.sky, nightW); cGr.copy(A.gr).lerp(B.gr, duskW).lerp(C.gr, nightW); cSun.copy(A.sun).lerp(B.sun, duskW).lerp(C.sun, nightW);
  scene.background = cBg; scene.fog.color.copy(cBg).convertSRGBToLinear(); const fk = VR > 1 ? 1.5 : 1; scene.fog.near = lerp(GRIM ? 16 : 26, GRIM ? 9 : 14, nightW) * fk; scene.fog.far = lerp(64, GRIM ? 38 : 42, nightW) * fk;
  hemi.color.copy(cSky); hemi.groundColor.copy(cGr); hemi.intensity = lerp(lerp(A.hi, B.hi, duskW), C.hi, nightW);
  if (S.inside && !S.drive) { scene.background = BLACKC; scene.fog.color.setRGB(0, 0, 0); scene.fog.near = 40; scene.fog.far = 90; }
  if (S.cave) { scene.background = BLACKC; const TF = S.cave.theme && S.cave.theme.fog; if (TF) scene.fog.color.setRGB(TF[0], TF[1], TF[2]); else scene.fog.color.setRGB(0, 0, 0); scene.fog.near = 7; scene.fog.far = 24; hemi.intensity = .32; hemi.color.setRGB(.55, .5, .45); hemi.groundColor.setRGB(.1, .08, .06); }
  sun.color.copy(cSun); sun.intensity = lerp(lerp(A.si, B.si, duskW), C.si, nightW); ren.toneMappingExposure = lerp(lerp(A.exp, B.exp, duskW), C.exp, nightW);
  if (S.cave) { sun.intensity = .06; ren.toneMappingExposure = Math.max(ren.toneMappingExposure, .95); }
  const p = G.p, sa = ph / CYC * 6.28, sh = lerp(GRIM ? 20 : 26, 12, duskW);
  sun.position.set(p.x - 16 + Math.sin(sa) * 6, nightW > .5 ? 22 : sh, p.z - 8 + Math.cos(sa) * 4); sun.target.position.set(p.x, 0, p.z); if (SMOOTH) { fill.position.set(p.x + 14, 12, p.z + 10); fill.target.position.set(p.x, 0, p.z); fill.intensity = sun.intensity * .5 + hemi.intensity * .15; }
  { const on = (G.torchT || 0) > 0 && !S.drive && !S.dead; HT.visible = on; const a = p.rot + .55, hx = p.x + Math.sin(a) * .42, hz = p.z + Math.cos(a) * .42, hy = 1.18 + Math.sin(t * 6) * .02;
    if (on) { HT.position.set(hx, hy, hz); HT.rotation.set(.25, p.rot, 0); if (!HT.fl[0].material.map) HT.fl.forEach(m => { m.material.map = FIRE_TEX; m.material.needsUpdate = true; }); }
    HT.fl.forEach(m => { const l = ((t * 1.6 + m.userData.ph) % 1 + 1) % 1; m.visible = on; m.position.set(hx, hy + .1 + l * .35, hz); m.scale.setScalar((1 - l * .7) * .3); m.material.opacity = Math.min(1, (1 - l) * 1.6); m.material.color.setRGB(1, 1 - l * .45, 1 - l * .9); });
    handL.position.set(hx, hy + .4, hz); handL.intensity = on ? (1.2 + nightW * 2.2) * (.9 + Math.sin(t * 17) * .06) : 0; }
  torch.intensity = (S.cave ? 1 : nightW) * ((G.torchT || 0) > 0 ? 1.2 : 2.2) * (SMOOTH ? 1.45 * (.94 + Math.sin(t * 23) * .03 + Math.sin(t * 7.7) * .03) : 1); if (SMOOTH) { torch.distance = 24; torch.angle = .58; torch.penumbra = .85; } torch.position.set(p.x, 1.7, p.z); torch.target.position.set(p.x + Math.sin(p.rot) * 7, 0, p.z + Math.cos(p.rot) * 7);
  const near = flames.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
  fireLights.forEach((l, i) => { const f = near[i]; if (f && Math.hypot(f.x - p.x, f.z - p.z) < 40) { l.position.set(f.x, f.small ? 1.7 : 1.3, f.z); l.distance = f.small ? 10 : 14; l.intensity = (f.small ? .55 : 1) * (1.4 + nightW * 2.4) * (.85 + Math.sin(t * 13 + i) * .08 + Math.sin(t * 7.3 + i * 2) * .07); } else l.intensity = 0; });
  flipTick(t);
  for (const f of flames) f.fl.forEach(m => { const u = m.userData; if (u.flame) { const k = 1 + Math.sin(t * 9 + u.ph) * .05; m.scale.set(u.w * k, u.h * (2 - k), 1); return; } const sp = u.smoke ? .35 : 1.4, l = ((t * sp + u.ph) % 1 + 1) % 1;
    if (u.smoke) { m.position.set(f.x + u.ox + Math.sin(t + u.ph * 9) * .3 * l, 1.2 + l * 2.6, f.z + u.oz); m.scale.setScalar(.5 + l * 1.4); m.material.opacity = (1 - l) * .35 * Math.min(1, l * 4); }
    else if (f.small) { m.position.set(f.x + u.ox, 1.42 + l * .42, f.z + u.oz); m.scale.setScalar((1 - l * .7) * .34); m.material.opacity = Math.min(1, (1 - l) * 1.6); m.material.color.setRGB(1, 1 - l * .45, 1 - l * .9); }
    else { m.position.set(f.x + u.ox * (1 - l), .35 + l * 1.25, f.z + u.oz * (1 - l)); m.scale.setScalar((1 - l * .75) * .75); m.material.opacity = Math.min(1, (1 - l) * 1.6); m.material.color.setRGB(1, 1 - l * .45, 1 - l * .9); } });
  wxLight();
  if (SMOOTH) dustTick(t, p);
}
let camYaw = .75, camP = 0, camF = 1, camIn = 0, camHx = 0, camHz = 0;
/* la telecamera bassa non deve finire dietro chiome e muri: se qualcosa copre il personaggio si avvicina */
const TREEHID = new Set();
function shelterFor(z) { let best = null, bd = 45; for (const ch of chunks.values()) { if (Math.abs(ch.ox - z.x) > CS * 1.5 || Math.abs(ch.oz - z.z) > CS * 1.5) continue; for (const h of ch.houses) { if (h.sealed || h.ruin) continue; for (const dd of h.doors || []) { const d = Math.hypot(dd.ox - z.x, dd.oz - z.z); if (d < bd) { bd = d; best = { ox: dd.ox, oz: dd.oz, ix: dd.ix, iz: dd.iz }; } } } } return best; }
function camInHouse(x, y, z) { for (const ch of chunks.values()) { if (Math.abs(ch.ox - x) > CS || Math.abs(ch.oz - z) > CS) continue; for (const h of ch.houses) if (y < 2.75 + h.hd * .55 + .5 && Math.abs(x - h.x) < h.hw + .6 && Math.abs(z - h.z) < h.hd + .6) return true; } return false; }
function camOcc(px, pz, cp) {
  const dx = cp.x - px, dz = cp.z - pz, len = Math.hypot(dx, dz); if (len < 1) return 1;
  const near = [], hs = []; const x0 = Math.min(px, cp.x) - 3, x1 = Math.max(px, cp.x) + 3, z0 = Math.min(pz, cp.z) - 3, z1 = Math.max(pz, cp.z) + 3;
  for (const ch of chunks.values()) { if (ch.ox + CS / 2 < x0 || ch.ox - CS / 2 > x1 || ch.oz + CS / 2 < z0 || ch.oz - CS / 2 > z1) continue; for (const c of ch.col) { if (c.water || c.low || c.car || (c.res && !c.res.alive) || c.x < x0 || c.x > x1 || c.z < z0 || c.z > z1) continue; near.push(c); } for (const h of ch.houses) if (h.x + h.hw > x0 - 4 && h.x - h.hw < x1 + 4 && h.z + h.hd > z0 - 4 && h.z - h.hd < z1 + 4) hs.push(h); }
  if (!near.length && !hs.length) return 1;
  for (let t = .6; t <= len; t += .4) {
    const x = px + dx * t / len, z = pz + dz * t / len, y = 1.7 + (cp.y - 1.7) * t / len;
    for (const c of near) {
      if (c.t === 'c') { const tree = c.res && c.res.k === 'tree', rr = tree ? c.r + .25 : c.r + .3, hh = tree ? 3 : 2.6; /* degli alberi conta solo il tronco */ if (y < hh && (x - c.x) ** 2 + (z - c.z) ** 2 < rr * rr) return Math.max(tree ? .45 : .2, (t - .9) / len); }
      else if (y < 3.3 && Math.abs(x - c.x) < c.hw + .25 && Math.abs(z - c.z) < c.hd + .25) return Math.max(.08, (t - .5) / len);
    }
    // dentro il volume di una casa (muri e tetto): la telecamera si avvicina a te
    for (const h of hs) if (h !== S.inside && y < 2.6 + h.hd * .55 + .8 && Math.abs(x - h.x) < h.hw + .75 && Math.abs(z - h.z) < h.hd + .75) return Math.max(.08, (t - .5) / len);
  }
  return 1;
}
/* mirino automatico: anello rosso sotto il bersaglio che colpiresti adesso */
const TGM = new T.Mesh(new T.RingGeometry(.55, .78, 28), new T.MeshBasicMaterial({ color: '#ff4a2e', transparent: true, opacity: .85, depthWrite: false, fog: false })); TGM.rotation.x = -PI / 2; TGM.renderOrder = 3; TGM.visible = false; scene.add(TGM);
let tgmT = 0, tgmO = null;
function tgtMark(dt, t) {
  if (!G || S.dead || S.drive || S.intro || S.build || freeAim()) { TGM.visible = false; return; }
  if ((tgmT -= dt) <= 0) { tgmT = .12; const w = weapon(), gun = w && w.gun && count('munizioni'); tgmO = pickTarget(gun ? w.rng : wRange()); }
  const o = tgmO; if (!o || o.hp <= 0 || o.dead) { TGM.visible = false; return; }
  TGM.visible = true; TGM.position.set(o.x, .06, o.z); const sc = 1 + Math.sin(t * 7) * .08; TGM.scale.set(sc, sc, sc); TGM.rotation.z = t * 1.2;
}
function animate(dt, t) {
  const p = G.p;
  const onMoto = S.drive && S.drive.moto; hero.g.position.set(p.x - (onMoto ? Math.sin(p.rot) * .25 : 0), onMoto ? .38 : S.vault ? Math.sin(Math.min(1, S.vault.t / S.vault.dur) * PI) * .65 : 0, p.z - (onMoto ? Math.cos(p.rot) * .25 : 0)); hero.g.rotation.y = onMoto ? p.rot : lerpAngle(hero.g.rotation.y, p.rot, Math.min(1, dt * 14));
  const mv = !S.paused && !S.search && !S.drive && (S.jm || 0) > .15 /* comprende la camminata automatica verso casse e oggetti */, sw = Math.sin(S.walk) * .6;
  if (hero.kind === 'mx') {
    if (!S.dead && !S.intro) {
      if (S.swing !== hero.sid) { hero.sid = S.swing; const an = !weapon() && hero.acts.punch ? 'punch' : 'attack'; playA(hero, an, .08, true, true); if (hero.acts[an]) hero.acts[an].timeScale = TOON ? 1.8 : 2.4; }
      else if ((hero.cur !== 'attack' && hero.cur !== 'punch') || !hero.acts[hero.cur].isRunning()) { if (hero.acts.jump) hero.acts.jump.timeScale = 2;
        const SC = S.search && S.search.c, HA = S.heroAct && S.heroAct.t > 0 && hero.acts[S.heroAct.n] ? S.heroAct.n : null;
        let an = HA ? HA : S.vault || S.dodge ? 'jump' : onMoto ? 'pick' : SC ? (SC.barrH || SC.force ? (hero.acts.fix ? 'fix' : 'pick') : SC.crate && hero.acts.chest ? 'chest' : hero.acts.pickup ? 'pickup' : 'pick') : mv ? (S.sneak ? 'sneak' : (S.jm || 1) > .7 ? 'run' : 'walk') : S.sneak && hero.acts.crouch ? 'crouch' : G.torchT > 0 && nightW > .3 && hero.acts.lantern ? 'lantern' : 'idle';
        if (HA) { playA(hero, an, .15); } else { const gw = weapon(); if (gw && gw.gun && hero.acts[an + '_gun'] && an !== 'sneak' && an !== 'crouch') an += '_gun'; playA(hero, an, .2); } }
    }
    hero.mixer.update(dt); if (S.heroAct) S.heroAct.t -= dt;
  } else {
    hero.legs[0].rotation.x = mv ? sw : 0; hero.legs[1].rotation.x = mv ? -sw : 0;
    hero.body.position.y = S.sneak ? -.25 : 0; hero.body.rotation.x = S.sneak ? .35 : 0;
    const swing = S.sw > 0 ? Math.sin((1 - S.sw / .3) * PI) : 0, srch = S.search ? Math.sin(t * 10) * .4 : 0;
    hero.arms[0].rotation.x = -.5 - swing * 1.6 + (mv ? -sw * .4 : 0) + srch; hero.arms[1].rotation.x = (mv ? sw * .5 : .1) - srch;
  }
  hero.g.visible = !(S.hurt > 0 && Math.sin(t * 40) > .6);
  animNpcs(dt);
  for (let i = corpses.length - 1; i >= 0; i--) { const c = corpses[i]; c.t -= dt; if (c.z.m.mixer) c.z.m.mixer.update(dt); if (c.t <= 0 || (c.t < 110 && G.cont[c.c.id] && !G.cont[c.c.id].some(x => x) && Math.hypot(c.z.x - G.p.x, c.z.z - G.p.z) > 3)) { delete G.cont[c.c.id]; c.t = Math.min(c.t, .6); } if (c.t < .6) c.z.m.g.position.y = -(.6 - c.t) * 1.5; if (c.t <= 0) { scene.remove(c.z.m.g); corpses.splice(i, 1); } }
  for (const z of zs) {
    if (z.m.kind === 'mx') {
      z.m.g.position.set(z.x, z.state === 'feed' ? -.3 : 0, z.z); z.m.g.rotation.order = 'YXZ';
      let lean = z.state === 'feed' ? .6 : 0; if (z.rec > 0) { z.rec -= dt; lean -= Math.sin(Math.min(1, 1 - z.rec / .32) * PI) * .38; } z.m.g.rotation.set(lean, z.rot, 0);
      { const b = z.bs ?? (z.bs = z.m.g.scale.x); if (z.sq > 0) { z.sq = Math.max(0, z.sq - dt * 7); const q = z.sq * .12; z.m.g.scale.set(b * (1 + q), b * (1 - q), b * (1 + q)); } else if (z.m.g.scale.y !== b) z.m.g.scale.setScalar(b); }
      const st = z.stun > 0 ? 'idle' : z.scream > 0 ? 'scream' : z.state === 'chase' || z.state === 'shelter' ? (z.d < 1.6 && z.state === 'chase' ? 'attack' : 'run') : (z.state === 'feed' || z.state === 'trap') ? 'attack' : (z.state === 'inv' || z.state === 'wander' || z.state === 'migr') ? 'walk' : 'idle';
      playA(z.m, st, .25);
      if ((z.d || 0) < 40) z.m.mixer.update(dt * (z.sp || 1));
      const ic = z.state === 'chase' ? '!' : (z.state === 'inv' || z.state === 'look') ? '?' : '';
      if (ic !== z.ic) { z.ic = ic; z.icon.textContent = ic ? (z.tag ? z.tag + ' ' : '') + ic : ''; /* la faccina del tipo compare solo se ti ha notato */ z.icon.style.color = ic === '!' ? '#ff6a5a' : '#f0c14a'; }
      if (!ic) z.icon.style.display = 'none';
      if (ic) { const [x, y, vis] = toScreen(z.x, 2.3, z.z); z.icon.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; z.icon.style.display = vis && !SENSE.hidOut(z.x, z.z) ? '' : 'none'; }
      continue;
    }
    z.m.g.position.set(z.x, 0, z.z); z.m.g.rotation.y = z.rot;
    const s = Math.sin(z.ph) * .5; z.m.legs[0].rotation.x = s; z.m.legs[1].rotation.x = -s;
    z.m.arms[0].rotation.x = -1.45 + Math.sin(z.ph + 1) * .15; z.m.arms[1].rotation.x = -1.45 + Math.sin(z.ph + 2.5) * .15;
    z.m.body.rotation.z = Math.sin(z.ph * .5) * .06; z.m.body.position.y = 0;
    if (z.rec > 0) { z.rec -= dt; const k = Math.sin(Math.min(1, 1 - z.rec / .32) * PI); z.m.body.rotation.x = -k * .5; z.m.arms[0].rotation.x += k * .9; z.m.arms[1].rotation.x += k * .7; } else z.m.body.rotation.x = 0;
    { const b = z.bs ?? (z.bs = z.m.g.scale.x); if (z.sq > 0) { z.sq = Math.max(0, z.sq - dt * 7); const q = z.sq * .14; z.m.g.scale.set(b * (1 + q), b * (1 - q), b * (1 + q)); } else if (z.m.g.scale.y !== b) z.m.g.scale.setScalar(b); }
    const ic = z.state === 'chase' ? '!' : (z.state === 'inv' || z.state === 'look') ? '?' : '';
    if (ic !== z.ic) { z.ic = ic; z.icon.textContent = ic; z.icon.style.color = ic === '!' ? '#ff6a5a' : '#f0c14a'; }
    if (ic) { const [x, y, vis] = toScreen(z.x, 2.5, z.z); z.icon.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; z.icon.style.display = vis && !SENSE.hidOut(z.x, z.z) ? '' : 'none'; }
  }
  if (!S.dead) combatFx(dt);
  for (let i = fls.length - 1; i >= 0; i--) { const f = fls[i]; f.t -= dt; f.y += dt * .9; const [x, y] = toScreen(f.x, f.y, f.z); f.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; f.e.style.opacity = Math.min(1, f.t * 1.5); if (f.t <= 0) { f.e.remove(); fls.splice(i, 1); } }
  if (!S.drive && !freeAim() && !DLG && S.joy && Math.hypot(S.joy.x, S.joy.y) > .3 && performance.now() - (S.camT || 0) > 1500) S.yaw = lerpAngle(S.yaw, p.rot + PI, Math.min(1, dt * .9));
  camYaw = lerpAngle(camYaw, S.yaw, Math.min(1, dt * 12));
  const pt = S.drive ? Math.max(S.pitch ?? 0, .42) : S.cave ? .5 : S.inside ? 0 : freeAim() ? 0 : (S.pitch ?? 0);
  camP = lerp(camP, pt, Math.min(1, dt * 5)); const k = sstep(0, 1, camP), port = innerWidth < innerHeight;
  const el = lerp(.3, .95, k) + .12 * camIn, r = lerp(port ? 9 : 8, port ? 19 : 17, k) * (S.zoom || 1) * (S.zoomSet || 1) * (S.drive ? 1.35 : 1) * (1 - .55 * camIn) * (S.cave ? .72 : 1);
  if (S.inside) { camHx = S.inside.x; camHz = S.inside.z; } camIn = lerp(camIn, S.inside && !S.drive ? 1 : 0, Math.min(1, dt * 4));
  const fx = p.x, fz = p.z;
  const sy0 = Math.sin(camYaw), cy0 = Math.cos(camYaw), side = (1 - k) * (port ? .55 : .9) * (S.drive ? 0 : 1);
  cam.position.set(fx + sy0 * Math.cos(el) * r + cy0 * side, Math.max(1.2, Math.sin(el) * r + (1 - k) * 1.4), fz + cy0 * Math.cos(el) * r - sy0 * side);
  if (k < .75 && !S.inside && !S.cave) { const f = camOcc(fx, fz, cam.position); camF = f < camF ? Math.max(f, camF - dt * 2.4) : lerp(camF, f, Math.min(1, dt * 2)); /* avvicinamento rapido ma senza scatti */ } else camF = lerp(camF, 1, Math.min(1, dt * 3));
  if (camF < .999) { const ox = cam.position.x - fx, oz = cam.position.z - fz, ol = Math.hypot(ox, oz) || 1; cam.position.x = fx + ox * camF; cam.position.z = fz + oz * camF; cam.position.y = 1.7 + (cam.position.y - 1.7) * camF;
  }
  // dentro casa: la telecamera resta nella stanza in cui sei (niente muri tra te e lei)
  if (S.inside && !S.drive && S.inside.rr) { const h = S.inside; let rm = h.rr.find(q => p.x > q.x0 && p.x < q.x1 && p.z > q.z0 && p.z < q.z1);
    if (!rm) { let bd = 1e9; for (const q of h.rr) { const d = Math.hypot(Math.max(0, q.x0 - p.x, p.x - q.x1), Math.max(0, q.z0 - p.z, p.z - q.z1)); if (d < bd) { bd = d; rm = q; } } }
    if (rm) { const m = .32, cp = cam.position, tx = clamp(cp.x, rm.x0 + m, rm.x1 - m), tz = clamp(cp.z, rm.z0 + m, rm.z1 - m), ty = Math.min(cp.y, (h.wallH || 2.6) - .3);
      if (!S.icam || S.icamH !== h) { S.icam = new T.Vector3(tx, ty, tz); S.icamH = h; } else { const a2 = Math.min(1, dt * 7); S.icam.x = lerp(S.icam.x, tx, a2); S.icam.y = lerp(S.icam.y, ty, a2); S.icam.z = lerp(S.icam.z, tz, a2); }
      cp.copy(S.icam); } } else S.icamH = null;
  // alberi tra te e la telecamera: spariscono finché non sei passato (le chiome non ti coprono più)
  S.tfT = (S.tfT || 0) - dt; if (S.tfT <= 0) { S.tfT = .12; const cp = cam.position, now = new Set();
    if (!S.inside) { const sx = p.x - cp.x, sz = p.z - cp.z, sl = sx * sx + sz * sz || 1; for (const ch of chunks.values()) { if (Math.abs(ch.ox - p.x) > CS || Math.abs(ch.oz - p.z) > CS) continue; for (const R of ch.res) { if (R.k !== 'tree' || !R.alive || !R.im) continue; const t = ((R.x - cp.x) * sx + (R.z - cp.z) * sz) / sl; if (t < -.15 || t > .92) continue; const qx = cp.x + sx * t - R.x, qz = cp.z + sz * t - R.z; if (qx * qx + qz * qz < 2.4 * 2.4 || Math.hypot(R.x - cp.x, R.z - cp.z) < 3.4) now.add(R); } } }
    for (const R of TREEHID) if (!now.has(R)) { if (R.alive) setInst(R, true); TREEHID.delete(R); }
    for (const R of now) if (!TREEHID.has(R)) { setInst(R, false); TREEHID.add(R); } }
  // controllo finale: la telecamera non deve mai stare dentro una casa (muri o tetto)
  if (!S.inside && !S.drive) { const cp = cam.position; let n = 0; while (camInHouse(cp.x, cp.y, cp.z) && n++ < 10) { cp.x = lerp(cp.x, fx, .3); cp.z = lerp(cp.z, fz, .3); cp.y = lerp(cp.y, 1.9, .2); }
    if (camInHouse(cp.x, cp.y, cp.z)) { const dx = cp.x - fx, dz = cp.z - fz, dl = Math.hypot(dx, dz) || 1; cp.x = fx - dx / dl * 1.2; cp.z = fz - dz / dl * 1.2; cp.y = 7.5; } }
  const fv = (port ? lerp(64, 50, k) : lerp(58, 38, k)) + 8 * camIn; if (Math.abs(cam.fov - fv) > .05) { cam.fov = fv; cam.updateProjectionMatrix(); }
  tgtMark(dt, t);
  if (S.cineL && S.cineL.fn) { const C = S.cineL, n = C.fn, mx = (n.x + p.x) / 2, mz = (n.z + p.z) / 2; C.a += dt * .06; cam.position.set(mx + Math.sin(C.a) * 6.5, 3.4, mz + Math.cos(C.a) * 6.5); cam.lookAt(mx, 1, mz); if (Math.abs(cam.fov - 45) > .05) { cam.fov = 45; cam.updateProjectionMatrix(); } return; }
  if (DLG && DLG.n && DLG.n.c && !S.inside) { const n = DLG.n, dd = Math.hypot(n.x - p.x, n.z - p.z), near = dd < 8, mx = near ? (n.x + p.x) / 2 : n.x, mz = near ? (n.z + p.z) / 2 : n.z;
    if (DLG.a == null) { const base = Math.atan2(n.x - p.x, n.z - p.z) + PI / 2, alt = base + PI, dA = a2 => Math.abs(Math.atan2(Math.sin(a2 - camYaw), Math.cos(a2 - camYaw))); DLG.a = dA(base) < dA(alt) ? base : alt; }
    DLG.a += dt * .03; let R2 = Math.max(4.2, dd * .9 + 2.6), cy2 = 2.1;
    /* la telecamera del dialogo non deve finire dentro una casa: prova l'altro lato, poi si avvicina, poi sale */
    if (camInHouse(mx + Math.sin(DLG.a) * R2, cy2, mz + Math.cos(DLG.a) * R2)) { if (!camInHouse(mx + Math.sin(DLG.a + PI) * R2, cy2, mz + Math.cos(DLG.a + PI) * R2)) DLG.a += PI; else { while (R2 > 1.6 && camInHouse(mx + Math.sin(DLG.a) * R2, cy2, mz + Math.cos(DLG.a) * R2)) R2 -= .4; if (camInHouse(mx + Math.sin(DLG.a) * R2, cy2, mz + Math.cos(DLG.a) * R2)) cy2 = 7.5; } }
    cam.position.lerp(AV.set(mx + Math.sin(DLG.a) * R2, cy2, mz + Math.cos(DLG.a) * R2), Math.min(1, dt * 4));
    if (camInHouse(cam.position.x, cam.position.y, cam.position.z)) cam.position.copy(AV); cam.lookAt(mx, .35, mz); if (Math.abs(cam.fov - 42) > .05) { cam.fov = 42; cam.updateProjectionMatrix(); } return; }
  const ah = (1 - k) * (port ? 7 : 4.2) * (1 - .7 * camIn); cam.lookAt(fx - sy0 * ah + cy0 * side * (1 - camIn), lerp(1.7, .8, k) - .5 * camIn, fz - cy0 * ah - sy0 * side * (1 - camIn));
  if (S.shake > 0) { S.shake = Math.max(0, S.shake - dt * 2.4); const a = S.shake * 1.5; cam.position.x += (Math.random() - .5) * a; cam.position.y += (Math.random() - .5) * a; cam.position.z += (Math.random() - .5) * a; }
}
/* ===== DENTRO LE CASE: si vede solo l'interno; giù solo i muri tra te e la telecamera ===== */
const ICULL = new Map(), BLACKC = new T.Color(0, 0, 0);
function houseWalls(h, inside) {
  h.roof.visible = !inside;
  if (!inside) { for (const c of h.full.children) c.visible = true; h.cut.visible = false; return; }
  // visuale stanza per stanza: la telecamera sta dentro la stanza, i muri restano interi e nascondono le altre stanze
  h.cut.visible = false; for (const c of h.full.children) c.visible = c.name !== 'y';
}
function interiorCull(h) {
  const x0 = h.x - h.hw - .25, x1 = h.x + h.hw + .25, z0 = h.z - h.hd - .25, z1 = h.z + h.hd + .25;
  const hide = o => { if (!o.visible) return; if (!ICULL.has(o)) ICULL.set(o, true); o.visible = false; };
  for (const o of scene.children) {
    if (o.isLight || o.isCamera || o === hero.g) continue;
    if (o.userData.chunkGroup) { for (const c of o.children) { if (c === h.grp) { if (!c.visible) { ICULL.set(c, false); c.visible = true; } } else hide(c); } continue; }
    const p = o.position; if (!(p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1)) hide(o);
  }
}
function interiorRestore() { for (const [o, v] of ICULL) o.visible = v; ICULL.clear(); }
const mctx = $('map').getContext('2d');
// tocca la mappa: legenda delle icone
$('map').addEventListener('pointerdown', e => { e.stopPropagation(); if (!G || S.paused || DLG) return; SFX.click && SFX.click(); BMAP.open(); });
function mapLegend() {
  sysDlg('📍 Legenda', 'Mappa dello smartwatch', '', [['Chiudi', () => dlgClose()]]); DLG.tw = null; $('dlg').classList.add('done');
  const LK = ['rifugio', 'letto', 'obiettivo', 'dungeon', 'grotta', 'cassaV', 'cassaR', 'auto', 'ambulanza', 'super', 'farmacia', 'polizia', 'ferramenta', 'fattoria', 'militare', 'benzina', 'officina', 'motel', 'bunker', 'campeggio', 'pozzo', 'frutteto', 'chiesa', 'cadavere', 'antenna', 'elicottero', 'incidente'];
  $('dText').innerHTML = '<div class="mleg">' + LK.map(k => `<span><img src="${MAPI.url(k)}" alt="">${MAPI.list[k][2]}</span>`).join('') + '</div><div class="mleg-n">Case arancioni: ancora da frugare · icone grigie: già svuotate</div>'; }
function drawMap() {
  if (S.inside && S.inside.rr && !S.cave) return drawPlan();
  const W = 224, sc = 3, p = G.p, c = mctx, live = watchOn(); c.clearRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.clip(); if (!live) c.filter = 'grayscale(1) brightness(.6)';
  c.fillStyle = '#1d2316'; c.fillRect(0, 0, W, W);
  c.translate(W / 2, W / 2); c.rotate(camYaw); c.scale(sc, sc); c.translate(-p.x, -p.z);
  const BC = { forest: '#2f4020', field: '#55602c', town: '#5a5c46', lake: '#4a5a2c' };
  for (const ch of chunks.values()) {
    c.fillStyle = ch.tk === 'sea' || ch.tk === 'lake' ? '#3f7d8c' : ch.tk === 'mount' ? '#5a564c' : ch.tk === 'swamp' ? '#3e4a2a' : ch.tk === 'beach' ? '#8a805a' : BC[ch.biome]; c.fillRect(ch.ox - CS / 2, ch.oz - CS / 2, CS + .5, CS + .5);
    c.fillStyle = '#2e2d2a'; if (roadX(ch.cx, ch.cz)) c.fillRect(ch.ox - CS / 2, ch.oz - 3, CS + .5, 6); if (roadZ(ch.cx, ch.cz)) c.fillRect(ch.ox - 3, ch.oz - CS / 2, 6, CS + .5);
    if (ch.water && !ch.water.big) { c.fillStyle = '#3f7d8c'; c.beginPath(); c.arc(ch.water.x, ch.water.z, ch.water.r, 0, 7); c.fill(); }
    for (const h of ch.houses) { const left = ch.conts.some(k => k.id.startsWith(h.id + '/') && !G.cont[k.id]); c.fillStyle = h.spec ? (left ? SPEC[h.spec].col : '#7a7a70') : left ? '#e2662b' : '#6a6a62'; c.fillRect(h.x - h.hw, h.z - h.hd, h.hw * 2, h.hd * 2); }
  }
  c.fillStyle = '#8a6232'; for (const b of builds) c.fillRect(b.x - 1, b.z - 1, 2, 2);
  if (!live) { c.restore(); mapArrow(c, W); mapNorth(c, W); return; }
  for (const n of npcs) { c.fillStyle = n.hostile || n.stealing ? '#ff4a3a' : n.follow ? '#9fd67a' : n.type === 'bandit' && n.alert ? '#ffb48a' : '#7ab8ff'; c.beginPath(); c.arc(n.x, n.z, 1.4, 0, 7); c.fill(); }
  for (const z of zs) if (Math.hypot(z.x - p.x, z.z - p.z) < 22) { c.fillStyle = z.state === 'chase' ? '#ff4a3a' : '#a33'; c.beginPath(); c.arc(z.x, z.z, 1, 0, 7); c.fill(); }
  c.restore();
  c.font = '800 13px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const cy = Math.cos(camYaw), sy = Math.sin(camYaw);
  // casse e auto da frugare: icone piccole, sbiadite se già frugate
  for (const ch of chunks.values()) for (const k of ch.conts) if (k.car || (k.crate && !houseAt(k.x, k.z))) { const dx = k.x - p.x, dz = k.z - p.z, mx = (dx * cy - dz * sy) * sc, my = (dx * sy + dz * cy) * sc; if (Math.hypot(mx, my) > W / 2 - 10) continue; mapIco(c, k.k === 'ambulanza' ? 'ambulanza' : k.k === 'volante' ? 'polizia' : k.car ? 'auto' : CRATE_OF[k.k] === 'r' ? 'cassaR' : 'cassaV', W / 2 + mx, W / 2 + my, 9, null, G.cont[k.id] ? .4 : 1); }
  // edifici speciali: icona riconoscibile, sbiadita se non c'è più niente da prendere
  for (const ch of chunks.values()) for (const h of ch.houses) if (h.spec) {
    const dx = h.x - p.x, dz = h.z - p.z; let mx = (dx * cy - dz * sy) * sc, my = (dx * sy + dz * cy) * sc; const m = Math.hypot(mx, my), lim = W / 2 - 12; if (m > lim) { mx *= lim / m; my *= lim / m; }
    const left = ch.conts.some(k => k.id.startsWith(h.id + '/') && !G.cont[k.id]); mapIco(c, MAPI.list[h.spec] ? h.spec : 'casa', W / 2 + mx, W / 2 + my, 14, null, left ? 1 : .45);
  }
  { const edge = (x, z) => { const dx = x - p.x, dz = z - p.z; let mx = (dx * cy - dz * sy) * sc, my = (dx * sy + dz * cy) * sc; const m = Math.hypot(mx, my), lim = W / 2 - 12; if (m > lim) { mx *= lim / m; my *= lim / m; } return [W / 2 + mx, W / 2 + my]; };
    for (const ch of chunks.values()) { const P = ch.poi; if (!P || !G.poi || G.poi[P.id] !== 'f') continue; const [x, y] = edge(P.x, P.z); mapIco(c, MAPI.list[P.k] ? P.k : 'ignoto', x, y, 12); }
    if (G.spawn) { const [x, y] = edge(G.spawn.x, G.spawn.z); mapIco(c, 'letto', x, y, 11); }
    for (const k in G.safeH || {}) { const sh = G.safeH[k]; const [x, y] = edge(sh.x, sh.z); mapIco(c, 'rifugio', x, y, 12); }
    for (const sg of S.sig || []) { const [x, y] = edge(sg.x, sg.z); if (sg.s === 'quest') { mapIco(c, 'obiettivo', x, y, 11); continue; } c.fillStyle = 'rgba(0,0,0,.7)'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.fillStyle = sg.s === 'quest' ? '#ffcc00' : sg.s === 'animal' ? '#c9a070' : sg.known ? '#ffd36a' : sg.s === 'smoke' ? '#c9c0aa' : '#ff6a5a'; c.font = '800 13px system-ui,sans-serif'; c.fillText(sg.s === 'quest' ? '★' : sg.s === 'animal' ? '🐾' : sg.known ? '?' : sg.s === 'smoke' ? '≋' : '✦', x, y + 1); } }
  for (const mk of G.marks || []) { const dx = mk.x - p.x, dz = mk.z - p.z; let mx = (dx * cy - dz * sy) * sc, my = (dx * sy + dz * cy) * sc; const m = Math.hypot(mx, my), lim = W / 2 - 12, out = m > lim; if (out) { mx *= lim / m; my *= lim / m; } c.fillStyle = '#6ad0ff'; c.beginPath(); c.arc(W / 2 + mx, W / 2 + my, 9, 0, 7); c.fill(); c.fillStyle = '#05202c'; c.fillText(mk.n, W / 2 + mx, W / 2 + my + 1); if (out) { c.fillStyle = '#fff'; c.font = '700 10px system-ui'; c.fillText(Math.round(Math.hypot(dx, dz)) + 'm', W / 2 + mx * .78, W / 2 + my * .78); c.font = '800 13px system-ui,sans-serif'; } }
  for (const ev of G.ev || []) { if (ev.kind === 'start' || (G.cont[ev.id] && !G.cont[ev.id].some(x => x))) continue; const dx = ev.x - p.x, dz = ev.z - p.z; let mx = (dx * cy - dz * sy) * sc, my = (dx * sy + dz * cy) * sc; const m = Math.hypot(mx, my), lim = W / 2 - 12; if (m > lim) { mx *= lim / m; my *= lim / m; } const pulse = 9 + Math.sin(performance.now() / 200) * 2; c.fillStyle = 'rgba(0,0,0,.7)'; c.beginPath(); c.arc(W / 2 + mx, W / 2 + my, pulse, 0, 7); c.fill(); c.strokeStyle = '#ff5a4a'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = '#ffd36a'; c.fillText(ev.kind === 'drop' ? '▼' : '✈', W / 2 + mx, W / 2 + my + 1); }
  mapArrow(c, W); mapNorth(c, W);
}
function mapArrow(c, W) { c.save(); c.translate(W / 2, W / 2); c.rotate(PI - G.p.rot + camYaw); c.fillStyle = '#efe6d2'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 6); c.lineTo(0, 3); c.lineTo(-6, 6); c.closePath(); c.fill(); c.stroke(); c.restore(); }
/* la "N" sul bordo della minimappa: sostituisce la bussola */
function mapNorth(c, W) { const r = W / 2 - 13, x = W / 2 + Math.sin(camYaw) * r, y = W / 2 - Math.cos(camYaw) * r; c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#fff'; c.font = '900 12px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', x, y + 1); }
/* dentro una casa: la minimappa mostra la pianta, stanza per stanza */
function drawPlan() {
  const W = 224, c = mctx, h = S.inside, p = G.p, live = watchOn(); c.clearRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.clip(); c.fillStyle = '#1a1712'; c.fillRect(0, 0, W, W);
  const sc = Math.min(9, (W * .78) / (Math.max(h.hw, h.hd) * 2));
  c.translate(W / 2, W / 2); c.rotate(camYaw); c.scale(sc, sc); c.translate(-h.x, -h.z);
  if (!live) c.filter = 'grayscale(1) brightness(.6)';
  c.fillStyle = '#3a342a'; c.fillRect(h.x - h.hw - .25, h.z - h.hd - .25, h.hw * 2 + .5, h.hd * 2 + .5);
  const cur = h.rr.find(q => p.x > q.x0 && p.x < q.x1 && p.z > q.z0 && p.z < q.z1);
  for (const q of h.rr) { c.fillStyle = q === cur ? '#8a7a5c' : '#5e5444'; c.fillRect(q.x0 + .08, q.z0 + .08, q.x1 - q.x0 - .16, q.z1 - q.z0 - .16); }
  if (live) {
    for (const d of h.doors) { const mx = (d.ox + d.ix) / 2, mz = (d.oz + d.iz) / 2, rf = builds.some(b => b.k === 'porta' && Math.hypot(b.x - mx, b.z - mz) < 1.3); c.fillStyle = rf ? '#9fd67a' : '#e8d8b0'; c.fillRect(mx - .6, mz - .6, 1.2, 1.2); }
    for (const w of h.wins || []) { c.fillStyle = barrHp(w) > 0 ? '#9fd67a' : '#6ad0ff'; c.fillRect(w.x - .45, w.z - .45, .9, .9); }
    const ch = chunkAt(h.x, h.z); if (ch) for (const k of ch.conts) if (k.id.startsWith(h.id + '/')) { const done = !!G.cont[k.id], empty = done && !G.cont[k.id].some(x => x); c.fillStyle = !done ? '#ffb52e' : empty ? '#4a443a' : '#c9a86a'; c.beginPath(); c.arc(k.x, k.z, .55, 0, 7); c.fill(); if (!done) { c.strokeStyle = '#fff'; c.lineWidth = .15; c.stroke(); } }
    for (const z of zs) if (houseAt(z.x, z.z) === h) { c.fillStyle = '#ff4a3a'; c.beginPath(); c.arc(z.x, z.z, .55, 0, 7); c.fill(); }
    for (const n of npcs) if (houseAt(n.x, n.z) === h) { c.fillStyle = n.follow ? '#9fd67a' : '#7ab8ff'; c.beginPath(); c.arc(n.x, n.z, .5, 0, 7); c.fill(); }
  }
  c.restore(); c.save(); c.translate(W / 2, W / 2); c.rotate(camYaw); c.translate((p.x - h.x) * sc, (p.z - h.z) * sc); c.rotate(PI - p.rot); c.fillStyle = '#efe6d2'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -8); c.lineTo(5, 5); c.lineTo(0, 2.5); c.lineTo(-5, 5); c.closePath(); c.fill(); c.stroke(); c.restore();
  mapNorth(c, W);
  if (live) { const left = (chunkAt(h.x, h.z)?.conts || []).filter(k => k.id.startsWith(h.id + '/') && !G.cont[k.id]).length; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(W / 2 - 52, W - 30, 104, 20); c.fillStyle = left ? '#ffb52e' : '#9fd67a'; c.font = '800 11px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(left ? left + ' da frugare' : 'casa svuotata', W / 2, W - 20); }
}
/* memoria dell'esplorazione: i chunk visti da vicino diventano colorati sulla mappa grande */
function exploreAround(pcx, pcz) { G.ex = G.ex || {}; G.kn = G.kn || {}; for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const k = (pcx + dx) + ',' + (pcz + dz); G.ex[k] = 1; const ch = chunks.get(k); if (!ch) continue; for (const h of ch.houses) if (h.spec) G.kn[h.id] = [h.x, h.z, h.spec]; if (ch.caveE) G.kn[ch.caveE.id] = [ch.caveE.x, ch.caveE.z, DUNG_AT.has(k) ? 'dungeon' : 'grotta']; if (ch.fbase) G.kn['fb_' + ch.fbase.k] = [ch.ox, ch.oz, 'fazione_' + ch.fbase.k]; const P = ch.poi; if (P && G.poi && G.poi[P.id] === 'f') G.kn[P.id] = [P.x, P.z, P.k]; } }
/*<bmap>*/
/* mappa grande: si apre toccando la minimappa. Colorato = esplorato, bianco e nero = ancora da scoprire */
const BMAP = (() => {
  const st = document.createElement('style'); st.textContent = '#bmap{position:fixed;inset:0;z-index:420;background:#14120e}#bmap[hidden]{display:none}#bmap canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#bmap .bmb{position:absolute;right:calc(12px + env(safe-area-inset-right));top:calc(10px + env(safe-area-inset-top));display:flex;gap:8px}#bmap .bmz{position:absolute;right:calc(12px + env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px}#bmap button{font:800 16px system-ui,sans-serif;background:rgba(43,38,32,.92);color:#f3e7cf;border:2px solid #6a5c48;border-radius:12px;min-width:46px;height:46px;padding:0 12px;box-shadow:0 3px 0 rgba(0,0,0,.4)}#bmap .bmt{position:absolute;left:calc(14px + env(safe-area-inset-left));top:calc(12px + env(safe-area-inset-top));color:#f3e7cf;font:900 18px system-ui,sans-serif;text-shadow:0 2px 3px #000;pointer-events:none}#bmap .bmt small{display:block;font:600 12px system-ui,sans-serif;color:#cfc4ae}';
  document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'bmap'; box.hidden = true; box.innerHTML = '<canvas></canvas><div class="bmt">Mappa<small>Colorato: già esplorato · grigio: da scoprire</small></div><div class="bmb"><button data-b="leg">?</button><button data-b="me">📍</button><button data-b="x">✕</button></div><div class="bmz"><button data-b="in">+</button><button data-b="out">−</button></div>';
  document.body.appendChild(box); const cv = box.querySelector('canvas'), c = cv.getContext('2d');
  let vx = 0, vz = 0, zm = 16, wasP = false, open = false; const BCOL = new Map();
  const COL = { forest: '#4c7a34', field: '#9aa04c', town: '#a09a7c', lake: '#6a8a3e' };
  const grey = hex => { const n = parseInt(hex.slice(1), 16), l = Math.round(((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) * .3 + 38); return `rgb(${l},${l},${l})`; };
  const bio = (cx, cz) => { const k = cx + ',' + cz; let b = BCOL.get(k); if (!b) { b = biomeOf(cx, cz); BCOL.set(k, b); if (BCOL.size > 60000) BCOL.clear(); } return b; };
  const TCOL = { sea: '#3a6a86', lake: '#3f7d8c', beach: '#d6c690', mount: '#9a9484', swamp: '#5e6c3c', forest: '#4c7a34', vine: '#a8a446', field: '#a8a856', town: '#a89e84', road: '#3a3630' };
  const LABELS = [['MONTI DEL LUPO', 1500, 120, 1.25], ['BOSCO NERO', 330, 800, 1.15], ['PALUDE MORTA', 560, 1400, 1.05], ['VIGNETI', 1600, 1780, 1], ['MARE ADRIATICO', 2950, 900, 1.15], ['Isola del Faro', 2980, 420, .8], ['Lago Scuro', 960, 880, .8], ['La Diga', 1860, 140, .75]];
  let IMGc = null, IMGg = null, OX = 0, OZ = 0;
  function buildImg() { const B = ATLAS.B, m = 6; OX = B.cx0 - m; OZ = B.cz0 - m; const w = B.cx1 - B.cx0 + 1 + 2 * m, h = B.cz1 - B.cz0 + 1 + 2 * m;
    const mk = () => { const cv2 = document.createElement('canvas'); cv2.width = w; cv2.height = h; return cv2; }; IMGc = mk(); IMGg = mk(); const ic = IMGc.getContext('2d'), ig = IMGg.getContext('2d'), dc = ic.createImageData(w, h), dg = ig.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const cx = OX + i, cz = OZ + j, t = ATLAS.tk(cx, cz), rd = ATLAS.road(cx, cz), tw = ATLAS.town(cx, cz); const hex = rd && t !== 'sea' && t !== 'lake' ? TCOL.road : tw ? TCOL.town : TCOL[t]; const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, k = (j * w + i) * 4;
      const sh = ((cx * 7 + cz * 13) & 7) - 3.5; dc.data[k] = r + sh; dc.data[k + 1] = g + sh; dc.data[k + 2] = b + sh; dc.data[k + 3] = 255;
      const l = (r * .3 + g * .59 + b * .11) * .42 + 30 + sh, wl = t === 'sea' || t === 'lake'; dg.data[k] = wl ? l * .8 : l; dg.data[k + 1] = wl ? l * .9 : l; dg.data[k + 2] = wl ? l * 1.15 : l; dg.data[k + 3] = 255; }
    ic.putImageData(dc, 0, 0); ig.putImageData(dg, 0, 0); }
  const hexB = (c, x, y, r, col, em) => { c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 - PI / 2; c.lineTo(x + Math.cos(a) * r + 2, y + Math.sin(a) * r + 3); } c.fill(); c.fillStyle = col; c.strokeStyle = '#1e1610'; c.lineWidth = r * .14; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 - PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1e1610'; c.font = `900 ${r}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(em, x, y + r * .06); };
  const lab = (c, t, x, y, sz, col) => { c.font = `900 ${sz}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = sz / 4; c.strokeStyle = 'rgba(20,14,8,.85)'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  function draw() {
    if (!open) return; if (!IMGc) buildImg(); const W = cv.width = innerWidth * devicePixelRatio, H = cv.height = innerHeight * devicePixelRatio, dp = devicePixelRatio, z = zm * dp;
    c.fillStyle = '#14120e'; c.fillRect(0, 0, W, H); c.imageSmoothingEnabled = zm < 3.5;
    const sx = cx => W / 2 + (cx - vx) * z, sy = cz => H / 2 + (cz - vz) * z, ex = G.ex || {};
    c.drawImage(IMGg, sx(OX - .5), sy(OZ - .5), IMGg.width * z, IMGg.height * z);
    // le zone esplorate a colori
    const cx0 = vx - W / 2 / z - 1, cx1 = vx + W / 2 / z + 1, cz0 = vz - H / 2 / z - 1, cz1 = vz + H / 2 / z + 1;
    for (const k in ex) { const q = k.indexOf(','), cx = +k.slice(0, q), cz = +k.slice(q + 1); if (cx < cx0 || cx > cx1 || cz < cz0 || cz > cz1) continue; const i = cx - OX, j = cz - OZ; if (i < 0 || j < 0 || i >= IMGc.width || j >= IMGc.height) continue; c.drawImage(IMGc, i, j, 1, 1, sx(cx - .5), sy(cz - .5), z + .6, z + .6); }
    const P = (x, wz) => [W / 2 + (x / CS - vx) * z, H / 2 + (wz / CS - vz) * z], PI2 = (X, Y) => P(ATLAS.fromX(X), ATLAS.fromY(Y)), r = Math.max(9, Math.min(16, z * .55)) * dp / (dp > 1 ? 1.4 : 1);
    // nomi della cartina
    for (const [t, X, Y, k] of LABELS) { const [x, y] = PI2(X, Y); lab(c, t, x, y, Math.max(11, Math.min(30, zm * 2.2)) * k * dp, '#efe6d2'); }
    for (const t of ATLAS.TOWNS) { const [x, y] = P(t.cx * CS, t.cz * CS); lab(c, t.n, x, y - Math.max((t.t === 'city' ? t.r : 2.4) * z, 22 * dp), (t.t === 'city' ? 15 : 12) * dp, '#fff2d0'); }
    for (const b of builds) { const [x, y] = P(b.x, b.z); c.fillStyle = '#c8a060'; c.fillRect(x - 2 * dp, y - 2 * dp, 4 * dp, 4 * dp); }
    if (z > 5 * dp) for (const k in G.kn || {}) { const [x0, z0, sp] = G.kn[k]; if (!MAPI.list[sp]) continue; const [x, y] = P(x0, z0); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; MAPI.draw(c, sp, x, y, r * .85); }
    // basi delle fazioni (la Rocca la conosci, le altre quando le hai viste) e dungeon scoperti
    for (const f of ATLAS.FACT) { const known = f.k === 'rocca' || (G.kn && G.kn['fb_' + f.k]); const [x, y] = P(f.x, f.z); if (!known) continue; hexB(c, x, y, 15 * dp, f.col, f.em); lab(c, f.n.toUpperCase(), x, y + 26 * dp, 11 * dp, '#fff'); }
    for (const d of ATLAS.DUNG) { const kn = G.kn && G.kn[d.id]; if (!kn) continue; const [x, y] = P(kn[0], kn[1]); MAPI.draw(c, 'dungeon', x, y, r); lab(c, d.n, x, y + r + 9 * dp, 10 * dp, '#fff'); lab(c, '★'.repeat(d.st), x, y + r + 21 * dp, 10 * dp, '#ffcf4a'); }
    for (const k in G.safeH || {}) { const [x, y] = P(G.safeH[k].x, G.safeH[k].z); MAPI.draw(c, 'rifugio', x, y, r); }
    if (G.spawn) { const [x, y] = P(G.spawn.x, G.spawn.z); MAPI.draw(c, 'letto', x, y, r); }
    for (const sg of S.sig || []) if (sg.s === 'quest') { const [x, y] = P(sg.x, sg.z); MAPI.draw(c, 'obiettivo', x, y, r * 1.1); }
    c.font = `900 ${12 * dp}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const mk of G.marks || []) { const [x, y] = P(mk.x, mk.z); c.fillStyle = '#6ad0ff'; c.beginPath(); c.arc(x, y, 10 * dp, 0, 7); c.fill(); c.fillStyle = '#05202c'; c.fillText(mk.n, x, y + dp); }
    { const [x, y] = P(G.p.x, G.p.z); c.save(); c.translate(x, y); c.rotate(PI - G.p.rot); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2 * dp; c.beginPath(); c.moveTo(0, -11 * dp); c.lineTo(8 * dp, 8 * dp); c.lineTo(0, 4 * dp); c.lineTo(-8 * dp, 8 * dp); c.closePath(); c.stroke(); c.fill(); c.restore(); }
    if (S.bmFocus) { const [x, y] = P(S.bmFocus[0], S.bmFocus[1]); MAPI.draw(c, 'obiettivo', x, y, r * 1.3); }
    c.fillStyle = '#c0392b'; c.beginPath(); c.arc(W / 2, 30 * dp, 13 * dp, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `900 ${12 * dp}px system-ui,sans-serif`; c.textAlign = 'center'; c.fillText('N', W / 2, 31 * dp);
    const unit = z * 31.25 > 160 * dp ? 100 : z * 31.25 > 40 * dp ? 500 : 1000, mpx = unit / CS * z; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(12 * dp, H - 34 * dp, mpx + 16 * dp, 24 * dp); c.fillStyle = '#f3e7cf'; c.fillRect(20 * dp, H - 20 * dp, mpx, 3 * dp); c.font = `700 ${10 * dp}px system-ui`; c.textAlign = 'left'; c.fillText(unit >= 1000 ? '1 km' : unit + ' m', 20 * dp, H - 27 * dp);
    const PN = ATLAS.placeName(Math.round(G.p.x / CS), Math.round(G.p.z / CS)); box.querySelector('.bmt').innerHTML = (PN.n || 'Mappa') + '<small>' + (PN.sub ? PN.sub + ' · ' : '') + 'colorato: esplorato · grigio: da scoprire</small>';
  }
  function show(fx, fz) { if (!G) return; open = true; wasP = S.paused; S.paused = true; vx = (fx ?? G.p.x) / CS; vz = (fz ?? G.p.z) / CS; S.bmFocus = fx != null ? [fx, fz] : null; if (fx != null) zm = 7; box.hidden = false; draw(); }
  function hide() { open = false; box.hidden = true; S.paused = wasP; }
  const ptr = new Map(); let pd0 = 0, zm0 = zm;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pd0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zm0 = zm; } });
  cv.addEventListener('pointermove', e => { const q = ptr.get(e.pointerId); if (!q) return; if (ptr.size === 1) { vx -= (e.clientX - q[0]) / zm; vz -= (e.clientY - q[1]) / zm; } ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; zm = Math.max(1.2, Math.min(40, zm0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / (pd0 || 1))); } draw(); });
  const up = e => { ptr.delete(e.pointerId); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { zm = Math.max(1.2, Math.min(40, zm * (e.deltaY < 0 ? 1.15 : .87))); draw(); e.preventDefault(); }, { passive: false });
  box.querySelector('.bmb').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; SFX.click && SFX.click(); if (b.dataset.b === 'x') hide(); else if (b.dataset.b === 'me') { vx = G.p.x / CS; vz = G.p.z / CS; draw(); } else if (b.dataset.b === 'leg') { hide(); mapLegend(); } });
  box.querySelector('.bmz').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; zm = Math.max(1.2, Math.min(40, zm * (b.dataset.b === 'in' ? 1.4 : 1 / 1.4))); draw(); });
  addEventListener('resize', draw);
  return { open: show, close: hide, draw, get isOpen() { return open; } };
})();
/*</bmap>*/
const resize = () => { ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = innerWidth < innerHeight ? 50 : 38; cam.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; const t = now / 1000;
  const gdt = S.hitstop > 0 ? (S.hitstop -= dt, dt * .08) : dt;
  if (G && !S.paused) step(gdt);
  if (G) {
    if (S.xpT > 0) { S.xpT -= dt; if (S.xpT <= 0 && S.xpAcc) { floater(G.p.x, 2.9, G.p.z, '+' + S.xpAcc + ' XP', '#9fe36a'); S.xpAcc = 0; } }
    light(t); animate(gdt, t); crateTick(dt); if (TAPR.userData.t > 0) { TAPR.userData.t -= dt; TAPR.material.opacity = Math.max(0, TAPR.userData.t / .6) * .9; TAPR.scale.setScalar(1 + (1 - TAPR.userData.t / .6) * .6); } if (G && !S.paused) furnTick(gdt); if (S.intro) introTick(dt); if (S.cineL) cineTick(dt); dlgTick(dt); babTick(dt); questMark(); FX.tick(dt); S.ppT = (S.ppT || 0) - dt; if (S.ppT <= 0) { S.ppT = .3; partyHUD(); } SKY.tick(dt, G.t % CYC); SENSE.tick(dt); SENSE.houseView(dt); renderPreview(dt);
    S.uiT -= dt; if (S.uiT <= 0) { S.uiT = .2; bars(); hotbar(); { const v = S.vt = vaultTarget(), sh = !!v; if (bV.hidden === sh) { bV.hidden = !sh; if (sh && !G.tipVault2) { G.tipVault2 = 1; tipNote('Tocca SCAVALCA per saltare staccionate, auto e finestre aperte', '#9fd67a'); } } } if (S.ctx) { const k = S.ctx.k; if (bA.dataset.k !== k) { bA.dataset.k = k; bA.innerHTML = `<em>${CTXI[k]}</em><small>${LABEL[k]}</small>`; bA.classList.toggle('off', k === 'none'); } }
      const wid = G.eq.mano ? G.eq.mano.id : 'pugni', am = weapon() && weapon().gun ? count('munizioni') : -1, sig = wid + '|' + am; if (bK.dataset.s !== sig) { bK.dataset.s = sig; bK.innerHTML = (wid === 'pugni' ? '<em>' + ZICO.svg('fist') + '</em>' : ico(wid)) + (am >= 0 ? `<b class="ammo${am ? '' : ' no'}">${am}</b>` : ''); } }
    S.mapT -= dt; if (S.mapT <= 0) { S.mapT = .3; drawMap(); }
    if (S.inside && !S.drive) { houseWalls(S.inside, true); interiorCull(S.inside); } else if (ICULL.size) interiorRestore();
    ren.render(scene, cam);
  }
  requestAnimationFrame(loop);
}

/* ================= AVVIO ================= */
function clearWorld() { clearCars(); if (hero && hero.g) hero.g.visible = true;
  for (const [k, ch] of chunks) dropChunk(k, ch);
  while (zs.length) killZombie(zs[0], false); while (builds.length) removeBuild(builds[0]);
  fls.forEach(f => f.e.remove()); fls.length = 0; S.inside = null; for (const k in evObjs) { scene.remove(evObjs[k].g); delete evObjs[k]; } S.horde = null; const he = $('horde'); if (he) he.hidden = true;
  favorClear(); raidEnd(); while (corpses.length) scene.remove(corpses.pop().z.m.g);
  while (npcs.length) removeNpc(npcs[0]); clearAnimals(); clearFolk();
}
// in orizzontale: su Android prova a mettere a schermo intero e bloccare la rotazione
function goLandscape() { try { if (!matchMedia('(pointer:coarse)').matches || document.fullscreenElement || !document.documentElement.requestFullscreen) return; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (_) {} }
function begin(g) { goLandscape();
  const keepB = (g.builds || []).slice(); // clearWorld svuota la lista se g è la partita in corso (rinascita): la base non va persa
  clearWorld(); G = g; G.builds = keepB; S.cave = null; if (G.cave) { G.p.x = G.cave.rx; G.p.z = G.cave.rz; G.cave = null; } { const pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS); if (ATLAS.wet(pcx, pcz) || !ATLAS.inB(pcx, pcz)) { const [dx, dz] = ATLAS.dry(Math.max(ATLAS.B.cx0, Math.min(ATLAS.B.cx1, pcx)), Math.max(ATLAS.B.cz0, Math.min(ATLAS.B.cz1, pcz))); G.p.x = dx * CS; G.p.z = dz * CS; } } fitInv(); S.dead = false; S.search = null; S.sneak = false; $('bSneak').setAttribute('aria-pressed', 'false');
  G.eq.polso = G.eq.polso || null; G.npcGone = G.npcGone || {}; G.followers = G.followers || []; G.xp = G.xp || 0; G.lvl = G.lvl || 0; G.sk = G.sk || {}; if (!G.seen) { G.seen = {}; for (const s2 of [...G.inv, ...Object.values(G.eq)]) if (s2) G.seen[s2.id] = 1; }
  sagaMigrate(); refreshHero(); for (const b of G.builds.slice()) addBuild(b); syncBuilds();
  for (const f of G.followers) if (f.type === 'trait') { f.type = 'civ'; f.betrayT = null; }
  for (const f of G.followers) { const atCom = f.mode === 'com' && G.com; spawnNpc(Object.assign({}, f, { x: atCom ? G.com.x + 2 * RND() - 1 : G.p.x - 1.5 - RND(), z: atCom ? G.com.z + 2 * RND() - 1 : G.p.z - 1.5 - RND(), follow: true, chunk: 'follow' })); }
  updateChunks(); bars(); xpBar(); hotSig = ''; hotbar(); drawMap(); applySettings();
  $('start').hidden = true; $('dead').hidden = true; S.paused = false;
  S.wOn = null; G.marks = G.marks || []; G.mode = G.mode === 'normale' || !G.mode ? 'libera' : G.mode; S.drive = null; G.books = G.books || {}; G.cars = G.cars || {}; if (G.mode === 'storia') storyStart();
  if (!G.intro && G.t < 25) startIntro(); else toast('Giorno ' + (Math.floor(G.t / CYC) + 1) + '.');
  save();
}
for (const m of ['storia', 'libera', 'estrema']) { $('n_' + m).onclick = () => newMode(m); $('c_' + m).onclick = () => { const s = loadMode(m); begin(s || newG(m)); }; }
$('mapw').onclick = () => markMenu();

$('bAgain').onclick = () => {
  if (G && G.mode !== 'estrema' && G.p.dead) { const bed = builds.find(b => b.k === 'letto' || b.k === 'sacco'); G.p.dead = 0; G.p.x = G.spawn ? G.spawn.x : bed ? bed.x + 1 : ROCCA.P1[0]; G.p.z = G.spawn ? G.spawn.z : bed ? bed.z + 1 : ROCCA.P1[1]; G.p.hp = 70; G.p.hun = Math.max(G.p.hun, 50); G.p.thi = Math.max(G.p.thi, 50); while (zs.length) killZombie(zs[0], false); begin(G); return; }
  begin(newG(G ? G.mode : 'libera'));
};
const sv = loadSave();
setTimeout(refreshStart, 0);
setTimeout(() => { // avviso se questo browser rischia di non tenere i salvataggi
  let ok = true; try { localStorage.setItem('zm_t', '1'); ok = localStorage.getItem('zm_t') === '1'; localStorage.removeItem('zm_t'); } catch (_) { ok = false; }
  const ua = navigator.userAgent || '', inApp = /FBAN|FBAV|Instagram|WhatsApp|Telegram|Line\/|Snapchat|TikTok|; wv\)/i.test(ua), framed = (() => { try { return window.top !== window; } catch (_) { return true; } })();
  const n = $('startNote'); if (!n) return;
  if (!ok) n.innerHTML = '⚠️ <b>Questo browser non salva la partita</b> (forse sei in navigazione privata). Apri il gioco in Safari o Chrome normale.';
  else if (inApp) n.innerHTML = '⚠️ <b>Sei nel browser di un\'app</b>: qui i salvataggi possono sparire. Tocca ⋯ e scegli «Apri nel browser».';
  else if (framed) n.innerHTML = 'Per salvare sempre la partita, gioca dal link diretto e aggiungilo alla schermata Home.';
}, 50);
const MBTN = () => document.querySelectorAll('#start .mb button'); MBTN().forEach(b => b.disabled = true);
loadAssets(f => { $('loadMsg').textContent = 'Carico i modelli… ' + Math.round(f * 100) + '%'; }).then(() => { $('load').remove(); MBTN().forEach(b => b.disabled = false); });
/*<world>*/
/* ================= MONDO VIVO: nomi, cartelli, cartelloni, luoghi tra un paese e l'altro ================= */
const TOWNS = ['Valbruna', 'Montefosco', 'Borgorotto', 'Castelvecchio', 'Pianosecco', 'Roccasalda', 'San Ferdinando', 'Villanera', 'Pontelungo', 'Fontechiara', 'Collealto', 'Poggioverde', 'Torremara', 'Pratobello', 'Acquaviva', 'Serralunga', 'Casalfreddo', 'Campodoro', 'Rivalta', 'Sassonero', 'Montecupo', 'Lagoscuro', 'Vallerana', 'Borgofranco', 'Castelnuovo', 'Pietralba', 'Malvento', 'Santa Brigida', 'San Rocco', 'Ripalta', 'Cerreto', 'Fossombra', 'Monteferro', 'Valdicorte', 'Boscorotto', 'Ventoso', 'Terranera', 'Cardeto', 'Selvapiana', 'Morrovalle'];
function townName(ix, iz) { return TOWNS[(hi(ix, iz, G.seed + 5) >>> 0) % TOWNS.length]; }
/* avviso quando cambi zona della mappa: Bosco Nero, Palude Morta, territorio di una fazione… */
function regionTick(pcx, pcz, inTown) { if (inTown || S.cave) return; const P = ATLAS.placeName(pcx, pcz), k = P.n + '|' + P.sub; if (k === S.regK) { S.regT = 0; return; } S.regT = (S.regT || 0) + 1; if (S.regT < 3 && S.regK) return; const first = S.regK == null; S.regK = k; S.regT = 0; if (first) return; G.regV = G.regV || {}; const nw = !G.regV[P.n]; G.regV[P.n] = 1; toast((nw ? '🗺️ ' : '') + P.n + (P.sub ? ' · ' + P.sub : ''), nw ? '#ffd36a' : '#c9c0aa'); if (nw) gainXP(5, G.p.x, G.p.z); }
const fmtDist = d => d >= 950 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.max(50, Math.round(d / 50) * 50) + ' m';
// il prossimo paese lungo una strada principale, nella direzione (dx,dz)
function nextTown(cx, cz, dx, dz) {
  let best = null, bd = 1e9; for (const t of ATLAS.TOWNS) { const vx = t.cx - cx, vz = t.cz - cz, d = Math.hypot(vx, vz); if (d < 1.5 || d > 170) continue; if ((vx * dx + vz * dz) / d < .55) continue; if (d < bd) { bd = d; best = t; } }
  return best ? { n: best.n, d: bd * CS, t: best.t } : null;
}
const TXM = new Map(), SIGNBACK = SM({ color: L('#8a9096') });
function textMat(key, w, h, draw) { if (TXM.has(key)) return TXM.get(key); const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const m = SM({ map: t, roughness: .85 }); TXM.set(key, m); return m; }
// trasforma coordinate locali (ruotate di ry) in coordinate del mondo
const kit = (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; };
function plane(ch, mat, w, h, x, y, z, ry) { const g = new T.PlaneGeometry(w, h), m = new T.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; ch.group.add(m); ch.disp.push(g); return m; }
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// cartello stradale blu, come quelli veri fuori città
function roadSignMat(txt, arrow) {
  return textMat('rs|' + txt + arrow, 512, 128, (g, w, h) => {
    g.fillStyle = '#1d4e9a'; roundRect(g, 4, 4, w - 8, h - 8, 16); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 7; roundRect(g, 14, 14, w - 28, h - 28, 10); g.stroke();
    g.fillStyle = '#fff'; g.font = '800 46px system-ui,sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(arrow, 30, h / 2 + 2); g.fillText(txt, 92, h / 2 + 2, w - 120);
    g.fillStyle = 'rgba(120,90,60,.25)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 10, 2 + Math.random() * 5);
  });
}
function townSignMat(name) {
  return textMat('ts|' + name, 512, 160, (g, w, h) => {
    g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a1a1a'; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#1a1a1a'; g.font = '800 64px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name.toUpperCase(), w / 2, h / 2 + 3, w - 70);
    g.strokeStyle = 'rgba(190,30,20,.85)'; g.lineWidth = 9; g.beginPath(); g.moveTo(40, h - 30); g.lineTo(w - 50, 34); g.stroke();
  });
}
function woodSignMat(txt, left) {
  return textMat('ws|' + txt + (left ? '<' : '>'), 512, 128, (g, w, h) => {
    if (left) { g.translate(w, 0); g.scale(-1, 1); }
    g.fillStyle = '#9a6a3a'; g.beginPath(); g.moveTo(0, 10); g.lineTo(w - 60, 6); g.lineTo(w - 4, h / 2); g.lineTo(w - 60, h - 6); g.lineTo(0, h - 10); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(60,35,15,.5)'; g.lineWidth = 3; for (let y = 30; y < h; y += 30) { g.beginPath(); g.moveTo(6, y); g.lineTo(w - 70, y + 3); g.stroke(); }
    if (left) { g.setTransform(1, 0, 0, 1, 0, 0); }
    g.fillStyle = '#2a170a'; g.font = '800 50px system-ui,sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(txt, left ? 84 : 26, h / 2 + 3, w - 110);
  });
}
const ADS = [['PIZZERIA DA GINO', '#c83a2a', '#fff2d8', 'forno a legna'], ['GELATI FRIZZ', '#3aa0d8', '#fff', 'il fresco che ti salva'], ['MOTEL STELLA', '#8a3a9a', '#ffe8a0', 'camere con TV'], ['AUTO BARONI', '#e8b030', '#1a1a1a', 'usato garantito'], ['LATTE MUCCA FELICE', '#58a848', '#fff', 'dalla nostra fattoria'], ['VOTA ROSSI', '#2a4a8a', '#fff', 'per un paese sicuro'], ['CINEMA ESTIVO', '#1a1a2a', '#f0d050', 'ogni sabato sera'], ['SUPER CONVENIENZA', '#d83a5a', '#fff', 'prezzi bassi tutti i giorni']];
const GRAF = ['LORO SENTONO TUTTO', 'NON FIDARTI DI NESSUNO', 'GIULIA TI CERCO - MARCO', 'DI NOTTE CORRI', 'SIAMO ANDATI VIA', 'NON ENTRATE IN CITTÀ', 'CHI LEGGE È ANCORA VIVO', 'MIRATE ALLA TESTA', 'NESSUNO VERRÀ'];
function billboardMat(seed, msg, arrow) {
  return textMat('bb|' + seed + '|' + msg + arrow, 512, 256, (g, w, h) => {
    const R2 = rng(seed), ad = ADS[(R2() * ADS.length) | 0];
    g.fillStyle = ad[1]; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(w * .82, h * .3, 120, 0, 7); g.fill();
    g.fillStyle = ad[2]; g.font = '900 54px system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(ad[0], 26, 84, w - 50);
    g.font = 'italic 600 30px system-ui,sans-serif'; g.fillText(ad[3], 30, 126, w - 60);
    // il manifesto è vecchio: strappi e sbiaditure
    g.fillStyle = 'rgba(240,235,220,.55)'; for (let i = 0; i < 7; i++) { const x = R2() * w, y = R2() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x + (R2() - .3) * 90, y + (R2() - .3) * 70); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, w, h);
    if (msg) { // scritta a spray dei sopravvissuti
      g.save(); g.translate(w / 2, h * .66); g.rotate((R2() - .5) * .12); g.font = '900 ' + (msg.length > 18 ? 38 : 48) + 'px Impact,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.35)'; g.strokeText(msg, 0, 0, w - 40); g.fillStyle = R2() < .6 ? '#d81e1e' : '#111'; g.fillText(msg, 0, 0, w - 40);
      if (arrow) { g.font = '900 64px system-ui,sans-serif'; g.fillText(arrow, 0, 62); }
      for (let i = 0; i < 30; i++) { g.globalAlpha = .5; g.fillRect((R2() - .5) * w * .8, (R2() - .5) * 60, 2, 4 + R2() * 14); } g.restore();
    }
  });
}

/* --- luoghi tra un paese e l'altro --- */
const POI_N = { incidente: 'Incidente stradale', campeggio: 'Campeggio abbandonato', pozzo: 'Pozzo', frutteto: 'Frutteto', campi: 'Campi coltivati', torre: 'Torre di avvistamento', elicottero: 'Elicottero militare caduto', chiesa: 'Chiesetta in rovina', cadavere: 'Viaggiatore morto', antenna: 'Antenna radio', autofumo: 'Auto incidentata', pontile: 'Pontile sul lago' };
const SPEC_ICO = { super: 'cart', farmacia: 'pharm', polizia: 'siren', ferramenta: 'hammer', fattoria: 'wheat', militare: 'helmet', benzina: 'fuel', officina: 'wrench', motel: 'bed', baita: 'house', bunker: 'bunker' };
const POI_ICO = { incidente: 'boom', campeggio: 'tent', pozzo: 'drop', frutteto: 'apple', campi: 'wheat', torre: 'tower', elicottero: 'plane', chiesa: 'cross', cadavere: 'skull', antenna: 'antenna', autofumo: 'fire', pontile: 'anchor' };
// icona disegnata sulla mappa dentro un bollino
function mapIco(c, name, x, y, r, ring, alpha) { MAPI.draw(c, name, x, y, r, alpha); }
const POI_IC = { incidente: '!', campeggio: '⛺', pozzo: '💧', frutteto: '🍎', campi: '🌾', torre: 'T', elicottero: '✈', chiesa: '✝', cadavere: '☠', antenna: 'A', autofumo: '!', pontile: '⚓' };
const POI_SMOKE = { elicottero: 1, incidente: 1, autofumo: 1 };
const POI_GRAF = { pozzo: 'ACQUA PULITA', campeggio: 'CAMPO - SCORTE', frutteto: 'FRUTTA', elicottero: 'ELICOTTERO! ARMI', torre: 'TORRE: SI VEDE TUTTO', chiesa: 'RIFUGIO IN CHIESA', antenna: 'ANTENNA', campi: 'CAMPI: NASCONDETEVI NEL MAIS', pontile: 'BARCA AL LAGO' };
function poiAt(cx, cz) {
  if (cx === SCUOLA.cx && cz === SCUOLA.cz) return null;
  if (FACT_AT.has(cx + ',' + cz) || DUNG_AT.has(cx + ',' + cz) || ATLAS.wet(cx, cz)) return null;
  if (Math.abs(cx) + Math.abs(cz) <= 2 || (cx === ROCCA.cx && cz === ROCCA.cz) || (cx === DEPOT.cx && cz === DEPOT.cz)) return null;
  const b = biomeOf(cx, cz); if (b === 'town') return null;
  const rX = roadX(cx, cz), rZ = roadZ(cx, cz); if (rX && rZ) return null;
  const r = rng(hi(cx, cz, G.seed + 333)), v = r(); let k = null;
  if (b === 'lake') k = v < .5 ? 'pontile' : null;
  else if (rX || rZ) k = v < .06 ? 'incidente' : v < .1 ? 'autofumo' : v < .13 ? 'cadavere' : null;
  else if (b === 'field') k = v < .05 ? 'campeggio' : v < .09 ? 'pozzo' : v < .13 ? 'frutteto' : v < .2 ? 'campi' : v < .225 ? 'torre' : v < .245 ? 'elicottero' : v < .27 ? 'chiesa' : v < .3 ? 'cadavere' : v < .315 ? 'antenna' : v < .335 ? 'autofumo' : null;
  else k = v < .06 ? 'campeggio' : v < .09 ? 'torre' : v < .105 ? 'elicottero' : v < .14 ? 'cadavere' : v < .16 ? 'pozzo' : v < .18 ? 'autofumo' : null;
  if (!k) return null;
  const ox = cx * CS, oz = cz * CS; let x = ox + (r() - .5) * 10, z = oz + (r() - .5) * 10;
  if (rX) z = k === 'incidente' ? oz : oz + (r() < .5 ? -1 : 1) * 9; if (rZ) x = k === 'incidente' ? ox : ox + (r() < .5 ? -1 : 1) * 9;
  if (k === 'incidente') { if (rX) x = ox + (r() - .5) * 10; else z = oz + (r() - .5) * 10; }
  return { k, x, z, id: 'poi' + cx + ',' + cz, cx, cz, ry: ((r() * 4) | 0) * PI / 2, lit: r() < .55, rs: hi(cx, cz, G.seed + 334) };
}
const poiSig = P => POI_SMOKE[P.k] || (P.k === 'campeggio' && P.lit) ? 'smoke' : P.k === 'antenna' ? 'light' : null;
function addSmoke(ch, x, z, col, big) {
  const S2 = { x, z, sp: [], big: big || 1 };
  for (let i = 0; i < 12; i++) { const sp = new T.Sprite(smokeMat(col || '#3a3632', { fog: false })); sp.userData.ph = i / 12 + Math.random() * .08; sp.userData.ox = (Math.random() - .5) * .8; ch.group.add(sp); S2.sp.push(sp); }
  ch.smokes.push(S2);
}
function addFire(ch, x, z) {
  const o = { x, z, fl: [], poi: 1 };
  if (flipOk('flame')) { [[0, 0, 1.2, 2.1], [.2, .12, .85, 1.5], [-.18, -.1, .8, 1.4]].forEach(([dx, dz, w, h], i) => { const sp = flameSprite(w, h, i * 21); sp.userData.ox = dx; sp.userData.oz = dz; sp.position.set(x + dx, .25, z + dz); ch.group.add(sp); o.fl.push(sp); }); for (let i = 0; i < 5; i++) { const sp = new T.Sprite(smokeMat('#6a645c')); sp.userData = { ph: i / 5 + Math.random() * .2, smoke: 1, ox: (Math.random() - .5) * .35, oz: (Math.random() - .5) * .35 }; ch.group.add(sp); o.fl.push(sp); } flames.push(o); ch.flames.push(o); return; }
  for (let i = 0; i < 14; i++) { const smoke = i >= 10, sp = new T.Sprite(new T.SpriteMaterial({ map: smoke ? SMOKE_TEX : FIRE_TEX, color: smoke ? '#6a645c' : '#ffffff', transparent: true, depthWrite: false, blending: smoke ? T.NormalBlending : T.AdditiveBlending, opacity: 0 })); sp.userData = { ph: i / 10 + Math.random() * .3, smoke, ox: (Math.random() - .5) * .35, oz: (Math.random() - .5) * .35 }; sp.position.set(x, .4, z); ch.group.add(sp); o.fl.push(sp); }
  flames.push(o); ch.flames.push(o);
}
function poiCar(ch, x, z, rot, id, tilt) {
  const VQ = ['q_Vehicle_Pickup', 'q_Vehicle_Sports', 'q_Vehicle_Truck', 'ar_car', ...N_CARS.filter(n => PROPS[n])], vq = VQ[(hi(x * 10 | 0, z * 10 | 0, 3) >>> 0) % VQ.length];
  const wr = PROPS[vq] && propInst(vq, 2, vq.includes('Truck') ? 5.2 : 4.5);
  const w2 = new T.Group();
  if (wr) { wr.rotation.y = PI / 2; w2.add(wr); } else { const m = new T.Mesh(GEO.car[(hi(x | 0, z | 0, 4) >>> 0) % 5], CARM); w2.add(m); }
  w2.position.set(x, 0, z); w2.rotation.set(tilt ? tilt[0] : 0, rot, tilt ? tilt[1] : 0); w2.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ch.group.add(w2);
  const fx = Math.cos(rot), fz = -Math.sin(rot);
  ch.col.push({ t: 'c', x: x + fx * 1.05, z: z + fz * 1.05, r: 1.05 }, { t: 'c', x: x - fx * 1.05, z: z - fz * 1.05, r: 1.05 });
  ch.conts.push({ id, k: 'auto', x, z, ix: x - fx * 2.6, iz: z - fz * 2.6, car: 1 });
  return w2;
}
const DIARY = {
  pozzo: 'C\'è un pozzo con acqua pulita poco lontano da qui. Ci siamo riempiti le borracce e per un giorno ci siamo sentiti umani.',
  campeggio: 'Abbiamo lasciato le tende al campeggio. Le scorte sono ancora lì, nella cassa. Io non ce la faccio a tornare.',
  elicottero: 'Ho visto cadere un elicottero dell\'esercito, fumo nero. Se c\'erano armi a bordo, sono ancora lì. E anche i soldati… o quello che ne resta.',
  torre: 'Dalla torre di avvistamento si vede tutta la valle. Saliteci, ne vale la pena.',
  chiesa: 'La chiesetta in rovina sembrava sicura. Non lo era. Se ci andate, guardate dietro l\'altare.',
  frutteto: 'C\'è un frutteto qui vicino, gli alberi danno ancora qualcosa. Mangiate finché potete.',
  campi: 'Nei campi di mais nessuno ti vede, se stai basso. Mi ha salvato la vita due volte.',
  antenna: 'Di notte si vede la luce rossa dell\'antenna. Nel quadro elettrico c\'erano pile e attrezzi.',
  pontile: 'Al lago c\'è una barca legata al pontile. Qualcuno ci ha nascosto delle cose.',
  incidente: 'Sulla strada c\'è un incidente, macchine dappertutto. Nei bagagliai c\'è ancora roba, ma attenti: non tutti sono morti davvero.',
  autofumo: 'Una macchina è finita fuori strada e brucia ancora. Il guidatore non ce l\'ha fatta. Il bagagliaio era pieno.'
};
const DIARY_SAD = ['Giorno 23. Ho finito l\'acqua. Se trovate questo diario, non fate il mio errore: non restate mai fermi.', 'Ho perso tutti. Mia moglie, mio figlio. Scrivo per non dimenticare i loro nomi.', 'Mi hanno morso alla gamba. So come finisce. Spero solo che qualcuno trovi il mio zaino e ne faccia buon uso.'];

function buildPOI(ch, P, ok, occ) {
  const pb = buckets(), loc = kit(P.x, P.z, P.ry), R = rng(P.rs), id = P.id;
  const add = (geo, col, lx, y, lz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => pb.add('vm', part(geo, col, lx, y, lz, rx, ry, rz, sx, sy, sz));
  const wood = (geo, lx, y, lz, rx = 0, ry = 0, rz = 0) => pb.add('planks', tpart(1.2, geo, '#ffffff', lx, y, lz, rx, ry, rz));
  const col = (lx, lz, r) => { const [x, z] = loc(lx, lz); ch.col.push({ t: 'c', x, z, r }); };
  const cont = (lx, lz, k, extra) => { const [x, z] = loc(lx, lz); const c = Object.assign({ id: id + '/' + ch.conts.length, k, x, z, ix: x, iz: z }, extra || {}); if (CRATE_OF[k]) { c.crate = placeCrate(ch.group, x, z, P.ry, CRATE_OF[k], c.id); ch.col.push({ t: 'c', x, z, r: .42 }); } ch.conts.push(c); return c; };
  const prop = (n, w, lx, lz, ry, d) => { const pm = propInst(n, w, d); if (!pm) return null; const [x, z] = loc(lx, lz); pm.position.set(x, 0, z); pm.rotation.y = P.ry + ry; pm.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ch.group.add(pm); return pm; };
  const tent = (lx, lz, ry, c) => { add(Cy(1.15, 1.15, 2.4, 3), c, lx, .58, lz, 0, ry, PI / 2, 1, 1, .9); add(Bx(.05, .06, 2.6), '#5a4a3a', lx, 1.16, lz, 0, ry); col(lx, lz, 1.1); };
  const reserve = rad => occ.push({ x: P.x, z: P.z, hx: rad, hz: rad });
  const dl = [];
  if (P.k === 'campeggio') {
    reserve(6.5);
    const TC = ['#3a7a9a', '#c84a3a', '#d8a838', '#4a8a4a'];
    tent(-2.8, -1.6, .3, TC[(R() * 4) | 0]); tent(2.7, -1.9, -.4, TC[(R() * 4) | 0]); prop('k_bedroll', 1.3, -1.2, .2, .5); prop('k_signpost', 1.2, 4.4, 3.2, -.3); if (R() < .7) tent(.2, 3.1, 1.5, TC[(R() * 4) | 0]);
    for (let i = 0; i < 9; i++) add(new T.DodecahedronGeometry(.2, 0), '#6a6a62', Math.cos(i / 9 * 6.28) * .7, .1, Math.sin(i / 9 * 6.28) * .7);
    for (let i = 0; i < 4; i++) add(Cy(.08, .09, 1, 6), '#4a3220', Math.cos(i * 1.6) * .15, .2, Math.sin(i * 1.6) * .15, PI / 2.6, i * 1.6, 0);
    add(Cy(.05, .05, 1.7), '#5a4a3a', -4.6, .85, 1.2); add(Cy(.05, .05, 1.7), '#5a4a3a', -1.8, .85, 2.6); add(Bx(.03, .03, 3.15), '#d8d0c0', -3.2, 1.62, 1.9, 0, -.46);
    for (let i = 0; i < 3; i++) add(Bx(.04, .5, .45), ['#c84a3a', '#e8e0c8', '#3a5a8a'][i], -4.1 + i * .8, 1.35, 1.45 + i * .4, 0, -.46);
    prop('ar_sleeping_bag', 1, 1.2, .9, .8); 
    cont(-1.4, 1.3, 'campeggio');
    const [fx, fz] = loc(0, 0); if (P.lit) addFire(ch, fx, fz);
    dl.push(['dirt', fx, fz, 6, R() * 6]);
  } else if (P.k === 'pozzo') {
    reserve(2.5);
    add(Cy(1, 1.08, .85, 14), '#9a948a', 0, .42, 0); add(Cy(.82, .82, .05, 14), '#2c5a6a', 0, .78, 0);
    for (let i = 0; i < 14; i++) add(Bx(.32, .12, .24), i % 2 ? '#8a8478' : '#a8a296', Math.cos(i / 14 * 6.28) * .95, .9, Math.sin(i / 14 * 6.28) * .95, 0, -i / 14 * 6.28);
    for (const sx of [-1, 1]) wood(Bx(.16, 2.2, .16), sx * .95, 1.1, 0);
    add(Cy(.95, .95, 2.5, 3), '#7a4a2a', 0, 2.45, 0, 0, 0, PI / 2, 1, .55, 1);
    add(Cy(.05, .05, 2.1, 6), '#4a4a46', 0, 1.6, 0, 0, 0, PI / 2); add(Cy(.2, .16, .3, 8), '#6a6a66', .35, 1.15, 0);
    col(0, 0, 1.1); const [x, z] = loc(0, 0); ch.ints.push({ k: 'drink', x, z, r: 1 });
    dl.push(['water', x + 1.3, z, 1.6, 0]);
  } else if (P.k === 'frutteto') {
    reserve(8);
    for (const [a, b, w2, d2] of [[0, -6, 14, .1], [0, 6, 14, .1], [-7, 0, .1, 12], [7, 1.5, .1, 9]]) { for (const y of [.45, .85]) wood(Bx(w2 || .1, .1, d2 || .1), a, y, b); }
    for (let i = -7; i <= 7; i += 2) for (const b of [-6, 6]) wood(Bx(.12, 1.1, .12), i, .55, b);
    ch.orchard = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const [x, z] = loc(i * 4.2, j * 3.6); ch.orchard.push([x, z, 'tree']); }
    for (let i = 0; i < 4; i++) { const [x, z] = loc(-2.1 + (i % 2) * 4.2, -1.8 + (i >> 1) * 3.6); ch.orchard.push([x, z, 'bush']); }
    prop('q_Pallet', 1.1, 6.6, -4.8, .3); add(Bx(.6, .12, .4), '#c83a2a', 6.6, .3, -4.8);
    cont(5.6, -4.8, 'frutteto'); col(5.6, -4.8, .5);
    // scala appoggiata a un albero
    for (const sx of [-.25, .25]) wood(Bx(.07, 2.6, .07), -4.2 + .6, 1.2, -3.6 + sx, 0, 0, -.35);
  } else if (P.k === 'campi') {
    reserve(9.5);
    const corn = R() < .55, W2 = 16, D2 = 12, hgt = corn ? 1.9 : .85;
    for (let i = 0; i < 17; i++) for (let j = 0; j < 22; j++) {
      const lx = -W2 / 2 + j * .74 + (R() - .5) * .2, lz = -D2 / 2 + i * .72 + (R() - .5) * .15; if (Math.abs(lx) < 1.1 && Math.abs(lz) < 1.1) continue; const h = hgt * (.8 + R() * .35);
      add(Co(corn ? .22 : .16, h, 5), corn ? (R() < .3 ? '#8aa848' : '#6a9a3a') : (R() < .5 ? '#d8b84a' : '#c8a83a'), lx, h / 2, lz, 0, R() * 3);
      if (corn && R() < .35) add(Cy(.05, .07, .3, 5), '#e8c850', lx + .1, h * .6, lz, 0, 0, .5);
    }
    // spaventapasseri al centro
    wood(Bx(.12, 2.4, .12), 0, 1.2, 0); wood(Bx(1.6, .1, .1), 0, 1.75, 0); add(Bx(.6, .7, .3), '#a83a2a', 0, 1.6, 0); add(new T.IcosahedronGeometry(.24, 1), '#d8c8a0', 0, 2.3, 0); add(Cy(.38, .38, .04, 10), '#6a4a2a', 0, 2.48, 0); add(Co(.2, .35, 8), '#6a4a2a', 0, 2.66, 0);
    for (const sx of [-1, 1]) add(Bx(.15, .25, .15), '#d8c070', sx * .85, 1.65, 0);
    for (let i = 0; i < 3; i++) { const lx = W2 / 2 + 1.4, lz = -3 + i * 2.6; add(Cy(.7, .7, 1.1, 12), '#d8c070', lx, .7, lz, PI / 2); add(Cy(.71, .71, .04, 12), '#b89850', lx, .7, lz + .56, PI / 2); col(lx, lz, .75); }
    if (corn) { const [a, b] = loc(-W2 / 2, -D2 / 2), [c2, d2] = loc(W2 / 2, D2 / 2); ch.hide.push({ x0: Math.min(a, c2), x1: Math.max(a, c2), z0: Math.min(b, d2), z1: Math.max(b, d2) }); }
    col(0, 0, .2);
  } else if (P.k === 'torre') {
    reserve(3);
    const H = 6.2;
    for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) { wood(Bx(.24, H + 1, .24), a, (H + 1) / 2, b); col(a, b, .25); }
    for (const y of [1.6, 3.6]) for (const [a, b, ry] of [[0, -1.3, 0], [0, 1.3, 0], [-1.3, 0, PI / 2], [1.3, 0, PI / 2]]) { wood(Bx(3.4, .1, .1), a, y + .9, b, 0, ry, .52); wood(Bx(3.4, .1, .1), a, y + .9, b, 0, ry, -.52); }
    wood(Bx(3.4, .16, 3.4), 0, H, 0);
    for (const [a, b, ry] of [[0, -1.65, 0], [0, 1.65, 0], [-1.65, 0, PI / 2], [1.65, 0, PI / 2]]) { wood(Bx(3.4, .08, .08), a, H + .9, b, 0, ry); wood(Bx(3.4, .06, .06), a, H + .5, b, 0, ry); }
    add(Co(2.7, 1.4, 4), '#6a4a2e', 0, H + 2.15, 0, 0, PI / 4); for (const [a, b] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) wood(Bx(.1, 1.5, .1), a, H + .8, b);
    for (const sz of [-.3, .3]) wood(Bx(.08, H + .4, .08), 1.75, (H + .4) / 2, sz); for (let y = .4; y < H; y += .42) wood(Bx(.06, .06, .66), 1.75, y, 0);
    const [x, z] = loc(2.35, 0); ch.ints.push({ k: 'climb', x, z, r: .2, P });
  } else if (P.k === 'elicottero') {
    reserve(7);
    const g = '#4f5e3c', d = '#3a4630';
    add(Bx(4.2, 1.7, 2), g, 0, 1.05, 0, 0, 0, .14); add(Bx(1.5, 1.2, 1.8), '#2a3a44', 2.5, 1.25, 0, 0, 0, .14); add(new T.IcosahedronGeometry(.95, 1), g, 3.1, .95, 0, 0, 0, 0, 1, .8, 1);
    add(Cy(.38, .2, 4.6, 8), g, -4.2, 1.45, 0, 0, 0, PI / 2 + .06); add(Bx(1, 1.5, .14), d, -6.4, 2.05, 0, 0, 0, -.3); add(Bx(.9, .1, 1.4), d, -6.2, 1.5, 0);
    add(Cy(.16, .16, .6, 8), d, 0, 2.1, 0); add(Bx(5.6, .08, .38), '#2a2a26', 0, 2.38, 0, 0, .7, .05); add(Bx(3.4, .08, .38), '#2a2a26', 2.4, .08, 3.2, 0, -.5, 0); add(Bx(2.2, .08, .38), '#2a2a26', -1.6, .08, -3.4, .1, 1.1, 0);
    add(Bx(4, .1, .12), '#2a2a26', .2, .12, .95); add(Bx(3.2, .1, .12), '#2a2a26', .9, .12, -1.3, 0, .3, 0);
    add(Bx(.9, .9, .02), '#e8e0c0', -.4, 1.2, 1.01, 0, 0, .14); add(Bx(.6, .6, .03), g, -.4, 1.2, 1.02, 0, 0, .14 + PI / 4);
    for (const [a, r2] of [[1.6, 1.1], [0, 1.15], [-1.8, .8], [-3.8, .55], [-5.6, .45]]) col(a, 0, r2);
    const c0 = cont(.4, 2, 'militare');
    const [x, z] = loc(-.5, 0); addSmoke(ch, x, z, '#2a2826', 1.4); dl.push(['oil', x, z, 6, 0], ['oil', x - 2, z + 1, 4, 1]);
    P.guard = [3, 5]; void c0;
  } else if (P.k === 'chiesa') {
    reserve(8);
    const st = '#b8ae9a', st2 = '#a89e8a', W2 = 6, D2 = 10, wall = (lx, lz, w2, d2, h) => { add(Bx(w2, h, d2), R() < .5 ? st : st2, lx, h / 2, lz); const [x, z] = loc(lx, lz), rot = Math.abs(Math.sin(P.ry)) > .5; ch.col.push({ t: 'b', x, z, hw: (rot ? d2 : w2) / 2, hd: (rot ? w2 : d2) / 2 }); };
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const h = R() < .25 ? .6 + R() * .6 : 1.6 + R() * 1.8; wall(sx * W2 / 2, -D2 / 2 + 1.25 + i * 2.5, .45, 2.5, h); if (h > 2.4 && R() < .6) add(Bx(.5, 1, .8), '#2a2a2a', sx * W2 / 2, 1.9, -D2 / 2 + 1.25 + i * 2.5); }
    wall(0, -D2 / 2, W2 + .45, .45, 3.6); add(Co(3.3, 1.6, 3), st, 0, 4.4, -D2 / 2, 0, 0, 0, 1, 1, .16);
    for (const sx of [-1, 1]) wall(sx * 1.9, D2 / 2, 2.2, .45, 3.4); add(Co(3.4, 1.8, 3), st, 0, 4.3, D2 / 2, 0, 0, 0, 1, 1, .16); add(Bx(1.6, .8, .45), st, 0, 3.1, D2 / 2);
    add(Bx(.14, 1, .14), '#4a3a2a', 0, 5.6, D2 / 2); add(Bx(.6, .14, .14), '#4a3a2a', 0, 5.75, D2 / 2);
    wall(-W2 / 2 - .9, -D2 / 2 + .9, 1.9, 1.9, 5.6); add(Bx(.9, 1.2, 1.95), '#2a2622', -W2 / 2 - .9, 4.5, -D2 / 2 + .9); add(Co(1.5, 1.3, 4), '#7a4a32', -W2 / 2 - .9, 6.25, -D2 / 2 + .9, 0, PI / 4);
    for (let i = 0; i < 3; i++) wood(Bx(.22, .22, W2 + .6), (R() - .5) * 2, R() < .5 ? .12 : 3.4, -2 + i * 2.6, 0, PI / 2 + (R() - .5) * .5, 0);
    for (let i = 0; i < 6; i++) { const tip = R() < .3; wood(Bx(2, .1, .45), (i % 2 ? 1.4 : -1.4), tip ? .25 : .45, -1 + (i >> 1) * 1.8, tip ? 1.2 : 0, 0, 0); }
    add(Bx(2, 1, 1), '#d8d0c0', 0, .5, -D2 / 2 + 1.3); add(Bx(2.2, .1, 1.1), '#c8382a', 0, 1.02, -D2 / 2 + 1.3);
    for (let i = 0; i < 10; i++) add(new T.DodecahedronGeometry(.18 + R() * .25, 0), st2, (R() - .5) * W2, .12, (R() - .5) * D2);
    cont(0, -D2 / 2 + 2.2, 'chiesa'); col(0, -D2 / 2 + 1.3, .9);
    P.guard = [1, 3];
  } else if (P.k === 'cadavere') {
    reserve(2);
    const jk = ['#7a3a2a', '#3a5a4a', '#5a4a6a', '#8a6a3a'][(R() * 4) | 0];
    add(Bx(.55, .24, .75), jk, 0, .14, 0); add(new T.IcosahedronGeometry(.17, 1), '#c8a888', 0, .16, -.55); for (const sx of [-1, 1]) { add(Bx(.2, .2, .9), '#3a4a6a', sx * .15, .1, .85); add(Bx(.15, .15, .6), jk, sx * .45, .12, -.05, 0, sx * .5, 0); }
    add(Bx(.5, .32, .4), '#6a5a3a', .85, .16, .2, 0, .6, 0); add(Bx(.22, .02, .3), '#f0ead8', -.6, .03, .5, 0, .4, 0); add(Bx(.18, .02, .26), '#e8e0cc', -.8, .03, .2, 0, -.3, 0);
    const [x, z] = loc(0, 0); dl.push(['blood', x, z, 1.6, R() * 6]);
    const c = cont(.6, .5, 'npc', { diary: 1 }); ch.ints.push({ k: 'read', x, z, r: .3, c, P });
  } else if (P.k === 'antenna') {
    reserve(3.5);
    const H = 14, mt = '#c8ccd0', w0 = 1.4, w1 = .25, al = Math.atan((w0 - w1) / H), Lg = Math.hypot(H, (w0 - w1) * 1.41);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(Bx(.12, Lg, .12), mt, a * (w0 + w1) / 2, H / 2, b * (w0 + w1) / 2, -b * al, 0, a * al);
    for (let y = 1.5, i = 0; y < H; y += 1.6, i++) { const w = w0 - (w0 - w1) * y / H; for (const [a, b, ry] of [[0, -1, 0], [0, 1, 0], [-1, 0, PI / 2], [1, 0, PI / 2]]) add(Bx(w * 2, .08, .08), i % 2 ? '#d84a3a' : '#f0f0ec', a * w, y, b * w, 0, ry); }
    add(Cy(.05, .05, 2.2, 6), '#8a8e92', 0, H + 1, 0); add(Cy(.45, .1, .2, 10), '#e8e8e4', .3, H - 1, 0, 0, 0, PI / 2);
    add(new T.IcosahedronGeometry(.12, 1), '#3a3a3a', 0, H + .1, 0); add(Bx(1.3, 1.6, .8), '#8a9094', 2.6, .8, 0); add(Bx(1.32, .06, .82), '#5a5e62', 2.6, 1.62, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; add(Cy(.04, .04, 1.6, 5), '#7a7a78', Math.cos(a) * 3.3, .8, Math.sin(a) * 3.3); add(Bx(1.75, .04, .04), '#7a7a78', Math.cos(a + .26) * 3.2, 1.4, Math.sin(a + .26) * 3.2, 0, -a - .26 + PI / 2); }
    for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) col(a, b, .2);
    cont(2.6, .7, 'antenna'); col(2.6, 0, .6);
    const lm = new T.Mesh(new T.SphereGeometry(.22, 10, 8), new T.MeshBasicMaterial({ color: '#ff2a1a' })); const [x, z] = loc(0, 0); lm.position.set(x, H + .35, z); ch.group.add(lm); ch.disp.push(lm.geometry); ch.blink.push(lm);
  } else if (P.k === 'autofumo') {
    reserve(4);
    const [x, z] = loc(0, 0), rot = P.ry + .4; poiCar(ch, x, z, rot, id + '/car', [.05, .12]);
    const fx = Math.cos(rot), fz = -Math.sin(rot);
    const tr = merge([part(Cy(.32, .4, 2.2, 7), '#5a3e28', x + fx * 2.9, 1.1, z + fz * 2.9, 0, 0, .2)]); const tm = new T.Mesh(tr, VM); tm.castShadow = true; ch.group.add(tm); ch.disp.push(tr); ch.col.push({ t: 'c', x: x + fx * 2.9, z: z + fz * 2.9, r: .4 });
    addSmoke(ch, x + fx * 1.6, z + fz * 1.6, '#3a3632', 1); dl.push(['oil', x, z, 4, R() * 6]);
  } else if (P.k === 'incidente') {
    reserve(9);
    const along = roadX(P.cx, P.cz), base = along ? 0 : PI / 2;
    for (let i = 0; i < 4; i++) { const a = -6 + i * 4 + (R() - .5), b = (R() - .5) * 3.4; const x = along ? P.x + a : P.x + b, z = along ? P.z + b : P.z + a; const rot2 = base + (R() - .5) * 1.8 + (R() < .5 ? PI : 0), cg = poiCar(ch, x, z, rot2, id + '/car' + i, null); if (i !== 1) (ch.trapCars = ch.trapCars || []).push({ x, z, rot: rot2, g: cg }); if (i === 1) addSmoke(ch, x, z, '#2e2a28', 1.2); dl.push(['oil', x, z, 2 + R() * 2, R() * 6]); if (R() < .6) dl.push(['blood', x + (R() - .5) * 3, z + (R() - .5) * 3, 1.2, R() * 6]); }
    for (let i = 0; i < 3; i++) { const a = -9 + R() * 18, b = (R() < .5 ? -1 : 1) * (2.4 + R()); const x = along ? P.x + a : P.x + b, z = along ? P.z + b : P.z + a; const pm = propInst(R() < .5 ? 'q_TrafficCone_1' : 'q_TrafficCone_2', .45); if (pm) { pm.position.set(x, 0, z); pm.rotation.set(R() < .4 ? PI / 2 : 0, R() * 6, 0); ch.group.add(pm); } }
    P.guard = [1, 2]; P.trap = 1;
  } else if (P.k === 'pontile' && ch.water) {
    const W = ch.water, a = R() * 6.28, sx = W.x + Math.cos(a) * (W.r + .6), sz = W.z + Math.sin(a) * (W.r + .6), ry = Math.atan2(-(W.z - sz), W.x - sx);
    const L2 = Math.min(5.5, W.r - .8), lc = kit(sx, sz, ry);
    const pg = buckets();
    for (let i = 0; i < Math.round(L2 / .5); i++) pg.add('planks', tpart(1.2, Bx(.42, .1, 1.7), '#ffffff', -.2 + i * .5 + .25, .42 + (i % 3 === 1 ? .02 : 0), 0));
    for (let i = 0; i <= L2; i += 1.6) for (const s of [-.8, .8]) pg.add('planks', tpart(1.2, Cy(.1, .1, 1.1, 6), '#ffffff', i, .2, s));
    pg.add('vm', part(Bx(2.8, .45, 1.1), '#8a5a3a', L2 + .6, .15, 1.6)); pg.add('vm', part(Cy(.56, .56, 1.1, 3), '#8a5a3a', L2 + 2.1, .15, 1.6, PI / 2, 0, 0, .7, 1, 1)); pg.add('vm', part(Bx(2.6, .06, .9), '#5a3a22', L2 + .6, .38, 1.6)); pg.add('vm', part(Bx(.2, .2, .9), '#6a4a2a', L2 + .4, .4, 1.6));
    const gp = bucketGroup(pg, ch); gp.position.set(sx, 0, sz); gp.rotation.y = ry; ch.group.add(gp);
    const [ex, ez] = lc(L2 - .2, 0), [bx, bz] = lc(L2 + .6, 1.6);
    ch.conts.push({ id: id + '/barca', k: 'barca', x: bx, z: bz, ix: ex, iz: ez });
    const [m0x, m0z] = lc(-1, 0), [m1x, m1z] = lc(L2 + .2, 0); ch.walk.push({ x0: Math.min(m0x, m1x) - .9, x1: Math.max(m0x, m1x) + .9, z0: Math.min(m0z, m1z) - .9, z1: Math.max(m0z, m1z) + .9, ax: Math.abs(Math.cos(ry)) > .7 });
    P.x = sx; P.z = sz;
  }
  if (pb.vm || pb.planks) { const gp = bucketGroup(pb, ch); gp.position.set(P.x, 0, P.z); gp.rotation.y = P.ry; ch.group.add(gp); }
  if (dl.length) decals(ch, dl);
  // sentiero di terra battuta verso la strada più vicina, con cartello di legno
  const rX = roadX(P.cx, P.cz), rZ = roadZ(P.cx, P.cz);
  if (!rX && !rZ && P.k !== 'pontile') {
    let tx = null, tz = null, ry2 = 0;
    if (roadX(P.cx, P.cz + 1)) { tx = P.x; tz = P.cz * CS + CS - 3.4; ry2 = PI; } else if (roadX(P.cx, P.cz - 1)) { tx = P.x; tz = P.cz * CS - CS + 3.4; ry2 = 0; }
    else if (roadZ(P.cx + 1, P.cz)) { tx = P.cx * CS + CS - 3.4; tz = P.z; ry2 = -PI / 2; } else if (roadZ(P.cx - 1, P.cz)) { tx = P.cx * CS - CS + 3.4; tz = P.z; ry2 = PI / 2; }
    if (tx != null) {
      const pd = [], n = Math.ceil(Math.hypot(tx - P.x, tz - P.z) / 1.5), Rr = rng(P.rs + 7);
      for (let i = 2; i <= n; i++) { const t = i / n; pd.push(['dirt', P.x + (tx - P.x) * t + (Rr() - .5) * .8, P.z + (tz - P.z) * t + (Rr() - .5) * .8, 1.9 + Rr() * .7, Rr() * 6]); }
      decals(ch, pd);
      const sx2 = tx + (tz === P.z ? 0 : 1.8), sz2 = tz + (tz === P.z ? 1.8 : 0);
      const post = merge([part(Bx(.12, 1.7, .12), '#6a4a2a', sx2, .85, sz2)]); const pm = new T.Mesh(post, VM); pm.castShadow = true; ch.group.add(pm); ch.disp.push(post);
      const dirR = Math.atan2(P.x - tx, P.z - tz) - PI / 2, wn = POI_N[P.k].split(' ')[0], nx2 = Math.sin(dirR) * .07, nz2 = Math.cos(dirR) * .07;
      plane(ch, woodSignMat(wn), 1.5, .38, sx2 + nx2, 1.45, sz2 + nz2, dirR); plane(ch, woodSignMat(wn, 1), 1.5, .38, sx2 - nx2, 1.45, sz2 - nz2, dirR + PI); void ry2;
    }
  }
}

// cartelli stradali, cartelli dei paesi, cartelloni e pali della luce fuori dai centri abitati
function roadFeat(ch, cx, cz, ok, occ, rX, rZ, r) {
  if (ch.biome === 'town' || (!rX && !rZ)) return;
  const ox = ch.ox, oz = ch.oz;
  const post = (x, z, h) => { const g = merge([part(Cy(.07, .07, h, 7), '#a0a4a8', x, h / 2, z)]); const m = new T.Mesh(g, VM); m.castShadow = true; ch.group.add(m); ch.disp.push(g); ch.col.push({ t: 'c', x, z, r: .15 }); };
  const both = (mat, w, h, x, y, z, ry) => { plane(ch, mat, w, h, x + Math.sin(ry) * .03, y, z + Math.cos(ry) * .03, ry); plane(ch, SIGNBACK, w, h, x - Math.sin(ry) * .03, y, z - Math.cos(ry) * .03, ry + PI); };
  // incrocio senza paese: cartelli a freccia in tutte le direzioni
  if (rX && rZ) {
    const x = ox + 4.6, z = oz + 4.6; post(x, z, 3.4);
    const dirs = [[1, 0, 'E'], [-1, 0, 'O'], [0, 1, 'S'], [0, -1, 'N']]; let y = 3.05;
    for (const [dx, dz] of dirs) { const T2 = nextTown(cx, cz, dx, dz); if (!T2) continue; const ry = Math.atan2(dx, dz) - PI / 2, tx2 = T2.n + '  ' + fmtDist(T2.d), nx = Math.sin(ry) * .03, nz = Math.cos(ry) * .03; plane(ch, roadSignMat(tx2, '➜'), 2, .5, x + dx + nx, y, z + dz + nz, ry); plane(ch, roadSignMat(tx2, '⬅'), 2, .5, x + dx - nx, y, z + dz - nz, ry + PI); y -= .55; }
    return;
  }
  const along = rX, crs = k => { const a = along ? cx + k : cx, b = along ? cz : cz + k; return roadX(a, b) && roadZ(a, b); }, m2 = crs(-2) && !crs(-1) && !crs(0) ? 2 : crs(2) && !crs(1) && !crs(0) ? -2 : 0;
  // cartello col nome del paese all'ingresso
  for (const s of [-1, 1]) {
    const nx = along ? cx + s : cx, nz = along ? cz : cz + s; if (!settlementAt(nx, nz) || settlementAt(cx, cz)) continue;
    const TW = ATLAS.town(nx, nz), x = along ? ox + s * 11 : ox - 4.2, z = along ? oz - 4.2 : oz + s * 11;
    post(x - (along ? 0 : .7), z - (along ? .7 : 0), 2.2); post(x + (along ? 0 : .7), z + (along ? .7 : 0), 2.2);
    const ry = along ? (s > 0 ? -PI / 2 : PI / 2) : (s > 0 ? PI : 0); both(townSignMat(TW.n), 2, .62, x, 1.9, z, ry);
  }
  // cartelli con distanze appena fuori dagli incroci
  if (m2) {
    const s = m2 === 2 ? 1 : -1, T2 = nextTown(cx, cz, along ? s : 0, along ? 0 : s), T3 = nextTown(cx, cz, along ? -s : 0, along ? 0 : -s);
    const x = along ? ox : ox + 4.4 * s, z = along ? oz + 4.4 * s : oz;
    post(x, z, 2.6);
    if (T2) plane(ch, roadSignMat(T2.n + '  ' + fmtDist(T2.d), '↑'), 2.2, .55, x, 2.25, z, along ? (s > 0 ? -PI / 2 : PI / 2) : (s > 0 ? PI : 0));
    if (T3) plane(ch, roadSignMat(T3.n + '  ' + fmtDist(T3.d), '↑'), 2.2, .55, x, 2.25, z, along ? (s > 0 ? PI / 2 : -PI / 2) : (s > 0 ? 0 : PI));
  }
  // pali della luce anche lungo le strade nord-sud
  if (rZ) for (const dz of [-8, 8]) if (r() < .8) { const x = ox + (r() < .5 ? -3.9 : 3.9), z = oz + dz + (r() - .5) * 3; if (ok(x, z, .3, 1)) { occ.push({ x, z, hx: .4 }); const pm = propInst('ar_electric_pole_1', 1.6); if (pm) { pm.position.set(x, 0, z); pm.rotation.y = x > ox ? -PI / 2 : PI / 2; pm.traverse(o => { if (o.isMesh) o.castShadow = true; }); ch.group.add(pm); ch.col.push({ t: 'c', x, z, r: .2 }); } } }
  // cartellone pubblicitario, spesso con una scritta dei sopravvissuti
  const br = rng(hi(cx, cz, G.seed + 404));
  if (br() < .13 && m2 !== 0) {
    const side = br() < .5 ? -1 : 1, a = (br() - .5) * 14, x = along ? ox + a : ox + side * 7.2, z = along ? oz + side * 7.2 : oz + a;
    if (!ok(x, z, 2.2, 1)) return; occ.push({ x, z, hx: 2.5 }); ch.bb = { x, z, tr: 0 };
    const ry = along ? (side > 0 ? PI : 0) : (side > 0 ? -PI / 2 : PI / 2), fx = along ? 1 : 0, fz = along ? 0 : 1, nx = Math.sin(ry), nz = Math.cos(ry); // il cartellone guarda la strada
    const tr = br() < .25, kind = br(); let msg = '', arrow = '', target = null;
    if (tr) { msg = 'CIBO E ACQUA QUI SOTTO'; arrow = '↓'; }
    else if (kind < .6) { // indica un luogo vero vicino
      let best = null, bd = 1e9; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const Q2 = poiAt(cx + i, cz + j); if (!Q2 || !POI_GRAF[Q2.k]) continue; const d = Math.hypot(Q2.x - x, Q2.z - z); if (d < bd) { bd = d; best = Q2; } }
      if (best) { target = best; const vx = -Math.sin(ry), vz = -Math.cos(ry), rxv = -vz, rzv = vx, dot = (best.x - x) * rxv + (best.z - z) * rzv; msg = POI_GRAF[best.k] + ' ' + fmtDist(bd); arrow = dot > 0 ? '→' : '←'; }
    }
    if (!msg && kind < .9) msg = GRAF[(br() * GRAF.length) | 0];
    const R3 = rng(hi(cx, cz, 405));
    const legs = merge([part(Bx(.2, 3.2, .2), '#6a6e72', x - fx * 1.9, 1.6, z - fz * 1.9), part(Bx(.2, 3.2, .2), '#6a6e72', x + fx * 1.9, 1.6, z + fz * 1.9), part(Bx(along ? 5.2 : .25, 2.7, along ? .25 : 5.2), '#4a4e52', x, 3.95, z), part(Bx(along ? 5.2 : .5, .08, along ? .5 : 5.2), '#5a5e62', x, 2.55, z)]);
    const lm = new T.Mesh(legs, VM); lm.castShadow = true; ch.group.add(lm); ch.disp.push(legs); ch.col.push({ t: 'c', x: x - fx * 1.9, z: z - fz * 1.9, r: .2 }, { t: 'c', x: x + fx * 1.9, z: z + fz * 1.9, r: .2 });
    const mat = billboardMat(hi(cx, cz, 406), msg, arrow);
    plane(ch, mat, 5, 2.5, x + nx * .14, 3.95, z + nz * .14, ry); plane(ch, billboardMat(hi(cx, cz, 407), R3() < .5 ? GRAF[(R3() * GRAF.length) | 0] : '', ''), 5, 2.5, x - nx * .14, 3.95, z - nz * .14, ry + PI);
    ch.bb.tr = tr;
    if (tr) { // trappola: i banditi aspettano dietro il cartellone
      for (let k = 0; k < 2; k++) { const id = cx + ',' + cz + ',bb' + k; if (G.npcGone[id] || npcs.some(q => q.id === id)) continue; const bx = x - nx * 2.2 + fx * (k ? 1.2 : -1.2), bz = z - nz * 2.2 + fz * (k ? 1.2 : -1.2); spawnNpc({ id, chunk: cx + ',' + cz, type: 'bandit', name: BANDIT_NAMES[(br() * BANDIT_NAMES.length) | 0], x: bx, z: bz, hx: bx, hz: bz, sit: true, weapon: br() < .5 ? 'chiodata' : 'mazza' }); }
      addProp(ch, 'k_fence-fortified', 2, x - nx * 3.2 - fx * 2, z - nz * 3.2 - fz * 2, Math.atan2(nx, nz)); addProp(ch, 't_Debris_Tires', 1.2, x - nx * 2.6 + fx * 2.6, z - nz * 2.6 + fz * 2.6, 0, .5); addProp(ch, 't_ExplodingBarrel', .7, x - nx * 1.6 + fx * 2, z - nz * 1.6 + fz * 2, 0, .35);
      const cxx = x - nx * 1.3, czz = z - nz * 1.3; { const bid = cx + ',' + cz + ',bbc'; ch.conts.push({ id: bid, k: 'cr', x: cxx, z: czz, ix: cxx, iz: czz, crate: placeCrate(ch.group, cxx, czz, Math.atan2(nx, nz), 'r', bid) }); }
    }
    void target;
  }
}

/* --- il mondo che respira: segnali da lontano, scoperte, torri, diari, paesi --- */
function poiNear(rad) { const out = [], pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS); for (let i = -rad; i <= rad; i++) for (let j = -rad; j <= rad; j++) { const P = poiAt(pcx + i, pcz + j); if (P) out.push(P); } return out; }
function towerView(P) {
  G.poi = G.poi || {}; let n = 0; const names = [];
  for (const Q of poiNear(8)) { if (Q.id === P.id || G.poi[Q.id] === 'f') continue; if (G.poi[Q.id] !== 'k') { G.poi[Q.id] = 'k'; n++; } }
  const pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS); G.townsK = G.townsK || {};
  for (const t of ATLAS.TOWNS) if (Math.hypot(t.cx - pcx, t.cz - pcz) < 40 && !G.townsK[t.n]) { G.townsK[t.n] = 1; names.push(t.n); }
  S.tower = 6; SFX.levelup(); gainXP(10, G.p.x, G.p.z);
  toast(n || names.length ? 'Dalla torre vedi ' + (n ? n + ' luoghi' : '') + (n && names.length ? ' e ' : '') + (names.length ? names.join(', ') : '') + '. Segui i ? sulla mappa' : 'Dalla torre non vedi niente di nuovo', '#ffd36a');
  save();
}
function readDiary(it) {
  G.poi = G.poi || {}; G.poi['d' + it.P.id] = 1;
  let best = null, bd = 1e9; for (const Q of poiNear(6)) { if (Q.k === 'cadavere' || G.poi[Q.id] === 'f' || !DIARY[Q.k]) continue; const d = Math.hypot(Q.x - G.p.x, Q.z - G.p.z); if (d < bd) { bd = d; best = Q; } }
  const R2 = rng(it.P.rs + 9), day = 5 + ((R2() * 40) | 0);
  let txt = 'Giorno ' + day + '. ' + DIARY_SAD[(R2() * DIARY_SAD.length) | 0];
  if (best) { txt = 'Giorno ' + day + '. ' + DIARY[best.k] + ' (' + fmtDist(bd) + ' da qui, più o meno.)'; G.poi[best.id] = G.poi[best.id] === 'f' ? 'f' : 'k'; }
  gainXP(5, G.p.x, G.p.z); SFX.pickup();
  sysDlg('Diario strappato', best ? 'Ti indica un luogo: segui il ? sulla mappa' : 'Le ultime parole di qualcuno', txt, [['Chiudi', dlgClose]]);
}
const CMP = []; // segnaposto "?" sulla bussola
function worldTick(dt) {
  const p = G.p; G.poi = G.poi || {};
  S.tower = Math.max(0, (S.tower || 0) - dt); S.towerZ = lerp(S.towerZ || 0, S.tower > 0 ? 1 : 0, Math.min(1, dt * 2.5)); S.zoom = 1 + S.towerZ * 1.5;
  // fumo che sale e luci che lampeggiano
  const t = G.t;
  for (const ch of chunks.values()) {
    if (!ch.group.visible) continue;
    for (const s2 of ch.smokes || []) for (const m of s2.sp) { const u = m.userData, l = ((t * .07 + u.ph) % 1 + 1) % 1; m.position.set(s2.x + u.ox + Math.sin(t * .4 + u.ph * 9) * 1.2 * l, .7 + l * 9 * s2.big, s2.z + Math.cos(t * .3 + u.ph * 7) * .8 * l); m.scale.setScalar((1.2 + l * 4) * s2.big); m.material.opacity = (1 - l) * .8 * Math.min(1, l * 6); }
    for (const b of ch.blink || []) b.visible = nightW > .3 && Math.sin(t * 3) > 0;
  }
  // freccia gialla sulla cassa iniziale (e sullo zaino lasciato quando muori), finché c'è qualcosa da prendere
  for (const k in evObjs) { const o = evObjs[k]; if (!o.arrow) continue; const c = G.cont[o.cont.id] || [], show = o.ev && o.ev.bag ? c.some(x => x) : c.some(x => x && x.id === 'smartwatch'); o.arrow.ag.visible = o.arrow.ring.visible = show; if (show) { o.arrow.ag.position.y = 2.1 + Math.abs(Math.sin(t * 3)) * .6; o.arrow.ag.rotation.y = t * 1.5; o.arrow.ring.material.opacity = .35 + Math.sin(t * 4) * .2; } }
  S.wT = (S.wT || 0) - dt; if (S.wT > 0) return; S.wT = 1;
  // ingresso in un paese
  const pcx = Math.round(p.x / CS), pcz = Math.round(p.z / CS), TW = ATLAS.town(pcx, pcz), st = TW && TW.t, tk = TW ? TW.n : null;
  regionTick(pcx, pcz, tk);
  if (tk !== S.townK) { S.townK = tk; if (tk) { const nm = tk; G.townsV = G.townsV || {}; if (!G.townsV[tk]) { G.townsV[tk] = 1; toast((st === 'city' ? 'Città di ' : 'Paese di ') + nm + ' — prima volta qui', '#ffd36a'); gainXP(10, p.x, p.z); } else toast('Bentornato a ' + nm, '#c9c0aa'); } }
  // luoghi vicini: scoperta e zombie di guardia
  G.guard = G.guard || {};
  for (const ch of chunks.values()) { const P = ch.poi; if (!P) continue; const d = Math.hypot(P.x - p.x, P.z - p.z);
    if (P.guard && d < 34 && !G.guard[P.id]) { G.guard[P.id] = G.t + .01; if (P.trap) trapZombies(P); const n = pick(P.guard[0], P.guard[1]) + (nightW > .5 ? 1 : 0); for (let i = 0; i < n; i++) { const a = RND() * 6.28, rr = 2 + RND() * 4; const z2 = spawnZombie(P.x + Math.cos(a) * rr, P.z + Math.sin(a) * rr, 'wander'); if (z2) z2.guard = 1; } }
    if (d < 11 && G.poi[P.id] !== 'f') { G.poi[P.id] = 'f'; gainXP(8, P.x, P.z); toast('Hai scoperto: ' + POI_N[P.k], '#9fd67a'); SFX.pickup(); } }
  // segnali visibili da lontano: fumo di giorno, luci di notte, luoghi già noti
  const sig = []; S.sigSeen = S.sigSeen || {};
  for (const P of poiNear(6)) {
    if (G.poi[P.id] === 'f') continue; const d = Math.hypot(P.x - p.x, P.z - p.z); if (d < 11) continue;
    const s = poiSig(P), vis = (s === 'smoke' && d < 190 && nightW < .7) || (s === 'light' && d < 210 && nightW > .4);
    if (G.poi[P.id] === 'k' || vis) { sig.push({ x: P.x, z: P.z, k: P.k, known: G.poi[P.id] === 'k', s }); if (vis && !S.sigSeen[P.id] && G.poi[P.id] !== 'k') { S.sigSeen[P.id] = 1;  } }
  }
  folkSignals(sig);
  if (hasBook('caccia')) for (const a of ans) if ((a.k === 'cervo' || a.k === 'coniglio') && a.d > 6 && a.d < 50) sig.push({ x: a.x, z: a.z, k: 'animale', s: 'animal' });
  storySig(sig);
  S.sig = sig;
}
// segnalino dell'obiettivo sullo schermo: stella sul punto, o freccia sul bordo se è fuori vista
function questMark() {
  let e = $('qmk'); if (!e) { e = document.createElement('div'); e.id = 'qmk'; e.innerHTML = '<i>' + ZICO.svg('star') + '</i><b></b><u></u>'; document.body.appendChild(e); }
  const q = (S.sig || []).find(s => s.s === 'quest'); if (!q || S.dead || S.paused || DLG || S.cineL || (G.intro && !G.intro.done)) { e.style.display = 'none'; return; }
  const p = G.p, d = Math.hypot(q.x - p.x, q.z - p.z); if (d < 3) { e.style.display = 'none'; return; }
  PV.set(q.x, 1.6, q.z).project(cam); const W = innerWidth, H = innerHeight, m = 42; let x = (PV.x + 1) / 2 * W, y = (1 - PV.y) / 2 * H; const behind = PV.z > 1;
  const tp = H < 500 ? 70 : 120, bt = H < 500 ? 110 : 200, inside = !behind && x > m && x < W - m && y > tp && y < H - bt;
  if (!inside) { let dx = x - W / 2, dy = y - H / 2; if (behind) { dx = -dx; dy = -dy; } const k = Math.min((W / 2 - m) / Math.abs(dx || 1e-3), (H / 2 - (H < 500 ? 90 : 160)) / Math.abs(dy || 1e-3)); x = W / 2 + dx * k; y = H / 2 + dy * k; e.lastChild.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`; }
  if (!inside && x < W * .3 && $('party').childElementCount) { x = Math.max(x, 104); } e.className = inside ? '' : 'edge'; e.style.display = 'block'; e.style.transform = `translate(${x | 0}px,${y | 0}px)`; e.children[1].textContent = Math.round(d) + ' m';
}
function compassMarks() {
  const box = $('compass'); if (!box || box.hidden) return; const sig = S.sig || [], p = G.p, cy = Math.cos(camYaw), sy = Math.sin(camYaw);
  while (CMP.length < Math.min(8, sig.length)) { const e = document.createElement('b'); e.className = 'cmk'; box.appendChild(e); CMP.push(e); }
  CMP.forEach((e, i) => { const s = sig[i]; if (!s) { e.style.display = 'none'; return; } const dx = s.x - p.x, dz = s.z - p.z, mx = dx * cy - dz * sy, my = dx * sy + dz * cy, a = Math.atan2(my, mx); e.style.display = ''; e.textContent = s.s === 'quest' ? '★' : s.s === 'animal' ? '🐾' : s.known ? '?' : s.s === 'smoke' ? '≋' : '✦'; e.style.left = (30 + Math.cos(a) * 28) + 'px'; e.style.top = (30 + Math.sin(a) * 28) + 'px'; e.style.color = s.s === 'quest' ? '#ffcc00' : s.s === 'animal' ? '#c9a070' : s.known ? '#ffd36a' : s.s === 'smoke' ? '#c9c0aa' : '#ff6a5a'; e.style.fontSize = s.s === 'quest' ? '15px' : ''; });
}
/*</world>*/
/*<life>*/
/* ================= METEO ================= */
const WX = { sereno: { n: 'Sereno' }, nuvoloso: { n: 'Nuvoloso', cl: 1 }, pioggia: { n: 'Pioggia', cl: 1, rain: 1 }, nebbia: { n: 'Nebbia', cl: .6, fog: 1 }, temporale: { n: 'Temporale', cl: 1.3, rain: 1.6, storm: 1 } };
const WXMSG = { sereno: 'Il cielo si apre.', nuvoloso: 'Il cielo si copre di nuvole.', pioggia: 'Comincia a piovere. I passi si sentono meno.', nebbia: 'Sale la nebbia: non vedi lontano… e nemmeno loro.', temporale: 'Arriva un temporale!' };
const RAIN_N = 900, rainGeo = new T.BufferGeometry(), rainPos = new Float32Array(RAIN_N * 6);
rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
const rainM = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: '#c8d8e8', transparent: true, opacity: 0, depthWrite: false })); rainM.frustumCulled = false; scene.add(rainM);
for (let i = 0; i < RAIN_N; i++) { rainPos[i * 6 + 1] = Math.random() * 16; }
const wxSight = () => 1 - .45 * (S.fogI || 0) - .12 * Math.min(1, S.rainI || 0);
const wxNoise = () => 1 - .35 * Math.min(1, S.rainI || 0);
function wxTick(dt) {
  if (!G.wx) G.wx = { k: 'sereno', t: 150 + RND() * 150 };
  G.wx.t -= dt;
  if (G.wx.t <= 0) { const r = RND(), k = r < .4 ? 'sereno' : r < .6 ? 'nuvoloso' : r < .78 ? 'pioggia' : r < .91 ? 'nebbia' : 'temporale'; if (k !== G.wx.k) toast(WXMSG[k], '#a8c8e8'); G.wx = { k, t: (k === 'temporale' ? 70 : 120) + RND() * 180 }; }
  const W = WX[G.wx.k], k = Math.min(1, dt * .25);
  S.rainI = lerp(S.rainI || 0, W.rain || 0, k); S.fogI = lerp(S.fogI || 0, W.fog ? 1 : 0, Math.min(1, dt * .15)); S.cloudI = lerp(S.cloudI || 0, W.cl || 0, k);
  // pioggia attorno al giocatore
  const p = G.p, ri = S.inside ? 0 : Math.min(1, S.rainI), n = Math.floor(RAIN_N * Math.min(1, S.rainI / 1.6 + .2));
  rainM.visible = ri > .03 && !S.cave; rainM.material.opacity = .45 * ri;
  if (rainM.visible) {
    const wx2 = .25 + (W.storm ? .5 : 0);
    for (let i = 0; i < RAIN_N; i++) {
      const o = i * 6; if (i >= n) { rainPos[o + 1] = rainPos[o + 4] = -50; continue; }
      let x = rainPos[o], y = rainPos[o + 1], z = rainPos[o + 2];
      y -= dt * 24; x += dt * 24 * wx2 * .3;
      if (y < 0 || Math.abs(x - p.x) > 16 || Math.abs(z - p.z) > 16) { x = p.x + (Math.random() - .5) * 32; z = p.z + (Math.random() - .5) * 32; y = 10 + Math.random() * 8; }
      rainPos[o] = x; rainPos[o + 1] = y; rainPos[o + 2] = z; rainPos[o + 3] = x - wx2 * .3; rainPos[o + 4] = y + .7; rainPos[o + 5] = z;
    }
    rainGeo.attributes.position.needsUpdate = true;
    if (!S.inside) p.thi = Math.min(100, p.thi + dt * .2 * ri); // con la pioggia bevi un po'
  }
  // fulmini e tuoni
  S.flash = Math.max(0, (S.flash || 0) - dt * 3);
  if (W.storm) { S.boltT = (S.boltT || 6) - dt; if (S.boltT <= 0) { S.boltT = 5 + RND() * 12; S.flash = 1; const dl = .4 + RND() * 2.2; setTimeout(() => SFX.thunder && SFX.thunder(dl), dl * 1000); } }
  SFX.weather && SFX.weather(S.inside ? S.rainI * .35 : S.rainI, !!W.storm);
}
function wxLight() {
  const c = S.cloudI || 0, f = S.fogI || 0;
  sun.intensity *= 1 - .5 * Math.min(1, c); hemi.intensity *= 1 - .18 * Math.min(1, c);
  if (f > .01 || c > .01) { const grey = new T.Color('#a8b0ac').convertSRGBToLinear(); scene.fog.color.lerp(grey, f * .7 * (1 - nightW * .7)); scene.background.lerp(new T.Color('#a8b0ac'), f * .7 * (1 - nightW * .7)); scene.background.lerp(new T.Color('#8a948c'), Math.min(1, c) * .35 * (1 - nightW)); }
  scene.fog.near = lerp(scene.fog.near, 4, f * .85) * (1 - .15 * Math.min(1, S.rainI || 0)); scene.fog.far = lerp(scene.fog.far, 24, f * .85) * (1 - .12 * Math.min(1, S.rainI || 0));
  if (S.flash > 0) { hemi.intensity += S.flash * 2.2; }
}

/* ================= ANIMALI ================= */
const ans = [];
function legMesh(g, w, h, col, x, y, z) { const pv = new T.Group(); pv.position.set(x, y, z); const geo = merge([part(Bx(w, h, w), col, 0, -h / 2, 0), part(Bx(w * 1.15, h * .14, w * 1.2), '#2a1e14', 0, -h + h * .07, .01)]); const m = new T.Mesh(geo, VM); m.castShadow = true; pv.add(m); g.add(pv); return pv; }
function mkAnimal(k, male) {
  const g = new T.Group(), A = { g, legs: [], wings: [], k, male };
  if (ANM[k] && animalModel(A)) { Object.assign(A, { cervo: { hp: 30, sp: 1.3, run: 7.4, see: 15 }, cane: { hp: 26, sp: 2, run: 6.3, see: 26 }, mucca: { hp: 45, sp: .8, run: 3.6, see: 5 } }[k]); return A; }
  const body = ps => { const geo = merge(ps); const m = new T.Mesh(geo, VM); m.castShadow = true; g.add(m); return m; };
  if (k === 'cervo') {
    const c = '#a8743e', b = '#ecdcbc';
    A.body = body([part(Bx(.44, .48, 1.05), c, 0, .98, 0), part(Bx(.38, .14, .86), b, 0, .76, 0), part(Bx(.12, .18, .06), '#f6f2e8', 0, 1.1, -.55)]);
    const hd = new T.Group(); hd.position.set(0, 1.2, .45); g.add(hd); A.head = hd;
    const hp = [part(Bx(.22, .55, .24), c, 0, .2, .08, -.45), part(Bx(.22, .24, .44), c, 0, .48, .32), part(Bx(.14, .12, .1), '#2a1e14', 0, .44, .56), part(Bx(.06, .18, .1), c, -.13, .64, .2, 0, 0, .6), part(Bx(.06, .18, .1), c, .13, .64, .2, 0, 0, -.6), part(Bx(.05, .05, .05), '#111', -.12, .54, .42), part(Bx(.05, .05, .05), '#111', .12, .54, .42)];
    if (male) for (const s of [-1, 1]) hp.push(part(Cy(.025, .035, .42, 5), '#e0d0b0', s * .1, .78, .22, 0, 0, s * .35), part(Cy(.02, .025, .22, 5), '#e0d0b0', s * .2, .9, .3, .6, 0, s * .4), part(Cy(.02, .025, .2, 5), '#e0d0b0', s * .22, .95, .12, -.5, 0, s * .5));
    const hm = new T.Mesh(merge(hp), VM); hm.castShadow = true; hd.add(hm);
    for (const [x, z] of [[-.14, .38], [.14, .38], [-.14, -.38], [.14, -.38]]) A.legs.push(legMesh(g, .09, .76, '#8a5a2e', x, .78, z));
    A.hp = 30; A.sp = 1.3; A.run = 7.4; A.see = 15;
  } else if (k === 'coniglio') {
    const c = ['#a89880', '#8a7a68', '#c8b8a0'][(RND() * 3) | 0];
    A.body = body([part(new T.IcosahedronGeometry(.22, 1), c, 0, .24, 0, 0, 0, 0, 1, .85, 1.3), part(new T.IcosahedronGeometry(.14, 1), c, 0, .42, .26), part(Bx(.05, .24, .08), c, -.05, .62, .2, -.2, 0, .12), part(Bx(.05, .24, .08), c, .05, .62, .2, -.2, 0, -.12), part(new T.IcosahedronGeometry(.07, 0), '#f6f2ea', 0, .3, -.3), part(Bx(.03, .03, .03), '#111', -.08, .46, .37), part(Bx(.03, .03, .03), '#111', .08, .46, .37)]);
    A.hp = 8; A.sp = .8; A.run = 6.6; A.see = 8;
  } else if (k === 'corvo') {
    A.body = body([part(Bx(.14, .14, .34), '#1a1a20', 0, .16, 0), part(new T.IcosahedronGeometry(.085, 1), '#1a1a20', 0, .26, .17), part(Co(.03, .12, 5), '#3a3a3a', 0, .25, .28, PI / 2), part(Bx(.12, .03, .16), '#1a1a20', 0, .16, -.22, .2)]);
    for (const s of [-1, 1]) { const pv = new T.Group(); pv.position.set(s * .06, .2, 0); const m = new T.Mesh(merge([part(Bx(.34, .025, .18), '#24242a', s * .17, 0, 0)]), VM); pv.add(m); g.add(pv); A.wings.push(pv); }
    A.hp = 3; A.sp = .6; A.run = 9; A.see = 9;
  } else if (k === 'cane') {
    const c = ['#6a5a4a', '#4a4440', '#8a6a48'][(RND() * 3) | 0];
    A.body = body([part(Bx(.32, .34, .8), c, 0, .62, 0), part(Bx(.07, .07, .38), c, 0, .78, -.52, -.7)]);
    const hd = new T.Group(); hd.position.set(0, .78, .4); g.add(hd); A.head = hd;
    hd.add(new T.Mesh(merge([part(Bx(.26, .26, .3), c, 0, .08, .1), part(Bx(.15, .13, .22), '#3a302a', 0, .02, .32), part(Bx(.05, .05, .04), '#111', 0, .07, .44), part(Co(.065, .16, 4), c, -.09, .28, .08), part(Co(.065, .16, 4), c, .09, .28, .08)]), VM));
    const eyes = new T.Mesh(merge([part(Bx(.05, .04, .02), '#ffe040', -.07, .14, .25), part(Bx(.05, .04, .02), '#ffe040', .07, .14, .25)]), new T.MeshBasicMaterial({ vertexColors: true })); hd.add(eyes); A.eyes = eyes;
    for (const [x, z] of [[-.11, .28], [.11, .28], [-.11, -.28], [.11, -.28]]) A.legs.push(legMesh(g, .08, .46, c, x, .46, z));
    A.hp = 26; A.sp = 2; A.run = 6.3; A.see = 26;
  }
  return A;
}
function spawnAnimal(k, x, z, extra) {
  const male = k === 'cervo' && RND() < .35, A = mkAnimal(k, male);
  Object.assign(A, { isAn: 1, x, z, y: 0, rot: RND() * 6.28, state: k === 'corvo' ? 'peck' : 'idle', t: RND() * 3, ph: RND() * 6, hit: 0, cd: 0, tx: x, tz: z }, extra || {});
  A.g.position.set(x, 0, z); scene.add(A.g); ans.push(A); return A;
}
function removeAnimal(a) { scene.remove(a.g); if (!a.mix) a.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); else a.mix.mixer.stopAllAction(); const i = ans.indexOf(a); if (i >= 0) ans.splice(i, 1); }
function clearAnimals() { while (ans.length) removeAnimal(ans[0]); }
function animalHit(a, dmg) {
  a.hp -= dmg; a.hit = .2;
  if (a.hp <= 0) {
    const meat = a.k === 'cervo' ? 3 : a.k === 'mucca' ? 4 : a.k === 'coniglio' ? 1 : 0;
    if (meat) gain('carne', meat, a.x, a.z, 1.6); gainXP(a.k === 'cane' ? 8 : 4, a.x, a.z);
    if (a.k === 'cane') for (const o of ans) if (o.k === 'cane' && o !== a && Math.hypot(o.x - a.x, o.z - a.z) < 15 && RND() < .5) { o.state = 'flee'; o.t = 6; }
    a.dead = 1; removeAnimal(a); return;
  }
  if (a.k !== 'cane') { a.state = 'flee'; a.t = 6; } else { a.state = 'chase'; }
}
function flush(a) { // i corvi si alzano in volo e gracchiano: gli zombie sentono
  for (const o of ans) if (o.k === 'corvo' && o.state === 'peck' && Math.hypot(o.x - a.x, o.z - a.z) < 8) { o.state = 'fly'; o.t = 0; const ang = Math.atan2(o.x - G.p.x, o.z - G.p.z) + (RND() - .5); o.vx = Math.sin(ang) * o.run; o.vz = Math.cos(ang) * o.run; o.rot = ang; }
  SFX.caw && SFX.caw(Math.hypot(a.x - G.p.x, a.z - G.p.z), panOf(a)); noise(a.x, a.z, 16 * wxNoise(), false);
}
function animalSpawner() {
  const p = G.p, pcx = Math.round(p.x / CS), pcz = Math.round(p.z / CS), b = biomeOf(pcx, pcz), night = nightW > .5;
  const cnt = k => ans.filter(a => a.k === k).length;
  const spot = (r0, r1) => { for (let t = 0; t < 8; t++) { const a = RND() * 6.28, r = r0 + RND() * (r1 - r0), x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (!blockedAt(x, z, .5) && !houseAt(x, z)) return [x, z]; } return null; };
  if (!night && b !== 'town' && b !== 'lake' && cnt('cervo') < 2 && RND() < .18) { const s = spot(30, 42); if (s) { const n = 1 + (RND() < .5 ? 1 : 0); for (let i = 0; i < n; i++) spawnAnimal('cervo', s[0] + (RND() - .5) * 4, s[1] + (RND() - .5) * 4); } }
  if (!night && b === 'field' && ANM.mucca && cnt('mucca') < 2 && RND() < .12) { const s = spot(26, 40); if (s) { const n = 1 + (RND() < .6 ? 1 : 0); for (let i = 0; i < n; i++) spawnAnimal('mucca', s[0] + (RND() - .5) * 4, s[1] + (RND() - .5) * 4); } }
  if (nightW < .7 && b !== 'town' && cnt('coniglio') < 3 && RND() < .25) { const s = spot(22, 36); if (s) spawnAnimal('coniglio', s[0], s[1]); }
  if (!night && cnt('corvo') === 0 && RND() < .12) { const s = spot(18, 32); if (s) { const n = 4 + ((RND() * 3) | 0); for (let i = 0; i < n; i++) spawnAnimal('corvo', s[0] + (RND() - .5) * 3, s[1] + (RND() - .5) * 3); } }
  if (night && b !== 'town' && cnt('cane') === 0 && !S.inside) { S.dogRoll = S.dogRoll || {}; const d = Math.floor(G.t / CYC); if (!S.dogRoll[d]) { S.dogRoll[d] = RND() < .45 ? 'si' : 'no'; } if (S.dogRoll[d] === 'si' && RND() < .05) { S.dogRoll[d] = 'fatto'; const s = spot(34, 42); if (s) { const n = 2 + ((RND() * 3) | 0); for (let i = 0; i < n; i++) spawnAnimal('cane', s[0] + (RND() - .5) * 3, s[1] + (RND() - .5) * 3, { state: 'prowl' }); toast('Ululati nel buio… un branco di cani selvatici', '#ff9a6a'); SFX.growl && SFX.growl(30, 0); } } }
}
function animalTick(dt) {
  const p = G.p, night = nightW > .5;
  S.anT = (S.anT || 0) - dt; if (S.anT <= 0) { S.anT = 2; animalSpawner(); }
  for (let i = ans.length - 1; i >= 0; i--) {
    const a = ans[i], dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); a.d = d; a.t -= dt; a.hit -= dt; a.cd -= dt;
    if (d > 75 || (a.k === 'cane' && !night && a.state !== 'chase' && d > 25)) { removeAnimal(a); continue; }
    const see = a.see * (S.sneak ? .45 : 1) * wxSight() * (a.k !== 'cane' && hasBook('caccia') ? .55 : 1);
    let sp = 0, tx = a.x, tz = a.z;
    if (a.k === 'corvo') {
      if (a.state === 'peck') { if (d < see || zs.some(z => Math.abs(z.x - a.x) < 3 && Math.abs(z.z - a.z) < 3)) flush(a); else if (a.t <= 0) { a.t = .5 + RND() * 2; a.rot += (RND() - .5) * 2; a.hop = .25; } a.hop = Math.max(0, (a.hop || 0) - dt); a.y = Math.sin((a.hop || 0) * 12.5) * .12; }
      else { a.t += dt; a.x += a.vx * dt; a.z += a.vz * dt; a.y = Math.min(9, a.t * 4); if (a.t > 9) { removeAnimal(a); continue; } }
      a.ph += dt * (a.state === 'fly' ? 22 : 0); a.wings.forEach((w, k) => w.rotation.z = a.state === 'fly' ? Math.sin(a.ph) * .9 * (k ? -1 : 1) : (k ? -.15 : .15));
      a.g.position.set(a.x, a.y, a.z); a.g.rotation.y = a.rot; a.g.rotation.x = a.state === 'peck' && a.hop <= 0 ? Math.max(0, Math.sin(G.t * 6 + a.ph)) * .4 : 0; continue;
    }
    if (a.k === 'cane') {
      let fire = null; for (const f of flames) if (Math.hypot(f.x - a.x, f.z - a.z) < 7) fire = f;
      if (a.state === 'flee') { sp = a.run; tx = a.x + dx; tz = a.z + dz; if (a.t <= 0) a.state = night ? 'prowl' : 'leave'; }
      else if (fire) { sp = a.run * .7; tx = a.x + (a.x - fire.x); tz = a.z + (a.z - fire.z); a.state = 'prowl'; }
      else if (a.state === 'chase' || (night && d < see && !S.dead)) {
        if (a.state !== 'chase') { a.state = 'chase'; SFX.growl && SFX.growl(d, panOf(a)); }
        sp = d < 1.3 ? 0 : a.run; tx = p.x; tz = p.z;
        if (d < 1.5 && a.cd <= 0 && !S.dead && !(S.inv > 0)) { a.cd = 1.1; a.bite = .3; const dmg = Math.round(7 * takenMul()); p.hp -= dmg; S.hurt = .3; SFX.hurt(); floater(p.x, 2.2, p.z, '-' + dmg, '#ff6a5a'); }
        if (d > 40) a.state = 'prowl';
      } else if (a.state === 'leave') { sp = a.run * .6; tx = a.x + dx; tz = a.z + dz; }
      else { if (a.t <= 0) { a.t = 2 + RND() * 3; a.tx = a.x + (RND() - .5) * 14 - dx * .15; a.tz = a.z + (RND() - .5) * 14 - dz * .15; } sp = a.sp; tx = a.tx; tz = a.tz; }
      if (a.eyes) a.eyes.visible = nightW > .4;
    } else {
      const fear = d < see || a.hit > 0 || zs.some(z => Math.hypot(z.x - a.x, z.z - a.z) < 5);
      if (fear && a.state !== 'flee') { a.state = 'flee'; a.t = 5 + RND() * 3; a.zig = 0; }
      if (a.state === 'flee') { sp = a.run; const zz = a.k === 'coniglio' ? Math.sin(G.t * 5 + a.ph) * .8 : 0; tx = a.x + dx / (d || 1) * 5 + dz / (d || 1) * zz * 5; tz = a.z + dz / (d || 1) * 5 - dx / (d || 1) * zz * 5; if (a.t <= 0 && d > see) a.state = 'idle'; }
      else if (a.state === 'idle') { if (a.t <= 0) { a.state = 'walk'; a.t = 2 + RND() * 4; a.tx = a.x + (RND() - .5) * 10; a.tz = a.z + (RND() - .5) * 10; } }
      else { sp = a.sp; tx = a.tx; tz = a.tz; if (a.t <= 0 || Math.hypot(tx - a.x, tz - a.z) < .4) { a.state = 'idle'; a.t = 2 + RND() * 5; } }
    }
    if (sp > 0) { const vx = tx - a.x, vz = tz - a.z, vd = Math.hypot(vx, vz); if (vd > .15) { a.x += vx / vd * sp * dt; a.z += vz / vd * sp * dt; a.rot += angDiff(Math.atan2(vx, vz), a.rot) * Math.min(1, dt * 9); } collide(a, .3, true); }
    // animazione
    a.ph += dt * (sp > 0 ? sp * 2.6 : 0);
    const sw = sp > 0 ? Math.sin(a.ph) * Math.min(.9, .25 + sp * .1) : 0;
    if (a.legs.length) { a.legs[0].rotation.x = sw; a.legs[3].rotation.x = sw; a.legs[1].rotation.x = -sw; a.legs[2].rotation.x = -sw; }
    if (a.k === 'coniglio') a.y = sp > 0 ? Math.abs(Math.sin(a.ph * .8)) * .35 : 0; else a.y = sp > 4 ? Math.abs(Math.sin(a.ph)) * .08 : 0;
    if (a.head) a.head.rotation.x = a.k === 'cervo' && a.state === 'idle' ? .9 + Math.sin(G.t * 2 + a.ph) * .1 : a.bite > 0 ? .3 : 0;
    a.bite = Math.max(0, (a.bite || 0) - dt);
    if (a.mix) { a.y = 0; animalAnim(a, a.bite > 0 ? (a.k === 'cane' ? 'Attack' : 'Attack_Headbutt') : sp > 3.2 ? 'Gallop' : sp > 0 ? 'Walk' : a.k !== 'cane' && Math.sin(G.t * .35 + a.ph * 3) > -.2 ? 'Eating' : 'Idle', dt); }
    a.g.position.set(a.x, a.y + (a.hit > 0 ? .08 : 0), a.z); a.g.rotation.y = a.rot;
  }
}
/* --- cucinare la carne al fuoco --- */
function nearFlame(r) { const p = G.p; return flames.some(f => Math.hypot(f.x - p.x, f.z - p.z) < r); }
function cookMeat() {
  let tot = 0; for (const [raw, ck] of [['carne', 'carnecotta'], ['pesce', 'pescecotto']]) { const n = count(raw); if (!n) continue; take(raw, n); const left = addItem(ck, n); if (left) { addItem(raw, left); toast('Zaino pieno: cotto solo una parte', '#ffd36a'); } tot += n - (left || 0); }
  if (!tot) return; SFX.craft(); toast('Hai cucinato ' + tot + (tot > 1 ? ' pezzi' : ' pezzo'), '#9fd67a'); gainXP(2, G.p.x, G.p.z); hotSig = '';
}
function lifeTick(dt) { wxTick(dt); animalTick(dt); }
/*</life>*/
/*<folk>*/
/* ================= ZOMBIE CHE FANNO COSE, SOPRAVVISSUTI IN GIRO ================= */
const feasts = [];
const BLOODG = new T.CircleGeometry(.9, 14), BLOODM = new T.MeshBasicMaterial({ color: '#5a0f0c', transparent: true, opacity: .75, depthWrite: false });
function corpseMesh(x, z, ry) {
  // un vero sopravvissuto a terra (stesso modello delle persone), non un pupazzo di blocchi
  const ko = (NPC_KIND.civ || []).filter(k => ASSETS.chars[k]), c = ASSETS.ok && ko.length && npcModel('civ', ko[(RND() * ko.length) | 0], RND);
  if (c && c.acts && c.acts.die) { playA(c, 'die', 0, true); const a = c.acts.die; a.time = a.getClip().duration; c.mixer.update(0); a.paused = true;
    tintModel(c, '#b89a90'); c.g.position.set(x, 0, z); c.g.rotation.y = ry; c.g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    const blood = new T.Mesh(BLOODG, BLOODM); blood.rotation.x = -PI / 2; blood.position.set(0, .03, 0); c.g.add(blood); scene.add(c.g);
    c.g.geometry = { dispose() {} }; return c.g; }
  const jk = ['#7a3a2a', '#3a5a4a', '#5a4a6a', '#8a6a3a'][(RND() * 4) | 0];
  const geo = merge([part(Bx(.55, .22, .75), jk, 0, .12, 0), part(new T.IcosahedronGeometry(.17, 1), '#c8a888', 0, .14, -.55), part(Bx(.2, .18, .9), '#3a4a6a', -.15, .1, .82), part(Bx(.2, .18, .9), '#3a4a6a', .15, .1, .82), part(Bx(.6, .02, .9), '#7a1a14', 0, .02, .1), part(Bx(.4, .02, .5), '#8a1e18', .4, .02, -.3, 0, .6, 0)]);
  const m = new T.Mesh(geo, VM); m.position.set(x, 0, z); m.rotation.y = ry; m.castShadow = true; scene.add(m); return m;
}
// zombie chini su un cadavere: distratti, li puoi sorprendere
function spawnFeast() {
  const p = G.p; for (let t = 0; t < 8; t++) {
    const a = RND() * 6.28, r = 24 + RND() * 10, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (blockedAt(x, z, 1) || houseAt(x, z)) continue;
    const id = 'feast' + Math.round(G.t), m = corpseMesh(x, z, RND() * 6.28), n = 2 + (RND() < .4 ? 1 : 0), zz = [];
    for (let i = 0; i < n; i++) { const ang = i / n * 6.28 + RND() * .5, zx = x + Math.sin(ang) * .95, zzz = z + Math.cos(ang) * .95, zb = spawnZombie(zx, zzz, 'feed'); if (zb) { zb.rot = Math.atan2(x - zx, z - zzz); zb.feed = 1; zb.horde = 1; zz.push(zb); } }
    feasts.push({ x, z, m, zz, t: 0, c: { id, k: 'npc', x, z, ix: x, iz: z } });
    return true;
  }
  return false;
}
// orda di passaggio: attraversa la zona, se ti vede ti insegue
function spawnMigration() {
  const p = G.p, a = RND() * 6.28, side = RND() < .5 ? 1 : -1, dirx = Math.cos(a), dirz = -Math.sin(a), cx = p.x + Math.sin(a) * side * 26, cz = p.z + Math.cos(a) * side * 26;
  const n = 9 + ((RND() * 6) | 0); let k = 0;
  for (let i = 0; i < n; i++) { const off = (RND() - .5) * 8, back = 50 + RND() * 14, x = cx - dirx * back + Math.sin(a) * off, z = cz - dirz * back + Math.cos(a) * off; const zb = spawnZombie(x, z, 'migr'); if (zb) { zb.mx = dirx; zb.mz = dirz; zb.horde = 1; zb.migr = G.t; k++; } }
  if (k) { G.migr = { x: cx, z: cz, dx: dirx, dz: dirz, t: G.t }; toast('🧟 Un\'orda si sta spostando qui vicino. Nasconditi o allontanati!', '#ff6a5a'); SFX.groan(20, 0); setTimeout(() => SFX.groan(25, .4), 700); setTimeout(() => SFX.groan(22, -.4), 1400); }
}
// zombie chiusi nelle auto dell'incidente: battono sul vetro finché non ti avvicini
function trapZombies(P) {
  const ch = chunks.get(P.cx + ',' + P.cz); if (!ch || !ch.trapCars) return;
  for (const tc of ch.trapCars.slice(0, 2)) { const zb = spawnZombie(tc.x, tc.z, 'trap'); if (zb) { zb.trap = tc; zb.horde = 1; zb.rot = tc.rot + PI / 2; } }
}
function releaseTrapped(z) {
  const tc = z.trap; z.trap = null; const fx = Math.cos(tc.rot + PI / 2), fz = -Math.sin(tc.rot + PI / 2);
  z.x = tc.x + fx * 1.7; z.z = tc.z + fz * 1.7; z.state = 'chase'; z.tx = G.p.x; z.tz = G.p.z; z.last = G.t; if (tc.g) tc.g.rotation.z = 0;
  floater(z.x, 2.6, z.z, 'CRASH!', '#ff6a5a'); SENSE.ping(z.x, z.z, 'colpi', 2); SFX.hit(true); SFX.scream(z.d || 5, panOf(z)); noise(z.x, z.z, 12, false);
}
function nearestRoad(x, z) {
  let best = null, bd = 1e9; const cx0 = Math.round(x / CS), cz0 = Math.round(z / CS);
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const cx = cx0 + i, cz = cz0 + j; if (roadX(cx, cz) && !roadZ(cx, cz)) { const d = Math.abs(cz * CS - z) + Math.abs(cx * CS - x) * .2; if (d < bd) { bd = d; best = { cx, cz, ax: 1 }; } } if (roadZ(cx, cz) && !roadX(cx, cz)) { const d = Math.abs(cx * CS - x) + Math.abs(cz * CS - z) * .2; if (d < bd) { bd = d; best = { cx, cz, ax: 0 }; } } }
  return best;
}
// viaggiatori sulle strade e pattuglie di banditi
function spawnTraveler(civ) {
  const p = G.p, R = nearestRoad(p.x, p.z); if (!R) return;
  const ox = R.cx * CS, oz = R.cz * CS, along = R.ax, dir = RND() < .5 ? 1 : -1, back = 42;
  const x = along ? p.x - dir * back : ox + (RND() < .5 ? -1.5 : 1.5), z = along ? oz + (RND() < .5 ? -1.5 : 1.5) : p.z - dir * back;
  if (Math.hypot(x - p.x, z - p.z) < 25 || blockedAt(x, z, .5)) return;
  const bandit = !civ && RND() < .35, n = bandit ? 2 + (RND() < .4 ? 1 : 0) : 1 + (RND() < .3 ? 1 : 0), id0 = 'tr' + Math.round(G.t);
  for (let k = 0; k < n; k++) {
    const tx = x - (along ? dir * k * 1.6 : 0), tz = z - (along ? 0 : dir * k * 1.6);
    const nn = spawnNpc({ id: id0 + k, chunk: 'tr', type: bandit ? 'bandit' : 'civ', name: bandit ? BANDIT_NAMES[(RND() * BANDIT_NAMES.length) | 0] : NAMES[(RND() * NAMES.length) | 0], x: tx, z: tz, hx: tx, hz: tz, weapon: bandit ? (RND() < .5 ? 'chiodata' : 'mazza') : (RND() < .4 ? 'ascia' : null), travel: { dx: along ? dir : 0, dz: along ? 0 : dir } });
    if (nn) nn.free = 0;
  }
  
}
// case con la luce accesa: ci vive qualcuno
const litHouses = new Map(), GLOW_TEX = FIRE_TEX;
function houseLights() {
  const p = G.p;
  for (const ch of chunks.values()) for (const h of ch.houses) {
    if (h.spec || h.ruin || litHouses.has(h.id)) continue;
    if ((hi(Math.round(h.x * 10), Math.round(h.z * 10), G.seed + 808) >>> 0) % 100 >= 4) { litHouses.set(h.id, null); continue; }
    const sp = new T.Sprite(new T.SpriteMaterial({ map: GLOW_TEX, color: '#ffc870', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); sp.scale.set(7, 7, 1); sp.position.set(h.x, 2.2, h.z); scene.add(sp);
    const sm = []; for (let i = 0; i < 6; i++) { const s2 = new T.Sprite(new T.SpriteMaterial({ map: SMOKE_TEX, color: '#9a948c', transparent: true, depthWrite: false, opacity: 0 })); s2.userData.ph = i / 6; scene.add(s2); sm.push(s2); }
    litHouses.set(h.id, { h, sp, sm, ch });
  }
  for (const [k, L] of litHouses) {
    if (!L) continue; if (!chunks.has(L.ch.cx + ',' + L.ch.cz)) { scene.remove(L.sp); L.sm.forEach(s2 => scene.remove(s2)); litHouses.delete(k); continue; }
    const d = Math.hypot(L.h.x - p.x, L.h.z - p.z);
    // l'abitante: compare quando ti avvicini
    const id = 'casa' + L.h.id; if (d < 30 && !G.npcGone[id] && !npcs.some(q => q.id === id)) { const rm = L.h.rooms[0]; const R2 = rng(hi(Math.round(L.h.x), Math.round(L.h.z), 31)); spawnNpc({ id, chunk: L.ch.cx + ',' + L.ch.cz, type: 'civ', name: NAMES[(R2() * NAMES.length) | 0], x: rm.x, z: rm.z, hx: rm.x, hz: rm.z, sit: true, home: L.h.id }); }
  }
}
function houseLightAnim() {
  const t = G.t;
  for (const L of litHouses.values()) { if (!L) continue; L.sp.material.opacity = nightW * (.55 + Math.sin(t * 3.1) * .04 + Math.sin(t * 7.7) * .03) * (L.ch.group.visible ? 1 : 0);
    L.sm.forEach(s2 => { const l = ((t * .12 + s2.userData.ph) % 1 + 1) % 1; s2.position.set(L.h.x + L.h.hw * .4 + Math.sin(t + s2.userData.ph * 6) * .3 * l, 4.6 + l * 4, L.h.z); s2.scale.setScalar(.8 + l * 2.2); s2.material.opacity = (1 - l) * .45 * Math.min(1, l * 5) * (L.ch.group.visible ? 1 : 0); }); }
}
function folkSignals(sig) {
  if (nightW < .4) return; const p = G.p;
  for (const L of litHouses.values()) { if (!L) continue; const d = Math.hypot(L.h.x - p.x, L.h.z - p.z); if (d > 14 && d < 200) sig.push({ x: L.h.x, z: L.h.z, k: 'casa', known: false, s: 'light' }); }
}
function folkTick(dt) {
  const p = G.p; houseLightAnim(); FUMO.tick(G.t);
  // auto che sobbalzano: dentro c'è qualcuno che batte
  for (const z of zs) if (z.state === 'trap' && z.trap) { const tc = z.trap; z.x = tc.x; z.z = tc.z; z.bang = (z.bang || 0) - dt; if (tc.g) tc.g.rotation.z = Math.sin(G.t * 26) * .02 * (z.bang > 1.4 ? 1 : 0);
    if (z.bang <= 0) { z.bang = 2 + RND() * 2.5; if ((z.d || 99) < 22) { SENSE.ping(z.x, z.z, 'colpi', 1.5); SFX.hit(false); setTimeout(() => SFX.hit(false), 160); if (RND() < .5) SFX.groan(z.d || 10, panOf(z)); } }
    if ((z.d || 99) < 2.8 || z.hit > 0) releaseTrapped(z); }
  // zombie che mangiano: masticano rumorosamente
  for (let i = feasts.length - 1; i >= 0; i--) { const f = feasts[i], d = Math.hypot(f.x - p.x, f.z - p.z); f.t += dt;
    f.zz = f.zz.filter(z => zs.includes(z)); if (f.zz.some(z => z.state === 'feed') && d < 18 && RND() < dt * .6) { SFX.eat(); SFX.groan(d, panOf(f)); }
    if (d > 80) { scene.remove(f.m); f.m.geometry.dispose(); for (const z of f.zz) killZombie(z, false); feasts.splice(i, 1); } }
  // orda di passaggio: chi esce dalla zona sparisce
  for (const z of zs.slice()) if (z.migr) { const dd = Math.hypot(z.x - p.x, z.z - p.z); if ((z.state === 'migr' && (G.t - z.migr > 120 || dd > 95)) || (z.state !== 'chase' && G.t - z.migr > 220 && dd > 40)) killZombie(z, false); }
  S.fkT = (S.fkT || 0) - dt; if (S.fkT > 0) return; S.fkT = 2;
  houseLights();
  const pcx = Math.round(p.x / CS), pcz = Math.round(p.z / CS), town = biomeOf(pcx, pcz) === 'town';
  if (!S.inside && feasts.length < 1 && RND() < .04) spawnFeast();
  G.migrD = G.migrD || {}; const day = Math.floor(G.t / CYC);
  if (day >= 1 && !town && !S.inside && G.migrD[day] == null) G.migrD[day] = RND() < .45 ? 1 : 0;
  if (G.migrD[day] === 1 && nightW < .6 && RND() < .02 && !zs.some(z => z.migr)) { G.migrD[day] = 2; spawnMigration(); }
  if (!RAID && !npcs.some(n => n.travel) && RND() < .009) { const town2 = biomeOf(pcx, pcz) === 'town', R0 = nearestRoad(p.x, p.z), nearRoad = R0 && (R0.ax ? Math.abs(R0.cz * CS - p.z) : Math.abs(R0.cx * CS - p.x)) < 30;
    const r = RND(); if (r < .45) spawnTraveler(true); else if (nearRoad && (r < .8 || town2)) raidStart('car'); else if (!town2 && ANM.cavallo && nightW < .5) raidStart('horse'); else spawnTraveler(true); }
  // spari lontani: qualcuno, da qualche parte, sta combattendo
  S.shotT = (S.shotT || 60 + RND() * 90) - 2; if (S.shotT <= 0) { S.shotT = 70 + RND() * 160; const ga = RND() * 6.283, gx = G.p.x + Math.cos(ga) * 150, gz = G.p.z + Math.sin(ga) * 150, pan = panOf({ x: gx, z: gz }) * 1.6, n = 1 + ((RND() * 5) | 0), rifle = RND() < .3; for (let k = 0; k < n; k++) setTimeout(() => { SFX.distantGun && SFX.distantGun(rifle, pan); SENSE.ping(gx, gz, 'spari', 1.6, 'gun'); }, k * (250 + RND() * 600)); }
  // i luoghi saccheggiati, col tempo, tornano a riempirsi (e gli zombie tornano)
  G.guard = G.guard || {}; for (const k in G.guard) if (G.guard[k] > 1 && G.t - G.guard[k] > 2 * CYC) delete G.guard[k];
}
function clearFolk() { for (const f of feasts) { scene.remove(f.m); f.m.geometry.dispose(); } feasts.length = 0; for (const L of litHouses.values()) if (L) { scene.remove(L.sp); L.sm.forEach(s2 => scene.remove(s2)); } litHouses.clear(); }
/*</folk>*/
/*<talk>*/
/* ================= DIALOGHI COERENTI: ogni sopravvissuto ha una storia sola ================= */
const FEM = new Set(['Giulia', 'Sara', 'Elena', 'Chiara', 'Francesca', 'Valentina', 'Martina', 'Alessia', 'Federica', 'Ilaria', 'Rita', 'Anna']);
const JOBS = [
  { k: 'meccanico', m: 'il meccanico', f: 'la meccanica', perk: 'ti sistemo le armi, così si consumano molto meno.', tell: 'Dice di fare il meccanico, ma ha le mani lisce e pulitissime, senza un graffio.', clue: 'Ha le mani nere di grasso, come chi lavora sui motori.' },
  { k: 'infermiere', m: 'l\'infermiere', f: 'l\'infermiera', perk: 'se sei ferito ti curo con le bende che porto con me.', tell: 'Dice di essere infermiere, ma ha guardato le tue bende come se non sapesse a cosa servono.', clue: 'Ti ha guardato le ferite con occhio esperto.' },
  { k: 'cuoco', m: 'il cuoco', f: 'la cuoca', perk: 'so arrangiarmi: mi basta un pasto al giorno invece di due.', tell: 'Dice di aver fatto il cuoco per vent\'anni, ma non sa cosa sia un soffritto.', clue: 'Annusa l\'aria cercando qualcosa da mettere sul fuoco.' },
  { k: 'cacciatore', m: 'il cacciatore', f: 'la cacciatrice', perk: 'colpisco forte e miro bene.', tell: 'Dice di essere un cacciatore, ma tiene l\'ascia al contrario.', clue: 'Si muove piano, senza fare rumore, come chi è abituato ai boschi.' },
  { k: 'poliziotto', m: 'il poliziotto', f: 'la poliziotta', perk: 'reggo bene i colpi e picchio forte.', tell: 'Dice di essere un poliziotto, ma non sa nemmeno come si toglie la sicura.', clue: 'Controlla gli angoli prima di parlare, come chi ha fatto le ronde.' },
  { k: 'muratore', m: 'il muratore', f: 'la muratrice', perk: 'porto più roba: 8 oggetti invece di 6.', tell: 'Dice di aver fatto il muratore, ma non riesce a sollevare nemmeno il suo zaino.', clue: 'Ha spalle larghe e calli sulle mani.' },
  { k: 'insegnante', m: 'il professore', f: 'la professoressa', perk: 'ti insegno qualcosa ogni giorno: guadagni più esperienza.', tell: 'Dice di essere un professore, ma sbaglia i verbi a ogni frase.', clue: 'Parla piano e sceglie le parole con cura.' },
  { k: 'contadino', m: 'il contadino', f: 'la contadina', perk: 'raccolgo bacche per strada e te le metto nello zaino.', tell: 'Dice di essere contadino, ma non distingue le bacche buone da quelle velenose.', clue: 'Ha terra sotto le unghie e la pelle cotta dal sole.' }
];
const LOSS = ['Ho perso mia moglie il primo giorno. Era andata a prendere il pane.', 'Mio figlio era a scuola quando è cominciato. Non so dove sia.', 'Il mio gruppo è stato travolto da un\'orda al ponte. Solo io sono scappato.', 'I miei genitori… si sono trasformati in casa. Ho dovuto chiudere la porta e andarmene.', 'Sono rimasto chiuso in cantina per settimane. Quando sono uscito, non c\'era più nessuno.', 'Avevo un cane, Pepe. Mi ha salvato due volte. La terza no.', 'Eravamo in quindici in palestra. Una notte qualcuno ha lasciato aperta la porta.'];
const LOSS_F = ['Ho perso mio marito il primo giorno. Era andato a prendere il pane.', 'Mia figlia era a scuola quando è cominciato. Non so dove sia.', 'Il mio gruppo è stato travolto da un\'orda al ponte. Solo io sono scappata.', 'I miei genitori… si sono trasformati in casa. Ho dovuto chiudere la porta e andarmene.', 'Sono rimasta chiusa in cantina per settimane. Quando sono uscita, non c\'era più nessuno.', 'Avevo un cane, Pepe. Mi ha salvata due volte. La terza no.', 'Eravamo in quindici in palestra. Una notte qualcuno ha lasciato aperta la porta.'];
const TEMPER = { diffidente: ['E tu? Chi mi dice che posso fidarmi?', 'Tieni le mani dove posso vederle.'], chiacchierone: ['Scusa, parlo tanto: è che non vedevo una persona viva da giorni.', 'Sai che prima la gente si lamentava del traffico? Ah!'], nervoso: ['Parliamo piano, ti prego. Loro sentono tutto.', 'Hai sentito? No… niente. Scusa.'], calmo: ['Siamo vivi. Per oggi basta questo.', 'Un passo alla volta. Così si sopravvive.'] };
const strHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
function bio(n) {
  if (n.bio) return n.bio;
  const R = rng(strHash(n.id + '|' + n.name)), fem = FEM.has(n.name), job = JOBS[(R() * JOBS.length) | 0], tk = Object.keys(TEMPER);
  const town = TOWNS[(R() * TOWNS.length) | 0]; let fake = TOWNS[(R() * TOWNS.length) | 0]; if (fake === town) fake = TOWNS[(TOWNS.indexOf(town) + 7) % TOWNS.length];
  n.bio = { fem, job, town, fake, loss: (fem ? LOSS_F : LOSS)[(R() * LOSS.length) | 0], temper: tk[(R() * tk.length) | 0], tl: R() };
  return n.bio;
}
const jobName = n => { const b = bio(n); return b.fem ? b.job.f : b.job.m; };
const mem = n => { G.met = G.met || {}; return G.met[n.id] = G.met[n.id] || {}; };
function greet(n) {
  const b = bio(n), M = mem(n), R = rng(strHash(n.id)), t = TEMPER[b.temper];
  let txt;
  if (M.fed) txt = 'Sei tu! Non ho dimenticato quello che hai fatto per me.';
  else if (M.who) txt = `Di nuovo tu. Sono ${n.name}, ti ricordi? ` + t[1];
  else txt = LINES.hello[(R() * LINES.hello.length) | 0];
  talkMenu(n, txt);
}
// una domanda alla volta: quando ha risposto, quella domanda sparisce e compare la successiva
function talkMenu(n, text) {
  const b = bio(n), M = mem(n), trait = n.type === 'trait';
  const Q = [
    ['who', 'Chi sei?', () => `Mi chiamo ${n.name}. Facevo ${jobName(n)} a ${b.town}. ${TEMPER[b.temper][0]}`],
    ['story', 'Cosa ti è successo?', () => trait && b.tl < .7 ? `Quando sono scappato da ${b.fake}… cioè, da ${b.town}… è stato un caos. Preferisco non parlarne. Tu piuttosto: hai una base? Scorte?` : b.loss],
    ['skill', 'Cosa sai fare?', () => `Facevo ${jobName(n)}. Se viaggiamo insieme, ${b.job.perk}`],
    ['info', 'Hai visto qualcosa qui intorno?', () => {
      let best = null, bd = 1e9; for (const P of poiNear(6)) { if (G.poi && G.poi[P.id] === 'f') continue; const d = Math.hypot(P.x - G.p.x, P.z - G.p.z); if (d > 25 && d < bd) { bd = d; best = P; } }
      if (best && !(trait && b.tl < .5)) { G.poi = G.poi || {}; G.poi[best.id] = 'k'; return `Sì. ${best.k === 'campi' ? 'Ci sono' : 'C\'è'} ${art(best.k)}${POI_N[best.k].toLowerCase()}, a ${fmtDist(bd)} da qui. Te l'ho segnato: segui il ? sulla mappa.`; }
      return trait ? 'Qui intorno? Niente di interessante. Dimmi di te, piuttosto: dove dormi?' : 'Niente di buono. Solo morti che camminano.';
    }]
  ];
  const nx = Q.find(q => !M[q[0]]), opts = [];
  if (nx) opts.push({ t: '💬 ' + nx[1], f: () => { M[nx[0]] = 1; talkMenu(n, nx[2]()); } });
  if (!n.observed) opts.push({ t: '👁 Osserva bene', f: () => { n.observed = true; const r = rng(strHash(n.id + 'o'))(); const line = trait ? (r < .8 ? (M.who ? b.job.tell : pickLine(LINES.clue_trait)) : pickLine(LINES.clue_vague)) : (r < .85 ? (M.who ? b.job.clue : pickLine(LINES.clue_civ)) : pickLine(LINES.clue_vague)); talkMenu(n, '(' + line + ')'); } });
  if (n.inv.length) opts.push({ t: '🔁 Scambiamo?', f: () => tradeMenu(n) });
  opts.push({ t: '🤝 Unisciti a me', f: () => recruitMenu(n) }, { t: 'Ciao', f: dlgClose });
  dlgShow(n, text, opts);
}
const art = k => ({ incidente: 'un ', campeggio: 'un ', pozzo: 'un ', frutteto: 'un ', campi: 'dei ', torre: 'una ', elicottero: 'un ', chiesa: 'una ', cadavere: 'un ', antenna: 'un\'', autofumo: 'un\'', pontile: 'un ' }[k] || '');

/* ================= COMPAGNI: ti seguono, combattono, portano roba ================= */
const MAXF = 2;
const bagT = n => 'fb' + n.id, bagP = n => 'fp' + n.id;
// uno zaino a terra (segnato sulla mappa) con dentro le cose: niente va mai perso
function dropBag(x, z, items) { items = (items || []).filter(s => s && s.n > 0); if (!items.length) return null; const id = 'zaino' + (G.cid = (G.cid || 0) + 1); G.cont[id] = items; (G.ev = G.ev || []).push({ id, kind: 'start', x, z, t0: G.t, reward: 1, bag: 1 }); return id; }
// rimette nello zaino del giocatore le cose di un compagno; quello che non entra finisce in uno zaino a terra
function giveBackBags(n) { const over = []; for (const k of [bagT(n), bagP(n)]) { for (const s of G.cont[k] || []) if (s) { const left = addTo(G.inv, s.id, s.n, capacity()); if (left) over.push(Object.assign({}, s, { n: left })); } delete G.cont[k]; } if (over.length) { dropBag(G.p.x, G.p.z, over); toast('Zaino pieno: il resto è in uno zaino a terra', '#ffb48a'); } }
const capT = n => bio(n).job.k === 'muratore' ? 8 : 6;
function joinParty(n, gift) {
  n.follow = true; n.mode = 'follow'; n.sit = false; n.roam = 0; n.free = 0; n.travel = null; n.mor = 70; n.miss = 0;
  const P2 = G.cont[bagP(n)] = G.cont[bagP(n)] || [], T2 = G.cont[bagT(n)] = G.cont[bagT(n)] || [];
  for (const [id, q] of gift || []) addTo(P2, id, q, 5);
  for (const s of n.inv) { const pers = FOODS[s.id] || s.id === 'acqua' || s.id === 'bende' || s.id === 'medkit'; const left = pers ? addTo(P2, s.id, s.n, 5) : s.n; if (left) addTo(T2, s.id, left, capT(n)); } n.inv = [];
  if (bio(n).job.k === 'poliziotto') { n.max = 110; n.hp = Math.min(110, n.hp + 30); }
  comInit(n); if (n.rar === 'epico') setTimeout(() => toast(`★ ${n.name} è un sopravvissuto EPICO: ${TAL[bio(n).job.k][1]}`, '#d9a6ff'), 1600);
  G.cont[bagT(n)] = G.cont[bagT(n)] || []; mem(n).fed = gift && gift.length ? 1 : mem(n).fed;
  saveFollowers(); gainXP(10, n.x, n.z); toast(n.name + ' si unisce a te', '#9fd67a');
}
function recruitMenu(n) {
  if (n.type === 'bandit') return dlgShow(n, 'Con te? Mai.', [{ t: 'Chiudi', f: dlgClose }]);
  if (followers().filter(q => !q.lia).length >= MAXF) return talkMenu(n, 'Siete già in due con te. Troppe bocche da sfamare: per altri servirà una base vera.');
  if (n.free) { joinParty(n); dlgShow(n, 'Mi hai salvato la vita. Vengo con te, e non lo dimentico.', [{ t: 'Andiamo', f: dlgClose }]); return; }
  if (n.type === 'trait') return dlgShow(n, 'Certo, volentieri! Non serve niente, davvero. Allora… dove tieni le tue scorte?', [
    { t: 'Andiamo', f: () => { joinParty(n); n.betrayT = 120 + RND() * 200; dlgClose(); } },
    { t: 'Ci ho ripensato', f: () => talkMenu(n, 'Peccato. Sarà per un\'altra volta.') }]);
  if (!mem(n).favOk && n.type === 'civ' && !n.rescued) return favorOffer(n);
  const can = count('cibo') >= 2 && count('acqua') >= 1;
  dlgShow(n, 'Vengo con te, ma ho bisogno di mangiare: due scatolette e una bottiglia d\'acqua. Le tengo nel mio zaino per i prossimi pasti.', [
    { cls: 'trade', t: `<span class="trr"><span class="tri">${ico('cibo')}<b>×2</b></span><span class="tri">${ico('acqua')}<b>×1</b></span><em>→</em><span class="tri">🤝</span></span><small>Dai 2 scatolette e 1 acqua</small>`, dis: !can, f: () => { take('cibo', 2); take('acqua', 1); joinParty(n, [['cibo', 2], ['acqua', 1]]); dlgClose(); } },
    { t: can ? 'Non ora' : 'Non le ho', f: () => talkMenu(n, 'Torna quando le avrai. Io resto qui.') }]);
}
const morTxt = m => m > 75 ? 'alto' : m > 45 ? 'buono' : m > 20 ? 'basso' : 'pessimo';
function followerMenu(n, msg) {
  const P2 = G.cont[bagP(n)] || [], food = P2.filter(s => s && FOODS[s.id]).reduce((a, s) => a + s.n, 0), water = P2.filter(s => s && s.id === 'acqua').reduce((a, s) => a + s.n, 0);
  const hurt = n.hp < (n.max || 80), hasB = count('bende') || count('medkit');
  const head = msg || (n.mode === 'wait' ? 'Resto qui finché non mi chiami.' : n.mode === 'base' ? 'Tengo d\'occhio la base.' : 'Sono con te. Cosa facciamo?');
  const info = `Vita ${Math.max(0, Math.round(n.hp))}/${n.max || 80} · Morale ${morTxt(n.mor ?? 70)} · Scorte: ${food} cibo, ${water} acqua\nCosa sa fare: «${bio(n).job.perk}»`;
  sysDlg(n.name, 'Nel tuo gruppo · ' + jobName(n).replace(/^(il |la |l')/, ''), head + '\n' + info, [
    ['🎒 Zaino', () => { dlgClose(); openContainer({ id: bagT(n), k: 'fbag', x: n.x, z: n.z, title: 'Zaino di ' + n.name }, capT(n)); }],
    ['🃏 Scheda e comunità', () => { dlgClose(); openCom(); }],
    ['🍞 Scorte e arma', () => { dlgClose(); openContainer({ id: bagP(n), k: 'fpers', x: n.x, z: n.z, title: 'Scorte di ' + n.name }, 5); }],
    ...(hurt && hasB ? [['🩹 Curalo', () => { const k = count('bende') ? 'bende' : 'medkit'; take(k, 1); n.hp = Math.min(n.max || 80, n.hp + (k === 'bende' ? 30 : 75)); SFX.pickup(); saveFollowers(); followerMenu(n, 'Grazie. Va molto meglio.'); }]] : []),
    [n.mode === 'follow' ? '✋ Aspetta qui' : '👣 Seguimi', () => { if (n.mode === 'follow') { n.mode = 'wait'; n.wx = n.x; n.wz = n.z; } else n.mode = 'follow'; saveFollowers(); dlgClose(); }],
    ...(n.lia ? [] : [['Lascia il gruppo', () => { n.follow = false; n.betrayT = null; n.hx = n.x; n.hz = n.z; n.roam = 1; giveBackBags(n); saveFollowers(); dlgClose(); toast(n.name + ' se ne va per la sua strada', '#c9c0aa'); }, 'red']]),
    ['Chiudi', dlgClose]
  ]);
}
function talkMenuF(n) { // con un compagno si chiacchiera, senza ripetere le presentazioni
  const b = bio(n), M = mem(n); M.who = 1;
  const lines = [b.loss, `Penso spesso a ${b.town}. Chissà se c'è ancora qualcuno.`, TEMPER[b.temper][1], `Quando facevo ${jobName(n)} non avrei mai immaginato una cosa del genere.`];
  M.chat = ((M.chat || 0) + 1) % lines.length; followerMenu(n, '"' + lines[M.chat] + '"');
}
const FOODS = { cibo: 1, carnecotta: 1, bacche: .5 };
// pasti, cure con le bende, perk del mestiere, arma dallo zaino personale
function partyTick(dt) {
  const ph = G.t % CYC, meal = ph >= 60 * DK && ph < 60 * DK + 2 ? 'm' : ph >= 300 * DK && ph < 300 * DK + 2 ? 's' : null, day = Math.floor(G.t / CYC);
  for (const n of followers()) {
    const P2 = G.cont[bagP(n)] = G.cont[bagP(n)] || [], b = bio(n);
    if (n.down != null) continue;
    if (n.hp < (n.max || 80) * .6 && !zs.some(z => Math.hypot(z.x - n.x, z.z - n.z) < 12)) n.hp = Math.min((n.max || 80) * .6, n.hp + dt * .8);
    // arma migliore dello zaino personale
    let best = null; for (const s of P2) if (s && IT[s.id].slot === 'mano' && !IT[s.id].gun && (!best || IT[s.id].dmg > IT[best].dmg)) best = s.id;
    if (best !== (n.weapon || null)) { n.weapon = best; attachWeapon(n.c, best); }
    // si cura da solo, ma solo con bende o kit
    if (n.hp < (n.max || 80) * .45) { const k = P2.find(s => s && (s.id === 'bende' || s.id === 'medkit')); if (k) { k.n--; if (!k.n) P2.splice(P2.indexOf(k), 1); n.hp = Math.min(n.max || 80, n.hp + (k.id === 'bende' ? 30 : 75)); floater(n.x, 2.4, n.z, '+cura', '#9fd67a'); } }
    // pasti: due al giorno (il cuoco uno)
    const key = day + meal;
    if (n.freeUntil && G.t >= n.freeUntil) { n.freeUntil = 0; toast(n.name + ': da adesso mi servono cibo e acqua nel mio zaino', '#ffd36a'); saveFollowers(); }
    if (meal && !n.lia && n.mode !== 'com' && !(n.freeUntil > G.t) && n.lastMeal !== key && !(b.job.k === 'cuoco' && meal === 'm')) {
      n.lastMeal = key; let ate = false;
      const f = P2.find(s => s && (s.id === 'cibo' || s.id === 'carnecotta')) || P2.find(s => s && s.id === 'bacche' && s.n >= 2);
      if (f) { const q = f.id === 'bacche' ? 2 : 1; f.n -= q; if (f.n <= 0) P2.splice(P2.indexOf(f), 1); ate = true; }
      if (meal === 's') { const w = P2.find(s => s && s.id === 'acqua'); if (w) { w.n--; if (!w.n) P2.splice(P2.indexOf(w), 1); } else ate = false; }
      if (ate) { n.miss = 0; n.mor = Math.min(100, (n.mor ?? 70) + 8); floater(n.x, 2.4, n.z, 'mangia', '#c9c0aa'); }
      else { n.miss = (n.miss || 0) + 1; n.mor = Math.max(0, (n.mor ?? 70) - 25); toast(`${n.name} ha fame${meal === 's' ? ' e sete' : ''}: mettigli cibo${meal === 's' ? ' e acqua' : ''} nello zaino personale`, '#ffb48a');
        if (n.miss >= 3) { if (n.betrayT != null) betray(n); else { n.follow = false; n.hx = n.x; n.hz = n.z; n.roam = 1; const it = []; for (const k of [bagT(n), bagP(n)]) { for (const s of G.cont[k] || []) if (s) it.push(s); delete G.cont[k]; } dropBag(n.x, n.z, it); toast(`${n.name} se n'è andato: non poteva più aspettare${it.length ? '. Ha lasciato a terra le tue cose' : ''}`, '#ff6a5a'); } saveFollowers(); continue; } }
      saveFollowers();
    }
    // perk
    n.pk = (n.pk || 0) - dt;
    if (b.job.k === 'infermiere' && G.p.hp < 45 && n.pk <= 0 && n.d < 6) { const k = P2.find(s => s && s.id === 'bende'); if (k) { k.n--; if (!k.n) P2.splice(P2.indexOf(k), 1); G.p.hp = Math.min(100, G.p.hp + 30); n.pk = 20; toast(n.name + ' ti fascia le ferite (+30 vita)', '#9fd67a'); } }
    if (b.job.k === 'contadino' && n.pk <= 0) { n.pk = 120 + RND() * 60; const T2 = G.cont[bagT(n)] = G.cont[bagT(n)] || []; if (!addTo(T2, 'bacche', 1 + ((RND() * 2) | 0), capT(n))) floater(n.x, 2.4, n.z, '+bacche', '#d23a3a'); }
  }
}
const partyHas = k => followers().some(n => n.down == null && bio(n).job.k === k);
function downNpc(n) { n.hp = 0; n.down = 60; n.hostile = false; playA(n.c, 'die', .15, true); toast(n.name + ' è a terra! Rialzalo con delle bende prima che sia tardi', '#ff6a5a'); SFX.hurt(); }
function reviveNpc(n) { const k = count('bende') ? 'bende' : count('medkit') ? 'medkit' : null; if (!k) { toast('Ti servono bende o un kit medico', '#ff6a5a'); return; } take(k, 1); n.down = null; n.hp = k === 'bende' ? 30 : 70; playA(n.c, 'idle', .3); toast(n.name + ' è di nuovo in piedi', '#9fd67a'); gainXP(5, n.x, n.z); saveFollowers(); }
/*</talk>*/
/*<intro>*/
/* ================= LA ROCCA: la comunità che ti caccia, e la scena iniziale ================= */
const ROCCA = { cx: 1, cz: -2, x: 32, z: -64, gx: 32, gz: -52, P0: [32, -55.6], P1: [32, -48.4] };
const inRocca = (x, z) => x > ROCCA.x - 12.6 && x < ROCCA.x + 12.6 && z > ROCCA.z - 12.6 && z < ROCCA.z + 12.6;
function genRocca(ch, occ) {
  occ.push({ x: ROCCA.x, z: ROCCA.z, hx: 15, hz: 15 });
  const b = buckets(), X0 = ROCCA.x - 12, X1 = ROCCA.x + 12, Z0 = ROCCA.z - 12, Z1 = ROCCA.z + 12, R2 = rng(4242);
  const logRow = (ax, a0, a1, fixed, skip) => { for (let v = a0; v <= a1; v += .46) { if (skip && v > skip[0] && v < skip[1]) continue; const h = 3.1 + R2() * .5, x = ax === 'x' ? v : fixed, z = ax === 'x' ? fixed : v; b.add('vm', part(Cy(.22, .24, h, 7), R2() < .5 ? '#7a5434' : '#6a4a2e', x, h / 2, z)); b.add('vm', part(Co(.22, .5, 7), '#c8a878', x, h + .25, z)); } };
  logRow('x', X0, X1, Z0); logRow('z', Z0, Z1, X0); logRow('z', Z0, Z1, X1); logRow('x', X0, X1, Z1, [ROCCA.gx - 2.1, ROCCA.gx + 2.1]);
  for (const [x0, x1, z] of [[X0, X1, Z0]]) ch.col.push({ t: 'b', x: (x0 + x1) / 2, z, hw: (x1 - x0) / 2 + .3, hd: .4 });
  ch.col.push({ t: 'b', x: X0, z: ROCCA.z, hw: .4, hd: 12.3 }, { t: 'b', x: X1, z: ROCCA.z, hw: .4, hd: 12.3 });
  ch.col.push({ t: 'b', x: (X0 + ROCCA.gx - 2.1) / 2, z: Z1, hw: (ROCCA.gx - 2.1 - X0) / 2, hd: .4 }, { t: 'b', x: (X1 + ROCCA.gx + 2.1) / 2, z: Z1, hw: (X1 - ROCCA.gx - 2.1) / 2, hd: .4 });
  // traverse orizzontali e passerella interna
  for (const [ax, fx, a0, a1] of [['x', Z0 + .35, X0, X1], ['z', X0 + .35, Z0, Z1], ['z', X1 - .35, Z0, Z1]]) for (const y of [1.2, 2.5]) b.add('planks', tpart(1.2, Bx(ax === 'x' ? a1 - a0 : .12, .14, ax === 'x' ? .12 : a1 - a0), '#ffffff', ax === 'x' ? (a0 + a1) / 2 : fx, y, ax === 'x' ? fx : (a0 + a1) / 2));
  // torri ai lati del cancello
  for (const sx of [-1, 1]) { const tx = ROCCA.gx + sx * 3.6, tz = Z1 - .6; for (const [a, c] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) b.add('planks', tpart(1.2, Bx(.22, 5.2, .22), '#ffffff', tx + a, 2.6, tz + c)); b.add('planks', tpart(1.2, Bx(2.3, .16, 2.3), '#ffffff', tx, 4.4, tz)); for (const [a, c, ry] of [[0, 1.1, 0], [0, -1.1, 0], [1.1, 0, PI / 2], [-1.1, 0, PI / 2]]) b.add('planks', tpart(1.2, Bx(2.3, .5, .08), '#ffffff', tx + a, 4.8, tz + c, 0, ry)); b.add('vm', part(Co(1.9, 1.2, 4), '#5a3a22', tx, 5.9, tz, 0, PI / 4)); ch.col.push({ t: 'c', x: tx, z: tz, r: 1.3 }); }
  b.add('planks', tpart(1.2, Bx(6.2, .3, .3), '#ffffff', ROCCA.gx, 3.6, Z1)); // architrave
  // dentro: tende, baracche, bandiera
  const tent = (x, z, ry, c) => b.add('vm', part(Cy(1.3, 1.3, 2.8, 3), c, x, .66, z, 0, ry, PI / 2, 1, 1, .9));
  tent(ROCCA.x - 6, ROCCA.z - 6, .2, '#4a6a8a'); tent(ROCCA.x + 6.5, ROCCA.z - 5, -.3, '#8a4a3a'); tent(ROCCA.x - 7, ROCCA.z + 3, 1.4, '#6a7a4a');
  for (const [x, z] of [[ROCCA.x + 6, ROCCA.z + 3]]) { b.add('planks', tpart(1.2, Bx(4, 2.6, 3.4), '#ffffff', x, 1.3, z)); b.add('vm', part(Bx(4.4, .15, 3.8), '#5a5a58', x, 2.7, z, 0, 0, .08)); ch.col.push({ t: 'b', x, z, hw: 2, hd: 1.7 }); }
  b.add('vm', part(Cy(.07, .07, 7, 6), '#9a9a96', ROCCA.x, 3.5, ROCCA.z)); b.add('vm', part(Bx(1.6, 1, .05), '#a82a22', ROCCA.x + .82, 6.4, ROCCA.z));
  const g = bucketGroup(b, ch); ch.group.add(g);
  const sg = plane(ch, textMat('rocca', 512, 128, (c, w, h) => { c.fillStyle = '#3a2614'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a070'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#f0d8a0'; c.font = '900 70px Impact,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LA ROCCA', w / 2, h / 2 + 4); }), 3.6, .9, ROCCA.gx, 4.25, Z1 + .2, 0); void sg;
  addFire(ch, ROCCA.x - 1.5, ROCCA.z + 2);
  // ante del cancello (si chiudono alla fine della scena)
  const doors = []; for (const sx of [-1, 1]) { const pv = new T.Group(); pv.position.set(ROCCA.gx + sx * 2.05, 0, Z1); const pb = buckets(); for (let i = 0; i < 4; i++) pb.add('planks', tpart(1.2, Bx(.48, 3, .14), '#ffffff', -sx * (.25 + i * .5), 1.5, 0)); pb.add('planks', tpart(1.2, Bx(2, .16, .18), '#ffffff', -sx * 1, .7, .08)); pb.add('planks', tpart(1.2, Bx(2, .16, .18), '#ffffff', -sx * 1, 2.3, .08)); const dm = bucketGroup(pb, ch); pv.add(dm); ch.group.add(pv); doors.push(pv); }
  ch.rocca = { doors, gate: { t: 'b', x: ROCCA.gx, z: Z1, hw: 2.1, hd: .4 } };
  setGate(ch, (!G.intro || G.intro.done) && !G.roccaOpen);
  // le guardie
  for (const [id, name, x, z, rot] of [['roccaCapo', 'Il Capo', ROCCA.x, ROCCA.z + 4, 0], ['roccaGuardia', 'Guardia Tommaso', ROCCA.gx + 1.6, Z1 - 1.6, PI]]) if (!npcs.some(q => q.id === id)) { const n = spawnNpc({ id, chunk: ch.cx + ',' + ch.cz, type: 'guard', name, x, z, hx: x, hz: z, rot, weapon: id === 'roccaGuardia' ? 'lancia' : null }); if (n) n.rot = rot; }
}
/* --- basi delle fazioni: recinto, cancello a sud, cartello, tende, fuoco, bandiera e qualche abitante --- */
const BASE_STYLE = { guarnigione: { wall: 'metal', c: '#6a7060', tent: ['#5a6a3a', '#6a7048'] }, corvi: { wall: 'logs', c: '#5a3a28', tent: ['#3a2a22', '#7a2a22'] }, cenere: { wall: 'logs', c: '#4a3a40', tent: ['#4a3050', '#2a2228'] },
  porto: { wall: 'planks', c: '#7a6a50', tent: ['#3a6a8a', '#d8d0c0'] }, varena: { wall: 'planks', c: '#8a6a48', tent: ['#c87a3a', '#6a7a4a'] }, kronos: { wall: 'concrete', c: '#d8dce0', tent: ['#e8ecf0', '#b8c4cc'] } };
const FACT_NAMES = { guarnigione: ['Sergente Bassi', 'Caporale Neri', 'Soldato Riva', 'Tenente Orsi'], corvi: ['Corvo Nero', 'Becco', 'Artiglio', 'Spina'], cenere: ['Fratello Cinereo', 'Sorella Polvere', 'Il Devoto', 'Il Penitente'],
  porto: ['Capitana Greta', 'Marta la pescatrice', 'Gino del molo', 'Rosa delle reti'], varena: ['Tetto', 'Gabbiano', 'Lince', 'Volpe'], kronos: ['Dottoressa Ferri', 'Dottor Vianello', 'Assistente Moro', 'Guardia Kronos'] };
const FACT_GOODS = { guarnigione: [['munizioni', 8], ['medkit', 1], ['bende', 3], ['metallo', 4]], porto: [['pesce', 3], ['acqua', 3], ['cibo', 3], ['stoffa', 4]], varena: [['bende', 3], ['chiodi', 8], ['pile', 2], ['stoffa', 3]], kronos: [['medkit', 2], ['pile', 3], ['bende', 4]] };
function genBase(ch, f, occ) {
  const st = BASE_STYLE[f.k], x = ch.ox, z = ch.oz, HW = 11, b = buckets(), R2 = rng(hi(ch.cx, ch.cz, 4243)); occ.push({ x, z, hx: HW + 2, hz: HW + 2 });
  const X0 = x - HW, X1 = x + HW, Z0 = z - HW, Z1 = z + HW, GW = 2.2;
  const wallSeg = (ax, fixed, a0, a1) => { const len = a1 - a0; if (len <= .1) return; const mid = (a0 + a1) / 2, h = st.wall === 'concrete' ? 3.2 : 3;
    if (st.wall === 'logs') for (let v = a0; v <= a1; v += .46) { const hh = h + R2() * .5; b.add('vm', part(Cy(.22, .24, hh, 7), R2() < .5 ? '#6a4a2a' : '#5a3e24', ax === 'x' ? v : fixed, hh / 2, ax === 'x' ? fixed : v)); if (R2() < .5) b.add('vm', part(Co(.24, .5, 7), '#7a5a3a', ax === 'x' ? v : fixed, hh + .25, ax === 'x' ? fixed : v)); }
    else { const col = st.wall === 'metal' ? '#7a7e76' : st.wall === 'concrete' ? '#d0d4d6' : '#8a6a44'; const n = Math.ceil(len / 2); for (let i = 0; i < n; i++) { const s0 = a0 + i * len / n, s1 = s0 + len / n, m2 = (s0 + s1) / 2, hh = h - (st.wall === 'concrete' ? 0 : R2() * .5), tint = st.wall === 'metal' ? ['#7a7e76', '#6a6e62', '#8a6a4a'][(R2() * 3) | 0] : col;
      b.add('vm', part(Bx(ax === 'x' ? len / n - .05 : .18, hh, ax === 'x' ? .18 : len / n - .05), tint, ax === 'x' ? m2 : fixed, hh / 2, ax === 'x' ? fixed : m2)); }
      if (st.wall !== 'concrete') for (let v = a0; v <= a1 + .01; v += len / Math.ceil(len / 2)) b.add('vm', part(Bx(.22, h + .3, .22), '#4a3a2a', ax === 'x' ? v : fixed, (h + .3) / 2, ax === 'x' ? fixed : v)); }
    ch.col.push(ax === 'x' ? { t: 'b', x: mid, z: fixed, hw: len / 2, hd: .4 } : { t: 'b', x: fixed, z: mid, hw: .4, hd: len / 2 }); };
  wallSeg('x', Z0, X0, X1); wallSeg('z', X0, Z0, Z1); wallSeg('z', X1, Z0, Z1); wallSeg('x', Z1, X0, x - GW); wallSeg('x', Z1, x + GW, X1);
  // torrette ai lati del cancello e architrave col nome
  for (const sx of [-1, 1]) { const tx = x + sx * (GW + .9), tz = Z1; for (const [a, c] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) b.add('vm', part(Bx(.2, 4.6, .2), '#4a3a2a', tx + a, 2.3, tz + c)); b.add('vm', part(Bx(1.9, .12, 1.9), '#5a4632', tx, 4.2, tz)); }
  b.add('vm', part(Bx(GW * 2 + 2.4, .3, .3), '#4a3a2a', x, 4.1, Z1));
  // dentro: tende o baracche, casse, fuoco, bandiera
  const tent = (tx, tz, ry, c) => b.add('vm', part(Cy(1.3, 1.3, 2.8, 3), c, tx, .66, tz, 0, ry, PI / 2, 1, 1, .9));
  if (f.k === 'kronos' || f.k === 'guarnigione') { for (const [hx, hz] of [[x - 6, z - 6], [x + 6, z - 6]]) { b.add('vm', part(Bx(5, 2.8, 3.6), st.tent[0], hx, 1.4, hz)); b.add('vm', part(Bx(5.4, .15, 4), '#5a5a58', hx, 2.85, hz)); ch.col.push({ t: 'b', x: hx, z: hz, hw: 2.5, hd: 1.8 }); } }
  else { tent(x - 6, z - 6, .2, st.tent[0]); tent(x + 6.5, z - 5, -.3, st.tent[1]); tent(x - 7, z + 3, 1.4, st.tent[(R2() * 2) | 0]); }
  b.add('vm', part(Cy(.07, .07, 7, 6), '#9a9a96', x + 3, 3.5, z + 2)); b.add('vm', part(Bx(1.6, 1, .05), f.col, x + 3.82, 6.4, z + 2));
  ch.group.add(bucketGroup(b, ch));
  const sm = textMat('base_' + f.k, 512, 128, (c, w, h) => { c.fillStyle = '#2a1e14'; c.fillRect(0, 0, w, h); c.strokeStyle = f.col; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#f3e7cf'; c.font = '900 58px Impact,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.n.toUpperCase(), w / 2, h / 2 + 4); });
  plane(ch, sm, 4.6, 1.15, x, 4.9, Z1 + .2, 0);
  addFire(ch, x - 1.5, z + 1.5);
  if (f.k === 'porto' || f.k === 'varena' || f.k === 'guarnigione') { const id = 'fb_' + f.k; ch.conts.push({ id, k: 'militare', x: x + 7, z: z + 6, ix: x + 7, iz: z + 7, crate: placeCrate(ch.group, x + 7, z + 6, .2, f.k === 'guarnigione' ? 'r' : 'g', id) }); }
  // abitanti
  G.npcGone = G.npcGone || {}; const NN = FACT_NAMES[f.k], hostile = f.npc === 'bandit';
  const spots = [[x, Z1 - 1.8, PI], [x - 4, z, 0], [x + 4.5, z - 1, 1], [x - 2, z - 6, 2]];
  spots.slice(0, hostile ? 4 : 3).forEach(([nx, nz, rot], i) => { const id = 'f_' + f.k + i; if (G.npcGone[id] || npcs.some(q => q.id === id)) return;
    const n = spawnNpc({ id, chunk: ch.cx + ',' + ch.cz, type: hostile ? 'bandit' : 'guard', kind: f.npc === 'civ' && NPC_KIND.civ ? NPC_KIND.civ.filter(k => ASSETS.chars[k])[i % 3] : undefined, name: NN[i], x: nx, z: nz, hx: nx, hz: nz, rot, fac: f.k, weapon: hostile ? (i % 2 ? 'chiodata' : 'mazza') : f.k === 'guarnigione' ? 'lancia' : null, inv: hostile ? [] : (FACT_GOODS[f.k] || []).map(([id2, k]) => ({ id: id2, n: k })) });
    if (n) n.rot = rot; });
  ch.fbase = f;
}
function factionTalk(n) {
  if (n.id === 'f_porto0' && gretaTalk(n)) return; if (allyTalk(n)) return;
  const f = ATLAS.FACT.find(q => q.k === n.fac); G.facMet = G.facMet || {}; const first = !G.facMet[f.k]; G.facMet[f.k] = 1;
  const L2 = { guarnigione: ['Qui comanda l\'esercito. Se vuoi munizioni, le paghi. Niente risse dentro il recinto.', 'Teniamo la strada per la Base Echo. Là dentro c\'è roba che non dovresti toccare.'],
    porto: ['Benvenuto alla Lega del Porto! Pesce fresco, acqua pulita, stoffa: si commercia, non si spara.', 'Le barche escono all\'alba. Il faro sull\'isola però è pieno di quelle cose.'],
    varena: ['Giù in strada si muore. Noi viviamo sui tetti di Varena: da lassù li vedi arrivare.', 'L\'ospedale San Lazzaro? Ci sono medicine, ma è un nido.'],
    kronos: ['(Ti scruta da dietro una mascherina) Non dovresti essere qui. Ma visto che ci sei… abbiamo bisogno di campioni.', 'Il virus non è nato per caso. Più di così non posso dirti. Non ancora.'] }[f.k] || ['…'];
  const txt = (first ? f.n + ': ' + f.sub + '.\n' : '') + L2[(G.t / 97 | 0) % L2.length];
  const ops = []; if (n.inv && n.inv.length) ops.push({ t: '🔁 Scambiamo?', f: () => tradeMenu(n) }); ops.push({ t: 'Ciao', f: dlgClose });
  return dlgShow(n, txt, ops);
}
function genDungeonSign(ch, d, x, z) { const sm = textMat('dg_' + d.i, 512, 160, (c, w, h) => { c.fillStyle = '#1e1612'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a82a22'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#f3e7cf'; c.font = '900 50px Impact,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.n.toUpperCase(), w / 2, 62); c.fillStyle = '#ffcf4a'; c.font = '900 40px system-ui,sans-serif'; c.fillText('★'.repeat(d.st) + '☆'.repeat(5 - d.st), w / 2, 118); });
  const b = buckets(); b.add('vm', part(Bx(.16, 2.4, .16), '#4a3a2a', x - 1.1, 1.2, z)); b.add('vm', part(Bx(.16, 2.4, .16), '#4a3a2a', x + 1.1, 1.2, z)); ch.group.add(bucketGroup(b, ch)); plane(ch, sm, 2.6, .82, x, 2.1, z + .1, 0); const back = plane(ch, sm, 2.6, .82, x, 2.1, z - .1, PI); void back; }
function setGate(ch, closed) { const R2 = ch.rocca; if (!R2) return; R2.doors.forEach((d, i) => d.rotation.y = closed ? 0 : (i ? -1 : 1) * 1.6); const k = ch.col.indexOf(R2.gate); if (closed && k < 0) ch.col.push(R2.gate); if (!closed && k >= 0) ch.col.splice(k, 1); }

/* --- la scena: ti cacciano con un calcio --- */
const CINE = [];
function introLines(normal) {
  return [
    [0.4, 'Il Capo', 'Tre mesi senza pagare le tasse. Qui alla Rocca si mangia solo se si paga.'],
    [4.2, 'Tu', 'Vi prego… datemi ancora una settimana!'],
    [6.8, 'Il Capo', 'Le regole sono regole. Fuori dalle mura!'],
    [9.4, 'Guardia Tommaso', normal ? 'Tieni, di nascosto: il mio vecchio smartwatch, ancora carico, e un coltello. Non l\'hai avuto da me.' : 'Per te niente. Muoviti.'],
    [13.4, '', ''],
    [15.0, 'Il Capo', 'E non tornare!']
  ];
}
function startIntro() {
  G.intro = { t: 0, done: false, normal: G.mode !== 'estrema', given: false };
  G.p.x = ROCCA.P0[0]; G.p.z = ROCCA.P0[1]; G.p.rot = PI;
  document.body.classList.add('cine'); $('cine').hidden = false; S.paused = true; S.intro = true;
  for (const ch of chunks.values()) setGate(ch, false);
}
function introNpc(id) { return npcs.find(q => q.id === id); }
function giveGifts() { if (G.intro.given) return; G.intro.given = true; if (!G.intro.normal) return; addItem('smartwatch', 1); const w = G.inv.find(s => s && s.id === 'smartwatch'); if (w) w.b = 100; addItem('coltello', 1); floater(G.p.x, 2.4, G.p.z, '+ Smartwatch  + Coltello', '#ffd36a'); SFX.pickup(); }
function endIntro() {
  const I = G.intro; if (!I || I.done) return; I.done = true; giveGifts();
  G.p.x = ROCCA.P1[0]; G.p.z = ROCCA.P1[1]; G.p.rot = 0; hero.g.position.y = 0; hero.g.rotation.x = 0; playA(hero, 'idle', .3);
  for (const ch of chunks.values()) setGate(ch, !G.roccaOpen);
  const cp = introNpc('roccaCapo'), gd = introNpc('roccaGuardia'); if (cp) { cp.x = ROCCA.x; cp.z = ROCCA.z + 4; cp.rot = 0; } if (gd) { gd.x = ROCCA.gx + 1.6; gd.z = ROCCA.gz - 1.6; gd.rot = PI; }
  document.body.classList.remove('cine'); $('cine').hidden = true; S.paused = false; S.intro = false; hotSig = '';
  toast(I.normal ? 'Sei solo. Equipaggia lo smartwatch al polso: ti mostra la mappa finché ha batteria.' : 'Modalità estrema: niente aiuti, se muori perdi il mondo.', '#ffd36a');
  save();
}
const easeIO = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function introTick(dt) {
  const I = G.intro; if (!I || I.done) return; I.t += dt; const t = I.t, p = G.p, cp = introNpc('roccaCapo'), gd = introNpc('roccaGuardia'); if (cp) cp.d = 5; if (gd) gd.d = 5;
  // battute
  const L2 = introLines(I.normal); let cur = null; for (const l of L2) if (t >= l[0]) cur = l;
  if (cur && I.line !== cur[0]) { I.line = cur[0]; $('cSp').textContent = cur[1]; $('cTx').textContent = cur[2]; babble(cur[1] === 'Il Capo' ? cp : cur[1].startsWith('Guardia') ? gd : cur[1], cur[2]); $('cSub').hidden = !cur[2]; if (cur[1] === 'Il Capo' && cp) playA(cp.c, cur[0] > 6 ? 'no' : 'talk', .2, true, true); if (cur[1] === 'Tu') playA(hero, 'talk', .2, true, true); if (cur[1].startsWith('Guardia') && gd) playA(gd.c, 'talk', .2, true, true); }
  // il Capo e la guardia
  if (cp) { cp.x = ROCCA.gx; cp.z = ROCCA.gz - 6.4; cp.rot = 0; }
  if (gd) {
    if (t < 8.6) { gd.x = ROCCA.gx - 1.7; gd.z = ROCCA.gz - 4.4; gd.rot = PI / 2; }
    else if (t < 9.4) { const k = (t - 8.6) / .8; gd.x = ROCCA.gx - 1.7 + k * .7; gd.z = ROCCA.gz - 4.4 + k * .3; gd.rot = PI * .7; playA(gd.c, 'walk', .2); }
    else if (t < 12.2) { gd.x = ROCCA.gx - 1; gd.z = ROCCA.gz - 4.1; gd.rot = PI * .75; }
    else if (t < 13.1) { const k = easeIO(Math.min(1, (t - 12.2) / .9)); gd.x = ROCCA.gx - 1 + k * 1; gd.z = ROCCA.gz - 4.1 - k * .95; gd.rot = 0; playA(gd.c, 'walk', .2); }
    else { gd.x = ROCCA.gx; gd.z = ROCCA.gz - 5.05; gd.rot = 0; if (!I.kicked) playA(gd.c, 'idle', .2); }
  }
  if (t > 11 && !I.given) giveGifts();
  // il giocatore: prima guarda il Capo, poi si gira verso il cancello, poi vola fuori
  const [x0, z0] = ROCCA.P0, [x1, z1] = ROCCA.P1;
  let y = 0, pitch = 0;
  if (t < 12.4) { p.x = x0; p.z = z0; p.rot = PI; if (t > 9.4 && t < 11.2) p.rot = PI - .7; }
  else if (t < 13.3) { p.x = x0; p.z = z0; p.rot = lerp(PI, 0, Math.min(1, (t - 12.4) / .5)); if (hero.cur !== 'idle') playA(hero, 'idle', .2); }
  else if (t < 14.25) { // calcio nel sedere!
    if (!I.kicked) { I.kicked = true; SFX.hit(true); floater(x0, 1.6, z0 - .3, 'BAM!', '#ffd36a'); if (gd) playA(gd.c, 'idle', .1); playA(hero, 'hit', .05, true, true); }
    const k = (t - 13.3) / .95; p.x = lerp(x0, x1, k); p.z = lerp(z0, z1, k); p.rot = 0; y = Math.sin(k * PI) * 1.3; pitch = k * 1.1;
  } else if (t < 16) { if (!I.landed) { I.landed = true; playA(hero, 'die', .08, true, true); SFX.hurt(); floater(x1, 1.5, z1, 'Ahia!', '#ff9a6a'); } p.x = x1; p.z = z1; p.rot = 0; }
  else { if (!I.up) { I.up = true; playA(hero, 'idle', .5); } p.x = x1; p.z = z1; p.rot = 0; }
  hero.g.position.set(p.x, y, p.z); hero.g.rotation.set(pitch, p.rot, 0);
  // la gamba della guardia: il calcio
  if (gd && gd.c.m) { const k = t > 12.95 && t < 13.75 ? Math.sin((t - 12.95) / .8 * PI) : 0; gd.c.m.traverse(o => { if (o.isBone && o.name === 'UpperLeg.R') o.rotation.x += -k * 1.5; if (o.isBone && o.name === 'LowerLeg.R') o.rotation.x += k * .4; }); }
  // il cancello si chiude
  if (t > 14.6) { const k = Math.min(1, (t - 14.6) / 1.1); for (const ch of chunks.values()) if (ch.rocca) ch.rocca.doors.forEach((d, i) => d.rotation.y = (i ? -1 : 1) * 1.6 * (1 - easeIO(k))); if (!I.slam && k >= 1) { I.slam = true; SFX.build(); } }
  // telecamera
  const c1 = [ROCCA.gx + 9.2 - t * .12, 4.4, ROCCA.gz - 4.6 + t * .04], l1 = [ROCCA.gx - .5, 1.1, ROCCA.gz - 5], c2 = [ROCCA.gx + 4.6, 6.2, ROCCA.gz + 9.5], l2 = [ROCCA.gx, .8, ROCCA.gz + 1.2];
  const k = t < 12.6 ? 0 : .82 + .18 * easeIO(clamp((t - 12.6) / 3, 0, 1)); cam.position.set(lerp(c1[0], c2[0], k), lerp(c1[1], c2[1], k), lerp(c1[2], c2[2], k)); cam.lookAt(lerp(l1[0], l2[0], k), lerp(l1[1], l2[1], k), lerp(l1[2], l2[2], k));
  if (t > 17.2) endIntro();
}
$('cSkip').onclick = () => endIntro();
/*</intro>*/
/*<story>*/
/* ================= MODALITÀ, SALVATAGGI SEPARATI ================= */
const MODES = { storia: 'Storia', libera: 'Mondo libero', estrema: 'Una sola vita' };
const saveKey = m => SAVE + '_' + (m || 'libera');
function loadMode(m) { try { const s = JSON.parse(localStorage.getItem(saveKey(m))); if (s && s.v === 2 && s.cyc !== CYC) { const k = CYC / (s.cyc || 480); s.t = (s.t || 0) * k; for (const o of [s.taken || {}, s.contT || {}]) for (const q in o) if (typeof o[q] === 'number') o[q] *= k; s.cyc = CYC; } return s && s.v === 2 ? s : null; } catch (_) { return null; } }
// vecchio salvataggio unico → diventa "Mondo libero" (o "Una sola vita")
(() => { try { const old = localStorage.getItem(SAVE); if (old) { const s = JSON.parse(old); const m = s.mode === 'estrema' ? 'estrema' : 'libera'; s.mode = m; if (!localStorage.getItem(saveKey(m))) localStorage.setItem(saveKey(m), JSON.stringify(s)); localStorage.removeItem(SAVE); } } catch (_) {} })();
function refreshStart() {
  for (const m of Object.keys(MODES)) { const sv = loadMode(m), b = $('c_' + m), n = $('n_' + m); if (b) { b.hidden = !sv; if (sv) b.textContent = 'Continua · giorno ' + (Math.floor(sv.t / CYC) + 1); } if (n) { n.textContent = sv ? 'Ricomincia' : 'Nuova partita'; n.dataset.arm = ''; } }
}
function newMode(m) {
  const n = $('n_' + m);
  if (loadMode(m) && n.dataset.arm !== '1') { n.dataset.arm = '1'; n.textContent = 'Tocca di nuovo: perdi la partita salvata'; setTimeout(() => { if (n.dataset.arm === '1') refreshStart(); }, 3500); return; }
  begin(newG(m));
}

/* ================= LIBRI DI SOPRAVVIVENZA ================= */
const BOOKS = {
  patente: { n: 'La patente', d: 'Sai mettere in moto un\'auto con i cavi, se ha ruote, batteria e benzina.', hint: 'Officine, distributori, cruscotti delle auto' },
  scasso: { n: 'Scassinare per principianti', d: 'Apri casseforti e armadietti chiusi a chiave: dentro c\'è il doppio.', hint: 'Polizia, banditi' },
  soccorso: { n: 'Primo soccorso', d: 'Bende e kit medici curano il doppio.', hint: 'Farmacie, chiesette' },
  trappole: { n: 'Trappole fai da te', d: 'Sblocca la trappola a punte e l\'allarme di lattine (scheda Base).', hint: 'Ferramenta, campeggi' },
  caccia: { n: 'Il manuale del cacciatore', d: 'Gli animali ti notano molto meno e li vedi sulla mappa.', hint: 'Campeggi, librerie' },
  cucina: { n: 'La cucina della nonna', d: 'Sblocca lo stufato: si cucina vicino al fuoco.', hint: 'Fattorie, credenze, librerie' },
  orto: { n: 'Orto sul balcone', d: 'Sblocca l\'orto: ogni giorno ti dà bacche.', hint: 'Fattorie, frutteti' },
  pesca: { n: 'Pesca per tutti', d: 'Sblocca la canna da pesca: peschi nei laghi.', hint: 'Barche sul lago, librerie' },
  fabbro: { n: 'Il fabbro', d: 'Al banco forgi katana, elmetti e giubbotti di metallo.', hint: 'Bunker, depositi militari' },
  furtivo: { n: 'L\'arte di non farsi notare', d: 'Accucciato vai più veloce e gli attacchi alle spalle fanno più male.', hint: 'Raro: ovunque' }
};
const BOOKLOOT = { cv: [['cucina', .03], ['orto', .02], ['pesca', .02]], cg: [['patente', .03], ['trappole', .03], ['caccia', .03], ['furtivo', .02]], cr: [['soccorso', .06], ['scasso', .04], ['fabbro', .015]], garage: [['patente', .06]], benzina: [['patente', .05]], auto: [['patente', .015]], polizia: [['scasso', .14]], bandit: [['scasso', .06]], farmacia: [['soccorso', .12]], chiesa: [['soccorso', .1]], ferramenta: [['trappole', .12]], campeggio: [['trappole', .08], ['caccia', .08]], fattoria: [['orto', .12], ['cucina', .1]], frutteto: [['orto', .08]], credenza: [['cucina', .02]], libreria: [['cucina', .03], ['furtivo', .02], ['caccia', .02], ['orto', .02], ['pesca', .02], ['scasso', .01]], barca: [['pesca', .3]], motel: [['furtivo', .04]], militare: [['furtivo', .05], ['fabbro', .03]], bunker: [['fabbro', .1]], comodino: [['furtivo', .01]] };
const hasBook = k => !!(G && G.books && G.books[k]);
function learnBook(k) {
  G.books = G.books || {}; if (G.books[k]) { toast('Questo libro l\'hai già letto: lo usi per accendere il fuoco', '#c9c0aa'); return; }
  G.books[k] = G.t; SFX.levelup(); gainXP(15, G.p.x, G.p.z); hotSig = '';
  sysDlg('📕 ' + BOOKS[k].n, 'Libro di sopravvivenza · ' + Object.keys(G.books).length + '/10', 'Hai imparato qualcosa di nuovo:\n' + BOOKS[k].d, [['Ottimo', dlgClose]]);
  save();
}
function bookDrops(k, out) { if (!G) return; for (const [b, p] of BOOKLOOT[k] || []) if (!hasBook(b) && !out.some(s => s.id === 'libro_' + b) && RND() < p) out.push({ id: 'libro_' + b, n: 1 }); }
// casseforti e armadietti chiusi a chiave
const LOCKK = { cr: .15, armadio: .1, comodino: .08, credenza: .06, polizia: .35, militare: .25, garage: .08, motel: .1 };
const isLocked = c => LOCKK[c.k] && !c.car && ((strHash(String(c.id)) % 1000) / 1000) < LOCKK[c.k];

/* ================= STORIA: "FUORI DALLE MURA" =================
   Il copione è qui sotto: capitoli, obiettivi, battute e premi. Si può cambiare liberamente. */
const DEPOT = { cx: 4, cz: -22, x: 4 * 32 + 3, z: -22 * 32 + 2 };
const SF = () => (G.sf = G.sf || {});
const cntB = k => builds.filter(b => b.k === k).length;
const STORY = [
  { id: 'fuori', title: 'Capitolo 1 · Fuori dalle mura', intro: 'Ti hanno buttato fuori senza niente. Prima di tutto: restare vivi fino a domani.',
    obj: [
      { t: 'Bevi qualcosa', chk: () => SF().drink },
      { t: 'Accendi un falò (scheda Base)', chk: () => cntB('falo') > 0 },
      { t: 'Costruisci un banco da lavoro', chk: () => cntB('banco') > 0 },
      { t: 'Costruisci un letto', chk: () => cntB('letto') > 0 },
      { t: 'Sopravvivi alla prima notte', chk: () => Math.floor(G.t / CYC) >= 1 }],
    reward: { xp: 40, items: [['cibo', 2]] },
    outro: 'Tra le cose di Lia trovi un biglietto con la scrittura di Tommaso: "Di notte torna al cancello della Rocca. Devo parlarti. — T."' },
  { id: 'registro', title: 'Capitolo 2 · Il registro del Capo', intro: 'Tommaso vuole parlarti, ma solo col buio.',
    obj: [
      { t: 'Di notte, parla con Tommaso al cancello della Rocca', chk: () => SF().t2, tgt: () => [ROCCA.gx + 1, ROCCA.gz + 1] },
      { t: 'Trova le 3 pagine del registro', chk: () => (G.story.pages || []).length === 3 && G.story.pages.every(p => p.got), tgt: () => { const p = (G.story.pages || []).find(q => !q.got); return p ? [p.x, p.z] : null; }, cnt: () => (G.story.pages || []).filter(p => p.got).length + '/3' },
      { t: 'Riporta le pagine a Tommaso', chk: () => SF().t2b, tgt: () => [ROCCA.gx + 1, ROCCA.gz + 1] }],
    reward: { xp: 70, items: [['libro_soccorso', 1], ['bende', 2]] },
    outro: 'Tommaso stringe le pagine: "Lo sapevo. Le tasse non servivano a nessuno, solo a lui. Ma da solo non posso fare niente. Mettiti in piedi, fatti una tua gente. Poi torniamo a parlarne."' },
  { id: 'gente', title: 'Capitolo 3 · La tua gente', intro: 'Per sfidare la Rocca ti serve una comunità tua.',
    obj: [
      { t: 'Recluta 2 compagni', chk: () => followers().length >= 2 || SF().recr2, cnt: () => Math.min(2, followers().length) + '/2' },
      { t: 'Costruisci 6 muri o porte', chk: () => cntB('muro') + cntB('porta') + cntB('murop') + cntB('finestra') + cntB('portaf') >= 6, cnt: () => Math.min(6, cntB('muro') + cntB('porta') + cntB('murop') + cntB('finestra') + cntB('portaf')) + '/6' },
      { t: 'Costruisci una cassa', chk: () => cntB('cassa') > 0 },
      { t: 'Costruisci 2 letti', chk: () => cntB('letto') >= 2, cnt: () => Math.min(2, cntB('letto')) + '/2' }],
    reward: { xp: 90, items: [['metallo', 4], ['chiodi', 10]] },
    outro: 'Un altro biglietto sotto un sasso, vicino al tuo falò: "Ho scoperto dove il Capo nasconde le scorte. Vieni al cancello. — T."' },
  { id: 'ruote', title: 'Capitolo 4 · Ruote', intro: 'Le scorte sono lontane. A piedi non ci arrivi.',
    obj: [
      { t: 'Parla con Tommaso al cancello', chk: () => SF().t4, tgt: () => [ROCCA.gx + 1, ROCCA.gz + 1] },
      { t: 'Trova il pickup sulla strada', chk: () => SF().carSeen, tgt: () => { const c = G.cars && G.cars.storia; return c ? [c.x, c.z] : null; } },
      { t: 'Riparalo: 4 ruote, batteria e benzina', chk: () => { const c = G.cars && G.cars.storia; return c && c.w >= 4 && c.bat && c.fuel > 0; }, cnt: () => { const c = G.cars && G.cars.storia; return c ? `${c.w}/4 · ${c.bat ? '🔋' : '—'} · ${Math.round(c.fuel)} L` : ''; } },
      { t: 'Mettilo in moto', chk: () => SF().drove }],
    reward: { xp: 90, items: [['tanica', 1]] },
    outro: 'Il motore tossisce e poi ruggisce. Sullo smartwatch compare il punto che ti ha segnato Tommaso: il deposito militare.' },
  { id: 'deposito', title: 'Capitolo 5 · Il deposito', intro: 'Il deposito è lontano verso nord. Tommaso dice che qualcosa lo sorveglia.',
    obj: [
      { t: 'Raggiungi il deposito militare', chk: () => SF().depot, tgt: () => [DEPOT.x, DEPOT.z] },
      { t: 'Sconfiggi il Colosso', chk: () => SF().boss, tgt: () => [DEPOT.x, DEPOT.z] },
      { t: 'Prendi le prove nel deposito', chk: () => SF().proof, tgt: () => [DEPOT.x, DEPOT.z + 4] }],
    reward: { xp: 150, items: [['medkit', 2]] },
    outro: 'Tra le casse trovi il registro completo: ogni scatoletta, ogni litro d\'acqua che il Capo ha tolto alla gente. E anche i nomi di chi ha cacciato. Il tuo è l\'ultimo.' },
  { id: 'ritorno', title: 'Capitolo 6 · Ritorno alla Rocca', intro: 'È ora di tornare a casa. Come, lo decidi tu.',
    obj: [{ t: 'Parla con il Capo al cancello della Rocca', chk: () => !!G.story.end, tgt: () => [ROCCA.gx, ROCCA.gz + 1] }],
    reward: { xp: 250, items: [] },
    outro: '' }
];
function storyOn() { return G && G.mode === 'storia' && G.story && !G.story.fin; }
function storyCh() { return storyOn() ? STORY[G.story.ch] : null; }
function storyStart() { G.story = G.story || { ch: 0, done: {} }; }
function storyTick() {
  if (!G || G.mode !== 'storia') return; storyStart(); const st = G.story; if (st.fin) return;
  const C = STORY[st.ch]; if (!C) return;
  if (!st.seen) { if (SMOOTH && HF_CHAP[C.id] && G.intro && G.intro.done && (DLG || S.cineL || S.paused)) return; st.seen = C.id; if (G.intro && G.intro.done) { if (SMOOTH && HF_CHAP[C.id]) { DLG_BAN = HFD + 'chap/c' + HF_CHAP[C.id] + '.jpg'; sysDlg('📖 ' + (C.title.split(' · ')[1] || C.title), (C.title.split(' · ')[0] || 'Nuovo capitolo'), C.intro, [['Andiamo', dlgClose]]); } else toast('📖 ' + C.title + ': ' + C.intro, '#ffd36a'); } }
  if (C.obj.every(o => o.chk())) {
    for (const [id, n] of C.reward.items) addItem(id, n); gainXP(C.reward.xp, G.p.x, G.p.z); SFX.levelup();
    const nx = STORY[st.ch + 1];
    const rc = recap(false); sysDlg('✔ ' + C.title, C.act1 ? 'Fine dell\'atto 1' : nx && nx.act !== C.act ? 'Fine dell\'atto ' + C.act : 'Capitolo completato', (C.outro ? C.outro + '\n\n' : '') + (rc ? rc + '\n\n' : '') + (nx ? 'Prossimo: ' + nx.title : ''), [['Continua', dlgClose]]);
    st.ch++; st.seen = null; if (!STORY[st.ch]) st.fin = true; save();
  }
}
function storyObj() { const C = storyCh(); if (!C) return null; return C.obj.find(o => !o.chk()); }
function storySig(sig) { const o = favorObj() || storyObj() || tutObj(); if (!o) return; const f = o.tgt || STORY_TGT[o.t]; if (!f) return; const t = o.tgt ? f() : (S.sgC && S.sgC.o === o && G.t - S.sgC.t < 1 ? S.sgC.v : (S.sgC = { o, t: G.t, v: f() }).v); if (t) sig.unshift({ x: t[0], z: t[1], k: 'quest', known: true, s: 'quest' }); }
/* primi minuti guidati (modalità libera ed estrema) */
const nearRes = (k, max = 70) => { const p = G.p; let b = null, bd = max; for (const ch of chunks.values()) for (const R of ch.res) { if (R.k !== k || !R.alive) continue; const d = Math.hypot(R.x - p.x, R.z - p.z); if (d < bd) { bd = d; b = [R.x, R.z]; } } return b; };
const nearCont = (max = 90) => { const p = G.p; let b = null, bd = max; for (const ch of chunks.values()) for (const c of ch.conts) { if (G.cont[c.id] || c.car || c.looted) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd) { bd = d; b = [c.ix, c.iz]; } } return b; };
// segnalini per gli obiettivi della storia (missioni di Lia comprese)
const nearWater = () => { const p = G.p; let b = null, bd = 120; for (const ch of chunks.values()) { if (ch.water) { const d = Math.hypot(ch.water.x - p.x, ch.water.z - p.z); if (d < bd) { bd = d; b = [ch.water.x, ch.water.z]; } } for (const it of ch.ints) if (it.k === 'drink') { const d = Math.hypot(it.x - p.x, it.z - p.z); if (d < bd) { bd = d; b = [it.x, it.z]; } } } return b; };
const needRes = (c) => { for (const k in c) if (count(k) < c[k]) return k === 'legno' ? nearRes('tree') : k === 'pietra' ? nearRes('rock') : nearCont(); return null; };
const nearFriend = () => { const p = G.p; let b = null, bd = 90; for (const n of npcs) { if (n.follow || n.hostile || n.type === 'bandit' || n.lia || n.down || (n.id && /^rocca/.test(n.id))) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < bd) { bd = d; b = [n.x, n.z]; } } return b; };
const myFire = () => { const f = builds.find(b => b.k === 'falo'); return f ? [f.x, f.z] : null; };
const STORY_TGT = {
  'Bevi qualcosa': () => count('acqua') ? null : nearWater() || nearCont(),
  'Accendi un falò (scheda Base)': () => needRes(PIECES.falo.c),
  'Costruisci un banco da lavoro': () => needRes(PIECES.banco.c),
  'Costruisci un letto': () => needRes(PIECES.letto.c),
  'Sopravvivi alla prima notte': () => myFire(),
  'Recluta 2 compagni': () => nearFriend(),
  'Costruisci 6 muri o porte': () => needRes({ legno: 4, chiodi: 2 }),
  'Costruisci una cassa': () => needRes(PIECES.cassa.c),
  'Costruisci 2 letti': () => needRes(PIECES.letto.c),
  'Riparalo: 4 ruote, batteria e benzina': () => { const c = G.cars && G.cars.storia; return c ? [c.x, c.z] : null; },
  'Mettilo in moto': () => { const c = G.cars && G.cars.storia; return c ? [c.x, c.z] : null; }
};
const TUT = [
  { t: 'Apri lo zaino e mangia o bevi qualcosa', chk: () => G.tut.eat },
  { t: 'Entra in una casa e apri una cassa verde o rossa', chk: () => G.tut.f, tgt: () => nearCont() },
  { t: 'Raccogli 3 legno e 3 pietra', chk: () => (count('legno') >= 3 && count('pietra') >= 3) || G.tut.ax, cnt: () => Math.min(3, count('legno')) + Math.min(3, count('pietra')) + '/6', tgt: () => count('legno') < 3 ? nearRes('tree') : nearRes('rock') },
  { t: "Crea un'ascia: Zaino → Crea", chk: () => G.tut.ax || count('ascia') || (G.eq.mano && G.eq.mano.id === 'ascia') },
  { t: 'Accendi un falò per la notte: Zaino → Base', chk: () => builds.some(b => b.k === 'falo'), cnt: () => Math.min(5, count('legno')) + '/5 legno', tgt: () => count('legno') < 5 ? nearRes('tree') : null }
];
function tutAsk() { if (!G.tut || !G.tut.ask || G.tut.done || G.mode === 'storia' || DLG || S.cineL || (G.intro && !G.intro.done) || S.dead) return; G.tut.ask = 0;
  sysDlg('📖 Primi passi', 'Guida facoltativa', "Vuoi una guida veloce per i primi minuti? Ti indica cosa fare con 5 piccoli obiettivi. Se conosci già il gioco puoi saltarla.", [['✔ Sì, guidami', () => { dlgClose(); questLine(); }], ['Lo so già fare', () => { G.tut.done = 1; dlgClose(); save(); }]]); }
function tutObj() { if (!G.tut || G.tut.done || G.tut.ask || G.mode === 'storia') return null; while (G.tut.s < TUT.length && TUT[G.tut.s].chk()) { G.tut.s++; if (G.tut.s < TUT.length) { SFX.pickup && SFX.pickup(); toast('✔ Fatto! Prossimo obiettivo: ' + TUT[G.tut.s].t, '#9fe36a'); } } if (G.tut.s >= TUT.length) { G.tut.done = 1; SFX.levelup(); gainXP(30); sysDlg('✔ Sei pronto', 'Primi passi completati', 'Ora sai cavartela da solo. Esplora, trova un riparo sicuro e non farti sorprendere dalla notte.', [['Andiamo', () => dlgClose()]]); save(); return null; } const o = TUT[G.tut.s]; return { t: (G.tut.s + 1) + '/' + TUT.length + ' · ' + o.t, cnt: o.cnt, tgt: o.tgt && (() => (S.tgC && S.tgC.s === G.tut.s && G.t - S.tgC.t < 1 ? S.tgC.v : (S.tgC = { s: G.tut.s, t: G.t, v: o.tgt() }).v)) }; }
function questLine() { const e = $('quest'); if (!e) return; if (!e.qb) { e.qb = 1; e.style.pointerEvents = 'auto'; e.style.cursor = 'pointer'; e.addEventListener('pointerdown', ev => { ev.stopPropagation(); if (!G || S.paused || DLG) return; SFX.click && SFX.click(); missionPanel(false); }); } stuckTick(); tutAsk(); const o = favorObj() || storyObj() || tutObj(); const txt = o ? '📖 ' + o.t + (o.cnt && o.cnt() ? ' (' + o.cnt() + ')' : '') + ' ›' : ''; if (e.textContent !== txt) e.textContent = txt; e.hidden = !txt; }
// pagine del registro: in tre luoghi diversi
function pickPages() {
  const want = ['elicottero', 'campeggio', 'antenna', 'chiesa', 'torre', 'pozzo'], got = [], used = {};
  const pcx = Math.round(ROCCA.x / CS), pcz = Math.round(ROCCA.z / CS);
  for (const k of want) { if (got.length >= 3) break; let best = null, bd = 1e9; for (let r = 3; r <= 22; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const P = poiAt(pcx + i, pcz + j); if (!P || P.k !== k || used[P.id]) continue; const d = Math.hypot(P.x - ROCCA.x, P.z - ROCCA.z); if (d < bd) { bd = d; best = P; } } if (best) break; } if (best) { used[best.id] = 1; got.push({ id: best.id, k, x: best.x, z: best.z, got: 0 }); } }
  G.story.pages = got; for (const p of got) { G.poi = G.poi || {}; if (G.poi[p.id] !== 'f') G.poi[p.id] = 'k'; }
}
const PAGES = ['"Razioni della settimana: 40 scatolette in magazzino. Distribuite: 12. Le altre: riserva personale."', '"Famiglia Rinaldi: non ha pagato. Cacciati. Scorte confiscate: 6 bottiglie, 9 scatolette, un fucile."', '"Accordo con i Corvi: ogni luna nuova, quattro bocche inutili in cambio di benzina e protezione. Nessuno deve saperlo."'];
function pageTick() {
  if (!storyOn() || !G.story.pages) return; const p = G.p;
  G.story.pages.forEach((pg, i) => { if (!pg.got && Math.hypot(pg.x - p.x, pg.z - p.z) < 7) { pg.got = 1; SFX.pickup(); gainXP(15, p.x, p.z); sysDlg('📜 Pagina del registro ' + G.story.pages.filter(q => q.got).length + '/3', 'Scritta a mano dal Capo', PAGES[i] || PAGES[0], [['Tienila', dlgClose]]); save(); } });
}
// Tommaso e il Capo parlano in base al capitolo
function guardTalk(n) {
  if (n.fac) return factionTalk(n);
  const C = storyCh(), sf = SF();
  if (n.id === 'roccaGuardia') {
    if (G.story && G.story.end) return dlgShow(n, G.story.end === 'rivolta' ? 'Capo, cosa ci serve oggi? Ho messo da parte qualcosa per te.' : 'Bentornato, cittadino. Ora le tasse le paghi anche tu, eh!', [{ t: '🔁 Scambiamo?', f: () => { n.inv = n.inv && n.inv.length ? n.inv : [{ id: 'munizioni', n: 6 }, { id: 'medkit', n: 1 }, { id: 'tanica', n: 1 }, { id: 'cibo', n: 3 }]; tradeMenu(n); } }, { t: 'Ciao', f: dlgClose }]);
    if (C && C.id === 'registro' && !sf.t2) {
      if (nightW < .4) return dlgShow(n, '(Sussurra) Non ora, ci guardano. Torna quando è buio.', [{ t: 'Ok', f: dlgClose }]);
      return dlgShow(n, 'Sei venuto, bene. Ascolta: il Capo tiene un registro di chi "vale" e chi no. Quelli che non valgono spariscono, e il giorno dopo i Corvi hanno benzina nuova. Ha strappato le pagine quando ha capito che lo sospettavo e le ha nascoste là fuori. Trovale.', [{ t: 'Le troverò', f: () => { sf.t2 = 1; pickPages(); dlgClose(); toast('📜 Ti ha segnato i 3 posti sulla mappa', '#ffd36a'); save(); } }]);
    }
    if (C && C.id === 'registro' && sf.t2 && !sf.t2b) { const n2 = (G.story.pages || []).filter(p => p.got).length; return dlgShow(n, n2 >= 3 ? 'Le hai trovate tutte! Fammi vedere…' : `Ne hai trovate ${n2} su 3. Continua a cercare, i posti sono segnati sulla tua mappa.`, n2 >= 3 ? [{ t: 'Dagli le pagine', f: () => { sf.t2b = 1; dlgClose(); } }] : [{ t: 'Ok', f: dlgClose }]); }
    if (C && C.id === 'ritorno') return dlgShow(n, 'È il momento. Parla con il Capo, io sono con te. Qualunque cosa decidi.', [{ t: 'Ok', f: dlgClose }]);
    return dlgShow(n, G.mode === 'estrema' ? 'Mi dispiace, amico. Non posso aiutarti. Il Capo ci guarda.' : 'Shh! Non farti vedere con me. Le pile le trovi nei distributori, nelle ferramenta e sugli zombie.', [{ t: 'Ciao', f: dlgClose }]);
  }
  // il Capo
  if (C && C.id === 'ritorno') return dlgShow(n, 'Non hai idea di cosa sta per succedere, ragazzo. Nessuna.', [{ t: '…', f: dlgClose }]);
  if (false) {
    const can = count('cibo') >= 8 && count('acqua') >= 6;
    return dlgShow(n, 'Guarda chi si rivede. Hai portato quello che mi devi, o sei venuto a piangere?', [
      { t: '💰 Pago il mio debito (8 cibo e 6 acqua)', dis: !can, f: () => { take('cibo', 8); take('acqua', 6); endStory('debito', n); } },
      { t: '📜 Mostro a tutti il registro', f: () => endStory('rivolta', n) },
      { t: 'Non ancora', f: dlgClose }]);
  }
  if (G.story && G.story.end === 'debito') return dlgShow(n, 'Le regole sono regole. E tu ora le rispetti. Benvenuto alla Rocca.', [{ t: 'Ciao', f: dlgClose }]);
  return dlgShow(n, 'Sei ancora qui? Sparisci, prima che cambi idea.', [{ t: 'Ciao', f: dlgClose }]);
}
function endStory(kind, capo) {
  G.story.end = kind; G.roccaOpen = 1; for (const ch of chunks.values()) setGate(ch, false);
  dlgClose();
  if (kind === 'rivolta') { G.npcGone.roccaCapo = 1; if (capo) setTimeout(() => removeNpc(capo), 300); }
  const txt = kind === 'debito' ? 'Il Capo conta le scorte, sorride e fa aprire il cancello. Sei di nuovo un cittadino della Rocca: un letto sicuro, mura alte. Ma ogni volta che passi davanti al magazzino ti chiedi quanta gente resterà fuori dopo di te.' : 'Leggi il registro ad alta voce, davanti a tutti. Uno alla volta, gli abitanti escono dalle tende. Il Capo prova a ridere, poi a urlare, poi scappa nel buio. Tommaso apre il cancello e ti guarda: "La Rocca adesso è tua. Trattala meglio di lui."';
  setTimeout(() => sysDlg(kind === 'debito' ? 'Finale · Il cittadino' : 'Finale · La rivolta', 'Fine della storia — il mondo continua', txt, [['Continua a giocare', dlgClose]]), 400);
  gainXP(250, G.p.x, G.p.z); SFX.levelup(); save();
}

/* --- il deposito militare (capitolo 5) --- */
function genDepot(ch, occ) {
  occ.push({ x: DEPOT.x, z: DEPOT.z, hx: 14, hz: 14 });
  const b = buckets(), X0 = DEPOT.x - 13, X1 = DEPOT.x + 13, Z0 = DEPOT.z - 13, Z1 = DEPOT.z + 13;
  for (let v = X0; v <= X1; v += 2.6) for (const z of [Z0, Z1]) { if (z === Z1 && Math.abs(v - DEPOT.x) < 3) continue; b.add('vm', part(Cy(.06, .06, 2.4, 6), '#8a8e92', v, 1.2, z)); b.add('vm', part(Bx(2.6, 1.9, .03), '#9aa0a4', v + 1.3, 1.25, z)); }
  for (let v = Z0; v <= Z1; v += 2.6) for (const x of [X0, X1]) { b.add('vm', part(Cy(.06, .06, 2.4, 6), '#8a8e92', x, 1.2, v)); b.add('vm', part(Bx(.03, 1.9, 2.6), '#9aa0a4', x, 1.25, v + 1.3)); }
  ch.col.push({ t: 'b', x: DEPOT.x, z: Z0, hw: 13, hd: .3 }, { t: 'b', x: X0, z: DEPOT.z, hw: .3, hd: 13 }, { t: 'b', x: X1, z: DEPOT.z, hw: .3, hd: 13 }, { t: 'b', x: (X0 + DEPOT.x - 3) / 2, z: Z1, hw: (DEPOT.x - 3 - X0) / 2, hd: .3 }, { t: 'b', x: (X1 + DEPOT.x + 3) / 2, z: Z1, hw: (X1 - DEPOT.x - 3) / 2, hd: .3 });
  // capannone con tetto a botte
  b.add('vm', part(Bx(12, 4, 8), '#5a6a4a', DEPOT.x, 2, DEPOT.z - 4)); b.add('vm', part(new T.CylinderGeometry(4.2, 4.2, 12.2, 16, 1, false, 0, PI), '#4a5a3c', DEPOT.x, 4, DEPOT.z - 4, 0, 0, PI / 2));
  b.add('vm', part(Bx(4, 3.2, .1), '#2a2e24', DEPOT.x, 1.6, DEPOT.z + .02)); ch.col.push({ t: 'b', x: DEPOT.x, z: DEPOT.z - 4, hw: 6, hd: 4 });
  for (const [x, z] of [[-7, 6], [-5, 7], [6, 5], [8, 7], [-9, -10]]) { b.add('vm', part(Bx(1.4, 1, 1), '#4a5a3a', DEPOT.x + x, .5, DEPOT.z + z)); ch.col.push({ t: 'c', x: DEPOT.x + x, z: DEPOT.z + z, r: .8 }); }
  b.add('vm', part(Bx(2.4, .1, 2.4), '#e8e0c0', DEPOT.x + 8, .02, DEPOT.z - 9));
  ch.group.add(bucketGroup(b, ch));
  ch.conts.push({ id: 'deposito', k: 'militare', x: DEPOT.x, z: DEPOT.z + 3, ix: DEPOT.x, iz: DEPOT.z + 4, depot: 1, crate: placeCrate(ch.group, DEPOT.x, DEPOT.z + 2.6, 0, 'r', 'deposito') });
}
function depotTick() {
  if (!storyOn()) return; const C = storyCh(), sf = SF(); if (!C || C.id !== 'deposito') return;
  const d = Math.hypot(DEPOT.x - G.p.x, DEPOT.z - G.p.z);
  if (d < 22 && !sf.depot) { sf.depot = 1; toast('Il deposito. Silenzio… troppo silenzio.', '#ff9a6a'); }
  if (d < 40 && !sf.boss && !zs.some(z => z.colosso)) { const bz = spawnZombie(DEPOT.x + 6, DEPOT.z + 6, 'wander', 'boss'); if (bz) { bz.colosso = 1; bz.horde = 1; } for (let i = 0; i < 4; i++) { const z2 = spawnZombie(DEPOT.x + (RND() - .5) * 18, DEPOT.z + (RND() - .5) * 14, 'wander'); if (z2) z2.horde = 1; } }
}
function storyKill(z) { if (z.colosso && G.story) { SF().boss = 1; toast('Il Colosso è a terra!', '#ffd36a'); S.shake = 1; save(); } }

/* --- trappole, orto, pesca --- */
function trapTick(dt) {
  for (const b of builds) {
    if (b.k === 'punte') { for (const z of zs) if (Math.abs(z.x - b.x) < 1.1 && Math.abs(z.z - b.z) < 1.1) { z.hp -= 22 * dt; z.stun = Math.max(z.stun || 0, .2); b.wear = (b.wear || 0) + dt; if (z.hp <= 0) killZombie(z, false); if (RND() < dt * 2) floater(z.x, 2, z.z, '•', '#a8201a'); } if ((b.wear || 0) > 40) { toast('Una trappola a punte si è rotta', '#c9c0aa'); removeBuild(b); break; } }
    else if (b.k === 'lattine') { b.cd = (b.cd || 0) - dt; if (b.cd <= 0 && zs.some(z => Math.hypot(z.x - b.x, z.z - b.z) < 4)) { b.cd = 15; const d = Math.hypot(b.x - G.p.x, b.z - G.p.z); if (d < 90) { SFX.hit(false); setTimeout(() => SFX.pickup(), 120); toast('🔔 Le lattine suonano: qualcosa si avvicina alla base!', '#ffb48a'); } } }
  }
}
const ortoReady = b => b.k === 'orto' && G.t - (b.gt || 0) > CYC * .5;
function fishSpot() { const p = G.p; for (const ch of chunks.values()) { if (ch.water && Math.hypot(ch.water.x - p.x, ch.water.z - p.z) - ch.water.r < 2.2) return true; for (const w of ch.walk || []) if (p.x > w.x0 && p.x < w.x1 && p.z > w.z0 && p.z < w.z1) return true; } return false; }
function goFish() { S.cd = 2.6; SFX.swing(); if (RND() < .55) { setTimeout(() => { gain('pesce', 1, G.p.x, G.p.z, 1.6); SFX.drink(); }, 1200); } else setTimeout(() => floater(G.p.x, 2.2, G.p.z, 'niente…', '#a89f8a'), 1200); noise(G.p.x, G.p.z, 2, false); }

/* --- il diario --- */
function diaryHtml() {
  let h = '';
  if (G.mode === 'storia' && G.story) {
    const C = STORY[G.story.ch];
    if (C) { h += `<div class="sec"><span>${C.title}</span></div><div class="qbox"><p>${C.intro}</p>` + C.obj.map(o => { const ok = o.chk(); return `<div class="qo ${ok ? 'ok' : ''}">${ok ? '✔' : '○'} ${o.t}${o.cnt && !ok ? ` <b>${o.cnt()}</b>` : ''}</div>`; }).join('') + '</div>'; }
    else h += `<div class="sec"><span>Storia completata</span></div><div class="qbox"><p>${ENDINGS[G.story.end] ? ENDINGS[G.story.end][0] : G.story.end === 'rivolta' ? 'Finale: La rivolta. La Rocca è tua.' : 'Finale: Il cittadino. Sei tornato alla Rocca.'}</p></div>`;
    const done = STORY.slice(0, G.story.ch).map(c => `<div class="qo ok">✔ ${c.title}</div>`).join(''); if (done) h += `<div class="qbox dim">${done}</div>`;
    if ((G.choices || []).length) h += `<div class="sec"><span>⚖️ Le tue scelte</span><span>${G.choices.length}</span></div><div class="notes">` + G.choices.slice().reverse().map(c => `<div class="nt"><small>Giorno ${c.d} · ${STORY[c.ch] ? STORY[c.ch].title.split(' · ')[0] : ''}</small><p>${c.t}</p></div>`).join('') + '</div>';
    const fk = Object.keys(G.fac || {}).filter(k => k !== 'rocca'); if (fk.length) h += `<div class="sec"><span>🤝 Fiducia delle fazioni</span></div><div class="qbox">` + fk.map(k => { const v = G.fac[k]; return `<div class="qo">${FAC_N[k]}: <b style="color:${v >= 30 ? '#9fd67a' : v <= -30 ? '#ff7a6a' : '#e8dcc0'}">${v >= 30 ? 'alleata' : v <= -30 ? 'ostile' : 'neutrale'} (${v > 0 ? '+' : ''}${v})</b></div>`; }).join('') + '</div>';
  } else if (G.mode !== 'storia') h += '<div class="empty" style="padding:6px 0">In questa modalità non c\'è una storia: solo tu e il mondo.</div>';
  const nb = Object.keys(G.books || {}).length;
  if ((G.notes || []).length) h += `<div class="sec"><span>📝 Appunti</span><span>${G.notes.length}</span></div><div class="notes">` + G.notes.map(n => `<div class="nt"><small>Giorno ${n.d}${n.w ? ' · ' + n.w : ''}</small><p>${n.t.replace(/</g, '&lt;')}</p></div>`).join('') + '</div>';
  h += `<div class="sec"><span>📕 Libri di sopravvivenza</span><span>${nb}/10</span></div><div class="books">` + Object.entries(BOOKS).map(([k, B]) => hasBook(k) ? `<div class="bk ok"><div class="bi">${ico('libro_' + k)}</div><b>${B.n}</b><small>${B.d}</small><em class="bst ok">✔ Letto</em></div>` : `<div class="bk no"><div class="bi">${ico('libro_' + k)}<i>🔒</i></div><b>${B.n}</b><small>${B.d}</small><em class="bst">Non ancora trovato · si trova in: ${B.hint.toLowerCase()}</em></div>`).join('') + '</div>';
  return h;
}
// forme delle nuove costruzioni
GEO.punte = merge([part(Bx(1.8, .16, .35), '#6a4a2e', 0, .08, 0), part(Bx(.35, .16, 1.8), '#6a4a2e', 0, .1, 0), ...[-.7, -.35, 0, .35, .7].flatMap(a => [part(Co(.07, .7, 5), '#d8c098', a, .38, (a * 7 % 2 - 1) * .1, .35, 0, 0), part(Co(.07, .7, 5), '#d8c098', (a * 5 % 2 - 1) * .1, .38, a, 0, 0, -.35)])]);
GEO.lattine = merge([part(Cy(.05, .05, 1.1, 6), '#6a4a2e', -.9, .55, 0), part(Cy(.05, .05, 1.1, 6), '#6a4a2e', .9, .55, 0), part(Bx(1.8, .015, .015), '#e8e0cc', 0, .8, 0), ...[-.5, -.15, .2, .55].map((a, i) => part(Cy(.07, .07, .16, 8), i % 2 ? '#c8302a' : '#b8bcc0', a, .66, 0))]);
GEO.orto = merge([part(Bx(1.8, .35, 1.1), '#7a5434', 0, .17, 0), part(Bx(1.65, .06, .95), '#4a3020', 0, .36, 0), ...[-.55, 0, .55].flatMap(a => [part(Ic(.2), '#5aa83a', a, .5, -.2), part(Ic(.18), '#6ab84a', a + .1, .48, .25), part(Ic(.05), '#d23a3a', a + .12, .62, -.1)])]);
/*</story>*/
/*<saga>*/
/* ================= LA STORIA NUOVA: 3 atti, 8 capitoli, scelte che pesano =================
   Atto 1 (cap. 1-3) la macchina di Lia · Atto 2 (cap. 4-6) alleati e nemici · Atto 3 (cap. 7-8) il ritorno alla Rocca.
   Le scelte finiscono nel diario; ogni fazione ha una fiducia da -100 a 100. */
const SCUOLA = { cx: -2, cz: 0, x: -64, z: 10 };
function sagaItemFor(id) { if (!G || G.mode !== 'storia' || !G.story) return null; const C = STORY[G.story.ch]; if (!C) return null; if (id === 'dg2' && C.id === 'porto' && !SF().med) return 'medicinali'; if (id === 'dg5' && C.id === 'kronos' && !SF().dati) return 'daticura'; return null; }
const LIACAR = { x: -36, z: 4.6, rot: 0 };
const FAC_N = { guarnigione: 'La Guarnigione', corvi: 'I Corvi', cenere: 'Figli della Cenere', porto: 'Lega del Porto', varena: 'Liberi di Varena', kronos: 'Kronos', rocca: 'La Rocca' };
function trust(k, d, why) { G.fac = G.fac || {}; const v = Math.max(-100, Math.min(100, (G.fac[k] || 0) + d)); G.fac[k] = v; if (d) toast((d > 0 ? '🤝 ' : '💢 ') + FAC_N[k] + (d > 0 ? ' si fida di più di te' : ' si fida meno di te'), d > 0 ? '#9fd67a' : '#ff9a6a'); }
const allies = () => Object.entries(G.fac || {}).filter(([k, v]) => v >= 30 && k !== 'rocca').map(([k]) => k);
function choose(t) { G.choices = G.choices || []; G.choices.push({ ch: G.story.ch, t, d: Math.floor(G.t / CYC) + 1 }); note('scelta_' + G.choices.length, t, 'Scelta'); save(); }
function sagaNpc(o) { return spawnNpc(Object.assign({ chunk: 'follow' }, o)); }
function inCaveOf(id) { return S.cave && S.cave.cave === id; }
const SAGA = [
  { id: 'fuori', act: 1, title: 'Capitolo 1 · Fuori dalle mura', intro: 'Ti hanno buttato fuori senza niente. Lia ti ha trovato: prima di tutto, restare vivi fino a domani.',
    obj: [
      { t: 'Bevi qualcosa', chk: () => SF().drink },
      { t: 'Accendi un falò (scheda Base)', chk: () => cntB('falo') > 0 },
      { t: 'Costruisci un banco da lavoro', chk: () => cntB('banco') > 0 },
      { t: 'Costruisci un letto', chk: () => cntB('letto') > 0 },
      { t: 'Passa la notte al fuoco con Lia', chk: () => SF().liaFire, tgt: () => myFire() },
      { t: 'Qualcuno bussa: decidi cosa fare', chk: () => SF().ferito },
      { t: 'Sopravvivi alla prima notte', chk: () => Math.floor(G.t / CYC) >= 1 }],
    reward: { xp: 40, items: [['cibo', 2]] },
    outro: 'Al mattino Lia ti porta in un garage di Ripalta e toglie un telo: sotto c\'è una vecchia utilitaria. "È mia. Con questa arriviamo da mia sorella, al Porto. Peccato che non sappia guidare nessuno dei due."' },
  { id: 'patente', act: 1, title: 'Capitolo 2 · La patente', intro: 'L\'auto di Lia è ferma a Ripalta. Senza patente non sai guidarla: il libro è nella vecchia scuola guida, piena di zombie.',
    obj: [
      { t: 'Guarda l\'auto di Lia', chk: () => SF().carSeen, tgt: () => [LIACAR.x, LIACAR.z] },
      { t: 'Trova «La patente» nella scuola guida', chk: () => hasBook('patente') || SF().nico, tgt: () => [SCUOLA.x, SCUOLA.z] },
      { t: 'Il ragazzo nascosto: decidi cosa fare', chk: () => SF().nico, tgt: () => [SCUOLA.x, SCUOLA.z] }],
    reward: { xp: 60, items: [['bende', 2]] },
    outro: 'Lia sfoglia il libro e ride: "Cambio, frizione, specchietti. Sembra facile, detto così." Ora all\'auto servono una ruota e la benzina.' },
  { id: 'ruote', act: 1, title: 'Capitolo 3 · Ruote', intro: 'All\'auto mancano una ruota e la benzina. Cercale in officine, garage e distributori. I Corvi pattugliano la strada.',
    obj: [
      { t: 'Trova una ruota', chk: () => { const c = G.cars && G.cars.storia; return (c && c.w >= 4) || count('ruota') > 0; } },
      { t: 'Trova una tanica di benzina', chk: () => { const c = G.cars && G.cars.storia; return (c && c.fuel > 0) || count('tanica') > 0; } },
      { t: 'Il posto di blocco dei Corvi', chk: () => !!SF().pedaggio && SF().pedaggio !== 'lotta?', cnt: () => SF().pedaggio === 'lotta?' ? 'combatti!' : '' },
      { t: 'Monta i pezzi e metti in moto l\'auto di Lia', chk: () => SF().drove, tgt: () => { const c = G.cars && G.cars.storia; return c ? [c.x, c.z] : null; } },
      { t: 'Fonda la comunità con Lia: pianta la bandiera', chk: () => !!G.com }],
    reward: { xp: 120, items: [['chiodi', 10], ['metallo', 4]] },
    outro: 'La bandiera sventola sul garage. Lia ti dà una gomitata: "Guarda qua. Una casa vera. Ora però mantieni la promessa: andiamo al Porto."', act1: 1 },
  { id: 'porto', act: 2, title: 'Capitolo 4 · Il Porto', intro: 'Accompagna Lia da sua sorella, alla Lega del Porto. Con l\'auto la strada è lunga ma si fa.',
    obj: [
      { t: 'Porta Lia alla Lega del Porto', chk: () => SF().porto, tgt: () => { const f = ATLAS.FACT.find(q => q.k === 'porto'); return [f.x, f.z + 14]; } },
      { t: 'Parla con la capitana Greta', chk: () => SF().greta, tgt: () => { const f = ATLAS.FACT.find(q => q.k === 'porto'); return [f.x, f.z + 6]; } },
      { t: 'Prendi i medicinali all\'Ospedale San Lazzaro', chk: () => count('medicinali') > 0 || SF().med, tgt: () => { const d = ATLAS.DUNG.find(q => q.id === 'dg2'); return [d.cx * CS, d.cz * CS]; } },
      { t: 'Decidi: i medicinali alla Lega o alla tua gente', chk: () => !!SF().med, tgt: () => { const f = ATLAS.FACT.find(q => q.k === 'porto'); return [f.x, f.z + 6]; } }],
    reward: { xp: 150, items: [['munizioni', 8]] },
    outro: 'Sulla via del ritorno trovi un biglietto infilato nel tergicristallo: "Di notte, al cancello della Rocca. Ho le prove. — T."' },
  { id: 'registro', act: 2, title: 'Capitolo 5 · Il registro del Capo', intro: 'Tommaso vuole parlarti, ma solo col buio. Il Capo nasconde qualcosa.',
    obj: [
      { t: 'Di notte, parla con Tommaso al cancello della Rocca', chk: () => SF().t2, tgt: () => [ROCCA.gx + 1, ROCCA.gz + 1] },
      { t: 'Trova le 3 pagine del registro', chk: () => (G.story.pages || []).length === 3 && G.story.pages.every(p => p.got), tgt: () => { const p = (G.story.pages || []).find(q => !q.got); return p ? [p.x, p.z] : null; }, cnt: () => (G.story.pages || []).filter(p => p.got).length + '/3' },
      { t: 'Riporta le pagine a Tommaso', chk: () => SF().t2b, tgt: () => [ROCCA.gx + 1, ROCCA.gz + 1] },
      { t: 'Chiedi aiuto: Guarnigione o Liberi di Varena', chk: () => !!SF().ally, tgt: () => { const a = ATLAS.FACT.find(q => q.k === 'varena'), b = ATLAS.FACT.find(q => q.k === 'guarnigione'); const da = Math.hypot(a.x - G.p.x, a.z - G.p.z), db = Math.hypot(b.x - G.p.x, b.z - G.p.z); const f = da < db ? a : b; return [f.x, f.z + 14]; } }],
    reward: { xp: 150, items: [['medkit', 1]] },
    outro: 'Quando torni a casa il falò è spento e la porta è sfondata. Sul muro, col carbone: un cerchio con un occhio. Il segno dei Figli della Cenere.' },
  { id: 'palude', act: 2, title: 'Capitolo 6 · La palude', intro: 'I Figli della Cenere hanno preso Lia e uno dei tuoi, per offrirli alle orde. Sono nella Cattedrale della Cenere, nella Palude Morta.',
    obj: [
      { t: 'Entra nella Cattedrale della Cenere', chk: () => SF().catt, tgt: () => { const d = ATLAS.DUNG.find(q => q.id === 'dg14'); return [d.cx * CS, d.cz * CS]; } },
      { t: 'Raggiungi il fondo della cripta', chk: () => !!SF().altare, tgt: () => S.cave && S.cave.downAt ? [S.cave.downAt.x, S.cave.downAt.z] : null }],
    reward: { xp: 200, items: [] },
    outro: 'Tra le cose del Profeta trovi una cassetta frigo con il logo di un fulmine e una K: campioni del virus, rubati al Laboratorio Kronos.' },
  { id: 'kronos', act: 3, title: 'Capitolo 7 · Kronos', intro: 'I campioni vengono dal Laboratorio Kronos, nel Bosco Nero. Là sotto c\'è la verità sul virus.',
    obj: [
      { t: 'Entra nel Laboratorio Kronos', chk: () => SF().lab, tgt: () => { const d = ATLAS.DUNG.find(q => q.id === 'dg5'); return [d.cx * CS, d.cz * CS]; } },
      { t: 'Trova i dati sulla cura', chk: () => count('daticura') > 0 || SF().dati },
      { t: 'Decidi cosa fare dei dati', chk: () => !!SF().dati }],
    reward: { xp: 220, items: [['medkit', 2]] },
    outro: 'Per tutta la strada del ritorno vedi fumo alzarsi dalla Rocca. Tommaso ti aspetta sulla collina, ferito: "Il Capo ha capito tutto. Vuole aprire i cancelli alle orde, piuttosto che arrendersi."' },
  { id: 'ritorno', act: 3, title: 'Capitolo 8 · Ritorno alla Rocca', intro: 'Torna alla Rocca con i tuoi. Il Capo sta per aprire i cancelli alle orde.',
    obj: [
      { t: 'Raggiungi la Rocca', chk: () => SF().rocca, tgt: () => [ROCCA.gx, ROCCA.gz + 14] },
      { t: 'Decidi come entrare', chk: () => !!SF().rway },
      { t: 'Fermate l\'orda alla Rocca', chk: () => !!G.story.end || SF().rway === 'cade', cnt: () => { const n = zs.filter(z => z.rocca && z.hp > 0).length; return n ? n + ' zombie' : ''; } }],
    reward: { xp: 300, items: [] },
    outro: '' }
];
const CH_FUORI = 0;
/* --- capitolo 1: il ferito alla porta --- */
function feritoEvent(then) {
  if (SF().ferito) { then && then(); return; }
  cineLines([
    ['', 'Mezzanotte. Qualcuno batte forte sulla porta.', 3],
    ['Voce', 'Vi prego… aprite! Mi chiamo Bruno. Mi hanno morso a una gamba, ma è solo un graffio, lo giuro!'],
    ['Lia', '(sottovoce) Decidi tu. Io ho già visto come finisce, con i morsi.']
  ], () => sysDlg('🚪 Bruno alla porta', 'Una scelta', 'Fuori è buio pesto e si sentono i lamenti avvicinarsi.', [
    ['🚪 Fallo entrare', () => { dlgClose(); SF().ferito = 'dentro'; SF().feritoTurn = RND() < .5 ? 1 : 0; G.liaT = (G.liaT || 0) + 1; choose('Hai fatto entrare Bruno, il ferito, anche se era stato morso.'); liaSay('Hai un cuore grande. Speriamo che non ci costi caro.'); then && then(); }],
    ['🔒 Lascialo fuori', () => { dlgClose(); SF().ferito = 'fuori'; G.liaT = (G.liaT || 0) - 1; choose('Hai lasciato Bruno fuori dalla porta, nella notte.'); liaSay('…Va bene. Ma me lo ricorderò, quella voce.'); then && then(); }]]), liaN());
}
function feritoMorning() { // al mattino: Bruno si è trasformato oppure resta con voi
  const sf = SF(); if (sf.ferito !== 'dentro' || sf.feritoDone || Math.floor(G.t / CYC) < 1) return; sf.feritoDone = 1;
  if (sf.feritoTurn) { const z = spawnZombie(G.p.x + 2.5, G.p.z + 1.5, 'chase'); if (z) z.name = 'Bruno'; toast('Bruno si è trasformato nella notte!', '#ff6a5a'); liaSay('L\'avevo detto… colpiscilo, presto!'); choose('Bruno si è trasformato. Il morso non era un graffio.'); }
  else { const n = sagaNpc({ id: 'bruno', type: 'civ', name: 'Bruno', x: G.p.x + 2, z: G.p.z + 1.5 }); if (n) { joinParty(n); saveFollowers(); } toast('Bruno è ancora vivo: la febbre è passata. Ora è dei vostri.', '#9fd67a'); choose('Bruno è sopravvissuto e si è unito a voi.'); }
  save();
}
/* --- capitolo 2: la scuola guida --- */
function genScuola(ch, occ) {
  const x = SCUOLA.x, z = SCUOLA.z, b = buckets(); occ.push({ x, z, hx: 5, hz: 4 });
  b.add('vm', part(Bx(7, .2, 5), '#8a8a84', x, .1, z)); b.add('vm', part(Bx(7, 3, .2), '#c8c0a8', x, 1.5, z - 2.4)); for (const sx of [-1, 1]) b.add('vm', part(Bx(.2, 3, 5), '#c8c0a8', x + sx * 3.4, 1.5, z));
  b.add('vm', part(Bx(2.4, 3, .2), '#c8c0a8', x - 2.3, 1.5, z + 2.4)); b.add('vm', part(Bx(2.4, 3, .2), '#c8c0a8', x + 2.3, 1.5, z + 2.4)); b.add('vm', part(Bx(7.6, .25, 5.6), '#5a5a58', x, 3.1, z));
  b.add('vm', part(Bx(2.4, .9, .7), '#6a4a2a', x + 1.4, .45, z - 1.2)); b.add('vm', part(Bx(1.2, .05, .8), '#e8e0c0', x - 1.6, .9, z - 1.4)); b.add('vm', part(Bx(1.2, .9, .8), '#7a5a3a', x - 1.6, .45, z - 1.4));
  ch.col.push({ t: 'b', x, z: z - 2.4, hw: 3.6, hd: .3 }, { t: 'b', x: x - 3.4, z, hw: .3, hd: 2.6 }, { t: 'b', x: x + 3.4, z, hw: .3, hd: 2.6 }, { t: 'b', x: x - 2.3, z: z + 2.4, hw: 1.2, hd: .3 }, { t: 'b', x: x + 2.3, z: z + 2.4, hw: 1.2, hd: .3 }, { t: 'b', x: x + 1.4, z: z - 1.2, hw: 1.2, hd: .4 });
  ch.group.add(bucketGroup(b, ch));
  const sm = textMat('scuola', 512, 128, (c, w, h) => { c.fillStyle = '#1d4f8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 64px Impact,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AUTOSCUOLA', w / 2, h / 2 + 4); });
  plane(ch, sm, 4, 1, x, 3.7, z + 2.82, 0);
}
function scuolaTick() {
  const C = storyCh(); if (!C || C.id !== 'patente') return; const sf = SF(), d = Math.hypot(SCUOLA.x - G.p.x, SCUOLA.z - G.p.z);
  if (d < 32 && !sf.scuolaZ) { sf.scuolaZ = 1; for (let i = 0; i < 5; i++) { const a = RND() * 6.28; spawnZombie(SCUOLA.x + Math.cos(a) * (4 + RND() * 5), SCUOLA.z + Math.sin(a) * (4 + RND() * 5), 'wander'); } toast('La scuola guida è infestata. Pulisci la zona.', '#ff9a6a'); }
  if (d < 2.6 && !sf.nico && !DLG && !S.cineL && !zs.some(z => z.hp > 0 && Math.hypot(z.x - SCUOLA.x, z.z - SCUOLA.z) < 10)) {
    learnBook('patente');
    cineLines([['', 'Sul bancone, sotto la polvere: «La patente». Poi un rumore dietro gli scaffali.', 3], ['Ragazzo', 'Non sparate! Mi chiamo Nico, ho quindici anni. Sto qui da un mese. Ho un po\' di scorte… prendetele, ma non fatemi male.'], ['Lia', 'Dio mio, è solo un ragazzino.']], () => sysDlg('🎒 Nico, il ragazzo della scuola guida', 'Una scelta', 'Nico stringe uno zaino pieno: scatolette, acqua, bende.', [
      ['🤝 Dividete le scorte', () => { dlgClose(); sf.nico = 'diviso'; addItem('cibo', 2); addItem('acqua', 2); G.liaT = (G.liaT || 0) + 1; choose('Hai diviso le scorte con Nico e l\'hai lasciato alla scuola guida.'); liaSay('Giusto così. Ognuno la sua parte.'); save(); }],
      ['🎒 Prendi tutto', () => { dlgClose(); sf.nico = 'derubato'; addItem('cibo', 4); addItem('acqua', 4); addItem('bende', 2); G.liaT = (G.liaT || 0) - 2; choose('Hai preso tutte le scorte di Nico, un ragazzino solo.'); liaSay('…Non ti riconosco. Andiamocene.'); save(); }],
      ['🚗 Portalo con voi', () => { dlgClose(); sf.nico = 'con noi'; const n = sagaNpc({ id: 'nico', type: 'civ', name: 'Nico', x: SCUOLA.x, z: SCUOLA.z + 1 }); if (n) { joinParty(n); saveFollowers(); } G.liaT = (G.liaT || 0) + 1; choose('Hai portato Nico con voi.'); liaSay('Benvenuto in famiglia, Nico.'); save(); }]]), liaN());
  }
}
/* --- capitolo 3: il pedaggio dei Corvi --- */
function pedaggioTick() {
  const C = storyCh(); if (!C || C.id !== 'ruote') return; const sf = SF();
  if (sf.pedaggio === 'lotta?') { if (!npcs.some(n => n.corvoP && n.hp > 0 && !n.dead)) { sf.pedaggio = 'lotta'; choose('Hai combattuto i Corvi al posto di blocco.'); trust('corvi', -40); save(); } return; }
  if (sf.pedaggio || DLG || S.cineL || S.drive) return;
  const has = count('ruota') > 0 || count('tanica') > 0, far = Math.hypot(G.p.x, G.p.z) > 70; if (!has || !far) return;
  const a = (G.p.rot || 0), xs = [];
  for (let i = 0; i < 3; i++) { const x = G.p.x + Math.sin(a) * 7 + (i - 1) * 2, z = G.p.z + Math.cos(a) * 7; const n = sagaNpc({ id: 'corvoP' + i, type: 'guard', fac: 'corvi', name: ['Becco', 'Artiglio', 'Spina'][i], x, z, weapon: i ? 'mazza' : 'chiodata' }); if (n) { n.corvoP = 1; n.rot = a + PI; xs.push(n); } }
  const nico = npcs.find(n => n.id === 'nico' && n.follow);
  cineLines([['', 'Tre figure in nero vi tagliano la strada. Sul giubbotto, un corvo dipinto.', 3], ['Becco', 'Strada dei Corvi, amico. Qui si paga il pedaggio: cibo e acqua. O ci prendiamo quello che porti.']], () => {
    const ops = [['💰 Paga (4 cibo, 3 acqua)', () => { if (count('cibo') < 4 || count('acqua') < 3) { toast('Non hai abbastanza cibo e acqua', '#ff6a5a'); return; } take('cibo', 4); take('acqua', 3); dlgClose(); sf.pedaggio = 'pagato'; trust('corvi', 20); choose('Hai pagato il pedaggio ai Corvi.'); corviGo(); save(); }],
      ['⚔️ Combatti', () => { dlgClose(); sf.pedaggio = 'lotta?'; for (const n of npcs) if (n.corvoP) { n.type = 'bandit'; n.hostile = true; } toast('I Corvi attaccano!', '#ff6a5a'); save(); }]];
    if (nico) ops.push(['🗣️ Tratta: usa Nico come esca', () => { dlgClose(); sf.pedaggio = 'esca'; removeNpc(nico); G.npcGone.nico = 1; saveFollowers(); G.liaT = (G.liaT || 0) - 2; choose('Hai usato Nico come esca per passare il posto di blocco. Non l\'hai più rivisto.'); trust('corvi', 10); liaSay('Come hai potuto…'); corviGo(); save(); }]);
    sysDlg('🐦‍⬛ Il pedaggio dei Corvi', 'Una scelta', 'Sono armati e vi guardano lo zaino.', ops);
  }, xs[0]);
}
function corviGo() { for (const n of npcs.slice()) if (n.corvoP) setTimeout(() => removeNpc(n), 1500); }
/* --- capitolo 4: Greta e la sorella di Lia --- */
function portoTick() {
  const C = storyCh(); if (!C || C.id !== 'porto') return; const f = ATLAS.FACT.find(q => q.k === 'porto'), sf = SF(), n = liaN();
  if (!sf.porto && Math.hypot(f.x - G.p.x, f.z - G.p.z) < 30 && n && Math.hypot(f.x - n.x, f.z - n.z) < 40) { sf.porto = 1; cineLines([['', 'Una ragazza corre giù dal pontile e salta al collo di Lia.', 3], ['Sara', 'Lia! Sei viva! Pensavo… pensavo di non vederti più.'], ['Lia', 'Te l\'avevo promesso, no? Lui è quello che mi ha riportata a casa.'], ['Sara', 'Allora sei dei nostri. Vai a parlare con Greta, la capitana: qui comanda lei.']], () => save(), n); }
}
function gretaTalk(n) {
  const C = storyCh(), sf = SF();
  if (C && C.id === 'porto' && sf.porto && !sf.greta) return !dlgShow(n, 'Così tu sei quello che ha riportato la sorella di Sara. Bene. Qui c\'è posto per te e per la tua gente… ma niente è gratis. All\'Ospedale San Lazzaro, a Varena, ci sono ancora medicine. Portamele e avrai la Lega dalla tua parte.', [{ t: 'Ci vado', f: () => { sf.greta = 1; dlgClose(); save(); } }]);
  if (C && C.id === 'porto' && sf.greta && !sf.med && count('medicinali')) return !dlgShow(n, 'Le hai? Fammi vedere.', [
    { t: '📦 Consegnale alla Lega', f: () => { take('medicinali', 1); sf.med = 'lega'; trust('porto', 40); addItem('munizioni', 6); addItem('pesce', 4); choose('Hai consegnato i medicinali alla Lega del Porto.'); dlgClose(); } },
    { t: '🏠 Le tengo per la mia gente', f: () => { take('medicinali', 1); sf.med = 'tenuti'; trust('porto', -25); addItem('medkit', 3); choose('Hai tenuto i medicinali per la tua comunità, rompendo la parola data a Greta.'); dlgClose(); } }]);
  return null;
}
/* --- capitolo 5: l'alleato --- */
function allyTalk(n) {
  const C = storyCh(), sf = SF(); if (!C || C.id !== 'registro' || !sf.t2b || sf.ally) return null;
  if (n.fac === 'guarnigione') return !dlgShow(n, 'Il Capo vende la sua gente ai Corvi? Lo sospettavamo. Ti daremo armi e uomini… ma quando sarà finita, la Rocca la teniamo d\'occhio noi.', [{ t: '🎖️ Accetto l\'aiuto della Guarnigione', f: () => { sf.ally = 'guarnigione'; trust('guarnigione', 50); addItem('munizioni', 10); choose('Hai chiesto aiuto alla Guarnigione: armi in cambio di controllo.'); dlgClose(); } }, { t: 'Ci penso', f: dlgClose }]);
  if (n.fac === 'varena') return !dlgShow(n, 'Siamo pochi, ma liberi. Nessuno comanda nessuno, qui. Se vuoi una mano contro il Capo, ci saremo. Alle nostre condizioni: niente padroni, dopo.', [{ t: '🏙️ Accetto l\'aiuto dei Liberi di Varena', f: () => { sf.ally = 'varena'; trust('varena', 50); addItem('bende', 4); choose('Hai chiesto aiuto ai Liberi di Varena: pochi, ma liberi.'); dlgClose(); } }, { t: 'Ci penso', f: dlgClose }]);
  return null;
}
/* --- capitolo 6: il rapimento e l'altare --- */
function rapimento() {
  const sf = SF(); if (sf.rapiti) return; sf.rapiti = 1; const n = liaN();
  const pool = followers().filter(q => !q.lia), who = pool[(RND() * pool.length) | 0];
  sf.preso = who ? who.name : 'Marco'; if (who) { removeNpc(who); G.npcGone[who.id] = 1; } if (n) { removeNpc(n); } sf.liaTaken = 1; saveFollowers(); save();
}
function altareTick() {
  const C = storyCh(); if (!C || C.id !== 'palude') return; const sf = SF();
  if (!sf.rapiti) rapimento();
  if (inCaveOf('dg14') && !sf.catt) { sf.catt = 1; save(); }
  if (!inCaveOf('dg14') || sf.altare || DLG || S.cineL || !S.cave.downAt) return;
  if (Math.hypot(S.cave.downAt.x - G.p.x, S.cave.downAt.z - G.p.z) > 5) return;
  const who = sf.preso || 'Marco';
  cineLines([['', 'In fondo alla cripta, due gabbie sopra una fossa. In una c\'è Lia. Nell\'altra, ' + who + '.', 3.6], ['Il Profeta', 'Benvenuto, fratello. La Cenere chiede un dono. Le corde sono due, ma il tempo per tagliarle… è per una sola.'], ['Lia', 'Non pensare a me! Salva ' + who + '!'], ['', 'Le gabbie iniziano a scendere verso le mani che si agitano là sotto.', 3]], () => sysDlg('⚖️ La scelta della Cenere', 'Puoi salvare solo uno', 'Le corde scricchiolano. Hai un solo colpo di coltello.', [
    ['❤️ Salva Lia', () => { dlgClose(); sf.altare = 'lia'; sf.liaTaken = 0; choose('Alla Cattedrale hai salvato Lia. ' + who + ' è caduto tra le orde.'); G.fac = G.fac || {}; for (const m of followers()) m.mor = Math.max(0, (m.mor ?? 70) - 30); toast('La tua gente non ti perdonerà facilmente', '#ff9a6a'); cineLines([['Lia', 'Mi hai… scelto. Non so se ringraziarti o odiarti.'], ['', 'Torni a casa con Lia. Nessuno, alla comunità, ti guarda negli occhi.', 3.5]], () => { spawnLia(true); sagaClues(); save(); }); }],
    ['🤝 Salva ' + who, () => { dlgClose(); sf.altare = 'gruppo'; sf.liaDead = 1; choose('Alla Cattedrale hai salvato ' + who + '. Lia è morta.'); trust('porto', -40); cineLines([['Lia', 'Hai fatto bene. Davvero. Di\' a Sara… che le voglio bene.'], ['', 'La gabbia di Lia scompare nel buio. Il suo braccialetto resta impigliato tra le sbarre.', 4], ['', who + ' piange in silenzio per tutta la strada del ritorno.', 3]], () => { addItem('braccialetto', 1); const n = sagaNpc({ id: 'salvato', type: 'civ', name: who, x: G.p.x + 1.5, z: G.p.z + 1 }); if (n) { joinParty(n); saveFollowers(); } sagaClues(); save(); }); }]]));
}
function sagaClues() { addItem('campioni', 1); note('campioni', 'La Cenere aveva campioni del virus rubati al Laboratorio Kronos, nel Bosco Nero.', 'Kevin'); }
/* --- capitolo 7: i dati sulla cura --- */
function kronosTick() {
  const C = storyCh(); if (!C || C.id !== 'kronos') return; const sf = SF();
  if (inCaveOf('dg5') && !sf.lab) { sf.lab = 1; save(); }
  if (count('daticura') && !sf.dati && !DLG && !S.cineL) {
    cineLines([['', 'Nel disco del laboratorio: il virus è nato qui, in un progetto militare. E c\'è una cura a metà: per finirla serve il sangue di qualcuno che è immune.', 4.2], ['Kevin', 'Questi dati valgono più di qualsiasi arma. A chi li do?']], () => sysDlg('💾 I dati sulla cura', 'Una scelta', 'Chi avrà la cura, avrà la valle.', [
      ['🎖️ Alla Guarnigione', () => { dlgClose(); take('daticura', 1); sf.dati = 'guarnigione'; trust('guarnigione', 40); trust('porto', -10); choose('Hai dato i dati sulla cura alla Guarnigione.'); }],
      ['⚓ Alla Lega del Porto', () => { dlgClose(); take('daticura', 1); sf.dati = 'lega'; trust('porto', 40); trust('guarnigione', -15); choose('Hai dato i dati sulla cura alla Lega del Porto.'); }],
      ['🔥 Distruggili', () => { dlgClose(); take('daticura', 1); sf.dati = 'distrutti'; trust('kronos', -30); choose('Hai distrutto i dati sulla cura: nessuno deve avere quel potere.'); }]]));
  }
}
/* --- capitolo 8: la Rocca --- */
function roccaTick() {
  const C = storyCh(); if (!C || C.id !== 'ritorno') return; const sf = SF();
  if (!sf.rocca && Math.hypot(ROCCA.gx - G.p.x, ROCCA.gz + 10 - G.p.z) < 26) { sf.rocca = 1; save(); }
  if (sf.rocca && !sf.rway && !DLG && !S.cineL) {
    const tom = !G.npcGone.roccaGuardia && !sf.tomDead, A = allies();
    cineLines([['', 'Dalle mura della Rocca sale un urlo. Il cancello si apre da solo: il Capo ha tagliato le corde.', 3.5], ['Il Capo', 'Volevate la Rocca? Prendetevela! Ma prima dovete passare da LORO!'], ['', 'Dalla valle, centinaia di sagome barcollano verso il cancello aperto.', 3]], () => {
      const ops = [['⚔️ Entra con la forza' + (A.length ? ' (con ' + A.map(k => FAC_N[k]).join(', ') + ')' : ''), () => { dlgClose(); sf.rway = 'forza'; choose('Sei entrato alla Rocca con la forza.'); if (A.length < 2) { sf.tomDead = 1; choose('Tommaso è morto aprendo il cancello per te: eravate troppo pochi.'); } roccaHorde(10); save(); }]];
      if (tom) ops.push(['🤫 Di nascosto, con Tommaso', () => { dlgClose(); sf.rway = 'nascosto'; choose('Sei entrato alla Rocca di nascosto, con Tommaso.'); roccaHorde(5); save(); }]);
      ops.push(['🚶 Lascia che la Rocca cada', () => { dlgClose(); sf.rway = 'cade'; choose('Hai lasciato che la Rocca cadesse.'); sagaEnd(sf.dati === 'lega' ? 'cura' : 'spenta'); }]);
      sysDlg('🏰 La Rocca', 'L\'ultima scelta', 'I cancelli sono aperti, le orde arrivano. Cosa fai?', ops);
    });
  }
  if ((sf.rway === 'forza' || sf.rway === 'nascosto') && !G.story.end && sf.hordeOn && !zs.some(z => z.rocca && z.hp > 0)) {
    const A = allies(), tom = !sf.tomDead;
    sagaEnd((sf.ally === 'guarnigione' || sf.dati === 'guarnigione') && sf.rway === 'forza' ? 'potere' : tom && A.length >= 2 ? 'nuova' : 'potere');
  }
}
function roccaHorde(n) { SF().hordeOn = 1; for (let i = 0; i < n; i++) { const a = RND() * 6.28, z = spawnZombie(ROCCA.gx + Math.cos(a) * (10 + RND() * 8), ROCCA.gz + 8 + Math.sin(a) * (8 + RND() * 6), 'chase', i === 0 ? 'brute' : 'normal'); if (z) z.rocca = 1; } toast('Fermate l\'orda!', '#ff6a5a'); }
const ENDINGS = {
  nuova: ['Finale · La nuova Rocca', 'Il Capo fugge nella notte e i cancelli si richiudono dietro l\'ultima orda. Tommaso ti mette in mano le chiavi: "Non farla diventare quello che era." Con i tuoi alleati accanto, la Rocca diventa una casa per tutti, non solo per chi paga.'],
  potere: ['Finale · Il prezzo del potere', 'La Rocca è vostra. I soldati della Guarnigione pattugliano le mura, i fucili sempre carichi. Nessuno muore più di fame… ma nessuno può più dire di no. Sei al sicuro. Ti chiedi se sia la stessa cosa che essere liberi.'],
  cura: ['Finale · La cura', 'Volti le spalle alla Rocca in fiamme. Al Porto, nella stiva della nave di Greta, i dati sulla cura diventano provette e speranza. La Rocca non c\'è più, ma la valle forse ha un futuro.'],
  spenta: ['Finale · La comunità si spegne', 'Uno dopo l\'altro, se ne sono andati tutti. Il falò del garage si spegne e nessuno lo riaccende. Kevin cammina da solo verso nord, mentre le orde si prendono la valle, un paese alla volta.']
};
function sagaEnd(kind) {
  if (G.story.end) return; G.story.end = kind; G.story.fin = true; const [t, txt0] = ENDINGS[kind], sfE = SF(), txt = kind === 'potere' && sfE.ally !== 'guarnigione' && sfE.dati !== 'guarnigione' ? 'La Rocca è vostra, ma a caro prezzo. Per tenerla ci vogliono guardie sulle mura e regole dure, proprio come prima. Nessuno muore più di fame… ma la gente abbassa gli occhi quando passi. Ti chiedi se sei diventato come il Capo.' : txt0;
  if (kind === 'nuova' || kind === 'potere') { G.roccaOpen = 1; for (const ch of chunks.values()) setGate(ch, false); G.npcGone.roccaCapo = 1; const capo = npcs.find(n => n.id === 'roccaCapo'); if (capo) removeNpc(capo); }
  choose('Finale: ' + t.replace('Finale · ', ''));
  setTimeout(() => sysDlg(t, 'Fine della storia — il mondo continua', txt + '\n\n' + recap(true), [['Continua a giocare', dlgClose]]), 400);
  gainXP(300, G.p.x, G.p.z); SFX.levelup(); save();
}
function recap(all) { const L2 = (G.choices || []).filter(c => all || c.ch === G.story.ch); return L2.length ? 'Le tue scelte:\n' + L2.map(c => '• ' + c.t).join('\n') : ''; }
/* la comunità si spegne: dopo l'atto 1, se resti senza comunità per un giorno intero */
function comFailTick() {
  if (!storyOn() || G.story.ch < 3) return; const sf = SF(); const ok = G.com && followers().length > 0;
  if (ok) { sf.comLost = null; return; } if (sf.comLost == null) { sf.comLost = G.t; toast('⚠️ La tua comunità è vuota. Se resta così fino a domani, la storia finisce male.', '#ff9a6a'); return; }
  if (G.t - sf.comLost > CYC) sagaEnd('spenta');
}
function sagaTick() {
  if (!G || G.mode !== 'storia' || !G.story || G.story.fin) return;
  feritoMorning(); scuolaTick(); pedaggioTick(); portoTick(); altareTick(); kronosTick(); roccaTick(); comFailTick();
  const C = storyCh(); if (C && C.id === 'fuori' && SF().liaFire && !SF().ferito && nightW > .4 && !DLG && !S.cineL) feritoEvent();
}
/* vecchi salvataggi della storia a 6 capitoli: ripartono dal capitolo 2 con Lia viva */
function sagaMigrate() { if (!G || G.mode !== 'storia' || !G.story || G.story.v === 2) return; const old = G.story.ch; G.story.v = 2; if (old > 0 && !G.story.fin) { G.story.ch = 1; G.story.seen = null; const sf = SF(); sf.liaDead = 0; sf.liaGrave = null; sf.ferito = sf.ferito || 'fuori'; toast('📖 La storia è cambiata: riparti dal capitolo 2, con Lia.', '#ffd36a'); } }
/*</saga>*/

STORY.length = 0; STORY.push(...SAGA);
/*<favor>*/
/* ================= IL FAVORE: prima di unirsi a te, un sopravvissuto ti chiede aiuto ================= */
let FAVS = null; // oggetti del luogo del favore (non salvati: si ricreano quando ti avvicini)
function favorOffer(n) {
  const M = mem(n); if (G.fav && G.fav.id !== n.id) return dlgShow(n, 'Prima finisci quello che hai promesso a ' + G.fav.name + '. Poi ne parliamo.', [{ t: 'Va bene', f: dlgClose }]);
  if (G.fav && G.fav.id === n.id) { if (G.fav.got) return favorDone(n); return dlgShow(n, G.fav.k === 'banda' ? 'Le mie cose sono ancora al campo dei banditi. Ti prego, recuperale.' : 'La mia auto è ancora circondata dagli zombie. Il mio zaino è nel bagagliaio.', [{ t: 'Ci vado', f: dlgClose }]); }
  const R = rng(strHash(n.id + 'fav')), k = R() < .5 ? 'banda' : 'auto';
  const txt = k === 'banda' ? 'Verrei con te… ma dei banditi mi hanno preso lo zaino. Sono accampati qui vicino, intorno a un fuoco. Se mi riporti le mie cose, ti seguo: e per un giorno intero non ti chiedo niente da mangiare.'
    : 'Verrei con te… ma la mia roba è rimasta nella mia auto, qui vicino, ed è circondata dagli zombie. Se la recuperi, ti seguo: e per un giorno intero non ti chiedo niente da mangiare.';
  dlgShow(n, txt, [{ t: '✔ Ti aiuto', f: () => { favorStart(n, k); dlgClose(); } }, { t: 'Non ora', f: () => talkMenu(n, 'Capisco. Io resto qui, se cambi idea.') }]);
}
function favorStart(n, k) {
  const p = G.p; let x = 0, z = 0;
  for (let t = 0; t < 40; t++) { const a = RND() * 6.28, d = 45 + RND() * 35; x = n.x + Math.cos(a) * d; z = n.z + Math.sin(a) * d; if (!houseAt(x, z) && !inRocca(x, z) && !blockedAt(x, z, 3) && Math.hypot(x - p.x, z - p.z) > 30) break; }
  G.fav = { id: n.id, name: n.name, k, x, z, hx: n.hx ?? n.x, hz: n.hz ?? n.z, got: 0, nd: { type: n.type, kind: n.kind, weapon: n.weapon } }; toast('📍 Favore per ' + n.name + ': segui la stella', '#ffd36a'); questLine(); save();
}
function favorDone(n) {
  const fv = G.fav; G.fav = null; favorClear(); mem(n).favOk = 1;
  if (followers().filter(q => !q.lia).length >= MAXF) return dlgShow(n, 'Grazie davvero. Però siete già in troppi: passa a trovarmi quando avrai posto.', [{ t: 'Va bene', f: dlgClose }]);
  joinParty(n); n.freeUntil = G.t + CYC; saveFollowers(); gainXP(15, n.x, n.z);
  dlgShow(n, 'Le mie cose! Grazie. Da adesso vengo con te: per un giorno intero non ti chiedo niente. Poi però mi serviranno cibo e acqua nel mio zaino.', [{ t: 'Andiamo', f: dlgClose }]);
}
function favorClear() { if (!FAVS) return; for (const o of FAVS.objs) scene.remove(o); FAVS.objs.length = 0; const i = corpses.indexOf(FAVS.bag); if (i >= 0) corpses.splice(i, 1); FAVS = null; }
function favorTick(dt) {
  const f = G.fav; if (!f) { if (FAVS) favorClear(); return; }
  const p = G.p, d = Math.hypot(f.x - p.x, f.z - p.z);
  if (!FAVS && d < 110 && !f.got) favorBuild(f);
  if (FAVS && d > 150) favorClear();
  // chi ti ha chiesto il favore ti aspetta dove l'hai lasciato: se il mondo l'ha tolto, lo rimettiamo lì
  if (Math.hypot(f.hx - p.x, f.hz - p.z) < 45 && !npcs.some(q => q.id === f.id)) { delete G.npcGone[f.id]; const q = spawnNpc(Object.assign({ id: f.id, chunk: 'fav', type: 'civ', name: f.name, x: f.hx, z: f.hz, hx: f.hx, hz: f.hz }, f.nd || {})); if (q) q.favKeep = 1; }
  if (FAVS && !f.got && G.cont[FAVS.bag.c.id] && FAVS.opened) { f.got = 1; toast('✔ Hai recuperato le cose di ' + f.name + ': torna da lui', '#9fe36a'); questLine(); save(); }
}
function favorBuild(f) {
  const objs = [], id = 'fav' + f.id; FAVS = { objs, bag: null, opened: 0 };
  if (f.k === 'banda') {
    const fm = new T.Mesh(GEO.falo, VM); fm.position.set(f.x, 0, f.z); scene.add(fm); objs.push(fm);
    const fl = new T.Mesh(Co(.3, .9, 6), new T.MeshBasicMaterial({ color: '#ff8a2a' })); fl.position.set(f.x, .6, f.z); scene.add(fl); objs.push(fl);
    const tm = new T.Mesh(merge([part(Cy(1.2, 1.2, 2.4, 3), '#5a5a48', 0, .6, 0, 0, 0, PI / 2, 1, 1, .9)]), VM); tm.position.set(f.x + 2.6, 0, f.z - 1); tm.castShadow = true; scene.add(tm); objs.push(tm);
    if (!f.cleared) { const n = 2 + (RND() < .5 ? 1 : 0), used = new Set(); for (let k = 0; k < n; k++) { const a = k * 2.3, nx = f.x + Math.cos(a) * 1.8, nz = f.z + Math.sin(a) * 1.8; let nm; do nm = BANDIT_NAMES[(RND() * BANDIT_NAMES.length) | 0]; while (used.has(nm) && used.size < BANDIT_NAMES.length); used.add(nm);
      const b = spawnNpc({ id: id + 'b' + k, chunk: 'fav', type: 'bandit', name: nm, x: nx, z: nz, hx: f.x, hz: f.z, sit: true, weapon: RND() < .5 ? 'chiodata' : 'mazza' }); if (b) b.favGuard = 1; } }
  } else {
    const L2 = [...CAR_Q, ...N_CARS.filter(n => n !== 'n_car_Cop')], q = L2[(strHash(f.id) >>> 0) % L2.length], pm = PROPS[q] && propInst(q, 2.1, 4.6);
    if (pm) { const g = new T.Group(); pm.rotation.y = PI / 2; g.add(pm); g.position.set(f.x, 0, f.z); g.rotation.y = strHash(f.id) % 6; pm.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); objs.push(g); }
    if (!f.cleared) { const n = 5 + Math.min(3, dayN()); for (let i = 0; i < n; i++) { const a = RND() * 6.28, r = 3 + RND() * 5; const zo = spawnZombie(f.x + Math.sin(a) * r, f.z + Math.cos(a) * r, 'idle'); if (zo) { zo.guard = 1; zo.favG = 1; } } }
  }
  // lo zaino da recuperare
  const bg = new T.Mesh(merge([part(Bx(.5, .6, .32), '#8a5a2a', 0, .3, 0), part(Bx(.42, .22, .3), '#a8743a', 0, .72, 0), part(Bx(.3, .2, .06), '#6a4422', 0, .3, .19)]), VM); const bx = f.x + (f.k === 'banda' ? -1.6 : 2.2), bz = f.z + (f.k === 'banda' ? 1.2 : 0); bg.position.set(bx, 0, bz); bg.castShadow = true; scene.add(bg); objs.push(bg);
  if (!G.cont[id]) G.cont[id] = roll('npc').concat([{ id: 'cibo', n: 1 }]);
  FAVS.bag = { z: { m: { g: bg }, x: bx, z: bz }, t: 1e9, c: { id, k: 'fav', fav: 1, x: bx, z: bz, ix: bx, iz: bz, corpse: 1, title: 'Zaino di ' + f.name } }; corpses.push(FAVS.bag);
}
function favorObj() {
  const f = G.fav; if (!f) return null;
  if (!f.got) { if (FAVS && !f.cleared) { const left = f.k === 'banda' ? npcs.filter(q => q.favGuard).length : zs.filter(z => z.favG).length; if (!left && Math.hypot(f.x - G.p.x, f.z - G.p.z) < 40) f.cleared = 1; }
    return { t: (f.k === 'banda' ? 'Recupera lo zaino di ' + f.name + ' dai banditi' : 'Recupera lo zaino di ' + f.name + ' dall\'auto'), tgt: () => [f.x, f.z] }; }
  return { t: 'Torna da ' + f.name, tgt: () => { const n = npcs.find(q => q.id === f.id); return n ? [n.x, n.z] : [f.hx, f.hz]; } };
}
/*</favor>*/
/*<raid>*/
/* ================= BANDITI IN AUTO (sulle strade) E A CAVALLO (nei boschi) ================= */
let RAID = null;
const raidCrew = () => RAID ? RAID.crew.filter(n => npcs.includes(n)) : [];
function raidStart(kind) {
  const p = G.p; if (S.inside || S.drive) return;
  if (kind === 'car') {
    const R = nearestRoad(p.x, p.z); if (!R) return; const along = R.ax, dir = RND() < .5 ? 1 : -1, lane = along ? R.cz * CS + dir * 1.7 : R.cx * CS - dir * 1.7;
    const x = along ? p.x - dir * 80 : lane, z = along ? lane : p.z - dir * 80; if (Math.hypot(x - p.x, z - p.z) < 50) return;
    const L2 = [...CAR_Q, ...N_CARS.filter(n => n !== 'n_car_Cop')], c = { id: 'raid' + Math.round(G.t), x, z, rot: along ? (dir > 0 ? PI / 2 : -PI / 2) : (dir > 0 ? 0 : PI), q: L2[(RND() * L2.length) | 0], w: 4, bat: 1, fuel: 4 + ((RND() * 6) | 0), hp: 70, bandit: 1 };
    G.cars[c.id] = c; RAID = { kind, c, v: 14, dir, along, st: 'go', crew: [], t: 0 };
  } else {
    const a0 = RND() * 6.28, sx = p.x + Math.cos(a0) * 75, sz = p.z + Math.sin(a0) * 75, side = (RND() - .5) * 40, ex = p.x - Math.cos(a0) * 75 + Math.sin(a0) * side, ez = p.z - Math.sin(a0) * 75 - Math.cos(a0) * side;
    const n = 2 + (RND() < .45 ? 1 : 0), horses = [];
    for (let k = 0; k < n; k++) { const A = mkAnimal('cavallo'); if (!A.mix) { scene.remove(A.g); return; } const ox = (k - (n - 1) / 2) * 2.2; A.x = sx + Math.sin(a0) * ox - Math.cos(a0) * k * 1.5; A.z = sz - Math.cos(a0) * ox - Math.sin(a0) * k * 1.5; A.rot = Math.atan2(ex - sx, ez - sz); A.y = 0; A.ox = ox; scene.add(A.g); horses.push(A); }
    RAID = { kind, horses, tx: ex, tz: ez, st: 'go', crew: [], t: 0, v: 8.5 };
  }
  const n = RAID.kind === 'car' ? 2 + (RND() < .4 ? 1 : 0) : RAID.horses.length, id0 = 'rd' + Math.round(G.t);
  for (let k = 0; k < n; k++) {
    const H = RAID.horses && RAID.horses[k], x = H ? H.x : RAID.c.x, z = H ? H.z : RAID.c.z;
    const nn = spawnNpc({ id: id0 + k, chunk: 'tr', type: 'bandit', name: BANDIT_NAMES[(RND() * BANDIT_NAMES.length) | 0], x, z, hx: x, hz: z, weapon: RND() < .5 ? 'chiodata' : 'mazza' }); if (!nn) continue;
    nn.raid = 1; if (H) { nn.mount = H; H.rider = nn; } else { nn.ride = 1; nn.c.g.visible = false; } RAID.crew.push(nn);
  }
}
function raidHome(n) { if (!RAID) return n; if (RAID.kind === 'car') return RAID.c; return RAID.horses.find(h => h.rider === n || (!h.rider && !h.gone)) || RAID.horses[0]; }
function raidBoard(n) { if (RAID.kind === 'car') { n.ride = 1; n.c.g.visible = false; n.lab.style.display = 'none'; } else { const H = raidHome(n); if (H.rider && H.rider !== n) return; H.rider = n; n.mount = H; } }
function raidDismount(n) { const H = n.mount; if (!H) return; n.mount = null; n.x = H.x + Math.cos(H.rot) * 1.2; n.z = H.z - Math.sin(H.rot) * 1.2; H.rider = null; }
function raidEnd(keepCar) {
  if (!RAID) return;
  for (const n of RAID.crew) if (npcs.includes(n) && (n.ride || n.mount || Math.hypot(n.x - G.p.x, n.z - G.p.z) > 40)) removeNpc(n); else { n.raid = 0; n.ride = 0; n.mount = null; n.c.g.visible = true; }
  if (RAID.kind === 'car' && !keepCar) { const m = CARM_.get(RAID.c.id); if (m) scene.remove(m); CARM_.delete(RAID.c.id); delete G.cars[RAID.c.id]; }
  if (RAID.horses) for (const H of RAID.horses) scene.remove(H.g);
  SFX.farEngine && SFX.farEngine(0, 0); RAID = null;
}
function raidTick(dt) {
  // un raid rimasto a metà in un salvataggio: l'auto dei banditi sparisce
  if (!RAID) { for (const c of Object.values(G.cars || {})) if (c.bandit) { const m = CARM_.get(c.id); if (m) scene.remove(m); CARM_.delete(c.id); delete G.cars[c.id]; } return; }
  const p = G.p, R = RAID; R.t += dt; const crew = raidCrew(), hidden = S.hiddenNow;
  const pos = R.kind === 'car' ? R.c : R.horses[0], d = Math.hypot(pos.x - p.x, pos.z - p.z);
  if (d > 140 || R.t > 300 || S.dead) return raidEnd();
  if (R.st === 'go') {
    // ti vedono? arrivano dritti verso di te
    if (d < (nightW > .5 ? 22 : 34) && !S.inside && !hidden && !S.drive) { R.st = 'chase'; floater(pos.x, 2.8, pos.z, '!', '#ff6a5a'); toast(R.kind === 'car' ? '🚗 Un\'auto di banditi ti ha visto e sta arrivando!' : '🐎 Banditi a cavallo ti hanno visto!', '#ff6a5a'); SENSE.ping(pos.x, pos.z, 'passi', 2); }
  }
  if (R.kind === 'car') {
    const c = R.c; let goal = null;
    if (R.st === 'chase') { const fx = Math.sin(c.rot), fz = Math.cos(c.rot), ahead = (p.x - c.x) * fx + (p.z - c.z) * fz; goal = ahead - 6; if (goal <= .3) { R.st = 'stop'; R.v = 0; dismountCar(); } }
    if (R.st === 'go') { R.v = Math.min(15, R.v + dt * 4); const fx = Math.sin(c.rot), fz = Math.cos(c.rot); if ((c.x - p.x) * fx + (c.z - p.z) * fz > 70) return raidEnd(); }
    if (R.st === 'chase') R.v = Math.max(2, Math.min(15, goal * 1.4));
    if (R.st === 'leave') { R.v = Math.min(16, R.v + dt * 5); const fx = Math.sin(c.rot), fz = Math.cos(c.rot); if (d > 70 && (c.x - p.x) * fx + (c.z - p.z) * fz > 0) return raidEnd(); }
    if (R.st !== 'stop') { c.x += Math.sin(c.rot) * R.v * dt; c.z += Math.cos(c.rot) * R.v * dt; placeCarMesh(c);
      if (Math.hypot(c.x - p.x, c.z - p.z) < 2 && R.v > 4 && !S.inv) { const dmg = Math.round(R.v * 1.6); p.hp -= dmg; S.hurt = .4; SFX.hurt(); floater(p.x, 2.2, p.z, '-' + dmg, '#ff6a5a'); S.shake = .6; } }
    SFX.farEngine && !S.drive && SFX.farEngine(R.st === 'stop' ? 0 : .12 * Math.max(0, 1 - d / 60), R.v);
  } else {
    for (const H of R.horses) {
      let tx = R.tx + H.ox * .5, tz = R.tz, sp = R.v;
      if (R.st === 'chase') { tx = p.x + Math.cos(H.ox) * 1.5; tz = p.z + Math.sin(H.ox) * 1.5; const hd = Math.hypot(tx - H.x, tz - H.z); sp = hd > 7 ? 9 : 0; if (hd <= 7 && H.rider) { raidDismount(H.rider); H.stop = 1; } }
      if (R.st === 'stop' || H.stop) sp = 0;
      if (R.st === 'leave') { tx = H.x + Math.sin(H.rot) * 20; tz = H.z + Math.cos(H.rot) * 20; sp = H.rider || H.flee ? 9.5 : 0; if (!H.rider && !H.flee) H.rot += angDiff(Math.atan2(H.x - p.x, H.z - p.z), H.rot) * Math.min(1, dt * 3); }
      if (H.flee) { tx = H.x + (H.x - p.x); tz = H.z + (H.z - p.z); sp = 10; }
      const vx = tx - H.x, vz = tz - H.z, vd = Math.hypot(vx, vz); if (sp && vd > .5) { H.x += vx / vd * sp * dt; H.z += vz / vd * sp * dt; H.rot += angDiff(Math.atan2(vx, vz), H.rot) * Math.min(1, dt * 4); const e = { x: H.x, z: H.z }; collide(e, .6, true); H.x = e.x; H.z = e.z; }
      H.g.position.set(H.x, 0, H.z); H.g.rotation.y = H.rot; animalAnim(H, sp > 6 ? 'Gallop' : sp > 0 ? 'Walk' : 'Idle', dt);
      if (sp > 6 && Math.hypot(H.x - p.x, H.z - p.z) < 25 && RND() < dt * 3) SFX.step && SFX.step('grass', true);
    }
    if (R.st === 'chase' && R.horses.every(H => H.stop || !H.rider)) { R.st = 'stop'; for (const n of crew) { n.alert = true; n.sit = false; } }
    if (R.st === 'go' && Math.hypot(R.tx - R.horses[0].x, R.tz - R.horses[0].z) < 4) return raidEnd();
  }
  if (R.st === 'stop' || R.st === 'leave') {
    if (!crew.length) { // tutti a terra
      if (R.kind === 'car') { delete R.c.bandit; toast('🚗 I banditi sono a terra: la loro auto ora è tua!', '#9fe36a'); gainXP(20); RAID.crew = []; return raidEnd(true); }
      if (R.st !== 'leave') { R.st = 'leave'; for (const H of R.horses) { H.flee = 1; H.stop = 0; } }
      return;
    }
    if (R.st === 'stop' && crew.every(n => n.paid && (n.ride || n.mount))) { R.st = 'leave'; R.v = 0; if (R.horses) for (const H of R.horses) H.stop = 0; }
  }
}
function dismountCar() { const c = RAID.c, fx = Math.sin(c.rot), fz = Math.cos(c.rot); RAID.crew.forEach((n, k) => { if (!npcs.includes(n)) return; n.ride = 0; n.c.g.visible = true; const sd = (k % 2 ? 1 : -1) * 1.5; n.x = c.x + fz * sd - fx * (k > 1 ? 1.5 : 0); n.z = c.z - fx * sd - fz * (k > 1 ? 1.5 : 0); n.alert = true; n.rot = Math.atan2(G.p.x - n.x, G.p.z - n.z); }); floater(c.x, 2.6, c.z, 'SCRIIIC!', '#ffb48a'); }
/*</raid>*/
/*<car>*/
/* ================= VEICOLI: auto da riparare e guidare ================= */
const CARM_ = new Map(); // id -> mesh
const CAR_Q = ['q_Vehicle_Pickup', 'q_Vehicle_Sports', 'q_Vehicle_Truck'];
let carColList = [];
function carSpot(cx, cz) {
  const rX = roadX(cx, cz), rZ = roadZ(cx, cz); if (!(rX ^ rZ) || settlementAt(cx, cz)) return null; if (Math.abs(cx) + Math.abs(cz) <= 1) return null;
  const r = rng(hi(cx, cz, G.seed + 909)); if (r() > .11) return null;
  const side = r() < .5 ? -1 : 1, a = (r() - .5) * 18, ox = cx * CS, oz = cz * CS;
  const x = rX ? ox + a : ox + side * 4.2, z = rX ? oz + side * 4.2 : oz + a, rot = (rX ? PI / 2 : 0) + (r() < .5 ? PI : 0) + (r() - .5) * .3;
  if (r() < .28) return { id: 'car' + cx + ',' + cz, x, z, rot, moto: 1, q: 'moto', col: ['#c0322a', '#2a2a30', '#2f5fa8', '#e8a020'][(r() * 4) | 0], w: Math.max(0, 2 - ((r() * 2.6) | 0)), bat: r() < .4 ? 1 : 0, fuel: r() < .5 ? (r() * 5) | 0 : 0, hp: 60 + ((r() * 40) | 0) };
  return { id: 'car' + cx + ',' + cz, x, z, rot, q: (() => { const L2 = [...CAR_Q, ...N_CARS.filter(n => n !== 'n_car_Cop'), ...V_CARS.filter(n => PROPS[n])]; return L2[(r() * L2.length) | 0]; })(), w: Math.max(0, 4 - ((r() * 4.5) | 0)), bat: r() < .3 ? 1 : 0, fuel: r() < .4 ? (r() * 8) | 0 : 0, hp: 60 + ((r() * 40) | 0) };
}
function busSpot() { const t = ATLAS.TOWNS.find(q => q.n === 'Borgo Sole'); return { x: (t.cx + 1) * CS, z: t.cz * CS + 4.6 }; }
function boatSpot() { const f = ATLAS.FACT.find(q => q.k === 'porto'); for (let d = 1; d < 40; d++) { const cx = f.cx + d, cz = f.cz; if (ATLAS.tk(cx, cz) === 'sea') return { x: cx * CS - CS / 2 + 2.2, z: cz * CS, cx, cz }; } return null; }
function ensureSpecialVehicles() { G.cars = G.cars || {}; if (!G.cars.bus && PROPS.v_Bus) { const b = busSpot(); G.cars.bus = { id: 'bus', bus: 1, q: 'v_Bus', x: b.x, z: b.z, rot: PI / 2, w: 2, bat: 0, fuel: 0, hp: 35 }; }
  if (!G.cars.barca && PROPS['w_boat-fishing-small']) { const b = boatSpot(); if (b) G.cars.barca = { id: 'barca', boat: 1, q: 'w_boat-fishing-small', x: b.x, z: b.z, rot: PI / 2, w: 4, bat: 1, fuel: 99, hp: 100 }; } }
function moveCommunity(bus) {
  const ox = G.com.x, oz = G.com.z, nx = bus.x + Math.cos(bus.rot) * 5, nz = bus.z - Math.sin(bus.rot) * 5;
  cineLines([['', 'Caricate sull\'autobus tutto quello che serve: coperte, attrezzi, la bandiera.', 3.2], ['', 'Il motore tossisce, poi parte. Qualcuno canta. Per un\'ora, nessuno pensa agli zombie.', 3.4], ['Lia', 'Casa nuova. Speriamo che duri.']], () => {
    G.com.x = nx; G.com.z = nz; const fl = builds.find(b => b.k === 'bandiera'); if (fl) { fl.x = nx; fl.z = nz; if (fl.mesh) fl.mesh.position.set(nx, fl.mesh.position.y, nz); const gb = G.builds.find(b => b.id === fl.id); if (gb) { gb.x = nx; gb.z = nz; } }
    for (const n of comMembers()) { n.x = nx + (RND() - .5) * 4; n.z = nz + (RND() - .5) * 4; }
    syncBuilds(); toast('🚌 La comunità si è trasferita. Le costruzioni vecchie restano dove sono, finché non le smonti tu.', '#9fd67a'); save(); });
}
function ensureStoryCar() { G.cars = G.cars || {}; if (!G.cars.storia) G.cars.storia = { id: 'storia', x: LIACAR.x, z: LIACAR.z, rot: LIACAR.rot, q: TOON ? 'n_car_NormalCar2' : 'q_Vehicle_Sports', w: 3, bat: 1, fuel: 0, hp: 90 }; }
function motoGeo(col) { // moto cartoon fatta a mano: davanti verso +X
  const ps = [], w = r => [part(Cy(.34, .34, .16, 14), '#1c1c1e', 0, 0, 0, PI / 2), part(Cy(.17, .17, .18, 10), '#9a9aa0', 0, 0, 0, PI / 2)];
  for (const x of [-.72, .78]) for (const p2 of w()) { p2.translate(x, .34, 0); ps.push(p2); }
  ps.push(part(Bx(1.1, .14, .16), '#3a3a3e', 0, .5, 0, 0, 0, .12), part(Bx(.62, .3, .36), col, .22, .78, 0, 0, 0, -.08), part(Bx(.6, .12, .3), '#1a1a1a', -.32, .86, 0), part(Bx(.34, .32, .3), '#55555a', -.05, .5, 0),
    part(Bx(.08, .62, .08), '#9a9aa0', .66, .62, -.1, 0, 0, -.35), part(Bx(.08, .62, .08), '#9a9aa0', .66, .62, .1, 0, 0, -.35), part(Bx(.07, .07, .62), '#2a2a2a', .62, 1.02, 0), part(Bx(.12, .14, .2), '#fff3c0', .82, .88, 0),
    part(Bx(.46, .1, .2), col, .78, .7, 0, 0, 0, -.3), part(Bx(.42, .1, .2), col, -.7, .7, 0, 0, 0, .25), part(Cy(.05, .05, .6, 8), '#b8b8be', -.45, .42, .2, 0, 0, PI / 2 - .1), part(Bx(.1, .08, .14), '#c81a12', -.92, .76, 0));
  return merge(ps);
}
function carMesh(c) {
  let m = CARM_.get(c.id); if (m) return m;
  if (c.moto) { const g2 = new T.Group(), mm = new T.Mesh(motoGeo(c.col || '#c0322a'), VM); mm.castShadow = true; mm.receiveShadow = true; g2.add(mm); scene.add(g2); CARM_.set(c.id, g2); return g2; }
  const g = new T.Group(), pm = PROPS[c.q] && (c.boat ? propInst(c.q, 1.9, 4.2) : propInst(c.q, c.bus ? 2.6 : 2.1, c.bus ? 9 : c.q.includes('Truck') ? 5.2 : 4.6));
  if (pm) { pm.rotation.y = PI / 2; pm.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.add(pm); } else g.add(new T.Mesh(GEO.car[0], CARM));
  scene.add(g); CARM_.set(c.id, g); return g;
}
function placeCarMesh(c) { const g = carMesh(c); if (c.moto) { const miss = 2 - (c.w || 0), lean = S.drive === c ? clamp(-(c.steer || 0) * Math.min(1, Math.abs(c.v || 0) / 8) * .35, -.35, .35) : .28 + miss * .15; g.position.set(c.x, -.08 * miss, c.z); g.rotation.set(lean, c.rot - PI / 2, 0, 'YXZ'); return; } const miss = 4 - (c.w || 0); g.position.set(c.x, -.06 * miss, c.z); g.rotation.set(miss ? .03 * miss : 0, c.rot - PI / 2, miss > 2 ? .05 : 0); if (c.hp <= 0 && !c.smk) c.smk = 1; }
const WN = c => c.moto ? 2 : 4, FMAX = c => c.moto ? 10 : 30;
const carReady = c => c.boat || (c.w >= WN(c) && c.bat && c.fuel > 0 && c.hp > 0);
function carMissing(c) { if (c.boat) return []; const m = [], N = WN(c); if (c.w < N) m.push((N - c.w) + (N - c.w > 1 ? ' ruote' : ' ruota')); if (!c.bat) m.push('la batteria'); if (c.fuel <= 0) m.push('benzina'); if (c.hp <= 0) m.push('un motore funzionante'); return m; }
function carMenu(c) {
  if (c.boat) { sysDlg('⛵ Barca da pesca', 'Si va solo sull\'acqua', 'Una barca della Lega del Porto, col motore che ancora gira. Con questa raggiungi l\'Isola del Faro e la costa.', [['⛵ Sali a bordo', () => { dlgClose(); startDrive(c); }], ['Chiudi', dlgClose]]); return; }
  const cs = [`Ruote ${c.w}/${WN(c)}`, `Batteria ${c.bat ? '✔' : '✗'}`, `Benzina ${Math.round(c.fuel)}/${FMAX(c)} L`, `Motore ${Math.max(0, Math.round(c.hp))}%`].join(' · ');
  const miss = carMissing(c), lic = hasBook('patente');
  const ops = [];
  if (c.w < WN(c) && count('ruota')) ops.push(['🛞 Monta una ruota', () => { take('ruota', 1); c.w++; SFX.craft(); placeCarMesh(c); save(); carMenu(c); }]);
  if (!c.bat && count('batteria')) ops.push(['🔋 Monta la batteria', () => { take('batteria', 1); c.bat = 1; SFX.craft(); save(); carMenu(c); }]);
  if (c.fuel < FMAX(c) - 1 && count('tanica')) ops.push(['⛽ Versa una tanica (+10 L)', () => { take('tanica', 1); addItem('tanicav', 1); c.fuel = Math.min(FMAX(c), c.fuel + 10); SFX.drink(); save(); carMenu(c); }]);
  if (c.fuel >= 10 && count('tanicav') && !S.drive) ops.push(['🛢️ Travasa benzina (-10 L)', () => { take('tanicav', 1); if (addItem('tanica', 1)) { addItem('tanicav', 1); toast('Zaino pieno', '#ff6a5a'); return; } c.fuel -= 10; SFX.drink(); save(); carMenu(c); }]);
  if (c.w > 0 && !S.drive) ops.push(['🛞 Smonta una ruota', () => { if (addItem('ruota', 1)) { toast('Zaino pieno', '#ff6a5a'); return; } c.w--; SFX.craft(); placeCarMesh(c); save(); carMenu(c); }]);
  if (c.bat && !S.drive) ops.push(['🔋 Smonta la batteria', () => { if (addItem('batteria', 1)) { toast('Zaino pieno', '#ff6a5a'); return; } c.bat = 0; SFX.craft(); save(); carMenu(c); }]);
  if (c.hp < 100 && count('metallo') >= 3) ops.push(['🔧 Ripara il motore (3 rottami)', () => { take('metallo', 3); c.hp = Math.min(100, Math.max(0, c.hp) + 40); SFX.craft(); save(); carMenu(c); }]);
  if (c.bus && G.com && carReady(c) && hasBook('patente')) { const dd = Math.hypot(c.x - G.com.x, c.z - G.com.z); if (dd > 150) ops.push(['🚌 Trasferisci qui la comunità', () => { dlgClose(); moveCommunity(c); }]); }
  if (!c.moto) ops.push(['🧰 Bagagliaio', () => { dlgClose(); G.cont['trunk' + c.id] = G.cont['trunk' + c.id] || []; openContainer({ id: 'trunk' + c.id, k: 'auto', x: c.x, z: c.z, title: 'Bagagliaio' }, 10); }]);
  const why = !lic ? 'Ti serve il libro «La patente»' : miss.length ? 'Mancano: ' + miss.join(', ') : '';
  ops.push([why ? '🔑 ' + why : '🔑 Mettila in moto', () => { if (why) return; dlgClose(); startDrive(c); }, why ? 'dim' : '']);
  ops.push(['Chiudi', dlgClose]);
  sysDlg(c.bus ? '🚌 Autobus' : c.moto ? '🏍️ Moto' : '🚗 Auto', c.bus ? 'Un vecchio autobus di linea: con questo sposti tutta la comunità' : c.id === 'storia' ? 'L\'auto di Lia' : c.moto ? 'Veloce e leggera, ma se cadi ti fai male' : 'Abbandonata sul bordo della strada', cs, ops);
}
function startDrive(c) {
  S.drive = c; c.v = 0; S.yaw = c.rot + PI; hero.g.visible = !!c.moto || !!c.boat; document.body.classList.add('driving'); SFX.engine && SFX.engine(true, 0); toast('In marcia! Joystick su/giù per accelerare e frenare, a destra/sinistra per sterzare', '#9fd67a');
  if (G.mode === 'storia' && c.id === 'storia') SF().drove = 1; S.engT = 0;
}
function exitCar() {
  const c = S.drive; if (!c) return; S.drive = null; c.v = 0; hero.g.visible = true; document.body.classList.remove('driving'); SFX.engine && SFX.engine(false, 0);
  const sx = Math.cos(c.rot), sz = -Math.sin(c.rot), od = c.moto ? 1 : c.bus ? 2.6 : 2.1; let px = c.x + sx * od, pz = c.z + sz * od; if (blockedAt(px, pz, .4)) { px = c.x - sx * od; pz = c.z - sz * od; }
  if (c.boat) { let best = null; for (let r = 1.5; r < 9 && !best; r += .75) for (let a = 0; a < 6.28 && !best; a += .4) { const qx = c.x + Math.sin(a) * r, qz = c.z + Math.cos(a) * r; if (!ATLAS.wet(Math.round(qx / CS), Math.round(qz / CS)) && !blockedAt(qx, qz, .4)) best = [qx, qz]; } if (!best) { S.drive = c; c.v = 0; hero.g.visible = false; document.body.classList.add('driving'); toast('Avvicinati alla riva per scendere', '#c9c0aa'); return; } px = best[0]; pz = best[1]; }
  G.p.x = px; G.p.z = pz; for (const n of followers()) { n.ride = 0; n.c.g.visible = true; n.x = px + (RND() - .5) * 2; n.z = pz + (RND() - .5) * 2; }
  save();
}
function driveTick(dt, jx, jy) {
  const c = S.drive, p = G.p, road = onRoad(c.x, c.z), vmax = c.boat ? 9 : c.moto ? (road ? 19 : 10) : c.bus ? (road ? 11 : 6) : road ? 15 : 8.5; c.steer = jx;
  let acc = -jy; if (c.fuel <= 0 || c.hp <= 0) { acc = 0; if (!S.tipFuel) { S.tipFuel = 1; tipNote(c.hp <= 0 ? 'Il motore è morto' : 'Benzina finita!', '#ff6a5a'); } } else S.tipFuel = 0;
  c.v += acc * (acc * c.v < 0 ? 22 : c.moto ? 13 : 9) * dt; c.v -= c.v * (Math.abs(acc) < .1 ? 1.4 : .25) * dt; c.v = clamp(c.v, c.moto ? -2.5 : -5, vmax);
  if (Math.abs(c.v) < .05 && Math.abs(acc) < .1) c.v = 0;
  c.rot -= jx * dt * (c.moto ? 2.9 : 2.3) * clamp(Math.abs(c.v) / 5, 0, 1) * Math.sign(c.v || 1);
  const ox = c.x, oz = c.z; c.x += Math.sin(c.rot) * c.v * dt; c.z += Math.cos(c.rot) * c.v * dt;
  if (c.boat) { const fx = c.x + Math.sin(c.rot) * 2.2 * Math.sign(c.v || 1), fz = c.z + Math.cos(c.rot) * 1.6 * Math.sign(c.v || 1); if (!ATLAS.wet(Math.round(fx / CS), Math.round(fz / CS))) { c.x = ox; c.z = oz; c.v *= -.2; if (!S.tipShore || S.tipShore < G.t) { S.tipShore = G.t + 8; toast('Sei a riva: tocca il veicolo per scendere', '#c9c0aa'); } } c.fuel = 99; }
  const e = { x: c.x, z: c.z }; if (!c.boat) collide(e, c.moto ? .7 : c.bus ? 1.5 : 1.25, false); const push = Math.hypot(e.x - c.x, e.z - c.z);
  if (push > .02) { c.x = e.x; c.z = e.z; if (Math.abs(c.v) > 4) { c.hp -= Math.abs(c.v) * 1.2; if (c.moto) { const dm = Math.round(Math.abs(c.v) * 1.6 * takenMul()); p.hp -= dm; S.hurt = .4; floater(p.x, 2.4, p.z, '-' + dm, '#ff6a5a'); } S.shake = Math.min(1, .25 + Math.abs(c.v) * .04); SFX.hit(true); floater(c.x, 2, c.z, 'CRASH', '#ff6a5a'); } c.v *= -.25; }
  c.fuel = Math.max(0, c.fuel - Math.hypot(c.x - ox, c.z - oz) * (c.moto ? .008 : .018));
  // investire gli zombie
  if (Math.abs(c.v) > 3.5) for (const z of zs.slice()) { const d = Math.hypot(z.x - c.x, z.z - c.z); if (d < 1.9) { const dmg = Math.abs(c.v) * 7; z.hp -= dmg; floater(z.x, 2.3, z.z, String(Math.round(dmg)), '#ffd36a'); blood(z.x, z.z); const ux = (z.x - c.x) / (d || 1), uz = (z.z - c.z) / (d || 1); z.x += ux * 1.6; z.z += uz * 1.6; c.v *= .8; c.hp -= 1.5; S.shake = Math.max(S.shake || 0, .35); S.hitstop = .05; SFX.hit(true); if (z.hp <= 0) killZombie(z, true); else { z.state = 'chase'; z.stun = .8; } } }
  p.x = c.x; p.z = c.z; p.rot = c.rot;
  if (Math.abs(c.v) > 1) S.yaw = lerpAngle(S.yaw, c.rot + PI, Math.min(1, dt * 1.6));
  S.engT -= dt; if (S.engT <= 0) { S.engT = .7; noise(c.x, c.z, (6 + Math.abs(c.v)) * 1.1, false); }
  SFX.engine && SFX.engine(true, Math.abs(c.v));
  for (const n of followers()) { n.ride = 1; n.c.g.visible = false; n.x = c.x; n.z = c.z; }
}
function carTick(dt) {
  if (!G) return; G.cars = G.cars || {}; if (G.mode === 'storia' && G.story && G.story.ch >= 1) ensureStoryCar(); if (ASSETS.extra) ensureSpecialVehicles();
  S.carT = (S.carT || 0) - dt;
  if (S.carT <= 0) {
    S.carT = 1; const pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS);
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const sp = carSpot(pcx + i, pcz + j); if (sp && !G.cars[sp.id]) G.cars[sp.id] = sp; }
    carColList = [];
    for (const c of Object.values(G.cars)) { const d = Math.hypot(c.x - G.p.x, c.z - G.p.z); if (d < 95) { placeCarMesh(c); if (S.drive !== c) { const fx = Math.sin(c.rot), fz = Math.cos(c.rot); if (c.boat) carColList.push({ t: 'c', x: c.x, z: c.z, r: .9, car: c }); else if (c.bus) { const fx = Math.sin(c.rot), fz = Math.cos(c.rot); for (const k of [-3, -1, 1, 3]) carColList.push({ t: 'c', x: c.x + fx * k, z: c.z + fz * k, r: 1.3, car: c }); } else if (c.moto) carColList.push({ t: 'c', x: c.x, z: c.z, r: .55, car: c }); else carColList.push({ t: 'c', x: c.x + fx * 1.05, z: c.z + fz * 1.05, r: 1.05, car: c }, { t: 'c', x: c.x - fx * 1.05, z: c.z - fz * 1.05, r: 1.05, car: c }); } } else if (CARM_.has(c.id)) { scene.remove(CARM_.get(c.id)); CARM_.delete(c.id); } }
    const sc = G.cars.storia; if (sc && Math.hypot(sc.x - G.p.x, sc.z - G.p.z) < 9 && G.mode === 'storia') SF().carSeen = 1;
  }
  if (S.drive) placeCarMesh(S.drive);
}
const carCols = () => carColList;
function nearCar() { let best = null, bd = 3.2; for (const c of Object.values(G.cars || {})) { const d = Math.hypot(c.x - G.p.x, c.z - G.p.z); if (d < bd) { bd = d; best = c; } } return best; }
function clearCars() { document.body.classList.remove('driving'); for (const g of CARM_.values()) scene.remove(g); CARM_.clear(); carColList = []; }

/* ================= PIÙ SODDISFAZIONE NEI COLPI ================= */
function juiceHit(dmg, kill, big) {
  S.shake = Math.max(S.shake || 0, Math.min(.75, .18 + dmg / 55) + (kill ? .2 : 0) + (big ? .35 : 0));
  if (dmg >= 16 || kill) S.hitstop = Math.max(S.hitstop || 0, kill ? (big ? .25 : .11) : .08);
}
// i corpi colpiti forte volano indietro
function corpseFly(dt) { for (const cp of corpses) { const z = cp.z, v = z.flyV; if (!v) continue; const e = { x: z.m.g.position.x + v[0] * dt, z: z.m.g.position.z + v[1] * dt }; collide(e, .3, true); z.m.g.position.x = e.x; z.m.g.position.z = e.z; cp.c.x = cp.c.ix = e.x; cp.c.z = cp.c.iz = e.z; v[0] *= Math.pow(.02, dt); v[1] *= Math.pow(.02, dt); if (Math.hypot(v[0], v[1]) < .2) z.flyV = null; } }
function killBurst(x, z) { for (let i = 0; i < 8; i++) floater(x + (RND() - .5) * 1.1, .8 + RND() * 1.4, z + (RND() - .5) * 1.1, RND() < .5 ? '●' : '•', RND() < .5 ? '#a8201a' : '#7a120e'); }
/*</car>*/
/*<house>*/
/* ================= CASE: giardini, barricate, casa sicura ================= */
// giardino attorno alle case grandi: recinzione, capanno, altalena, cuccia, siepi…
function houseYard(kind, W, D, X0, X1, Z0, Z1, gaps, full, cols, dr, trim, ch, wx, wz, id, conts, propsIn) {
  const front = gaps.find(g => g.ext && g.z > 0), fx = front ? front.x : 0, pz = kind === 'campagna' ? 2.6 : 0;
  const FZ = Z1 + 1.5 + pz, BZ = Z0 - 4.2, LX = X0 - 2.4, RX = X1 + 2.4, wood = '#e8e0d0', post = '#d8d0c0';
  const box = (w, h, d, col, x, y, z, rx = 0, ry = 0, rz = 0) => full.add('vm', part(Bx(w, h, d), col, x, y, z, rx, ry, rz));
  const pl = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => full.add('planks', tpart(1.2, Bx(w, h, d), '#ffffff', x, y, z, rx, ry, rz));
  const colB = (x, z, hw, hd) => cols.push({ t: 'b', x: wx(x), z: wz(z), hw, hd });
  const fenceCol = dr() < .5 ? wood : '#8a6a46', picket = (a, b, fixed, ax, gap) => {
    for (let v = a; v <= b + .01; v += .38) { if (gap && v > gap[0] && v < gap[1]) continue; box(.08, .9, .05, fenceCol, ax === 'x' ? v : fixed, .45, ax === 'x' ? fixed : v); }
    const segs = gap ? [[a, gap[0]], [gap[1], b]] : [[a, b]];
    for (const [p, q] of segs) { if (q - p < .2) continue; const c = (p + q) / 2, L = q - p; for (const y of [.3, .7]) box(ax === 'x' ? L : .05, .07, ax === 'x' ? .05 : L, fenceCol, ax === 'x' ? c : fixed, y, ax === 'x' ? fixed : c); cols.push({ t: 'b', x: wx(ax === 'x' ? c : fixed), z: wz(ax === 'x' ? fixed : c), hw: ax === 'x' ? L / 2 : .1, hd: ax === 'x' ? .1 : L / 2, low: 1 }); }
  };
  picket(LX, RX, FZ, 'x', [fx - 1, fx + 1]); picket(LX, RX, BZ, 'x'); picket(BZ, FZ, LX, 'z'); picket(BZ, FZ, RX, 'z');
  // vialetto
  full.add('concrete', tpart(1.5, Bx(1.4, .04, FZ - Z1 + .1), '#c8c0b0', fx, .02, (Z1 + FZ) / 2));
  // portico per la casa di campagna
  if (kind === 'campagna') { const pw = W * .72; pl(pw, .14, 2.4, -W * .1, .07, Z1 + 1.2); for (const sx of [-1, 1]) for (const sz of [Z1 + 2.3]) { pl(.16, 2.5, .16, -W * .1 + sx * (pw / 2 - .1), 1.25, sz); colB(-W * .1 + sx * (pw / 2 - .1), sz, .12, .12); } box(pw + .3, .1, 2.8, '#5a4a3a', -W * .1, 2.55, Z1 + 1.3, -.12, 0, 0); for (let i = 0; i < 2; i++) box(.6, .5, .6, '#7a5a3a', -W * .1 + (i ? 1.4 : -1.4), .3, Z1 + 1.4); }
  // oggetti del giardino dietro casa
  const spots = [[LX + 1.6, BZ + 1.6], [RX - 1.6, BZ + 1.6], [(X0 + X1) / 2, BZ + 1.4]];
  const yardCrate = (x, z, t, k2) => { if (dr() < .45) return; const cid = id + '/y' + conts.length, cm = crateMesh(t, !!G.cont[cid]); cm.position.set(x, 0, z); cm.rotation.y = dr() * .6 - .3; propsIn.push(cm); colB(x, z, .5, .4); conts.push({ id: cid, k: k2, x: wx(x), z: wz(z), ix: wx(x), iz: wz(z + 1) , crate: cm }); };
  const pickK = () => ['capanno', 'altalena', 'cuccia', 'orto', 'stendino', 'barbecue', 'fienile'][(dr() * 7) | 0];
  for (const [x, z] of spots) {
    if (dr() < .25) continue; let k = pickK(); if (k === 'fienile' && kind !== 'campagna') k = 'capanno';
    if (k === 'capanno') { pl(2, 2, 1.8, x, 1, z + .1); box(2.3, .12, 2.1, '#5a5a58', x, 2.1, z + .1, .1, 0, 0); box(.7, 1.6, .05, '#4a3a2a', x, .8, z + 1.02); colB(x, z + .1, 1, .9); yardCrate(x + 1.6, z + .3, 'g', 'cg'); }
    else if (k === 'fienile') { box(3.4, 2.8, 3, '#a83a2a', x, 1.4, z); full.add('vm', part(Cy(1.8, 1.8, 3.2, 3), '#5a3a2a', x, 3.4, z, PI / 2, 0, 0, 1, 1, .55)); box(1.4, 2, .05, '#f0e8d8', x, 1, z + 1.51); colB(x, z, 1.7, 1.5); yardCrate(x + 2.35, z + .6, 'v', 'fattoria'); }
    else if (k === 'altalena') { for (const sx of [-1, 1]) { box(.08, 2.2, .08, '#c83a2a', x + sx * 1, 1.05, z - .5, .25, 0, 0); box(.08, 2.2, .08, '#c83a2a', x + sx * 1, 1.05, z + .5, -.25, 0, 0); } box(2.2, .08, .08, '#c83a2a', x, 2.1, z); for (const sx of [-.45, .45]) { box(.02, 1.5, .02, '#8a8a8a', x + sx - .15, 1.3, z); box(.02, 1.5, .02, '#8a8a8a', x + sx + .15, 1.3, z); box(.45, .05, .25, '#3a6aa8', x + sx, .55, z, 0, 0, sx > 0 ? .15 : 0); } colB(x, z, 1.1, .6); }
    else if (k === 'cuccia') { box(1, .8, 1.1, '#9a6a3a', x, .4, z); full.add('vm', part(Cy(.75, .75, 1.2, 3), '#6a3a22', x, 1, z, PI / 2, 0, 0, 1, 1, .5)); box(.4, .5, .05, '#1a1410', x, .3, z + .56); colB(x, z, .55, .6); }
    else if (k === 'orto') { box(2.4, .25, 1.4, '#7a5434', x, .12, z); for (let i = 0; i < 6; i++) full.add('vm', part(Ic(.16 + dr() * .08), dr() < .5 ? '#5aa83a' : '#7ab84a', x - .9 + (i % 3) * .9, .38, z - .3 + (i >> 1 & 1) * .6)); colB(x, z, 1.2, .7); }
    else if (k === 'stendino') { for (const sx of [-1.2, 1.2]) box(.06, 1.8, .06, '#9a9a96', x + sx, .9, z); box(2.4, .015, .015, '#e8e0d0', x, 1.75, z); for (let i = 0; i < 4; i++) box(.4, .55, .02, ['#c83a2a', '#3a6aa8', '#e8e0d0', '#d8b040'][i], x - .9 + i * .6, 1.45, z, 0, 0, (dr() - .5) * .1); colB(x - 1.2, z, .1, .1); colB(x + 1.2, z, .1, .1); }
    else if (k === 'barbecue') { full.add('vm', part(Cy(.4, .3, .5, 10), '#2a2a2a', x, .85, z)); for (let i = 0; i < 3; i++) box(.05, .7, .05, '#2a2a2a', x + Math.cos(i * 2.1) * .3, .35, z + Math.sin(i * 2.1) * .3); colB(x, z, .4, .4); }
  }
  // siepi lungo i lati e bidoni davanti
  for (const sx of [LX + .5, RX - .5]) for (let z = BZ + 4.5; z < FZ - 1.2; z += 1.1) if (dr() < .55) full.add('vm', part(Ic(.48 + dr() * .15), dr() < .5 ? '#4a8a3a' : '#5a9a42', sx, .42, z, 0, dr() * 3, 0, 1, .85, 1));
  if (dr() < .7) { const bx = fx + (dr() < .5 ? -1 : 1) * 2.2; for (let i = 0; i < 2; i++) { box(.55, .9, .55, i ? '#3a6a3a' : '#3a3a42', bx + i * .65, .45, FZ - .5); } colB(bx + .3, FZ - .5, .6, .3); }
}

/* --- barricate sulle finestre e porte rinforzate --- */
const barrHp = w => G.barr && G.barr[w.id] != null ? G.barr[w.id] : w.pre ? 60 : w.sealed ? 80 : 0;
function barrMesh(ch, w) {
  ch.barrM = ch.barrM || {}; if (ch.barrM[w.id]) return;
  const ax = w.ax === 'x', ps = []; for (let i = 0; i < 3; i++) { const y = 1.25 + i * .3; ps.push(tpart(1.2, Bx(ax ? w.ww + .4 : .1, .17, ax ? .1 : w.ww + .4), '#c8b08a', 0, y, 0, ax ? 0 : (i - 1) * .12, 0, ax ? (i - 1) * .12 : 0)); }
  const g = merge(ps), m = new T.Mesh(g, TM.planks || VM); const sg = ax ? Math.sign(w.oz - w.z) : Math.sign(w.ox - w.x); m.position.set(w.x + (ax ? 0 : sg * .17), 0, w.z + (ax ? sg * .17 : 0)); m.castShadow = true; ch.group.add(m); ch.disp.push(g); ch.barrM[w.id] = m;
}
function dropBarrMesh(w) { for (const ch of chunks.values()) if (ch.barrM && ch.barrM[w.id]) { ch.group.remove(ch.barrM[w.id]); delete ch.barrM[w.id]; } }
function houseOf(w) { for (const ch of chunks.values()) for (const h of ch.houses) if (h.wins && h.wins.includes(w)) return [ch, h]; return [null, null]; }
function syncBarr() { for (const ch of chunks.values()) for (const h of ch.houses) for (const w of h.wins || []) if (((G.barr && G.barr[w.id] > 0) || (w.sealed && !(G.barr && G.barr[w.id] != null))) && !w.pre) barrMesh(ch, w); }
function nearWin(p, r = 1.5) { let best = null, bd = r; for (const ch of chunks.values()) { if (Math.abs(ch.ox - p.x) > CS || Math.abs(ch.oz - p.z) > CS) continue; for (const h of ch.houses) for (const w of h.wins || []) { const d = Math.min(Math.hypot(w.ix - p.x, w.iz - p.z), Math.hypot(w.ox - p.x, w.oz - p.z)); if (d < bd) { bd = d; best = w; } } } return best; }
function nearDoorGap(p) { for (const ch of chunks.values()) { if (Math.abs(ch.ox - p.x) > CS || Math.abs(ch.oz - p.z) > CS) continue; for (const h of ch.houses) { if (!h.kind) continue; for (const d of h.doors) { const mx = (d.ox + d.ix) / 2, mz = (d.oz + d.iz) / 2; if (Math.hypot(mx - p.x, mz - p.z) < 1.7 && !builds.some(b => b.k === 'porta' && Math.hypot(b.x - mx, b.z - mz) < 1.2)) return { x: mx, z: mz, rot: Math.abs(d.ox - d.ix) > Math.abs(d.oz - d.iz) ? 1 : 0, h }; } } } return null; }
function barricadeWin(w) {
  if (count('legno') < 2 || count('chiodi') < 2) { toast('Servono 2 legno e 2 chiodi', '#ff6a5a'); return; }
  take('legno', 2); take('chiodi', 2); G.barr = G.barr || {}; G.barr[w.id] = 100; const [ch] = houseOf(w); if (ch && !w.pre) barrMesh(ch, w); SFX.build(); gainXP(2, w.x, w.z); noise(w.x, w.z, 6, false); save();
}
function repairWin(w) { if (!count('legno')) { toast('Serve 1 legno', '#ff6a5a'); return; } take('legno', 1); G.barr = G.barr || {}; G.barr[w.id] = 100; SFX.build(); save(); }
function barricadeDoor(dg) {
  if (count('legno') < 2 || count('chiodi') < 2) { toast('Servono 2 legno e 2 chiodi', '#ff6a5a'); return; }
  take('legno', 2); take('chiodi', 2); addBuild({ id: G.bid++, k: 'porta', x: dg.x, z: dg.z, rot: dg.rot, hp: PIECES.porta.hp, gt: G.t }); syncBuilds(); SFX.build(); gainXP(3, dg.x, dg.z); toast('Porta rinforzata: tu passi, loro no', '#9fd67a'); save();
}
/* barricare tutta la casa in un colpo: dalla porta d'ingresso vedi il conto totale, il personaggio lavora qualche secondo e la casa si chiude */
function barrNeeds(h) { const doors = h.doors.filter(d => { const mx = (d.ox + d.ix) / 2, mz = (d.oz + d.iz) / 2; return !builds.some(b => b.k === 'porta' && Math.hypot(b.x - mx, b.z - mz) < 1.3); }), wins = (h.wins || []).filter(w => barrHp(w) <= 0); const n = doors.length + wins.length; return { doors, wins, n, legno: doors.length * 2 + wins.length, chiodi: doors.length * 2 + wins.length }; }
function barrHouseDlg(dg) {
  const h = dg.h, N = barrNeeds(h); if (!N.n) { barricadeDoor(dg); return; }
  const hl = count('legno'), hc = count('chiodi'), ok = hl >= N.legno && hc >= N.chiodi, one = hl >= 2 && hc >= 2;
  const bed = (h.beds && h.beds.length) || builds.some(b => b.k === 'letto' && Math.abs(b.x - h.x) < h.hw && Math.abs(b.z - h.z) < h.hd);
  const parts = []; if (N.doors.length) parts.push(N.doors.length + (N.doors.length > 1 ? ' porte' : ' porta')); if (N.wins.length) parts.push(N.wins.length + (N.wins.length > 1 ? ' finestre' : ' finestra'));
  const txt = `Da chiudere: ${parts.join(' e ')}.\nServono ${N.legno} legno (ne hai ${hl}) e ${N.chiodi} chiodi (ne hai ${hc}).${ok ? '' : '\nNon ti basta il materiale per tutta la casa.'}${bed ? '\nC\'è un letto: una volta chiusa ci puoi dormire.' : '\nQui non c\'è un letto: portane uno per dormirci.'}`;
  const ops = []; if (ok) ops.push(['🔨 Barrica tutta la casa', () => { dlgClose(); startBarrHouse(h, N); }]); if (one) ops.push(['🚪 Solo questa porta (2 legno, 2 chiodi)', () => { dlgClose(); barricadeDoor(dg); }]); ops.push(['Lascia stare', () => dlgClose()]);
  sysDlg('🔨 Barrica la casa', ok ? 'Hai tutto' : 'Materiale insufficiente', txt, ops);
}
function startBarrHouse(h, N) { face(h.x, h.z); S.search = { c: { barrH: h, need: N, id: 'barrH', k: 'barrH', x: G.p.x, z: G.p.z, ix: G.p.x, iz: G.p.z, pts: [...N.doors.map(d => [(d.ox + d.ix) / 2, (d.oz + d.iz) / 2]), ...N.wins.map(w => [w.ox, w.oz])] }, t: 0, dur: Math.min(9, 2.5 + N.n * .45), nt: 0 }; toast('Inchiodi assi su porte e finestre… resta qui', '#c9c0aa'); }
function finishBarrHouse(c) {
  const h = c.barrH, N = barrNeeds(h); if (count('legno') < N.legno || count('chiodi') < N.chiodi) { toast('Ti manca il materiale', '#ff6a5a'); return; }
  take('legno', N.legno); take('chiodi', N.chiodi); G.barr = G.barr || {};
  for (const w of N.wins) { G.barr[w.id] = 100; const [ch] = houseOf(w); if (ch && !w.pre) barrMesh(ch, w); SPLAT.play('smoke', w.ox, 1.3, w.oz, 2.4, '#c9c2b4'); }
  for (const d of N.doors) { const mx = (d.ox + d.ix) / 2, mz = (d.oz + d.iz) / 2; addBuild({ id: G.bid++, k: 'porta', x: mx, z: mz, rot: Math.abs(d.ox - d.ix) > Math.abs(d.oz - d.iz) ? 1 : 0, hp: PIECES.porta.hp, gt: G.t }); SPLAT.play('smoke', d.ox, 1.3, d.oz, 2.6, '#c9c2b4'); }
  syncBuilds(); SFX.build(); gainXP(3 * N.n, h.x, h.z); S.shake = Math.max(S.shake || 0, .15); S.hT = 0; toast('Casa barricata: tu passi, loro no', '#9fd67a'); save();
}
// gli zombie entrano dalle finestre senza barricate, o le prendono a pugni
function houseTick(dt) {
  const p = G.p, H = houseAt(p.x, p.z);
  S.hT = (S.hT || 0) - dt;
  if (H && H.wins) for (const z of zs) {
    if (z.state !== 'chase' || z.d > 14) continue; let w = null, bd = 1.5; for (const q of H.wins) { const d = Math.hypot(q.ox - z.x, q.oz - z.z); if (d < bd) { bd = d; w = q; } } if (!w) { z.winT = 0; continue; }
    const hp = barrHp(w);
    if (hp > 0) { z.winT = (z.winT || 0) + dt; G.barr = G.barr || {}; G.barr[w.id] = hp - dt * 9 * (z.T ? z.T.bd || 1 : 1); if (z.winT > .9) { z.winT = 0; SENSE.ping(w.x, w.z, 'colpi', 1.5); SFX.hit(false); floater(w.x, 1.8, w.z, 'BANG', '#ffb48a'); } if (G.barr[w.id] <= 0) { G.barr[w.id] = 0; w.pre = false; dropBarrMesh(w); toast('Una barricata ha ceduto!', '#ff6a5a'); S.shake = Math.max(S.shake || 0, .35); } }
    else { z.winT = (z.winT || 0) + dt; if (z.winT > 1.6) { z.winT = 0; z.x = w.ix; z.z = w.iz; SENSE.ping(w.x, w.z, 'colpi', 2.5); SFX.hit(true); floater(w.x, 1.8, w.z, 'CRASH!', '#ff6a5a'); S.shake = Math.max(S.shake || 0, .4); if (!S.tipWin) { S.tipWin = 1; tipNote('Entrano dalle finestre! Barricale con legno e chiodi', '#ffb48a'); } } }
  }
  if (S.hT > 0) return; S.hT = 2; syncBarr();
  // casa sicura: tutte le porte rinforzate, tutte le finestre barricate, un letto dentro
  if (H && H.kind && !(G.safeH && G.safeH[H.id])) {
    const doorsOk = H.doors.every(d => builds.some(b => b.k === 'porta' && Math.hypot(b.x - (d.ox + d.ix) / 2, b.z - (d.oz + d.iz) / 2) < 1.3)), winsOk = H.wins.every(w => barrHp(w) > 0), bed = (H.beds && H.beds.length > 0) || builds.some(b => b.k === 'letto' && Math.abs(b.x - H.x) < H.hw && Math.abs(b.z - H.z) < H.hd);
    if (doorsOk && winsOk && bed) { G.safeH = G.safeH || {}; G.safeH[H.id] = { x: H.x, z: H.z }; SFX.levelup(); gainXP(40, p.x, p.z); sysDlg('🏠 Casa sicura!', 'Porte rinforzate, finestre sbarrate, un letto', 'Questa casa ora è tua. Gli zombie dovranno sfondare le barricate per entrare: tienile riparate. La trovi segnata sulla mappa.', [['Ottimo', dlgClose]]); save(); }
    else if (!S.tipSafe && (doorsOk || bed || H.wins.some(w => G.barr && G.barr[w.id] > 0))) { S.tipSafe = 1; const miss = []; if (!doorsOk) miss.push('rinforzare le porte'); if (!winsOk) miss.push('barricare ' + H.wins.filter(w => barrHp(w) <= 0).length + ' finestre'); if (!bed) miss.push('un letto'); toast('Per renderla una casa sicura: ' + miss.join(', '), '#c9c0aa'); }
  }
}
/*</house>*/
/*<sense>*/
/* ================= SENTIRE E VEDERE: effetti sonori visualizzati + visuale dentro casa ================= */
const SENSE = (() => {
  const box = document.createElement('div'); box.id = 'sndFx'; document.body.appendChild(box);
  const pool = [], live = new Map(); let scanT = 0, key = 0;
  const IC = { zpassi: ['👣', '#ff7a6a'], zcorsa: ['👣', '#ff3a2a'], passi: ['👣', '#f2ead6'], spari: ['🔫', '#ffd36a'], grido: ['😱', '#ff6a5a'], verso: ['🧟', '#b9d68a'], colpi: ['💥', '#ffb48a'], allarme: ['🚨', '#ff6a5a'], cane: ['🐕', '#ffb48a'], orda: ['🧟', '#ff3a2a'] };
  function ping(x, z, k, life, id) { live.set(id || ('p' + (key++)), { x, z, k, t: life || 2.2, l: life || 2.2 }); }
  const hidOut = (x, z) => { const h = S.inside; return !!h && (Math.abs(x - h.x) > h.hw + .2 || Math.abs(z - h.z) > h.hd + .2); };
  function scan() {
    const p = G.p;
    for (const z of zs) { if (z.hp <= 0) continue; const d = Math.hypot(z.x - p.x, z.z - p.z); const mv = z.state === 'chase' || z.state === 'wander' || z.state === 'inv' || z.state === 'migr';
      if (mv && d < (z.state === 'chase' ? 30 : 22) * (G.sneakEar || 1)) { z.sid = z.sid || ('z' + (key++)); ping(z.x, z.z, z.state === 'chase' ? 'zcorsa' : 'zpassi', .45, z.sid); } }
    for (const n of npcs) { if (n.follow || n.down) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d > 4 && d < 30 && (n.travel || isFoe(n))) { n.sid = n.sid || ('n' + (key++)); ping(n.x, n.z, 'passi', .45, n.sid); } }
    for (const a of ans) if (a.k === 'cane' && a.state === 'chase' && a.hp > 0) { a.sid = a.sid || ('a' + (key++)); ping(a.x, a.z, 'cane', .45, a.sid); }
    if (G.migr && Math.hypot(G.migr.x - p.x, G.migr.z - p.z) < 140) ping(G.migr.x, G.migr.z, 'orda', .45, 'migr');
  }
  function tick(dt) {
    const on = SET.sndfx !== false && G && !S.intro && !S.dead; box.hidden = !on; if (!on) { live.clear(); return; }
    if ((scanT -= dt) <= 0) { scanT = .25; scan(); }
    const p = G.p, cy = Math.cos(camYaw), sy = Math.sin(camYaw), [px, py] = toScreen(p.x, 1, p.z);
    const W = innerWidth, H = innerHeight, rx = Math.min(W * .42, 190), ry = Math.min(H * .34, 230);
    const shown = [];
    for (const [k, s] of live) { s.t -= dt; if (s.t <= 0) { live.delete(k); continue; }
      const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz); if (d < 2.5) continue;
      const [sx, sy2, front] = toScreen(s.x, 1, s.z), onS = front && sx > 30 && sx < W - 30 && sy2 > 90 && sy2 < H - 120;
      if (onS && !hidOut(s.x, s.z) && d < 26) continue;
      shown.push({ s, d, a: Math.atan2(dx * sy + dz * cy, dx * cy - dz * sy) });
    }
    shown.sort((a, b) => a.d - b.d); shown.length = Math.min(shown.length, 10);
    while (pool.length < shown.length) { const e = document.createElement('div'); e.className = 'snd'; e.innerHTML = '<i></i><b></b>'; box.appendChild(e); pool.push(e); }
    pool.forEach((e, i) => { const o = shown[i]; if (!o) { e.style.display = 'none'; return; } const s = o.s, ic = IC[s.k] || IC.passi;
      const near = Math.max(0, 1 - o.d / 45), x = px + Math.cos(o.a) * rx, y = Math.max(110, Math.min(H - 195, py + Math.sin(o.a) * ry)), sc = .75 + near * .6, al = Math.min(1, s.t / Math.min(.4, s.l)) * (.45 + near * .55);
      e.style.display = ''; e.style.opacity = al.toFixed(2); e.style.transform = `translate(${x | 0}px,${y | 0}px) translate(-50%,-50%) scale(${sc.toFixed(2)})`;
      if (e.dataset.k !== s.k) { e.dataset.k = s.k; e.firstChild.textContent = ic[0]; e.style.setProperty('--c', ic[1]); }
      e.lastChild.style.transform = `rotate(${(o.a * 180 / PI).toFixed(0)}deg)`; });
  }
  /* dentro casa: zoom sulla casa, fuori buio; si vede fuori solo da porte e finestre aperte */
  const shM = new T.MeshBasicMaterial({ color: '#05070b', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, side: T.DoubleSide });
  let shroud = null, shH = null, shSig = '', shA = 0; const SHY = 2.3;
  function buildShroud(h) {
    const L = 6.5, F = 2.2, x0 = h.x - h.hw, x1 = h.x + h.hw, z0 = h.z - h.hd, z1 = h.z + h.hd;
    const opens = []; // aperture: [lato, centro, mezza larghezza]
    for (const w of h.wins || []) { if (barrHp(w) > 0) continue; const side = Math.abs(w.z - z0) < .6 ? 'n' : Math.abs(w.z - z1) < .6 ? 's' : Math.abs(w.x - x0) < .6 ? 'w' : Math.abs(w.x - x1) < .6 ? 'e' : null; if (side) opens.push([side, side === 'n' || side === 's' ? w.x : w.z, (w.ww || 1.2) / 2]); }
    for (const d of h.doors || []) { const mx = (d.ix + d.ox) / 2, mz = (d.iz + d.oz) / 2; if (builds.some(b => b.k === 'porta' && Math.hypot(b.x - mx, b.z - mz) < 1.4)) continue; const side = Math.abs(mz - z0) < 1 ? 'n' : Math.abs(mz - z1) < 1 ? 's' : Math.abs(mx - x0) < 1 ? 'w' : Math.abs(mx - x1) < 1 ? 'e' : null; if (side) opens.push([side, side === 'n' || side === 's' ? mx : mz, .75]); }
    // perimetro in senso orario (vista dall'alto, piano x/-z): n (z0) da x0 a x1, e (x1) da z0 a z1, s (z1) da x1 a x0, w (x0) da z1 a z0
    const pts = [], E = { n: [x0, x1, 1], e: [z0, z1, 1], s: [x1, x0, -1], w: [z1, z0, -1] };
    const P = (side, u, out) => side === 'n' ? [u, z0 - out] : side === 's' ? [u, z1 + out] : side === 'w' ? [x0 - out, u] : [x1 + out, u];
    for (const side of ['n', 'e', 's', 'w']) { const [a, b, dir] = E[side], lo = Math.min(a, b) + .05, hi = Math.max(a, b) - .05;
      let os = opens.filter(o => o[0] === side).map(o => [Math.max(lo, o[1] - o[2]), Math.min(hi, o[1] + o[2])]).sort((p, q) => dir * (p[0] - q[0]));
      const mg = []; for (const o of os.sort((p, q) => p[0] - q[0])) { const l = mg[mg.length - 1]; if (l && o[0] - F * 2 < l[1]) l[1] = Math.max(l[1], o[1]); else mg.push([o[0], o[1]]); }
      if (dir < 0) mg.reverse();
      pts.push(P(side, a, 0));
      for (const [u0, u1] of mg) { const s0 = dir > 0 ? u0 : u1, s1 = dir > 0 ? u1 : u0; pts.push(P(side, s0, 0), P(side, Math.max(lo, Math.min(hi, s0 - dir * F)), L), P(side, Math.max(lo, Math.min(hi, s1 + dir * F)), L), P(side, s1, 0)); }
    }
    const sh = new T.Shape(); sh.moveTo(h.x - 90, h.z - 90); sh.lineTo(h.x + 90, h.z - 90); sh.lineTo(h.x + 90, h.z + 90); sh.lineTo(h.x - 90, h.z + 90); sh.closePath();
    const hole = new T.Path(); pts.forEach((q, i) => i ? hole.lineTo(q[0], q[1]) : hole.moveTo(q[0], q[1])); hole.closePath(); sh.holes.push(hole);
    const g = new T.ShapeGeometry(sh); g.rotateX(PI / 2); // shape (x,y) -> mondo (x, 0, y)
    const m = new T.Mesh(g, shM); m.renderOrder = 6; m.frustumCulled = false; return m;
  }
  function houseView(dt) {
    const h = S.inside && !S.drive ? S.inside : null;
    shA = lerp(shA, 0, Math.min(1, dt * 4)); // ora il buio fuori lo fa interiorCull shM.opacity = shA;
    if (h) { const sig = h.id + '|' + (h.wins || []).map(w => barrHp(w) > 0 ? 1 : 0).join('') + '|' + builds.filter(b => b.k === 'porta').length;
      if (sig !== shSig || h !== shH) { if (shroud) { scene.remove(shroud); shroud.geometry.dispose(); } shroud = buildShroud(h); scene.add(shroud); shSig = sig; shH = h; } }
    if (shroud) { shroud.visible = shA > .02; const hh = shH || h, ddx = cam.position.x - (hh ? hh.x : G.p.x), ddz = cam.position.z - (hh ? hh.z : G.p.z), kk = SHY / Math.max(3, cam.position.y); shroud.position.set(ddx * kk, SHY, ddz * kk); if (!shroud.visible && !h) { scene.remove(shroud); shroud.geometry.dispose(); shroud = null; shH = null; shSig = ''; } }
  }
  return { ping, tick, houseView, hidOut };
})();
/*</sense>*/
/*<lia>*/
/* ================= LIA: la prima compagna della storia ================= */
// Tommaso l'ha mandata a cercarti. Ti insegna a sopravvivere e ti segue senza chiedere cibo. Muore solo per una scelta, alla fine dell'atto 2.
const liaN = () => npcs.find(n => n.lia);
const LIA_TIPS = [
  ['bottiglia', () => !SF().drink && count('acqua') > 0 && G.t - (SF().liaT0 || 0) > 15, 'Hai una bottiglia d\'acqua nello zaino: bevila adesso, prima di tutto il resto.'],
  ['acqua', () => !SF().drink && !count('acqua') && G.t - (SF().liaT0 || 0) > 25, 'Hai la gola secca, si vede. Laghi, pozzi o le casse verdi nelle case: prima l\'acqua, poi il resto.'],
  ['legno', () => SF().drink && count('legno') < 3 && cntB('falo') === 0, 'Ci serve legno. Avvicinati a un albero e colpiscilo: anche a mani nude qualche ramo viene giù.'],
  ['falo', () => count('legno') >= 3 && cntB('falo') === 0, 'Con un po\' di legno e pietre facciamo un falò: apri lo zaino, scheda Base. Il fuoco tiene lontani i cani e cuoce la carne.'],
  ['banco', () => cntB('falo') > 0 && cntB('banco') === 0, 'Adesso un banco da lavoro, sempre dalla scheda Base. Senza, non costruisci niente di serio.'],
  ['letto', () => cntB('banco') > 0 && cntB('letto') === 0, 'Ultima cosa prima del buio: un letto. Dormire ti fa saltare la notte, e se ti succede qualcosa ti svegli lì.'],
  ['zombie', () => zs.some(z => z.hp > 0 && Math.hypot(z.x - G.p.x, z.z - G.p.z) < 14), 'Zombie. Premi Furtivo e arrivagli alle spalle: se non ti vede, il primo colpo fa molto più male.'],
  ['sera', () => (G.t % CYC) > 240 * DK && (G.t % CYC) < 290 * DK, 'Il cielo si sta arrossando. Fra poco è notte, e di notte escono in tanti. Prepara una torcia o stai vicino al fuoco.'],
  ['luce', () => nightW > .5, 'Il fuoco ci scalda, ma la luce li attira da lontano. Per dormire tranquilli serve una casa: dalla porta d\'ingresso la puoi barricare tutta.'],
  ['sbarrata', () => !S.inside && (() => { for (const ch of chunks.values()) for (const h of ch.houses) if (h.sealed && Math.hypot(h.x - G.p.x, h.z - G.p.z) < 12) return true; return false; })(), 'Assi sulla porta: ci vuole un piede di porco. Fa rumore, ma lì dentro nessuno ha ancora rubato niente.'],
  ['libro', () => Object.keys(G.books || {}).length > 0, 'Un libro! Ti sembrerà strano, ma è quello che ti salverà la vita: ogni libro ti insegna qualcosa di nuovo.']
];
const LIA_TALK = [
  'Io? Ero alla Rocca anch\'io. Ho detto al Capo davanti a tutti che le sue tasse erano un furto. Il giorno dopo ero fuori, come te.',
  'Tommaso mi porta da mangiare di nascosto, ogni tanto. Ieri mi ha detto: "Stanno per cacciare uno che non sa nemmeno accendere un fuoco. Guardalo tu." Eccomi.',
  'Sai una cosa? Da quando sono qui fuori parlo solo da sola. È bello sentire un\'altra voce, per una volta.',
  'Prima di tutto questo facevo l\'infermiera, all\'ospedale di Varena. Adesso curo te. Non è così diverso, sai?', 'Ho una sorella, Sara. È scappata al Porto Vecchio coi pescatori. E io ho una vecchia auto ferma in un garage, qui a Ripalta. Un giorno la raggiungo.',
  'Non guardarmi così… mi fai arrossire. Va bene, va bene: anche a me piace stare con te.'
];
// cosa manca per costruire qualcosa, detto a parole
function missTxt(c) { const NM = { legno: 'legno', pietra: 'pietre', stoffa: 'stoffa', chiodi: 'chiodi', metallo: 'metallo' }, m = Object.entries(c).filter(([k, q]) => count(k) < q).map(([k, q]) => (q - count(k)) + ' ' + (NM[k] || IT[k].n.toLowerCase())); return m.length ? m.join(' e ') : ''; }
const WHERE = { legno: 'dagli alberi', pietra: 'dai sassi grandi', stoffa: 'nelle casse verdi grandi delle case', chiodi: 'nelle casse verdi grandi e nelle ferramenta', metallo: 'nelle auto e nei garage' };
function liaAdvice(o) {
  if (!o) return 'Per ora niente: tira il fiato. Esplora, fruga le case e tieni pieni cibo e acqua.';
  const t = o.t, piece = t.includes('falò') ? 'falo' : t.includes('banco') ? 'banco' : t.includes('letto') ? 'letto' : t.includes('cassa') ? 'cassa' : null;
  if (t.startsWith('Bevi')) return count('acqua') ? 'Hai una bottiglia nello zaino: aprilo e bevila. Subito, prima di tutto il resto.' : 'Ci serve acqua: casse verdi nelle case, pozzi o un lago. Ti ho segnato il posto più vicino con la stella.';
  if (piece) { const ms = missTxt(PIECES[piece].c), first = Object.entries(PIECES[piece].c).find(([k, q]) => count(k) < q);
    if (!ms) return 'Hai tutto quello che serve: apri lo zaino, scheda Base, e costruiscilo qui vicino.';
    return `Ci mancano ancora ${ms}. ${first ? first[0][0].toUpperCase() + first[0].slice(1) + ' lo trovi ' + (WHERE[first[0]] || 'in giro') + '.' : ''} Segui la stella.`; }
  if (t.startsWith('Sopravvivi')) return 'Stanotte niente eroismi. Una casa con porte e finestre sbarrate è il posto più sicuro; il fuoco scalda, ma la luce li attira. Tieni pronta una torcia.';
  return 'Adesso: ' + t.toLowerCase() + '. Un passo alla volta, la stella ti indica dove andare.';
}
/*<hint>*/
/* ================= MISSIONI: riquadro da toccare e consigli a due livelli ================= */
const HINTS = {
  'Passa la notte al fuoco con Lia': ['Quando fa buio, resta vicino al falò: voglio parlarti.', 'Aspetta la sera accanto al tuo falò, oppure prova a dormire nel letto: ti raggiungo al fuoco.'],
  'Qualcuno bussa: decidi cosa fare': ['Ho un brutto presentimento per stanotte. Tieniti pronto.', 'Succede subito dopo la chiacchierata al fuoco: resta al rifugio col buio e deciderai tu se aprire la porta.'],
  'Guarda l\'auto di Lia': ['La mia macchina è in un garage di Ripalta, qui vicino.', 'È sulla strada principale di Ripalta, un po\' a ovest del centro. Segui la stella finché la vedi.'],
  'Trova «La patente» nella scuola guida': ['C\'era un\'autoscuola appena fuori Ripalta, verso ovest. Il libro dovrebbe essere lì.', 'È a ovest di Ripalta, lungo la strada: un edificio con l\'insegna blu. È piena di zombie, ripulisci la zona prima di entrare.'],
  'Il ragazzo nascosto: decidi cosa fare': ['Dentro l\'autoscuola c\'è qualcuno. Vai a vedere.', 'Entra quando non ci sono più zombie vicini e avvicinati al bancone.'],
  'Trova una ruota': ['Le ruote si trovano nelle auto abbandonate e nelle officine.', 'Fruga i bagagliai delle auto sulle strade e le officine dei paesi. Le casse rosse le hanno più spesso.'],
  'Trova una tanica di benzina': ['Distributori e garage: lì trovi la benzina.', 'Cerca nei distributori lungo le strade e nei bagagliai delle auto. Una tanica basta per partire.'],
  'Il posto di blocco dei Corvi': ['I Corvi controllano le strade fuori dal paese. Prima o poi ci fermeranno.', 'Succede quando hai la ruota o la benzina e ti allontani da Ripalta. Puoi pagare (4 cibo e 3 acqua), combattere o trattare.'],
  'Monta i pezzi e metti in moto l\'auto di Lia': ['Torna alla mia macchina con i pezzi.', 'Tocca l\'auto: monti la ruota, versi la benzina e parti. Serve aver letto «La patente».'],
  'Fonda la comunità con Lia: pianta la bandiera': ['Ora ci serve una casa vera. Una bandiera, e la chiamiamo comunità.', 'Costruisci la Bandiera dalla scheda Base (6 legno, 3 stoffa) nel posto dove vuoi fondare la comunità.'],
  'Porta Lia alla Lega del Porto': ['Mia sorella è al Porto, sulla costa a est.', 'La base della Lega del Porto è a est, prima del mare. Segui la stella in auto: io vengo con te.'],
  'Parla con la capitana Greta': ['Al Porto comanda una donna, Greta.', 'Greta è dentro la base della Lega, vicino al cancello. Toccala per parlarle.'],
  'Prendi i medicinali all\'Ospedale San Lazzaro': ['L\'ospedale San Lazzaro è a Varena, verso nord.', 'È un dungeon da 3 stelle vicino a Varena. Dentro, una cassa rossa contiene i medicinali.'],
  'Decidi: i medicinali alla Lega o alla tua gente': ['Ora tocca a te decidere a chi vanno quelle medicine.', 'Torna da Greta con i medicinali nello zaino e parlale.'],
  'Di notte, parla con Tommaso al cancello della Rocca': ['Tommaso si fa vedere solo col buio.', 'Dopo il tramonto vai al cancello della Rocca e parla con la guardia: è lui.'],
  'Trova le 3 pagine del registro': ['Le pagine sono nascoste in tre posti diversi, intorno alla Rocca.', 'Sono in luoghi come torri, chiese, pozzi o campeggi vicino alla Rocca. La stella ti porta alla prossima.'],
  'Riporta le pagine a Tommaso': ['Tommaso aspetta le pagine.', 'Di notte, al cancello della Rocca, parla di nuovo con lui.'],
  'Chiedi aiuto: Guarnigione o Liberi di Varena': ['Da soli non ce la facciamo contro il Capo: ci servono alleati.', 'La Guarnigione è a nord-est, i Liberi di Varena in città, a Varena. Parla con uno di loro: ognuno vuole qualcosa in cambio.'],
  'Entra nella Cattedrale della Cenere': ['La Cenere vive nella Palude Morta, a ovest.', 'La Cattedrale della Cenere è un dungeon da 4 stelle nella palude. Porta armi, bende e cibo.'],
  'Raggiungi il fondo della cripta': ['Bisogna arrivare fino in fondo, dove c\'è la fossa.', 'Vai nel punto più lontano dall\'ingresso: è lì che tengono i prigionieri.'],
  'Entra nel Laboratorio Kronos': ['Il laboratorio è nel Bosco Nero, a nord-ovest.', 'È un dungeon da 5 stelle vicino alla base di Kronos, il più pericoloso. Preparati bene.'],
  'Trova i dati sulla cura': ['I dati sono da qualche parte nel laboratorio.', 'Apri le casse rosse dentro il laboratorio: una contiene il disco.'],
  'Decidi cosa fare dei dati': ['Chi avrà la cura avrà la valle. Pensaci bene.', 'La scelta arriva appena hai il disco nello zaino.'],
  'Raggiungi la Rocca': ['Torniamo alla Rocca. È ora.', 'Vai davanti al cancello della Rocca, al centro della valle.'],
  'Decidi come entrare': ['È il momento di scegliere come finirà.', 'La scelta arriva appena sei davanti alla Rocca.'],
  'Fermate l\'orda alla Rocca': ['Non fermarti adesso: abbattili tutti.', 'Uccidi gli zombie davanti al cancello, bruto compreso. Quando non ce ne sono più, è finita.']
};
function objHint(o) { if (!o) return [liaAdvice(null), null]; const h = HINTS[o.t]; if (h) return h; return [liaAdvice(o), null]; }
/* chi ti dà il consiglio: Lia se c'è, altrimenti un compagno, altrimenti è un pensiero di Kevin */
function adviser() { const L = typeof liaN === 'function' && liaN(); if (L) return { n: L, name: 'Lia' }; const f = (typeof followers === 'function' ? followers() : []).find(q => !q.hostile); if (f) return { n: f, name: f.name }; return { n: null, name: 'Kevin' }; }
function objTgt(o) { const f = o && (o.tgt || STORY_TGT[o.t]); try { return f ? f() : null; } catch (e) { return null; } }
function dirTxt(dx, dz) { const a = Math.atan2(dx, -dz), k = Math.round(((a + 2 * PI) % (2 * PI)) / (PI / 4)) % 8; return ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest'][k]; }
function curObj() { return (typeof favorObj === 'function' && favorObj()) || storyObj() || tutObj(); }
function missionPanel(more) {
  const o = curObj(); if (!o) { sysDlg('📖 Missioni', 'Nessuna missione attiva', 'Per ora sei libero: esplora, fruga le case e prepara la base.', [['Chiudi', dlgClose]]); return; }
  const C = storyOn() && storyObj() === o ? storyCh() : null; let txt = '';
  if (C) txt += C.obj.map(q => (q.chk() ? '✔ ' : q === o ? '➤ ' : '○ ') + q.t + (q === o && q.cnt && q.cnt() ? ' (' + q.cnt() + ')' : '')).join('\n') + '\n\n';
  const [h1, h2] = objHint(o), A = adviser(), who = A.name === 'Kevin' ? '💭 ' : '💬 ' + A.name + ': ';
  txt += who + (more && h2 ? h2 : h1);
  const t = objTgt(o); if (t && !S.cave) { const d = Math.hypot(t[0] - G.p.x, t[1] - G.p.z); txt += `\n\n📍 ${d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'} verso ${dirTxt(t[0] - G.p.x, t[1] - G.p.z)}`; }
  const ops = []; if (!more && h2) ops.push(['💡 Dimmi di più', () => { dlgClose(); missionPanel(true); }]); if (t && !S.cave) ops.push(['🗺️ Mostra sulla mappa', () => { dlgClose(); BMAP.open(t[0], t[1]); }]); ops.push(['Chiudi', dlgClose]);
  sysDlg('📖 ' + (C ? C.title.split(' · ').pop() : 'Missione'), C ? C.title.split(' · ')[0] + (C.act ? ' · Atto ' + C.act : '') : '', txt, ops);
  if (DLG && DLG.tw) { DLG.tw.i = DLG.tw.s.length; $('dText').textContent = DLG.tw.s; $('dlg').classList.add('done'); }
}
/* se resti bloccato a lungo sullo stesso obiettivo, un consiglio arriva da solo (una volta) */
function stuckTick() {
  if (!G || S.cineL || DLG) return; const o = curObj(); if (!o) return; G.stk = G.stk || {};
  if (G.stk.t !== o.t) { G.stk = { t: o.t, since: G.t, done: G.stk.doneL && G.stk.doneL[o.t] ? 1 : 0, doneL: G.stk.doneL || {} }; return; }
  if (G.stk.done || G.t - G.stk.since < CYC) return; G.stk.done = 1; G.stk.doneL[o.t] = 1;
  const [h1] = objHint(o), A = adviser(); if (A.name === 'Lia') liaSay(h1 + ' (Tocca la missione in alto per altri dettagli.)'); else toast((A.name === 'Kevin' ? '💭 ' : '💬 ' + A.name + ': ') + h1, '#ffc4d6');
}
/*</hint>*/
/* il diario degli appunti: il personaggio si segna le cose importanti che impara */
function note(k, t, who) { if (!G) return; G.notes = G.notes || []; if (G.notes.some(n => n.k === k)) return; G.notes.unshift({ k, t, w: who || '', d: Math.floor(G.t / CYC) + 1 }); if (G.notes.length > 60) G.notes.length = 60; if (!G.noteTip) { G.noteTip = 1; setTimeout(() => toast('📝 L\'hai annotato nel diario: lo ritrovi in Zaino → Diario', '#e8dcc0'), 2600); } }
function tipNote(t, c) { toast(t, c); note(t.slice(0, 28), t.replace(/^\S*\s/, m => /[a-zA-Z]/.test(m) ? m : ''), ''); }
function liaSay(t, k) { toast('💬 Lia: ' + t, '#ffc4d6'); SFX.click && SFX.click(); note(k || t.slice(0, 24), t, 'Lia'); }
function spawnLia(near) {
  const a = (G.p.rot || 0) + PI * .6, x = G.p.x + Math.sin(a) * (near ? 2 : 9), z = G.p.z + Math.cos(a) * (near ? 2 : 9);
  const n = spawnNpc({ id: 'lia', chunk: 'follow', type: 'civ', name: 'Lia', kind: FN && ASSETS.chars.lia3d && ASSETS.clips.p_idle ? 'lia3d' : 'q_Characters_Lis', x, z, lia: 1, inv: [{ id: 'bende', n: 2 }], hp: 100, max: 100 });
  if (!n) return null; joinParty(n); n.lia = 1; n.max = 100; n.hp = 100; liaScarf(n); saveFollowers(); return n;
}
function liaMeet() {
  const n = spawnLia(false); if (!n) return; SF().liaMet = 1; SF().liaT0 = G.t;
  setTimeout(() => { if (!G || !liaN()) return; n.rot = Math.atan2(G.p.x - n.x, G.p.z - n.z);
    dlgShow(n, 'Ehi, tu! Ti hanno appena buttato fuori, eh? Benvenuto nel club.\nMi chiamo Lia. Prima notte qua fuori? Ci sono passata anch\'io… e da sola è stata un inferno.\nSeguimi, ti insegno quello che serve. Il cibo per ora non chiedertelo: mi arrangio.', [
      { t: 'Perché mi aiuti?', f: () => dlgShow(n, 'Diciamo che un amico in comune mi ha chiesto di tenerti d\'occhio. E poi… hai una faccia simpatica. Andiamo.', [{ t: 'Andiamo', f: dlgClose }]) },
      { t: 'Va bene, ti seguo', f: () => { dlgClose(); liaSay('Prima di tutto: trova qualcosa da bere.'); } }]);
  }, 1400);
}
function liaMenu(n) {
  const o = storyObj(), st = SF();
  dlgShow(n, st.liaFire ? 'Sono qui. Non vado da nessuna parte.' : ['Dimmi.', 'Sì?', 'Tutto bene?'][(G.t | 0) % 3], [
    { t: 'Cosa devo fare adesso?', f: () => { const [a, b] = objHint(o); note('consiglio_' + (o ? o.t : 'x'), a, 'Lia'); dlgShow(n, a, [...(b ? [{ t: '💡 Dimmi di più', f: () => { note('consiglio2_' + o.t, b, 'Lia'); dlgShow(n, b, [{ t: 'Ok', f: dlgClose }]); } }] : []), { t: 'Ok', f: dlgClose }]); } },
    { t: (st.liaTalk || 0) < LIA_TALK.length ? 'Raccontami di te' : 'Raccontami ancora di te', f: () => { const i = Math.min(LIA_TALK.length - 1, st.liaTalk || 0); st.liaTalk = i + 1; if (i >= 2) floater(n.x, 2.5, n.z, '❤', '#ff7aa8'); dlgShow(n, LIA_TALK[i], [{ t: i === LIA_TALK.length - 2 ? 'Anche a me piace stare con te' : 'Grazie, Lia', f: () => { if (i === LIA_TALK.length - 2) { st.liaTalk = LIA_TALK.length; floater(n.x, 2.6, n.z, '❤', '#ff7aa8'); dlgShow(n, LIA_TALK[LIA_TALK.length - 1], [{ t: '…', f: dlgClose }]); } else dlgClose(); } }]); } },
    { t: 'Zaino di Lia', f: () => followerMenu(n) },
    { t: 'Chiudi', f: dlgClose }]);
}
/* --- scene con i sottotitoli (il gioco si ferma) --- */
function cineLines(lines, onEnd, fn) { S.cineL = { lines, i: -1, t: 0, onEnd, fn, a: camYaw + .9 }; document.body.classList.add('cine'); $('cine').hidden = false; $('cSkip').hidden = true; S.paused = true; }
function cineTick(dt) {
  const C = S.cineL; if (!C) return; C.t -= dt;
  if (C.t <= 0) { C.i++; const L2 = C.lines[C.i]; if (!L2) { S.cineL = null; $('cSub').hidden = true; $('cine').hidden = true; $('cSkip').hidden = false; document.body.classList.remove('cine'); S.paused = false; C.onEnd && C.onEnd(); return; }
    $('cSp').textContent = L2[0]; $('cTx').textContent = L2[1]; $('cSub').hidden = false; babble(C.fn && C.fn.name === L2[0] ? C.fn : L2[0], L2[1]); C.t = L2[2] || Math.max(2.6, L2[1].length * .055); if (L2[3]) L2[3](); }
}
/* --- la notte al fuoco --- */
function liaFire(n, onEnd) {
  { const oe = onEnd; n.pose = 'sittalk'; S.heroAct = { n: 'sit', t: 999 }; onEnd = () => { n.pose = null; S.heroAct = null; oe && oe(); }; }
  SF().liaFire = 1; const f = builds.find(b => b.k === 'falo' && Math.hypot(b.x - G.p.x, b.z - G.p.z) < 30); if (f) { n.x = f.x + 1.2; n.z = f.z + .6; G.p.x = f.x - 1.2; G.p.z = f.z + .6; n.rot = Math.atan2(G.p.x - n.x, G.p.z - n.z); G.p.rot = Math.atan2(n.x - G.p.x, n.z - G.p.z); }
  cineLines([
    ['Lia', 'Senti come scoppietta il fuoco. È l\'unico rumore buono rimasto al mondo.'],
    ['Tu', 'Prima mi hai detto che Tommaso ti ha mandato da me. Perché proprio io?'],
    ['Lia', 'Non lo so. Forse perché qualcuno doveva farlo. O forse ci ha visto lungo.'],
    ['Tu', 'Sono contento che l\'abbia fatto.'],
    ['Lia', 'Anch\'io. Davvero.', 3, () => floater(n.x, 2.6, n.z, '❤', '#ff7aa8')],
    ['', 'Lia appoggia la testa sulla tua spalla. Per qualche minuto, il mondo non è finito.', 4.2],
    ['Lia', 'Dormi un po\'. Faccio io il primo turno di guardia.']
  ], onEnd, n);
}
/* --- la fine del capitolo 1 --- */
function liaDeath() {
  const n = liaN(); if (!n) { SF().liaDead = 1; return; }
  S.liaEv = { t: 0, n, zz: [] }; liaSay('Arrivano! Tanti! Stammi vicino!');
  for (let i = 0; i < 4; i++) { const a = RND() * 6.28, z2 = spawnZombie(G.p.x + Math.sin(a) * 13, G.p.z + Math.cos(a) * 13, 'chase'); if (z2) S.liaEv.zz.push(z2); }
}
function liaBite() {
  const E = S.liaEv, n = E.n; E.bit = true;
  const z0 = E.zz.find(z => z.hp > 0) || zs[0]; if (z0) { z0.x = n.x + .8; z0.z = n.z + .4; }
  SFX.scream && SFX.scream(4, 0); SFX.hurt(); floater(n.x, 2.4, n.z, 'NO!', '#ff6a5a');
  for (const z of zs.slice()) if (Math.hypot(z.x - n.x, z.z - n.z) < 25) killZombie(z, false);
  n.follow = false; n.down = 999; playA(n.c, 'die', .2, true);
  G.p.rot = Math.atan2(n.x - G.p.x, n.z - G.p.z);
  cineLines([
    ['', 'Uno di loro ti salta alle spalle. Lia si mette in mezzo.', 3.4],
    ['Lia', 'Ahh… mi ha preso. Al braccio.'],
    ['Tu', 'No. No, no, no. Ti fascio, troveremo qualcosa…'],
    ['Lia', 'Lo sai anche tu cosa vuol dire un morso. Ho visto come finisce.'],
    ['Lia', 'Ascoltami bene. Tommaso ti cercherà, di notte, al cancello. Lui sa la verità sul Capo.'],
    ['Lia', 'E non restare solo, va bene? Promettimelo.'],
    ['Tu', 'Te lo prometto.'],
    ['Lia', 'Sono felice di averti incontrato. Anche solo per un giorno.', 4],
    ['', 'Lia chiude gli occhi. Le togli il braccialetto di cuoio e la seppellisci sotto un albero.', 4.5]
  ], () => {
    const gx = n.x, gz = n.z, it = []; for (const k of [bagT(n), bagP(n)]) { for (const s of G.cont[k] || []) if (s) it.push(s); delete G.cont[k]; } if (dropBag(gx + 1, gz + .5, it)) toast('Le cose che portava Lia sono nel suo zaino, accanto alla tomba', '#ffc4d6'); removeNpc(n); saveFollowers(); SF().liaDead = 1; SF().liaGrave = { x: gx, z: gz }; S.liaEv = null; liaGrave();
    addItem('braccialetto', 1); toast('Hai il braccialetto di Lia', '#ffc4d6'); save();
  }, n);
}
function liaScarf(n) { // una sciarpa rossa: così Lia si riconosce sempre
  if (!n || !n.c || !n.c.m || n.scarf || n.kind === 'lia3d') return; let neck = null; n.c.m.traverse(o => { if (o.isBone && o.name === 'Neck') neck = o; }); if (!neck) return;
  n.c.m.updateMatrixWorld(true); const s = new T.Vector3(), q = new T.Quaternion(), pp = new T.Vector3(); neck.matrixWorld.decompose(pp, q, s);
  const M = new T.MeshToonMaterial({ color: L('#d8283a'), gradientMap: GRAD }), g = new T.Group();
  const ring = new T.Mesh(new T.TorusGeometry(.105, .045, 8, 18), M); ring.rotation.x = PI / 2; g.add(ring);
  const tail = new T.Mesh(new T.BoxGeometry(.07, .2, .03), M); tail.position.set(.05, -.1, .1); tail.rotation.z = .3; g.add(tail);
  g.scale.setScalar(1 / (s.x || 1)); g.quaternion.copy(q).invert(); g.position.set(0, .02 / (s.x || 1), 0); neck.add(g); n.scarf = g;
}
let liaGraveM = null;
function liaGrave() { const g = SF().liaGrave; if (!g || liaGraveM) return; const m = new T.Mesh(merge([part(Bx(.12, 1, .1), '#7a5a3a', 0, .5, 0), part(Bx(.6, .1, .1), '#7a5a3a', 0, .72, 0), part(Bx(.9, .14, 1.6), '#5a4632', 0, .07, -.9)]), VM); m.position.set(g.x, 0, g.z); m.castShadow = true; scene.add(m); liaGraveM = m; }
function liaTick(dt) {
  if (!G || G.mode !== 'storia' || !G.story || !G.intro || !G.intro.done) return;
  const st = SF(), n = liaN();
  if (st.liaDead) { if (st.liaGrave && !liaGraveM) liaGrave(); return; }
  if (!st.liaMet && G.story.ch === 0) { liaMeet(); return; }
  if (!n) { if (st.liaMet && !st.liaDead && !st.liaTaken) spawnLia(true); return; }
  if (!n.scarf) liaScarf(n);
  if (n.hp < 25) { n.hp = 60; floater(n.x, 2.4, n.z, 'Sto bene!', '#ffc4d6'); }
  n.down = n.down === 999 ? 999 : null;
  if (S.liaEv) { const E = S.liaEv; E.t += dt; if (!E.bit && (E.t > 9 || E.zz.some(z => z.hp > 0 && Math.hypot(z.x - G.p.x, z.z - G.p.z) < 2))) liaBite(); return; }
  S.liaT = (S.liaT || 0) - dt; if (S.liaT > 0 || S.paused || DLG) return; S.liaT = 2.5;
  st.tips = st.tips || {};
  for (const [k, chk, txt] of LIA_TIPS) if (!st.tips[k] && chk()) { st.tips[k] = 1; liaSay(txt, 'lia_' + k); S.liaT = 9; break; }
  const f = builds.find(b => b.k === 'falo');
  if (!st.liaFire && nightW > .5 && f && Math.hypot(f.x - G.p.x, f.z - G.p.z) < 6) liaFire(n);
}
/*</lia>*/
/*<fx>*/
/* ================= ATMOSFERA: vento, luce dei fuochi, uccelli, foglie, schizzi e terreno bagnato ================= */
const FX = (() => {
  const WT = { value: 0 }, WS = { value: 1 };
  const sway = (mat, k) => { const prev = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.uniforms.uWind = WT; sh.uniforms.uWStr = WS;
    sh.vertexShader = 'uniform float uWind; uniform float uWStr;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec2 wp = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
      #else
        vec2 wp = vec2(modelMatrix[3][0], modelMatrix[3][2]);
      #endif
      float hh = max(0.0, transformed.y);
      float sw = sin(uWind * 1.6 + wp.x * .35 + wp.y * .27) + .45 * sin(uWind * 3.3 + wp.x * .9 + wp.y * .4);
      transformed.x += sw * hh * ${k.toFixed(3)} * uWStr; transformed.z += cos(uWind * 1.25 + wp.y * .4 + wp.x * .2) * hh * ${(k * .6).toFixed(3)} * uWStr;`); }; mat.needsUpdate = true; };
  sway(GRASSM, .09); sway(LEAFT, .022);
  // luce calda dei fuochi: due luci riutilizzate sui fuochi più vicini
  const fl = [0, 1].map(() => { const l = new T.PointLight('#ff9a40', 0, 11, 2); l.castShadow = false; scene.add(l); return l; });
  // uccelli in volo, di giorno
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([0, 0, .15, -.5, .08, -.1, 0, 0, -.12, 0, 0, .15, .5, .08, -.1, 0, 0, -.12], 3)); bg.computeVertexNormals();
  const bm = new T.MeshBasicMaterial({ color: '#2a2622', side: T.DoubleSide, fog: true }), birds = [];
  for (let i = 0; i < 7; i++) { const m = new T.Mesh(bg, bm); m.scale.setScalar(1.1 + RND() * .5); m.userData = { a: RND() * 6.28, r: 10 + RND() * 9, h: 17 + RND() * 7, sp: .22 + RND() * .1, ph: RND() * 6 }; scene.add(m); birds.push(m); }
  let bcx = 0, bcz = 0, bT = 0;
  // foglie che cadono nei boschi
  const NL = 26, lm = new T.InstancedMesh(new T.PlaneGeometry(.16, .1), new T.MeshLambertMaterial({ side: T.DoubleSide }), NL); lm.frustumCulled = false; scene.add(lm);
  const leaves = []; const LC = ['#d88a2a', '#c8a030', '#a85a20', '#7a9a30', '#e0b040'].map(c => new T.Color(c));
  for (let i = 0; i < NL; i++) { leaves.push({ x: 0, y: -10, z: 0, vy: 0, ph: RND() * 6, r: RND() * 6 }); lm.setColorAt(i, LC[i % LC.length]); }
  // schizzi: sangue, schegge di legno e pietra, gocce di pioggia
  const NP = 70, pm = new T.InstancedMesh(new T.BoxGeometry(.07, .07, .07), new T.MeshBasicMaterial({ fog: true }), NP); pm.frustumCulled = false; scene.add(pm);
  const parts = []; for (let i = 0; i < NP; i++) parts.push({ t: 0 }); let pi = 0; const D = new T.Object3D(), CC = new T.Color();
  function burst(x, y, z, col, n, spd = 3, up = 2.5, size = 1) { CC.set(col); for (let i = 0; i < n; i++) { const P = parts[pi]; pi = (pi + 1) % NP; const a = RND() * 6.28, s = spd * (.4 + RND() * .6); Object.assign(P, { x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: up * (.5 + RND()), t: .45 + RND() * .35, s: size * (.7 + RND() * .6) }); pm.setColorAt(parts.indexOf(P), CC); } pm.instanceColor.needsUpdate = true; }
  const ground0 = GROUNDT.color.clone(), wet = new T.Color('#9aa4ae');
  let rainT = 0;
  function tick(dt) {
    if (!G) return; SPLAT.tick(dt); const p = G.p, night = nightW;
    const storm = (G.wx && G.wx.k === 'temporale') ? 2.2 : 1 + Math.min(1, S.rainI || 0) * .8; WS.value = lerp(WS.value, storm, Math.min(1, dt)); WT.value += dt * (.8 + WS.value * .35);
    // fuochi
    const near = flames.map(f => [f, Math.hypot(f.x - p.x, f.z - p.z)]).filter(a => a[1] < 35).sort((a, b) => a[1] - b[1]);
    fl.forEach((l, i) => { l.visible = SET.q !== 'bassa'; const f = near[i]; if (!f) { l.intensity = 0; return; } l.position.set(f[0].x, 1.3, f[0].z); l.intensity = (.35 + night * 1.9) * (1 + Math.sin(G.t * 13 + i) * .08 + Math.sin(G.t * 7.3 + i * 2) * .07); });
    // uccelli
    const day = nightW < .4 && !(S.rainI > .5); bT -= dt; if (bT <= 0) { bT = 25; bcx = p.x + (RND() - .5) * 40; bcz = p.z + (RND() - .5) * 40; }
    for (const b of birds) { b.visible = day; if (!day) continue; const u = b.userData; u.a += dt * u.sp; u.ph += dt * 9; const x = bcx + Math.cos(u.a) * u.r, z = bcz + Math.sin(u.a) * u.r; b.position.set(x, u.h + Math.sin(u.a * 2) * .8, z); b.rotation.set(0, -u.a, 0); const fl2 = Math.sin(u.ph); b.scale.y = .4 + fl2 * .9; }
    // foglie
    const ch = chunkAt(p.x, p.z), forest = ch && (ch.biome === 'forest' || ch.biome === 'lake') && !S.inside;
    leaves.forEach((L2, i) => { if (L2.y < 0) { if (!forest || RND() > dt * 2) { D.position.set(0, -50, 0); D.updateMatrix(); lm.setMatrixAt(i, D.matrix); return; } L2.x = p.x + (RND() - .5) * 22; L2.z = p.z + (RND() - .5) * 22; L2.y = 4 + RND() * 3; L2.vy = .5 + RND() * .4; }
      L2.y -= L2.vy * dt; L2.ph += dt * 2; L2.x += Math.sin(L2.ph) * dt * .6 + dt * .3 * WS.value; L2.z += Math.cos(L2.ph * .7) * dt * .4; D.position.set(L2.x, L2.y, L2.z); D.rotation.set(Math.sin(L2.ph) * 1.2, L2.r + L2.ph * .5, Math.cos(L2.ph) * .8); D.scale.setScalar(1); D.updateMatrix(); lm.setMatrixAt(i, D.matrix); });
    lm.instanceMatrix.needsUpdate = true;
    // pioggia: gocce che rimbalzano e terreno bagnato
    const ri = Math.min(1, S.rainI || 0); GROUNDT.color.copy(ground0).lerp(wet, ri * .35);
    if (ri > .2 && !S.inside) { rainT -= dt * ri * 28; while (rainT <= 0) { rainT += 1; burst(p.x + (RND() - .5) * 16, .05, p.z + (RND() - .5) * 16, '#cfe0ee', 1, .8, 1.2, .6); } }
    // particelle
    parts.forEach((P, i) => { if (P.t <= 0) { if (P.t > -1) { P.t = -2; D.position.set(0, -50, 0); D.scale.setScalar(.001); D.updateMatrix(); pm.setMatrixAt(i, D.matrix); } return; } P.t -= dt; P.vy -= 9.8 * dt; P.x += P.vx * dt; P.y = Math.max(.03, P.y + P.vy * dt); P.z += P.vz * dt; if (P.y <= .03) { P.vx *= .5; P.vz *= .5; } D.position.set(P.x, P.y, P.z); D.rotation.set(P.t * 9, P.t * 7, 0); D.scale.setScalar(P.s * Math.min(1, P.t * 4)); D.updateMatrix(); pm.setMatrixAt(i, D.matrix); });
    pm.instanceMatrix.needsUpdate = true;
  }
  return { tick, burst };
})();
/*</fx>*/
/*<cave>*/
/* ================= GROTTE: sotto terra, al buio, con casse rare, vene di ferro e zombie ================= */
LOOT.cave = { n: 'Cassa rossa della grotta', empty: 0, t: [['pompa', 1, 1, .06], ['cecchino', 1, 1, .03], ['lingotto', 1, 2, .5], ['metallo', 2, 4, .6], ['munizioni', 3, 8, .45], ['medkit', 1, 1, .35], ['pile', 1, 2, .3], ['torcia', 1, 3, .4], ['pistola', 1, 1, .08], ['fucile', 1, 1, .04], ['giubbotto', 1, 1, .06], ['elmetto', 1, 1, .08]] };
CRATE_OF.cave = 'r'; BOOKLOOT.cave = [['fabbro', .08], ['scasso', .05], ['caccia', .04]];
const CAVE_BASE = 1300, CELL = 4, CN = 8;
const caveAt = (cx, cz) => { if (DUNG_AT.has(cx + ',' + cz)) return true; if (ATLAS.wet(cx, cz) || FACT_AT.has(cx + ',' + cz) || Math.hypot(cx, cz) < 1.5 || biomeOf(cx, cz) === 'town' || biomeOf(cx, cz) === 'lake') return false; return ((hi(cx, cz, G.seed + 717) >>> 0) % 100) < 11; };
// ingresso in superficie: rocce grandi attorno a un buco nero
function caveEntrance(ch, x, z, rot) {
  const b = buckets(), R = rng(hi(ch.cx, ch.cz, 55)), s = Math.sin(rot), c = Math.cos(rot), L = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  for (let i = 0; i < 9; i++) { const a = -1.3 + i * .32, rr = 1 + R() * .7, [px, pz] = L(Math.sin(a) * 2.6, -Math.cos(a) * 1.4 - .6), v = (R() * 30) | 0; b.add('vm', part(new T.DodecahedronGeometry(rr, 0), `rgb(${96 + v},${90 + v},${82 + v})`, px, rr * .55 + (i > 2 && i < 6 ? 1.2 : 0), pz, R(), R() * 6, R(), 1.1, .9, 1)); }
  { const [px, pz] = L(0, -1.1); b.add('vm', part(new T.DodecahedronGeometry(2.1, 0), '#6e665c', px, 1.7, pz, .3, rot, .2, 1.4, .8, 1)); }
  const hole = new T.Mesh(new T.CircleGeometry(1.15, 10, 0, PI), new T.MeshBasicMaterial({ color: '#050403', side: T.DoubleSide })); const [hx, hz] = L(0, .15); hole.position.set(hx, .02, hz); hole.rotation.y = rot; hole.scale.set(1, 1.45, 1); ch.group.add(hole); ch.disp.push(hole.geometry);
  { const [px, pz] = L(0, .35); b.add('vm', part(Bx(2.6, .06, 1.2), '#2a241e', px, .03, pz, 0, rot)); }
  ch.group.add(bucketGroup(b, ch));
  for (let i = 0; i < 9; i++) { const a = -1.3 + i * .32, [px, pz] = L(Math.sin(a) * 2.6, -Math.cos(a) * 1.4 - .6); ch.col.push({ t: 'c', x: px, z: pz, r: 1 }); }
  const DG = DUNG_AT.get(ch.cx + ',' + ch.cz), [ix, iz] = L(0, .9), id = DG ? DG.id : 'cv' + ch.cx + ',' + ch.cz;
  if (DG) { const [sx, sz] = L(2.6, 1.6); genDungeonSign(ch, DG, sx, sz); }
  if (DG && DG.id === 'dg4' && PROPS['w_ship-small']) { const [sx, sz] = L(-7, -2), g = propInst('w_ship-small', 5); if (g) { g.position.set(sx, -.4, sz); g.rotation.set(.18, rot + 1.2, .25); ch.group.add(g); ch.col.push({ t: 'c', x: sx, z: sz, r: 4 }); } }
  ch.ints.push({ k: 'cave', x: ix, z: iz, r: .6, id, ex: ix + s * 1.2, ez: iz + c * 1.2 });
  ch.caveE = { x, z, id };
}
// pianta della grotta: un cammino casuale su una griglia 8x8 di caselle da 4 m, con qualche sala più larga
function caveLayout(id, lvl = 1) {
  const R = rng(hi(id.length + lvl * 101, [...id].reduce((a, ch2) => a * 31 + ch2.charCodeAt(0) | 0, 7), G.seed + 9)), open = new Set(), K = (i, j) => i + ',' + j;
  let i = 1, j = 3; open.add(K(i, j)); const path = [[i, j]];
  for (let n = 0; n < (lvl > 1 ? 44 : 34); n++) { const d = [[1, 0], [0, 1], [0, -1], [-1, 0], [1, 0]][(R() * 5) | 0]; const ni = Math.max(1, Math.min(CN - 2, i + d[0])), nj = Math.max(1, Math.min(CN - 2, j + d[1])); i = ni; j = nj; open.add(K(i, j)); path.push([i, j]); }
  for (let k = 0; k < 3; k++) { const [a, b2] = path[(R() * path.length) | 0]; for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const ni = Math.min(CN - 2, a + di), nj = Math.min(CN - 2, b2 + dj); open.add(K(ni, nj)); } }
  return { open, start: [1, 3], R };
}
function buildCave(id, lvl = 1) {
  const idx = (hi([...id].reduce((a, ch2) => a * 31 + ch2.charCodeAt(0) | 0, 3), 1, 1) >>> 0) % 300, cx = CAVE_BASE + idx * 2, cz = CAVE_BASE + (lvl - 1) * 2, ox = cx * CS, oz = cz * CS, pre = lvl > 1 ? id + '/L' + lvl : id;
  const key = cx + ',' + cz; if (chunks.has(key)) return chunks.get(key);
  const ch = { cx, cz, ox, oz, biome: 'cave', cave: id, lvl, res: [], conts: [], cars: [], houses: [], col: [], water: null, group: Object.assign(new T.Group(), { userData: { chunkGroup: 1 } }), disp: [], zsp: true, ints: [], hide: [], smokes: [], flames: [], blink: [], walk: [], picks: [] };
  scene.add(ch.group); chunks.set(key, ch);
  const L = caveLayout(id, lvl), R = L.R, cpos = (i, j) => [ox - CS / 2 + CELL / 2 + i * CELL, oz - CS / 2 + CELL / 2 + j * CELL], isO = (i, j) => L.open.has(i + ',' + j);
  ch.caveCells = [...L.open].map(s2 => s2.split(',').map(Number));
  const fg = new T.PlaneGeometry(CS, CS); fg.rotateX(-PI / 2); fg.translate(ox, 0, oz); { const p = fg.attributes.position, uv = fg.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / 4, p.getZ(k) / 4); }
  const floor = new T.Mesh(fg, new T.MeshToonMaterial({ color: '#4a4038', gradientMap: GRAD, map: PTEX.concrete })); floor.receiveShadow = true; ch.group.add(floor); ch.disp.push(fg);
  const b = buckets();
  for (let i = 0; i < CN; i++) for (let j = 0; j < CN; j++) { if (isO(i, j)) continue; let edge = false; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if (isO(i + di, j + dj)) edge = true; if (!edge) continue;
    const [x, z] = cpos(i, j); ch.col.push({ t: 'b', x, z, hw: CELL / 2, hd: CELL / 2 });
    for (let k = 0; k < 3; k++) { const v = (R() * 26) | 0, rr = 1.5 + R() * .8; b.add('vm', part(new T.DodecahedronGeometry(rr, 0), `rgb(${62 + v},${56 + v},${50 + v})`, x + (R() - .5) * 1.6, rr * .25, z + (R() - .5) * 1.6, R() * .3, R() * 6, R() * .3, 1.2, .85 + R() * .35, 1.2)); } }
  // massi e stalagmiti nelle gallerie, solo decorazione
  for (const [i, j] of ch.caveCells) { if (R() < .35) { const [x, z] = cpos(i, j), v = (R() * 20) | 0; b.add('vm', part(new T.ConeGeometry(.25 + R() * .2, .8 + R() * .9, 5), `rgb(${90 + v},${84 + v},${74 + v})`, x + (R() - .5) * 2.6, .5, z + (R() - .5) * 2.6)); } }
  const DTc = DTHEME[id]; const walls = bucketGroup(b, ch); ch.group.add(walls); if (DTc && buildKitDungeon(ch, L, DTc, cpos, isO, R)) walls.visible = false;
  // torce alle pareti
  const cells = ch.caveCells.slice().sort(() => R() - .5);
  for (const [i, j] of cells.slice(0, lvl > 1 ? 4 : 6)) { const [x, z] = cpos(i, j); caveTorch(ch, x + (R() - .5) * 1.5, z + (R() - .5) * 1.5); }
  // casse: rosse rare e verdi grandi, lontano dall'ingresso
  const far = ch.caveCells.filter(([i, j]) => Math.abs(i - L.start[0]) + Math.abs(j - L.start[1]) > 3).sort(() => R() - .5);
  far.slice(0, lvl > 1 ? 5 : 4).forEach(([i, j], n) => { const [x, z] = cpos(i, j), cid = pre + '/c' + n, red = n < (lvl > 1 ? 4 : 3), px = x + (R() - .5) * 1.2, pz = z + (R() - .5) * 1.2; ch.conts.push({ id: cid, k: red ? 'cave' : 'cg', x: px, z: pz, ix: px, iz: pz, crate: placeCrate(ch.group, px, pz, R() * 6, red ? 'r' : 'g', cid) }); ch.col.push({ t: 'c', x: px, z: pz, r: .45 }); });
  if (ch.theme && ch.theme.loot) { const [i, j] = far[far.length - 1] || L.start, [x, z] = cpos(i, j), cid = pre + '/t', px = x + .8, pz = z + .8; ch.conts.push({ id: cid, k: ch.theme.loot, x: px, z: pz, ix: px, iz: pz, crate: placeCrate(ch.group, px, pz, R() * 6, 'r', cid) }); ch.col.push({ t: 'c', x: px, z: pz, r: .45 }); }
  { const qi = lvl === 1 && sagaItemFor(id); if (qi) { const [i, j] = far[1] || L.start, [x, z] = cpos(i, j), cid = pre + '/q_' + qi, px = x - .8, pz = z - .6; ch.conts.push({ id: cid, k: 'cave', qItem: qi, x: px, z: pz, ix: px, iz: pz, crate: placeCrate(ch.group, px, pz, R() * 6, 'r', cid) }); ch.col.push({ t: 'c', x: px, z: pz, r: .45 }); } }
  // vene di ferro: si scavano col piccone
  far.slice(lvl > 1 ? 5 : 4, lvl > 1 ? 11 : 8).forEach(([i, j], n) => { const [x, z] = cpos(i, j), oid = pre + '/o' + n; if (G.taken[oid] != null && G.t - G.taken[oid] < CYC * 3) return; const px = x + (R() - .5) * 1.4, pz = z + (R() - .5) * 1.4, g2 = oreMesh(); g2.position.set(px, 0, pz); g2.rotation.y = R() * 6; ch.group.add(g2); const it = { k: 'ore', x: px, z: pz, r: .7, id: oid, hp: 3, mesh: g2 }; ch.ints.push(it); ch.col.push({ t: 'c', x: px, z: pz, r: .65, ore: it }); });
  const [sx, sz] = cpos(L.start[0], L.start[1]); ch.caveStart = { x: sx, z: sz };
  ch.ints.push({ k: lvl > 1 ? 'caveup' : 'caveexit', x: sx - 1.4, z: sz, r: .5 });
  // livello 1: un pozzo con la scala porta più giù, dove è più buio e il bottino è migliore
  if (lvl === 1) { const dn = ch.caveCells.slice().sort((a, b) => (Math.abs(b[0] - L.start[0]) + Math.abs(b[1] - L.start[1])) - (Math.abs(a[0] - L.start[0]) + Math.abs(a[1] - L.start[1])))[0], [dx, dz] = cpos(dn[0], dn[1]);
    const pit = new T.Mesh(new T.CircleGeometry(1.1, 16), new T.MeshBasicMaterial({ color: '#040302' })); pit.rotation.x = -PI / 2; pit.position.set(dx, .03, dz); ch.group.add(pit); ch.disp.push(pit.geometry);
    const lb = buckets(); for (const sx2 of [-.3, .3]) lb.add('vm', part(Bx(.07, 1.6, .07), '#6b4a26', dx + sx2, .6, dz - .7, -.35)); for (let k = 0; k < 5; k++) lb.add('vm', part(Bx(.6, .05, .06), '#8a6232', dx, .1 + k * .32, dz - .62 + k * .11)); ch.group.add(bucketGroup(lb, ch));
    ch.ints.push({ k: 'cavedown', x: dx, z: dz, r: 1.1 }); ch.downAt = { x: dx, z: dz }; }
  { const g2 = new T.Mesh(new T.PlaneGeometry(1.6, 2.6), new T.MeshBasicMaterial({ color: '#d8e8f0', transparent: true, opacity: .55, depthWrite: false })); g2.position.set(sx - 1.95, 1.3, sz); g2.rotation.y = PI / 2; ch.group.add(g2); ch.disp.push(g2.geometry); }
  ch.far = far;
  return ch;
}
/* ================= DUNGEON A TEMA =================
   stessa pianta delle grotte (caselle da 4 m), ma con i corridoi del kit, un colore per posto, arredi e una cassa a tema */
const DTHEME = {
  dg1: { kit: 'dk', tint: '#a4a8aa', fog: [.05, .06, .07], deco: ['q_Pipes', 'ar_barrel', 't_ExplodingBarrel', 'gen'], loot: 'ferramenta', txt: 'Le gallerie di servizio della diga: cemento, tubi e acqua che gocciola.' },
  dg2: { kit: 'dk', tint: '#eef0ee', fog: [.07, .08, .08], deco: ['bedH', 'bedH', 'shelfM', 'q_TrashBag_1'], loot: 'farmacia', txt: 'Corsie dell\'ospedale. Le barelle sono ancora rifatte.' },
  dg3: { kit: 'dk', tint: '#e6d8c0', fog: [.07, .06, .05], deco: ['shelfM', 'shelfM', 'q_PlasticBarrier', 'q_TrashBag_2', 'q_Couch'], loot: 'super', txt: 'Il magazzino sotto il centro commerciale. Scaffali rovesciati ovunque.' },
  dg4: { kit: 'dk', tint: '#9a7a62', fog: [.06, .05, .04], deco: ['ar_barrel', 'q_Container_Red', 'b_rope_bundle_A', 'q_Pallet'], loot: 'benzina', txt: 'La stiva della nave arenata. Il metallo geme a ogni onda.' },
  dg5: { kit: 'dk', tint: '#dfe8ee', fog: [.04, .07, .06], deco: ['deskL', 'deskL', 'shelfM', 't_Container_Small'], loot: 'farmacia', txt: 'Laboratorio Kronos. Luci al neon, provette rotte… e qualcosa che si muove nelle vasche.' },
  dg6: { kit: 'dk', stone: 1, tint: '#9c9c98', fog: [.05, .05, .05], deco: ['bars', 'bars', 'bench', 'ar_sleeping_bag'], loot: 'polizia', txt: 'Il braccio di massima sicurezza della prigione di Valcupa.' },
  dg7: { kit: 'ck', tint: '#a89482', fog: [.06, .04, .02], deco: ['rails', 'q_Pallet', 'b_bucket_metal', 'b_lantern'], loot: 'ferramenta', ore: 2, txt: 'La Miniera del Lupo. Le vene di ferro qui sono ricche.' },
  dg8: { kit: 'dk', tint: '#8a9270', fog: [.04, .05, .03], deco: ['t_SackTrench_Small', 'q_Container_Green', 't_GasCan', 'ar_barrel'], loot: 'militare', txt: 'Bunker della Base Echo. Porte blindate e armadietti dell\'esercito.' },
  dg9: { kit: 'dk', stone: 1, tint: '#8a6a4a', fog: [.04, .05, .03], deco: ['q_Couch', 'bench', 'table', 'b_journal_closed'], loot: 'credenza', txt: 'Le cantine della villa nella palude. Odore di muffa e di qualcos\'altro.' },
  dg10: { kit: 'ck', tint: '#a4a4a8', fog: [.04, .04, .05], deco: ['rails', 'q_TrafficCone_1', 'ar_tire', 't_Debris_Pile'], loot: 'auto', txt: 'La galleria ferroviaria. Un treno è fermo qui da mesi.' },
  dg11: { kit: 'dk', tint: '#d8d0c0', fog: [.05, .06, .08], deco: ['b_rope_bundle_A', 'b_lantern', 'ar_barrel'], loot: 'barca', txt: 'Le scale a chiocciola del faro, giù fino alla scogliera.' },
  dg12: { kit: 'dk', stone: 1, tint: '#b0705a', fog: [.06, .03, .03], deco: ['wineB', 'wineB', 'table', 'b_bucket_metal'], loot: 'frigo', txt: 'La cantina dei vigneti. Botti a perdita d\'occhio.' },
  dg13: { kit: 'dk', tint: '#76767a', fog: [.05, .04, .04], deco: ['ar_tire', 'q_Wheels_Stack', 't_GasCan', 'carS'], loot: 'benzina', txt: 'I box sotto l\'autodromo. È qui che i Corvi nascondono le auto.' },
  dg14: { kit: 'dk', stone: 1, tint: '#76668a', fog: [.04, .02, .05], deco: ['pew', 'pew', 'candle', 'candle'], loot: 'chiesa', txt: 'La cripta della Cattedrale della Cenere. Candele accese: qualcuno è stato qui da poco.' },
  dg15: { kit: 'dk', tint: '#a88058', fog: [.06, .07, .08], deco: ['bench', 'table', 'b_lantern', 'ar_sleeping_bag'], loot: 'campeggio', txt: 'I sotterranei della stazione sciistica. Fa un freddo cane.' },
  dg16: { kit: 'dk', tint: '#7a8088', fog: [.03, .05, .06], deco: ['gen', 'gen', 'q_Pipes', 't_ExplodingBarrel'], loot: 'ferramenta', txt: 'La sala turbine della centrale elettrica. Le macchine ronzano ancora.' } };
const KIT_BASE = { corridor: [[1, 0], [-1, 0]], 'corridor-end': [[1, 0]], 'corridor-corner': [[1, 0], [0, -1]], 'corridor-junction': [[0, -1], [1, 0], [-1, 0]], 'corridor-intersection': [[1, 0], [-1, 0], [0, 1], [0, -1]] };
const rotD = ([x, z], k) => { let a = x, b = z; for (let i = 0; i < k; i++) [a, b] = [b, -a]; return [Math.round(a), Math.round(b)]; };
function kitPiece(open) { const want = open.map(d => d.join()).sort().join('|'); for (const n in KIT_BASE) for (let k = 0; k < 4; k++) { const got = KIT_BASE[n].map(d => rotD(d, k).join()).sort().join('|'); if (got === want) return [n, k]; } return ['corridor-intersection', 0]; }
const KIT_MATS = {};
function kitMat(src, tint, flat) { const k = src.uuid + tint + (flat ? 'f' : ''); if (!KIT_MATS[k]) { const m = src.clone(); m.color = new T.Color(tint); if (flat) m.map = null; KIT_MATS[k] = m; } return KIT_MATS[k]; }
function decoProc(n, b, x, z, ry, R) {
  const P = (geo, c, px, py, pz) => { const s2 = Math.sin(ry), c2 = Math.cos(ry); b.add('vm', part(geo, c, x + px * c2 + pz * s2, py, z - px * s2 + pz * c2, 0, ry)); };
  if (n === 'bedH') { P(Bx(.9, .12, 2), '#8a9096', 0, .55, 0); P(Bx(.85, .18, 1.9), '#f4f4f0', 0, .7, 0); P(Bx(.8, .12, .4), '#dfe8f0', 0, .85, -.7); for (const [a, c] of [[-.4, -.9], [.4, -.9], [-.4, .9], [.4, .9]]) P(Bx(.06, .55, .06), '#6a7076', a, .27, c); return .9; }
  if (n === 'shelfM') { for (const y of [.1, .7, 1.3, 1.9]) P(Bx(1.8, .05, .55), '#8a9096', 0, y, 0); for (const a of [-.88, .88]) P(Bx(.06, 2.1, .55), '#6a7076', a, 1.05, 0); for (let k = 0; k < 5; k++) P(Bx(.3, .28, .3), ['#c89a5a', '#a87a4a', '#d8c8a0'][k % 3], -.6 + k * .3 + R() * .1, .29 + ((k * 7) % 3) * .6, (R() - .5) * .1); return 1.1; }
  if (n === 'deskL') { P(Bx(1.8, .08, .8), '#e8ecf0', 0, .9, 0); for (const a of [-.8, .8]) P(Bx(.08, .9, .7), '#9aa4ae', a, .45, 0); for (let k = 0; k < 5; k++) P(Cy(.05, .05, .25, 6), ['#6ad0a0', '#ff6a8a', '#6ab0ff'][k % 3], -.6 + k * .3, 1.06, (R() - .5) * .3); P(Bx(.5, .35, .05), '#2a3a4a', .3, 1.15, -.3); return 1; }
  if (n === 'bench' || n === 'pew') { const L2 = n === 'pew' ? 2.4 : 1.6; P(Bx(L2, .08, .45), '#7a5a3a', 0, .45, 0); for (const a of [-L2 / 2 + .1, L2 / 2 - .1]) P(Bx(.08, .45, .4), '#5a3e24', a, .22, 0); if (n === 'pew') P(Bx(L2, .5, .06), '#6a4a2a', 0, .8, .22); return L2 / 2; }
  if (n === 'table') { P(Bx(1.4, .08, .9), '#8a6232', 0, .78, 0); for (const [a, c] of [[-.6, -.35], [.6, -.35], [-.6, .35], [.6, .35]]) P(Bx(.08, .78, .08), '#5a3e24', a, .39, c); return .8; }
  if (n === 'wineB') { for (const [a, c, y] of [[-.55, 0, .45], [.55, 0, .45], [0, 0, 1.25]]) { const s2 = Math.sin(ry), c2 = Math.cos(ry); b.add('vm', part(Cy(.42, .42, 1.1, 10), '#7a4a28', x + a * c2, y, z - a * s2, PI / 2, ry)); b.add('vm', part(Cy(.44, .44, .08, 10), '#3a3430', x + a * c2, y, z - a * s2, PI / 2, ry)); } return 1.1; }
  if (n === 'gen') { P(Bx(1.6, 1.3, 1), '#5a6a5a', 0, .65, 0); P(Cy(.35, .35, 1.1, 10), '#6a6e66', 0, 1.45, 0); P(Bx(.3, .3, 1.3), '#c8a040', .6, 1, 0); return 1; }
  if (n === 'rails') { for (const a of [-.55, .55]) P(Bx(.08, .08, 3.6), '#6a625a', a, .04, 0); for (let k = 0; k < 6; k++) P(Bx(1.5, .06, .2), '#5a4632', 0, .02, -1.5 + k * .6); return 0; }
  if (n === 'candle') { for (let k = 0; k < 5; k++) P(Cy(.05, .05, .3 + R() * .3, 6), '#ece4d0', (R() - .5) * .6, .2, (R() - .5) * .6); return .4; }
  if (n === 'carS') return -1;
  return null;
}
function buildKitDungeon(ch, L, DT, cpos, isO, R) {
  const kit = DT.kit; if (!PROPS[kit + '_corridor']) return false;
  ch.group.children.filter(o => o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry').forEach(o => { o.position.y = -.04; o.material = o.material.clone(); o.material.color = new T.Color(DT.tint).multiplyScalar(.45); o.material.map = null; });
  for (const [i, j] of ch.caveCells) { const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, c]) => isO(i + a, j + c)); if (!open.length) continue; const [n, k] = kitPiece(open), pm = propInst(kit + '_' + n, 4); if (!pm) continue; const [x, z] = cpos(i, j);
    pm.position.set(x, 0, z); pm.rotation.y = k * PI / 2; pm.scale.y = .58; pm.traverse(o => { if (o.isMesh) { o.material = kitMat(o.material, DT.tint, DT.kit === 'dk' && !DT.stone); o.receiveShadow = true; } }); ch.group.add(pm); }
  // le pareti del kit sono dentro la casella: le collisioni si allargano un po'
  for (const c of ch.col) if (c.t === 'b' && c.hw === CELL / 2) { c.hw += .35; c.hd += .35; }
  // arredi a tema contro le pareti, lontano dall'ingresso
  const b = buckets(), spots = ch.caveCells.filter(([i, j]) => Math.abs(i - L.start[0]) + Math.abs(j - L.start[1]) > 1).sort(() => R() - .5);
  let used = 0; for (const [i, j] of spots) { if (used >= 10) break; const walls = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, c]) => !isO(i + a, j + c)); if (!walls.length) continue; const [wa, wc] = walls[(R() * walls.length) | 0], [x0, z0] = cpos(i, j), x = x0 + wa * 1.05, z = z0 + wc * 1.05, ry = Math.atan2(-wa, -wc);
    const name = DT.deco[used % DT.deco.length]; used++;
    if (name === 'bars') { if (PROPS['dk_gate-metal-bars']) { const g = propInst('dk_gate-metal-bars', 4); g.position.set(x0 + wa * 1.6, 0, z0 + wc * 1.6); g.rotation.y = wa ? PI / 2 : 0; g.scale.y = .58; ch.group.add(g); } continue; }
    const pr = decoProc(name, b, x, z, ry, R); if (pr === -1) { const cn = N_CARS.filter(k2 => PROPS[k2]); if (cn.length) { const g = propInst(cn[(R() * cn.length) | 0], 3.6); g.position.set(x0, 0, z0); g.rotation.y = wa ? 0 : PI / 2; ch.group.add(g); ch.col.push({ t: 'b', x: x0, z: z0, hw: wa ? 2 : 1, hd: wa ? 1 : 2 }); } continue; }
    if (pr != null) { if (pr > 0) ch.col.push({ t: 'c', x, z, r: Math.min(.9, pr) }); continue; }
    if (PROPS[name]) { const g = propInst(name, name.startsWith('b_') ? .5 : 1.4); g.position.set(x, 0, z); g.rotation.y = ry; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); ch.group.add(g); if (!name.startsWith('b_')) ch.col.push({ t: 'c', x, z, r: .6 }); } }
  ch.group.add(bucketGroup(b, ch));
  ch.theme = DT; return true;
}
const ORE_GEO = (() => { const P = [part(new T.DodecahedronGeometry(.75, 0), '#5e5850', 0, .5, 0, .3, .2, 0, 1.2, .9, 1)]; for (let k = 0; k < 7; k++) { const a = k * .9; P.push(part(new T.DodecahedronGeometry(.13, 0), k % 2 ? '#d88a4a' : '#c9b8a0', Math.cos(a) * .62, .35 + (k % 3) * .22, Math.sin(a) * .55)); } return merge(P); })();
const oreMesh = () => { const m = new T.Mesh(ORE_GEO, VM); m.castShadow = true; return m; };
function caveTorch(ch, x, z) {
  const m = new T.Mesh(BUILD_GEO.torcia, VM); m.position.set(x, 0, z); ch.group.add(m);
  const o = { x, z, small: 1, fl: [] };
  for (let i = 0; i < 6; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: FIRE_TEX, color: '#ffffff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); sp.userData = { ph: i / 6 + Math.random() * .2, ox: (Math.random() - .5) * .08, oz: (Math.random() - .5) * .08 }; ch.group.add(sp); o.fl.push(sp); }
  flames.push(o); ch.flames.push(o);
}
function enterCave(it, lvl = 1, back) {
  const ch = buildCave(it.id, lvl); G.cave = { id: it.id, rx: it.ex, rz: it.ez, lvl }; S.cave = ch; S.inside = null;
  for (const [k, c2] of chunks) if (c2 !== ch) dropChunk(k, c2);
  while (zs.length) killZombie(zs[0], false);
  if (back && ch.downAt) { G.p.x = ch.downAt.x + 1.6; G.p.z = ch.downAt.z; } else { G.p.x = ch.caveStart.x; G.p.z = ch.caveStart.z; } G.p.rot = PI / 2; S.yaw = G.p.rot + PI;
  for (const n of npcs) if (n.follow) { n.x = G.p.x - 1 - RND(); n.z = G.p.z + (RND() - .5) * 2; }
  // zombie nelle sale lontane, uno grosso in fondo
  const cand = ch.far.slice(0, 8); cand.forEach(([i, j], n) => { const x = ch.ox - CS / 2 + CELL / 2 + i * CELL, z = ch.oz - CS / 2 + CELL / 2 + j * CELL; spawnZombie(x + (RND() - .5), z + (RND() - .5), 'idle', n === 0 || (lvl > 1 && n === 4) ? 'brute' : n % 3 === 1 ? 'crawler' : 'normal'); });
  if (lvl > 1) { const ex = ch.far.slice(8, 11); ex.forEach(([i, j]) => spawnZombie(ch.ox - CS / 2 + CELL / 2 + i * CELL, ch.oz - CS / 2 + CELL / 2 + j * CELL, 'idle', 'normal')); }
  const DG = ATLAS.DUNG.find(d => d.id === it.id); if (DG) { const ex = ch.far.slice(11, 11 + DG.st * 2); ex.forEach(([i, j], n) => spawnZombie(ch.ox - CS / 2 + CELL / 2 + i * CELL, ch.oz - CS / 2 + CELL / 2 + j * CELL, 'idle', DG.st >= 4 && n === 0 ? 'brute' : 'normal')); G.dgV = G.dgV || {}; if (!G.dgV[DG.id] && lvl === 1) { G.dgV[DG.id] = 1; gainXP(15 * DG.st, G.p.x, G.p.z); } toast('💀 ' + DG.n + ' ' + '★'.repeat(DG.st) + (lvl > 1 ? ' · livello 2' : ''), '#ff8a6a'); if (ch.theme && lvl === 1) setTimeout(() => { if (S.cave === ch) tipNote(ch.theme.txt, '#ffd36a'); }, 1800); save(); return; }
  SFX.door && SFX.door(); toast(lvl > 1 ? 'Livello 2: più buio, più zombie, bottino migliore' : back ? 'Di nuovo al primo livello' : 'Sei sotto terra. Tieni la torcia accesa e non fare rumore.', '#ffd36a');
  if (!G.tipCave) { G.tipCave = 1; tipNote('Grotte: casse rosse rare e vene di ferro da scavare col piccone. L\'uscita è la luce da dove sei entrato.', '#ffd36a'); }
  save();
}
function caveLevel(d) { const c = G.cave; if (!c) return; const nl = Math.max(1, (c.lvl || 1) + d); for (const [k, c2] of chunks) dropChunk(k, c2); while (zs.length) killZombie(zs[0], false); enterCave({ id: c.id, ex: c.rx, ez: c.rz }, nl, d < 0); }
function exitCave() {
  if (!G.cave) return; const c = G.cave; G.cave = null; S.cave = null;
  for (const [k, c2] of chunks) dropChunk(k, c2); while (zs.length) killZombie(zs[0], false);
  G.p.x = c.rx; G.p.z = c.rz; updateChunks();
  for (const n of npcs) if (n.follow) { n.x = G.p.x - 1 - RND(); n.z = G.p.z - 1 - RND(); }
  toast('Di nuovo all\'aria aperta', '#9fd67a'); save();
}
function mineOre(it) {
  const w = G.eq.mano && IT[G.eq.mano.id]; if (!w || w.tool !== 'pick') { toast('Serve un piccone per il ferro', '#ffb050'); S.cd = .8; return; }
  SFX.stone(); FX.burst(it.x, .7, it.z, '#d88a4a', 6, 2.4, 2.2); S.cd = .6; const n = G.eq.mano.id === 'picconef' ? 3 : 2; gain('metallo', n, it.x, it.z, 1.5); gainXP(2); wear && wear(); noise(G.p.x, G.p.z, 8, true);
  if (--it.hp <= 0) { G.taken[it.id] = G.t; it.mesh.visible = false; const ch = S.cave; if (ch) { ch.ints.splice(ch.ints.indexOf(it), 1); const ci = ch.col.findIndex(q => q.ore === it); if (ci >= 0) ch.col.splice(ci, 1); } floater(it.x, 1.4, it.z, 'vena esaurita', '#a89f8a'); }
}
/*</cave>*/

/*<com>*/
/* ================= COMUNITÀ: bandiera, carte dei sopravvissuti, rarità, livelli, lavori e mini-fabbrica ================= */
const RAR = { comune: { n: 'Comune', col: '#9aa8b0' }, epico: { n: 'Epico', col: '#b06ae8' } };
const WORKS = {
  riposo: { n: 'Riposo', ico: '🛏', d: 'Recupera umore e vita' },
  legna: { n: 'Taglialegna', ico: '🪓', d: 'Porta legna al magazzino' },
  orto: { n: 'Ortolano', ico: '🌱', need: 'orto', d: 'Coltiva verdure negli orti vicino alla bandiera' },
  fornace: { n: 'Fonditore', ico: '🔥', need: 'fornace', d: '2 rottami + 1 legno del magazzino → 1 lingotto' },
  officina: { n: 'Armaiolo', ico: '🔧', need: 'banco', d: '1 lingotto → 6 munizioni, oppure 1 rottame → 3 chiodi' },
  ricerca: { n: 'Esploratore', ico: '🔍', d: 'Va a frugare e torna con roba a caso. A volte si ferisce' },
  guardia: { n: 'Sentinella', ico: '👁', d: 'Tiene lontani gli zombie dalla comunità' }
};
const TAL = { meccanico: ['officina', 'Armaiolo nato: produce il doppio in officina'], infermiere: ['cura', 'Medico: ogni sera cura tutta la comunità'], cuoco: ['cibo', 'Cuoco: la comunità mangia la metà'], cacciatore: ['guardia', 'Cecchino: come sentinella vale il doppio'], poliziotto: ['guardia', 'Capo delle guardie: come sentinella vale il doppio'], muratore: ['legna', 'Boscaiolo: porta il doppio della legna'], insegnante: ['xp', 'Maestro: tutti salgono di livello più in fretta'], contadino: ['orto', 'Pollice verde: raccolto doppio negli orti'] };
const COM_T = CYC / 6, COM_STORE = 'comstore';
const comMembers = () => followers().filter(n => n.mode === 'com');
function comInit(n) { if (!n.rar) n.rar = n.lia || (strHash(n.id + 'r') % 100) < 20 ? 'epico' : 'comune'; n.lvl = n.lvl || 1; n.xp = n.xp || 0; n.work = n.work || 'riposo'; return n; }
const comXpNeed = L => 20 + L * 15;
function comMult(n) { comInit(n); const t = n.rar === 'epico' ? TAL[bio(n).job.k] : null; return (n.rar === 'epico' ? 1.5 + .1 * (n.lvl - 1) : 1 + .15 * (n.lvl - 1)) * (t && t[0] === n.work ? 2 : 1); }
const comNear = k => builds.filter(b => b.k === k && G.com && Math.hypot(b.x - G.com.x, b.z - G.com.z) < 30);
const store = () => G.cont[COM_STORE] = G.cont[COM_STORE] || [];
const sCount = id => store().reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0);
function sTake(id, q) { const S2 = store(); for (const s of S2) if (s && s.id === id && q > 0) { const k = Math.min(q, s.n); s.n -= k; q -= k; } G.cont[COM_STORE] = S2.filter(s => s && s.n > 0); }
const sAdd = (id, q) => addTo(store(), id, q, 40);
function comLog(t) { const L = G.com.log = G.com.log || []; L.unshift(t); if (L.length > 12) L.length = 12; }
function comFound(x, z) { G.com = { x, z, name: 'Comunità di Kevin', tt: 0, day: Math.floor(G.t / CYC), log: [] }; comLog('Hai fondato la comunità.'); toast('Hai fondato la tua comunità!', '#ffd36a'); tipNote('Comunità: dai ai compagni "Manda alla comunità". Lavorano da soli, ma mangiano dal magazzino ogni giorno: tienilo pieno.', '#ffd36a'); save(); }
function comTurn() {
  const M = comMembers(); if (!M.length) return; const maestro = M.some(n => n.rar === 'epico' && bio(n).job.k === 'insegnante');
  for (const n of M) {
    comInit(n); if (n.down != null) continue; const m = comMult(n), w = n.work; let did = '';
    if (w === 'riposo') { n.mor = Math.min(100, (n.mor ?? 70) + 6); n.hp = Math.min(n.max || 80, n.hp + 15); }
    else if (w === 'legna') { const q = Math.round(2 * m); sAdd('legno', q); did = '+' + q + ' legno'; }
    else if (w === 'orto') { const o = Math.min(3, comNear('orto').length); if (o) { const q = Math.round(o * 1.5 * m); sAdd('verdura', q); did = '+' + q + ' verdure'; } else did = 'manca un orto'; }
    else if (w === 'fornace') { if (!comNear('fornace').length) did = 'manca la fornace'; else { const k = Math.min(Math.max(1, Math.floor(m)), Math.floor(sCount('metallo') / 2), sCount('legno')); if (k > 0) { sTake('metallo', k * 2); sTake('legno', k); sAdd('lingotto', k); did = '+' + k + ' lingotti'; } else did = 'servono rottami e legna'; } }
    else if (w === 'officina') { if (!comNear('banco').length) did = 'manca il banco'; else { const k = Math.max(1, Math.floor(m)); if (sCount('lingotto') >= k) { sTake('lingotto', k); sAdd('munizioni', 6 * k); did = '+' + 6 * k + ' munizioni'; } else if (sCount('metallo') >= 1) { sTake('metallo', 1); sAdd('chiodi', 3); did = '+3 chiodi'; } else did = 'servono lingotti o rottami'; } }
    else if (w === 'ricerca') { if (RND() < Math.min(.9, .5 * m)) { const L = roll(RND() < .6 ? 'cv' : 'cg'); for (const s of L) if (s) sAdd(s.id, s.n); did = L.length ? 'è tornato con ' + L.map(s => s.n + ' ' + IT[s.id].n.toLowerCase()).join(', ') : 'niente di utile'; } if (RND() < .1) { n.hp = Math.max(10, n.hp - 25); did += ' (ferito)'; } }
    else if (w === 'guardia') { let k = 0; for (const z of zs) if (Math.hypot(z.x - G.com.x, z.z - G.com.z) < 24 && RND() < .5 * m) { z.hp -= 45 * m; z.hit = .2; k++; } n.mor = Math.min(100, (n.mor ?? 70) + 1); if (k) did = 'ha respinto ' + k + ' zombie'; }
    n.xp += Math.round(6 * (maestro ? 1.5 : 1)); while (n.lvl < 10 && n.xp >= comXpNeed(n.lvl)) { n.xp -= comXpNeed(n.lvl); n.lvl++; comLog(`${n.name} è salit${bio(n).fem ? 'a' : 'o'} al livello ${n.lvl}!`); if (Math.hypot(n.x - G.p.x, n.z - G.p.z) < 25) floater(n.x, 2.6, n.z, 'Livello ' + n.lvl + '!', '#ffd36a'); }
    if (did) { comLog(`${n.name} (${WORKS[w].n.toLowerCase()}): ${did}`); if (Math.hypot(n.x - G.p.x, n.z - G.p.z) < 20 && did.startsWith('+')) floater(n.x, 2.3, n.z, did, '#9fd67a'); }
  }
  saveFollowers(); if (comOpen()) comRender();
}
function comDay() {
  const M = comMembers(); if (!M.length) return; const cuoco = M.some(n => n.rar === 'epico' && bio(n).job.k === 'cuoco'), medico = M.some(n => n.rar === 'epico' && bio(n).job.k === 'infermiere');
  let hungry = 0;
  for (const n of M) {
    if (n.lia && n.down != null) continue; let fed = cuoco && (G.com.day % 2) ? true : false;
    if (!fed) { const f = ['cibo', 'carnecotta', 'verdura', 'pesce', 'bacche'].find(id => sCount(id) >= (id === 'bacche' ? 2 : 1)); if (f) { sTake(f, f === 'bacche' ? 2 : 1); fed = true; } }
    const drank = sCount('acqua') > 0; if (drank) sTake('acqua', 1);
    if (fed && drank) n.mor = Math.min(100, (n.mor ?? 70) + 5); else { n.mor = Math.max(0, (n.mor ?? 70) - 20); hungry++; }
    if (medico) n.hp = n.max || 80;
    if ((n.mor ?? 70) <= 10 && !n.lia) { n.follow = false; n.mode = 'follow'; n.hx = n.x; n.hz = n.z; n.roam = 1; const it = []; for (const k of [bagT(n), bagP(n)]) { for (const s of G.cont[k] || []) if (s) it.push(s); delete G.cont[k]; } dropBag(G.com.x + 1.5, G.com.z, it); comLog(`${n.name} se n'è andat${bio(n).fem ? 'a' : 'o'}: troppa fame e paura.`); toast(`${n.name} ha lasciato la comunità`, '#ff6a5a'); }
  }
  if (hungry) { comLog(`${hungry} ${hungry === 1 ? 'persona è rimasta' : 'persone sono rimaste'} senza cibo o acqua.`); toast('La comunità ha fame: metti cibo e acqua nel magazzino', '#ffb48a'); }
  saveFollowers();
}
function comTick(dt) {
  const hb = document.getElementById('bCom'); if (hb) hb.hidden = !(G.com || followers().length);
  if (!G.com) return; G.com.tt = (G.com.tt || 0) + dt; if (G.com.tt >= COM_T) { G.com.tt -= COM_T; comTurn(); }
  const day = Math.floor(G.t / CYC); if (G.com.day !== day) { G.com.day = day; comDay(); }
}
// dove si mette ogni membro: alla sua postazione, oppure attorno alla bandiera
function comGoal(n) {
  const W = WORKS[n.work || 'riposo'], st = W && W.need && comNear(W.need)[0], a = (strHash(n.id) % 360) / 57.3;
  return st ? { x: st.x + Math.cos(a) * 1.4, z: st.z + Math.sin(a) * 1.4 } : { x: G.com.x + Math.cos(a) * 3.2, z: G.com.z + Math.sin(a) * 3.2 };
}
/* ---- schermata a carte ---- */
const comOpen = () => { const e = document.getElementById('comP'); return e && !e.hidden; };
function openCom() { if (!G) return; let e = document.getElementById('comP'); if (!e) { e = document.createElement('div'); e.id = 'comP'; document.body.appendChild(e); } e.hidden = false; S.paused = true; comRender(); }
function closeCom() { const e = document.getElementById('comP'); if (e) e.hidden = true; S.paused = false; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function comCard(n) {
  comInit(n); const r = RAR[n.rar], b = bio(n), t = n.rar === 'epico' ? TAL[b.job.k] : null, inCom = n.mode === 'com', need = comXpNeed(n.lvl);
  const works = Object.entries(WORKS).map(([k, w]) => `<button class="cw${n.work === k ? ' on' : ''}" data-w="${k}" data-id="${esc(n.id)}" title="${esc(w.d)}">${w.ico} ${w.n}</button>`).join('');
  return `<div class="ccard ${n.rar}" style="--rc:${r.col}">
    <div class="cc-top"><div class="cc-av">${esc(n.name[0])}</div><div class="cc-nm"><b>${esc(n.name)}</b><span class="cc-r">${r.n}</span><small>${esc(jobName(n))}</small></div><div class="cc-lv">Lv ${n.lvl}</div></div>
    <div class="cc-bar"><i style="width:${n.lvl >= 10 ? 100 : Math.round(n.xp / need * 100)}%"></i></div>
    <div class="cc-st">❤ ${Math.round(n.hp)}/${n.max || 80} · Umore ${Math.round(n.mor ?? 70)}%</div>
    ${t ? `<div class="cc-tal">★ ${esc(t[1])}</div>` : `<div class="cc-tal dim">Sale di livello lavorando: a livello 5 vale quanto un epico</div>`}
    ${inCom ? `<div class="cc-w">${works}</div><div class="cc-wd">${esc(WORKS[n.work].d)}</div>` : ''}
    <div class="cc-act">${inCom ? `<button data-go="${esc(n.id)}">👣 Vieni con me</button>` : G.com ? `<button data-send="${esc(n.id)}">🏠 Manda alla comunità</button>` : ''}</div></div>`;
}
function comRender() {
  const e = document.getElementById('comP'); if (!e) return; const M = followers().map(comInit), inC = M.filter(n => n.mode === 'com'), out = M.filter(n => n.mode !== 'com');
  const food = ['cibo', 'carnecotta', 'verdura', 'pesce'].reduce((a, id) => a + sCount(id), 0) + Math.floor(sCount('bacche') / 2), water = sCount('acqua'), days = inC.length ? Math.floor(Math.min(food, water) / inC.length) : 0;
  e.innerHTML = `<div class="com-box"><div class="com-h">${G.com ? `<input id="comName" maxlength="28" value="${esc(G.com.name)}"><span class="com-sub">${inC.length} ${inC.length === 1 ? 'persona' : 'persone'} · cibo ${food} · acqua ${water} · ${inC.length ? (days >= 1 ? 'scorte per ' + days + (days === 1 ? ' giorno' : ' giorni') : '<b class="warn">scorte finite!</b>') : 'nessuno al lavoro'}</span>` : `<b>Nessuna comunità</b><span class="com-sub">Costruisci la Bandiera della comunità (in Base) per fondarla</span>`}<button id="comX">✕</button></div>
    ${G.com ? `<div class="com-tools"><button id="comStore">📦 Magazzino</button><button id="comDep">⬇ Deposita cibo e acqua</button></div>` : ''}
    ${inC.length ? `<div class="sec"><span>Nella comunità</span></div><div class="com-cards">${inC.map(comCard).join('')}</div>` : ''}
    ${out.length ? `<div class="sec"><span>Con te</span></div><div class="com-cards">${out.map(comCard).join('')}</div>` : ''}
    ${!M.length ? '<p class="com-empty">Non hai ancora compagni. Aiuta i sopravvissuti che incontri: dopo un favore si uniscono a te.</p>' : ''}
    ${G.com && G.com.log && G.com.log.length ? `<div class="sec"><span>Ultime notizie</span></div><ul class="com-log">${G.com.log.slice(0, 6).map(l => '<li>' + esc(l) + '</li>').join('')}</ul>` : ''}</div>`;
  e.querySelector('#comX').onclick = closeCom;
  const nm = e.querySelector('#comName'); if (nm) nm.onchange = () => { G.com.name = nm.value.trim() || 'Comunità di Kevin'; save(); };
  const st = e.querySelector('#comStore'); if (st) st.onclick = () => { closeCom(); openContainer({ id: COM_STORE, k: 'cassa', x: G.com.x, z: G.com.z, title: 'Magazzino · ' + G.com.name }, 40); };
  const dp = e.querySelector('#comDep'); if (dp) dp.onclick = () => { let k = 0; for (let i = 0; i < G.inv.length; i++) { const s = G.inv[i]; if (s && (FOODS[s.id] || s.id === 'verdura' || s.id === 'acqua')) { const left = sAdd(s.id, s.n); k += s.n - left; if (left) s.n = left; else G.inv[i] = null; } } toast(k ? 'Depositati ' + k + ' tra cibo e acqua' : 'Non hai cibo o acqua da depositare', k ? '#9fd67a' : '#c9c0aa'); save(); comRender(); };
  e.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const n = npcs.find(q => q.id == b.dataset.id); if (!n) return; n.work = b.dataset.w; const W = WORKS[n.work]; if (W.need && !comNear(W.need).length) toast(`Per questo lavoro serve: ${PIECES[W.need].n.toLowerCase()} vicino alla bandiera`, '#ffb48a'); saveFollowers(); comRender(); });
  e.querySelectorAll('[data-send]').forEach(b => b.onclick = () => { const n = npcs.find(q => q.id == b.dataset.send); if (!n) return; comInit(n); n.mode = 'com'; comLog(`${n.name} si è unit${bio(n).fem ? 'a' : 'o'} alla comunità.`); saveFollowers(); comRender(); });
  e.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const n = npcs.find(q => q.id == b.dataset.go); if (!n) return; n.mode = 'follow'; saveFollowers(); comRender(); });
}
{ const hb = document.getElementById('bCom'); if (hb) hb.onclick = () => openCom(); }
/*</com>*/

window.ZM = { scene, T, cam, chunks, openPanel, missionPanel, objHint, CARM_, UAL, addItem, STORY, sagaTick, sagaEnd, rapimento, allies, trust, SCUOLA, LIACAR, feritoEvent, gretaTalk, allyTalk, ENDINGS, ATLAS, biomeOf, FLIPS, SPLAT, BMAP, barrNeeds, barrHouseDlg, startBarrHouse, finishBarrHouse, drawPlan, ensureWatch,  saveFollowers, openCom, comTurn, comDay, comFound, comMembers, store,  caveLevel, spawnFeast, feasts, tapWorld, favorTick, npcDie, dropBag, shelterFor, toScreen, corpses: () => corpses, killZombie, followerMenu, enterCave, exitCave, buildCave, caveAt, hero, camOcc, camInHouse, startBuild, stopBuild, furnMenu, furnTick, syncBuilds, camInHouse, TREEHID, TM, roadX, roadZ, spawnNpc, favorStart, favorObj, fav: () => FAVS, recruitMenu, mem, npcHit, nearestRoad, raidStart, raid: () => RAID, npcs: () => npcs, openDialog, stTgt: () => { const o = storyObj(); return o && (o.tgt || STORY_TGT[o.t] || (() => "none"))(); }, addBuild, onScr, litAt, HT, handL, useItem, hitFoe, babble, barrHp, blockedAt, nearWin, vaultTarget, doVault, tutObj, TUT, voicePitch,  dlgClose, dodge, freeAim, aimPick, cam, aimRay, ANM, GEO_HI, propInst, scene, PROPS, sysDlg, carMenu, liaN, SF, sleep, storyTick, RECIPES, PIECES, IT, count, take, forceHouse, save, loadMode, finishSearch, startSearch, get HI_OK() { return HI_OK; }, ROCCA, carMenu, startDrive, exitCar, learnBook, storyTick, STORY, DEPOT, ensureStoryCar, nearCar, openContainer, joinParty, followerMenu, bio, partyTick, talkMenu, poiAt, townName, worldTick, settle, ans, spawnAnimal, cookMeat, spawnFeast, spawnMigration, spawnTraveler, feasts, watchOn, markMenu, die, spawnEvent, ZT, biomeOf, attack, pickTarget, updateChunks, SPEC, gainXP, openSkills, addBuild, syncBuilds, npcs, spawnNpc, openDialog, betray, refreshHero: () => refreshHero(), tick: (dt, n) => { for (let i = 0; i < n; i++) { if (!S.paused) step(dt); light(0); animate(dt, i * dt); } }, spawnZombie, get G() { return G; }, get hero() { return hero; }, ASSETS, S, zs, builds, chunks, act, context, step, openPanel, houseAt, addItem };
requestAnimationFrame(loop);
}
