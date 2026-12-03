import { home, contactPage, productCatalog, serviceCatalog, caseCatalog, technologyDetail, batteryGroupDetail, productDetail, serviceDetail, caseDetail, instrumentDetailPage, notFound } from "./pages.js";
import { ownerInsightsPage } from "./analytics.js";

export function renderPage(page) {
  switch (page.type) {
    case "home": return home();
    case "contact": return contactPage();
    case "products": return productCatalog(page.params);
    case "services": return serviceCatalog();
    case "cases": return caseCatalog();
    case "technology": return technologyDetail(page.area);
    case "battery-group": return batteryGroupDetail(page.item);
    case "product": return productDetail(page.item, page.area.id, page.params);
    case "service": return serviceDetail(page.item, page.area.id);
    case "instrument": return instrumentDetailPage(page);
    case "case": return caseDetail(page.item);
    case "owner": return ownerInsightsPage();
    default: return notFound();
  }
}
