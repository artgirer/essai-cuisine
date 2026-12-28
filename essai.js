// Page d'essai : ce que le téléphone sait faire. Tout est inventé. Seul l'écran Drive envoie quelque chose, après un clic.
import { demarrerDrive, retour } from './drive.js';
import { donneesVides } from './js/modele.js';
import { ajouter, texteLigne } from './js/courses.js';
import { cuisineNette, recetteNette } from './js/recettes.js';
import { reserveNette } from './js/reserve.js';
import { decouper, enTexte, etatNeuf, lireEtat, noter, reunir } from './js/partage.js';

const $ = (id) => document.getElementById(id);
const alerter = (t) => { $('alerte').textContent = t; $('alerte').hidden = false; };
addEventListener('error', (e) => alerter(`Erreur : ${e.message}`)); addEventListener('unhandledrejection', (e) => alerter(`Erreur : ${e.reason?.message ?? e.reason}`));
const jour = (ms) => new Date(ms).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const poids = (n) => (n < 1e6 ? `${Math.round(n / 1000)} Ko` : `${(n / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`);

// ---- ce qui est gardé dans le téléphone
const base = await new Promise((oui, non) => { const r = indexedDB.open('essai-cuisine', 1); r.onupgradeneeded = () => r.result.createObjectStore('tout'); r.onsuccess = () => oui(r.result); r.onerror = () => non(r.error); });
const lire = (k) => new Promise((oui, non) => { const r = base.transaction('tout').objectStore('tout').get(k); r.onsuccess = () => oui(r.result); r.onerror = () => non(r.error); });
const garder = (k, v) => new Promise((oui, non) => { const t = base.transaction('tout', 'readwrite'); t.objectStore('tout').put(v, k); t.oncomplete = () => oui(); t.onerror = t.onabort = () => non(t.error); });

// ---- la liste, au format de Kitchen Lab
let d = await lire('donnees'); const neuf = !d;
if (neuf) { d = donneesVides(); d.cuisine = cuisineNette(d.cuisine); d.reserve = reserveNette(d.reserve); for (const a of ['6 œufs', '500 g de riz', '3 carottes', '2 oignons', '1 litre de lait']) ajouter(d.cuisine.liste, a); }
const etat = neuf ? etatNeuf(crypto.randomUUID(), 'Téléphone') : lireEtat(await lire('etat')).etat;
const sauver = async () => { noter(etat, d); await garder('donnees', d); await garder('etat', enTexte(etat)); };
await sauver();
function dessinerListe() {
  $('liste').replaceChildren(...d.cuisine.liste.map((l) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = texteLigne(l); b.setAttribute('aria-pressed', String(!l.on));
    b.onclick = async () => { l.on = !l.on; l.modifieLe = new Date().toISOString(); b.setAttribute('aria-pressed', String(!l.on)); await sauver(); };
    const li = document.createElement('li'); li.append(b); return li;
  }));
}
$('ajout').onsubmit = async (e) => { e.preventDefault(); const t = $('article').value.trim(); if (!t || !ajouter(d.cuisine.liste, t)) return; $('article').value = ''; dessinerListe(); await sauver(); };

// ---- la recette, et l'écran qui reste allumé
const ETAPES = ['Cuire le riz 10 minutes, puis le laisser refroidir.', 'Couper les carottes et les oignons en petits morceaux.', 'Les faire dorer 8 minutes à feu vif.', 'Ajouter le riz et deux œufs, mélanger 3 minutes.', 'Servir chaud.'];
let n = 0; let veille = null; let eveil = 'pas encore essayé';
const etape = () => { $('numero').textContent = n + 1; $('etape').textContent = ETAPES[n]; $('avant').disabled = !n; $('apres').disabled = n === ETAPES.length - 1; };
$('avant').onclick = () => { n -= 1; etape(); }; $('apres').onclick = () => { n += 1; etape(); };
async function allumer() {
  if ($('recette').hidden || veille) return;
  try { const v = await navigator.wakeLock.request('screen'); v.addEventListener('release', () => { if (veille === v) veille = null; }); if ($('recette').hidden) { v.release(); return; } veille = v; eveil = 'accepté'; $('eveil').textContent = 'Écran gardé allumé : accepté.'; }
  catch (e) { eveil = `refusé (${e.name})`; $('eveil').textContent = 'Écran gardé allumé : refusé par le téléphone.'; }
}

