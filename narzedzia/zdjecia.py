"""
Przygotowuje zdjęcia do internetu. Uruchamiany automatycznie przy każdym
wdrożeniu (Dockerfile) – nie trzeba go odpalać ręcznie.

Z każdego zdjęcia photos/NAZWA.jpg powstają lżejsze wersje w formacie WebP:
  photos/spod/NAZWA.webp    –  320 px, mocniej skompresowane (zdjęcia pod okładką – prawie ich nie widać)
  photos/mini/NAZWA.webp    –  400 px  (okładki stosów na zwykłych ekranach)
  photos/male/NAZWA.webp    –  560 px  (stosy na ekranach Retina, podgląd w galerii)
  photos/srednie/NAZWA.webp – 1280 px  (galeria na zwykłych ekranach)
  photos/duze/NAZWA.webp    – 2000 px  (galeria na dużych ekranach i Retinie)
"""
from pathlib import Path

from PIL import Image, ImageOps

ZDJECIA = Path(__file__).resolve().parent.parent / "photos"
WERSJE = {"spod": (320, 45), "mini": (400, 65), "male": (560, 68), "srednie": (1280, 80), "duze": (2000, 82)}

for folder in WERSJE:
    (ZDJECIA / folder).mkdir(exist_ok=True)

for plik in sorted(ZDJECIA.glob("*.jpg")):
    with Image.open(plik) as oryginal:
        obraz = ImageOps.exif_transpose(oryginal).convert("RGB")
    for folder, (bok, jakosc) in WERSJE.items():
        kopia = obraz.copy()
        kopia.thumbnail((bok, bok), Image.LANCZOS)
        kopia.save(ZDJECIA / folder / f"{plik.stem}.webp", "WEBP", quality=jakosc, method=6)
    print("gotowe:", plik.name)
