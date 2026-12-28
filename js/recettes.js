
import { cle } from './mesure.js';
import { famille } from './familles.js';
import { ajouter, familleArticle, lireArticle, quantite } from './courses.js';
import { connaitre, estRepere, separer } from './fiche.js';
import { aliment } from './verdict.js';
import { nouvelId, toucher } from './modele.js';

export const cuisineVide = () => ({ recettes: [], liste: [], seuil: 3, besoins: null, reprisLe: null, enCours: null, listeAClic: true });
const objet = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const txt = (x, max = 4000) => String(x ?? '').slice(0, max);
const couples = (l) => (Array.isArray(l) ? l.filter((c) => Array.isArray(c) && typeof c[0] === 'string' && Number.isFinite(c[1])) : []);
const date = () => new Date().toISOString();
const textes = (l, max = 60, n = 40) => (Array.isArray(l) ? l.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim().slice(0, max)).slice(0, n) : []);
const rangs = (l) => (Array.isArray(l) ? [...new Set(l.filter((i) => Number.isInteger(i) && i >= 0))] : []);
function choisi(r) {
  const s = {}; if (typeof r.categorie === 'string' && r.categorie) s.categorie = r.categorie.slice(0, 60);
  if (objet(r.filtres)) { const f = Object.entries(r.filtres).filter(([, l]) => Array.isArray(l)).map(([g, l]) => [g.slice(0, 60), textes(l)]); if (f.length) s.filtres = Object.fromEntries(f); }
  if (Array.isArray(r.materiel)) s.materiel = textes(r.materiel);
  const autres = textes(r.pasDoublon, 80, 200); if (autres.length) s.pasDoublon = autres; // gardées toutes les deux (0.11.1)
  const lus = textes(r.empreintes, 40, 20); if (lus.length) s.empreintes = lus; // les fichiers dont elle vient (0.11.1) : les redonner ne la fait pas lire deux fois
  if (objet(r.aVerifier)) { const [ingr, etapes] = [rangs(r.aVerifier.ingr), rangs(r.aVerifier.etapes)]; if (ingr.length + etapes.length) s.aVerifier = { ingr, etapes }; }
  return s;
}
const idPhoto = (x) => typeof x === 'string' && /^[0-9a-f-]{36}$/.test(x); // un fichier du dossier Photos, voir stockage.js
const OU = { ingr: (r) => r.ingr.length, etape: (r) => r.etapes.length, titre: () => 1, astuce: (r) => (r.astuce ? 1 : 0), parts: () => 1 }; const rond = (x, d = 0) => (Number.isFinite(x) ? Math.round(x) : d);
function lectureNette(l, r) {
  if (!objet(l)) return null; const place = (d) => (Number.isInteger(d.page) && d.l > 0 ? { page: d.page, x: rond(d.x), y: rond(d.y), l: rond(d.l), h: rond(d.h, 1) } : {});
  const net = (d) => ({ ou: d.ou, i: rond(d.i), k: rond(d.k), t: txt(d.t, 200), ...(textes(d.autres, 120, 4).length ? { autres: textes(d.autres, 120, 4) } : {}), ...Object.fromEntries(['trou', 'nombre', 'avec'].filter((k) => d[k]).map((k) => [k, true])), ...(typeof d.moitie === 'string' ? { moitie: txt(d.moitie, 80) } : {}), ...(d.imp > 0 ? { imp: rond(d.imp) } : {}), ...place(d), ...(Array.isArray(d.de) && d.de.length ? { de: d.de.filter(objet).map(net) } : {}) });
  const liste = (x) => (Array.isArray(x) ? x : []); const doutes = liste(l.doutes).filter((d) => objet(d) && OU[d.ou]?.(r) > d.i && d.i >= 0 && d.k >= 0 && typeof d.t === 'string').map(net); const plus = liste(l.plus).filter((a) => objet(a) && OU[a.ou] && typeof a.texte === 'string').map((a) => ({ ou: a.ou, i: rond(a.i), texte: txt(a.texte, 300), ...Object.fromEntries(['vide', 'tout', 'absente'].filter((k) => a[k]).map((k) => [k, true])) }));
  const s = objet(l.sources) && liste(l.sources.numeros).length === r.etapes.length ? { numeros: l.sources.numeros.map((n) => (n > 0 ? rond(n) : null)), restes: textes(l.sources.restes, 300, 10), titreCoupe: !!l.sources.titreCoupe, partsFloues: !!l.sources.partsFloues } : null;
  return { doutes, plus, vus: textes(l.vus, 400, 80), partsLues: l.partsLues !== false, sources: s, vues: liste(l.vues).filter((v) => objet(v) && idPhoto(v.image) && v.largeur > 0 && v.hauteur > 0 && v.corps > 0).map((v) => ({ image: v.image, largeur: rond(v.largeur), hauteur: rond(v.hauteur), corps: Math.round(v.corps * 10) / 10, page: rond(v.page) })), ...(l.floue ? { floue: true } : {}) };
}
export function lireFichierRecettes(texte) {
  let d; try { d = JSON.parse(texte.replace(/^\ufeff/, '')); } catch { return []; }
  const l = Array.isArray(d) ? d : Array.isArray(d?.recettes) ? d.recettes : [d];
  return l.filter(objet).map((x) => ({ recette: recetteNette({ ...x, id: x.id || nouvelId(), source: 'photo', photo: null, pages: [], archive: false }), image: /^data:image\/jpeg;base64,/.test(x.image ?? '') ? x.image : null })).filter((x) => x.recette?.ingr.length);
}
export function recetteNette(r) {
  if (!objet(r) || !r.id || typeof r.nom !== 'string' || !r.nom.trim()) return null;
  const d = date();
  const s = { id: txt(r.id, 80), creeLe: txt(r.creeLe || d, 40), modifieLe: txt(r.modifieLe || d, 40), nom: txt(r.nom, 120).trim(), portions: Math.min(24, Math.max(1, Math.round(+r.portions) || 4)),
    minutes: Number.isFinite(r.minutes) && r.minutes > 0 ? Math.round(r.minutes) : null, ingr: (Array.isArray(r.ingr) ? r.ingr : []).map((x) => txt(x, 300).trim()).filter(Boolean), nut: couples(r.nut), nutPerime: !!r.nutPerime,
    aliments: objet(r.aliments) ? r.aliments : {}, idees: (Array.isArray(r.idees) ? r.idees : []).filter((x) => objet(x) && x.t).map((x) => ({ t: txt(x.t, 200), ch: couples(x.ch) })),
    etapes: (Array.isArray(r.etapes) ? r.etapes : []).map((e) => (typeof e === 'string' ? enEtape(e) : e)).filter(objet).map((e) => ({ t: txt(e.t, 300).trim(), d: txt(e.d).trim(), min: Math.min(600, Math.max(0, Math.round(+e.min) || 0)), ...(e.max > e.min && e.max <= 600 ? { max: Math.round(+e.max) } : {}) })).filter((e) => e.t || e.d),
    source: ['elan', 'site', 'photo', 'main'].includes(r.source) ? r.source : 'main', lien: /^https:\/\//.test(r.lien ?? '') ? txt(r.lien, 700) : null, photo: idPhoto(r.photo) ? r.photo : null, pages: (Array.isArray(r.pages) ? r.pages : []).filter(idPhoto), archive: !!r.archive, ...(txt(r.astuce).trim() ? { astuce: txt(r.astuce).trim() } : {}),
    ...(/^\d{1,2} à \d{1,2}$/.test(r.partsTexte ?? '') ? { partsTexte: r.partsTexte } : {}), ...Object.fromEntries(['prep', 'cuisson'].filter((k) => r[k] > 0 && r[k] < 2000).map((k) => [k, Math.round(r[k])])), ...Object.fromEntries(['cout', 'difficulte'].filter((k) => [1, 2, 3].includes(r[k])).map((k) => [k, r[k]])), ...choisi(r) };
  const l = lectureNette(r.lecture, s); if (l) s.lecture = l; return s;
}
const nommes = (l) => (Array.isArray(l) ? l.filter((x) => objet(x) && typeof x.nom === 'string' && x.nom.trim()).map((x) => ({ ...x, nom: x.nom.trim().slice(0, 60) })) : null);
const avecId = (l) => nommes(l)?.filter((x, i, t) => typeof x.id === 'string' && x.id && t.findIndex((y) => y.id === x.id) === i) ?? null;
function rangement(c, recettes) {
  const s = {}; const panier = objet(c.panier) ? Object.entries(c.panier).filter(([id, n]) => n >= 1 && n <= 24 && recettes.some((r) => r.id === id && !r.archive)) : []; if (panier.length) s.panier = Object.fromEntries(panier.map(([id, n]) => [id, Math.round(n)]));
  const bases = nommes(c.bases); if (bases) s.bases = bases.map((b) => ({ nom: b.nom, deja: !!b.deja })); const categories = avecId(c.categories); if (categories) s.categories = categories.map(({ id, nom }) => ({ id, nom }));
  const net = ({ id, nom, cache }) => ({ id, nom, ...(cache ? { cache: true } : {}) }); const groupes = avecId(c.groupes); if (groupes) s.groupes = groupes.map((g) => ({ ...net(g), choix: (avecId(g.choix) ?? []).map(net) })); return s;
}
export function cuisineNette(c) {
  if (!objet(c)) return cuisineVide();
  const liste = (Array.isArray(c.liste) ? c.liste : []).filter((l) => objet(l) && l.id && typeof l.nom === 'string' && l.nom)
    .map((l) => ({ ...l, contenant: typeof l.contenant === 'string' ? l.contenant : '', base: objet(l.base) && l.base.v > 0 ? l.base : null, besoins: objet(l.besoins) ? l.besoins : {}, on: !!l.on, habituel: !!l.habituel, chez: l.chez ?? null, ou: l.ou ?? null }));
  const recettes = (Array.isArray(c.recettes) ? c.recettes : []).map(recetteNette).filter(Boolean);
  const cliques = {}; if (c.listeAClic) { if (textes(c.decoches, 80, 500).length) cliques.decoches = textes(c.decoches, 80, 500); } else { const l = liste.filter((x) => c.reprisLe && x.on && x.habituel && !x.archive && !Object.keys(x.besoins).length && Math.abs(Date.parse(x.modifieLe) - Date.parse(x.creeLe)) < 2000); for (const x of l) x.on = false; if (l.length) cliques.decoches = l.map((x) => x.id); }
  if (objet(c.aLire) && c.aLire.total > c.aLire.faits && c.aLire.faits >= 0) cliques.aLire = { faits: rond(c.aLire.faits), total: rond(c.aLire.total) };
  const e = c.enCours; const r = objet(e) && recettes.find((x) => x.id === e.id && !x.archive);
  return { recettes, liste, seuil: c.seuil > 0 ? +c.seuil : 3, besoins: objet(c.besoins) ? c.besoins : null, reprisLe: c.reprisLe ?? null,
    enCours: r ? { id: r.id, i: Math.min(Math.max(0, Math.round(+e.i) || 0), Math.max(0, r.etapes.length - 1)), minuteurs: (Array.isArray(e.minuteurs) ? e.minuteurs : []).filter((m) => objet(m) && Number.isFinite(m.fin)) } : null, ...rangement(c, recettes), listeAClic: true, ...cliques };
}

