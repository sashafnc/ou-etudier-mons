export function afficherListe(lieux) {
  const conteneur = document.getElementById("liste-lieux");
  if (!conteneur) return;

  conteneur.innerHTML = "";
  const titre = document.createElement("h2");
  titre.textContent = "Trouve où réviser à Mons";
  const enTete = document.createElement("h3");
  enTete.id = "titre-liste";
  const n = lieux.length;
  enTete.textContent = n === 0
    ? "Aucun lieu ne correspond aux filtres sélectionnés."
    : `${n} ${n === 1 ? "lieu trouvé" : "lieux trouvés"}.`;

  const liste = document.createElement("ul");
  conteneur.append(titre, enTete, liste);

  lieux.forEach(lieu => {
    const item = document.createElement("li");

    const img = document.createElement("img");
    img.src = lieu.photo ? `images/lieux/${lieu.photo}` : "images/default.jpg";
    img.alt = lieu.nom;
    img.loading = "lazy";

    const titre = document.createElement("h3");
    titre.textContent = lieu.nom;

    const subcontainer = document.createElement("div");

    const adresse = document.createElement("p");
    adresse.textContent = lieu.adresse;

    const infos = document.createElement("p");
    const equipements = [];
    if (lieu.calme) equipements.push("Calme");
    if (lieu.prises) equipements.push("Prises");
    if (lieu.wifi) equipements.push("Wi-Fi");
    infos.textContent = `Accès : ${lieu.acces}${equipements.length ? " — " + equipements.join(" · ") : ""}`;

    subcontainer.append(adresse, infos);

    const contenu = document.createElement("div");
    contenu.append(titre, subcontainer);

    item.append(img, contenu);
    liste.appendChild(item);
  });
}