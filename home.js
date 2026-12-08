// Buduje stosy zdjęć na stronie głównej na podstawie listy ALBUMS (albums.js).
const scena = document.getElementById("scena");
const miejsca = ["a", "b", "c", "d", "e", "f"];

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
    return `<img class="karta karta--${nr}" src="${photoUrl(album, n)}" alt="" decoding="async">`;
  });

  stos.innerHTML = `
    <div class="stos__karty">
      ${karty.join("")}
      <img class="karta karta--1" src="${photoUrl(album, album.cover)}" alt="${album.title}" decoding="async">
    </div>
    <span class="stos__tytul">${album.title}</span>
    <span class="stos__liczba">${album.count} ${odmiana(album.count)}</span>
  `;
  scena.appendChild(stos);
});

function odmiana(n) {
  if (n === 1) return "zdjęcie";
  const r10 = n % 10, r100 = n % 100;
  if (r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14)) return "zdjęcia";
  return "zdjęć";
}
