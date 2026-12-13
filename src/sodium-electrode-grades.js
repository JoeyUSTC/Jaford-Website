// Each reported value is paired with the corresponding brochure reference, in the same units.
// The particle-size rows have no printed unit in the supplied tables.
const cathodeFields = [
  "Particle size, D10 (µm)", "Particle size, D50 (µm)", "Particle size, D99 (µm)",
  "Specific surface area (m²/g)", "Powder compact density, 3 t (g/cm³)", "Electrode compact density (g/cm³)",
  "Carbon content (%)", "Charge capacity at 0.2C, 2.0–3.6 V (mAh/g)", "Discharge capacity at 0.2C, 2.0–3.6 V (mAh/g)",
  "Initial efficiency (%)", "Capacity at 1C relative to 0.2C (%)", "Capacity at 5C relative to 0.2C (%)",
];
function rows(fields, values, limits, verifiedParticleSize = true) {
  return fields.flatMap((label, i) => {
    if (i < 3 && !verifiedParticleSize) return [];
    const unit = label.match(/ \(([^)]+)\)$/)?.[1];
    const suffix = unit && unit !== "%" ? " " + unit : unit || "";
    const parameter = unit ? label.slice(0, -unit.length - 3) : label;
    return [[parameter, `${values[i]}${suffix} (ref. ${limits[i]}${suffix})`]];
  });
}
function cathode(verifiedParticleSize, name, features, values, limits) {
  return {name, specs: Object.fromEntries([["Particle engineering", features], ...rows(cathodeFields, values, limits, verifiedParticleSize)])};
}
export const nfppGrades = [
  cathode(false, "High-rate NFPP · JF-CP-101", "Nanoscale primary particles, porous nanostructure and multiple carbon coatings",
    ["1.60","5.40","14.20","9.74","1.97","2.00","1.75","113.00","101.00","90.00","98.00","90.00"],
    ["≤2.0","≤6.0","≤20.0","≤12.0","2.00 ± 0.10","2.00 ± 0.10","1.80 ± 0.20","≥108.0","≥95.0","≥87.0","≥97.0","≥87.0"]),
  cathode(false, "Start-stop NFPP · JF-CP-102", "Surface and interface engineering, composite carbon sources and particle-size control",
    ["1.19","5.32","15.81","9.67","1.98","2.05","1.95","113.00","101.00","90.00","99.00","97.00"],
    ["≤2.0","≤6.0","≤20.0","≤12.0","2.00 ± 0.10","2.10 ± 0.10","1.90 ± 0.20","≥108.0","≥95.0","≥87.0","≥97.0","≥95.0"]),
  cathode(true, "Mobility and storage NFPP · JF-CP-103", "Particle-size engineering and reduced carbon content",
    ["0.82","3.99","18.19","9.32","1.99","2.25","1.32","113.00","101.00","90.00","97.00","85.00"],
    ["≤1.5","≤6.0","≤25.0","≤12.0","2.00 ± 0.10","2.20 ± 0.10","1.30 ± 0.20","≥108.0","≥95.0","≥87.0","≥95.0","≥83.0"]),
  cathode(true, "Storage NFPP, graded particles · JF-CP-104", "Bimodal particle-size distribution, reduced carbon content and reduced porosity",
    ["1.10","4.30","20.10","6.90","2.21","2.25","1.62","113.00","101.00","90.00","96.00","85.00"],
    ["≤1.5","≤6.0","≤25.0","≤10.0","2.20 ± 0.10","2.30 ± 0.10","1.70 ± 0.15","≥108.0","≥95.0","≥87.0","≥95.0","≥82.0"]),
];
const hardCarbonFields = [
  ...cathodeFields.slice(0, 5), "Ash content (%)", "pH", "Moisture (ppm)", "Charge capacity at 0.1C (mAh/g)", "Initial coulombic efficiency (%)",
];
export const biomassGrades = [
  {ref:"JF-RC-234", kind:"model", variant:"Biomass hard carbon · small traction cells", specs:rows(hardCarbonFields,
    ["2.10","6.30","16.30","4.20","0.96","1.05","10.20","300.00","280.00","91.50"],
    ["≤3.0","≤7.0","≤20.0","≤10.0","0.96 ± 0.10","≤1.5","≤11.0","≤1000",">275","≥91"])},
  {ref:"JF-RC-235", kind:"model", variant:"Biomass hard carbon · energy storage", specs:rows(hardCarbonFields,
    ["2.30","4.50","13.30","3.80","0.92","0.05","7.50","100.00","295.00","92.50"],
    ["≤3.0","≤6.0","≤20.0","≤6.0","0.92 ± 0.10","≤0.2","≤8.5","≤1000",">290","≥91"])},
];

export const electrodeFigures = Object.fromEntries([
  ...nfppGrades.map((grade, i) => [grade.name, "jf-cp-" + (101+i), "0.2C · 1C = 129 mA/g", 120]),
  ...biomassGrades.map(grade => [grade.ref, grade.ref.toLowerCase(), "0.1C", 320]),
].map(([key, slug, rate, end]) => [key, {
  width:500, height:334, src:"images/electrode-measurements/" + slug + ".svg",
  xAxis:"Specific capacity", xUnit:"mAh/g", xScale:"linear", xDomain:[0,end],
  xTicks:end === 120 ? [0,30,60,90,120] : [0,100,200,300], yAxis:"Voltage vs. Na/Na⁺",
  alt:"Charge and discharge voltage profiles plotted against specific capacity at " + rate.split(" · ")[0] + ".",
  caption:rate + " · Approximate traces digitized from the reported electrode measurement.",
}]));
