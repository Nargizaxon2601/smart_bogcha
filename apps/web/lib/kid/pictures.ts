/** Rasmli parol uchun 9 ta rasm. Parol — 3 ta rasm tartibi, masalan "0-1-2" (🍎 → 🐱 → ⭐). */
export const PIN_PICS = [
  { pic: "🍎", name: "Olma" },
  { pic: "🐱", name: "Mushuk" },
  { pic: "⭐", name: "Yulduz" },
  { pic: "🚗", name: "Mashina" },
  { pic: "🌸", name: "Gul" },
  { pic: "🐟", name: "Baliq" },
  { pic: "🎈", name: "Shar" },
  { pic: "🐶", name: "Kuchukcha" },
  { pic: "☀️", name: "Quyosh" },
];
export const PIN_LENGTH = 3;
export const pinToString = (idx: number[]) => idx.join("-");
