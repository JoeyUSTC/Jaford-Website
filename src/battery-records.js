import { batteryGroups } from "./battery-directory.js";
import { products } from "./catalog.js";
import { productReferences } from "./hard-carbon-options.js";
import { materialCollections } from "./research-materials.js";
import { optionsFor } from "./specifications.js";
import { batteryGroupPath } from "./url-paths.js";

export function optionReference(product, spec) {
  return productReferences[product.id]?.[spec.name] || spec.name.match(/ · (JF-CP-\d+)$/)?.[1];
}

export function optionName(product, spec, name = spec.name) {
  if (product.specs?.Model) return product.name;
  if (product.id === "cvd-silicon-carbon") return `${product.name} · ${name}`;
  return name.replace(" · " + optionReference(product, spec), "");
}

export function gradeDisplayName(family, grade) {
  return /m²\/g grade$|^Iodine adsorption/.test(grade.variant) ? `${family.name} · ${grade.variant}` : grade.variant;
}

// Preserve the order and fragment identifiers of the visible directory in shared URLs and JSON-LD.
export function sectionEntries(section) {
  const entries = [];
  for (const id of section.products || []) {
    const product = products.find(item => item.id === id);
    for (const [name, ref] of Object.entries(productReferences[id])) {
      entries.push({ name: optionName(product, { name }), ref });
    }
  }
  for (const variant of section.variants || []) {
    const product = products.find(item => item.id === variant.product);
    const spec = optionsFor(product).find(item => item.name === variant.option);
    entries.push({ name: optionName(product, spec, variant.name), ref: optionReference(product, spec) });
  }
  for (const slug of section.families || []) {
    const family = materialCollections[section.collection].find(item => item.slug === slug);
    for (const grade of family.grades) entries.push({ name: gradeDisplayName(family, grade), ref: grade.ref });
  }
  return entries;
}

const destinations = new Map();
for (const [id, families] of Object.entries(materialCollections)) {
  for (const family of families) {
    for (const grade of family.grades) destinations.set(grade.ref, "/products/" + id);
  }
}
for (const group of batteryGroups) {
  for (const section of group.sections) {
    for (const {ref} of sectionEntries(section)) destinations.set(ref, batteryGroupPath(group.id));
  }
}

export function referencePath(ref) {
  return destinations.get(ref);
}
