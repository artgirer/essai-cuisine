
import { cle } from './mesure.js';
import { nouvelId, toucher } from './modele.js';
export const DUREES = { box: 3, dec: 3, ent: 3 };
export const reserveVide = () => ({ box: [], frais: [], taches: [], durees: { ...DUREES }, reprisLe: null, enCours: null });

const objet = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter((y) => objet(y) && y.id) : []);
const txt = (x, max = 200) => String(x ?? '').slice(0, max).trim();
const entier = (x, min, max, sinon) => (Number.isFinite(+x) && x !== null && x !== '' ? Math.min(max, Math.max(min, Math.round(+x))) : sinon);

const temps = (j) => Date.parse(`${j}T12:00:00Z`);
export const estJour = (j) => typeof j === 'string' && /^\d{4}-\d\d-\d\d$/.test(j) && !Number.isNaN(temps(j)) && new Date(temps(j)).toISOString().slice(0, 10) === j;
export const ajouterJours = (j, n) => new Date(temps(j) + n * 864e5).toISOString().slice(0, 10);
export const ecart = (de, a) => Math.round((temps(a) - temps(de)) / 864e5);
export const jourSemaine = (j) => (new Date(temps(j)).getUTCDay() + 6) % 7; // 0 = lundi

const dates = (x) => { const d = new Date().toISOString(); return { id: txt(x.id, 80), creeLe: txt(x.creeLe || d, 40), modifieLe: txt(x.modifieLe || d, 40), archive: !!x.archive }; };
function boxNette(b) {
  if (!estJour(b.cuit) || !txt(b.nom)) return null; const auFrigo = b.lieu !== 'congel';
  return { ...dates(b), r: b.r ? txt(b.r, 80) : null, nom: txt(b.nom, 120), lieu: auFrigo ? 'frigo' : 'congel', cuit: b.cuit, frigo: auFrigo ? (estJour(b.frigo) ? b.frigo : b.cuit) : null, dec: auFrigo && !!b.dec };
}
const fraisNet = (f) => (estJour(f.ouvert) && txt(f.nom) ? { ...dates(f), nom: txt(f.nom, 120), ouvert: f.ouvert, garde: entier(f.garde, 1, 30, null), prepare: f.prepare ? txt(f.prepare, 80) : null } : null);
function tacheNette(t) {
  if (!txt(t.t)) return null; const quand = t.quand === 'avance' ? 'avance' : 'courses';
  return { ...dates(t), quand, t: txt(t.t), d: txt(t.d, 2000), min: entier(t.min, 0, 240, 0), mots: quand === 'courses' ? txt(t.mots, 400) : '', jours: quand === 'avance' ? [...new Set((Array.isArray(t.jours) ? t.jours : []).filter((j) => Number.isInteger(j) && j >= 0 && j < 7))].sort() : [], garde: quand === 'avance' ? entier(t.garde, 1, 7, 3) : null };
}
export function reserveNette(r) {
  if (!objet(r)) return reserveVide(); const e = r.enCours;
  const etapes = objet(e) && Array.isArray(e.etapes) ? e.etapes.filter((x) => objet(x) && txt(x.t)).map((x) => ({ t: txt(x.t), d: txt(x.d, 2000), min: entier(x.min, 0, 240, 0) })) : [];
  return { box: liste(r.box).map(boxNette).filter(Boolean), frais: liste(r.frais).map(fraisNet).filter(Boolean), taches: liste(r.taches).map(tacheNette).filter(Boolean),
    durees: Object.fromEntries(Object.entries(DUREES).map(([k, n]) => [k, entier(r.durees?.[k], 1, 7, n)])), reprisLe: r.reprisLe ?? null,
    enCours: etapes.length ? { etapes, i: entier(e.i, 0, etapes.length - 1, 0), commence: !!e.commence, minuteurs: (Array.isArray(e.minuteurs) ? e.minuteurs : []).filter((m) => objet(m) && Number.isFinite(m.fin)) } : null };
}

