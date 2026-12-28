
import { nouvelId } from './modele.js';
import { cle } from './mesure.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const offreValide = (o) => !!o && typeof o === 'object' && typeof o.commerceId === 'string' && typeof o.produitId === 'string' && Number.isInteger(o.prixCentimes) && o.prixCentimes > 0
  && typeof o.quantite === 'number' && o.quantite > 0 && DATE.test(o.fin ?? '') && (o.debut === null || DATE.test(o.debut ?? ''));
export function garderOffres(donnees, offres, jour) {
  donnees.offres ??= []; const maintenant = new Date().toISOString();
  for (const o of offres) {
    const propre = { commerceId: o.commerceId, produitId: o.produitId, libelle: o.libelle ?? '', prixCentimes: o.prixCentimes, quantite: o.quantite, promoCentimes: o.promoCentimes ?? null, condition: o.condition ?? '', debut: o.debut ?? null, fin: o.fin, source: o.source ?? '', lien: o.lien ?? null, luLe: jour, modifieLe: maintenant };
    if (!offreValide(propre)) throw new Error('promotion incomplète');
    const deja = donnees.offres.find((x) => x.commerceId === propre.commerceId && x.produitId === propre.produitId && x.fin === propre.fin && cle(x.libelle) === cle(propre.libelle));
    if (deja) Object.assign(deja, propre); else donnees.offres.push({ id: nouvelId(), creeLe: maintenant, ...propre });
  }
}
export function retirerOffre(donnees, id) { donnees.offres = (donnees.offres ?? []).filter((o) => o.id !== id); }
export function offresEnCours(donnees, jour) {
  const actifs = (liste) => new Map(liste.filter((x) => !x.archive).map((x) => [x.id, x]));
  const commerces = actifs(donnees.commerces); const produits = actifs(donnees.produits); const rang = [...produits.keys()];
  return (donnees.offres ?? []).filter((o) => o.fin >= jour && commerces.has(o.commerceId) && produits.has(o.produitId))
    .map((o) => ({ ...o, produit: produits.get(o.produitId), commerce: commerces.get(o.commerceId), prixUnitaire: o.prixCentimes / 100 / o.quantite, aVenir: !!o.debut && o.debut > jour }))
    .sort((a, b) => rang.indexOf(a.produitId) - rang.indexOf(b.produitId) || a.prixUnitaire - b.prixUnitaire);
}
