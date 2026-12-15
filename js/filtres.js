const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

// "Café de l'Été" -> "cafe de l'ete" : recherche insensible à la casse et aux accents
function normaliser(texte) {
    return String(texte ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

// Tous les mots tapés doivent se retrouver dans le nom, l'adresse ou le quartier
function correspondRecherche(lieu, requete) {
    if (!requete) return true;
    const texte = normaliser(`${lieu.nom} ${lieu.adresse} ${lieu.quartier ?? ""}`);
    return requete.split(/\s+/).every(mot => texte.includes(mot));
}

export function activerFiltres(lieux, afficher) {
    const actifs = new Set();
    const boutons = document.querySelectorAll('#filtres button');
    const champ = document.getElementById('searchLieu');
    let requete = "";

    // Applique ensemble les filtres (boutons) et la recherche (texte)
    function appliquer() {
        const resultat = lieux.filter(lieu => {
            if (!correspondRecherche(lieu, requete)) return false;
            return [...actifs].every(f => {
                if (f === 'ouvert') {
                    return estOuvert(lieu);
                }
                return lieu[f];
            });
        });

        afficher(resultat);
    }

    boutons.forEach(bouton => {
        bouton.addEventListener('click', () => {
            const filtre = bouton.dataset.filtre;

            if(actifs.has(filtre)) {
                actifs.delete(filtre);
                bouton.setAttribute("aria-pressed", false);
            } else {
                actifs.add(filtre);
                bouton.setAttribute("aria-pressed", true);
            }

            appliquer();
        })
    })

    champ?.addEventListener('input', () => {
        requete = normaliser(champ.value);
        appliquer();
    });

    // Les navigateurs peuvent conserver le texte après un rechargement
    if (champ?.value) {
        requete = normaliser(champ.value);
        appliquer();
    }
}

// "08:30" -> 510 (minutes depuis minuit)
function enMinutes(heure) {
    const [h, m] = heure.split(":").map(Number);
    return h * 60 + m;
}

export function estOuvert(lieu) {
    const maintenant = new Date();
    const jourActuel = JOURS[maintenant.getDay()];

    // "?." : certains lieux n'ont pas (encore) d'horaires (horaires: null)
    const plage = lieu.horaires?.[jourActuel];
    if (!plage) {
        return false;
    }

    const minutesActuelles = maintenant.getHours() * 60 + maintenant.getMinutes();
    const [debut, fin] = plage;

    if (minutesActuelles < enMinutes(debut) || minutesActuelles >= enMinutes(fin)) {
        return false;
    }

    // Pause de midi éventuelle (champ "pauses" de lieux.json)
    const pause = lieu.pauses?.[jourActuel];
    if (pause && minutesActuelles >= enMinutes(pause[0]) && minutesActuelles < enMinutes(pause[1])) {
        return false;
    }

    return true;
}