// Retain unlisted records, artwork, PDFs and direct routes.
const pausedAreas = new Set(["fuel-cells-electrolyzers", "equipment-supplies", "testing"]);
export const testingServiceIds = ["li-ion-solid-state-testing", "pouch-cell-testing", "battery-testing"];
export const characterizationServiceIds = [
  "material-characterization", "sem-tem-characterization", "spectroscopy-characterization",
  "xrd-characterization", "surface-area-characterization", "thermal-characterization",
];
const pausedServices = new Set([
  "stack-testing", "short-stack-testing", "full-stack-testing", "renewable-coupled-testing",
  ...characterizationServiceIds,
]);
export const isAreaListed = area => !pausedAreas.has(area.id);
export const isProductCategoryListed = id => !pausedAreas.has(id === "lab-supplies" ? "equipment-supplies" : id);
export const isProductListed = product => isProductCategoryListed(product.category);
export const isServiceListed = service => !pausedServices.has(service.id) &&
  (isAreaListed({id: "testing"}) || !testingServiceIds.includes(service.id));
