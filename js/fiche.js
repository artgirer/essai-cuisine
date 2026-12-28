
import { cle } from './mesure.js';
import { enNombre, JUS, lireArticle, nombreLu } from './courses.js';
import { CIQUAL } from './ciqual.js';
const TABLE = [
  ['noix de muscade|muscade', '', null, 0, 1, 'E'],
  ['pommes? de terre', '🥔', 4008, 130, 1], ['patates? douces?', '🍠', 4101, 250, 2], ['carottes?', '🥕', 20009, 100, 0], ['courgettes?', '🥒', 20020, 250, 0], ['concombres?', '🥒', 20019, 350, 0], ['oignons?|echalotes?', '🧅', 20034, 100, 1], ['ail', '🧄', 11000, 5, 1],
  ['sauces? tomates?|tomates? (concassees?|pelees?)|(pulpe|coulis|puree|concentre) de tomates?', '🥫', 25525, 400, 1, 'E'], ['tomates?', '🍅', 20276, 120, 0], ['aubergines?', '🍆', 20053, 250, 0, 'L'], ['poivrons?', '🫑', 20041, 180, 0], ['brocolis?', '🥦', 20057, 400, 0],
  ['blettes?', '🥬', 20004, 700, 2, 'L'], ['epinards?', '🥬', 20059, null, 0, 'L'], ['choux? fleurs?', '', 20016, 900, 0, 'L'], ['choux?|chou \\w+', '🥬', 20069, 900, 0, 'L'], ['salades?|laitues?|mache|roquette', '🥬', 20270, 200, 0, 'L'], ['champignons?', '🍄', 20056, 20, 0], ['avocats?', '🥑', 13004, 200, 0],
  ['courges?|potirons?|potimarrons?|butternuts?', '', 20139, 1000, 2, 'L'], ['navets?', '', 20064, 130, 0, 'L'], ['panais', '', 20181, 150, 2, 'L'], ['poireaux?', '', 20039, 200, 0], ['betteraves?', '', 20091, 200, 0, 'L'], ['haricots? verts?', '', 20061, null, 0, 'L'],
  ['haricots? (rouges?|blancs?)|flageolets?', '🫘', 20524, 250, 1], ['pois chiches?', '🫘', 20532, 265, 1], ['lentilles?', '🫘', 20359, null, 1], ['petits pois', '🫛', 20036, 265, 1], ['mais', '🌽', 20066, 285, 1],
  ['thym|laurier|romarin|origan|herbes de provence', '🌿', null, 0, 1, 'E'], ['coriandre|persil|basilic|menthe|ciboulette|aneth|sauge|estragon', '🌿', null, 0, 0, 'L'], ['harissa|tabasco', '🌶️', null, 0, 2, 'E'], ['piments?', '🌶️', null, 0, 1, 'E'], ['gingembre', '🫚', 11074, 30, 2, 'L'],
  ['citrons?|jus de citron|zestes? de citron', '🍋', 13009, 100, 0], ['pommes?', '🍎', 13039, 150, 0], ['poires?', '🍐', 13037, 170, 0], ['bananes?', '🍌', 13005, 120, 0], ['oranges?|clementines?|mandarines?', '🍊', 13034, 150, 0], ['fraises?', '🍓', 13014, 15, 0, 'L'], ['myrtilles?|framboises?', '🫐', 13028, null, 0, 'L'], ['cerises?', '🍒', 13008, 8, 0, 'L'],
  ['raisins? secs?', '', 13046, null, 1, 'E'], ['raisins?', '🍇', 13395, null, 0], ['peches?|abricots?', '🍑', 13043, 120, 0, 'L'], ['ananas', '🍍', 13002, 900, 0, 'L'], ['mangues?', '🥭', 13025, 300, 0, 'L'], ['(lait|creme|noix) de coco|coco', '🥥', 18041, 400, 1],
  ['noix de beurre', '🧈', 16400, 10, 1], ['noisettes?|noix|cerneaux de noix|chataignes?|marrons?|amandes?', '🌰', 15004, null, 1, 'E'], ['cacahuetes?|beurre de cacahuete', '🥜', 15202, null, 1], ['olives?', '🫒', 13184, 4, 1],
  ['jaunes? d oeufs?|blancs? d oeufs?|oeufs?', '🥚', 22000, 55, 1], ['beurre', '🧈', 16400, 250, 1], ['lait', '🥛', 19023, null, 1], ['creme', '🥛', 19410, 200, 0], ['yaourts?|skyr|fromage blanc', '🥛', 19646, 125, 0],
  ['gruyere|emmental|comte|cantal|beaufort|fromage rape', '🧀', 12115, null, 1], ['parmesan|pecorino|grana', '🧀', 12120, null, 1, 'F'], ['ricotta', '🧀', 19585, 250, 0, 'F'], ['mozzarella', '🧀', 19590, 125, 0], ['feta', '🧀', 12066, 200, 0], ['fromages?( de chevre)?|chevre|camembert|cheddar|roquefort|bleu', '🧀', 12115, null, 0, 'F'],
  ['riz', '🍚', 9100, null, 1], ['(feuilles?|plaques?) de lasagnes?|lasagnes?', '🍝', 9810, 18, 1], ['pates? (brisees?|feuilletees?|sablees?|a tartes?|a pizzas?|a crepes?|a choux)', '🥧', 23410, 230, 0], ['pates|spaghettis?|penne|macaronis?|tagliatelles?|coquillettes?', '🍝', 9810, null, 1],
  ['semoule|boulgour|quinoa', '🌾', 9610, null, 1], ['farine|maizena|fecule', '🌾', 9436, null, 1], ['flocons? d avoine|avoine', '🌾', 32140, null, 1], ['chapelure', '🍞', 7500, null, 1, 'E'], ['pains?|baguette|croutons?', '🍞', 7001, 40, 1],
  ['huile d olives?', '🫒', 17130, 10, 1], ['huile( de \\w+)?', '', 17130, 10, 1], ['sucre|cassonade', '', 31016, 5, 1, 'E'], ['miel', '🍯', 31008, null, 1], ['chocolat|pepites? de chocolat|cacao', '🍫', 31074, null, 1], ['gros sel|sel|fleur de sel', '🧂', null, 0, 1], ['poivre', '', null, 0, 1],
  ['vin (rouge|blanc)|vin', '🍷', 5214, null, 0, 'B'], ['bouillon', '🍲', 25948, 500, 1, 'E'], ['moutarde', '', 11013, null, 1], ['vinaigre( \\w+)?', '', 11018, null, 1], ['tahin|puree de sesame', '', 15203, null, 2, 'E'], ['levure( chimique| de boulanger)?|bicarbonate', '', null, 0, 1, 'E'],
  ['(?:batons? de )?cannelle|cumin|paprika|curry|curcuma|clous? de girofle|quatre epices|vanille|extrait de vanille|epices?', '', null, 0, 1, 'E'], ['ras el hanout|sumac|zaatar|safran', '', null, 0, 2, 'E'], ['eau|glacons?', '💧', null, 0, 1], ['cafe', '☕', null, null, 1],
  ['radis|celeris?( raves?| branches?)?|asperges?|artichauts?|endives?|cresson|petits oignons', '', null, null, 0, 'L'], ['fenouils?|topinambours?|rutabagas?|salsifis|rhubarbe|citronnelle|citrons? verts?', '', null, null, 2, 'L'], ['bouquets? garnis?', '🌿', null, 0, 1, 'L'], ['mascarpone|raclette|reblochon|burrata|halloumi|mimolette', '🧀', 12115, null, 0, 'F'],
  ['pignons?( de pin)?|pistaches?|noix de (cajou|pecan|macadamia)', '🌰', 15004, null, 2, 'E'], ['graines? de \\w+|graines?|sesame', '', null, null, 2, 'E'], ['bieres?|cidre|porto|rhum|cognac|marsala|limonade|jus de \\w+', '', null, null, 0, 'B'], ['sauces? soja|sauces?|ketchup|mayonnaise|concentre|pesto|cornichons?|capres?|anchois|gelatine|agar agar|sirop d erable|sirop|confitures?|biscuits?|speculoos|boudoirs?|brioches?', '', null, null, 1, 'E'],
  ['gigots?|epaules?|palerons?|rotis?|cotes?|cotelettes?|escalopes?|filets? mignons?|joues?|jarrets?|gites?|onglets?|bavettes?|echines?|chair a saucisse|chipolatas?|boudins?|chorizo|rosbif|magrets?|canards?|lapins?|pintades?', '🥩', null, 125, 0, 'F'], ['tofu|tempeh|seitan', '', null, 200, 2, 'F'], ['moules|saint jacques|calamars?|lieu|dorades?|bar|truites?|merlans?|harengs?|lotte|poulpes?', '🐟', null, null, 0, 'F'],
  ['poulet|blancs? de poulet|cuisses? de poulet|dinde', '🍗', null, 150, 0, 'F'], ['lardons?|bacon|jambon', '🥓', null, null, 0, 'F'], ['boeuf|veau|agneau|porc|steaks?|viandes?|saucisses?|merguez', '🥩', null, 125, 0, 'F'], ['poissons?|saumon|thon|cabillaud|colin|sardines?|maquereaux?', '🐟', null, 130, 0, 'F'], ['crevettes?|gambas', '🦐', null, null, 0, 'F'],
].map(([mots, image, code, piece, placard, rayon]) => ({ r: new RegExp(`^(?:${mots})(?= |$)`), image, code, piece, placard: placard === 1, rare: placard === 2, rayon: { L: 'Fruits et légumes', F: 'Frais', E: 'Épicerie', B: 'Boissons' }[rayon] ?? (/🧈|🥛|🧀|🥚|🥧/u.test(image) ? 'Frais' : /[🥔🍠🥕🥒🧅🧄🍅🍆🫑🥦🥬🍄🥑🌿🍋🍎🍐🍌🍊🍓🍒🍇🍑]/u.test(image) ? 'Fruits et légumes' : 'Épicerie') }));
const VALEURS = new Map(CIQUAL.map((x) => [x[0], x]));
const DEBUT = /^(?:quelques|chair d(?:e)?|tetes? d(?:e)?|pieds? d(?:e)?|coeurs? d(?:e)?|paves? d(?:e)?|dos d(?:e)?|darnes? d(?:e)?|rouleaux? d(?:e)?|tiges?|boules?|buches?|cubes?|beaux?|bel|belles?|gros|grosses?|petite?s?|grande?s?|jeunes?|bonne?s?|bottes?|bouquets?|poignees?|gousses?|brins?|branches?|feuilles?|tranches?|pincees?|noix de(?= beurre)|jus d(?:e|un)?|zestes? d(?:e|un)?|filets? d(?:e)?|morceaux? d(?:e)?|moities? d(?:e)?|reste d(?:e)?|d|de|du|des|un|une) /;
export function connaitre(nom) {
  let n = cle(nom); for (let i = 0; i < 6; i += 1) { const x = TABLE.find((t) => t.r.test(n)); if (x) return x; const m = DEBUT.exec(n); if (!m) return null; n = n.slice(m[0].length); }
  return null;
}
export const estRepere = (x) => /:\s*$/.test(x);
const SUITE = /((?:(?<!\d),\s*|,\s+|\s+et\s+|\s+\+\s+)(?=[\d½¼¾]|une? )(?![^(]*\)))/;
const NATURE = /^(?:gros |fleur de )?sel(?: fin| de mer)?(?:,| et )/i;
export function separer(texte) {
  const l = String(texte).split(SUITE).filter((_, i) => i % 2 === 0).flatMap((x) => (NATURE.test(x.trim()) ? x.split(/,\s*|\s+et\s+/) : [x])).map((x) => x.trim()).filter(Boolean);
  return l.map((x, i) => { if (!i) return x; const pour = /^([\d½¼¾][\d.,/½¼¾ ]*(?:kg|g|cl|ml|l)?)\s+(?:pour|de plus|en plus)(?![a-zà-ÿ])/i.exec(x); if (pour) return `${pour[1].trim()} de ${lireArticle(l[i - 1]).nom}`; return /^\S+ (?:jaunes?|blancs?)$/i.test(x) && /œuf|oeuf/i.test(l[i - 1]) ? `${x} d’œuf` : x; });
}
export const imageDe = (texte) => connaitre(lireArticle(separer(texte)[0] ?? '').nom)?.image ?? '';

