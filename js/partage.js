
import { cle } from './mesure.js';
import { cuisineVide } from './recettes.js';
import { reserveVide } from './reserve.js';

export const FORMAT = 1;
const T = '\t';
const objet = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const META = ['id', 'creeLe', 'modifieLe'];
const COLS = {
  commerces: { coeur: 'nom', groupes: { nom: ['nom'], magasin: ['magasin', 'sansMagasin', 'osm', 'siret'] } },
  produits: { coeur: 'nom', groupes: { nom: ['nom'], mesure: ['unite', 'quantitePanier'] } },
  releves: { bloc: true }, absents: { bloc: true }, offres: { bloc: true }, 'tickets.lus': { bloc: true },
  'cuisine.recettes': { coeur: 'texte', groupes: { nom: ['nom'], texte: ['portions', 'partsTexte', 'ingr', 'etapes', 'astuce', 'lecture', 'aVerifier', 'nut', 'nutPerime'] }, tables: ['filtres'], ensembles: ['pasDoublon', 'empreintes'] },
  'cuisine.liste': { coeur: 'nom', groupes: { nom: ['nom', 'contenant', 'base'] }, tables: ['besoins'], garder: ['besoins'] },
  'reserve.box': { bloc: true }, 'reserve.frais': { bloc: true }, 'reserve.taches': { bloc: true },
};
const TABLES = ['tickets.magasins', 'tickets.articles', 'moyennes', 'miseAJour', 'cuisine.panier', 'reserve.durees'];
const ENSEMBLES = ['refus', 'cuisine.decoches'];
const BASES = 'cuisine.bases'; // les produits « tu as déjà ? » : pas d'identifiant, le nom en sert
const ICI = new Set(['version', 'cuisine.enCours', 'cuisine.aLire', 'reserve.enCours']); // ce qui se passe sur cet appareil ne part pas
const VIDES = { cuisine: cuisineVide, reserve: reserveVide, tickets: () => ({ magasins: {}, articles: {}, lus: [] }) };
export function canon(x) {
  if (Array.isArray(x)) return `[${x.map((y) => canon(y ?? null)).join(',')}]`;
  if (objet(x)) return `{${Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canon(x[k])}`).join(',')}}`;
  return JSON.stringify(x ?? null);
}
function lieu(d, chemin, creer = false) {
  const [a, b] = chemin.split('.'); if (!b) return [d, a];
  if (!objet(d[a])) { if (!creer) return [{}, b]; d[a] = VIDES[a](); }
  return [d[a], b];
}
const valeurDe = (d, chemin) => { const [o, k] = lieu(d, chemin); return o[k]; };
const choisir = (o, champs) => { const s = {}; for (const k of champs) if (o[k] !== undefined) s[k] = o[k]; return s; };

function* morceaux(o, spec) {
  yield ['$', [o.creeLe ?? null, o.modifieLe ?? null]];
  if (spec.bloc) { yield ['*', choisir(o, Object.keys(o).filter((k) => !META.includes(k) && k !== 'archive'))]; if (o.archive !== undefined) yield ['archive', o.archive]; return; }
  const pris = new Set(META);
  for (const [g, champs] of Object.entries(spec.groupes)) { for (const k of champs) pris.add(k); const v = choisir(o, champs); if (Object.keys(v).length) yield [g, v]; }
  for (const k of spec.tables ?? []) { pris.add(k); for (const [x, v] of Object.entries(o[k] ?? {})) if (v !== undefined) yield [k + T + x, v]; }
  for (const k of spec.ensembles ?? []) { pris.add(k); for (const x of o[k] ?? []) yield [k + T + x, true]; }
  for (const k of Object.keys(o)) if (!pris.has(k) && o[k] !== undefined) yield [k, o[k]];
}
export function decouper(d) {
  const s = new Map(); const mettre = (c, v) => { if (v !== undefined) s.set(c, canon(v)); }; const pris = new Set(ICI);
  for (const [col, spec] of Object.entries(COLS)) { pris.add(col); for (const o of valeurDe(d, col) ?? []) if (o?.id) for (const [c, v] of morceaux(o, spec)) mettre(col + T + o.id + T + c, v); }
  for (const t of TABLES) { pris.add(t); for (const [k, v] of Object.entries(valeurDe(d, t) ?? {})) mettre(t + T + k, v); }
  for (const t of ENSEMBLES) { pris.add(t); for (const x of valeurDe(d, t) ?? []) mettre(t + T + x, true); }
  pris.add(BASES); for (const b of valeurDe(d, BASES) ?? []) mettre(BASES + T + cle(b.nom), b);
  for (const a of Object.keys(d)) { if (VIDES[a] && objet(d[a])) { for (const b of Object.keys(d[a])) if (!pris.has(`${a}.${b}`)) mettre(`${a}.${b}`, d[a][b]); } else if (!pris.has(a) && !VIDES[a]) mettre(a, d[a]); }
  return s;
}
function poser(o, spec, champ, v) {
  if (champ === '$') { if (v) [o.creeLe, o.modifieLe] = v; for (const k of ['creeLe', 'modifieLe']) if (o[k] == null) delete o[k]; return; }
  const [k, x] = champ.split(T);
  if (x !== undefined && spec.ensembles?.includes(k)) { const l = (o[k] ?? []).filter((y) => y !== x); if (v !== undefined) l.push(x); if (l.length) o[k] = l; else delete o[k]; return; }
  if (x !== undefined) { if (v !== undefined) (o[k] ??= {})[x] = v; else if (o[k]) { delete o[k][x]; if (!Object.keys(o[k]).length && !spec.garder?.includes(k)) delete o[k]; } return; }
  const champs = spec.bloc && k === '*' ? Object.keys(o).filter((y) => !META.includes(y) && y !== 'archive') : spec.groupes?.[k];
  if (champs) { for (const y of champs) delete o[y]; Object.assign(o, v ?? {}); } else if (v === undefined) delete o[k]; else o[k] = v;
}
const lu = (atomes, c) => { const j = atomes.get(c)?.j; return j === undefined ? undefined : JSON.parse(j); };
export function appliquer(d, atomes, chemins) {
  const parObjet = new Map(); const crees = new Set();
  for (const c of chemins) {
    const [col, x] = c.split(T); const spec = COLS[col];
    if (spec) { const k = col + T + x; if (!parObjet.has(k)) parObjet.set(k, []); parObjet.get(k).push(c.slice(k.length + 1)); continue; }
    const v = lu(atomes, c); const [o, k] = lieu(d, col, true);
    if (TABLES.includes(col)) { if (v !== undefined) (o[k] ??= {})[c.slice(col.length + 1)] = v; else if (o[k]) { delete o[k][c.slice(col.length + 1)]; if (col === 'cuisine.panier' && !Object.keys(o[k]).length) delete o[k]; } }
    else if (ENSEMBLES.includes(col)) { const y = c.slice(col.length + 1); o[k] = (o[k] ?? []).filter((z) => z !== y); if (v !== undefined) o[k].push(y); }
    else if (col === BASES) { const i = (o[k] ??= []).findIndex((b) => cle(b.nom) === x); if (v === undefined) { if (i >= 0) o[k].splice(i, 1); } else if (i >= 0) o[k][i] = v; else o[k].push(v); }
    else if (v === undefined) delete o[k]; else o[k] = v;
  }
  if (!parObjet.size) return crees;
  const parCol = new Map(); let entiers = null;
  const tousLesChamps = (k) => { if (!entiers) { entiers = new Map(); for (const [c, a] of atomes) if (a.j !== undefined && COLS[c.split(T, 1)[0]]) { const f = c.indexOf(T, c.indexOf(T) + 1); const y = c.slice(0, f); if (!entiers.has(y)) entiers.set(y, []); entiers.get(y).push(c.slice(f + 1)); } } return entiers.get(k) ?? []; };
  for (const [k, champs] of parObjet) {
    const [col, id] = k.split(T); const spec = COLS[col]; const [o, nom] = lieu(d, col, true); const l = (o[nom] ??= []);
    if (!parCol.has(col)) parCol.set(col, new Map(l.map((x) => [x.id, x]))); const connus = parCol.get(col); let x = connus.get(id);
    const vivant = atomes.get(k + T + (spec.coeur ?? '*'))?.j !== undefined;
    if (!vivant) { if (x) { l.splice(l.indexOf(x), 1); connus.delete(id); } continue; }
    const neuf = !x; if (neuf) { x = { id }; l.push(x); connus.set(id, x); crees.add(id); for (const t of spec.garder ?? []) x[t] = {}; }
    for (const c of neuf ? tousLesChamps(k) : champs) poser(x, spec, c, lu(atomes, k + T + c));
  }
  return crees;
}

export const etatNeuf = (appareil, nom = '') => ({ appareil, nom, compteur: 0, vus: {}, atomes: new Map() });
const plusHaut = (a, b) => a.n - b.n || (a.a < b.a ? -1 : a.a > b.a ? 1 : 0) || ((a.j ?? '') < (b.j ?? '') ? -1 : (a.j ?? '') > (b.j ?? '') ? 1 : 0);
const temps = (j) => { const [cree, modifie] = JSON.parse(j); return Date.parse(modifie ?? cree) || 1; };
const cheminObjet = (c) => { const i = c.indexOf(T); return i > 0 && COLS[c.slice(0, i)] ? c.slice(0, c.indexOf(T, i + 1)) : null; };
export function noter(etat, d, { maintenant = Date.now(), ouverture = false } = {}) {
  const { atomes } = etat; const premier = !atomes.size && !etat.compteur; let ici = decouper(d); let change = false;
  if (premier) {
    const defauts = decouper({ cuisine: cuisineVide(), reserve: reserveVide() });
    for (const [c, j] of ici) { const o = cheminObjet(c); atomes.set(c, { n: o ? temps(ici.get(o + T + '$')) : defauts.get(c) === j ? 0 : 1, a: '', j }); }
    etat.compteur = Math.max(1, ...[...atomes.values()].map((a) => a.n)); return !ouverture;
  }
  if (ouverture) {
    const rendre = [];
    for (const [c, a] of atomes) {
      if (a.j === undefined || ici.get(c) === a.j) continue; const o = cheminObjet(c);
      if (!ici.has(c)) rendre.push(c); else if (o && atomes.get(o + T + '$')?.j && temps(ici.get(o + T + '$')) < temps(atomes.get(o + T + '$').j)) rendre.push(c);
    }
    const utiles = rendre.filter((c) => { const o = cheminObjet(c); const m = o && ici.get(o + T + '$'); return !m || temps(m) < temps(atomes.get(o + T + '$')?.j ?? '[null,null]'); });
    if (utiles.length) { appliquer(d, atomes, utiles); ici = decouper(d); change = true; }
  }
  const n = Math.max(maintenant, etat.compteur + 1); let marque = false;
  const poserMarque = (c, j) => { atomes.set(c, c.endsWith(`${T}$`) && j !== undefined ? { n: Math.max(temps(j), (atomes.get(c)?.n ?? 0) + (atomes.get(c)?.j === undefined ? 1 : 0)), a: '', j } : { n, a: etat.appareil, j }); marque = true; };
  const besoins = `cuisine.liste${T}`;
  for (const [c, j] of ici) {
    if (atomes.get(c)?.j === j) continue; poserMarque(c, j);
    if (c.startsWith(besoins) && c.includes(`${T}besoins${T}`)) { const on = cheminObjet(c) + T + 'on'; if (ici.get(on) === 'true') poserMarque(on, 'true'); }
  }
  for (const [c, a] of atomes) if (a.j !== undefined && !ici.has(c)) poserMarque(c, undefined);
  if (marque) etat.compteur = n; return ouverture ? change : marque;
}

const RIEN = new Set(['null', '[]', '{}', '""', 'false']); const GARDES = /^(commerces|produits|releves|cuisine\.(recettes|liste|categories|groupes|bases)|reserve\.taches)(\t|$)/; const PASSAGERS = /\t(\$|on|archive|besoins\t.*|habituel|chez|empreintes\t.*|aliments|idees)$/;
export function reunir(etat, d, autre, { maintenant = Date.now() } = {}) {
  const chemins = []; const pertes = []; const vu = autre.vus[etat.appareil];
  for (const [c, a] of autre.atomes) {
    const b = etat.atomes.get(c); if (b && plusHaut(a, b) <= 0) continue;
    if (b?.j !== a.j) {
      chemins.push(c);
      if (b?.j !== undefined && !RIEN.has(b.j) && GARDES.test(c) && !PASSAGERS.test(c) && (b.a === etat.appareil ? !(b.n <= vu) : b.a === '' && vu === undefined)) pertes.push({ c, j: b.j, le: new Date(maintenant).toISOString(), par: autre.nom });
    }
    etat.atomes.set(c, { ...a });
  }
  etat.compteur = Math.max(etat.compteur, autre.compteur); etat.vus[autre.appareil] = autre.compteur;
  if (!chemins.length) return { change: false, crees: new Set(), pertes };
  const crees = appliquer(d, etat.atomes, chemins); reparer(etat, d, crees); noter(etat, d, { maintenant });
  return { change: true, crees, pertes };
}
function reparer(etat, d, crees) {
  const paires = (l, nomDe) => { const vus = new Map(); const s = []; for (const x of [...l].filter((y) => !y.archive).sort((a, b) => (`${a.creeLe}${a.id}` < `${b.creeLe}${b.id}` ? -1 : 1))) { const k = nomDe(x); const g = vus.get(k); if (!g) vus.set(k, x); else if (crees.has(x.id) || crees.has(g.id)) s.push([g, x]); } return s; };
  const renvois = (champ, garde, autre) => {
    for (const col of ['releves', 'absents', 'offres']) for (const r of d[col] ?? []) if (r[champ] === autre.id) r[champ] = garde.id;
    for (const k of ['refus', 'tickets']) if (d[k]) d[k] = JSON.parse(JSON.stringify(d[k]).replaceAll(autre.id, garde.id));
  };
  for (const [g, x] of paires(d.commerces, (c) => cle(c.nom))) { renvois('commerceId', g, x); if (!g.magasin && x.magasin) Object.assign(g, choisir(x, ['magasin', 'osm', 'siret'])); g.minutesAPied ??= x.minutesAPied; if (x.estReference) g.estReference = true; x.estReference = false; x.archive = true; }
  for (const [g, x] of paires(d.produits, (p) => `${cle(p.nom)} ${p.unite}`)) { renvois('produitId', g, x); x.archive = true; }
  for (const [g, x] of paires(d.cuisine?.liste ?? [], (l) => `${cle(l.contenant ?? '')} ${cle(l.nom)}`)) { g.besoins = { ...x.besoins, ...g.besoins }; if (x.on) g.on = true; if (x.habituel) g.habituel = true; x.on = false; x.besoins = {}; x.archive = true; }
  const refs = d.commerces.filter((c) => c.estReference && !c.archive); const marque = (c) => etat.atomes.get(`commerces${T}${c.id}${T}estReference`) ?? { n: 0, a: '', j: c.id };
  if (refs.length > 1) { const garde = refs.reduce((a, b) => (plusHaut({ ...marque(b), j: b.id }, { ...marque(a), j: a.id }) > 0 ? b : a)); for (const c of refs) if (c !== garde) c.estReference = false; }
  const [cs, ps] = [d.commerces, d.produits].map((l) => new Set(l.map((x) => x.id)));
  for (const k of ['releves', 'absents']) if (d[k]?.some((r) => !cs.has(r.commerceId) || !ps.has(r.produitId))) d[k] = d[k].filter((r) => cs.has(r.commerceId) && ps.has(r.produitId));
}
export function reprendrePerte(etat, d, { c, j }) { appliquer(d, new Map([...etat.atomes, [c, { ...etat.atomes.get(c), j }]]), [c]); return noter(etat, d); }
export function decrirePerte(d, { c }) {
  const [col, id, champ] = c.split(T); const x = COLS[col] && (valeurDe(d, col) ?? []).find((y) => y.id === id); const nomDe = (l, i) => l.find((y) => y.id === i)?.nom ?? '';
  if (col === 'releves') return x ? `Prix de ${nomDe(d.produits, x.produitId)}, ${nomDe(d.commerces, x.commerceId)}` : 'Un prix';
  if (!COLS[col]) return { 'cuisine.categories': 'Tes catégories', 'cuisine.groupes': 'Tes filtres' }[col] ?? 'Les produits que tu as déjà';
  const quoi = { nom: 'nom', texte: 'ingrédients et étapes', photo: 'photo du plat', pages: 'photos des pages', categorie: 'catégorie', filtres: 'filtres', materiel: 'matériel', mesure: 'quantité', magasin: 'magasin', '*': 'tâche' }[champ] ?? 'réglage';
  return `${x?.nom ?? x?.t ?? 'Élément retiré'} : ${quoi}`;
}
export function ajouterManquants(d, lues) {
  const atomes = new Map([...decouper(lues)].map(([c, j]) => [c, { n: 0, a: '', j }])); const ici = decouper(d);
  const la = new Set([...ici.keys()].map(cheminObjet).filter(Boolean)); const crees = appliquer(d, atomes, [...atomes.keys()].filter((c) => { const o = cheminObjet(c); return o ? !la.has(o) : !ici.has(c); }));
  reparer(etatNeuf(''), d, crees); return crees.size;
}

export function enTexte(etat) {
  const l = []; for (const [c, { n, a, j }] of etat.atomes) l.push(`${JSON.stringify(c)}:[${n},${JSON.stringify(a)}${j === undefined ? '' : `,${j}`}]`);
  return `{"format":${FORMAT},"appareil":${JSON.stringify(etat.appareil)},"nom":${JSON.stringify(etat.nom)},"compteur":${etat.compteur},"vus":${JSON.stringify(etat.vus)},"atomes":{\n${l.join(',\n')}\n}}`;
}
export function lireEtat(texte) {
  let x; try { x = JSON.parse(texte); } catch { return { erreur: 'illisible' }; }
  if (!objet(x) || !Number.isInteger(x.format)) return { erreur: 'illisible' }; if (x.format > FORMAT) return { erreur: 'format', nom: String(x.nom ?? '') };
  if (!objet(x.atomes) || typeof x.appareil !== 'string' || !Number.isFinite(x.compteur)) return { erreur: 'illisible' };
  const atomes = new Map(); for (const [c, a] of Object.entries(x.atomes)) { if (!Array.isArray(a) || !Number.isFinite(a[0]) || typeof a[1] !== 'string') return { erreur: 'illisible' }; atomes.set(c, { n: a[0], a: a[1], j: a.length > 2 ? canon(a[2]) : undefined }); }
  return { etat: { appareil: x.appareil, nom: String(x.nom ?? ''), compteur: x.compteur, vus: objet(x.vus) ? x.vus : {}, atomes } };
}
export function imagesDe(d) { const s = new Set(); for (const r of d.cuisine?.recettes ?? []) { if (r.photo) s.add(r.photo); for (const p of r.pages ?? []) s.add(p); for (const v of r.lecture?.vues ?? []) s.add(v.image); } return [...s]; }
