const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export function activerFiltres(lieux, afficher) {
    const actifs = new Set();
    const boutons = document.querySelectorAll('#filtres button');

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

            const resultat = lieux.filter(lieu => {
                return [...actifs].every(f => {
                    if(f === 'ouvert') {
                        return estOuvert(lieu);
                    }
                    return lieu[f];
                });
            });

            afficher(resultat);
        })
    })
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
