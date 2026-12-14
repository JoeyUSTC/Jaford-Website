import { materialPhotos } from "./material-photos.js";
import { areasForProduct } from "./technologies.js";

export const isBatteryProduct = product =>
  areasForProduct(product.id).some(area => area.id === "battery-technology");

export function batteryProductPhoto(product) {
  // This specimen identifies the material family; its precursor is unspecified.
  return product.id === "hard-carbon" ? materialPhotos["sodium-ion-hard-carbon"] : undefined;
}

export function batteryGradePhoto(ref) {
  if (!/^JF-(?:RC|CC|AP)-\d{3}$/.test(ref)) return undefined;
  return materialPhotos[ref];
}

export function batteryFamilyPhoto(family) {
  const photo = materialPhotos[family.slug];
  if (!photo) return undefined;
  const gradeRef = family.grades.find(({ref}) => batteryGradePhoto(ref) === photo)?.ref;
  return { ...photo, gradeRef };
}

// Where a family example is shown in the directory. This is a display
// assignment, not evidence that the pictured or tested specimen is this grade.
export const familySampleRefs = {
  "supercapacitor-activated-carbon": "JF-RC-103",
  "high-surface-area-activated-carbon": "JF-RC-101",
  "hierarchically-porous-carbon": "JF-RC-107",
  "catalyst-support-carbon": "JF-RC-217",
  "sodium-ion-hard-carbon": "JF-RC-201",
  "carbon-spheres": "JF-RC-109",
  "carbon-nanotubes": "JF-RC-113",
  "carbon-nanotube-films": "JF-RC-114",
  "carbon-aerogel": "JF-RC-207",
  "coconut-shell-activated-carbon": "JF-RC-219",
  "industrial-activated-carbon": "JF-RC-228",
  "decolorizing-activated-carbon": "JF-RC-230",
  "silver-loaded-activated-carbon": "JF-RC-233",
  "high-wettability-current-collector-foil": "JF-CC-303",
  "textured-current-collector-foils": "JF-CC-305",
  "porous-current-collector-foils": "JF-CC-310",
  "alternative-metal-current-collector-foils": "JF-CC-315",
};
