/*
  ALBUMY – tu edytujesz treść strony.

  Każdy album to jedno wydarzenie: jeden stos na stronie głównej i jedna galeria.

    slug        – początek nazwy plików w folderze photos, np. "slub-ania-i-kamil"
                  oznacza pliki slub-ania-i-kamil-1.jpg, slub-ania-i-kamil-2.jpg, …
    title       – tytuł pod stosem i w galerii
    count       – ile jest zdjęć (pliki od -1 do -count)
    cover       – numer zdjęcia, które leży na wierzchu stosu
    description – Twój opis wydarzenia; nowy akapit zaczynasz od \n\n

  Nowe zdjęcie: wrzuć plik JPG do photos z kolejnym numerem i zwiększ count.
  Mniejsze wersje zdjęć (miniatury i WebP) serwer robi sam przy każdym wdrożeniu.
*/
const ALBUMS = [
  {
    slug: "slub-ania-i-kamil",
    title: "Ślub Ani i Kamila",
    count: 19,
    cover: 9,
    description: "Miałem przyjemność fotografować piękny ślub i wesele Ani i Kamila w stylu kowbojskim. Kamil od małego wychowywał się na ranchu, oboje z Anią kochają konie i naturę, starałem się to jak najwierniej uchwycić na zdjęciach.",
  },
  {
    slug: "chrzest-witosza",
    title: "Chrzest Witosza",
    count: 6,
    cover: 3,
    description: "Wydarzenia w kościołach to zawsze wyzwanie, szczególnie pod kątem dostępnego światła.",
  },
  {
    slug: "slub-artura",
    title: "Ślub Joli i Artura",
    count: 4,
    cover: 1,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
  {
    slug: "pierwsza-sesja-narzeczenska-ania-i-kamil",
    title: "Sesja narzeczeńska nad jeziorem",
    count: 3,
    cover: 1,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
  {
    slug: "druga-sesja-narzeczenska-ania-i-kamil",
    title: "Sesja narzeczeńska Ani i Kamila",
    count: 9,
    cover: 3,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
  {
    slug: "poprawiny-ania-i-kamil",
    title: "Poprawiny Ani i Kamila",
    count: 2,
    cover: 1,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
];

/*
  Adresy plików jednego zdjęcia. Wersje spod/mini/male/srednie/duze (WebP) tworzy serwer
  podczas wdrożenia (narzedzia/zdjecia.py). Na Twoim komputerze ich nie ma –
  wtedy strona sama sięga po oryginalny JPG.
*/
// szerokość, w jakiej galeria pokazuje zdjęcie – przeglądarka dobiera do niej wersję z srcset
const ROZMIAR_GALERII = "(min-width: 901px) calc(100vw - 25rem), 100vw";

// Numer wersji strony – serwer wstawia go przy każdym wdrożeniu (narzedzia/strona.py).
// Dzięki niemu przeglądarka może trzymać zdjęcia u siebie nawet rok,
// a po wgraniu zmian i tak pobierze nowe.
const WERSJA = "__WERSJA__";

function zdjecie(album, nr) {
  const nazwa = `${album.slug}-${nr}`;
  const v = `?v=${WERSJA}`;
  return {
    oryginal: `photos/${nazwa}.jpg${v}`,
    spod: `photos/spod/${nazwa}.webp${v}`,
    mini: `photos/mini/${nazwa}.webp${v}`,
    male: `photos/male/${nazwa}.webp${v}`,
    srcset: `photos/srednie/${nazwa}.webp${v} 1280w, photos/duze/${nazwa}.webp${v} 2000w`,
  };
}
