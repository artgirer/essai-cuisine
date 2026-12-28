
import { enseigneDe } from './enseignes.js';
import { cle } from './mesure.js';
import { offreValide } from './offres.js';

export const VERSION_DONNEES = 1;

export const UNITES = ['kg', 'L', 'piece'];
export const PROVENANCES = ['saisie', 'photo', 'ticket', 'open_prices', 'enseigne', 'en_ligne', 'estime'];
export const GENRES = ['verifie', 'magasin', 'enseigne', 'en_ligne', 'estime'];
const GENRE_PAR_PROVENANCE = { saisie: 'verifie', photo: 'verifie', ticket: 'verifie', open_prices: 'magasin', enseigne: 'enseigne', en_ligne: 'en_ligne', estime: 'estime' };
export const genreDe = (provenance) => GENRE_PAR_PROVENANCE[provenance] ?? 'estime';
export const estVerifie = (releve) => genreDe(releve.provenance) === 'verifie';

export const TYPES_COMMERCE = [
  'supermarche', 'superette', 'epicerie', 'bio', 'primeur', 'boucherie',
  'fromagerie', 'boulangerie', 'marche', 'autre',
];

const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/;
function dateReelle(d) {
  if (typeof d !== 'string' || !DATE_ISO.test(d)) return false;
  const t = new Date(`${d}T00:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d;
}

export function nouvelId() {
  return globalThis.crypto.randomUUID();
}

function horodatage() {
  return new Date().toISOString();
}

export function donneesVides() {
  return { version: VERSION_DONNEES, commerces: [], produits: [], releves: [], absents: [] };
}
export function completer(donnees) {
  if (!Array.isArray(donnees.absents)) donnees.absents = [];
  const objet = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const maj = donnees.miseAJour;
  if (maj !== undefined && (!objet(maj) || (maj.derniere && !Array.isArray(maj.derniere.changes)))) delete donnees.miseAJour;
  if (donnees.moyennes !== undefined) {
    const bonnes = objet(donnees.moyennes) ? Object.entries(donnees.moyennes).filter(([, m]) => objet(m) && dateReelle(m.date) && Array.isArray(m.lignes)) : [];
    if (bonnes.length) donnees.moyennes = Object.fromEntries(bonnes); else delete donnees.moyennes;
  }
  if (donnees.offres !== undefined) { if (Array.isArray(donnees.offres)) donnees.offres = donnees.offres.filter(offreValide); else delete donnees.offres; }
  if (donnees.tickets !== undefined) {
    const k = objet(donnees.tickets) ? donnees.tickets : {};
    donnees.tickets = { ...k, magasins: objet(k.magasins) ? k.magasins : {}, articles: Object.fromEntries(Object.entries(objet(k.articles) ? k.articles : {}).filter(([, a]) => objet(a))), lus: Array.isArray(k.lus) ? k.lus.filter((x) => objet(x) && Array.isArray(x.articles)) : [] };
  }
  if (donnees.refus !== undefined && !Array.isArray(donnees.refus)) delete donnees.refus;
  if (donnees.cuisine !== undefined && !objet(donnees.cuisine)) delete donnees.cuisine; // remise d'aplomb par recettes.js
  if (donnees.reserve !== undefined && !objet(donnees.reserve)) delete donnees.reserve; // remise d'aplomb par reserve.js
  if (Array.isArray(donnees.releves) && Array.isArray(donnees.commerces)) {
    const commerces = new Map(donnees.commerces.filter(Boolean).map((c) => [c.id, c]));
    for (const r of donnees.releves) if (r && !estVerifie(r) && r.magasin === undefined && r.enseigne === undefined) Object.assign(r, origine(commerces.get(r.commerceId), r.provenance));
  }
  return donnees;
}
function base() {
  const maintenant = horodatage();
  return { id: nouvelId(), creeLe: maintenant, modifieLe: maintenant };
}
export function toucher(objet) {
  objet.modifieLe = horodatage();
  return objet;
}
export function creerCommerce({ nom, type = 'autre', minutesAPied = null, estReference = false, osm = null, siret = null, magasin = null }) {
  return { ...base(), nom, type, minutesAPied, estReference, osm, siret, magasin, archive: false };
}
export function creerProduit({ nom, unite, quantitePanier = 1 }) {
  return { ...base(), nom, unite, quantitePanier, archive: false };
}

export function creerReleve({
  commerceId, produitId, libelle = '', codeBarres = null,
  prixCentimes, quantite, promo = false, date, provenance = 'saisie', preuve = null, source = null, lien = null,
}) {
  return { ...base(), commerceId, produitId, libelle, codeBarres, prixCentimes, quantite, promo, date, provenance, preuve, source, lien };
}
export function releveDuJour(donnees, commerceId, produitId, date) {
  let trouve = null;
  for (const r of donnees.releves) {
    if (r.commerceId !== commerceId || r.produitId !== produitId || r.date !== date || !estVerifie(r)) continue;
    if (!trouve || r.modifieLe >= trouve.modifieLe) trouve = r;
  }
  return trouve;
}
export function relevePrecedent(donnees, commerceId, produitId, date) {
  let trouve = null;
  for (const r of donnees.releves) {
    if (r.commerceId !== commerceId || r.produitId !== produitId || r.date >= date || !estVerifie(r)) continue;
    if (!trouve || r.date > trouve.date) trouve = r;
  }
  return trouve;
}
export function enregistrerReleve(donnees, { commerceId, produitId, date, libelle = '', prixCentimes, quantite, promo = false, provenance = 'saisie' }) {
  retirerAbsence(donnees, commerceId, produitId, date);
  const existant = releveDuJour(donnees, commerceId, produitId, date);
  if (existant) {
    Object.assign(existant, { libelle, prixCentimes, quantite, promo });
    return toucher(existant);
  }
  const releve = creerReleve({ commerceId, produitId, date, libelle, prixCentimes, quantite, promo, provenance });
  donnees.releves.push(releve);
  return releve;
}
export function retirerReleveDuJour(donnees, commerceId, produitId, date) {
  const avant = donnees.releves.length;
  donnees.releves = donnees.releves.filter((r) => !(r.commerceId === commerceId && r.produitId === produitId && r.date === date && estVerifie(r)));
  return donnees.releves.length < avant;
}
const origine = (commerce, provenance) => ({
  magasin: provenance === 'open_prices' ? commerce?.magasin?.osm ?? null : null,
  enseigne: ['enseigne', 'en_ligne'].includes(provenance) ? (commerce && enseigneDe(commerce)?.id) ?? null : null,
});
export function filtreActuel(donnees, avecRemplaces = false) {
  const commerces = new Map(donnees.commerces.map((c) => [c.id, { magasin: c.magasin?.osm ?? null, enseigne: enseigneDe(c)?.id ?? null }]));
  return (r) => {
    if (estVerifie(r)) return true;
    const c = commerces.get(r.commerceId);
    if (!c || (r.remplaceLe && !avecRemplaces)) return false;
    return (r.provenance !== 'open_prices' || (r.magasin ?? null) === c.magasin) && (!['enseigne', 'en_ligne'].includes(r.provenance) || (r.enseigne ?? null) === c.enseigne);
  };
}
export function enregistrerPrixTrouve(donnees, { commerceId, produitId, date, libelle = '', prixCentimes, quantite, promo = false, provenance, source = null, lien = null, consulteLe = null }) {
  if (!PROVENANCES.includes(provenance) || genreDe(provenance) === 'verifie') throw new Error('provenance refusée pour un prix trouvé sur internet');
  const venu = origine(donnees.commerces.find((c) => c.id === commerceId), provenance);
  const existant = donnees.releves.find((r) => r.commerceId === commerceId && r.produitId === produitId && r.date === date && r.provenance === provenance
    && (r.magasin ?? venu.magasin) === venu.magasin && (r.enseigne ?? venu.enseigne) === venu.enseigne);
  if (existant) {
    Object.assign(existant, { libelle, prixCentimes, quantite, promo, source, lien, consulteLe, ...venu });
    delete existant.introuvableLe; delete existant.remplaceLe;
    return toucher(existant);
  }
  const releve = { ...creerReleve({ commerceId, produitId, date, libelle, prixCentimes, quantite, promo, provenance, source, lien }), consulteLe, ...venu };
  donnees.releves.push(releve);
  return releve;
}
export const cleRefus = (r) => [r.commerceId, r.produitId, r.provenance, cle(r.libelle), r.provenance === 'open_prices' ? r.date : ''].join('|');
export function refuserPrixTrouve(donnees, releve) {
  donnees.refus = [...new Set([...(donnees.refus ?? []), cleRefus(releve)])];
}
export function choisirPrixTrouve(donnees, candidat, jour) {
  const actuel = filtreActuel(donnees); // les prix d'un autre magasin restent comme ils sont : ils resserviront si on y revient
  donnees.refus = (donnees.refus ?? []).filter((x) => x !== cleRefus(candidat));
  for (const r of donnees.releves) {
    if (r.commerceId !== candidat.commerceId || r.produitId !== candidat.produitId || !['open_prices', 'enseigne'].includes(r.provenance) || !actuel(r)) continue;
    if (r.provenance !== candidat.provenance || r.date > candidat.date) { r.remplaceLe = jour; toucher(r); }
  }
  return enregistrerPrixTrouve(donnees, { ...candidat, consulteLe: jour });
}
export function retirerPrixTrouve(donnees, releveId) {
  const avant = donnees.releves.length;
  donnees.releves = donnees.releves.filter((r) => !(r.id === releveId && !estVerifie(r)));
  return donnees.releves.length < avant;
}
export function prixTrouve(donnees, commerceId, produitId, depuis, dateMax) {
  let trouve = null; let actuel = null;
  for (const r of donnees.releves) {
    if (r.commerceId !== commerceId || r.produitId !== produitId || estVerifie(r) || r.promo || r.date < depuis || r.date > dateMax) continue;
    actuel ??= filtreActuel(donnees);
    if (!actuel(r)) continue;
    const rang = GENRES.indexOf(genreDe(r.provenance));
    const rangTrouve = trouve ? GENRES.indexOf(genreDe(trouve.provenance)) : Infinity;
    if (rang < rangTrouve || (rang === rangTrouve && r.date > trouve.date)) trouve = r;
  }
  return trouve;
}

function retirerAbsence(donnees, commerceId, produitId, date) {
  donnees.absents = (donnees.absents || []).filter((a) => !(a.commerceId === commerceId && a.produitId === produitId && a.date === date));
}
export function marquerAbsent(donnees, commerceId, produitId, date) {
  retirerAbsence(donnees, commerceId, produitId, date);
  retirerReleveDuJour(donnees, commerceId, produitId, date);
  donnees.absents.push({ ...base(), commerceId, produitId, date });
}
export function derniereAbsence(donnees, commerceId, produitId, dateMax) {
  let date = null;
  for (const a of donnees.absents || []) {
    if (a.commerceId === commerceId && a.produitId === produitId && a.date <= dateMax && (!date || a.date > date)) date = a.date;
  }
  return date;
}
export function absenceEnCours(donnees, commerceId, produitId, dateMax) {
  const absence = derniereAbsence(donnees, commerceId, produitId, dateMax);
  if (!absence) return null;
  const revu = donnees.releves.some((r) => r.commerceId === commerceId && r.produitId === produitId && estVerifie(r) && r.date >= absence && r.date <= dateMax);
  return revu ? null : absence;
}
export function etatReleve(donnees, commerceId, produitId, depuis, dateMax) {
  let releve = null;
  for (const r of donnees.releves) {
    if (r.commerceId !== commerceId || r.produitId !== produitId || r.date < depuis || r.date > dateMax || !estVerifie(r)) continue;
    if (!releve || r.date > releve.date || (r.date === releve.date && r.modifieLe >= releve.modifieLe)) releve = r;
  }
  const absence = derniereAbsence(donnees, commerceId, produitId, dateMax);
  const absent = absence !== null && absence >= depuis && (!releve || absence > releve.date);
  return { releve: absent ? null : releve, absent };
}
export function eurosVersCentimes(valeur) {
  if (typeof valeur === 'number') return Number.isFinite(valeur) && valeur > 0 ? Math.round(valeur * 100) : null;
  if (typeof valeur !== 'string') return null;
  const propre = valeur.replace(/[€\s\u00a0\u202f]/g, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(propre)) return null;
  const centimes = Math.round(Number(propre) * 100);
  return centimes > 0 ? centimes : null;
}
export function verifierDonnees(d) {
  const erreurs = [];
  if (!d || d.version !== VERSION_DONNEES) erreurs.push(`version de données inattendue : ${d && d.version}`);
  const commerces = new Set((d.commerces || []).map((c) => c.id));
  const produits = new Set((d.produits || []).map((p) => p.id));
  const references = (d.commerces || []).filter((c) => c.estReference).length;
  if (references > 1) erreurs.push('plusieurs commerces de référence');
  for (const c of d.commerces || []) {
    if (!c.nom || typeof c.nom !== 'string') erreurs.push(`commerce ${c.id} sans nom`);
    if (c.minutesAPied !== null && !(c.minutesAPied >= 0)) erreurs.push(`commerce ${c.nom} : minutes à pied invalides`);
  }
  for (const p of d.produits || []) {
    if (!p.nom || typeof p.nom !== 'string') erreurs.push(`produit ${p.id} sans nom`);
    if (!UNITES.includes(p.unite)) erreurs.push(`produit ${p.nom} : unité inconnue « ${p.unite} »`);
    if (!(p.quantitePanier > 0)) erreurs.push(`produit ${p.nom} : quantité du panier invalide`);
  }
  for (const r of d.releves || []) {
    if (!commerces.has(r.commerceId)) erreurs.push(`relevé ${r.id} : commerce inconnu`);
    if (!produits.has(r.produitId)) erreurs.push(`relevé ${r.id} : produit inconnu`);
    if (!Number.isInteger(r.prixCentimes) || r.prixCentimes <= 0) erreurs.push(`relevé ${r.id} : prix invalide`);
    if (typeof r.quantite !== 'number' || !(r.quantite > 0)) erreurs.push(`relevé ${r.id} : quantité invalide`);
    if (r.promo != null && typeof r.promo !== 'boolean') erreurs.push(`relevé ${r.id} : promotion invalide`);
    if (!dateReelle(r.date)) erreurs.push(`relevé ${r.id} : date invalide`);
    if (!PROVENANCES.includes(r.provenance)) erreurs.push(`relevé ${r.id} : provenance inconnue`);
  }
  for (const a of d.absents || []) {
    if (!commerces.has(a.commerceId) || !produits.has(a.produitId) || !dateReelle(a.date)) erreurs.push(`absence ${a.id} : invalide`);
  }
  return erreurs;
}
