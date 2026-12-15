import { creerCarte, ajouterLieux } from './map.js';
import { activerFiltres } from './filtres.js';
import { afficherListe } from './lieux.js';

// URL de ton formulaire Formspree (voir le guide : créer un formulaire sur formspree.io)
const FORMSPREE_URL = 'https://formspree.io/f/VOTRE_ID_FORMSPREE';

const carte = creerCarte();
const marqueurs = L.layerGroup().addTo(carte);

function afficher(liste) {
    marqueurs.clearLayers();
    const avecCoordonnees = liste.filter(item => item.lat != null && item.lng != null);
    ajouterLieux(marqueurs, avecCoordonnees);
    afficherListe(liste);
}

try {
    const reponse = await fetch('data/lieux.json');
    if (!reponse.ok) throw new Error(`Erreur HTTP ${reponse.status}`);
    const lieux = await reponse.json();

    afficher(lieux);
    activerFiltres(lieux, afficher);
} catch (erreur) {
    console.error(erreur);
    document.getElementById('liste-lieux').textContent = "Impossible de charger les lieux.";
}

// ===== Modale « Suggérer un lieu » =====
const btnAjouter = document.querySelector('#btn-ajouter');
const modal = document.querySelector('#modal-ajouter-lieu');
const form = document.querySelector('#form-ajouter-lieu');
const btnFermer = document.querySelector('#btn-fermer-modal');
const btnAnnuler = document.querySelector('#btn-annuler-modal');
const statut = document.querySelector('#form-statut');

function afficherStatut(texte, etat) {
    statut.textContent = texte;
    statut.dataset.etat = etat;
    statut.hidden = false;
}

function cacherStatut() {
    statut.hidden = true;
    statut.textContent = '';
    delete statut.dataset.etat;
}

btnAjouter?.addEventListener('click', () => {
    cacherStatut();
    modal?.showModal();
});

btnFermer?.addEventListener('click', () => modal?.close());
btnAnnuler?.addEventListener('click', () => modal?.close());

// Un clic sur le fond sombre (en dehors du formulaire) ferme la modale
modal?.addEventListener('click', (event) => {
    if (event.target === modal) {
        modal.close();
    }
});

// Envoi de la suggestion : le formulaire part chez Formspree, qui te la transmet par e-mail.
// Rien n'apparaît sur le site : c'est toi qui vérifies puis ajoutes le lieu dans data/lieux.json.
form?.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (FORMSPREE_URL.includes('VOTRE_ID')) {
        console.error("FORMSPREE_URL n'est pas configurée dans js/main.js");
        afficherStatut("Le formulaire n'est pas encore configuré.", 'erreur');
        return;
    }

    const btnEnvoyer = form.querySelector('[type="submit"]');
    btnEnvoyer.disabled = true;
    cacherStatut();

    try {
        const reponse = await fetch(FORMSPREE_URL, {
            method: 'POST',
            body: new FormData(form),
            headers: { Accept: 'application/json' }
        });
        if (!reponse.ok) throw new Error(`Erreur HTTP ${reponse.status}`);

        form.reset();
        afficherStatut('Merci ! Ta suggestion a bien été envoyée.', 'ok');
    } catch (erreur) {
        console.error(erreur);
        afficherStatut("L'envoi a échoué. Réessaie dans un moment.", 'erreur');
    } finally {
        btnEnvoyer.disabled = false;
    }
});
