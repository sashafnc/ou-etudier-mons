import { estOuvert } from './filtres.js';

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const JOURS_JS = ['dimanche', ...JOURS.slice(0, 6)]; // getDay() : 0 = dimanche

const TYPES = {
    'bibliotheque': 'Bibliothèque',
    'cafe': 'Café',
    'cafe-librairie': 'Café-librairie',
    'cafe-coworking': 'Café-coworking',
    'coworking': 'Coworking'
};

const fiche = document.getElementById('fiche');

// Petit outil : crée un élément avec du texte (textContent = pas de risque d'injection HTML)
function creer(balise, texte, classe) {
    const e = document.createElement(balise);
    if (texte !== undefined) e.textContent = texte;
    if (classe) e.className = classe;
    return e;
}

function creerLien(url, texte) {
    const a = creer('a', texte);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
}

// Icône « navigation » (SVG fixe, sans donnée venant de l'extérieur)
const ICONE_ITINERAIRE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-8-8 18-2-8-8-2z"/></svg>';

function creerBouton(url, texte, classe) {
    const bouton = creerLien(url, texte);
    bouton.className = `btn-itineraire ${classe}`;
    bouton.insertAdjacentHTML('afterbegin', ICONE_ITINERAIRE);
    return bouton;
}

// ===== En-tête : photo (ou fond décoratif) + type + nom + statut =====
// Photo : "nom.webp" -> "nom-banniere.webp" (créée par outils/optimiser-images.py)
function creerHero(lieu) {
    document.querySelector('.hero')?.remove();

    const hero = creer('div', undefined, 'hero');

    if (lieu.photo) {
        hero.classList.add('hero-photo');
        const img = creer('img', undefined, 'hero-img');
        img.src = `images/lieux/${lieu.photo.replace(/\.\w+$/, '-banniere.webp')}`;
        img.alt = `Photo de ${lieu.nom}`;
        img.onerror = () => {            // pas de bannière générée : retour au fond décoratif
            img.remove();
            hero.classList.remove('hero-photo');
        };
        hero.append(img);
    }

    const contenu = creer('div', undefined, 'hero-contenu');
    if (TYPES[lieu.type]) contenu.append(creer('p', TYPES[lieu.type], 'hero-type'));
    contenu.append(creer('h1', lieu.nom));

    if (lieu.horaires) {
        const ouvert = estOuvert(lieu);
        contenu.append(creer('p',
            ouvert ? 'Ouvert actuellement' : 'Fermé actuellement',
            ouvert ? 'badge badge-ouvert' : 'badge badge-ferme'));
    }

    hero.append(contenu);
    fiche.before(hero); // juste sous l'en-tête du site
}

// ===== Pastille d'équipement : oui / non / à vérifier =====
function creerEquipement(nom, valeur) {
    const etat = valeur === true ? 'oui' : valeur === false ? 'non' : 'inconnu';
    const symbole = { oui: '✓', non: '✕', inconnu: '?' }[etat];
    const texte = { oui: 'oui', non: 'non', inconnu: 'à vérifier' }[etat];

    const li = creer('li', undefined, `equip equip-${etat}`);
    li.append(creer('span', symbole, 'equip-icone'), nom, creer('span', ` : ${texte}`, 'sr-only'));
    return li;
}

// ===== Carte « En bref » =====
function creerCarteInfos(lieu) {
    const carte = creer('section', undefined, 'carte-info');
    carte.append(creer('h2', 'En bref'));

    const equipements = creer('ul', undefined, 'equipements');
    equipements.append(
        creerEquipement('Wi-Fi', lieu.wifi),
        creerEquipement('Prises', lieu.prises),
        creerEquipement('Calme', lieu.calme)
    );
    if (lieu.umons === true) equipements.append(creerEquipement('UMONS', true));
    carte.append(equipements);

    const infos = creer('dl', undefined, 'infos');
    const ligne = (titre, valeur) => infos.append(creer('dt', titre), creer('dd', valeur));
    ligne('Adresse', lieu.adresse);
    ligne('Accès', lieu.acces ?? 'À vérifier');
    carte.append(infos);

    if (lieu.remarque) carte.append(creer('p', lieu.remarque, 'remarque'));
    return carte;
}

