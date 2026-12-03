function photo(name, width, height, alt, mobileHeight) {
  const directory = "images/material-samples";
  const fullSize = { src: `${directory}/${name}.webp`, width, height };
  const variants = mobileHeight
    ? [{ src: `${directory}/${name}-360.webp`, width: 360, height: mobileHeight }, fullSize]
    : [fullSize];
  return { ...fullSize, alt, variants };
}

const specimenPhotos = {
  "high-surface-area-activated-carbon": photo("high-surface-area-activated-carbon", 315, 211, "Micrograph of high-surface-area activated carbon particles"),
  "hierarchically-porous-carbon": photo("hierarchically-porous-carbon", 552, 461, "Cross-section showing the pore structure of hierarchically porous carbon", 301),
  "catalyst-support-carbon": photo("catalyst-support-carbon", 554, 514, "Micrograph of porous carbon used as a catalyst support", 334),
  "sodium-ion-hard-carbon": photo("sodium-ion-hard-carbon", 563, 490, "Micrograph of sodium-ion hard carbon particles", 313),
  "JF-RC-204": photo("jf-rc-204", 399, 275, "Electron micrograph of JF-RC-204 hard carbon particles with a 10 µm scale bar"),
  "JF-RC-205": photo("jf-rc-205", 392, 294, "Electron micrograph of JF-RC-205 hard carbon particles with a 10 µm scale bar"),
  "JF-RC-206": photo("jf-rc-206", 397, 291, "Electron micrograph of JF-RC-206 hard carbon particles with a 10 µm scale bar"),
  "carbon-spheres": photo("carbon-spheres", 720, 683, "Micrograph showing spherical carbon particles", 341),
  "carbon-nanotubes": photo("carbon-nanotubes", 481, 417, "Micrograph showing intersecting multiwall carbon nanotubes", 312),
  "carbon-nanotube-films": photo("carbon-nanotube-films", 720, 649, "Sheet of carbon nanotube film held at one edge with tweezers", 325),
  "carbon-aerogel": photo("carbon-aerogel", 257, 227, "Micrograph showing the open structure of a carbon aerogel"),
  "coconut-shell-activated-carbon": photo("coconut-shell-activated-carbon", 441, 432, "Granular activated carbon displayed in a coconut shell"),
  "JF-RC-224": photo("jf-rc-224", 307, 230, "A pile of coal-based activated carbon"),
  "JF-RC-226": photo("jf-rc-226", 345, 280, "Close-up of nut-shell activated carbon granules"),
  "JF-RC-227": photo("jf-rc-227", 218, 238, "Structured blocks of honeycomb activated carbon"),
  "JF-RC-228": photo("jf-rc-228", 720, 720, "Columnar activated carbon pellets", 360),
  "JF-RC-229": photo("jf-rc-229", 293, 219, "Granular activated carbon for water treatment"),
  "silver-loaded-activated-carbon": photo("silver-loaded-activated-carbon", 168, 177, "Micrograph of porous silver-loaded activated carbon"),
  "high-wettability-current-collector-foil": photo("high-wettability-current-collector-foil", 495, 232, "Surface-treated aluminum current collector foil passing over a roller", 169),
  "JF-CC-305": photo("jf-cc-305", 142, 150, "Textured copper current collector foil roll"),
  "JF-CC-306": photo("jf-cc-306", 148, 151, "Carbon-coated textured aluminum current collector foil roll"),
  "JF-CC-307": photo("jf-cc-307", 63, 149, "Carbon-coated aluminum current collector foil roll"),
  "JF-CC-310": photo("jf-cc-310", 335, 380, "Surface appearance of ultrathin porous aluminum foam foil"),
  "JF-CC-311": photo("jf-cc-311", 333, 378, "Surface appearance of ultrathin porous copper foam foil"),
  "alternative-metal-current-collector-foils": photo("alternative-metal-current-collector-foils", 128, 137, "Bare and carbon-coated stainless steel foil samples"),
};

export const materialPhotos = {
  ...specimenPhotos,
  "industrial-activated-carbon": specimenPhotos["JF-RC-228"],
  "textured-current-collector-foils": specimenPhotos["JF-CC-305"],
  "porous-current-collector-foils": specimenPhotos["JF-CC-310"],
};
