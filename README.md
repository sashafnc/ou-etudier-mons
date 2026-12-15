# Où étudier à Mons

Carte des lieux pour étudier à Mons (bibliothèques, cafés, coworkings). Site statique : HTML, CSS, JavaScript et un fichier JSON, sans serveur.

## Tester sur ton ordinateur

Les modules JavaScript et `fetch` ne fonctionnent pas en ouvrant `index.html` directement. Il faut un petit serveur local :

- VS Code : extension **Live Server**, clic droit sur `index.html` puis « Open with Live Server ».
- ou, dans un terminal ouvert dans ce dossier : `python -m http.server 8000`, puis http://localhost:8000

## Structure

| Élément | Rôle |
|---|---|
| `index.html` | page principale (carte, filtres, liste, formulaire de suggestion) |
| `mentions-legales.html`, `vie-privee.html` | pages légales |
| `data/lieux.json` | **les lieux** : c'est le fichier que tu modifies pour ajouter ou corriger un lieu |
| `js/` | `main.js` (formulaire), `map.js` (carte), `filtres.js` (filtres), `lieux.js` (liste) |
| `images/lieux/` | vignettes des lieux (WebP, 160×160) |
| `images/partage.jpg` | image affichée quand le lien est partagé (1200×630) |
| `fonts/`, `vendor/leaflet/` | police Lato et Leaflet, hébergés ici (aucune requête vers Google ni unpkg) |
| `robots.txt`, `sitemap.xml` | consignes pour les moteurs de recherche |
| `outils/optimiser-images.py` | transforme tes photos en vignettes légères |

## Ajouter un lieu reçu par suggestion

1. Cherche le lieu sur OpenStreetMap ou Google Maps, clic droit sur le marqueur pour copier la latitude et la longitude.
2. Vérifie les horaires sur le site officiel du lieu.
3. Ajoute un objet à la fin de `data/lieux.json`, avec un nouvel `id`, en copiant la forme d'un lieu existant (`horaires` : un tableau `["08:00", "17:00"]` par jour, ou `null` si fermé).
4. Renseigne `source` et `verifie_le` (date du jour, format `2026-12-15`).
5. Mets à jour `lastmod` dans `sitemap.xml`.
6. Publie : `git add . && git commit -m "Ajout de ..." && git push`.

## Ajouter ou changer une photo

1. Mets la photo d'origine dans un dossier `images-originales/` (non publié).
2. Installe Pillow une fois : `pip install pillow`.
3. Lance `python outils/optimiser-images.py`.
4. Dans `data/lieux.json`, mets `"photo": "nom-du-fichier.webp"`.

N'utilise que des photos dont tu as les droits (les tiennes, ou sous licence libre avec crédit dans les mentions légales).

## Avant la mise en ligne : valeurs à remplacer

Dans VS Code, **Ctrl+Maj+H** (rechercher et remplacer dans tous les fichiers) :

| Chercher | Remplacer par |
|---|---|
| `VOTRE-SITE.be` | l'adresse réelle du site, sans `https://` ni `/` final |
| `VOTRE_NOM` | ton nom |
| `VOTRE_EMAIL` | ton adresse e-mail de contact |
| `VOTRE_ADRESSE` | ton adresse postale (ou supprime la ligne, voir le guide) |
| `VOTRE_CREDITS_PHOTOS` | les crédits des photos |
| `VOTRE_ID_FORMSPREE` | l'identifiant de ton formulaire Formspree (dans `js/main.js`) |

Ensuite, vérifie qu'il ne reste rien : recherche `VOTRE` dans tout le dossier, il ne doit plus y avoir de résultat.