const FEUX = { feu1: 'Feu doux.', feu2: 'Feu moyen.', feu3: 'Feu fort.' };
const RAYONS = [[/surgel/, 'Surgelés'], [/fruit|legume/, 'Fruits et légumes'], [/frais|cremerie/, 'Frais'], [/conserve|epicerie|pain/, 'Épicerie'], [/boisson/, 'Boissons'], [/entretien|menage/, 'Entretien']];
export function lireElan(texte) {
  let d; try { d = JSON.parse(texte); } catch { return null; }
  if (!objet(d) || !Array.isArray(d.recettes)) return null;
  const recettes = d.recettes.filter(objet).map((r) => recetteNette({ ...r, source: 'elan', lien: null, idees: (Array.isArray(r.swaps) ? r.swaps : []).filter(objet), aliments: Object.fromEntries(Object.entries(objet(d.aliments) ? d.aliments : {}).filter(([k]) => couples(r.nut).some(([a]) => a === k))),
    etapes: (Array.isArray(r.etapes) ? r.etapes : []).filter(objet).map((e) => ({ ...e, d: [txt(e.d), FEUX[e.sch] ?? ''].filter(Boolean).join('\n') })) })).filter(Boolean);
  const articles = (Array.isArray(d.courses) ? d.courses : []).flatMap((m) => (Array.isArray(m?.rayons) ? m.rayons : []).flatMap((r) => (Array.isArray(r?.a) ? r.a : []).filter((a) => a?.l).map((a) => ({ texte: txt(a.l, 200), ou: RAYONS.find(([x]) => x.test(cle(r.n)))?.[1] ?? null }))));
  const besoins = objet(d.obj) ? Object.fromEntries(['poids', 'pkg', 'fib', 'kcal', 'sat', 'om', 'part'].filter((k) => d.obj[k] > 0).map((k) => [k, +d.obj[k]])) : null;
  return { recettes, articles, besoins };
}
export function reprendreElan(cuisine, elan, jour) {
  const neuves = elan.recettes.filter((r) => !cuisine.recettes.some((x) => x.id === r.id)); cuisine.recettes.push(...neuves);
  const avant = cuisine.liste.length;
  for (const a of elan.articles) {
    ajouter(cuisine.liste, a.texte, { habituel: true, ou: a.ou, on: false }); // dans « Mes habituels » : c'est l’utilisateur qui coche
  }
  if (elan.besoins) cuisine.besoins = elan.besoins; cuisine.reprisLe = jour;
  return { recettes: neuves.length, articles: cuisine.liste.length - avant };
}

