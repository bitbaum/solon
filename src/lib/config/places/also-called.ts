/**
 * What people type for places no register lists under that name: a region that
 * lies across several units, or a project inside one. Each finds every place it
 * means, on all sides, by the names those places have on record.
 */
export const ALSO_CALLED: readonly { typed: readonly string[]; places: readonly string[] }[] = [
  {
    typed: [
      "West Bank",
      "Westjordanland",
      "Cisjordanie",
      "Cisgiordania",
      "Западный берег реки Иордан",
      "约旦河西岸",
      "ヨルダン川西岸",
      "요르단강 서안",
    ],
    places: ["Palestinian Territories", "Judea and Samaria Area"],
  },
  {
    typed: ["Gaza Strip", "Gazastreifen", "Bande de Gaza", "Striscia di Gaza", "Сектор Газа"],
    places: [
      "Gaza Governorate",
      "North Gaza Governorate",
      "Deir al-Balah Governorate",
      "Khan Yunis Governorate",
      "Rafah Governorate",
    ],
  },
  { typed: ["NEOM", "Oxagon", "Trojena"], places: ["Tabuk Province"] },
];
