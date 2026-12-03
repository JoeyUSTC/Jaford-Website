const product = (id) => ({type: "product", id});
const material = (key) => ({type: "material", key});

const separatorVariants = [320, 640].map(width => ({
  src: `images/battery-groups/battery-separators-${width}.webp`,
  width,
  height: width,
}));

export const batterySectionImages = {
  "carbon-materials": material("sodium-ion-hard-carbon"),
  "cathode-powders": product("nfpp-powder"),
  "anode-powders": product("cvd-silicon-carbon"),
  binders: product("al-3001a"),
  "current-collectors": material("JF-CC-305"),
  "sodium-ion-electrolytes": product("nfm-electrolyte"),
  "model-specific-electrolytes": product("qms029d"),
  "separator-requirements": {
    type: "asset",
    ...separatorVariants.at(-1),
    alt: "Representative battery separator film roll and cut sheets — illustration",
    variants: separatorVariants,
  },
  "cathode-sheets": product("nfpp-electrode"),
  "anode-sheets": product("rd-coating"),
  "dry-pouch-cells": product("research-pouch-cells"),
  "filled-pouch-cells": product("research-pouch-cells"),
  "prismatic-cells": product("eve-lf100la"),
};
