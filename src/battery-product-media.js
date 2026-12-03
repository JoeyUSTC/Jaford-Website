import { materialPhotos } from "./material-photos.js";
import { areasForProduct } from "./technologies.js";

export const isBatteryProduct = product =>
  areasForProduct(product.id).some(area => area.id === "battery-technology");

export function batteryProductPhoto(product) {
  // This specimen identifies the material family; its precursor is unspecified.
  return product.id === "hard-carbon" ? materialPhotos["sodium-ion-hard-carbon"] : undefined;
}

export function batteryGradePhoto(ref) {
  if (!/^JF-(?:RC|CC)-\d{3}$/.test(ref)) return undefined;
  return materialPhotos[ref];
}

export function batteryFamilyPhoto(family) {
  const photo = materialPhotos[family.slug];
  if (!photo) return undefined;
  const gradeRef = family.grades.find(({ref}) => batteryGradePhoto(ref) === photo)?.ref;
  return { ...photo, gradeRef };
}
