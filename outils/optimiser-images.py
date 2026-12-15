"""Transforme les photos d'origine en vignettes légères (carrées, 160x160, WebP).

Utilisation :
    1. pip install pillow
    2. Mets tes photos (jpg, jpeg, png) dans le dossier  images-originales/
    3. python outils/optimiser-images.py
    4. Les vignettes arrivent dans  images/lieux/  avec l'extension .webp

Le nom de chaque fichier doit correspondre au champ "photo" de data/lieux.json
(sans l'extension : bibliotheque-du-parc-umons.jpg -> bibliotheque-du-parc-umons.webp).
"""
from pathlib import Path

from PIL import Image, ImageOps

TAILLE = 160      # 2 x 76 px affichés : net sur les écrans Retina
QUALITE = 75      # 70-80 : bon compromis poids / netteté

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
        img = ImageOps.exif_transpose(img)                      # respecte l'orientation du téléphone
        img = ImageOps.fit(img.convert("RGB"), (TAILLE, TAILLE))  # recadre au centre en carré
        sortie = dossier_out / (fichier.stem + ".webp")
        img.save(sortie, "WEBP", quality=QUALITE, method=6)
    print(f"{fichier.name:60} -> {sortie.name} ({sortie.stat().st_size / 1024:.1f} Ko)")
