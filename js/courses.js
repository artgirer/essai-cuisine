
import { classer, famille } from './familles.js';
import { PAQUETS } from './reperes-prix.js';
import { cle } from './mesure.js';
import { nouvelId, toucher } from './modele.js';

const CONTENANT = 'bo[iî]te|bocal|bocaux|pot|paquet|brique|bouteille|sachet|plaquette|barquette|filet|botte|tranche|gousse|pinc[ée]e|part|sac|cube|tube|brin|feuille|bouquet|poign[ée]e|conserve|bloc|branche|morceau|morceaux|tige|boule|b[uû]che|pointe de couteau|cm|centim[èe]tre'; const TAILLE = '(?:petite?|grande?|gros|grosse|beau|belle|bonne?)';
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, dix: 10, 'demi': 0.5, 'une demi': 0.5, 'un demi': 0.5, '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
const MESURES = { kg: ['kg', 1], kilo: ['kg', 1], g: ['kg', 0.001], gr: ['kg', 0.001], gramme: ['kg', 0.001], l: ['L', 1], litre: ['L', 1], dl: ['L', 0.1], cl: ['L', 0.01], ml: ['L', 0.001] };
const CUILLERE = /^(?:(?:petite|grande|bonne|belle|grosse)s? )?(?:c(?:uil(?:l(?:[eè]r(?:[ée]?e)?)?)?)?s?\.? ?(?:à|a)\.? ?(soupe|s\.?|caf[ée]|c\.?|th[ée]|dessert)|(cs|càs|cas|cc|càc|cac)|tasse|verre)s?(?![a-zà-ÿ])\s*(?:(?:rase|bomb[ée]e|pleine|g[ée]n[ée]reuse)s? )?/i;
const DE = /^(?:de la |de l['’] ?|du |des |de |d['’] ?)/i;
const UN_NOMBRE = '\\d+ ?[½¼¾⅓⅔]|\\d+ \\d\\/\\d(?!\\d)|\\d+\\s*\\/\\s*\\d+|\\d+(?:[.,]\\d+)?|[½¼¾⅓⅔]|(?:(?:une? )?demi|une?|deux|trois|quatre|cinq|six|dix)(?=[ -])';
export function nombreLu(t) {
  const x = String(t).trim().toLowerCase(); const m = /^(\d+) ?([½¼¾⅓⅔]|\d\/\d)$/.exec(x); if (m && !(m[2].includes('/') && !x.includes(' '))) return Number(m[1]) + nombreLu(m[2]);
  const f = /^(\d+)\s*\/\s*(\d+)$/.exec(x); return f ? Number(f[1]) / Number(f[2]) : NOMBRES[x] ?? Number(x.replace(',', '.'));
}
const DEBUT = new RegExp(`^(${UN_NOMBRE})(?:\\s*(?:à|-|–|ou)\\s*(${UN_NOMBRE})(?![\\d.,]*\\s*%))?[ -]*`, 'i');
export const JUS = /^((?:le |les )?(?:jus|zestes?)(?: r[âa]p[ée]s?)?(?:,? et (?:le |les )?(?:jus|zestes?)(?: r[âa]p[ée]s?)?)? d)(?:e |['’] ?)(?=\d|[½¼¾]|(?:une?|demi|deux|trois|quatre) )/i;
export function lireArticle(texte) {
  let t = String(texte ?? '').replace(/[\u00a0\u202f]/g, ' ').replace(/^[\s\-–•*]+/, '').replace(/\s+/g, ' ').trim();
  const r = { n: null, contenant: '', mesure: null, cuillere: false, nom: '' };
  t = t.replace(JUS, ''); const nb = DEBUT.exec(t);
  if (nb) { r.n = nombreLu(nb[2] ?? nb[1]); t = t.slice(nb[0].length); const lot = /^[x×] ?(?=\d)/i.exec(t); if (lot) { const x = /^(\d+(?:[.,]\d+)?)\s*/.exec(t.slice(lot[0].length)); r.n *= nombreLu(x[1]); t = t.slice(lot[0].length + x[0].length); } }
  const c = r.n !== null || /^(cuill|c\.)/i.test(t) ? CUILLERE.exec(t) : null;
  if (c) { r.cuillere = true; const petite = /caf|th|^c\.?$/i.test(c[1] ?? '') || /^(cc|càc|cac)$/i.test(c[2] ?? ''); r.mesure = /^(tasse|verre)/i.test(c[0]) ? { v: 0.2 * (r.n ?? 1), u: 'L' } : { v: (petite ? 0.005 : 0.015) * (r.n ?? 1), u: 'L' }; r.n = null; t = t.slice(c[0].length); }
  const m = r.n !== null && !r.mesure ? /^(kg|kilos?|grammes?|gr|g|litres?|dl|cl|ml|l)(?![a-zà-ÿ])\.?\s*/i.exec(t) : null;
  if (m) { const [u, k] = MESURES[m[1].toLowerCase().replace(/(?<=kilo|gramme|litre)s$/, '')]; r.mesure = { v: r.n * k, u }; r.n = null; t = t.slice(m[0].length); }
  t = t.replace(DE, '');
  const k = /^bouquets? garnis?/i.test(t) ? null : new RegExp(`^((?:${TAILLE}s? )?(?:${CONTENANT})s?)(?![a-zà-ÿ])\\s*`, 'i').exec(t);
  if (k && t.length > k[0].length) {
    r.contenant = k[1].toLowerCase(); t = t.slice(k[0].length).replace(/^(?:tr[èe]s )?(?:fine|[ée]paisse|belle|petite|grosse)s? (?=d(?:e |['’]))/i, '');
    const dedans = /^\(?(?:de )?(\d+(?:[.,]\d+)?) ?(kg|g|cl|ml|l)\)?(?![a-zà-ÿ])\s*/i.exec(t);
    if (dedans) { const [u, x] = MESURES[dedans[2].toLowerCase()]; r.mesure = { v: (r.n ?? 1) * nombreLu(dedans[1]) * x, u }; t = t.slice(dedans[0].length); }
    t = t.replace(DE, '');
  }
  if (/^(?:petit |grand |bon )?filet$/.test(r.contenant) && /^(?:huile|vinaigre|jus|citron|lait|cr[èe]me|miel|sirop)/i.test(t)) { r.mesure = { v: 0.01 * (r.n ?? 1), u: 'L' }; Object.assign(r, { cuillere: true, n: null, contenant: '' }); }
  const noix = /^(?:(?:belle|bonne|grosse|petite)s? )?(?:noix|noisettes?) de (?=beurre)/i.exec(t); if (noix) { r.mesure = { v: 0.01 * (r.n ?? 1), u: 'kg' }; Object.assign(r, { cuillere: true, n: null }); t = t.slice(noix[0].length); }
  r.nom = t.replace(/\s*\((?:facultatif|optionnel)\)\s*$/i, '').trim();
  return r;
}

const L = 'Fruits et légumes';
const ALIAS = [
  [/^lentilles?.* (en )?(boite|conserve)|^lentilles? (cuites?|egouttees?)/, 'lentilles-boite'], [/^(pulpe|chair|coulis|puree) de tomates?|^tomates? (concassees?|pelees?|entieres? pelees?|en (boite|conserve|des))/, 'pulpe-tomate'],
  [/^tomates? (cerises?|sechees?|confites?)|^haricots? verts? frais/, null], [/^huile( vegetale| neutre)?$/, 'huile-tournesol'], [/^(filet d )?huile d olives?/, 'huile-olive'], [/^(poelee|legumes? (wok|pour wok)|wok)/, 's-legumes'],
  [/^(tortillas?|wraps?)$/, 'tortillas-ble'], [/^(soupe|veloute)/, 'soupe'], [/^fromage rape|^(emmental|gruyere|parmesan) rape/, 'rape'], [/^emmental$/, 'emmental'], [/^(spaghettis?|penne|coquillettes?|fusillis?|macaronis?|farfalles?|tagliatelles?|linguines?|rigatonis?)( |$)/, 'pates'],
  [/^riz( basmati| thai| long| rond)?( en sachets?)?$/, 'riz'], [/^(sel|poivre|eau)( |$)/, null], [/^creme de coco|^lait de coco/, 'lait-coco'], [/^gnocchis?/, 'gnocchi'], [/^crepes?/, 'crepes'], [/^oeufs?/, 'oeufs'], [/^pates? (brisees?|feuilletees?|sablees?|a pizzas?|a tartes?)/, 'pate-feuilletee'], [/^pates a /, null],
];
const EN_BOITE = /^(boite|bocal|bocaux|pot|conserve)/;
export function familleArticle({ nom, contenant = '', ou = null }) {
  const n = cle(nom); const boite = EN_BOITE.test(cle(contenant)); if (!n) return null;
  if (boite && /^lentilles?/.test(n)) return 'lentilles-boite';
  if (boite && /^tomates?$/.test(n)) return 'pulpe-tomate';
  if (/surgele/.test(n)) ou = 'Surgelés';
  if (ou === 'Surgelés') { const id = classer({ nom, ou }); if (id) return id; }
  const a = ALIAS.find(([r]) => r.test(n)); if (a) return a[1];
  if (/^champignons?/.test(n) && boite) return 'champi-conserve';
  const essai = (x) => classer({ nom: x }) ?? (boite ? null : classer({ nom: x, ou: L }));
  return essai(nom) ?? essai(n.replace(/^(beaux?|belles?|gros|grosses?|petite?s?|grande?s?|jeunes?) /, '').replace(/ (emincee?s?|coupee?s?|hachee?s?|en des|en morceaux|en rondelles|frais|fraiches?|jaunes?|rouges?|mure?s?|bien .*|egouttee?s?|cuite?s?).*$/, ''));
}
const PAQUET = { ...PAQUETS, 'haricots-rouges': 0.25, 'pois-chiches': 0.265, 'haricots-verts': 0.22, 'haricots-blancs': 0.265, 'petits-pois': 0.265, 'lentilles-boite': 0.265, macedoine: 0.265, 'champi-conserve': 0.23, mais: 0.285, 'pulpe-tomate': 0.4,
  skyr: 0.15, 'yaourt-nature': 0.5, mozzarella: 0.125, creme: 0.2, 'huile-colza': 1, 'huile-olive': 0.75, riz: 0.5, gnocchi: 0.5, 'lait-coco': 0.4, 's-pizza': 0.4, comte: 0.2, tofu: 0.2, houmous: 0.2, 'carottes-rapees': 0.3, 'tortillas-ble': 0.35 };
const EGOUTTEES = new Set(['haricots-rouges', 'pois-chiches', 'haricots-verts', 'haricots-blancs', 'petits-pois', 'lentilles-boite', 'macedoine', 'champi-conserve', 'mais']);
const PIECE = { pommes: 0.15, bananes: 0.17, oranges: 0.2, clementines: 0.08, citrons: 0.12, poires: 0.17, kiwis: 0.08, avocats: 0.2, tomates: 0.12, carottes: 0.1, pdt: 0.13, oignons: 0.1, courgettes: 0.25, poireaux: 0.2, poivrons: 0.18, brocoli: 0.4, 'concombre-kg': 0.15, 'patate-douce': 0.25 };
const SAC = { filet: 1, sac: 1, sachet: 0.5, barquette: 0.25, botte: 0.5, paquet: 0.5, bouquet: 0.4 };
const singulier = (m) => cle(m).replace(new RegExp(`^${TAILLE}s? `), '').replace(/s$/, '');
export function quantite(a, f) {
  if (!f) return null;
  if (a.mesure && a.n && EN_BOITE.test(cle(a.contenant)) && EGOUTTEES.has(f.id)) return a.n * PAQUET[f.id];
  if (a.mesure) return f.unite === 'piece' ? null : a.mesure.v; // 1 litre compte pour 1 kilo : assez juste pour une estimation
  const c = singulier(a.contenant); if (/tranche|gousse|pincee|part|brin|feuille|poignee|cube|branche|morceau|tige|pointe|^cm$|centimetre/.test(c)) return null;
  if (a.n === null) return null;
  if (f.unite === 'piece') return a.n * (/boite|paquet/.test(c) ? 6 : 1);
  if (f.type === L) return a.n * (SAC[c] ?? PIECE[f.id] ?? NaN) || null;
  return a.n * (PAQUET[f.id] ?? NaN) || null;
}
function achete(l, f) {
  const q = besoinsDe(l).map((b) => quantite(enArticle(l, b), f)).filter((x) => x > 0).reduce((x, y) => x + y, 0) || null;
  if (f.type === L) return q ?? PIECE[f.id] * 4 ?? null;
  if (f.unite === 'piece') return q === null ? 6 : Math.max(q, 6) === 6 ? 6 : Math.ceil(q / 6) * 6;
  const p = PAQUET[f.id]; if (!p) return q;
  return q === null ? p : Math.max(1, Math.ceil(q / p - 0.1)) * p;
}

const H_ASPIRE = /^(haricot|houmous|hareng|hachis|harissa|halloumi|homard|hamburger)/;
const de = (nom) => (/^[aeiouhœéèêâ]/i.test(nom) && !H_ASPIRE.test(cle(nom)) ? `d’${nom}` : `de ${nom}`);
const INVARIABLES = /[sxz]$|^(?:skyr|houmous|tofu|feta|pesto|cm|golden|gala|nature|bio|burger|basmati|arborio|corail|maison|cocktail|vapeur|minute|orange|marron|crème)$/i;
const accorder = (mot, n) => { if (n < 2) return /^(bocaux|morceaux)$/i.test(mot) ? mot.replace(/aux$/i, mot.toLowerCase() === 'bocaux' ? 'al' : 'eau') : mot; if (/^bel$/i.test(mot)) return 'beaux'; return INVARIABLES.test(mot) ? mot : /(?:eau|eu|^chou)$/i.test(mot) ? `${mot}x` : /al$/i.test(mot) ? mot.replace(/al$/i, 'aux') : `${mot}s`; };
const seul = (mot) => (/^(noix|riz|ananas|cassis|mais|maïs|pois|panais|anis|skyr|houmous|jus|radis|couscous|brebis|frais|gros|épais)$/i.test(mot) ? mot : /(?:eaux|^choux)$/i.test(mot) ? mot.slice(0, -1) : mot.replace(/(?<=[a-zà-ÿœ]{3})s$/i, ''));
const ARRET = /^(?:de|d|du|des|à|au|aux|en|pour|avec|sans|et|ou|sur|par|toute?s?|deux|trois|quatre|cinq|six)$|[^a-zà-ÿœ’']/i; const SANS_ACCORD = /^(?:bien|très|non|assez|plus|moins|trop|\S+ment)$/i;
export function enNombre(nom, n) {
  if (/^chou(?:x-fleurs|-fleur)(?![a-z])/i.test(nom)) return nom.replace(/^(c)hou(?:x-fleurs|-fleur)/i, n < 2 ? '$1hou-fleur' : '$1houx-fleurs'); const l = nom.split(' ');
  for (let i = 0; i < l.length; i += 1) { if (/^de$/i.test(l[i]) && /^terre$/i.test(l[i + 1] ?? '')) { i += 1; continue; } if (ARRET.test(l[i].replace(/^d[’'].*$/, 'd'))) break; if (!SANS_ACCORD.test(l[i])) l[i] = accorder(seul(l[i]), n); } return l.join(' ');
}
const joli = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
const minuscule = (t) => (/^[A-ZÀ-ÝŒ][a-zà-ÿœ]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
const majuscule = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
const enMesure = ({ v, u }) => (u === 'kg' ? (v < 1 ? `${joli(v * 1000)} g` : `${joli(v)} kg`) : v < 1 ? `${joli(v * 100)} cl` : `${joli(v)} L`);
export function texteLigne(l) {
  const [q, ...plus] = besoinsDe(l); const nom = minuscule(l.nom);
  if (!q) return majuscule(l.contenant ? `${l.contenant} ${de(nom)}` : l.nom);
  const boites = (n) => `${joli(n)} ${enNombre(l.contenant, n)}`;
  const suite = plus.map((x) => ` + ${x.u !== 'x' ? enMesure(x) : l.contenant ? boites(x.v) : `${joli(x.v)} ${accorder('pièce', x.v)}`}`).join('');
  if (q.u !== 'x') return `${enMesure(q)} ${de(nom)}${suite}`;
  if (l.contenant) return `${boites(q.v)} ${de(nom)}${suite}`;
  const mot = nom.split(' ')[0]; return `${joli(q.v)} ${(seul(mot) !== mot) === (q.v >= 2) ? nom : enNombre(nom, q.v)}${suite}`; // déjà au bon nombre : rien ne bouge
}
const enQuantite = (a) => (a.cuillere ? null : a.contenant && a.n ? { v: a.n, u: 'x' } : a.mesure ? { v: a.mesure.v, u: a.mesure.u } : a.n !== null ? { v: a.n, u: 'x' } : null);
const enArticle = (l, b) => ({ contenant: l.contenant, n: b?.u === 'x' ? b.v : null, mesure: b && b.u !== 'x' ? b : null });
const compris = (l, x) => { const f = famille(familleArticle(l)); const [a, b] = [l.base, x].map((q) => quantite(enArticle(l, q), f)); return a > 0 && b > 0 && b <= a; };
export function besoinsDe(l) {
  const q = Object.values(l.besoins ?? {}).filter(Boolean); const s = new Map(l.base ? [[l.base.u, 0]] : []); for (const x of q) s.set(x.u, (s.get(x.u) ?? 0) + x.v); if (l.base) s.set(l.base.u, Math.max(l.base.v, s.get(l.base.u)));
  return [...s].map(([u, v]) => ({ v: u === 'x' ? Math.ceil(v - 0.01) : Math.round(v * 1000) / 1000, u })).filter((x) => x.v > 0 && !(l.base && x.u !== l.base.u && compris(l, x)));
}
export const besoin = (l) => besoinsDe(l)[0] ?? null;
export const racineMots = (t) => cle(t).split(' ').map((m) => (m.length > 3 ? m.replace(/[sx]$/, '') : m)).join(' ');
const pareil = (l, a) => racineMots(l.nom) === racineMots(a.nom) && (!l.contenant || !a.contenant || singulier(l.contenant) === singulier(a.contenant));
const RIEN_A_ACHETER = /^(sel|poivre|eau|sel et poivre|sel poivre|eau (chaude|froide|tiede|bouillante)|glacons?)( |$)/;
export function ajouter(liste, texte, { recette = null, habituel = false, ou = null, on = true } = {}) {
  const a = lireArticle(texte); if (!a.nom || (recette && RIEN_A_ACHETER.test(cle(a.nom)))) return null;
  if (recette && (/gousse|pinc|brin|poign|branche|morceau|tige|pointe|^cm$|centim/i.test(a.contenant) || (/feuille/.test(a.contenant) && !/^(?:lasagne|brick|filo|gelatine|nori|riz)/.test(cle(a.nom))))) { a.contenant = ''; a.n = null; }
  const q = enQuantite(a); let l = liste.find((x) => !x.archive && pareil(x, a));
  if (!l) { const d = new Date().toISOString(); l = { id: nouvelId(), creeLe: d, modifieLe: d, nom: a.nom, contenant: a.contenant, base: null, besoins: {}, on: false, habituel, chez: null, ou }; liste.push(l); }
  if (!l.contenant && a.contenant && !besoin(l)) l.contenant = a.contenant;
  if (recette) l.besoins = { ...l.besoins, [recette]: q }; else l.base = q ?? l.base;
  if (on) l.on = true; if (habituel) l.habituel = true;
  return toucher(l);
}
export function modifier(l, texte) {
  const [debut, ...suite] = String(texte).split(/\s\+\s(?=[\d½¼¾])/); const a = lireArticle(debut); if (!a.nom) return false; const plus = suite.map((t) => lireArticle(`${t} x`)).map(enQuantite).filter(Boolean);
  Object.assign(l, { nom: a.nom, contenant: a.contenant, base: enQuantite(a), besoins: Object.fromEntries(plus.map((q, i) => [`plus#${i}`, q])) }); toucher(l); return true;
}
export const surListe = (liste, recetteId) => liste.some((l) => l.on && l.besoins && recetteId in l.besoins);
export function coursesFaites(liste) { for (const l of liste) if (l.on) { l.on = false; l.besoins = {}; toucher(l); } }
export function cocherHabituels(liste) { let n = 0; for (const l of liste) if (l.habituel && !l.on && !l.archive) { l.on = true; toucher(l); n += 1; } return n; }

const RAYONS = ['Fruits et légumes', 'Frais', 'Épicerie', 'Boissons', 'Surgelés', 'Entretien', 'Autres'];
export const rayonDe = (l) => famille(familleArticle(l))?.type ?? (RAYONS.includes(l.ou) ? l.ou : 'Autres');
export function parRayon(liste) { const g = new Map(RAYONS.map((r) => [r, []])); for (const l of liste) if (!l.archive) g.get(rayonDe(l)).push(l); return [...g].filter(([, x]) => x.length); }
export function prixLigne(l, table) {
  const f = famille(familleArticle(l)); const p = f && table.get(f.id); if (!p) return null;
  const q = achete(l, f); return q > 0 ? p.prix * q : null;
}
export function repartir(liste, ids, tables, principal, seuil) {
  const lignes = liste.filter((l) => l.on && !l.archive).map((l) => ({ l, prix: new Map(ids.map((id) => [id, prixLigne(l, tables.get(id))])), force: ids.includes(l.chez) ? l.chez : null }));
  if (!lignes.length || !ids.length) return null;
  const nb = (id) => lignes.filter((x) => x.prix.get(id) !== null).length;
  const P = ids.includes(principal) ? principal : [...ids].sort((a, b) => nb(b) - nb(a))[0];
  const forces = new Set(lignes.map((x) => x.force).filter((id) => id && id !== P));
  const gainDe = (id) => lignes.filter((x) => !x.force).reduce((n, x) => { const a = x.prix.get(P); const b = x.prix.get(id); return a !== null && b !== null && b < a ? n + a - b : n; }, 0);
  const essais = ids.filter((id) => id !== P).map((id) => ({ id, gain: gainDe(id), communs: lignes.filter((x) => x.prix.get(P) !== null && x.prix.get(id) !== null).length })).sort((a, b) => b.gain - a.gain);
  const mieux = essais[0] ?? null; const vaut = !!mieux && mieux.gain >= seuil && mieux.gain > 0;
  const ouverts = [P, ...(vaut ? [mieux.id] : []), ...[...forces].filter((id) => !vaut || id !== mieux.id)];
  const arrets = new Map(ouverts.map((id) => [id, { id, lignes: [], total: 0, sansPrix: [] }]));
  let gain = 0;
  for (const x of lignes) {
    let ou = x.force ?? P;
    if (!x.force) for (const id of ouverts) { const p = x.prix.get(id); const ici = x.prix.get(ou); if (p !== null && (ici === null || p < ici)) ou = id; }
    const a = arrets.get(ou); const p = x.prix.get(ou); a.lignes.push(x.l); if (p === null) a.sansPrix.push(x.l); else a.total += p;
    if (!x.force && ou !== P && p !== null && x.prix.get(P) !== null) gain += x.prix.get(P) - p;
  }
  return { principal: P, arrets: [...arrets.values()].filter((a) => a.lignes.length).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)), gain, vaut, autre: mieux, sansPrix: lignes.filter((x) => [...x.prix.values()].every((p) => p === null)).map((x) => x.l) };
}

export const texteTelephone = (plan, nomDe) => plan.arrets.map((a) => [nomDe(a.id).toUpperCase(), ...parRayon(a.lignes).flatMap(([, x]) => x.map((l) => `- ${texteLigne(l)}`))].join('\n')).join('\n\n');
