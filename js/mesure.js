
import { eurosVersCentimes } from './modele.js';
import { nombre } from './format.js';
export function cle(texte) {
  return String(texte ?? '').replace(/œ/gi, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}
export function lirePrix(texte) {
  const t = String(texte ?? '').replace(/[\s\u00a0\u202f]/g, '');
  if (/^\d{2,5}$/.test(t)) return Number(t) || null;
  const m = /^(\d+)€(\d{2})$/.exec(t);
  return eurosVersCentimes(m ? `${m[1]},${m[2]}` : t);
}

const FAMILLES = {
  kg: ['kg', 1], kilo: ['kg', 1], kilos: ['kg', 1], g: ['kg', 1000], gr: ['kg', 1000], gramme: ['kg', 1000], grammes: ['kg', 1000],
  l: ['L', 1], litre: ['L', 1], litres: ['L', 1], dl: ['L', 10], cl: ['L', 100], ml: ['L', 1000],
  piece: ['piece', 1], pieces: ['piece', 1], pce: ['piece', 1], pcs: ['piece', 1], unite: ['piece', 1], oeuf: ['piece', 1], oeufs: ['piece', 1],
};
const COMPARAISON = { kg: 'au kilo', L: 'au litre', piece: 'à la pièce' };
const arrondi = (n) => Math.round(n * 1e6) / 1e6;
export function lireMesure(texte, unite) {
  const t = String(texte ?? '').replace(/œ/gi, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[\s\u00a0\u202f]+/g, ' ').trim().replace(/^(au|a la|a l'|les|le|la|par|pour|\/) ?/, '');
  const m = /^(?:(\d+) ?[x×*] ?)?(\d+(?:[.,]\d+)?)? ?([a-z]+)?$/.exec(t);
  if (!t || !m || (!m[2] && !m[3]) || (m[1] && !m[2])) return { erreur: t ? 'Quantité à corriger (exemples : 250 g, 1 L, 6).' : 'Il manque la quantité.' };
  const n = (m[1] ? Number(m[1]) : 1) * (m[2] ? Number(m[2].replace(',', '.')) : 1);
  if (!(n > 0)) return { erreur: 'La quantité doit être plus grande que zéro.' };
  if (!m[3]) {
    if (unite === 'kg' && n >= 50) return { quantite: arrondi(n / 1000) };
    if (unite === 'L' && n >= 20) return { erreur: 'Précise cl ou ml (exemple : 75 cl).' };
    return { quantite: arrondi(n) };
  }
  const f = FAMILLES[m[3]];
  if (!f) return { erreur: 'Quantité à corriger (exemples : 250 g, 1 L, 6).' };
  if (!m[2] && f[1] !== 1) return { erreur: 'Quantité à corriger (exemples : 250 g, 1 L, 6).' }; // « cl » tout seul ne dit rien
  if (f[0] !== unite) return { erreur: `Vendu ${COMPARAISON[f[0]]}, comparé ${COMPARAISON[unite]} : pas comparable.`, incomparable: true };
  return { quantite: arrondi(n / f[1]) };
}
export function mesure(quantite, unite) {
  if (unite === 'kg') return quantite < 1 ? `${nombre(quantite * 1000)} g` : `${nombre(quantite)} kg`;
  if (unite === 'L') return quantite < 1 ? `${nombre(quantite * 100)} cl` : `${nombre(quantite)} L`;
  return `${nombre(quantite)} ${quantite > 1 ? 'pièces' : 'pièce'}`;
}
export function formatEtiquette(produit) {
  const nom = String(produit.nom).replace(/\u00a0/g, ' ');
  if (produit.unite === 'piece') {
    const m = /(?:bo[iî]te|lot|paquet|sachet|pack|barquette)s? de (\d+)(?!\s*(?:k?g|[cm]?l)\b)/i.exec(nom);
    return m ? Number(m[1]) : 1;
  }
  const m = /(?:\d+\s*[x×]\s*)?\d+(?:[.,]\d+)?\s*(?:kg|g|kilos?|grammes?|litres?|cl|ml|l)\b/i.exec(nom);
  const lu = m ? lireMesure(m[0], produit.unite) : null;
  return lu?.quantite ?? 1;
}
