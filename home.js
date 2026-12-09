// STRONA GŁÓWNA: logo na środku, wokół stosy zdjęć – po jednym na album (albums.js).

const scena = document.getElementById("scena");
const MIEJSCA = ["a", "b", "c", "d", "e", "f"]; // pola siatki wokół logo (style.css)

ALBUMS.forEach((album, i) => scena.append(stworzStos(album, i)));

// Animacja wejścia (tylko przy pierwszym otwarciu – patrz skrypt w index.html):
// najpierw samo logo, a gdy okładki są wczytane, spokojnie pojawia się reszta.
// Czekamy tylko na okładki – zdjęcia pod spodem prawie nie widać, dochodzą w tle.
if (document.documentElement.classList.contains("intro")) {
  const start = performance.now();
  const MIN_CZAS_LOGO = 1000; // logo jest samo co najmniej przez sekundę
  const MAKS_CZEKANIE = 6000; // przy bardzo wolnym łączu nie czekamy w nieskończoność

  Promise.race([wczytane(scena.querySelectorAll(".karta--1 img")), czekaj(MAKS_CZEKANIE)])
    .then(() => czekaj(MIN_CZAS_LOGO - (performance.now() - start)))
    .then(() => document.documentElement.classList.add("intro-koniec"));
}

// Powrót z galerii: pokazujemy stronę dopiero, gdy zdjęcia są gotowe – żadna karta
// nie mignie na czarno. Zwykle są już w pamięci, więc to ułamek sekundy.
if (document.documentElement.classList.contains("powrot")) {
  Promise.race([wczytane(scena.querySelectorAll("img")), czekaj(800)])
    .then(() => document.documentElement.classList.add("powrot-gotowe"));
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
      ${karta(album, album.cover, "karta--1", album.title, true)}
    </div>
    <span class="stos__tytul">${album.title}</span>
    <span class="stos__liczba">${album.count} ${odmianaZdjec(album.count)}</span>
  `;

  // po najechaniu pobieramy pierwsze zdjęcie galerii w pełnej jakości – po kliknięciu już czeka
  const pobierzGalerie = () => {
    const img = new Image();
    img.sizes = ROZMIAR_GALERII;
    img.srcset = zdjecie(album, 1).srcset;
  };
  stos.addEventListener("pointerenter", pobierzGalerie, { once: true });
  stos.addEventListener("focus", pobierzGalerie, { once: true });

  return stos;
}

// Okładka dostaje wersję dopasowaną do ekranu (stos ma najwyżej 280 px szerokości),
// zdjęcia pod spodem – mocniej skompresowaną i z niższym priorytetem, bo prawie ich nie widać.
function karta(album, nr, klasa, alt = "", okladka = false) {
  const z = zdjecie(album, nr);
  const zrodla = okladka
    ? `src="${z.male}" srcset="${z.mini} 400w, ${z.male} 560w" sizes="280px" fetchpriority="high"`
    : `src="${z.spod}" fetchpriority="low"`;
  // Zdjęcia rysujemy od razu w pierwszej klatce (decoding="sync"): przy powrocie z galerii
  // są już w pamięci i żadne nie może mignąć pustą kartą.
  // Gdy miniatury nie ma (np. podgląd na komputerze), bierzemy oryginalny JPG.
  return `<span class="karta ${klasa}"><img ${zrodla} alt="${alt}" width="560" height="373"
    decoding="sync" onerror="this.onerror = null; this.removeAttribute('srcset'); this.src = '${z.oryginal}'"></span>`;
}

// czekamy aż zdjęcia będą pobrane i zdekodowane – wtedy pojawiają się bez szarpnięcia
function wczytane(obrazki) {
  return Promise.all([...obrazki].map((img) => img.decode().catch(() => {})));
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
