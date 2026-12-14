import { specificationRows } from "./grade-specifications.js";

const particleSizes = ["Particle size, D10 (µm)", "Particle size, D50 (µm)", "Particle size, D90 (µm)"];
const siliconFields = [
  ...particleSizes, "Tap density (g/cm³)", "Specific surface area (m²/g)",
  "Reversible capacity at 1.5 V (mAh/g)", "Initial coulombic efficiency at 1.5 V (%)",
  "Reversible capacity at 0.8 V (mAh/g)", "Initial coulombic efficiency at 0.8 V (%)",
];
export const siliconCarbonGrades = [
  {
    name: "Spherical, secondary carbon coating",
    specs: { "Morphology / coating": "Spherical; secondary carbon coating", "Material system": "Silicon-carbon composite", Application: "Battery anode research" },
  },
  {
    name: "Li-ion · D50 9.0 µm",
    webOnly: true,
    specs: {
      "Test cell": "CR2032 half-cell",
      ...Object.fromEntries(specificationRows(siliconFields,
        ["5.5", "9.0", "14.0", "0.9", "2.5", "1900", "93.0", "1750", "85.0"],
        ["6.0 ± 2.0", "9.0 ± 2.0", "14.0 ± 2.0", "0.9 ± 0.1", "≤3.5", "≥1800", "≥90", "≥1600", "≥80"])),
    },
  },
];

const hardCarbonFields = [
  "Specific capacity above 0 V (mAh/g)", "Initial coulombic efficiency (%)",
  ...particleSizes, "Particle size, D100 (µm)", "Ash content (%)", "Moisture (%)",
  "Tap density (g/cm³)", "Specific surface area, BET (m²/g)",
];
export const sodiumHardCarbonGrades = [
  {
    ref: "JF-RC-236", kind: "model", variant: "Sodium-ion hard carbon · ≥325 mAh/g",
    specs: specificationRows(hardCarbonFields,
      ["326.3", "90.94", "2.07", "5.05", "9.33", "18.53", "0.25", "0.34", "0.59", "6.58"],
      ["≥325", "≥88", "1.0–3.0", "4.0–6.0", "7.0–12.0", "≤45.0", "≤0.5", "≤0.6", "≥0.50", "≤10.0"]),
  },
  {
    ref: "JF-RC-237", kind: "model", variant: "Sodium-ion hard carbon · ≥345 mAh/g",
    specs: specificationRows(hardCarbonFields,
      ["365.7", "90.7", "2.01", "5.03", "9.68", "18.55", "0.21", "0.17", "0.58", "7.46"],
      ["≥345", "≥88", "1.0–3.0", "4.0–6.0", "8.0–14.0", "≤45.0", "≤0.95", "≤0.5", "≥0.5", "≤12.0"]),
  },
];

function profile(ref, xTicks, yAxis, alt) {
  return {
    width: 500, height: 334, src: `images/electrode-measurements/${ref.toLowerCase()}.svg`,
    xAxis: "Specific capacity", xUnit: "mAh/g", xScale: "linear",
    xDomain: [0, xTicks.at(-1)], xTicks, yAxis, alt,
  };
}
export const anodeFigures = {
  "JF-AP-102": profile("JF-AP-102", [0, 600, 1200, 1800, 2100], "Voltage vs. Li/Li⁺", "First-cycle voltage profiles of the silicon–carbon half-cell."),
  "JF-RC-236": profile("JF-RC-236", [0, 90, 180, 270, 360], "Voltage", "Half-cell charge and discharge profiles for JF-RC-236."),
  "JF-RC-237": profile("JF-RC-237", [0, 100, 200, 300, 400], "Voltage", "Half-cell charge and discharge profiles for JF-RC-237."),
};
