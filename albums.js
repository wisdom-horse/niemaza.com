/*
  ALBUMY – tu edytujesz treść galerii.

  slug   – początek nazwy plików w folderze photos (np. slub-ania-i-kamil-1.jpg)
  title  – tytuł wyświetlany pod stosem i w galerii
  count  – ile jest zdjęć (pliki od -1 do -count). Dodajesz zdjęcie? Zwiększ liczbę.
  cover  – numer zdjęcia na wierzchu stosu
  description – Twój opis wydarzenia (może mieć kilka akapitów, oddzielonych \n\n)
*/
const ALBUMS = [
  {
    slug: "slub-ania-i-kamil",
    title: "Ślub Ani i Kamila",
    count: 19,
    cover: 9,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
  {
    slug: "chrzest-witosza",
    title: "Chrzest Witosza",
    count: 6,
    cover: 3,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
  {
    slug: "slub-artura",
    title: "Ślub Artura",
    count: 4,
    cover: 1,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
  {
    slug: "pierwsza-sesja-narzeczenska-ania-i-kamil",
    title: "Pierwsza sesja narzeczeńska Ani i Kamila",
    count: 3,
    cover: 1,
    description: "Tu napiszę o tym wydarzeniu i o zdjęciach.",
  },
  {
    slug: "druga-sesja-narzeczenska-ania-i-kamil",
    title: "Druga sesja narzeczeńska Ani i Kamila",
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

function photoUrl(album, n) {
  return `photos/${album.slug}-${n}.jpg`;
}
