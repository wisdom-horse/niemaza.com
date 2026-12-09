// GALERIA: album.html?a=<slug>&z=<numer zdjęcia>
//
// Ramka ma dwie warstwy <img>. Nowe zdjęcie wczytuje się i dekoduje w warstwie ukrytej,
// a gdy jest gotowe – pojawia się NAD poprzednim (przenikanie z lekkim ruchem, niżej).
// Ekran nigdy nie jest pusty.

// Przejście: nowe zdjęcie wsuwa się o kilka pikseli w stronę kliknięcia i nabiera krycia,
// stare w tym czasie gaśnie i odsuwa się – szybciej, żeby krawędzie szerszych zdjęć
// nie zostawały na dłużej. Krzywa: rusza od razu, zwalnia na końcu.
const PRZEJSCIE = {
  czas: matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 1000, // ms
  krzywa: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  ruch: 24, // px
  znikanieStarego: 0.6, // część czasu, w której gaśnie stare zdjęcie
};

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

  const wstecz = () => pokaz(nr - 1, -1);
  const dalej = () => pokaz(nr + 1, 1);
  document.getElementById("poprzednie").addEventListener("click", wstecz);
  document.getElementById("nastepne").addEventListener("click", dalej);

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") wstecz();
    if (e.key === "ArrowRight") dalej();
    if (e.key === "Escape") zamknij();
  });

  // przesuwanie palcem na telefonie
  let dotykX = null;
  ramka.addEventListener("touchstart", (e) => (dotykX = e.touches[0].clientX), { passive: true });
  ramka.addEventListener("touchend", (e) => {
    const przesuniecie = e.changedTouches[0].clientX - dotykX;
    if (Math.abs(przesuniecie) > 40) (przesuniecie < 0 ? dalej : wstecz)();
  });

  // Zamykanie: treść galerii gaśnie, a strona główna w tym samym czasie już się wczytuje
  // (przeglądarka trzyma na ekranie galerię, dopóki główna nie jest gotowa).
  for (const link of document.querySelectorAll('a[href="/"]')) {
    link.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; // otwieranie w nowej karcie – bez animacji
      e.preventDefault();
      zamknij();
    });
  }

  function zamknij() {
    if (document.body.classList.contains("zamykanie")) return;
    sessionStorage.setItem("powrot", "1");
    document.body.classList.add("zamykanie");
    setTimeout(() => (location.href = "/"), PRZEJSCIE.czas > 1 ? 120 : 0);
  }

  // Gdy ktoś wróci do galerii przyciskiem „wstecz” przeglądarki, strona może zostać
  // przywrócona z pamięci razem z wygaszeniem – wtedy pokazujemy ją z powrotem.
  addEventListener("pageshow", (e) => {
    if (e.persisted) document.body.classList.remove("zamykanie");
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
        if (!warstwy.some((w) => w.classList.contains("widoczne"))) przejscie(podglad, null, 0);
      };
      podglad.src = zdjecie(album, nr).male;
    }, 300);
  }

  // kier: 1 – dalej, -1 – wstecz, 0 – bez ruchu (pierwsze zdjęcie)
  function pokaz(nowy, kier = 0) {
    nr = zawin(nowy);
    const polecenie = ++ostatnie;
    licznik.textContent = `${nr} / ${album.count}`;
    history.replaceState(null, "", `?a=${album.slug}&z=${nr}`);

    const ukryta = warstwy[1 - widoczna];
    wczytaj(ukryta, nr).then(() => {
      if (polecenie !== ostatnie) return; // w międzyczasie kliknięto dalej
      ukryta.alt = `${album.title} – zdjęcie ${nr} z ${album.count}`;
      const stara = warstwy.find((w) => w !== ukryta && w.classList.contains("widoczne"));
      przejscie(ukryta, stara, kier);
      widoczna = warstwy.indexOf(ukryta);
      wczytajSasiednie();
    });
  }

  function przejscie(nowe, stare, kier) {
    const { czas, krzywa, ruch, znikanieStarego } = PRZEJSCIE;
    for (const w of warstwy) w.getAnimations().forEach((a) => a.finish()); // poprzednie od razu do końca
    nowe.classList.add("widoczne");
    nowe.animate(
      [{ opacity: 0, transform: `translateX(${kier * ruch}px)` }, { opacity: 1, transform: "none" }],
      { duration: czas, easing: krzywa }
    );
    if (!stare) return;
    stare.classList.remove("widoczne");
    stare.animate(
      [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-kier * ruch}px)` }],
      { duration: czas * znikanieStarego, easing: krzywa }
    );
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
