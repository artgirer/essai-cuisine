
import { cle } from './mesure.js';
export const ENSEIGNES = [
  { id: 'aldi', nom: 'Aldi', mots: ['aldi'], prix: 'aldi' },
  { id: 'lidl', nom: 'Lidl', mots: ['lidl'] },
  { id: 'monoprix', nom: 'Monoprix', mots: ['monoprix'], enLigne: { nom: 'Monoprix en ligne (livraison)', recherche: 'https://courses.monoprix.fr/search?q=' } },
  { id: 'monop', nom: "Monop'", mots: ['monop'] },
  { id: 'petit-casino', nom: 'Le Petit Casino', mots: ['le petit casino', 'petit casino'] },
  { id: 'casino-shop', nom: 'Casino Shop', mots: ['casino shop'] },
  { id: 'casino', nom: 'Casino', mots: ['casino'] },
  { id: 'vival', nom: 'Vival', mots: ['vival'] },
  { id: 'spar', nom: 'Spar', mots: ['spar'] },
  { id: 'carrefour-city', nom: 'Carrefour City', mots: ['carrefour city'] },
  { id: 'carrefour-express', nom: 'Carrefour Express', mots: ['carrefour express'] },
  { id: 'carrefour-contact', nom: 'Carrefour Contact', mots: ['carrefour contact'] },
  { id: 'carrefour-market', nom: 'Carrefour Market', mots: ['carrefour market'] },
  { id: 'carrefour', nom: 'Carrefour', mots: ['carrefour'] },
  { id: 'franprix', nom: 'Franprix', mots: ['franprix'] },
  { id: 'intermarche-express', nom: 'Intermarché Express', mots: ['intermarche express'] },
  { id: 'intermarche', nom: 'Intermarché', mots: ['intermarche'] },
  { id: 'u-express', nom: 'U Express', mots: ['u express'] },
  { id: 'super-u', nom: 'Super U', mots: ['super u', 'hyper u', 'marche u'] },
  { id: 'auchan', nom: 'Auchan', mots: ['auchan'] },
  { id: 'leclerc', nom: 'E.Leclerc', mots: ['e leclerc', 'leclerc'] },
  { id: 'biocoop', nom: 'Biocoop', mots: ['biocoop'] },
  { id: 'naturalia', nom: 'Naturalia', mots: ['naturalia'] },
  { id: 'la-vie-claire', nom: 'La Vie Claire', mots: ['la vie claire', 'vie claire'] },
  { id: 'bio-c-bon', nom: "Bio c' Bon", mots: ['bio c bon'] },
  { id: 'so-bio', nom: 'So.bio', mots: ['so bio'] },
  { id: 'picard', nom: 'Picard', mots: ['picard'] },
  { id: 'grand-frais', nom: 'Grand Frais', mots: ['grand frais'] },
  { id: 'netto', nom: 'Netto', mots: ['netto'] },
  { id: 'leader-price', nom: 'Leader Price', mots: ['leader price'] },
  { id: 'g20', nom: 'G20', mots: ['g20'] },
  { id: 'proxi', nom: 'Proxi', mots: ['proxi'] },
  { id: 'utile', nom: 'Utile', mots: ['utile'] },
  { id: 'coccinelle', nom: 'Coccinelle', mots: ['coccinelle', 'coccimarket'] },
  { id: '8-a-huit', nom: '8 à Huit', mots: ['8 a huit', 'huit a 8', '8 a 8'] },
  { id: 'sherpa', nom: 'Sherpa', mots: ['sherpa'] },
  { id: 'cora', nom: 'Cora', mots: ['cora'] },
  { id: 'colruyt', nom: 'Colruyt', mots: ['colruyt'] },
  { id: 'marche-frais', nom: 'Marché Frais', mots: ['marche frais'] },
];
const VIDES = new Set(['vers', 'pres', 'de', 'du', 'des', 'd', 'la', 'le', 'les', 'l', 'a', 'au', 'aux', 'cote', 'metro', 'station', 'arret', 'quartier', 'en', 'face', 'sur', 'chez', 'mon', 'ma', 'et']);
const MAISONS = {
  monop: 'monoprix', 'petit-casino': 'casino', 'casino-shop': 'casino', 'carrefour-city': 'carrefour', 'carrefour-express': 'carrefour',
  'carrefour-contact': 'carrefour', 'carrefour-market': 'carrefour', 'intermarche-express': 'intermarche', 'u-express': 'super-u', utile: 'super-u',
};
const NOMS_USAGE = {};
const GENRES = new Set(['epicerie', 'epiceries', 'superette', 'supermarche', 'magasin', 'boutique', 'alimentation', 'commerce']);
const sansGenre = (mots) => { const m = mots.filter((x) => !GENRES.has(x)); return m.length ? m : mots; };
const colle = (texte) => cle(texte).replace(/ /g, '');