// ---- les photos : réduites comme sur le PC (3000 points au plus), gardées dans le téléphone
const photos = await lire('photos') ?? [];
let adresse = null; const montrer = (octets) => { if (adresse) URL.revokeObjectURL(adresse); adresse = URL.createObjectURL(new Blob([octets], { type: 'image/jpeg' })); $('image').src = adresse; $('image').hidden = false; };
const direPhoto = (p) => `${p.largeur} × ${p.hauteur}, ${poids(p.avant)} au départ (${p.type || 'type inconnu'}), ${poids(p.apres)} gardés, ${p.ms} ms`;
for (const [id, source] of [['prendre', 'appareil photo'], ['choisir', 'photothèque']]) $(id).onchange = async ({ target }) => {
  const f = target.files[0]; if (!f) return; $('mesure').textContent = 'Un instant…'; const t = performance.now(); const u = URL.createObjectURL(f);
  try {
    const i = new Image(); i.src = u; await i.decode(); const e = Math.min(1, 3000 / Math.max(i.naturalWidth, i.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * e); c.height = Math.round(i.naturalHeight * e); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    const b = await new Promise((oui) => c.toBlob(oui, 'image/jpeg', 0.85)); if (!b) throw new Error('image trop grande'); const octets = await b.arrayBuffer(); c.width = c.height = 0;
    const p = { source, type: f.type, avant: f.size, apres: octets.byteLength, largeur: i.naturalWidth, hauteur: i.naturalHeight, ms: Math.round(performance.now() - t), le: Date.now() };
    await garder(`photo ${photos.length}`, octets); photos.push(p); await garder('photos', photos); montrer(octets); $('mesure').textContent = `Gardée. ${direPhoto(p)}.`;
  } catch (e) { $('mesure').textContent = `Cette photo n’a pas marché : ${e.message}`; } finally { URL.revokeObjectURL(u); target.value = ''; }
};
let relues = 0; for (let i = 0; i < photos.length; i += 1) { const o = await lire(`photo ${i}`); if (o?.byteLength === photos[i].apres) { relues += 1; montrer(o); } }
if (photos.length) $('mesure').textContent = `Photos retrouvées à l’ouverture : ${relues} sur ${photos.length}.`;

// ---- ce que le téléphone permet
const icone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const drive = await demarrerDrive({ lire, garder, jour, icone });
const reseau = await fetch(`reseau.txt?${Date.now()}`, { cache: 'no-store' }).then((r) => r.ok, () => false);
const journal = await lire('journal') ?? []; journal.push({ le: Date.now(), icone, reseau }); await garder('journal', journal);
const protege = await (navigator.storage?.persist?.() ?? Promise.resolve(null)).catch(() => null);
const place = await (navigator.storage?.estimate?.() ?? Promise.resolve({})).catch(() => ({}));
let copie = 'non'; if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { copie = 'oui'; bilan(); }, (e) => { copie = `non (${e.message})`; bilan(); });

// Un PC inventé change la même liste de son côté, avec 200 recettes inventées : les deux doivent finir pareils.
function essaiReunion() {
  const t = performance.now(); const ici = structuredClone(d); const moi = lireEtat(enTexte(etat)).etat; const la = structuredClone(d); const pc = { ...lireEtat(enTexte(etat)).etat, appareil: 'pc-invente', nom: 'PC inventé', vus: {} };
  for (let i = 0; i < 200; i += 1) la.cuisine.recettes.push(recetteNette({ id: crypto.randomUUID(), nom: `Recette inventée ${i}`, portions: 4, ingr: ['200 g de riz', '1 oignon', '2 carottes'], etapes: ['Couper les légumes.', 'Cuire le riz.'], source: 'main' }));
  ajouter(la.cuisine.liste, '1 pain'); ajouter(ici.cuisine.liste, '4 yaourts'); noter(pc, la); noter(moi, ici);
  const texte = enTexte(pc); reunir(moi, ici, lireEtat(texte).etat); reunir(pc, la, lireEtat(enTexte(moi)).etat);
  const vue = (x) => JSON.stringify([...decouper(x)].sort((a, b) => (a[0] < b[0] ? -1 : 1))); const a = (x, m) => x.cuisine.liste.some((l) => l.nom.includes(m));
  return { bon: vue(ici) === vue(la) && ici.cuisine.recettes.length >= 200 && a(ici, 'pain') && a(la, 'yaourt'), ms: Math.round(performance.now() - t), taille: texte.length };
}
let reunion; try { const r = essaiReunion(); reunion = `${r.bon ? 'réussi' : 'RATÉ'}, ${r.ms} ms, fichier de ${poids(r.taille)}`; } catch (e) { reunion = `RATÉ (${e.message})`; }