const ENTRE = /\((?:environ )?(\d+(?:[.,]\d+)?) ?(kg|g|cl|ml|l)\b/i; const EN_G = { kg: 1000, g: 1, cl: 10, ml: 1, l: 1000 };
function grammes(a, x) {
  const e = ENTRE.exec(a.nom); if (e) return Number(e[1].replace(',', '.')) * EN_G[e[2].toLowerCase()];
  if (a.mesure) return a.mesure.v * 1000; if (/gousse/.test(a.contenant)) return (a.n ?? 1) * 5; if (/filet/.test(a.contenant)) return 10; if (/pinc|brin|branche|tige|pointe|feuille(?!.*lasagne)/.test(a.contenant)) return a.contenant.startsWith('feuille') && x.piece > 5 ? (a.n ?? 1) * x.piece : 0;
  return x.piece === null ? null : (a.n ?? 1) * x.piece;
}
export function apports(r) {
  let k = 0; let p = 0; let su = 0; let tous = 0;
  for (const texte of r.ingr.filter((x) => !estRepere(x)).flatMap(separer)) {
    const a = lireArticle(texte); const x = connaitre(a.nom); if (x && !x.code && x.piece === 0) continue; if (/🍗|🥓|🥩|🐟|🦐/.test(x?.image ?? '')) return null; tous += 1; // la table copiée d'Élan n'a pas les viandes
    const v = x?.code ? VALEURS.get(x.code) : null; const g = v ? grammes(a, x) : null; if (g === null || !v) continue; su += 1; k += ((v[2] ?? 0) * g) / 100; p += ((v[3] ?? 0) * g) / 100;
  }
  return tous && su / tous >= 0.75 ? { k: Math.round(k / r.portions), p: Math.round(p / r.portions) } : null;
}

const OUTILS = [['four', /\bfour\b|\benfourn/], ['faitout', /\bfaitout|\bmarmite/], ['cocotte', /\bcocotte/], ['casserole', /\bcasserole/], ['poêle', /\bpoele\b/], ['grand plat', /grand plat/], ['plat à tarte', /plat a tarte|moule a tarte/], ['plat allant au four', /dans un plat\b(?! a tarte)|fond d un plat|le plat au four/], ['moule', /\bmoule\b(?! a tarte)/], ['ramequins', /\bramequins?/],
  ['saladier', /\bsaladier/], ['bol', /\bbol\b/], ['mixeur', /\bmixe[zr]?\b|\bmixeur/], ['fouet', /\bfouet/], ['râpe', /\brape[zr]?\b/], ['passoire', /\begoutt|\bpassoire/], ['presse-purée', /ecrasez les pommes de terre|presse puree/], ['plaque de four', /\bplaque\b(?! notee)/], ['papier cuisson', /papier cuisson/], ['rouleau', /\brouleau/], ['panier vapeur', /a la vapeur/], ['bocaux', /\bbocaux/]];
export function materielDe(r) {
  if (Array.isArray(r.materiel)) return r.materiel; const t = cle(r.etapes.map((e) => `${e.t} ${e.d}`).join(' ')); const l = OUTILS.filter(([, x]) => x.test(t)).map(([nom]) => nom);
  if (!/faitout|marmite|cocotte|casserole|sauteuse|\bwok\b|\bpoele/.test(t)) { if (/\bmijot|\bebullition|\bbouillir|\bfremir/.test(t)) l.splice(l[0] === 'four' ? 1 : 0, 0, 'casserole'); else if (/\b(?:revenir|saisir|saisissez)\b/.test(t)) l.splice(l[0] === 'four' ? 1 : 0, 0, 'poêle'); }
  return l;
}

const FRACTIONS = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
const virgule = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
function arrondir(n) { if (n >= 4) return Math.round(n); const e = Math.floor(n + 1e-9); return Math.max(0.25, e + FRACTIONS.reduce((a, [f]) => (Math.abs(f - n + e) < Math.abs(a - n + e) ? f : a), 0)); }
export function pieces(n) { const q = arrondir(n); const e = Math.floor(q); return [e || '', FRACTIONS.find(([f]) => Math.abs(f - q + e) < 1e-6)[1]].filter(Boolean).join(' '); }
function mesure(n, u) {
  let v = n; let x = u.toLowerCase(); if (x === 'g' && v >= 1000) { v /= 1000; x = 'kg'; } else if (x === 'cl' && v >= 100) { v /= 100; x = 'l'; } else if (x === 'kg' && v < 1) { v *= 1000; x = 'g'; } else if (x === 'l' && v < 1) { v *= 100; x = 'cl'; }
  if (x === 'g' || x === 'ml') v = v >= 20 ? Math.round(v / 5) * 5 : Math.round(v); else if (x === 'cl') v = v >= 10 ? Math.round(v) : Math.round(v * 2) / 2; else v = Math.round(v * 20) / 20; return `${virgule(v)} ${x}`;
}
const accorder = (t, avant, apres) => ((avant < 2) === (apres < 2) ? t : enNombre(t, apres));
const NB = '\\d+ ?[½¼¾⅓⅔]|\\d+ \\d\\/\\d(?!\\d)|\\d+\\s*\\/\\s*\\d+|\\d+(?:[.,]\\d+)?|[½¼¾⅓⅔]|(?:une?|deux|trois|quatre|cinq|six)(?= )';
function ligneFois(t, k) {
  const jus = JUS.exec(t); if (jus) { const x = ligneFois(t.slice(jus[0].length), k); return `${jus[1]}${/^1 /.test(x) ? '’' : 'e '}${x}`; }
  const m = new RegExp(`^(${NB})(?:(\\s*(?:à|-|ou)\\s*)(${NB}))?(\\s*)(?:(kg|g|cl|ml|l)(?![a-zà-ÿ]))?`, 'i').exec(t); if (!m) return t;
  const [tout, a, lien, b, , u] = m; const suite = t.slice(tout.length).replace(new RegExp(`\\((environ )?(\\d+(?:[.,]\\d+)?) ?(kg|g|cl|ml|l)\\b`, 'i'), (x, e = '', n, w) => `(${e}${mesure(nombreLu(n) * k, w)}`);
  if (u) return `${b ? `${virgule(nombreLu(a) * k)} à ` : ''}${mesure(nombreLu(b ?? a) * k, u)}${suite}`;
  const n = nombreLu(b ?? a); return `${b ? `${pieces(nombreLu(a) * k)}${lien}` : ''}${pieces(n * k)} ${accorder(suite.trimStart(), n, arrondir(n * k))}`;
}
export const pourParts = (texte, k) => (k === 1 ? texte : String(texte).split(SUITE).map((x, i) => (i % 2 ? x : ligneFois(x, k))).join(''));
export function couper(texte) { const m = new RegExp(`^((?:${NB})(?:\\s*(?:à|-|ou)\\s*(?:${NB}))?(?:\\s*(?:kg|g|cl|ml|l)(?![a-zà-ÿ]))?)\\s*(.*)$`, 'i').exec(texte); return m ? [m[1], m[2]] : ['', texte]; }
export const insecable = (texte) => String(texte ?? '').replace(/(\d|…) (?=(?:g|kg|cl|ml|dl|l|min|h|s|cm|mm|°C|°|%|€|parts?|personnes?)(?![\wÀ-ÿ]))/g, '$1\u00a0');