const maison = (e) => (e ? MAISONS[e.id] ?? e.id : null);

const contient = (texte, phrase) => ` ${texte} `.includes(` ${phrase} `);
export const enseigneParId = (id) => ENSEIGNES.find((e) => e.id === id) ?? null;
export function reconnaitre(texte) {
  const t = cle(texte);
  let trouve = null; let phrase = '';
  for (const e of ENSEIGNES) {
    for (const m of e.mots) if (contient(t, m) && m.length > phrase.length) { trouve = e; phrase = m; }
  }
  const reste = trouve ? ` ${t} `.replace(` ${phrase} `, ' ').trim() : t;
  return { enseigne: trouve, reste };
}
export function enseigneDe(commerce) {
  return reconnaitre(commerce.nom).enseigne ?? (commerce.magasin ? reconnaitre(`${commerce.magasin.nom} ${commerce.magasin.marque ?? ''}`).enseigne : null);
}
const enseigneMagasin = (m) => reconnaitre(m.nom).enseigne ?? reconnaitre(m.marque ?? '').enseigne;

const BOUTIQUES = 'supermarket|convenience|greengrocer|bakery|butcher|cheese|deli|frozen_food|seafood|health_food|farm|pastry|dairy|organic';
export function requeteCommune(codeInsee) {
  if (!/^\d[\dAB]\d{3}$/.test(codeInsee)) throw new Error('code de commune refusé');
  return `[out:json][timeout:60];area["ref:INSEE"="${codeInsee}"]->.c;`
    + `(nwr["shop"~"^(${BOUTIQUES})$"](area.c);nwr["amenity"="marketplace"](area.c);)->.s;`
    + '(node["place"~"^(suburb|quarter|neighbourhood|square)$"]["name"](area.c);nwr["place"="square"]["name"](area.c);'
    + 'node["railway"~"^(station|tram_stop|halt)$"]["name"](area.c);node["station"="subway"]["name"](area.c);'
    + 'way["highway"="pedestrian"]["name"~"^Place "](area.c);)->.r;'
    + '.s out center tags qt;.r out center tags qt;';
}

const TYPES_OSM = {
  supermarket: 'supermarche', convenience: 'superette', greengrocer: 'primeur', bakery: 'boulangerie', pastry: 'boulangerie',
  butcher: 'boucherie', cheese: 'fromagerie', dairy: 'fromagerie', organic: 'bio', health_food: 'bio', farm: 'primeur',
};
export function lireCommune(texte) {
  let elements;
  try { elements = JSON.parse(texte).elements; } catch { elements = null; }
  if (!Array.isArray(elements)) throw new Error('réponse illisible');
  const magasins = []; const reperes = [];
  for (const e of elements) {
    const t = e.tags ?? {};
    const lat = e.lat ?? e.center?.lat; const lon = e.lon ?? e.center?.lon;
    if (typeof lat !== 'number' || typeof lon !== 'number') continue;
    if (t.shop || t.amenity === 'marketplace') {
      if (!t.name && !t.brand) continue;
      const rue = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ');
      magasins.push({
        osm: `${e.type}/${e.id}`, nom: t.name ?? t.brand, marque: t.brand ?? null,
        type: t.amenity === 'marketplace' ? 'marche' : TYPES_OSM[t.shop] ?? 'autre', lat, lon,
        rue: rue || null, codePostal: t['addr:postcode'] ?? null,
        siret: /^\d{14}$/.test(t['ref:FR:SIRET'] ?? '') ? t['ref:FR:SIRET'] : null, usage: NOMS_USAGE[t['ref:FR:SIRET']] ?? null,
      });
    } else if (t.name) {
      reperes.push({ nom: t.name, lat, lon });
    }
  }
  return { magasins, reperes };
}
export function metres(a, b) {
  const rad = Math.PI / 180;
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;
  return Math.round(Math.sqrt(x * x + y * y) * 6371000);
}

