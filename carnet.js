
/* Sur deux rangées, seule la navigation reste épinglée. */
{
  const entete = document.querySelector("header");
  const menu = entete.querySelector("nav");
  function ajusterMenu() {
    const debut = menu.offsetTop;
    const marque = entete.querySelector(".marque");
    const secondeRangee = debut >= marque.offsetTop + marque.offsetHeight;
    const retrait = secondeRangee ? Math.max(0, debut - 6) : 0;
    entete.style.setProperty("--haut-menu", -retrait + "px");
    document.documentElement.style.setProperty("--hauteur-menu", (entete.offsetHeight - retrait) + "px");
  }
  ajusterMenu();
  if ("ResizeObserver" in window) {
    const tailleMenu = new ResizeObserver(ajusterMenu);
    tailleMenu.observe(entete);
    tailleMenu.observe(menu);
  } else {
    window.addEventListener("resize", ajusterMenu);
  }
}

/* NAVIGATION ENTRE LES PAGES */
const pages = Array.from(document.querySelectorAll(".page"));
const liensMenu = document.querySelectorAll("nav a");
const projets = ["tdb", "rafale", "personnels", "arduino"];

function afficherPage() {
  const [destination, competence] = window.location.hash.slice(1).split("/");
  const active = pages.find(page => page.id === destination) || pages[0];

  for (const page of pages) {
    page.hidden = page !== active;
  }

  const rubrique = projets.includes(active.id) ? "projets" : active.id;

  for (const lien of liensMenu) {
    if (lien.hash === "#" + rubrique) {
      lien.setAttribute("aria-current", "page");
    } else {
      lien.removeAttribute("aria-current");
    }
  }

  document.title = active.querySelector("h1").innerText
    .replace(/\s+/g, " ") + " | BUT GEII";

  const volets = [...active.querySelectorAll('[data-volet]')];
  if (volets.length) {
    const courant = volets.find(v => v.dataset.volet === competence) || volets[0];
    for (const volet of volets) volet.hidden = volet !== courant;
    for (const lien of active.querySelectorAll('.choix-etude a')) {
      if (lien.hash === '#' + active.id + '/' + courant.dataset.volet) {
        lien.setAttribute('aria-current', 'location');
      } else lien.removeAttribute('aria-current');
    }
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", afficherPage);
afficherPage();
const theme = document.querySelector('#theme');
function changeTheme(sombre) {
  document.documentElement.classList.toggle('sombre', sombre);
  theme.setAttribute('aria-pressed', String(sombre));
  theme.title = sombre ? 'Revenir au mode clair' : 'Mode sombre';
}
changeTheme(localStorage.getItem('theme') === 'sombre');
theme.onclick = () => {
  const sombre = !document.documentElement.classList.contains('sombre');
  changeTheme(sombre);
  localStorage.setItem('theme', sombre ? 'sombre' : 'clair');
};

const amplitude = document.querySelector('#amp');
const frequence = document.querySelector('#freq');
const lecture = document.querySelector('#lecture');
const ondes = document.querySelector('#ondes');
const courbes = Array.from({length: 38}, () => {
  const ligne = document.createElementNS(ondes.namespaceURI, 'polyline');
  ondes.append(ligne);
  return ligne;
});
const echantillons = Array.from({length:179}, (_, i) => {
  const x = 32 + i * 3;
  return {x, enveloppe: 72 * Math.exp(-(((x - 300) / 160) ** 2))};
});
let phase = 0;
let image = null;
let enPause = false;
const accueil = document.querySelector('#accueil');
let precedent;
function tracer() {
  const a = amplitude.valueAsNumber;
  const f = frequence.valueAsNumber;
  courbes.forEach((courbe, ligne) => {
    const points = echantillons.map(({x, enveloppe}) => {
      const y = 96 + ligne * 4.1 + a * enveloppe * Math.sin(x * f / 59 + ligne / 12 - phase);
      return x + ',' + y.toFixed(2);
    });
    courbe.setAttribute('points', points.join(' '));
  });
}
function regler() {
  for (const commande of [amplitude, frequence]) {
    const valeur = commande.valueAsNumber.toFixed(2).replace('.', ',') + ' ×';
    commande.labels[0].querySelector('span').textContent = valeur;
    commande.setAttribute('aria-valuetext', valeur);
  }
  tracer();
}
function animer(temps) {
  if (temps - precedent >= 32) {
    phase += Math.min(temps - precedent, 100) * 0.0016;
    precedent = temps;
    tracer();
  }
  image = requestAnimationFrame(animer);
}
function synchroniserOndes() {
  const actif = !enPause && !accueil.hidden && !document.hidden;
  if (image !== null) cancelAnimationFrame(image);
  image = null;
  if (actif) {
    precedent = performance.now();
    image = requestAnimationFrame(animer);
  }
  lecture.title = actif ? 'Mettre en pause' : 'Animer les ondes';
  lecture.setAttribute('aria-label', lecture.title);
  lecture.querySelector('path').setAttribute('d', actif ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M5 3L17 10 5 17Z');
}
lecture.onclick = () => {
  enPause = !enPause;
  synchroniserOndes();
};
amplitude.oninput = frequence.oninput = regler;
document.querySelector('#reset').onclick = () => {
  phase = 0;
  amplitude.value = frequence.value = 1;
  regler();
};
window.addEventListener('hashchange', () => {
  if (!accueil.hidden) enPause = false;
  synchroniserOndes();
});
document.addEventListener('visibilitychange', synchroniserOndes);
regler();
synchroniserOndes();

const temperature = document.querySelector('#temperature');
const voyants = document.querySelectorAll('.voyants i');
function simuler() {
  const t = temperature.valueAsNumber;
  const tension = Math.round(t * 10);
  const etat = tension < 360 ? 0 : tension > 390 ? 2 : 1;
  const valeur = t.toFixed(1).replace('.', ',') + ' °C';
  document.querySelector('#degres').value = valeur;
  temperature.setAttribute('aria-valuetext', valeur);
  voyants.forEach((v, i) => v.classList.toggle('actif', i === etat));
  document.querySelector('#decision').value = ['Froid · LED bleue','Tiède · LED verte','Chaud · LED rouge'][etat];
  const zone = ['sous le seuil de 360 mV','dans la plage de 360 à 390 mV','au-dessus du seuil de 390 mV'][etat];
  document.querySelector('#comparaison').textContent = 'Le LM35DZ délivre ' + tension + ' mV, ' + zone + '.';
}
temperature.oninput = simuler;
document.querySelectorAll('#exemples button').forEach(bouton => {
  bouton.onclick = () => {
    temperature.value = parseInt(bouton.textContent, 10);
    simuler();
  };
});
simuler();

/* SAÉ SLR — chronogramme du NE555, durées en millisecondes */
{
  const page = document.querySelector('#rafale');
  const curseur = page.querySelector('#instant');
  const lire = page.querySelector('#lire-feu');
  const cible = page.querySelector('#cible');
  const calcul = page.querySelector('#calcul');
  const indication = page.querySelector('#mode-slr');
  const feux = ['rouge', 'jaune', 'verte'].map(couleur => ({
    couleur,
    voyant: page.querySelector('#feu-' + couleur),
    commande: page.querySelector('#mode-' + couleur),
    normal: couleur === 'jaune' ? 'flash' : 'fixe'
  }));
  const etat = page.querySelector('#etat-feu');
  const r1 = 22000, r2 = 1500, c1 = 100e-6;
  let duree, periode, animation = null, origine;

  let dernierEclair = null;
  let clignotants = [];

  function afficherInstant(t) {
    const ms = Math.floor(t);
    const eclair = ms < duree;
    curseur.value = ms;
    if (eclair !== dernierEclair) {
      for (const {voyant, commande} of feux) {
        const mode = commande.value;
        const allume = mode === 'fixe' || (mode === 'flash' && eclair);
        voyant.classList.toggle('eteint', !allume);
        commande.parentElement.classList.toggle('eteint', !allume);
      }
      dernierEclair = eclair;
    }
    const phase = clignotants.length ? (eclair ? 'Éclair' : 'Repos') : 'Aucun clignotement';
    etat.textContent = clignotants.length ? ms + ' ms · ' + phase : phase;
    curseur.setAttribute('aria-valuetext', ms + ' ms · ' + phase);
  }

  function arreter() {
    cancelAnimationFrame(animation);
    animation = null;
    lire.textContent = 'Animer';
  }

  function avancer(temps) {
    afficherInstant(Math.max(0, temps - origine) % periode);
    animation = requestAnimationFrame(avancer);
  }

  function demarrer() {
    if (animation !== null || !clignotants.length) return;
    origine = performance.now() - curseur.valueAsNumber;
    lire.textContent = 'Pause';
    animation = requestAnimationFrame(avancer);
  }

  function reglerFeux() {
    dernierEclair = null;
    clignotants = feux.filter(feu => feu.commande.value === 'flash');
    const standard = feux.every(feu => feu.commande.value === feu.normal);
    const noms = clignotants.map(feu => feu.couleur);
    const liste = new Intl.ListFormat('fr').format(noms);
    const texte = noms.length > 1 ? 'Les LED ' + liste + ' clignotent ensemble.'
      : noms.length ? 'La LED ' + liste + ' clignote.' : 'Aucune LED ne clignote.';
    indication.textContent = standard ? 'Sur la maquette, seule la LED jaune clignote.'
      : 'Test libre · ' + texte;
    const couleur = noms.length === 1 ? clignotants[0].voyant.style.getPropertyValue('--couleur') : '#9a88db';
    page.querySelector('#plage-flash').setAttribute('fill', couleur);
    lire.disabled = !noms.length;
    if (lire.disabled) arreter();
    afficherInstant(curseur.valueAsNumber);
  }

  function modeSLR(theorique) {
    const relancer = animation !== null;
    arreter();
    cible.setAttribute('aria-pressed', String(!theorique));
    calcul.setAttribute('aria-pressed', String(theorique));
    periode = theorique ? Math.round(1000 * .693 * (r1 + 2 * r2) * c1) : 1900;
    duree = theorique ? Math.round(1000 * .693 * r2 * c1) : 100;
    curseur.max = periode - 1;
    const fin = (periode / 1000).toFixed(2).replace('.', ',') + ' s';
    page.querySelector('#periode').textContent = fin;
    page.querySelector('#fin-cycle').textContent = fin;
    page.querySelector('#flash').textContent = duree + ' ms';
    const x = 500 * duree / periode;
    page.querySelector('#plage-flash').setAttribute('width', x);
    page.querySelector('#signal-slr').setAttribute('d', 'M0 50H' + x + 'V10H500');
    curseur.value = 0;
    reglerFeux();
    if (relancer) demarrer();
  }

  for (const {commande, voyant} of feux) {
    commande.onchange = () => {
      reglerFeux();
      if (commande.value === 'flash') {
        arreter();
        afficherInstant(0);
        demarrer();
      }
    };
    voyant.onclick = () => {
      commande.selectedIndex = (commande.selectedIndex + 1) % commande.options.length;
      commande.onchange();
    };
  }
  page.querySelector('#reset-slr').onclick = () => {
    arreter();
    for (const feu of feux) feu.commande.value = feu.normal;
    modeSLR(false);
  };
  cible.onclick = () => modeSLR(false);
  calcul.onclick = () => modeSLR(true);
  curseur.onpointerdown = arreter;
  curseur.oninput = () => {
    arreter();
    afficherInstant(curseur.valueAsNumber);
  };
  lire.onclick = () => {
    if (animation !== null) return arreter();
    demarrer();
  };
  window.addEventListener('hashchange', () => { if (page.hidden) arreter(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) arreter(); });
  modeSLR(false);
}

/* Laboratoire — simulations autonomes, indépendantes des fiches de projet */
{
  const parId = id => document.getElementById(id);
  const affiche = (id, texte) => { parId(id).textContent = texte; };
  const decimal = (n, dec = 1) => n.toFixed(dec).replace('.', ',');
  const ohms = r => r >= 1000 ? decimal(r / 1000, r % 100 ? 2 : 1) + ' kΩ' : r + ' Ω';
  function lire(id, format = ohms) {
    const valeur = parId(id).valueAsNumber;
    const texte = format(valeur);
    affiche(id + '-val', texte);
    parId(id).setAttribute('aria-valuetext', texte);
    return valeur;
  }
  function pont() {
    const h = lire('rhaut'), m = lire('rmilieu'), b = lire('rbas');
    const t = lire('eau', n => decimal(n) + ' °C');
    const total = h + m + b;
    const bas = 5000 * b / total;
    const haut = 5000 * (b + m) / total;
    const signal = Math.round(t * 10);
    for (const id of ['rhaut','rmilieu','rbas']) {
      affiche(id + '-svg', parId(id + '-val').textContent);
    }
    affiche('bas-mv', decimal(bas) + ' mV');
    affiche('haut-mv', decimal(haut) + ' mV');
    const etat = signal < bas ? 0 : signal > haut ? 2 : 1;
    parId('led-labo').style.background = ['#286ed4','#198552','#c83d28'][etat];
    affiche('etat-labo', signal + ' mV · Voyant ' + ['bleu','vert','rouge'][etat]);
    affiche('zone-labo', 'Plage verte de ' + decimal(bas/10,2) + ' à ' + decimal(haut/10,2) + ' °C');
    affiche('calcul-pont', 'Résistance totale = ' + ohms(total) + ' · Courant = ' + decimal(5000000 / total,2) + ' µA.');
  }
  function rafale() {
    const r1 = lire('ra'), r2 = lire('rb'), c = lire('cond', n => n + ' µF') / 1e6;
    const duree = .693 * r2 * c, periode = .693 * (r1 + 2 * r2) * c;
    let signal = 'M25 35', plages = '';
    for (let t = 0; t < 4; t += periode) {
      const debut = 25 + t * 100;
      const fin = Math.min(425, debut + duree * 100);
      signal += 'H' + debut + 'V155H' + fin + (fin < 425 ? 'V35' : '');
      plages += 'M' + debut + ' 35V155H' + fin + 'V35Z';
    }
    parId('trace-labo').setAttribute('d', signal + 'H425');
    parId('flashs-labo').setAttribute('d', plages);
    affiche('temps-labo', 'Éclair de ' + decimal(duree * 1000,1) + ' ms · Période de ' + decimal(periode,3) + ' s');
    const etat = [];
    if (duree < .08 || duree > .12) etat.push(duree < .08 ? 'Éclair trop court' : 'Éclair trop long');
    if (periode < 1.52 || periode > 2.28) etat.push(periode < 1.52 ? 'Période trop courte' : 'Période trop longue');
    affiche('bilan-labo', etat.join(' · ') || 'Les deux durées sont dans la tolérance de 20 %.');
  }
  for (const [nom, calcul] of Object.entries({pont, rafale})) {
    const reglages = document.querySelectorAll('#laboratoire [data-volet="' + nom + '"] input');
    reglages.forEach(champ => champ.addEventListener('input', calcul));
    parId('origine-' + nom).onclick = () => {
      reglages.forEach(champ => { champ.value = champ.defaultValue; });
      calcul();
    };
    calcul();
  }
}
