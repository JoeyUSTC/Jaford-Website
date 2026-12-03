import { materialCollections } from "./research-materials.js";

// Option names identify the existing model-specific specification records.
export const batteryGroups = [
  {
    id: "electrode-materials",
    name: "Electrode Materials",
    description: "Carbon materials, active powders, binders and current collectors for electrode development.",
    alt: "Electrode material powders in a glass vial, a sample dish and a small pile",
    sections: [
      {
        id: "carbon-materials",
        name: "Carbon Materials",
        description: "Compare sodium-ion hard carbon, hosts for silicon deposition and carbons for capacitor electrodes. Explore other research carbons by pore structure, particle shape or physical form.",
        art: "carbon-materials",
        products: ["hard-carbon", "spherical-porous-carbon"],
        collection: "research-carbons",
        families: [
          "sodium-ion-hard-carbon",
          "supercapacitor-activated-carbon",
          "high-surface-area-activated-carbon",
          "hierarchically-porous-carbon",
          "mesoporous-carbon",
          "custom-porous-carbon",
          "carbon-nanotubes",
          "carbon-nanotube-films",
          "carbon-spheres",
          "graphene",
          "carbon-aerogel",
          "catalyst-support-carbon",
        ],
      },
      {
        id: "cathode-powders",
        name: "Cathode Powders",
        description: "NFPP powders for sodium-ion cathode research, including a rate-oriented grade.",
        art: "cathode-powders",
        variants: [
          { name: "NFPP", product: "nfpp-powder", option: "NFPP" },
          { name: "Rate-oriented NFPP", product: "nfpp-powder", option: "Rate-oriented NFPP" },
        ],
      },
      {
        id: "anode-powders",
        name: "Anode Powders",
        description: "CVD silicon–carbon composite powder for anode research, with a spherical morphology and secondary carbon coating.",
        art: "anode-powders",
        products: ["cvd-silicon-carbon"],
        related: { section: "carbon-materials", anchor: "sodium-ion-hard-carbon", label: "Hard carbon grades" },
      },
      {
        id: "binders",
        name: "Binders",
        description: "Binders for electrode formulation, including a styrene-butadiene rubber binder for negative electrodes.",
        art: "binders",
        variants: [
          { name: "AL-3001A SBR binder", product: "battery-binders", option: "AL-3001A" },
          { name: "JONE-174 binder", product: "battery-binders", option: "JONE-174" },
        ],
      },
      {
        id: "current-collectors",
        name: "Current Collectors",
        description: "Compare copper, aluminum and other metal collectors by substrate, coating and structure. Related processing options include surface finishes for electrode sheets.",
        art: "current-collectors",
        collection: "current-collectors",
        families: materialCollections["current-collectors"].map(family => family.slug),
      },
    ],
  },
  {
    id: "electrolytes",
    name: "Electrolytes",
    description: "Explore an electrolyte for NFM sodium-ion systems and two additional battery research electrolytes identified by model.",
    alt: "Laboratory electrolyte sample",
    sections: [
      {
        id: "sodium-ion-electrolytes",
        name: "Sodium-Ion Electrolytes",
        description: "For research cells using NFM sodium-ion cathodes.",
        art: "sodium-ion-electrolytes",
        variants: [
          { name: "NFM-compatible electrolyte", product: "electrolyte", option: "NFM-compatible" },
        ],
      },
      {
        id: "model-specific-electrolytes",
        name: "Model-Specific Electrolytes",
        description: "Quote the model code to confirm the formulation and compatibility with your cell.",
        art: "model-specific-electrolytes",
        variants: [
          { name: "QMS029D", product: "electrolyte", option: "QMS029D" },
          { name: "XYSS-DGHYKJ118", product: "electrolyte", option: "XYSS-DGHYKJ118" },
        ],
      },
    ],
  },
  {
    id: "battery-separators",
    name: "Battery Separators",
    description: "Discuss separator requirements for your research cell.",
    alt: "Representative battery separator film",
    sections: [
      {
        id: "separator-requirements",
        name: "Separator Selection",
        enquiryItem: "Separators",
        description: "Include your cell chemistry, electrode dimensions and electrolyte when enquiring.",
        art: "separator-requirements",
        enquiryOnly: true,
      },
    ],
  },
  {
    id: "electrode-sheets",
    name: "Electrode Sheets",
    description: "NFPP and P2 cathode sheets for sodium-ion research, and project-specific coating for anode sheets.",
    alt: "Coated research electrode sheets",
    sections: [
      {
        id: "cathode-sheets",
        name: "Cathode Sheets",
        description: "Single-sided or double-sided NFPP cathodes and double-sided P2 cut sheets for sodium-ion research.",
        art: "cathode-sheets",
        variants: [
          { name: "Single-sided NFPP sheet", product: "cathode-electrodes", option: "NFPP — Single-sided" },
          { name: "Double-sided NFPP sheet", product: "cathode-electrodes", option: "NFPP — Double-sided" },
          { name: "Double-sided P2 sheet", product: "cathode-electrodes", option: "P2 — 7.5 × 5.4 cm, double-sided" },
        ],
      },
      {
        id: "anode-sheets",
        name: "Anode Sheets",
        description: "Discuss a coating trial for your anode formulation, including hard carbon. Specify the current collector, target mass loading, coating sides and sheet dimensions for project assessment.",
        art: "anode-sheets",
        service: "electrode-processing",
        enquiryOnly: true,
      },
    ],
  },
  {
    id: "battery-cells",
    name: "Battery Cells",
    description: "Dry and electrolyte-filled research pouch cells, plus a prismatic lithium iron phosphate cell.",
    alt: "Representative research pouch cell and prismatic cell",
    sections: [
      {
        id: "dry-pouch-cells",
        name: "Dry Pouch Cells",
        description: "Dry sodium-ion and lithium-ion pouch cells for research teams working with their own electrolyte.",
        art: "dry-pouch-cells",
        variants: [
          { name: "Sodium-ion dry pouch cell", product: "research-pouch-cells", option: "Sodium-ion — dry cell" },
          { name: "Lithium-ion dry pouch cell", product: "research-pouch-cells", option: "Lithium-ion — dry cell" },
        ],
      },
      {
        id: "filled-pouch-cells",
        name: "Filled and Formed Pouch Cells",
        description: "Sodium-ion and lithium-ion research pouch cells supplied after electrolyte filling and formation.",
        art: "filled-pouch-cells",
        variants: [
          { name: "Sodium-ion filled and formed pouch cell", product: "research-pouch-cells", option: "Sodium-ion — filled and formed" },
          { name: "Lithium-ion filled and formed pouch cell", product: "research-pouch-cells", option: "Lithium-ion — filled and formed" },
        ],
      },
      {
        id: "prismatic-cells",
        name: "Prismatic Cells",
        description: "EVE LF100LA prismatic lithium iron phosphate cell.",
        art: "prismatic-cells",
        products: ["eve-lf100la"],
      },
    ],
  },
];
