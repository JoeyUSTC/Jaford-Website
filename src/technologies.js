import { labConsumableCategories } from "./lab-consumables.js";
import { batteryGroups } from "./battery-directory.js";
import { functionalCapabilities } from "./specialist-capabilities.js";
import { fuelCellProducts } from "./fuel-cell-products.js";
import { products, services } from "./catalog.js";
import { characterizationServiceIds, isAreaListed, isProductListed, isServiceListed, testingServiceIds } from "./visibility.js";
import { characterizationInstrumentGroups, testingInstrumentGroups } from "./instruments.js";

const functionalMaterialIds = [
  ...functionalCapabilities.slice(0, 4).map(item => item.id),
  "functional-materials-development", "advanced-membrane-development",
];

export const areaAliases = {
  "battery-materials": "battery-technology",
  "battery-cells": "battery-technology",
  electrocatalysis: "fuel-cells-electrolyzers",
  "advanced-materials": "functional-materials",
  "testing-characterization": "testing",
  "lab-equipment": "equipment-supplies",
};
export const technologies = [
  {
    id: "custom-rd", nav: "Custom R&D", name: "Custom R&D",
    featuredIds: ["custom-3d-printing", "polymer-resin-synthesis", "synthesis-scale-up", "carbonization-activation", "electrode-processing", "pouch-cell-customization"],
    homeDescription: "Scale your materials and processes with partner facilities and expertise—from lab samples to larger batches, electrodes and cell prototypes.",
    description: "Custom synthesis, pilot-scale processing and prototype development through partner laboratories and factories.",
    productIds: [], serviceIds: [
      "custom-3d-printing", "polymer-resin-synthesis", "synthesis-scale-up",
      "functional-materials-development", "carbonization-activation", "sintering-heat-treatment",
      "electrode-processing", "pouch-cell-customization", "research-procurement",
      "battery-testing", "stack-testing", "renewable-coupled-testing",
    ], links: [],
  },
  {
    casePrefix: "PBT", hideDescription: true,
    id: "battery-technology", nav: "Battery Technology", name: "Battery Technology",
    featuredIds: batteryGroups.map(group => group.id),
    description: "Materials, binders, electrolytes, electrodes and cells for lithium-ion and sodium-ion battery research.",
    productIds: products.filter(p => ["battery-materials", "binders-electrolytes", "electrodes-cells"].includes(p.category)).map(p => p.id),
    serviceIds: [], links: [],
  },
  {
    hideDescription: true,
    id: "fuel-cells-electrolyzers", nav: "Fuel Cells & Electrolyzers", name: "Fuel Cells & Electrolyzers",
    featuredIds: fuelCellProducts.slice(0, 6).map(p => p.id),
    description: "Fuel-cell and electrolyzer materials, components, catalysts and electrochemical hardware.",
    productIds: fuelCellProducts.map(p => p.id),
    serviceIds: [], links: [],
  },
  {
    casePrefix: "PFM", hideDescription: true,
    id: "functional-materials", nav: "Functional Materials", name: "Functional Materials",
    description: "MOFs, COFs, functional polymers and related materials. Custom development is assessed against the target structure, application and agreed characterization requirements.",
    featuredIds: functionalMaterialIds,
    productIds: [], serviceIds: functionalMaterialIds, links: [],
  },
  {
    hideDescription: true,
    id: "testing", nav: "Testing", name: "Testing",
    description: "Battery testing and comparative validation coordinated through partner laboratories.",
    featuredIds: testingServiceIds,
    featuredInstrumentIds: ["C24"], instrumentGroups: testingInstrumentGroups,
    productIds: [],
    serviceIds: [...testingServiceIds, "short-stack-testing", "full-stack-testing", "renewable-coupled-testing"],
    links: [],
  },
  {
    hideDescription: true,
    id: "characterization", nav: "Characterization", name: "Characterization",
    description: "JAFORD characterization directory.",
    featuredIds: [],
    featuredInstrumentIds: ["C01", "C02", "C04", "C13", "C14", "C22"], instrumentGroups: characterizationInstrumentGroups,
    productIds: [], serviceIds: characterizationServiceIds, links: [],
  },
  {
    id: "lab-consumables", nav: "Lab Consumables", name: "Lab Consumables",
    description: "Browse laboratory consumables for sample handling, preparation, analysis and routine laboratory work.",
    featuredIds: [], productIds: [], serviceIds: [], links: [],
  },
  {
    hideDescription: true,
    id: "equipment-supplies", nav: "Equipment & Supplies", name: "Equipment & Supplies",
    featuredIds: ["electrochemical-workstation", "vacuum-sealer", "glass-reactor-2000ml", "glass-fiber-1823-047", "nickel-sample-boats", "un050"],
    homeLabels: {"electrochemical-workstation": "Electrochemical Workstation", "vacuum-sealer": "Vacuum sealer", "glass-reactor-2000ml": "Glass reaction assembly", "glass-fiber-1823-047": "Glass Fiber Filter", "nickel-sample-boats": "Nickel sample boats", "un050": "Ultrafiltration membrane"},
    description: "Laboratory equipment, reaction assemblies, filtration media, consumables and accessories.",
    productIds: ["electrochemical-workstation", "vacuum-sealer", "glass-reactor-2000ml", ...products.filter(p => p.category === "lab-supplies" && !["electrochemical-workstation", "vacuum-sealer", "glass-reactor-2000ml"].includes(p.id)).map(p => p.id)], serviceIds: [], links: [],
  },
];
export const listedTechnologies = technologies.filter(isAreaListed);
export const areasForProduct = id => technologies.filter(t => t.productIds.includes(id));
export const areasForService = id => technologies.filter(t => t.serviceIds.includes(id));
export const itemsForArea = area => ({
  products: area.productIds.map(id => products.find(p => p.id === id)).filter(item => !isAreaListed(area) || isProductListed(item)),
  // The direct Testing directory retains its battery services even while
  // unlisted. Independently paused services stay out of that directory.
  services: area.serviceIds.map(id => services.find(s => s.id === id)).filter(item =>
    isServiceListed(item) || (area.id === "testing" && testingServiceIds.includes(item.id)),
  ),
});
export const featuredInstrumentsForArea = area => {
  const instruments = (area.instrumentGroups || []).flatMap(group => group.instruments);
  return (area.featuredInstrumentIds || []).map(id => instruments.find(item => item.id === id));
};

// Homepage selections are always drawn from the category's full directory.
export const featuredItemsForArea = area => {
  if (area.id === "battery-technology") return batteryGroups.map(item => ({kind: "battery-group", item}));
  if (area.id === "lab-consumables") return labConsumableCategories.slice(0, 6).map(item => ({kind: "lab-category", item}));
  return area.featuredIds.map(id => {
    const kind = area.productIds.includes(id) ? "product" : "service";
    const allowed = kind === "product" ? area.productIds : area.serviceIds;
    const item = (kind === "product" ? products : services).find(item => item.id === id);
    if (!allowed.includes(id) || !item) throw new Error(`Invalid featured item ${id} in ${area.id}`);
    return {kind, item};
  }).filter(({kind, item}) => kind === "product" ? isProductListed(item) : isServiceListed(item));
};