function points() {
  const hors = journal.filter((j) => !j.reseau); const ios = /OS (\d+[_\d]*)/.exec(navigator.userAgent)?.[1].replaceAll('_', '.'); const v = /Version\/([\d.]+)/.exec(navigator.userAgent)?.[1];
  return [
    ['Ouverte depuis l’icône', icone ? 'oui' : 'non'], ['Copie prête pour ouvrir sans réseau', copie], ['Ouvertures sans réseau', `${hors.length}${hors.length ? `, la dernière le ${jour(hors.at(-1).le)}` : ''}`],
    ['Premier essai', `${jour(journal[0].le)}, ${journal.length} ouverture${journal.length > 1 ? 's' : ''}`], ['Protégé contre l’effacement automatique', protege === null ? 'inconnu' : protege ? 'oui' : 'non'],
    ['Place permise', place.quota ? `${Math.round(place.quota / 1e9)} Go` : 'inconnue'], ['Photos retrouvées à l’ouverture', `${relues} sur ${photos.filter((p) => p.le < journal.at(-1).le).length}`],
    ...photos.slice(-4).map((p, i) => [`Photo ${photos.length - Math.min(4, photos.length) + i + 1}, ${p.source}`, direPhoto(p)]), ['Écran gardé allumé', eveil], ['Réunion avec un PC inventé', reunion], ...drive.points(), ['Système', `iOS ${ios ?? '?'}, Safari ${v ?? '?'}`],
  ];
}
function bilan() {
  const l = points(); $('points').replaceChildren(...l.map(([a, b]) => { const li = document.createElement('li'); const f = document.createElement('b'); f.textContent = b; li.append(a, f); return li; }));
  $('texte').value = ['Bilan de l’essai iPhone', ...l.map(([a, b]) => `- ${a} : ${b}`)].join('\n');
}
$('copier').onclick = async () => { try { await navigator.clipboard.writeText($('texte').value); $('copie').textContent = 'Copié. Colle-le dans la discussion avec Claude.'; } catch { $('texte').focus(); $('texte').select(); $('copie').textContent = 'Touche le texte sélectionné, puis Copier.'; } };

// ---- les écrans et l'aspect
function aller(ecran) {
  for (const s of document.querySelectorAll('section')) s.hidden = s.id !== ecran; for (const b of document.querySelectorAll('nav button')) b.toggleAttribute('aria-current', b.dataset.ecran === ecran);
  scrollTo(0, 0); if (ecran === 'recette') allumer(); else { veille?.release(); veille = null; } if (ecran === 'drive') drive.ouvrir(); if (ecran === 'bilan') bilan();
}
for (const b of document.querySelectorAll('nav button')) b.onclick = () => aller(b.dataset.ecran);
document.addEventListener('visibilitychange', () => { if (!document.hidden) allumer(); });
const aspect = (t) => { document.documentElement.dataset.theme = t; $('theme').textContent = t === 'sombre' ? 'Clair' : 'Sombre'; document.querySelector('meta[name="theme-color"]').content = t === 'sombre' ? '#17180f' : '#f8f9eb'; };
aspect(document.documentElement.dataset.theme);
$('theme').onclick = () => { const t = document.documentElement.dataset.theme === 'sombre' ? 'clair' : 'sombre'; localStorage.setItem('essai-theme', t); aspect(t); };
dessinerListe(); etape(); aller(retour ? 'drive' : 'courses');