const motsUtiles = (texte) => cle(texte).split(' ').filter((m) => m && !VIDES.has(m));
function repereEcrit(mots, reperes) {
  let meilleur = null;
  for (const r of reperes) {
    const m = motsUtiles(r.nom).filter((x) => x !== 'place');
    if (!m.length || !m.every((x) => mots.includes(x))) continue;
    const poids = m.join('').length;
    if (!meilleur || poids > meilleur.poids) meilleur = { nom: r.nom, poids, mots: m, points: [r] };
    else if (poids === meilleur.poids && cle(r.nom).replace(/^place (des |de la |du |de )?/, '') === cle(meilleur.nom).replace(/^place (des |de la |du |de )?/, '')) meilleur.points.push(r);
  }
  if (meilleur) return meilleur;
  for (const mot of mots.filter((m) => m.length > 3)) {
    const points = reperes.filter((r) => motsUtiles(r.nom).includes(mot));
    if (points.length) return { nom: points[0].nom, mots: [mot], points };
  }
  return null;
}
function repereProche(magasin, reperes) {
  let proche = null;
  for (const r of reperes) {
    const d = metres(magasin, r);
    if (!proche || d < proche.distance) proche = { nom: r.nom, distance: d };
  }
  return proche;
}
export const VILLES_A_ARRONDISSEMENTS = ['69123', '75056', '13055'];
export const adresseArrondissements = (code) => `https://geo.api.gouv.fr/communes?codeParent=${code}&type=arrondissement-municipal&fields=nom,code,codesPostaux,contour`;
export function lireArrondissements(texte) {
  let liste;
  try { liste = JSON.parse(texte); } catch { liste = null; }
  if (!Array.isArray(liste)) throw new Error('réponse illisible');
  return liste.map((a) => {
    const numero = Number(/\b(\d{1,2})(?:er?|ème|nd)?\b/.exec(a?.nom ?? '')?.[1]);
    const g = a?.contour; const polygones = g?.type === 'Polygon' ? [g.coordinates] : g?.type === 'MultiPolygon' ? g.coordinates : [];
    return { numero, codePostal: a?.codesPostaux?.[0] ?? '', anneaux: polygones.flat() };
  }).filter((a) => a.numero && a.anneaux.length);
}
function dedans(p, anneaux) {
  let oui = false;
  for (const a of anneaux) {
    for (let i = 0, j = a.length - 1; i < a.length; j = i, i += 1) {
      const [x1, y1] = a[i]; const [x2, y2] = a[j];
      if ((y1 > p.lat) !== (y2 > p.lat) && p.lon < ((x2 - x1) * (p.lat - y1)) / (y2 - y1) + x1) oui = !oui;
    }
  }
  return oui;
}
export function situer(commune, arrondissements) {
  return { ...commune, arrondissements, magasins: commune.magasins.map((m) => ({ ...m, codePostal: arrondissements.find((a) => dedans(m, a.anneaux))?.codePostal ?? m.codePostal })) };
}
export function requeteRues(codeInsee) {
  if (!/^\d[\dAB]\d{3}$/.test(codeInsee)) throw new Error('code de commune refusé');
  return `[out:csv(::lat,::lon,name;false;"|")][timeout:60];area["ref:INSEE"="${codeInsee}"]->.c;way["highway"]["name"](area.c);out center qt;`;
}
export function lireRues(texte) {
  const rues = String(texte).split('\n').map((l) => l.split('|')).filter((x) => x.length >= 3 && Number(x[0]) && Number(x[1])).map((x) => ({ lat: Number(x[0]), lon: Number(x[1]), nom: x[2].trim() }));
  if (!rues.length) throw new Error('réponse illisible');
  return rues;
}
export function fautes(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}
function ressemble(tape, mot) {
  if (tape === mot) return 3;
  if (tape.length >= 3 && mot.startsWith(tape)) return 2;
  const permis = tape.length >= 8 ? 2 : tape.length >= 4 ? 1 : 0;
  return permis && !/\d/.test(tape) && Math.abs(tape.length - mot.length) <= permis && fautes(tape, mot) <= permis ? 1 : 0;
}
const VOIES = new Set(['rue', 'place', 'avenue', 'cours', 'quai', 'boulevard', 'bd', 'allee', 'montee', 'chemin', 'impasse', 'passage', 'square', 'gare', 'arrondissement']);
function accordNom(mots, nom) {
  const noms = motsUtiles(nom); let total = 0;
  for (const m of mots) {
    const n = Math.max(0, ...noms.map((x) => ressemble(m, x)));
    if (VOIES.has(m)) { total += n === 3 ? 0.05 : 0; continue; }
    if (!n) return 0;
    total += n;
  }
  return total / mots.filter((m) => !VOIES.has(m)).length - 0.1 * noms.filter((x) => !VOIES.has(x) && !mots.some((m) => ressemble(m, x))).length;
}
export function trouverLieu(texte, commune) {
  const ville = motsUtiles(commune.nom ?? '');
  const mots = motsUtiles(texte).filter((m) => !ville.includes(m));
  const t = mots.join(' ');
  const numero = /^(\d{1,2})(?: ?(?:e|er|eme|ieme|nd|nde))?(?: arr(?:ondissement)?)?$/.exec(t)?.[1];
  const arr = (commune.arrondissements ?? []).find((a) => a.codePostal === t || a.numero === Number(numero));
  if (arr) return { nom: `${arr.numero}${arr.numero === 1 ? 'er' : 'e'} arrondissement`, arrondissement: arr };
  if (/^\d{5}$/.test(t)) { const points = commune.magasins.filter((m) => m.codePostal === t); return points.length ? { nom: t, points } : null; }
  if (!mots.some((m) => !VOIES.has(m) && !/^\d+$/.test(m))) return null;
  const sansNumero = mots.filter((m) => !/^\d+$/.test(m)); // « 27 rue de la République »
  let meilleur = 0; let trouves = [];
  const usages = commune.magasins.filter((m) => m.usage).map((m) => ({ nom: m.usage, lat: m.lat, lon: m.lon }));
  for (const p of [...commune.reperes, ...usages, ...commune.magasins.filter((m) => m.rue).map((m) => ({ nom: m.rue.replace(/^\d+\S* /, ''), lat: m.lat, lon: m.lon, adresse: true })), ...commune.rues ?? []]) {
    const n = accordNom(sansNumero, p.nom);
    if (n > meilleur + 1e-9) { meilleur = n; trouves = [p]; } else if (n > 0 && Math.abs(n - meilleur) < 1e-9) trouves.push(p);
  }
  return trouves.length ? { nom: trouves[0].nom, points: trouves, approche: trouves.every((p) => p.adresse) } : null;
}
function distanceLieu(m, lieu) {
  if (!lieu.arrondissement) return Math.min(...lieu.points.map((p) => metres(m, p)));
  const { anneaux } = lieu.arrondissement;
  return dedans(m, anneaux) ? 0 : Math.max(1, Math.min(...anneaux.flat().map(([lon, lat]) => metres(m, { lat, lon }))));
}
export function ouEst(magasin) {
  const morceaux = [];
  if (magasin.usage) morceaux.push(magasin.usage);
  if (magasin.adresse) morceaux.push(magasin.adresse);
  else if (magasin.rue) morceaux.push(magasin.rue);
  if (magasin.pres) morceaux.push(`à ${magasin.pres.distance < 30 ? 'quelques mètres' : `${Math.round(magasin.pres.distance / 10) * 10} m`} de ${magasin.pres.nom}`);
  if (magasin.codePostal && !magasin.adresse) morceaux.push(magasin.codePostal);
  return morceaux.join(', ') || 'lieu non précisé dans OpenStreetMap';
}
export function proposerMagasins(texte, commune, { mot = '' } = {}) {
  const { enseigne } = reconnaitre(texte);
  const ville = motsUtiles(commune.nom ?? '');
  const mots = motsUtiles(texte).filter((m) => !ville.includes(m));
  const motsEnseigne = enseigne ? enseigne.mots.flatMap((p) => p.split(' ')) : [];
  const nomDe = (m) => cle(`${m.nom} ${m.marque ?? ''}`).split(' ');
  const porte = (m, x) => nomDe(m).includes(x) || (x.length >= 5 && colle(m.nom).includes(x));
  const tousLesMots = (liste) => commune.magasins.filter((m) => liste.every((x) => porte(m, x)));
  let directs = enseigne || !mots.length ? [] : tousLesMots(mots);
  if (!enseigne && mots.length && !directs.length) directs = tousLesMots(sansGenre(mots));
  const affine = cle(mot) ? trouverLieu(mot, commune) : null;
  const duNom = directs.length ? null : repereEcrit(mots.filter((m) => !motsEnseigne.includes(m)), commune.reperes);
  const repere = duNom;
  const lieu = affine ?? duNom ?? (enseigne ? trouverLieu(mots.filter((m) => !motsEnseigne.includes(m)).join(' '), commune) : null);
  const motsNom = sansGenre(mots.filter((m) => !(repere?.mots.includes(m)) && m !== 'place'));
  let candidats;
  if (enseigne) {
    candidats = commune.magasins.filter((m) => maison(enseigneMagasin(m)) === maison(enseigne));
  } else if (directs.length) {
    candidats = directs;
  } else {
    const avecMots = (m, tous) => { return motsNom.length > 0 && (tous ? motsNom.every((x) => porte(m, x)) : motsNom.some((x) => x.length > 3 && porte(m, x))); };
    candidats = commune.magasins.filter((m) => avecMots(m, true));
    if (!candidats.length) candidats = commune.magasins.filter((m) => avecMots(m, false));
    if (!candidats.length && cle(mot)) candidats = commune.magasins.filter((m) => accordNom(motsUtiles(mot), m.nom) > 0);
  }
  const magasins = candidats.map((m) => {
    const copie = { ...m, pres: repereProche(m, commune.reperes) };
    if (lieu) copie.distance = distanceLieu(m, lieu);
    copie.variante = !!enseigne && enseigneMagasin(m)?.id !== enseigne.id;
    return copie;
  });
  const rang = (m) => (lieu ? m.distance + (m.variante ? 300 : 0) : m.variante ? 1 : 0);
  magasins.sort((a, b) => rang(a) - rang(b) || (lieu ? !a.siret - !b.siret : 0) || (a.codePostal ?? '').localeCompare(b.codePostal ?? '') || cle(a.nom).localeCompare(cle(b.nom)) || a.osm.localeCompare(b.osm));
  return { enseigne, repere: lieu ? lieu.nom : null, inconnu: !!cle(mot) && !affine, approche: !!affine?.approche, total: magasins.length, magasins };
}

