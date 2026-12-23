import { urlFicheLieu } from './slug.js';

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
      .bindPopup(creerPopup(lieu), { minWidth: 220, maxWidth: 260 });
  });
}

function creerElement(balise, texte, classe) {
  const e = document.createElement(balise);
  if (texte !== undefined) e.textContent = texte;
  if (classe) e.className = classe;
  return e;
}

function creerLien(url, texte, classe, nouvelOnglet = true) {
  const lien = creerElement('a', texte, classe);
  lien.href = url;
  if (nouvelOnglet) {
    lien.target = '_blank';
    lien.rel = 'noopener';
  }
  return lien;
}

function creerPopup(lieu) {
  const popup = creerElement('div', undefined, 'popup-lieu');

  const itineraires = creerElement('div', undefined, 'popup-itineraires');
  itineraires.append(
    creerLien(`https://www.google.com/maps/dir/?api=1&destination=${lieu.lat},${lieu.lng}`, 'Google Maps', 'popup-btn popup-btn-secondaire'),
    creerLien(`https://maps.apple.com/?daddr=${lieu.lat},${lieu.lng}`, 'Plans', 'popup-btn popup-btn-secondaire')
  );

  popup.append(
    creerElement('strong', lieu.nom, 'popup-titre'),
    creerElement('span', lieu.adresse, 'popup-adresse'),
    creerLien(urlFicheLieu(lieu), 'Voir la fiche', 'popup-btn popup-btn-principal', false),
    itineraires
  );
  return popup;
}