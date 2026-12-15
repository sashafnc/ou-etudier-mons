import { creerCarte, ajouterLieux } from './map.js';
import { activerFiltres, filtrer } from './filtres.js';
import { afficherListe } from './lieux.js';

const carte = creerCarte();
const marqueurs = L.layerGroup().addTo(carte);

function afficher(liste) {
    marqueurs.clearLayers();
    const avecCoordonnees = liste.filter(item => item.lat != null && item.lng != null);
    ajouterLieux(marqueurs, avecCoordonnees);
    afficherListe(liste);
}

let lieux = [];

try {
    const reponse = await fetch('data/lieux.json');
    if (!reponse.ok) throw new Error(`Erreur HTTP ${reponse.status}`);
    lieux = await reponse.json();

    afficher(lieux);
    activerFiltres(lieux, afficher);
} catch (erreur) {
    console.error(erreur);
    document.getElementById('liste-lieux').textContent = "Impossible de charger les lieux.";
}

// ===== Modale & placement sur la carte =====
const btnAjouter = document.querySelector('#btn-ajouter');
const modal = document.querySelector('#modal-ajouter-lieu');
const form = document.querySelector('#form-ajouter-lieu');
const btnFermer = document.querySelector('#btn-fermer-modal');
const btnAnnuler = document.querySelector('#btn-annuler-modal');
const btnChoisirCarte = document.querySelector('#btn-choisir-carte');
const inputLat = document.querySelector('#input-lat');
const inputLng = document.querySelector('#input-lng');

let modePlacementCarte = false;
let bannierePlacement = null;

function afficherBanniere(texte) {
    cacherBanniere();
    bannierePlacement = document.createElement('div');
    bannierePlacement.className = 'banniere-placement';
    bannierePlacement.textContent = texte;
    document.body.appendChild(bannierePlacement);
}

function cacherBanniere() {
    bannierePlacement?.remove();
    bannierePlacement = null;
}

btnAjouter?.addEventListener('click', () => {
    modal?.showModal();
});

btnFermer?.addEventListener('click', () => {
    modePlacementCarte = false;
    cacherBanniere();
    modal?.close();
});

btnAnnuler?.addEventListener('click', () => {
    modePlacementCarte = false;
    cacherBanniere();
    modal?.close();
});

modal?.addEventListener('click', (event) => {
    if (event.target === modal) {
        modal.close();
    }
});


form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);

    try {
        const reponse = await fetch('https://formspree.io/f/mjyrrajk', {
            method: 'POST',
            body: data,
            headers: { Accept: 'application/json' }
        });
        if (!reponse.ok) throw new Error(`Erreur HTTP ${reponse.status}`);

        form.reset();
        modal?.close();
        alert('Merci ! Ta suggestion a bien été envoyée.');
    } catch (erreur) {
        console.error(erreur);
        alert("L'envoi a échoué, réessaie plus tard.");
    }
});