import { CIQUAL } from './ciqual.js';

const CQ = Object.fromEntries(CIQUAL.map(([c, n, k, p, f, s, u, o, v]) => [`c${c}`, { n, k, p, f, s, u, o, v }]));
const COURANTS = { harR: ['Haricots rouges égouttés', 20524], mais: ['Maïs égoutté', 20066], tom: ['Tomates pelées ou concassées', 20137], oig: ['Oignon', 20034], riz: ['Riz sec', 9100], pat: ['Pâtes sèches', 9810], patC: ['Pâtes complètes sèches', 9870],
  huile: ['Huile de colza', 17130], lent: ['Lentilles en boîte', 20510], lentC: ['Lentilles corail sèches', 20535], car: ['Carottes', 20009], sauce: ['Sauce tomate en pot', 11207], pois: ['Pois chiches égouttés', 20532], coco: ['Lait de coco', 18041], tofu: ['Tofu fumé', 20912],
  epi: ['Épinards surgelés', 20083], creme: ['Crème fraîche', 19410], lait: ['Lait demi-écrémé', 19041], emm: ['Emmental râpé', 12118], moz: ['Mozzarella', 19590], bleu: ['Bleu', 12520], beurre: ['Beurre', 16400], bro: ['Brocoli', 20204] };
const BASE = { ...CQ, ...Object.fromEntries(Object.entries(COURANTS).map(([k, [n, c]]) => [k, { ...CQ[`c${c}`], n }])) };
export const aliment = (r, cle) => BASE[cle] ?? r.aliments?.[cle] ?? null;
export const BESOINS = { poids: 80, pkg: 0.83, fib: 30, kcal: 2400, sat: 12, om: 1, part: 33 };

export function verdict(r, besoins = BESOINS, plus = []) {
  if (!r.nut?.length || r.nutPerime) return null;
  const o = { ...BESOINS, ...besoins }; const t = { k: 0, p: 0, f: 0, s: 0, v: 0 }; let gras = null;
  const q = {}; for (const [a, g] of [...r.nut, ...plus]) q[a] = (q[a] ?? 0) + g;
  for (const [a, brut] of Object.entries(q)) {
    const x = aliment(r, a); const g = Math.max(0, brut); if (!x || !g) continue;
    for (const k of ['k', 'p', 'f', 's']) t[k] += ((x[k] || 0) * g) / 100;
    if (x.v) t.v += g; if (x.s && (!gras || x.s * g > gras.s)) gras = { n: x.n, s: x.s * g };
  }
  for (const k in t) t[k] /= Math.max(1, r.portions || 4);
  const m = o.part / 100; const cible = { p: o.poids * o.pkg * m, f: o.fib * m, k: o.kcal * m, s: ((o.kcal * o.sat) / 900) * m };
  const manque = [t.p < cible.p * 0.8 && 'protéines', t.f < cible.f * 0.8 && 'fibres'].filter(Boolean);
  const phrases = [manque.length ? `Il manque un peu de ${manque.join(' et de ')}.` : '', t.s > cible.s * 1.2 ? `Assez gras${gras ? `, surtout à cause de : ${gras.n.toLowerCase()}` : ''}.` : '', t.k > cible.k * 1.35 ? 'Très copieux.' : '', t.v < 50 ? 'Pas de légumes.' : ''].filter(Boolean);
  return { bon: !phrases.length, ecarts: phrases.length + Math.max(0, manque.length - 1), phrase: phrases.join(' ') || 'Protéines, fibres, graisses : tout est bon.' };
}
