// STRONA GŁÓWNA: logo na środku, wokół stosy zdjęć – po jednym na album (albums.js).

const scena = document.getElementById("scena");
const MIEJSCA = ["a", "b", "c", "d", "e", "f"]; // pola siatki wokół logo (style.css)

ALBUMS.forEach((album, i) => scena.append(stworzStos(album, i)));

// Animacja wejścia (tylko przy pierwszym otwarciu – patrz skrypt w index.html):
// najpierw samo logo, a gdy wszystkie zdjęcia są wczytane, spokojnie pojawia się reszta.
if (document.documentElement.classList.contains("intro")) {
  const start = performance.now();
  const MIN_CZAS_LOGO = 1000; // logo jest samo co najmniej przez sekundę
  const MAKS_CZEKANIE = 6000; // przy bardzo wolnym łączu nie czekamy w nieskończoność

  Promise.race([wczytane(scena.querySelectorAll("img")), czekaj(MAKS_CZEKANIE)])
    .then(() => czekaj(MIN_CZAS_LOGO - (performance.now() - start)))
    .then(() => document.documentElement.classList.add("intro-koniec"));
}

function stworzStos(album, i) {
  // na wierzchu okładka, pod nią dwa kolejne zdjęcia z albumu
  const podSpodem = [];
  for (let nr = 1; nr <= album.count && podSpodem.length < 2; nr++) {
    if (nr !== album.cover) podSpodem.push(nr);
  }

  const stos = document.createElement("a");
  stos.className = "stos";
  stos.href = `album.html?a=${album.slug}`;
  stos.style.gridArea = MIEJSCA[i] ?? "auto";
  stos.style.setProperty("--i", i);
  stos.innerHTML = `
    <div class="stos__karty">
      ${podSpodem[1] ? karta(album, podSpodem[1], "karta--3") : ""}
      ${podSpodem[0] ? karta(album, podSpodem[0], "karta--2") : ""}
      ${karta(album, album.cover, "karta--1", album.title)}
    </div>
    <span class="stos__tytul">${album.title}</span>
    <span class="stos__liczba">${album.count} ${odmianaZdjec(album.count)}</span>
  `;

  // po najechaniu zaczynamy pobierać pierwsze zdjęcie galerii – po kliknięciu już czeka
  const pobierzGalerie = () => (new Image().src = zdjecie(album, 1).male);
  stos.addEventListener("pointerenter", pobierzGalerie, { once: true });
  stos.addEventListener("focus", pobierzGalerie, { once: true });

  return stos;
}

function karta(album, nr, klasa, alt = "") {
  const z = zdjecie(album, nr);
  // gdy miniatury nie ma (np. podgląd na komputerze), bierzemy oryginalny JPG
  return `<img class="karta ${klasa}" src="${z.male}" alt="${alt}" width="640" height="427"
    onerror="this.onerror = null; this.src = '${z.oryginal}'">`;
}

function wczytane(obrazki) {
  return Promise.all(
    [...obrazki].map((img) =>
      img.complete
        ? null
        : new Promise((gotowe) => {
            img.addEventListener("load", gotowe, { once: true });
            img.addEventListener("error", gotowe, { once: true });
          })
    )
  );
}

function czekaj(ms) {
  return new Promise((gotowe) => setTimeout(gotowe, Math.max(0, ms)));
}

function odmianaZdjec(n) {
  if (n === 1) return "zdjęcie";
  const jednosci = n % 10;
  const dziesiatki = n % 100;
  if (jednosci >= 2 && jednosci <= 4 && (dziesiatki < 12 || dziesiatki > 14)) return "zdjęcia";
  return "zdjęć";
}
