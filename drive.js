// Essai Google Drive : un petit fichier inventé, envoyé puis relu. La page ne voit que les fichiers qu'elle a créés.
// IDENTIFIANT n'est pas un secret : Google le montre à chaque connexion. Ne jamais mettre ici le « code secret » du client.
const IDENTIFIANT = '462411057094-l4kk2hpojdmqrh0lhvc364ck329oqj51.apps.googleusercontent.com';
const PORTEE = 'https://www.googleapis.com/auth/drive.file';
const NOM = 'Essai cuisine - fichier inventé.json';
const RETOUR = new URL('./', location.href).href.split(/[?#]/)[0];
const NOMS = { page: 'Façon 1', fenetre: 'Façon 2' };

// Le retour de Google est après le # de l'adresse : lu puis retiré tout de suite. La clé reste en mémoire, jamais enregistrée.
const h = new URLSearchParams(location.hash.slice(1));
export const retour = h.has('access_token') || h.has('error') ? Object.fromEntries(h) : null;
if (retour) history.replaceState(null, '', RETOUR);

async function google(cle, adresse, options = {}) {
  const r = await fetch(`https://www.googleapis.com/${adresse}`, { ...options, headers: { ...options.headers, Authorization: `Bearer ${cle}` } });
  if (!r.ok) { const t = await r.json().catch(() => null); throw new Error(`Google répond ${r.status}${t?.error?.message ? ` : ${t.error.message}` : ''}`); }
  return r.json();
}
async function envoyerEtRelire(cle) {
  const contenu = { essai: 'fichier inventé', le: new Date().toISOString(), numero: crypto.randomUUID() };
  const deja = (await google(cle, `drive/v3/files?${new URLSearchParams({ q: `name = '${NOM}' and trashed = false`, fields: 'files(id)' })}`)).files[0];
  const b = `essai${crypto.randomUUID()}`; const partie = (o) => `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(o)}\r\n`;
  const { id } = await google(cle, `upload/drive/v3/files${deja ? `/${deja.id}` : ''}?uploadType=multipart&fields=id`, { method: deja ? 'PATCH' : 'POST', headers: { 'Content-Type': `multipart/related; boundary=${b}` }, body: `${partie({ name: NOM, mimeType: 'application/json' })}${partie(contenu)}--${b}--` });
  const relu = await google(cle, `drive/v3/files/${id}?alt=media`);
  if (relu.numero !== contenu.numero) throw new Error('le fichier relu est différent');
  return deja ? 'fichier retrouvé, changé et relu' : 'fichier créé et relu';
}

export async function demarrerDrive({ lire, garder, jour, icone }) {
  const $ = (id) => document.getElementById(id); const essais = await lire('drive') ?? []; const lieu = icone ? 'icône' : 'Safari'; let occupe = false;
  const dire = (t) => { $('etat-drive').textContent = t; };
  const boutons = () => { for (const id of ['drive-page', 'drive-fenetre']) $(id).disabled = !IDENTIFIANT || occupe; };
  const noter = async (e, suite) => { Object.assign(e, { suite }); await garder('drive', essais); dire(`${NOMS[e.facon] ?? 'Connexion'} : ${suite}.`); };
  const nouveau = async (facon) => { const e = { facon, le: Date.now(), depart: lieu, suite: 'parti chez Google, pas revenu ici' }; essais.push(e); await garder('drive', essais); return e; };
  async function finir(e, reponse) {
    occupe = true; boutons();
    try {
      if (reponse.error) await noter(e, `RATÉ, Google dit « ${reponse.error} »`);
      else if (!(reponse.scope ?? '').split(' ').includes(PORTEE)) await noter(e, 'RATÉ, accès au fichier non accordé');
      else { dire('Connecté. Envoi du fichier…'); await noter(e, `réussi, ${await envoyerEtRelire(reponse.access_token)}, retour dans ${lieu === 'icône' ? 'l’icône' : 'Safari'}`); }
    } catch (x) { await noter(e, `connecté, mais RATÉ ensuite : ${x.message}`); } finally { occupe = false; boutons(); }
  }

  // Façon 1 : la page entière part chez Google, puis revient.
  $('drive-page').onclick = async () => {
    occupe = true; boutons(); const etat = crypto.randomUUID(); localStorage.setItem('essai-retour', etat); await nouveau('page');
    location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: IDENTIFIANT, redirect_uri: RETOUR, response_type: 'token', scope: PORTEE, state: etat })}`);
  };
  addEventListener('pageshow', (e) => { if (e.persisted) { occupe = false; boutons(); dire('Revenu sans réponse de Google.'); } });

  // Façon 2 : le programme de Google ouvre une fenêtre. Il est chargé avant le clic, sinon le téléphone bloque la fenêtre.
  let client = null; let enCours = null; let charge = null;
  const preparer = () => { charge ??= new Promise((oui, non) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = oui; s.onerror = () => { charge = null; s.remove(); non(new Error('programme de Google non chargé')); }; document.head.append(s); }).then(() => {
    client = window.google.accounts.oauth2.initTokenClient({ client_id: IDENTIFIANT, scope: PORTEE, callback: (r) => { if (enCours) finir(enCours, r); }, error_callback: (x) => { if (enCours) noter(enCours, `RATÉ, fenêtre : ${x.type}`); } });
  }); return charge; };
  $('drive-fenetre').onclick = () => {
    if (!client) { dire('Pas encore prêt. Vérifie le réseau, puis recommence dans quelques secondes.'); preparer().catch(() => {}); return; }
    client.requestAccessToken(); nouveau('fenetre').then((e) => { enCours = e; dire('Fenêtre de Google demandée.'); });
  };

  boutons(); if (!IDENTIFIANT) dire('Pas encore prêt : l’autorisation Google manque.');
  if (retour) {
    const attendu = localStorage.getItem('essai-retour'); localStorage.removeItem('essai-retour'); const e = essais.findLast((x) => x.facon === 'page');
    if (attendu && e && retour.state === attendu) finir(e, retour);
    else { const perdu = { facon: 'page', le: Date.now(), depart: 'inconnu' }; essais.push(perdu); await noter(perdu, `RATÉ, retour arrivé dans ${lieu === 'icône' ? 'l’icône' : 'Safari'}, sans le départ`); }
  }
  return {
    ouvrir: () => { if (IDENTIFIANT) preparer().catch(() => dire('Façon 2 pas prête : programme de Google non chargé.')); },
    points: () => (essais.length ? essais.slice(-6).map((e) => [`Google Drive, ${NOMS[e.facon]}, ${jour(e.le)}, départ : ${e.depart}`, e.suite]) : [['Google Drive', 'pas encore essayé']]),
  };
}
