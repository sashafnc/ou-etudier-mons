export function creerCarte() {
  const carte = L.map('carte').setView([50.4565, 3.9530], 15);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(carte);

  return carte;
}

export function ajouterLieux(carte, lieux) {
  lieux.forEach(lieu => {
    L.circleMarker([lieu.lat, lieu.lng], {
        radius: 10,
        color: '#ffffff',
        weight: 3,
        fillColor: '#2779a7',
        fillOpacity: 1
    })
      .addTo(carte)
      .bindPopup(creerPopup(lieu));
  });
}

function creerPopup(lieu) {
  const popup = document.createElement('div');

  const titre = document.createElement('strong');
  titre.textContent = lieu.nom;

  const creerLien = (url, texte) => {
    const lien = document.createElement('a');
    lien.href = url;
    lien.textContent = texte;
    lien.target = '_blank';
    lien.rel = 'noopener';
    return lien;
  };
  const saut = () => document.createElement('br');

  const fiche = document.createElement('a');
  fiche.href = `lieu.html?id=${lieu.id}`;
  fiche.textContent = 'Voir la fiche';

  popup.append(
    titre, saut(),
    lieu.adresse, saut(),
    fiche, saut(),
    creerLien(`https://maps.apple.com/?daddr=${lieu.lat},${lieu.lng}`, 'Y aller avec Plans'), saut(),
    creerLien(`https://www.google.com/maps/dir/?api=1&destination=${lieu.lat},${lieu.lng}`, 'Y aller avec Google Maps')
  );
  return popup;
}