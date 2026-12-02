import { technologies } from "./technologies.js";

// Keep published URLs independent of display labels and catalog revisions.
const slugs = {
  C01: "powder-x-ray-diffractometer",
  C02: "nuclear-magnetic-resonance-spectrometer",
  C03: "gas-chromatograph",
  C04: "gas-chromatograph-mass-spectrometer",
  C05: "high-performance-liquid-chromatograph",
  C06: "triple-quadrupole-lc-ms-ms",
  C07: "lc-qtof-mass-spectrometer",
  C08: "ion-chromatograph",
  C09: "capillary-electrophoresis-instrument",
  C10: "fiber-coupled-raman-analyzer",
  C11: "fluorescence-spectrophotometer",
  C12: "uv-visible-spectrophotometer",
  C13: "fourier-transform-infrared-spectrometer",
  C14: "icp-mass-spectrometer",
  C15: "icp-optical-emission-spectrometer",
  C16: "isothermal-titration-calorimeter",
  C17: "differential-scanning-calorimeter",
  C18: "simultaneous-thermal-analyzer",
  C19: "simultaneous-tga-dsc-analyzer",
  C20: "scanning-electrochemical-microscope",
  C21: "atomic-force-microscope",
  C22: "field-emission-scanning-electron-microscope",
  C23: "ion-analyzer",
  C24: "electrochemical-workstation",
  C25: "solid-surface-zeta-potential-analyzer",
  C26: "near-ambient-pressure-x-ray-photoelectron-spectrometer",
  C27: "nano-flow-cytometer",
  C28: "microtome-for-thin-sections",
};

export function instrumentPath(id) {
  if (!Object.hasOwn(slugs, id)) throw new Error(`Unknown instrument ${id}`);
  return `/instruments/${slugs[id]}`;
}

export const instrumentDirectory = technologies.flatMap(area =>
  (area.instrumentGroups || []).flatMap(group =>
    group.instruments.map(item => ({ path: instrumentPath(item.id), item, area, group })),
  ),
);

const routesByPath = new Map(instrumentDirectory.map(entry => [entry.path, entry]));
export const instrumentFromPath = path => routesByPath.get(path);