// ===== Carte « Horaires » =====
function creerCarteHoraires(lieu) {
    const carte = creer('section', undefined, 'carte-info');
    carte.append(creer('h2', 'Horaires'));

    if (!lieu.horaires) {
        carte.append(creer('p', 'Horaires non renseignés pour le moment.', 'vide'));
        return carte;
    }

    const table = creer('table', undefined, 'horaires');
    const aujourdhui = JOURS_JS[new Date().getDay()];

    JOURS.forEach(jour => {
        const plage = lieu.horaires[jour];
        let texte = plage ? `${plage[0]} – ${plage[1]}` : 'Fermé';
        const pause = lieu.pauses?.[jour];
        if (plage && pause) texte += ` (pause ${pause[0]} – ${pause[1]})`;

        const tr = creer('tr', undefined, jour === aujourdhui ? 'aujourdhui' : '');
        const th = creer('th', jour.charAt(0).toUpperCase() + jour.slice(1));
        if (jour === aujourdhui) th.append(creer('span', "aujourd'hui", 'tag-jour'));
        tr.append(th, creer('td', texte, plage ? '' : 'ferme'));
        table.append(tr);
    });

    carte.append(table);
    return carte;
}

// ===== Carte « Plan » : mini-carte + boutons d'itinéraire =====
function creerCartePlan(lieu) {
    const carte = creer('section', undefined, 'carte-info');
    carte.append(creer('h2', 'Plan'));

    const conteneur = creer('div');
    conteneur.id = 'mini-carte';
    carte.append(conteneur);

    const actions = creer('div', undefined, 'actions');
    actions.append(
        creerBouton(`https://www.google.com/maps/dir/?api=1&destination=${lieu.lat},${lieu.lng}`, 'Google Maps', 'btn-it-principal'),
        creerBouton(`https://maps.apple.com/?daddr=${lieu.lat},${lieu.lng}`, 'Plans', 'btn-it-secondaire')
    );
    carte.append(actions);
    return carte;
}

// À appeler quand #mini-carte est déjà dans la page : carte centrée sur ce seul lieu
function initialiserMiniCarte(lieu) {
    const conteneur = document.getElementById('mini-carte');
    if (!conteneur || typeof L === 'undefined') return;

    const carte = L.map(conteneur, { scrollWheelZoom: false }).setView([lieu.lat, lieu.lng], 17);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(carte);

    L.circleMarker([lieu.lat, lieu.lng], {
        radius: 10,
        color: '#ffffff',
        weight: 3,
        fillColor: '#2779a7',
        fillOpacity: 1
    }).addTo(carte);
}

function afficherFiche(lieu) {
    document.title = `${lieu.nom} | Où étudier à Mons`;
    fiche.replaceChildren();

    creerHero(lieu);

    const aCoordonnees = lieu.lat != null && lieu.lng != null;
    fiche.classList.toggle('fiche-seule', !aCoordonnees);

    // Colonne de gauche : infos + horaires
    const gauche = creer('div', undefined, 'fiche-col');
    gauche.append(creerCarteInfos(lieu), creerCarteHoraires(lieu));
    fiche.append(gauche);

    // Colonne de droite : plan (seulement si on connaît la position)
    if (aCoordonnees) {
        const droite = creer('div', undefined, 'fiche-col');
        droite.append(creerCartePlan(lieu));
        fiche.append(droite);
    }

    // Pied : origine de l'information + retour
    const pied = creer('div', undefined, 'fiche-pied');
    const origine = creer('p');
    origine.append(lieu.verifie_le
        ? `Informations vérifiées le ${new Date(lieu.verifie_le).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' })}. `
        : 'Informations non vérifiées récemment : consulte le site du lieu avant de te déplacer. ');
    if (lieu.source?.startsWith('http')) {
        origine.append('Source : ', creerLien(lieu.source, new URL(lieu.source).hostname));
    } else if (lieu.source) {
        origine.append(`Source : ${lieu.source}`);
    }
    const retour = creer('a', 'Retour à la carte', 'lien-retour');
    retour.href = './';
    pied.append(origine, retour);
    fiche.append(pied);

    if (aCoordonnees) initialiserMiniCarte(lieu);
}

// ===== Chargement =====
const id = Number(new URLSearchParams(location.search).get('id'));

try {
    const reponse = await fetch('data/lieux.json');
    if (!reponse.ok) throw new Error(`Erreur HTTP ${reponse.status}`);
    const lieux = await reponse.json();

    const lieu = lieux.find(l => l.id === id);
    if (lieu) {
        afficherFiche(lieu);
    } else {
        fiche.textContent = 'Lieu introuvable.';
    }
} catch (erreur) {
    console.error(erreur);
    fiche.textContent = 'Impossible de charger la fiche.';
}