import { optionsFor } from "./specifications.js";
import { materialCollections } from "./research-materials.js";
import { materialFigures } from "./material-figures.js";

// Inspect documented parameter values, never product names, SKUs or formulae.
// Units distinguish a quantity from a model such as CHI660D or Na4Fe3(PO4)2P2O7.
export function hasQuantity(fields) {
  return fields.some(([label, value]) =>
    !/^(?:model|.*designation|.*reference|chemical formula)/i.test(label) &&
    (/\d\s*(?:%|wt\.%|°|µ[mLS]|μm|nm|mm|cm|mL|mesh|[mkµ]?V\b|mA\b|m²\/g|F\/g|mAh\/g|mg\/g|g\/cm|g\/mL|mS\/cm|Hazen|ppm|Ω|Hz|rpm|MPa)/i.test(value) ||
      (/\bpH\b|ratio|\((?:%|mAh\/g|m²\/g|g\/cm³|ppm)\)$/i.test(label) && /\d/.test(value))));
}
export const gradeHasSpec = grade => hasQuantity(grade.specs);
export const familyHasData = family => family.grades.some(gradeHasSpec) || Boolean(materialFigures[family.slug]?.length);
export const productHasData = product => product.collection
  ? materialCollections[product.id].some(familyHasData)
  : optionsFor(product).some(option => hasQuantity(Object.entries(option.tableFields)));
