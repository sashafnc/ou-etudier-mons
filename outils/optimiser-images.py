"""Transforme les photos d'origine en images légères pour le site (WebP).

Pour chaque photo, deux fichiers sont créés dans images/lieux/ :
  - nom.webp            vignette carrée 160x160       (liste des lieux)
  - nom-banniere.webp   bannière large, jusqu'à 2400 px (haut de la fiche d'un lieu)

La bannière n'est JAMAIS agrandie : si ta photo d'origine est plus petite que 2400 px,
on garde sa taille réelle (sinon l'image serait floue). Le script affiche la taille obtenue.
Pour une bannière nette, vise des photos d'origine d'au moins 1800 px de large.

Utilisation :
    1. pip install pillow
    2. Mets tes photos (jpg, jpeg, png, webp) dans le dossier  images-originales/
    3. python outils/optimiser-images.py

Le nom de la photo doit correspondre au champ "photo" de data/lieux.json
(bibliotheque-du-parc-umons.jpg -> "photo": "bibliotheque-du-parc-umons.webp").
Les photos d'origine ne sont jamais modifiées ni publiées (.gitignore).
"""
from pathlib import Path

from PIL import Image, ImageOps

VIGNETTE = (160, 160)      # 2 x 76 px affichés : net sur les écrans Retina
BANNIERE_LARGEUR = 2400    # largeur maximale de la bannière
BANNIERE_RATIO = 3 / 8     # hauteur / largeur (2400 x 900)
QUALITE_VIGNETTE = 75
QUALITE_BANNIERE = 85      # plus haut = plus net, mais plus lourd
LARGEUR_CONSEILLEE = 1800  # en dessous, on prévient que la bannière sera moins nette

racine = Path(__file__).resolve().parent.parent
dossier_in = racine / "images-originales"
dossier_out = racine / "images" / "lieux"
dossier_out.mkdir(parents=True, exist_ok=True)

if not dossier_in.exists():
    raise SystemExit(f"Crée d'abord le dossier {dossier_in} et mets-y tes photos.")

fichiers = [f for f in dossier_in.iterdir() if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
if not fichiers:
    raise SystemExit(f"Aucune photo trouvée dans {dossier_in}.")


def taille_banniere(largeur_source, hauteur_source):
    """Plus grande bannière 8:3 possible, sans jamais agrandir la photo."""
    largeur = min(BANNIERE_LARGEUR, largeur_source)
    hauteur = round(largeur * BANNIERE_RATIO)
    if hauteur > hauteur_source:          # photo trop "plate" : on limite par la hauteur
        hauteur = hauteur_source
        largeur = round(hauteur / BANNIERE_RATIO)
    return largeur, hauteur


for fichier in sorted(fichiers):
    with Image.open(fichier) as img:
        img = ImageOps.exif_transpose(img).convert("RGB")  # respecte l'orientation du téléphone
        print(fichier.name, f"(photo d'origine : {img.width} x {img.height})")

        sortie_vignette = dossier_out / (fichier.stem + ".webp")
        ImageOps.fit(img, VIGNETTE, Image.LANCZOS).save(
            sortie_vignette, "WEBP", quality=QUALITE_VIGNETTE, method=6)

        taille = taille_banniere(img.width, img.height)
        sortie_banniere = dossier_out / (fichier.stem + "-banniere.webp")
        ImageOps.fit(img, taille, Image.LANCZOS).save(
            sortie_banniere, "WEBP", quality=QUALITE_BANNIERE, method=6)

    print(f"   vignette : {sortie_vignette.name} ({sortie_vignette.stat().st_size / 1024:.1f} Ko)")
    print(f"   bannière : {sortie_banniere.name} ({taille[0]} x {taille[1]}, {sortie_banniere.stat().st_size / 1024:.1f} Ko)")
    if img.width < LARGEUR_CONSEILLEE:
        print(f"   ! Photo d'origine petite ({img.width} px) : la bannière sera moins nette. "
              f"Cherche une version plus grande (au moins {LARGEUR_CONSEILLEE} px de large).")