export const adresseRegistre = (siret) => `https://recherche-entreprises.api.gouv.fr/search?q=${siret}&per_page=1`;
export function lireRegistre(texte, siret) {
  let resultats;
  try { resultats = JSON.parse(texte).results; } catch { return null; }
  for (const r of resultats ?? []) {
    const e = [...(r.matching_etablissements ?? []), r.siege].find((x) => x && x.siret === siret);
    if (e) return { adresse: String(e.adresse ?? '').toLowerCase().replace(/(^|[\s-])([a-zà-ÿ])/g, (_, a, b) => a + b.toUpperCase()).replace(/ (De|Du|Des|La|Le|Les|Et|A)(?= )/g, (x) => x.toLowerCase()), ouvert: e.etat_administratif === 'A', depuis: e.date_creation ?? null };
  }
  return null;
}

export const adresseCommunes = (nom) => `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(nom).replace(/'/g, '%27')}&fields=nom,code,codesPostaux,population&boost=population&limit=5`;
export function lireCommunes(texte, nom) {
  let liste;
  try { liste = JSON.parse(texte); } catch { liste = null; }
  if (!Array.isArray(liste)) throw new Error('réponse illisible');
  const communes = liste.filter((c) => c && c.nom && /^\d[\dAB]\d{3}$/.test(c.code ?? '')).map((c) => ({ nom: c.nom, code: c.code, codePostal: c.codesPostaux?.[0] ?? '' }));
  const exactes = communes.filter((c) => cle(c.nom) === cle(nom));
  return exactes.length ? exactes : communes;
}
