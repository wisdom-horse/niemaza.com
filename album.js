// Widok galerii: album.html?a=<slug>&z=<numer zdjęcia>
const parametry = new URLSearchParams(location.search);
const album = ALBUMS.find((a) => a.slug === parametry.get("a"));

if (!album) {
  location.replace("/");
} else {
  start();
}

function start() {
  const img = document.getElementById("zdjecie");
  const licznik = document.getElementById("licznik");
  let nr = Number(parametry.get("z")) || 1;
  if (nr < 1 || nr > album.count) nr = 1;

  document.title = `${album.title} – niemaza+co.`;
  document.getElementById("tytul").textContent = album.title;
  const opis = document.getElementById("opis");
  album.description.split("\n\n").forEach((akapit) => {
    const p = document.createElement("p");
    p.textContent = akapit;
    opis.appendChild(p);
  });

  let biezace = 0; // chroni przed pomieszaniem, gdy ktoś szybko klika

  function pokaz(nowy, pierwszy) {
    nr = zawin(nowy);
    const moje = ++biezace;
    licznik.textContent = `${nr} / ${album.count}`;
    history.replaceState(null, "", `?a=${album.slug}&z=${nr}`);

    if (pierwszy) {
      ustaw(moje);
    } else {
      // stare zdjęcie delikatnie znika, potem pojawia się nowe
      img.classList.add("znika");
      setTimeout(() => ustaw(moje), 220);
    }
  }

  function ustaw(moje) {
    if (moje !== biezace) return;
    const pelne = photoUrl(album, nr);
    const miniatura = `photos/stos/${album.slug}-${nr}.jpg`;
    img.alt = `${album.title} – zdjęcie ${nr} z ${album.count}`;

    const odslon = () => {
      if (moje === biezace) img.classList.remove("znika");
    };

    const duze = new Image();
    duze.src = pelne;
    if (duze.complete && duze.naturalWidth) {
      // zdjęcie już jest w pamięci – pokaż od razu
      img.onerror = null;
      img.src = pelne;
      odslon();
      wczytajSasiednie();
      return;
    }

    // najpierw błyskawicznie mała miniatura, potem podmiana na pełną jakość
    img.onerror = () => {
      img.onerror = null; // brak miniatury (np. nowe zdjęcie) – czekamy na pełne
      img.removeAttribute("src");
    };
    img.src = miniatura;
    img.addEventListener("load", odslon, { once: true });

    duze.onload = () => {
      if (moje !== biezace) return;
      img.onerror = null;
      img.src = pelne;
      odslon();
      wczytajSasiednie();
    };
    duze.onerror = () => {
      if (moje === biezace) img.src = pelne;
    };
  }

  // sąsiednie zdjęcia pobieramy dopiero, gdy bieżące jest gotowe – nie konkurują o łącze
  function wczytajSasiednie() {
    [nr + 1, nr - 1].forEach((n) => (new Image().src = photoUrl(album, zawin(n))));
  }

  function zawin(n) {
    return ((n - 1 + album.count) % album.count) + 1; // po ostatnim pierwsze i odwrotnie
  }

  document.getElementById("poprzednie").addEventListener("click", () => pokaz(nr - 1));
  document.getElementById("nastepne").addEventListener("click", () => pokaz(nr + 1));

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") pokaz(nr - 1);
    if (e.key === "ArrowRight") pokaz(nr + 1);
    if (e.key === "Escape") location.href = "/";
  });

  // przesuwanie palcem na telefonie
  let startX = null;
  const ramka = img.parentElement;
  ramka.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
  ramka.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) pokaz(dx < 0 ? nr + 1 : nr - 1);
    startX = null;
  });

  pokaz(nr, true);
}