export const joursBox = (b, durees, auj) => (b.dec ? durees.dec : durees.box) - ecart(b.frigo ?? b.cuit, auj);
export const joursFrais = (f, durees, auj) => (f.garde ?? durees.ent) - ecart(f.ouvert, auj);
export const delai = (j, genre = 'box') => (j < 0 ? (genre === 'paquet' ? 'Dépassé' : 'À jeter') : j === 0 ? 'Dernier jour' : j === 1 ? 'Encore 1 jour' : `Encore ${j} jours`);

const base = () => { const d = new Date().toISOString(); return { id: nouvelId(), creeLe: d, modifieLe: d, archive: false }; };
export function ajouterBox(reserve, { r = null, nom, lieu, cuit, n = 1 }) {
  for (let k = 0; k < n; k += 1) reserve.box.push({ ...base(), r, nom: txt(nom, 120), lieu, cuit, frigo: lieu === 'frigo' ? cuit : null, dec: false });
}
export function ouvrirPaquet(reserve, nom, jour) { const f = { ...base(), nom: txt(nom, 120), ouvert: jour, garde: null, prepare: null }; reserve.frais.push(f); return f; }
const pareilles = (b) => [b.r ?? cle(b.nom), b.lieu, b.dec, b.dec ? b.frigo : b.cuit, b.frigo].join('|');
function grouper(l) { const g = new Map(); for (const b of l) { const k = pareilles(b); if (g.has(k)) g.get(k).push(b); else g.set(k, [b]); } return [...g.values()]; }
export function auFrigo(reserve, auj) {
  const box = grouper(reserve.box.filter((b) => !b.archive && b.lieu === 'frigo')).map((l) => ({ genre: 'box', nom: l[0].nom, n: l.length, objets: l, dec: l[0].dec, depuis: l[0].dec ? l[0].frigo : l[0].cuit, jours: joursBox(l[0], reserve.durees, auj) }));
  const frais = reserve.frais.filter((f) => !f.archive).map((f) => ({ genre: f.prepare ? 'prepare' : 'paquet', nom: f.nom, n: 1, objets: [f], dec: false, depuis: f.ouvert, jours: joursFrais(f, reserve.durees, auj) }));
  return [...box, ...frais].sort((a, b) => a.jours - b.jours || a.nom.localeCompare(b.nom, 'fr'));
}
export function auCongelateur(reserve, auj) {
  return grouper(reserve.box.filter((b) => !b.archive && b.lieu === 'congel')).map((l) => ({ genre: 'box', nom: l[0].nom, n: l.length, objets: l, depuis: l[0].cuit, vieux: ecart(l[0].cuit, auj) > 90 })).sort((a, b) => a.depuis.localeCompare(b.depuis) || a.nom.localeCompare(b.nom, 'fr'));
}
export const boxBonnes = (reserve, auj, r = null) => reserve.box.filter((b) => !b.archive && (!r || b.r === r) && (b.lieu === 'congel' || joursBox(b, reserve.durees, auj) >= 0));

export const finir = (l) => l.forEach((x) => { x.archive = true; toucher(x); });
export const sortirDuCongelateur = (b, auj) => toucher(Object.assign(b, { lieu: 'frigo', dec: true, frigo: auj }));
export const congeler = (b) => toucher(Object.assign(b, { lieu: 'congel', frigo: null }));
export const peutCongeler = (x) => x.genre === 'box' && !x.dec && x.jours >= 0;
export function redater(x, jour) { for (const o of x.objets) { if (x.genre !== 'box') o.ouvert = jour; else if (o.dec) { o.frigo = jour; if (o.cuit > jour) o.cuit = jour; } else { o.cuit = jour; if (o.lieu === 'frigo') o.frigo = jour; } toucher(o); } }
export function partager(parts, reserve, auj) {
  const deja = reserve.box.filter((b) => !b.archive && b.lieu === 'frigo' && joursBox(b, reserve.durees, auj) >= 0).length;
  const frigo = Math.min(parts, Math.max(0, reserve.durees.box - deja)); return { frigo, congel: parts - frigo };
}
export const penserASortir = (reserve, auj) => (auCongelateur(reserve, auj).length && !auFrigo(reserve, auj).some((x) => x.genre === 'box' && x.jours >= 1) ? auCongelateur(reserve, auj)[0] : null);

