"""
Ostatni szlif strony przy wdrożeniu (Dockerfile) – nie trzeba go odpalać ręcznie.

1. Wkleja style.css do środka plików HTML. Przeglądarka nie musi wtedy osobno
   pobierać arkusza stylów, zanim cokolwiek pokaże – strona rysuje się szybciej.
2. Wstawia numer wersji w miejsce __WERSJA__ (w HTML i JS). Numer zmienia się
   przy każdej zmianie plików, więc serwer może kazać przeglądarce trzymać zdjęcia,
   skrypty i czcionki nawet rok – po wdrożeniu i tak pobierze nowe.
"""
import hashlib
from pathlib import Path

STRONA = Path(__file__).resolve().parent.parent
LINK_CSS = '<link rel="stylesheet" href="style.css">'

# wersja = skrót zawartości wszystkich plików strony
skrot = hashlib.sha256()
for plik in sorted(STRONA.rglob("*")):
    if plik.is_file() and "narzedzia" not in plik.parts:
        skrot.update(plik.relative_to(STRONA).as_posix().encode())
        skrot.update(plik.read_bytes())
wersja = skrot.hexdigest()[:10]

css = (STRONA / "style.css").read_text(encoding="utf-8")

for plik in list(STRONA.glob("*.html")) + list(STRONA.glob("*.js")):
    tekst = plik.read_text(encoding="utf-8")
    if plik.suffix == ".html" and LINK_CSS in tekst:
        poczatek = tekst.index(LINK_CSS)
        koniec = tekst.index("\n", poczatek)  # cała linijka razem z komentarzem
        tekst = tekst[:poczatek] + f"<style>\n{css}</style>" + tekst[koniec:]
    tekst = tekst.replace("__WERSJA__", wersja)
    plik.write_text(tekst, encoding="utf-8")

print("wersja strony:", wersja)
