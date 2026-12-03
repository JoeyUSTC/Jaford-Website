const product = id => ({ product: id });
const illustration = (id, alt, directory = "battery-sections") => ({ base: `images/${directory}/${id}`, alt });

export const batterySectionImages = {
  "carbon-materials": illustration("carbon-materials", "Porous carbon granules in a sample dish"),
  "cathode-powders": product("nfpp-powder"),
  "anode-powders": product("cvd-silicon-carbon"),
  binders: product("al-3001a"),
  "current-collectors": illustration("current-collectors", "Copper and aluminum current collector foils"),
  "sodium-ion-electrolytes": product("nfm-electrolyte"),
  "model-specific-electrolytes": illustration("model-specific-electrolytes", "Capped electrolyte sample vials"),
  "separator-requirements": illustration("battery-separators", "Battery separator film roll and cut sheets", "battery-groups"),
  "cathode-sheets": product("nfpp-electrode"),
  "anode-sheets": illustration("anode-sheets", "Coated anode sheets with an exposed copper foil edge"),
  "dry-pouch-cells": illustration("dry-pouch-cells", "Pouch envelope and dry electrode stack"),
  "filled-pouch-cells": product("research-pouch-cells"),
  "prismatic-cells": product("eve-lf100la"),
};
