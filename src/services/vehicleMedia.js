// Only the original demonstration images use local model illustrations.
// Admin-supplied images remain authoritative and are never replaced by a guessed model.
const demoImages = {
  "Toyota_Corolla_(29893898867).jpg": "toyota-corolla",
  "Dacia_Logan_III.jpg": "dacia-logan",
  "Mercedes-Benz_C-Class_(49214146168).jpg": "mercedes-classe-c",
  "Renault_Clio_Greenshield.jpg": "renault-clio",
  "BMW_X5_F15.jpg": "bmw-x5",
  "2019_Hyundai_Tucson.jpg": "hyundai-tucson",
  "Audi_A4_B8.jpg": "audi-a4",
};
export function vehicleMedia(car) {
  let original;
  try {
    original = new URL(car?.image);
  } catch (_) {
    return { src: car?.image || "", illustration: false };
  }
  if (original.hostname === "commons.wikimedia.org") {
    let filename;
    try {
      filename = decodeURIComponent(original.pathname.split("/").pop());
    } catch (_) {
      return { src: car.image, illustration: false };
    }
    if (demoImages[filename])
      return { src: `/images/${demoImages[filename]}.jpg`, illustration: true };
  }
  return { src: car.image, illustration: false };
}
