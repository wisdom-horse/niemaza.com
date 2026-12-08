// Buduje stosy zdjęć na stronie głównej na podstawie listy ALBUMS (albums.js).
// Stosy używają małych miniatur z folderu photos/stos/ – dzięki temu strona ładuje się szybko.
// Jeśli miniatury brakuje (np. nowe zdjęcie), wczyta się pełne zdjęcie z photos/.
const scena = document.getElementById("scena");
const miejsca = ["a", "b", "c", "d", "e", "f"];
const start = performance.now();

ALBUMS.forEach((album, i) => {
  // Na wierzchu okładka, pod spodem dwa kolejne zdjęcia z albumu.
  const inne = [];
  for (let n = 1; n <= album.count && inne.length < 2; n++) {
    if (n !== album.cover) inne.push(n);
  }

  const stos = document.createElement("a");
  stos.className = "stos";
  stos.href = `album.html?a=${album.slug}`;
  stos.style.gridArea = miejsca[i] || "auto";
  stos.style.setProperty("--i", i);

  const karty = [...inne].reverse().map((n, k) => {
    const nr = inne.length - k + 1; // karta--3 jest najgłębiej, karta--2 tuż pod okładką
    return karta(album, n, `karta karta--${nr}`, "");
  });

  stos.innerHTML = `
    <div class="stos__karty">
      ${karty.join("")}
      ${karta(album, album.cover, "karta karta--1", album.title)}
    </div>
    <span class="stos__tytul">${album.title}</span>
    <span class="stos__liczba">${album.count} ${odmiana(album.count)}</span>
  `;
  scena.appendChild(stos);

  // Po najechaniu na stos (albo dotknięciu) zaczynamy pobierać pierwsze zdjęcie galerii,
  // więc po kliknięciu jest już gotowe.
  let pobrane = false;
  const pobierz = () => {
    if (pobrane) return;
    pobrane = true;
    new Image().src = photoUrl(album, 1);
  };
  stos.addEventListener("mouseenter", pobierz);
  stos.addEventListener("touchstart", pobierz, { passive: true });
  stos.addEventListener("focus", pobierz);

});

// PRELOADER: najpierw samo logo na środku, a gdy wszystkie zdjęcia są wczytane –
// spokojnie pojawiają się stosy, tekst i stopka. Wszystkie razem, bez przeskoków.
const wszystkie = [...scena.querySelectorAll(".stos img")].map((img) =>
  img.complete ? Promise.resolve() : new Promise((ok) => {
    img.addEventListener("load", ok, { once: true });
    img.addEventListener("error", ok, { once: true });
  })
);
const zapas = new Promise((ok) => setTimeout(ok, 6000)); // na wypadek bardzo wolnego łącza

Promise.race([Promise.all(wszystkie), zapas]).then(() => {
  const minimum = 1000; // logo ma chwilę pobyć samo
  const czekaj = Math.max(0, minimum - (performance.now() - start));
  setTimeout(() => {
    document.body.classList.remove("laduje");
    scena.querySelectorAll(".stos").forEach((stos, i) => {
      setTimeout(() => stos.classList.add("gotowy"), i * 90);
    });
  }, czekaj);
});

function karta(album, n, klasa, alt) {
  const plik = `${album.slug}-${n}.jpg`;
  return `<img class="${klasa}" src="photos/stos/${plik}" alt="${alt}"
    onerror="this.onerror=null; this.src='photos/${plik}'">`;
}

function odmiana(n) {
  if (n === 1) return "zdjęcie";
  const r10 = n % 10, r100 = n % 100;
  if (r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14)) return "zdjęcia";
  return "zdjęć";
}
