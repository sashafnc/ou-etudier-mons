export function creerCarte() {
  const carte = L.map('carte').setView([50.4565, 3.9530], 15);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(carte);

  ajouterLocalisationUtilisateur(carte);

  return carte;
}

export function ajouterLocalisationUtilisateur(carte) {
  let marqueurPosition = null;
  let cerclePrecision = null;

  carte.on('locationfound', (e) => {
    const { latlng, accuracy } = e;

    if (marqueurPosition) {
      marqueurPosition.setLatLng(latlng);
    } else {
      marqueurPosition = L.circleMarker(latlng, {
        radius: 9,
        color: '#ffffff',
        weight: 3,
        fillColor: '#e63946',
        fillOpacity: 1
      })
        .addTo(carte)
        .bindPopup('Vous êtes ici');
    }

    if (cerclePrecision) {
      cerclePrecision.setLatLng(latlng).setRadius(accuracy);
    } else {
      cerclePrecision = L.circle(latlng, {
        radius: accuracy,
        color: '#e63946',
        weight: 1,
        fillColor: '#e63946',
        fillOpacity: 0.12
      }).addTo(carte);
    }

    carte.setView(latlng, 15);
  });

  carte.on('locationerror', (err) => {
    console.warn('Géolocalisation indisponible ou refusée :', err.message);
  });

  carte.locate({
    setView: false, // Géré manuellement dans locationfound pour garder le zoom à 15
    enableHighAccuracy: true,
    watch: false // Passe à true si tu veux suivre le déplacement en temps réel
  });
}