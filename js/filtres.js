const actifs = new Set();

export function filtrer(lieux) {
    return lieux.filter(lieu =>
        [...actifs].every(f => f === 'ouvert' ? estOuvert(lieu) : lieu[f])
    );
}

export function activerFiltres(lieux, afficher) {
    document.querySelectorAll('#filtres button').forEach(bouton => {
        bouton.addEventListener('click', () => {
            const filtre = bouton.dataset.filtre;
            if (actifs.has(filtre)) {
                actifs.delete(filtre);
                bouton.setAttribute('aria-pressed', false);
            } else {
                actifs.add(filtre);
                bouton.setAttribute('aria-pressed', true);
            }
            afficher(filtrer(lieux));
        });
    });
}

export function estOuvert(lieu) {
    const jours = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
    const maintenant = new Date();
    const jourActuel = jours[maintenant.getDay()];

    const plage = lieu.horaires[jourActuel];
    if (!plage) {
        return false;
    }

    const [debut, fin] = plage;
    const [hDebut, mDebut] = debut.split(":").map(Number);
    const [hFin, mFin] = fin.split(":").map(Number);

    const minutesActuelles = maintenant.getHours() * 60 + maintenant.getMinutes();
    const minutesDebut = hDebut * 60 + mDebut;
    const minutesFin = hFin * 60 + mFin;

    return minutesActuelles >= minutesDebut && minutesActuelles < minutesFin;
}