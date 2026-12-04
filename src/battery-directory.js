import { materialCollections } from "./research-materials.js";
import { nfppGrades } from "./sodium-electrode-grades.js";


// Option names identify the existing model-specific specification records.
export const batteryGroups = [
  {
    id: "electrode-materials",
    name: "Electrode Materials",
    description: "Carbon materials, active powders, binders and current collectors for electrode development.",
    alt: "Electrode powders and copper foil in a sample dish",
    sections: [
      {
        id: "carbon-materials",
        name: "Carbon Materials",
        art: "carbon-materials",
        products: ["spherical-porous-carbon"],
        groupFamilies: true,
        productGroups: {"spherical-porous-carbon": "Porous Carbons"},
        related: {anchor: "anode-powders", label: "Hard carbon anode powders"},
        collection: "research-carbons",
        families: [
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
        art: "cathode-powders",
        variantFamily: {group: "Polyanionic Cathodes", name: "NFPP Cathode Powders", id: "nfpp-powder"},
        variants: [
          { name: "NFPP", product: "nfpp-powder", option: "NFPP" },
          { name: "Rate-oriented NFPP", product: "nfpp-powder", option: "Rate-oriented NFPP" },
          ...nfppGrades.map(({name}) => ({name, product: "nfpp-powder", option: name})),
        ],
      },
      {
        id: "anode-powders",
        name: "Anode Powders",
        description: "CVD silicon–carbon composite powder for anode research, with a spherical morphology and secondary carbon coating.",
        art: "anode-powders",
        products: ["cvd-silicon-carbon", "hard-carbon"],
        groupFamilies: true,
        productGroups: {"cvd-silicon-carbon": "Silicon–Carbon", "hard-carbon": "Hard Carbon"},
        collection: "research-carbons",
        families: ["sodium-ion-hard-carbon"],
      },
      {
        id: "binders",
        name: "Binders",
        description: "Binders for electrode formulation, including a styrene-butadiene rubber binder for negative electrodes.",
        art: "binders",
        variantFamily: {group: "Electrode Formulation", name: "Electrode Binders", id: "electrode-binders"},
        variants: [
          { name: "AL-3001A SBR binder", product: "battery-binders", option: "AL-3001A" },
          { name: "JONE-174 binder", product: "battery-binders", option: "JONE-174" },
        ],
      },
      {
        id: "current-collectors",
        name: "Current Collectors",
        art: "current-collectors",
        groupFamilies: true,
        collection: "current-collectors",
        families: [
          "alternative-metal-current-collector-foils", "composite-current-collector-foils",
          "porous-current-collector-foils",
          "textured-current-collector-foils", "high-wettability-current-collector-foil",
          "carbon-coated-current-collector-foils", "plated-current-collector-foils",
          "dry-electrode-current-collectors", "functional-current-collector-surfaces",
        ],
        related: {page: "electrode-sheets", anchor: "electrode-sheet-surface-finishes", label: "Electrode sheet surface finishes"},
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
        description: "Formulation and cell compatibility are confirmed by model.",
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
        description: "For a coating trial, specify the anode material, current collector, target mass loading, coating sides and sheet dimensions.",
        art: "anode-sheets",
        service: "electrode-processing",
        enquiryOnly: true,
      },
      {
        id: "sheet-finishes", name: "Surface Finishes", art: "sheet-finishes",
        collection: "current-collectors", families: ["electrode-sheet-surface-finishes"],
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
        art: "dry-pouch-cells",
        variants: [
          { name: "Sodium-ion dry pouch cell", product: "research-pouch-cells", option: "Sodium-ion — dry cell" },
          { name: "Lithium-ion dry pouch cell", product: "research-pouch-cells", option: "Lithium-ion — dry cell" },
        ],
      },
      {
        id: "filled-pouch-cells",
        name: "Filled and Formed Pouch Cells",
        art: "filled-pouch-cells",
        variants: [
          { name: "Sodium-ion filled and formed pouch cell", product: "research-pouch-cells", option: "Sodium-ion — filled and formed" },
          { name: "Lithium-ion filled and formed pouch cell", product: "research-pouch-cells", option: "Lithium-ion — filled and formed" },
        ],
      },
      {
        id: "prismatic-cells",
        name: "Prismatic Cells",
        art: "prismatic-cells",
        products: ["eve-lf100la"],
      },
    ],
  },
];

// Preserve bookmarks from when these sheet finishes were listed as collectors.
const sheetFinishes = materialCollections["current-collectors"].find(family => family.slug === "electrode-sheet-surface-finishes");
export const movedSheetAnchors = new Set([sheetFinishes.slug, ...sheetFinishes.grades.map(grade => grade.ref)]);
