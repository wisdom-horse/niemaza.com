// STRONA GŁÓWNA: logo na środku, wokół stosy zdjęć – po jednym na album (albums.js).

const scena = document.getElementById("scena");
const MIEJSCA = ["a", "b", "c", "d", "e", "f"]; // pola siatki wokół logo (style.css)

const gotoweKarty = []; // obietnice: każda spełnia się, gdy zdjęcie karty da się narysować

ALBUMS.forEach((album, i) => scena.append(stworzStos(album, i)));

// Animacja wejścia (tylko przy pierwszym otwarciu – patrz skrypt w index.html):
// najpierw samo logo, a gdy wszystkie zdjęcia stosów są gotowe, spokojnie pojawia się reszta.
if (document.documentElement.classList.contains("intro")) {
  const start = performance.now();
  const MIN_CZAS_LOGO = 1000; // logo jest samo co najmniej przez sekundę
  const MAKS_CZEKANIE = 6000; // przy bardzo wolnym łączu nie czekamy w nieskończoność

  Promise.race([Promise.all(gotoweKarty), czekaj(MAKS_CZEKANIE)])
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
    <div class="stos__karty"></div>
    <span class="stos__tytul">${album.title}</span>
    <span class="stos__liczba">${album.count} ${odmianaZdjec(album.count)}</span>
  `;
  const karty = stos.querySelector(".stos__karty");
  if (podSpodem[1]) karty.append(karta(album, podSpodem[1], "karta--3"));
  if (podSpodem[0]) karty.append(karta(album, podSpodem[0], "karta--2"));
  karty.append(karta(album, album.cover, "karta--1", album.title, true));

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

// Jedna karta stosu. Zasada: karta jest niewidoczna, dopóki jej zdjęcie nie jest
// w pełni gotowe do narysowania – nigdy nie widać pustej ani czarnej karty.
// Okładka dostaje wersję dopasowaną do ekranu (stos ma najwyżej 280 px szerokości),
// zdjęcia pod spodem – mocniej skompresowaną i z niższym priorytetem, bo prawie ich nie widać.
function karta(album, nr, klasa, alt = "", okladka = false) {
  const z = zdjecie(album, nr);
  const span = document.createElement("span");
  span.className = `karta ${klasa}`;
  const img = document.createElement("img");
  img.alt = alt;
  img.width = 560;
  img.height = 373;
  img.fetchPriority = okladka ? "high" : "low";
  if (okladka) {
    img.sizes = "280px";
    img.srcset = `${z.mini} 400w, ${z.male} 560w`;
  }
  img.src = okladka ? z.male : z.spod;
  span.append(img);

  // zdjęcie już w pamięci przeglądarki (np. powrót z galerii) – karta widoczna od razu
  if (img.complete && img.naturalWidth) {
    span.classList.add("karta--gotowa");
    gotoweKarty.push(Promise.resolve());
    return span;
  }

  gotoweKarty.push(
    new Promise((gotowe) => {
      img.addEventListener("load", function wczytane() {
        img.decode()
          .catch(() => {})
          .then(() => {
            span.classList.add("karta--gotowa");
            gotowe();
          });
      });
      img.addEventListener("error", function blad() {
        if (img.src.endsWith(z.oryginal)) return gotowe(); // nie ma nawet oryginału – karta zostaje ukryta
        img.removeAttribute("srcset"); // brak wersji WebP (np. podgląd na komputerze) – oryginalny JPG
        img.src = z.oryginal;
      });
    })
  );
  return span;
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
