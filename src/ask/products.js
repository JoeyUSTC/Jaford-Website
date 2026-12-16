import { batteryGroups } from "../battery-directory.js";
import { gradeDisplayName, referencePath, sectionEntries } from "../battery-records.js";
import { materialCollections } from "../research-materials.js";
import { siteURL } from "../urls.js";

// Only the site's own published records can supply product names and destinations.
let names;
function publicNames() {
  const entries = new Map();
  for (const families of Object.values(materialCollections)) {
    for (const family of families) {
      for (const grade of family.grades) entries.set(grade.ref, gradeDisplayName(family, grade));
    }
  }
  for (const group of batteryGroups) {
    for (const section of group.sections) {
      for (const { ref, name } of sectionEntries(section)) entries.set(ref, name);
    }
  }
  return entries;
}

export function productLinks(refs) {
  names ??= publicNames();
  const links = [];
  for (const ref of new Set(refs)) {
    const path = referencePath(ref);
    const name = names.get(ref);
    if (path && name) links.push({ ref, name, href: siteURL(path) + "#" + ref });
  }
  return links;
}