const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', eacute: 'é', egrave: 'è', ecirc: 'ê', agrave: 'à', acirc: 'â', ccedil: 'ç', ocirc: 'ô', ucirc: 'û', ugrave: 'ù', icirc: 'î', iuml: 'ï', oelig: 'œ', deg: '°', frac12: '½', frac14: '¼', rsquo: '’', lsquo: '‘', hellip: '…', ndash: '–', mdash: '—', Eacute: 'É', Agrave: 'À' };
const clair = (t) => { let s = String(t ?? ''); for (let i = 0; i < 2; i += 1) s = s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (tout, e) => { if (e[0] !== '#') return ENTITES[e] ?? tout; const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; }); return s.replace(/<(br|\/p|\/li)[^>]*>/gi, '\n').replace(/<[^>]*>/g, ' ').replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n\s*/g, '\n').trim(); };
const duree = (t) => { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i.exec(String(t ?? '')); return m ? (Number(m[1] ?? 0) * 24 + Number(m[2] ?? 0)) * 60 + Number(m[3] ?? 0) : 0; };
export const jusquA = (t) => { const m = /(\d+)\s*(?:à|-|ou)\s*(\d+)\s*(?:min\b|minutes?|mn\b)/i.exec(t); return m && Number(m[2]) > Number(m[1]) ? Number(m[2]) : null; };
export const dureeEnClair = (n) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${String(n % 60).padStart(2, '0')}` : ''}`);
export function minutesDans(t) { const m = /(\d+)(?:\s*(?:à|-)\s*(\d+))?\s*(?:min\b|minutes?|mn\b)/i.exec(t); const h = /(\d+)\s*(?:h\b|heures?)\s*(\d{1,2})?/i.exec(t); return (h && Number(h[1]) < 12 ? Number(h[1]) * 60 + Number(h[2] ?? 0) : 0) || (m ? Number(m[1]) : 0); }
export function enEtape(texte) {
  const t = clair(texte).replace(/^(?:étape|etape)?\s*\d+\s*(?:[:.)](?!\d)|[-–](?!\s*\d))\s*/i, ''); if (!t) return null;
  const fin = /^.{8,170}?(?<!(?<![a-zà-ÿœ°])(?:th|cuil|env|min|c|s|g|sec|ex)\.?)[.!?\n](?=\s|$)/is.exec(t); const titre = t.length <= 110 && !t.includes('\n') && !/[.!?] [A-ZÀ-Ý]/.test(t) ? t : (fin ? fin[0] : `${t.slice(0, 100).replace(/\s+\S*$/, '')}…`);
  const min = minutesDans(t); const max = jusquA(t); return { t: titre.trim(), d: titre.endsWith('…') ? t : t.slice(titre.length).trim(), min, ...(max > min ? { max } : {}) };
}
const VIANDE = /(?:^|\s)(viandes?|poulet|boeuf|porc|veau|agneau|jambon|lardons?|bacon|saucisses?|saucissons?|chorizo|dinde|canard|merguez|steaks?|poissons?|saumon|thon|cabillaud|colin|lieu|crevettes?|moules|anchois|sardines?|maquereaux?|surimi|gelatine|foie gras|rillettes|volailles?|mouton|lapins?|pintades?|cailles?|magrets?|gigots?|palerons?|entrecotes?|bavettes?|onglets?|rumstec?ks?|rumsteaks?|tournedos|filets? mignons?|cotelettes?|chipolatas?|boudins?|andouill(?:e|ette)s?|cervelas|knacks?|salami|mortadelle|pancetta|guanciale|coppa|speck|prosciutto|bresaola|pastrami|pate de campagne|foies?|rognons?|tripes|oies?|coqs?|poules?|chapons?|gibier|sanglier|chevreuil|biche|faisan|saindoux|truites?|dorades?|daurades?|bar|soles?|lotte|merlus?|merlans?|rougets?|harengs?|haddock|raie|espadon|fletan|crabes?|tourteaux?|gambas|langoustines?|langoustes?|homards?|huitres?|saint jacques|coques|palourdes|bulots?|calamars?|encornets?|poulpes?|seiches?|lump|tarama|nuoc mam|morues?|ecrevisses?|brochets?|sandres?|petoncles?|calmars?)(?=\s|$)/;
const USTENSILE = /(?:pour|dans|sur) (?:\S+ )?moules?(?=\s|$)|moules? (?:a|en) \S+/g;
export function viandeDans(r) {
  const noms = [...new Set(r.ingr.filter((i) => !estRepere(i)).map((i) => cle(i)).filter((i) => !/vegeta(?:l|ux|rien)|vegan|(?:steaks?|saucisses?|galettes?|boulettes?|haches?) (?:de |au |aux |d )?(?:soja|tofu|lentilles|legumes|haricots|pois|champignons)/.test(i)).flatMap((i) => VIANDE.exec(i.replace(USTENSILE, ' ').replace(/tomates? coeurs? de boeuf|lait caille/, ' '))?.[1] ?? []))];
  const precis = noms.filter((n) => !/^viandes?$/.test(n)); return precis.length ? precis : noms;
}

