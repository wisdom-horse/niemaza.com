// GALERIA: album.html?a=<slug>&z=<numer zdjęcia>
//
// Ramka ma dwie warstwy <img>. Nowe zdjęcie wczytuje się i dekoduje w warstwie ukrytej,
// a gdy jest gotowe – pojawia się NAD poprzednim, które znika dopiero pod nim.
// Dzięki temu nie ma przyciemnienia w połowie przejścia, a ekran nigdy nie jest pusty.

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

  let nr = zawin(startowe);
  let widoczna = 0; // która warstwa jest teraz na wierzchu
  let ostatnie = 0; // numer ostatniego polecenia – spóźnione wczytania są pomijane

  wypelnijOpis();
  pokaz(nr);
  podgladGdyWolno();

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

  // Przy wejściu pełna jakość zwykle jest już w pamięci (pobrana po najechaniu na stos).
  // Tylko gdy się spóźnia, na chwilę pokazujemy miniaturę, a ostre zdjęcie przykrywa ją potem.
  function podgladGdyWolno() {
    setTimeout(() => {
      if (warstwy.some((w) => w.classList.contains("widoczne"))) return;
      const podglad = warstwy[widoczna]; // pełne zdjęcie wczytuje się w drugiej warstwie
      podglad.onload = () => {
        if (!warstwy.some((w) => w.classList.contains("widoczne"))) podglad.classList.add("widoczne");
      };
      podglad.src = zdjecie(album, nr).male;
    }, 300);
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
      for (const w of warstwy) if (w !== ukryta) w.classList.remove("widoczne");
      widoczna = warstwy.indexOf(ukryta);
      wczytajSasiednie();
    });
  }

  function wczytaj(img, numer) {
    if (img.dataset.nr === String(numer) && img.complete && img.naturalWidth) {
      return Promise.resolve(); // ta warstwa ma już to zdjęcie
    }
    img.dataset.nr = numer;
    const z = zdjecie(album, numer);
    const wczytane = new Promise((gotowe) => {
      img.onload = gotowe;
      img.onerror = () => {
        // brak wersji WebP (np. podgląd na komputerze) – bierzemy oryginalny JPG
        img.onerror = gotowe;
        img.removeAttribute("srcset");
        img.src = z.oryginal;
      };
      img.sizes = ROZMIAR_GALERII;
      img.srcset = z.srcset;
      img.src = z.oryginal;
    });
    // dekodowanie poza głównym wątkiem – samo przejście nie ma już nic do liczenia
    return wczytane.then(() => img.decode().catch(() => {}));
  }

  // sąsiednie zdjęcia pobieramy dopiero, gdy bieżące jest gotowe – nie konkurują o łącze
  function wczytajSasiednie() {
    for (const sasiad of [nr + 1, nr - 1]) {
      const img = new Image();
      img.sizes = ROZMIAR_GALERII;
      img.srcset = zdjecie(album, zawin(sasiad)).srcset;
    }
  }

  function zawin(numer) {
    return ((numer - 1 + album.count) % album.count) + 1; // po ostatnim pierwsze i odwrotnie
  }
}
