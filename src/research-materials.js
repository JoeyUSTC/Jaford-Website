// Customer-facing material families, references and specifications.
export const materialCollections = {
  "research-carbons": [
    {
      slug: "supercapacitor-activated-carbon",
      name: "Supercapacitor Activated Carbon",
      group: "Porous Carbons",
      summary: "Activated carbon for supercapacitor electrodes. The four grades differ in specific capacitance in organic electrolyte, surface area and particle size.",
      grades: [
        {
          ref: "JF-RC-103",
          variant: "1,750–1,950 m²/g grade",
          summary: "",
          specs: [
            ["Specific capacitance in organic electrolyte", ">135 F/g"],
            ["Specific surface area", "1,750–1,950 m²/g"],
            ["Median particle size (D50)", "7–8 µm"],
            ["pH", "7.1"],
            ["Iron content", "<30 ppm"],
            ["Ash content", "<0.15%"],
            ["Moisture content", "<1.5%"],
          ],
        },
        {
          ref: "JF-RC-104",
          variant: "1,950–2,320 m²/g grade",
          summary: "",
          specs: [
            ["Specific capacitance in organic electrolyte", ">140 F/g"],
            ["Specific surface area", "1,950–2,320 m²/g"],
            ["Median particle size (D50)", "8–9 µm"],
            ["pH", "7.1"],
            ["Iron content", "<30 ppm"],
            ["Ash content", "<0.2%"],
            ["Moisture content", "<1.5%"],
          ],
        },
        {
          ref: "JF-RC-105",
          variant: "1,800–2,000 m²/g grade",
          summary: "",
          specs: [
            ["Specific capacitance in organic electrolyte", ">130 F/g"],
            ["Specific surface area", "1,800–2,000 m²/g"],
            ["Median particle size (D50)", "5–8 µm"],
            ["pH", "7.1"],
            ["Iron content", "<40 ppm"],
            ["Ash content", "<0.3%"],
            ["Moisture content", "<1.0%"],
          ],
        },
        {
          ref: "JF-RC-106",
          variant: "2,400–2,600 m²/g grade",
          summary: "",
          specs: [
            ["Specific capacitance in organic electrolyte", ">140 F/g"],
            ["Specific surface area", "2,400–2,600 m²/g"],
            ["Median particle size (D50)", "5–8 µm"],
            ["pH", "7.1"],
            ["Iron content", "<40 ppm"],
            ["Ash content", "<0.3%"],
            ["Moisture content", "<1.0%"],
          ],
        },
      ],
    },
    {
      slug: "high-surface-area-activated-carbon",
      name: "High-Surface-Area Activated Carbon",
      group: "Porous Carbons",
      summary: "Microporous activated carbon for gas storage, gas separation, supercapacitors and catalysis. Two grades differ in specific surface area, tap density and pore volume.",
      grades: [
        {
          ref: "JF-RC-101",
          variant: "3,000–3,500 m²/g grade",
          summary: "",
          specs: [
            ["Specific surface area", "3,000–3,500 m²/g"],
            ["Tap density", "0.20–0.25 g/cm³"],
            ["Pore volume", "1.3–1.8 cm³/g"],
          ],
        },
        {
          ref: "JF-RC-102",
          variant: "2,000–2,500 m²/g grade",
          summary: "",
          specs: [
            ["Specific surface area", "2,000–2,500 m²/g"],
            ["Tap density", "0.28–0.33 g/cm³"],
            ["Pore volume", "1.0–1.3 cm³/g"],
          ],
        },
      ],
    },
    {
      slug: "hierarchically-porous-carbon",
      name: "Hierarchically Porous Carbon",
      group: "Porous Carbons",
      summary: "Activated carbon with more than one characteristic pore size. Pore structures can be tailored to combine micropores, mesopores or macropores.",
      grades: [
        {
          ref: "JF-RC-107",
          variant: "Hierarchically porous activated carbon",
          summary: "Different pore structures can be selected for research involving pore size, surface area and pore volume.",
          specs: [
            ["Pore architecture", "Hierarchical; combinations of micropores, mesopores or macropores"],
          ],
        },
      ],
    },
    {
      slug: "mesoporous-carbon",
      name: "Mesoporous Carbon",
      group: "Porous Carbons",
      summary: "Porous carbon available with different mesopore sizes or proportions.",
      grades: [
        {
          ref: "JF-RC-108",
          variant: "Mesoporous carbon",
          summary: "",
          specs: [],
        },
      ],
    },
    {
      slug: "custom-porous-carbon",
      name: "Custom Porous Carbon",
      group: "Porous Carbons",
      summary: "Activated carbons with tailored pore structures, surface chemistry or electrical properties. Quantitative targets for custom configurations are agreed by project.",
      grades: [
        {
          ref: "JF-RC-208",
          variant: "Hierarchical porous carbon with high pore volume",
          summary: "A hierarchically porous carbon with high pore volume and low density.",
          specs: [
            ["Pore architecture", "Hierarchically porous"],
            ["Material characteristics", "High pore volume and low density"],
          ],
        },
        {
          ref: "JF-RC-209",
          variant: "Hierarchical porous carbon, 48 nm",
          summary: "Hierarchical carbon available as powder or granules.",
          specs: [
            ["Pore architecture", "Hierarchical mesopores"],
            ["Reported pore size", "48 nm"],
            ["Form", "Powder or granules"],
          ],
        },
        {
          ref: "JF-RC-210",
          variant: "Carbon with tailored pore structure",
          summary: "Custom pore architecture for research requiring a specified micropore or mesopore fraction, a target mesopore diameter, hierarchical porosity or macropores.",
          specs: [
            ["Design variables", "Micropore or mesopore fraction, mesopore size, hierarchical pore structure, or macroporosity"],
          ],
        },
        {
          ref: "JF-RC-211",
          variant: "Carbon with tailored surface area",
          summary: "Porous carbon prepared to a project-specific surface-area target, including high-surface-area configurations.",
          specs: [
            ["Design variable", "Specific surface area"],
          ],
        },
        {
          ref: "JF-RC-212",
          variant: "Surface-oxidized activated carbon",
          summary: "Oxidatively modified carbon with surface functional groups selected for the research application.",
          specs: [
            ["Surface modification", "Oxidation and surface functionalization"],
          ],
        },
        {
          ref: "JF-RC-213",
          variant: "Deoxygenated activated carbon",
          summary: "Activated carbon modified to reduce surface oxygen functionality.",
          specs: [
            ["Surface modification", "Deoxygenation"],
          ],
        },
        {
          ref: "JF-RC-214",
          variant: "Nitrogen-doped activated carbon",
          summary: "Activated carbon with nitrogen incorporated into its carbon structure.",
          specs: [
            ["Dopant", "Nitrogen"],
          ],
        },
        {
          ref: "JF-RC-215",
          variant: "Nitrogen- and sulfur-doped activated carbon",
          summary: "Activated carbon co-doped with nitrogen and sulfur.",
          specs: [
            ["Dopants", "Nitrogen and sulfur"],
          ],
        },
        {
          ref: "JF-RC-216",
          variant: "Highly conductive activated carbon",
          summary: "Activated carbon tailored for conductivity-sensitive research.",
          specs: [
            ["Design variable", "Electrical conductivity"],
          ],
        },
      ],
    },
    {
      slug: "catalyst-support-carbon",
      name: "Catalyst Support Carbon",
      group: "Porous Carbons",
      summary: "Porous carbon supports for catalyst research, including a mesopore-rich conductive grade and project-specific support materials.",
      grades: [
        {
          ref: "JF-RC-217",
          variant: "Mesopore-rich support carbon",
          summary: "Carbon support described as mesopore-rich and electrically conductive, with high specific surface area.",
          specs: [
            ["Pore architecture", "Mesopore-rich"],
            ["Material characteristics", "High conductivity and high specific surface area"],
            ["Electrochemical application", "Volumetric and gravimetric capacitance in organic electrolyte systems"],
          ],
        },
        {
          ref: "JF-RC-218",
          variant: "Custom catalyst support carbon",
          summary: "Functional carbon support configured for the target catalyst application.",
          specs: [
            ["Application", "Catalyst support research"],
          ],
        },
      ],
    },
    {
      slug: "sodium-ion-hard-carbon",
      name: "Sodium-Ion Hard Carbon",
      group: "Battery Carbons",
      summary: "Hard carbon for sodium-ion battery research. Three grades have reference measurements for particle size and electrochemical properties. Three additional grades are listed separately.",
      grades: [
        {
          ref: "JF-RC-201",
          variant: "Hard carbon, D50 5.5 µm",
          summary: "For sodium-ion anode research. The values below are reference measurements, not product acceptance limits.",
          specs: [
            ["Particle size, D10", "3 µm"],
            ["Particle size, D50", "5.5 µm"],
            ["Particle size, D90", "11 µm"],
            ["Initial specific capacity", "460 mAh/g"],
            ["Initial efficiency", "80 %"],
            ["Specific surface area", "1.27 m²/g"],
            ["Moisture", "0.16 wt%"],
            ["Tap density", "0.98 g/cm³"],
            ["Carbon content", "98.9 wt%"],
          ],
        },
        {
          ref: "JF-RC-202",
          variant: "Hard carbon, D50 4.6 µm",
          summary: "For sodium-ion anode research. The values below are reference measurements, not product acceptance limits.",
          specs: [
            ["Particle size, D10", "3 µm"],
            ["Particle size, D50", "4.6 µm"],
            ["Particle size, D90", "7.5 µm"],
            ["Initial specific capacity", "310 mAh/g"],
            ["Initial efficiency", "85 %"],
            ["Specific surface area", "1.63 m²/g"],
            ["Moisture", "0.07 wt%"],
            ["Tap density", "0.95 g/cm³"],
            ["Carbon content", "99.5 wt%"],
          ],
        },
        {
          ref: "JF-RC-203",
          variant: "Hard carbon, D50 6 µm",
          summary: "For sodium-ion anode research. The values below are reference measurements, not product acceptance limits.",
          specs: [
            ["Particle size, D10", "3.3 µm"],
            ["Particle size, D50", "6 µm"],
            ["Particle size, D90", "9.5 µm"],
            ["Initial specific capacity", "400 mAh/g"],
            ["Initial efficiency", "84 %"],
            ["Specific surface area", "1.70 m²/g"],
            ["Moisture", "0.12 wt%"],
            ["Tap density", "0.93 g/cm³"],
            ["Carbon content", "97 wt%"],
          ],
        },
        {
          ref: "JF-RC-204",
          variant: "Sodium-ion hard carbon, option 1",
          summary: "A separate hard carbon grade for research on sodium-ion anodes.",
          specs: [
            ["Application", "Sodium-ion battery anode"],
          ],
        },
        {
          ref: "JF-RC-205",
          variant: "Sodium-ion hard carbon, option 2",
          summary: "A separate hard carbon grade for research on sodium-ion anodes.",
          specs: [
            ["Application", "Sodium-ion battery anode"],
          ],
        },
        {
          ref: "JF-RC-206",
          variant: "Sodium-ion hard carbon, option 3",
          summary: "A separate hard carbon grade for research on sodium-ion anodes.",
          specs: [
            ["Application", "Sodium-ion battery anode"],
          ],
        },
      ],
    },
    {
      slug: "carbon-spheres",
      name: "Carbon Nanospheres and Microspheres",
      group: "Nanostructured Carbons",
      summary: "Carbon spheres are available at nanometre and micrometre scales. The range also includes a hollow, mesoporous nanosphere.",
      grades: [
        {
          ref: "JF-RC-109",
          variant: "Hollow carbon nanospheres",
          summary: "Hollow particles with a mesoporous structure.",
          specs: [
            ["Morphology", "Hollow nanospheres"],
            ["Pore structure", "Mesoporous"],
          ],
        },
        {
          ref: "JF-RC-110",
          variant: "Carbon nanospheres by diameter",
          summary: "",
          specs: [
            ["Particle diameter", "30–1,000 nm"],
          ],
        },
        {
          ref: "JF-RC-111",
          variant: "Carbon microspheres by diameter",
          summary: "",
          specs: [
            ["Particle diameter ranges", "1–100 µm and 100–800 µm"],
          ],
        },
      ],
    },
    {
      slug: "carbon-nanotubes",
      name: "Carbon Nanotubes",
      group: "Nanostructured Carbons",
      summary: "Single-wall and multiwall carbon nanotubes for conductive additives and composite reinforcement. Tube dimensions and surface area are listed separately for each type.",
      grades: [
        {
          ref: "JF-RC-112",
          variant: "Single-wall carbon nanotubes (SWCNTs)",
          summary: "Conductive additives for polymer composites, rubber and metals. Surface functionalization is available.",
          specs: [
            ["Outside diameter", "1.5–1.8 nm"],
            ["Length", ">90 µm"],
            ["Specific surface area", "450–1,050 m²/g"],
            ["G/D intensity ratio", ">51"],
          ],
        },
        {
          ref: "JF-RC-113",
          variant: "Multiwall carbon nanotubes (MWCNTs)",
          summary: "Multiwall tubes for composite reinforcement and research on solar cells, photocatalysis, sensors and supercapacitors.",
          specs: [
            ["Purity", ">95 wt.%"],
            ["Outside diameter", "6–10 nm"],
            ["Inside diameter", "2–5 nm"],
            ["Length", "2–100 µm; customizable"],
            ["Specific surface area", ">200 m²/g"],
            ["Tap density", "0.25–0.28 g/cm³"],
          ],
        },
      ],
    },
    {
      slug: "carbon-nanotube-films",
      name: "Carbon Nanotube Films",
      group: "Nanostructured Carbons",
      summary: "Carbon nanotubes in film form.",
      grades: [
        {
          ref: "JF-RC-114",
          variant: "Carbon nanotube film",
          summary: "",
          specs: [],
        },
      ],
    },
    {
      slug: "graphene",
      name: "Graphene",
      group: "Nanostructured Carbons",
      summary: "Graphene for materials research.",
      grades: [
        {
          ref: "JF-RC-115",
          variant: "Graphene",
          summary: "",
          specs: [],
        },
      ],
    },
    {
      slug: "carbon-aerogel",
      name: "Carbon Aerogel",
      group: "Nanostructured Carbons",
      summary: "Porous carbon aerogel for research in catalyst supports, supercapacitors, water treatment and thermal insulation.",
      grades: [
        {
          ref: "JF-RC-207",
          variant: "Porous carbon aerogel",
          summary: "Applications include phase-change insulation matrices, desalination, heavy-metal ion adsorption and treatment of organic vapors.",
          specs: [
            ["Structure", "Porous carbon aerogel"],
          ],
        },
      ],
    },
    {
      slug: "glovebox-carbon",
      name: "Glovebox Carbon",
      group: "Specialty Carbons",
      summary: "Carbon for glovebox applications.",
      grades: [
        {
          ref: "JF-RC-116",
          variant: "Glovebox carbon",
          summary: "",
          specs: [],
        },
      ],
    },
    {
      slug: "coconut-shell-activated-carbon",
      name: "Coconut-Shell Activated Carbon",
      group: "Industrial Activated Carbons",
      summary: "Black, granular coconut-shell activated carbon for adsorption, water purification, decolorization, odor removal, solvent recovery and gas separation. Grades are distinguished by minimum iodine adsorption.",
      grades: [
        {
          ref: "JF-RC-219",
          variant: "Iodine adsorption ≥800 mg/g",
          summary: "Granular activated carbon from coconut shells.",
          specs: [
            ["Iodine adsorption", "≥800 mg/g"],
            ["Particle size options", "4–8, 8–20, 14–40, 20–40, 24–48 or 40–80 mesh"],
            ["pH", "5–8"],
            ["Carbon tetrachloride adsorption", "≥40%"],
            ["Hardness", "≥97%"],
            ["Moisture", "≤10%"],
            ["Ash", "≤6%"],
            ["Loading density", "550–600 g/L"],
            ["Floating fraction for irregular granules", "≤10%"],
            ["Packaging options", "20 kg or 25 kg woven plastic bags"],
          ],
        },
        {
          ref: "JF-RC-220",
          variant: "Iodine adsorption ≥900 mg/g",
          summary: "Granular activated carbon from coconut shells.",
          specs: [
            ["Iodine adsorption", "≥900 mg/g"],
            ["Particle size options", "4–8, 8–20, 14–40, 20–40, 24–48 or 40–80 mesh"],
            ["pH", "5–8"],
            ["Carbon tetrachloride adsorption", "≥45%"],
            ["Hardness", "≥96%"],
            ["Moisture", "≤9%"],
            ["Ash", "≤5%"],
            ["Loading density", "500–550 g/L"],
            ["Floating fraction for irregular granules", "≤10%"],
            ["Packaging options", "20 kg or 25 kg woven plastic bags"],
          ],
        },
        {
          ref: "JF-RC-221",
          variant: "Iodine adsorption ≥1,000 mg/g",
          summary: "Granular activated carbon from coconut shells.",
          specs: [
            ["Iodine adsorption", "≥1000 mg/g"],
            ["Particle size options", "4–8, 8–20, 14–40, 20–40, 24–48 or 40–80 mesh"],
            ["pH", "5–8"],
            ["Carbon tetrachloride adsorption", "≥50%"],
            ["Hardness", "≥96%"],
            ["Moisture", "≤9%"],
            ["Ash", "≤5%"],
            ["Loading density", "450–520 g/L"],
            ["Floating fraction for irregular granules", "≤10%"],
            ["Packaging options", "20 kg or 25 kg woven plastic bags"],
          ],
        },
        {
          ref: "JF-RC-222",
          variant: "Iodine adsorption ≥1,100 mg/g",
          summary: "Granular activated carbon from coconut shells.",
          specs: [
            ["Iodine adsorption", "≥1100 mg/g"],
            ["Particle size options", "4–8, 8–20, 14–40, 20–40, 24–48 or 40–80 mesh"],
            ["pH", "5–8"],
            ["Carbon tetrachloride adsorption", "≥60%"],
            ["Hardness", "≥95%"],
            ["Moisture", "≤8%"],
            ["Ash", "≤4%"],
            ["Loading density", "430–500 g/L"],
            ["Floating fraction for irregular granules", "≤10%"],
            ["Packaging options", "20 kg or 25 kg woven plastic bags"],
          ],
        },
        {
          ref: "JF-RC-223",
          variant: "Iodine adsorption ≥1,300 mg/g",
          summary: "Granular activated carbon from coconut shells.",
          specs: [
            ["Iodine adsorption", "≥1300 mg/g"],
            ["Particle size options", "4–8, 8–20, 14–40, 20–40, 24–48 or 40–80 mesh"],
            ["pH", "5–8"],
            ["Carbon tetrachloride adsorption", "≥70%"],
            ["Hardness", "≥95%"],
            ["Loading density", "430–480 g/L"],
            ["Floating fraction for irregular granules", "≤10%"],
            ["Packaging options", "20 kg or 25 kg woven plastic bags"],
          ],
        },
      ],
    },
    {
      slug: "industrial-activated-carbon",
      name: "Industrial Activated Carbon",
      group: "Industrial Activated Carbons",
      summary: "Activated carbon options identified by feedstock, geometry or treatment application.",
      grades: [
        {
          ref: "JF-RC-224",
          variant: "Coal-based activated carbon",
          summary: "",
          specs: [
            ["Feedstock", "Coal"],
          ],
        },
        {
          ref: "JF-RC-225",
          variant: "Wood-based activated carbon",
          summary: "",
          specs: [
            ["Feedstock", "Wood"],
          ],
        },
        {
          ref: "JF-RC-226",
          variant: "Nut-shell activated carbon",
          summary: "",
          specs: [
            ["Feedstock", "Nut shells"],
          ],
        },
        {
          ref: "JF-RC-227",
          variant: "Honeycomb activated carbon",
          summary: "",
          specs: [
            ["Geometry", "Honeycomb"],
          ],
        },
        {
          ref: "JF-RC-228",
          variant: "Columnar activated carbon",
          summary: "",
          specs: [
            ["Geometry", "Columnar pellets"],
          ],
        },
        {
          ref: "JF-RC-229",
          variant: "Water-treatment activated carbon",
          summary: "",
          specs: [
            ["Application", "Water treatment"],
          ],
        },
      ],
    },
    {
      slug: "decolorizing-activated-carbon",
      name: "Decolorizing Activated Carbon",
      group: "Industrial Activated Carbons",
      summary: "Activated carbon made from feedstocks including anthracite and nut shells. Applications include water and wastewater treatment, desulfurization, nitrogen oxide removal, organic vapor treatment, solvent recovery and gas purification. The material is also described for refining, decolorization, deodorization and oil removal in chemical, pharmaceutical and food processing.",
      grades: [
        {
          ref: "JF-RC-230",
          variant: "Granular decolorizing carbon",
          summary: "Adsorbent for removal of contaminants from gases or liquids.",
          specs: [
            ["Form", "Granules"],
            ["Feedstocks described", "Anthracite and nut shells"],
          ],
        },
        {
          ref: "JF-RC-231",
          variant: "Powdered decolorizing carbon",
          summary: "Adsorbent for removal of contaminants from gases or liquids.",
          specs: [
            ["Form", "Powder"],
            ["Feedstocks described", "Anthracite and nut shells"],
          ],
        },
        {
          ref: "JF-RC-232",
          variant: "Columnar decolorizing carbon",
          summary: "Adsorbent for removal of contaminants from gases or liquids.",
          specs: [
            ["Form", "Columnar pellets"],
            ["Feedstocks described", "Anthracite and nut shells"],
          ],
        },
      ],
    },
    {
      slug: "silver-loaded-activated-carbon",
      name: "Silver-Loaded Activated Carbon",
      group: "Industrial Activated Carbons",
      summary: "Activated carbon carrying a chemically anchored silver phase for water-polishing applications.",
      grades: [
        {
          ref: "JF-RC-233",
          variant: "Silver-loaded porous carbon",
          summary: "Nanoscale silver and silver oxide are anchored to the activated-carbon surface.",
          specs: [
            ["Supported phase", "Nanoscale Ag/AgO"],
            ["Attachment to support", "Chemical anchoring"],
            ["Application", "Water polishing"],
          ],
        },
      ],
    },
  ],
  "current-collectors": [
    {
      slug: "dry-electrode-current-collectors",
      name: "Dry Electrode Current Collectors",
      group: "Current Collectors",
      summary: "Functional current collectors for dry electrode, solid-state interface, capacitor and sodium-ion hard carbon development.",
      grades: [
        {
          ref: "JF-CC-301",
          variant: "Heat-Activated Carbon-Coated Foil",
          summary: "Thin carbon-coated foil with a heat-activated bonding surface for dry electrode and other difficult-to-bond interfaces.",
          specs: [
            ["Surface", "Carbon-coated foil"],
            ["Reported hot-press roll temperature at adhesion activation", "Approximately 80 °C"],
          ],
        },
        {
          ref: "JF-CC-302",
          variant: "Solid-State Interface Current Collector",
          summary: "Current collector option intended for solid-state electrode interfaces.",
          specs: [
            ["Application", "Solid-state electrode interfaces"],
          ],
        },
      ],
    },
    {
      slug: "high-wettability-current-collector-foil",
      name: "High-Wettability Current Collector Foil",
      group: "Current Collectors",
      summary: "Surface-treated collector foil intended to improve electrode coating wetting and bonding.",
      grades: [
        {
          ref: "JF-CC-303",
          variant: "Surface-Treated Aluminum Foil",
          summary: "Aluminum foil with a cleaned, high-wettability surface for electrode coating and interface development.",
          specs: [
            ["Substrate", "Aluminum foil"],
            ["Illustrative contact-angle comparison", "26° for the treated foil example vs 85° for the plain bright foil comparator; test liquid and method unspecified"],
          ],
        },
      ],
    },
    {
      slug: "textured-current-collector-foils",
      name: "Textured Current Collector Foils",
      group: "Current Collectors",
      summary: "Roughened or matte-surface metal foils intended to increase contact area at the electrode interface.",
      grades: [
        {
          ref: "JF-CC-304",
          variant: "Textured Aluminum Foil",
          summary: "Surface-textured aluminum foil for electrode interface and coating adhesion development.",
          specs: [
            ["Substrate", "Aluminum foil"],
            ["Surface finish", "Roughened or matte"],
          ],
        },
        {
          ref: "JF-CC-305",
          variant: "Textured Copper Foil",
          summary: "Surface-textured copper foil for electrode interface and coating adhesion development.",
          specs: [
            ["Substrate", "Copper foil"],
            ["Surface finish", "Roughened or matte"],
          ],
        },
        {
          ref: "JF-CC-306",
          variant: "Carbon-Coated Textured Aluminum Foil",
          summary: "Aluminum foil combining surface texturing with a carbon coating.",
          specs: [
            ["Substrate", "Aluminum foil"],
            ["Surface finish", "Textured and carbon-coated"],
          ],
        },
      ],
    },
    {
      slug: "carbon-coated-current-collector-foils",
      name: "Carbon-Coated Current Collector Foils",
      group: "Current Collectors",
      summary: "Carbon-coated metal foils for electrode interface and coating development.",
      grades: [
        {
          ref: "JF-CC-307",
          variant: "Carbon-Coated Aluminum Foil",
          summary: "Aluminum current collector foil with a carbon surface coating.",
          specs: [
            ["Substrate", "Aluminum foil"],
            ["Coating", "Carbon"],
          ],
        },
        {
          ref: "JF-CC-308",
          variant: "Carbon-Coated Copper Foil",
          summary: "Copper current collector foil with a carbon surface coating.",
          specs: [
            ["Substrate", "Copper foil"],
            ["Coating", "Carbon"],
          ],
        },
        {
          ref: "JF-CC-309",
          variant: "Carbon-Coated Foil for Sodium-Ion Electrodes",
          summary: "A carbon-coated collector option intended for sodium-ion electrode interfaces with bonding requirements.",
          specs: [
            ["Coating", "Carbon"],
            ["Application", "Sodium-ion electrode interfaces"],
          ],
        },
      ],
    },
    {
      slug: "porous-current-collector-foils",
      name: "Porous Current Collector Foils",
      group: "Current Collectors",
      summary: "Porous foil and thin metal-foam formats for electrode supports and current-collector research.",
      grades: [
        {
          ref: "JF-CC-310",
          variant: "Ultrathin Porous Aluminum Foam Foil",
          summary: "Thin porous aluminum foil and foam for collector and electrode support studies.",
          specs: [
            ["Substrate", "Aluminum"],
            ["Reported thickness range", "12–50 µm"],
            ["Illustrated specimen porosity", "81.22%"],
          ],
        },
        {
          ref: "JF-CC-311",
          variant: "Ultrathin Porous Copper Foam Foil",
          summary: "Thin porous copper foil and foam for collector and electrode support studies.",
          specs: [
            ["Substrate", "Copper"],
            ["Reported copper/nickel family thickness", "6–30 µm"],
            ["Illustrated copper specimen porosity", "87.36%"],
          ],
        },
        {
          ref: "JF-CC-312",
          variant: "Ultrathin Porous Nickel Foam Foil",
          summary: "Thin porous nickel format listed with copper and aluminum foam current collectors.",
          specs: [
            ["Substrate", "Nickel"],
            ["Reported copper/nickel family thickness", "6–30 µm"],
          ],
        },
        {
          ref: "JF-CC-313",
          variant: "Porous Stainless Steel Foil",
          summary: "Porous stainless steel collector foil for electrode interface studies.",
          specs: [
            ["Substrate", "Stainless steel"],
            ["Structure", "Porous or microporous foil"],
          ],
        },
        {
          ref: "JF-CC-314",
          variant: "Carbon-Coated Microporous Foil",
          summary: "Microporous collector foil with a carbon coating.",
          specs: [
            ["Structure", "Microporous foil"],
            ["Coating", "Carbon"],
          ],
        },
        {
          ref: "JF-CC-331",
          variant: "Microporous Aluminum Foil",
          summary: "Microporous aluminum current collector foil for electrode interface development.",
          specs: [
            ["Substrate", "Aluminum foil"],
            ["Structure", "Microporous foil"],
          ],
        },
        {
          ref: "JF-CC-332",
          variant: "Microporous Copper Foil",
          summary: "Microporous copper current collector foil for electrode interface development.",
          specs: [
            ["Substrate", "Copper foil"],
            ["Structure", "Microporous foil"],
          ],
        },
        {
          ref: "JF-CC-333",
          variant: "Microneedle-Structured Porous Foil",
          summary: "Illustrated porous collector foil format with a microneedle surface structure.",
          specs: [
            ["Structure", "Microneedle-structured porous foil"],
          ],
        },
      ],
    },
    {
      slug: "alternative-metal-current-collector-foils",
      name: "Stainless Steel and Zinc Collector Foils",
      group: "Current Collectors",
      summary: "Metal-foil options for research configurations using stainless steel or zinc current collectors.",
      grades: [
        {
          ref: "JF-CC-315",
          variant: "Thin Stainless Steel Foil",
          summary: "Thin stainless steel foil for aqueous and solid-state battery development.",
          specs: [
            ["Substrate", "Stainless steel"],
            ["Illustrated foil thicknesses", "10 µm and 25 µm"],
          ],
        },
        {
          ref: "JF-CC-316",
          variant: "Carbon-Coated Stainless Steel Foil",
          summary: "Stainless steel collector foil with a carbon coating for aqueous and solid-state interface development.",
          specs: [
            ["Substrate", "Stainless steel"],
            ["Coating", "Carbon"],
          ],
        },
        {
          ref: "JF-CC-317",
          variant: "Zinc Foil",
          summary: "Zinc foil option for current collector and electrode configuration research.",
          specs: [
            ["Substrate", "Zinc"],
            ["Form", "Foil"],
          ],
        },
      ],
    },
    {
      slug: "plated-current-collector-foils",
      name: "Plated Current Collector Foils",
      group: "Current Collectors",
      summary: "Metal-plated foil options for lithium or sodium electrode interface research.",
      grades: [
        {
          ref: "JF-CC-318",
          variant: "Tin-Plated Copper Foil",
          summary: "Copper collector foil with tin surface plating for interface development.",
          specs: [
            ["Substrate", "Copper foil"],
            ["Plating", "Tin"],
          ],
        },
        {
          ref: "JF-CC-319",
          variant: "Nickel-Plated Aluminum Foil",
          summary: "Aluminum collector foil with nickel surface plating for interface development.",
          specs: [
            ["Substrate", "Aluminum foil"],
            ["Plating", "Nickel"],
          ],
        },
      ],
    },
    {
      slug: "composite-current-collector-foils",
      name: "Composite Current Collector Foils",
      group: "Current Collectors",
      summary: "Composite aluminum and copper collector foils in uncoated or carbon-coated formats.",
      grades: [
        {
          ref: "JF-CC-320",
          variant: "Composite Aluminum Foil",
          summary: "Composite foil with an aluminum collector surface.",
          specs: [
            ["Collector metal", "Aluminum"],
            ["Form", "Composite foil"],
          ],
        },
        {
          ref: "JF-CC-321",
          variant: "Composite Copper Foil",
          summary: "Composite foil with a copper collector surface.",
          specs: [
            ["Collector metal", "Copper"],
            ["Form", "Composite foil"],
          ],
        },
        {
          ref: "JF-CC-322",
          variant: "Carbon-Coated Composite Aluminum Foil",
          summary: "Composite aluminum collector foil with a carbon surface coating.",
          specs: [
            ["Collector metal", "Aluminum"],
            ["Form", "Composite foil"],
            ["Coating", "Carbon"],
          ],
        },
        {
          ref: "JF-CC-323",
          variant: "Carbon-Coated Composite Copper Foil",
          summary: "Composite copper collector foil with a carbon surface coating.",
          specs: [
            ["Collector metal", "Copper"],
            ["Form", "Composite foil"],
            ["Coating", "Carbon"],
          ],
        },
      ],
    },
    {
      slug: "functional-current-collector-surfaces",
      name: "Functional Current Collector Surfaces",
      group: "Current Collectors",
      summary: "Functional foil surface and coating options for aqueous, solid-state and current-collector interface development.",
      grades: [
        {
          ref: "JF-CC-324",
          variant: "Corrosion-Resistant Current Collector",
          summary: "Functional current collector surface option for water exposure and corrosion-resistance studies.",
          specs: [
            ["Surface application", "Current collector foil"],
            ["Intended use", "Aqueous and solid-state collector research"],
          ],
        },
        {
          ref: "JF-CC-325",
          variant: "Phase-Change Collector Coating",
          summary: "Phase-change coating format for current collector research.",
          specs: [
            ["Coating type", "Phase-change"],
            ["Surface application", "Current collector foil"],
          ],
        },
        {
          ref: "JF-CC-326",
          variant: "Flame-Retardant Collector Coating",
          summary: "Collector coating option for flame-retardant material research.",
          specs: [
            ["Coating type", "Flame-retardant"],
            ["Surface application", "Current collector foil"],
          ],
        },
        {
          ref: "JF-CC-327",
          variant: "PTC Collector Coating",
          summary: "Positive-temperature-coefficient coating format for current collector research.",
          specs: [
            ["Coating type", "Positive temperature coefficient (PTC)"],
            ["Surface application", "Current collector foil"],
          ],
        },
      ],
    },
    {
      slug: "electrode-sheet-surface-finishes",
      name: "Electrode Sheet Surface Finishes",
      group: "Electrode Surface Finishes",
      summary: "Electrode-sheet finishing capabilities for wetting and interface development. These entries describe processing options.",
      grades: [
        {
          ref: "JF-CC-328",
          variant: "Roughened Electrode Sheet Surface",
          summary: "A roughened surface finish for electrode-sheet wetting studies.",
          specs: [
            ["Surface finish", "Roughening"],
            ["Application", "Electrode sheets"],
          ],
        },
        {
          ref: "JF-CC-329",
          variant: "Blind-Hole Electrode Sheet Pattern",
          summary: "A blind-hole pattern option for electrode-sheet interface studies.",
          specs: [
            ["Surface pattern", "Blind holes"],
            ["Application", "Electrode sheets"],
          ],
        },
        {
          ref: "JF-CC-330",
          variant: "Grooved Electrode Sheet Surface",
          summary: "A grooved surface finish for electrode-sheet interface studies.",
          specs: [
            ["Surface pattern", "Grooves"],
            ["Application", "Electrode sheets"],
          ],
        },
      ],
    },
  ],
};
