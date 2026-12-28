
const formatEuros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const formatNombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 });

export const euros = (n) => formatEuros.format(n);
export const nombre = (n) => formatNombre.format(n);export const prixSaisi = (centimes) => (centimes / 100).toFixed(2).replace('.', ',');export function pourcent(x) {
  const v = Math.round(x * 100);
  return `${v > 0 ? '+' : v < 0 ? '-' : ''}${Math.abs(v)} %`;
}export function dateFR(iso) {
  const [a, m, j] = iso.split('-');
  return `${j}/${m}/${a}`;
}export function aujourdhuiISO(d = new Date()) {
  const deux = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
}export function lireQuantite(texte) {
  const propre = String(texte).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(propre)) return null;
  const n = Number(propre);
  return n > 0 ? n : null;
}

export const LIBELLES_UNITE = { kg: 'kg', L: 'L', piece: 'pièce' };
export const libelleUnite = (u) => LIBELLES_UNITE[u] || u;

export const LIBELLES_TYPE = {
  supermarche: 'Supermarché', superette: 'Supérette', epicerie: 'Épicerie', bio: 'Magasin bio',
  primeur: 'Primeur', boucherie: 'Boucherie', fromagerie: 'Fromagerie', boulangerie: 'Boulangerie',
  marche: 'Marché', autre: 'Autre',
};export const LIBELLES_GENRE = {
  verifie: 'relevé par toi', magasin: 'ce magasin, relevé par un inconnu', enseigne: 'prix national de l’enseigne',
  en_ligne: 'prix de vente en ligne', estime: 'prix estimé',
};

export function libelleAge(jours) {
  if (jours <= 0) return "aujourd'hui";
  if (jours === 1) return 'hier';
  return `il y a ${jours} jours`;
}

export const LIBELLES_FRAICHEUR = { frais: 'frais', recent: 'récent', ancien: 'ancien' };export function phraseConclusion(s, nomReference) {
  if (!s.nbComparables) return `Pas encore de produit comparable avec ${nomReference}.`;
  const produits = s.nbComparables > 1 ? `${s.nbComparables} produits comparables` : '1 produit comparable';
  const pct = Math.round(Math.abs(s.ecartPct) * 100);
  if (pct === 0) return `Prix équivalents à ceux de ${nomReference}, sur ${produits}.`;
  const sens = s.ecartEuros > 0 ? 'plus élevés' : 'plus bas';
  const signe = s.ecartEuros > 0 ? '+' : '-';
  return `Prix ${pct} % ${sens} que ${nomReference}, sur ${produits} (${signe}${euros(Math.abs(s.ecartEuros))} sur le panier type).`;
}