const mots = (t) => ` ${cle(t).split(' ').map((m) => (m.length > 3 ? m.replace(/[sx]$/, '') : m)).join(' ')} `;
const actives = (reserve, quand) => reserve.taches.filter((t) => !t.archive && t.quand === quand);
export function etapesRangement(reserve, achats) {
  return actives(reserve, 'courses').map((t) => {
    const m = t.mots.split(',').map(mots).filter((x) => x.trim()); const l = achats.filter((a) => m.some((x) => mots(a).includes(x)));
    if (m.length && !l.length) return null;
    return { t: t.t, d: t.d.replaceAll('{liste}', l.join(', ')).replace(/^\s*\n/, '').trim(), min: t.min };
  }).filter(Boolean);
}
export function commencerRangement(reserve, achats) { const etapes = etapesRangement(reserve, achats); reserve.enCours = etapes.length ? { etapes, i: 0, commence: false, minuteurs: [] } : null; return etapes.length; }
export function aPreparer(reserve, auj, soir = false) {
  const s = jourSemaine(auj);
  return actives(reserve, 'avance').map((tache) => ({ tache, dans: Math.min(99, ...tache.jours.map((j) => (j - s + 7) % 7).map((n) => (n === 0 && soir ? 7 : n))) }))
    .filter(({ tache, dans }) => dans <= tache.garde && !reserve.frais.some((f) => !f.archive && f.prepare === tache.id && joursFrais(f, reserve.durees, auj) >= dans)).sort((a, b) => a.dans - b.dans);
}
export function prepare(reserve, tache, auj) { finir(reserve.frais.filter((f) => !f.archive && f.prepare === tache.id)); reserve.frais.push({ ...base(), nom: tache.t, ouvert: auj, garde: tache.garde, prepare: tache.id }); }
export function garderTache(reserve, tache, champs) { const t = tacheNette({ ...base(), ...(tache ?? {}), ...champs }); if (!t) return null; if (tache) Object.assign(tache, t); else reserve.taches.push(t); return toucher(tache ?? t); }

export function lireReserveElan(texte) {
  let d; try { d = JSON.parse(texte); } catch { return null; } if (!objet(d)) return null; const e = objet(d.etat) ? d.etat : {};
  const nom = (id) => (Array.isArray(d.recettes) ? d.recettes : []).find((r) => r?.id === id)?.nom;
  return { box: liste(e.stock).map((b) => boxNette({ ...b, nom: nom(b.r) })).filter(Boolean),
    frais: liste(e.frais).map((f) => fraisNet({ ...f, nom: f.l })).filter(Boolean), // un paquet fermé n'a pas de date : il n'est pas repris
    taches: [...liste(d.prep).map((t) => tacheNette({ ...t, quand: 'courses' })), ...liste(d.avance).map((t) => tacheNette({ ...t, quand: 'avance' }))].filter(Boolean),
    durees: objet(d.cons) ? d.cons : null };
}
export function reprendreReserve(reserve, elan, jour) {
  const neufs = (la, l) => l.filter((x) => !la.some((y) => y.id === x.id)); const memeTache = (a, b) => a.quand === b.quand && cle(a.t) === cle(b.t);
  const box = neufs(reserve.box, elan.box); const frais = neufs(reserve.frais, elan.frais); const taches = neufs(reserve.taches, elan.taches).filter((t) => !reserve.taches.some((y) => memeTache(y, t)));
  reserve.box.push(...box); reserve.frais.push(...frais); reserve.taches.push(...taches);
  if (!reserve.reprisLe && elan.durees) reserve.durees = reserveNette({ durees: elan.durees }).durees;
  reserve.reprisLe = jour; return { box: box.length, frais: frais.length, taches: taches.length };
}
