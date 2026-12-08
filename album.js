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

  function pokaz(nowy) {
    nr = ((nowy - 1 + album.count) % album.count) + 1; // zawijanie: po ostatnim pierwsze
    img.classList.add("znika");
    const src = photoUrl(album, nr);
    const zapas = new Image();
    zapas.onload = zapas.onerror = () => {
      img.src = src;
      img.alt = `${album.title} – zdjęcie ${nr} z ${album.count}`;
      img.classList.remove("znika");
    };
    zapas.src = src;
    licznik.textContent = `${nr} / ${album.count}`;
    history.replaceState(null, "", `?a=${album.slug}&z=${nr}`);
    // wczytaj z wyprzedzeniem sąsiednie zdjęcia
    [nr + 1, nr - 1].forEach((n) => {
      const s = ((n - 1 + album.count) % album.count) + 1;
      new Image().src = photoUrl(album, s);
    });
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
  img.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
  img.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) pokaz(dx < 0 ? nr + 1 : nr - 1);
    startX = null;
  });

  pokaz(nr);
}
