// GALERIA: album.html?a=<slug>&z=<numer zdjęcia>
//
// Ramka ma dwie warstwy <img>. Nowe zdjęcie wczytuje się w warstwie ukrytej,
// a gdy jest gotowe – płynnie przenika się z poprzednim. Ekran nigdy nie robi się pusty.

const parametry = new URLSearchParams(location.search);
const album = ALBUMS.find((a) => a.slug === parametry.get("a"));

if (album) {
  otworzGalerie(album, Number(parametry.get("z")) || 1);
} else {
  location.replace("/");
}

function otworzGalerie(album, startowe) {
  const ramka = document.getElementById("ramka");
  const warstwy = [...ramka.querySelectorAll(".ramka__zdjecie")];
  const licznik = document.getElementById("licznik");
  const ROZMIAR = "(min-width: 901px) calc(100vw - 25rem), 100vw"; // szerokość ramki dla srcset

  let nr = zawin(startowe);
  let widoczna = 0; // która warstwa jest teraz na wierzchu
  let ostatnie = 0; // numer ostatniego polecenia – spóźnione wczytania są pomijane

  wypelnijOpis();
  pokazPodglad();
  pokaz(nr);

  document.getElementById("poprzednie").addEventListener("click", () => pokaz(nr - 1));
  document.getElementById("nastepne").addEventListener("click", () => pokaz(nr + 1));

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") pokaz(nr - 1);
    if (e.key === "ArrowRight") pokaz(nr + 1);
    if (e.key === "Escape") location.href = "/";
  });

  // przesuwanie palcem na telefonie
  let dotykX = null;
  ramka.addEventListener("touchstart", (e) => (dotykX = e.touches[0].clientX), { passive: true });
  ramka.addEventListener("touchend", (e) => {
    const przesuniecie = e.changedTouches[0].clientX - dotykX;
    if (Math.abs(przesuniecie) > 40) pokaz(przesuniecie < 0 ? nr + 1 : nr - 1);
  });

  function wypelnijOpis() {
    const akapity = album.description.split("\n\n");
    document.title = `${album.title} – niemaza+co.`;
    document.querySelector('meta[name="description"]').content = akapity[0];
    document.getElementById("tytul").textContent = album.title;
    const opis = document.getElementById("opis");
    for (const tekst of akapity) {
      const p = document.createElement("p");
      p.textContent = tekst;
      opis.append(p);
    }
  }

  // Przy wejściu od razu pokazujemy małą wersję pierwszego zdjęcia (zwykle jest już
  // w pamięci ze strony głównej), a pełna jakość płynnie dochodzi po chwili.
  function pokazPodglad() {
    const podglad = warstwy[0];
    podglad.addEventListener("load", () => {
      const nicJeszczeNieWidac = !warstwy.some((w) => w.classList.contains("widoczne"));
      if (nicJeszczeNieWidac) podglad.classList.add("widoczne");
    }, { once: true });
    podglad.src = zdjecie(album, nr).male;
  }

  function pokaz(nowy) {
    nr = zawin(nowy);
    const polecenie = ++ostatnie;
    licznik.textContent = `${nr} / ${album.count}`;
    history.replaceState(null, "", `?a=${album.slug}&z=${nr}`);

    const ukryta = warstwy[1 - widoczna];
    wczytaj(ukryta, nr).then(() => {
      if (polecenie !== ostatnie) return; // w międzyczasie kliknięto dalej
      ukryta.alt = `${album.title} – zdjęcie ${nr} z ${album.count}`;
      ukryta.classList.add("widoczne");
      warstwy[widoczna].classList.remove("widoczne");
      widoczna = 1 - widoczna;
      wczytajSasiednie();
    });
  }

  function wczytaj(img, numer) {
    if (img.dataset.nr === String(numer) && img.complete && img.naturalWidth) {
      return Promise.resolve(); // ta warstwa ma już to zdjęcie
    }
    img.dataset.nr = numer;
    const z = zdjecie(album, numer);
    return new Promise((gotowe) => {
      img.onload = gotowe;
      img.onerror = () => {
        // brak wersji WebP (np. podgląd na komputerze) – bierzemy oryginalny JPG
        img.onerror = gotowe;
        img.removeAttribute("srcset");
        img.src = z.oryginal;
      };
      img.sizes = ROZMIAR;
      img.srcset = z.srcset;
      img.src = z.oryginal;
    });
  }

  // sąsiednie zdjęcia pobieramy dopiero, gdy bieżące jest gotowe – nie konkurują o łącze
  function wczytajSasiednie() {
    for (const sasiad of [nr + 1, nr - 1]) {
      const img = new Image();
      img.sizes = ROZMIAR;
      img.srcset = zdjecie(album, zawin(sasiad)).srcset;
    }
  }

  function zawin(numer) {
    return ((numer - 1 + album.count) % album.count) + 1; // po ostatnim pierwsze i odwrotnie
  }
}
