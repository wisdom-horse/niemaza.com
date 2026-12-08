/*
  ALBUMY – tu edytujesz treść galerii.

  slug   – początek nazwy plików w folderze photos (np. slub-ania-i-kamil-1.jpg)
  title  – tytuł wyświetlany pod stosem i w galerii
  count  – ile jest zdjęć (pliki od -1 do -count). Dodajesz zdjęcie? Zwiększ liczbę.
  cover  – numer zdjęcia na wierzchu stosu
  description – Twój opis wydarzenia (może mieć kilka akapitów, oddzielonych \n\n)

  MINIATURY: stosy na stronie głównej używają małych kopii zdjęć z folderu photos/stos/
  (ta sama nazwa pliku, ok. 640 px). Dzięki nim strona główna ładuje się szybko.
  Gdy dodasz nowe zdjęcie i zrobisz je okładką, a miniatury nie będzie, strona użyje
  pełnego zdjęcia – zadziała, tylko wolniej. Miniaturę zrobisz w terminalu na Macu:
    sips -Z 640 photos/NAZWA.jpg --out photos/stos/NAZWA.jpg
*/
const ALBUMS = [
  {
    slug: "slub-ania-i-kamil",
    title: "ślub Ani i Kamila",
    count: 19,
    cover: 9,
    description: "miałem przyjemność fotografować piękny ślub i wesele Ani i Kamila w stylu kowbojskim. kamil od małego wychowywał się na ranchu, oboje z Anią kochają konie i naturę, starałem się to jak najwierniej uchwycić na zdjęciach.",
  },
  {
    slug: "chrzest-witosza",
    title: "chrzest Witosza",
    count: 6,
    cover: 3,
    description: "Wydarzenia w kościołach to zawsze wyzwanie, szczególnie pod kątem dostępnego światła.",
  },
  {
    slug: "slub-artura",
    title: "ślub Joli i Artura",
    count: 4,
    cover: 1,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
  {
    slug: "pierwsza-sesja-narzeczenska-ania-i-kamil",
    title: "sesja narzeczeńska nad jeziorem",
    count: 3,
    cover: 1,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
  {
    slug: "druga-sesja-narzeczenska-ania-i-kamil",
    title: "sesja narzeczeńska Ani i Kamila",
    count: 9,
    cover: 3,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
  {
    slug: "poprawiny-ania-i-kamil",
    title: "poprawiny Ani i Kamila",
    count: 2,
    cover: 1,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
];

function photoUrl(album, n) {
  return `photos/${album.slug}-${n}.jpg`;
}