export function lireRecettePage(html, lien) {
  const trouves = []; const voir = (x) => { if (Array.isArray(x)) x.forEach(voir); else if (objet(x)) { if ([x['@type']].flat().includes('Recipe')) trouves.push(x); for (const k of ['@graph', 'mainEntity', 'mainEntityOfPage', 'itemListElement', 'item']) if (typeof x[k] === 'object') voir(x[k]); } };
  for (const [, brut] of String(html).matchAll(/<script[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) { const t = brut.replace(/^\s*(?:<!--|\/\*<!\[CDATA\[\*\/)|(?:-->|\/\*\]\]>\*\/)\s*$/g, ''); try { voir(JSON.parse(t)); } catch { try { voir(JSON.parse(t.replace(/[\u0000-\u001f]+/g, ' '))); } catch { /* bloc illisible : les autres peuvent suffire */ } } }
  const r = trouves.sort((a, b) => ([b.recipeIngredient].flat().length) - ([a.recipeIngredient].flat().length))[0]; if (!r) return null;
  const consignes = (x) => (Array.isArray(x) ? x.flatMap(consignes) : typeof x === 'string' ? clair(x).split(/\n+/) : objet(x) ? (x.itemListElement ? consignes(x.itemListElement) : [x.text ?? x.name ?? '']) : []);
  const ingr = [r.recipeIngredient ?? r.ingredients ?? []].flat().map(clair).map((x) => x.replace(/\n/g, ' ')).filter(Boolean);
  const etapes = consignes(r.recipeInstructions).map(enEtape).filter(Boolean); if (!ingr.length && !etapes.length) return null;
  const parts = Number(/\d+/.exec([r.recipeYield].flat().map(String).join(' '))?.[0] ?? 4);
  return recetteNette({ id: nouvelId(), nom: clair(r.name) || 'Recette', portions: parts, minutes: duree(r.totalTime) || duree(r.prepTime) + duree(r.cookTime), ingr, etapes, source: 'site', lien });
}

export const texteEtapes = (r) => r.etapes.map((e) => [`${e.t}${e.min && !minutesDans(e.t) ? ` (${e.min} min)` : ''}`, e.d].filter(Boolean).join('\n')).join('\n\n');
export function lireEtapes(texte) {
  const t = String(texte ?? '').replace(/\r/g, '').trim(); if (!t) return [];
  return (/\n\s*\n/.test(t) ? t.split(/\n\s*\n+/) : t.split(/\n/)).map((b) => { const [titre, ...d] = b.trim().split('\n'); return { t: titre.replace(/\s*\((\d+) min\)\s*$/, '').trim(), d: d.join('\n').trim(), min: minutesDans(titre) || minutesDans(d.join(' ')) }; }).filter((e) => e.t);
}
export const lireIngr = (t) => String(t).split(/\n/).map((x) => x.replace(/^[\s\-–•*]+/, '').trim()).filter(Boolean);
export function corriger(r, { nom, portions, ingr, etapes, astuce = r.astuce ?? '' }) {
  const l = lireIngr(ingr); const enTexte = (e) => `${e.t}\n${e.d}`; const doutes = r.aVerifier && { ingr: r.aVerifier.ingr.map((i) => r.ingr[i]), etapes: r.aVerifier.etapes.filter((i) => r.etapes[i]).map((i) => enTexte(r.etapes[i])) };
  if (r.nut.length && (l.join('|') !== r.ingr.join('|') || portions !== r.portions)) r.nutPerime = l.join('|') !== r.ingr.join('|') || r.nutPerime; // les quantités du verdict ne sont plus les bonnes
  delete r.aVerifier; if (portions !== r.portions) delete r.partsTexte;
  Object.assign(r, { nom: nom.trim(), portions, ingr: l, etapes: lireEtapes(etapes).map((e) => r.etapes.find((x) => x.t === e.t && x.d === e.d) ?? e) }); if (astuce.trim()) r.astuce = astuce.trim(); else delete r.astuce;
  if (doutes) { const de = (textes, d) => textes.flatMap((x, i) => (d.includes(x) ? [i] : [])); const s = { ingr: de(r.ingr, doutes.ingr), etapes: de(r.etapes.map(enTexte), doutes.etapes) }; if (s.ingr.length + s.etapes.length) r.aVerifier = s; } return toucher(r);
}
export const minutesDe = (r) => r.minutes ?? r.etapes.reduce((n, e) => n + e.min, 0);

const GRATUIT = /^(sel|poivre|eau|sel et poivre|sel poivre)( |$)/;
const minime = (a) => /^(?:gousse|pinc|brin|branche)/.test(cle(a.contenant)) || /^ail(?= |$)/.test(cle(a.nom)) || connaitre(a.nom)?.piece === 0;
export function coutRecette(r, ids, tables) {
  const compte = []; const sans = []; const manque = []; const lignes = r.ingr.filter((x) => !estRepere(x)).flatMap(separer).map((x) => ({ texte: x, a: lireArticle(x) })).filter(({ a }) => !GRATUIT.test(cle(a.nom)));
  for (const { texte, a } of lignes) {
    const f = famille(familleArticle(a)); let q = f && quantite(a, f);
    if (f && !q && !r.nutPerime) q = r.nut.filter(([k]) => { const x = aliment(r, k); return x && familleArticle({ nom: x.n }) === f.id; }).reduce((n, [, g]) => n + g, 0) / 1000 || null;
    const prix = f && q ? ids.map((id) => ({ id, p: tables.get(id).get(f.id) })).filter((x) => x.p).map((x) => ({ id: x.id, cout: x.p.prix * q })).sort((x, y) => x.cout - y.cout)[0] : null;
    if (prix) compte.push(prix); else { sans.push(a.nom); if (!minime(a)) manque.push(texte); }
  }
  if (!compte.length || compte.length / (compte.length + manque.length) < 0.6 || viandeDans({ ingr: manque }).length) return { part: null, sans, manque, compte: compte.length };
  const parts = new Map(); for (const c of compte) parts.set(c.id, (parts.get(c.id) ?? 0) + c.cout);
  return { part: compte.reduce((n, c) => n + c.cout, 0) / r.portions, sans, manque, compte: compte.length, chez: [...parts].sort((a, b) => b[1] - a[1])[0][0] };
}
