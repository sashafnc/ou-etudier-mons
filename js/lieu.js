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

function ouiNon(valeur) {
    if (valeur === true) return 'Oui';
    if (valeur === false) return 'Non';
    return 'À vérifier';
}

// Bannière : "nom.webp" -> "nom-banniere.webp" (créée par outils/optimiser-images.py)
function afficherBanniere(lieu) {
    document.querySelector('.banniere')?.remove();
    if (!lieu.photo) return;

    const img = creer('img', undefined, 'banniere');
    img.src = `images/lieux/${lieu.photo.replace(/\.\w+$/, '-banniere.webp')}`;
    img.alt = lieu.nom;
    img.onerror = () => img.remove(); // pas de bannière générée : on n'affiche rien
    fiche.before(img);                // juste sous l'en-tête, avant le contenu
}

// Mini-carte : uniquement ce lieu, centré dessus
function afficherCarte(lieu) {
    if (lieu.lat == null || lieu.lng == null || typeof L === 'undefined') return;

    fiche.append(creer('h2', 'Plan'));
    const conteneur = creer('div');
    conteneur.id = 'mini-carte';
    fiche.append(conteneur); // le conteneur doit être dans la page avant de créer la carte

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

    afficherBanniere(lieu);

    fiche.append(creer('h1', lieu.nom));
    if (TYPES[lieu.type]) fiche.append(creer('p', TYPES[lieu.type], 'maj'));

    if (lieu.horaires) {
        const ouvert = estOuvert(lieu);
        fiche.append(creer('p',
            ouvert ? 'Ouvert actuellement' : 'Fermé actuellement',
            ouvert ? 'badge badge-ouvert' : 'badge badge-ferme'));
    }

    // Informations générales
    const infos = creer('dl', undefined, 'infos');
    const ligne = (titre, valeur) => infos.append(creer('dt', titre), creer('dd', valeur));
    ligne('Adresse', lieu.adresse);
    ligne('Accès', lieu.acces ?? 'À vérifier');
    ligne('Wi-Fi', ouiNon(lieu.wifi));
    ligne('Prises', ouiNon(lieu.prises));
    ligne('Calme', ouiNon(lieu.calme));
    fiche.append(infos);

    afficherCarte(lieu);

    // Horaires
    fiche.append(creer('h2', 'Horaires'));
    if (!lieu.horaires) {
        fiche.append(creer('p', 'Horaires non renseignés pour le moment.'));
    } else {
        const table = creer('table', undefined, 'horaires');
        const aujourdhui = JOURS_JS[new Date().getDay()];
        JOURS.forEach(jour => {
            const plage = lieu.horaires[jour];
            let texte = plage ? `${plage[0]} – ${plage[1]}` : 'Fermé';
            const pause = lieu.pauses?.[jour];
            if (plage && pause) texte += ` (pause ${pause[0]} – ${pause[1]})`;

            const tr = creer('tr', undefined, jour === aujourdhui ? 'aujourdhui' : '');
            tr.append(creer('th', jour.charAt(0).toUpperCase() + jour.slice(1)), creer('td', texte));
            table.append(tr);
        });
        fiche.append(table);
    }

    if (lieu.remarque) fiche.append(creer('p', `Remarque : ${lieu.remarque}`));

    // Origine de l'information
    const origine = creer('p', undefined, 'maj');
    origine.append(lieu.verifie_le
        ? `Informations vérifiées le ${new Date(lieu.verifie_le).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' })}. `
        : 'Informations non vérifiées récemment : consulte le site du lieu avant de te déplacer. ');
    if (lieu.source?.startsWith('http')) {
        origine.append('Source : ', creerLien(lieu.source, new URL(lieu.source).hostname));
    } else if (lieu.source) {
        origine.append(`Source : ${lieu.source}`);
    }
    fiche.append(origine);

    // Boutons
    const actions = creer('p', undefined, 'actions');
    if (lieu.lat != null && lieu.lng != null) {
        actions.append(
            creerLien(`https://www.google.com/maps/dir/?api=1&destination=${lieu.lat},${lieu.lng}`, 'Y aller avec Google Maps'),
            creerLien(`https://maps.apple.com/?daddr=${lieu.lat},${lieu.lng}`, 'Y aller avec Plans')
        );
    }
    const retour = creer('a', '← Retour à la carte');
    retour.href = './';
    actions.append(retour);
    fiche.append(actions);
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