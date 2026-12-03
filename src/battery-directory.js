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
        products: ["nfpp-powder"],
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
        products: ["battery-binders"],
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
        description: "Electrolyte for use with NFM sodium-ion cathodes.",
        art: "sodium-ion-electrolytes",
        variants: [
          { name: "NFM-compatible electrolyte", product: "electrolyte", option: "NFM-compatible", description: "For sodium-ion cell development using NFM cathodes." },
        ],
      },
      {
        id: "model-specific-electrolytes",
        name: "Model-Specific Electrolytes",
        description: "Select a research electrolyte by its existing model code. Cell compatibility and formulation require confirmation for each model.",
        art: "model-specific-electrolytes",
        variants: [
          { name: "QMS029D", product: "electrolyte", option: "QMS029D", description: "Battery research electrolyte." },
          { name: "XYSS-DGHYKJ118", product: "electrolyte", option: "XYSS-DGHYKJ118", description: "Battery research electrolyte." },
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
        name: "Separator Requirements",
        description: "Discuss the cell chemistry, electrode dimensions and electrolyte you plan to use when enquiring about a separator.",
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
          { name: "Single-sided NFPP sheet", product: "cathode-electrodes", option: "NFPP — Single-sided", description: "NFPP cathode coating on one side of the sheet." },
          { name: "Double-sided NFPP sheet", product: "cathode-electrodes", option: "NFPP — Double-sided", description: "NFPP cathode coating on both sides of the sheet." },
          { name: "Double-sided P2 sheet", product: "cathode-electrodes", option: "P2 — 7.5 × 5.4 cm, double-sided", description: "A 7.5 × 5.4 cm cut sheet for sodium-ion cathode research." },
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
          { name: "Sodium-ion dry pouch cell", product: "research-pouch-cells", option: "Sodium-ion — dry cell", description: "Sodium-ion research pouch cell supplied without electrolyte." },
          { name: "Lithium-ion dry pouch cell", product: "research-pouch-cells", option: "Lithium-ion — dry cell", description: "Lithium-ion research pouch cell supplied without electrolyte." },
        ],
      },
      {
        id: "filled-pouch-cells",
        name: "Filled and Formed Pouch Cells",
        description: "Sodium-ion and lithium-ion research pouch cells supplied after electrolyte filling and formation.",
        art: "filled-pouch-cells",
        variants: [
          { name: "Sodium-ion filled and formed pouch cell", product: "research-pouch-cells", option: "Sodium-ion — filled and formed", description: "Electrolyte-filled sodium-ion cell that has undergone formation." },
          { name: "Lithium-ion filled and formed pouch cell", product: "research-pouch-cells", option: "Lithium-ion — filled and formed", description: "Electrolyte-filled lithium-ion cell that has undergone formation." },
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
