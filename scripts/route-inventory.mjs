import { products, retiredProducts, services, productAliases, serviceAliases } from "../src/catalog.js";
import { cases, unnumberedCases, caseAliases } from "../src/cases.js";
import { resolveRoute } from "../src/routes.js";
import { technologies, areaAliases } from "../src/technologies.js";
import { batteryGroups } from "../src/battery-directory.js";
import { batteryGroupPath, publicPath, movedPaths } from "../src/url-paths.js";
import { instrumentDirectory } from "../src/instrument-directory.js";

// Publishing needs the full inventory. In the browser, resolve only the requested route.
const canonicalRoutes = [
  "/", "/contact", "/products", "/services", "/cases",
  ...technologies.map(area => `/technologies/${area.id}`),
  ...batteryGroups.map(group => batteryGroupPath(group.id)),
  ...products.map(product => `/products/${product.id}`),
  ...services.map(service => `/services/${service.id}`),
  ...instrumentDirectory.map(entry => entry.path),
  ...cases.map(item => `/cases/${item.id}`),
].map(publicPath);

export const publicRoutes = [];
const unlistedRoutes = [];
for (const route of canonicalRoutes) {
  const page = resolveRoute(route);
  if (page.indexable && page.path === route) publicRoutes.push(route);
  else unlistedRoutes.push(route);
}

export const compatibilityRoutes = [
  ...unlistedRoutes,
  "/technologies",
  ...Object.keys(movedPaths),
  ...Object.keys(areaAliases).map(id => `/technologies/${id}`),
  ...Object.keys(productAliases).map(id => `/products/${id}`),
  ...Object.keys(serviceAliases).map(id => `/services/${id}`),
  ...Object.keys(caseAliases).map(id => `/cases/${id}`),
  ...retiredProducts.map(product => `/products/${product.id}`),
  ...unnumberedCases.map(item => `/cases/${item.id}`),
];
