"""Transforme les photos d'origine en images légères pour le site (WebP).

Pour chaque photo, deux fichiers sont créés dans images/lieux/ :
  - nom.webp            vignette carrée 160x160   (liste des lieux)
  - nom-banniere.webp   bannière large 1200x450   (haut de la fiche d'un lieu)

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

VIGNETTE = (160, 160)   # 2 x 76 px affichés : net sur les écrans Retina
BANNIERE = (1200, 450)  # large, pour la fiche d'un lieu
QUALITE_VIGNETTE = 75
QUALITE_BANNIERE = 78

racine = Path(__file__).resolve().parent.parent
dossier_in = racine / "images-originales"
dossier_out = racine / "images" / "lieux"
dossier_out.mkdir(parents=True, exist_ok=True)

if not dossier_in.exists():
    raise SystemExit(f"Crée d'abord le dossier {dossier_in} et mets-y tes photos.")

fichiers = [f for f in dossier_in.iterdir() if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
if not fichiers:
    raise SystemExit(f"Aucune photo trouvée dans {dossier_in}.")

for fichier in sorted(fichiers):
    with Image.open(fichier) as img:
        img = ImageOps.exif_transpose(img).convert("RGB")  # respecte l'orientation du téléphone

        if img.width < BANNIERE[0]:
            print(f"  Attention : {fichier.name} fait {img.width} px de large, la bannière sera un peu floue.")

        sortie_vignette = dossier_out / (fichier.stem + ".webp")
        ImageOps.fit(img, VIGNETTE).save(sortie_vignette, "WEBP", quality=QUALITE_VIGNETTE, method=6)

        sortie_banniere = dossier_out / (fichier.stem + "-banniere.webp")
        ImageOps.fit(img, BANNIERE).save(sortie_banniere, "WEBP", quality=QUALITE_BANNIERE, method=6)

    print(f"{fichier.name}")
    print(f"   vignette : {sortie_vignette.name} ({sortie_vignette.stat().st_size / 1024:.1f} Ko)")
    print(f"   bannière : {sortie_banniere.name} ({sortie_banniere.stat().st_size / 1024:.1f} Ko)")