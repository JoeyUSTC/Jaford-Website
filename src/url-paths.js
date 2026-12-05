// Public address policy is separate from stable catalog IDs/PDF identities.
export const batteryGroupPath = id => `/battery-technology/${id}`;

export const categorySlugs = [
  "custom-rd", "battery-technology", "fuel-cells-electrolyzers",
  "functional-materials", "testing", "characterization", "lab-consumables", "equipment-supplies",
];
const canonicalPaths = Object.fromEntries([
  ...categorySlugs.map(slug => [`/technologies/${slug}`, `/${slug}`]),
  ["/products/glass-fiber-1823-047", "/products/glass-fiber-filter"],
  ["/services/polymer-resin-synthesis", "/services/molecule-polymer-synthesis"],
]);
export const movedPaths = { ...canonicalPaths, "/testing-characterization": "/testing" };
const internalPaths = Object.fromEntries(Object.entries(canonicalPaths).map(([oldPath,newPath])=>[newPath,oldPath]));
export const publicPath = path => movedPaths[path] || path;
export const internalPath = path => internalPaths[publicPath(path)] || path;
