// Translated technical data for the listed configurations. See docs/instrument-source-audit.md.
export const instrumentProfiles = {
  C01: [
    {
      model: "Rigaku SmartLab SE",
      specs: [
        ["Maximum tube voltage", "40 kV"],
        ["Maximum tube current", "50 mA"],
        ["Maximum power", "2.2 kW"],
        ["Goniometer precision", "0.0001°"],
        ["Detector", "Two-dimensional detector"],
      ],
      functions: [
        "Run routine X-ray diffraction scans.",
        "Identify crystalline phases.",
        "Determine phase proportions quantitatively.",
        "Evaluate crystallinity.",
        "Calculate unit-cell parameters precisely.",
        "Evaluate crystallite size and microscopic stress.",
        "Refine crystal structures by the Rietveld method.",
      ],
    },
    {
      model: "Rigaku SmartLab",
      specs: [
        ["Maximum tube voltage", "45 kV"],
        ["Maximum tube current", "200 mA"],
        ["Maximum power", "9 kW"],
        ["Goniometer precision", "1/10,000°"],
        ["Detector", "One-dimensional detector"],
      ],
      functions: [
        "Identify and quantify phases in powder samples.",
        "Measure crystallinity, crystallite size and lattice distortion.",
        "Analyze thin-film samples.",
        "Perform small-angle scattering and evaluate nanoparticle size distributions.",
        "Perform in-situ analysis at variable temperatures.",
        "Measure samples in capillary transmission geometry.",
      ],
    },
  ],
  C02: [
    {
      model: "JEOL JNM-ECZ600R",
      specs: [],
      functions: [
        "Study structures and properties in organic chemistry, biochemistry, medicinal chemistry and natural-products research.",
        "Investigate structures and interactions of liquids, soluble organic compounds, inorganic substances, polymers and biological macromolecules.",
        "Characterize the nuclear magnetic resonance properties of materials.",
        "Run single- and double-resonance experiments on multiple nuclei, including ¹H homonuclear correlation and nuclear Overhauser effect (NOE) experiments.",
        "Perform homonuclear or heteronuclear correlation measurements with direct or inverse detection.",
      ],
    },
    {
      model: "Bruker AVANCE 300",
      specs: [],
      functions: [
        "Study structures and properties in organic chemistry, biochemistry, medicinal chemistry and natural-products research.",
        "Investigate structures and interactions of liquids, soluble organic compounds, inorganic substances, polymers and biological macromolecules.",
        "Characterize the nuclear magnetic resonance properties of materials.",
        "Run single- and double-resonance experiments on multiple nuclei, including ¹H homonuclear correlation and nuclear Overhauser effect (NOE) experiments.",
        "Perform heteronuclear correlation measurements with direct or inverse detection.",
      ],
    },
    {
      model: "Bruker AVANCE III HD 400",
      specs: [],
      functions: [
        "Study structures and properties in organic chemistry, biochemistry, medicinal chemistry and natural-products research.",
        "Investigate structures and interactions of liquids, soluble organic compounds, inorganic substances, polymers and biological macromolecules.",
        "Characterize the nuclear magnetic resonance properties of materials.",
        "Run single- and double-resonance experiments on multiple nuclei, including ¹H homonuclear correlation and nuclear Overhauser effect (NOE) experiments.",
        "Perform heteronuclear correlation measurements with direct or inverse detection.",
      ],
    },
  ],
  C03: [
    {
      model: "Agilent 6890N",
      specs: [
        ["Gas-flow control", "Fourth-generation electronic pneumatic control maintains the specified pressure and flow from run to run"],
        ["Retention-time repeatability", "On the order of hundredths or thousandths of a minute, as described by the source"],
        ["Injection", "Large-volume injection can eliminate a separate sample concentration step"],
        ["Method setup and operation", "Simplified parameter entry and system control support rapid method setup and fast gas chromatography"],
      ],
      functions: [
        "Separate organic mixtures.",
        "Identify compounds by comparing retention values.",
        "Use quantitative analysis as the primary analytical application.",
      ],
    },
    {
      model: "Agilent 7890 Series",
      specs: [
        ["Reported configuration", "Listed as 7890N in the source record (model suffix unconfirmed)"],
        ["Maximum inlet temperature", "400 °C"],
        ["Pressure setting range", "0–100 psi"],
        ["Column oven temperature range", "4 °C above room temperature to 450 °C"],
        ["Oven temperature program", "20 ramps, 21 holds and programmable cooling"],
        ["Oven response to ambient temperature", "Less than 0.01 °C oven fluctuation per 1 °C change in room temperature"],
        ["Flame ionization detector maximum temperature", "450 °C"],
        ["Flame ionization detector minimum detection limit", "<1.8 pg carbon/s"],
        ["Linear dynamic range", ">10⁷"],
      ],
      functions: [
        "Separate organic mixtures.",
        "Identify compounds by comparing retention values.",
        "Use quantitative analysis as the primary analytical application.",
      ],
    },
  ],
  C04: [
    {
      model: "Thermo Scientific TRACE 1300 GC / ISQ LT",
      specs: [
        ["Mass range", "1.2–1100 u"],
        ["Mass resolution", "Unit-mass resolution across the full mass range"],
        ["Scan speed", "20,000 u/s"],
        ["Selected ion monitoring (SIM) acquisition rate", ">200 scans/s"],
        ["Full-scan acquisition rate", ">60 scans/s for a scan range >125 u"],
        ["Sensitivity with helium carrier gas", "EI full scan, 1 µL of 1 pg/µL octafluoronaphthalene, 50–300 u scan range: S/N >1500:1 at mass 272 (RMS)"],
        ["Linear range", "10⁸"],
        ["Mass spectral library", "NIST 11"],
      ],
      functions: [
        "Analyze samples in life sciences, chemical engineering, pharmaceuticals and light manufacturing.",
        "Support food testing, commodity inspection, forestry, pesticide analysis and geology.",
        "Support environmental monitoring and detection of carcinogenic substances and doping agents.",
      ],
    },
    {
      model: "Thermo Scientific TRACE GC Ultra / ISQ MS",
      specs: [
        ["Mass range", "1.2–1100 u"],
        ["Vacuum interlock", "The complete ion source can be removed without venting the vacuum system"],
        ["Pre-quadrupole", "S-shaped pre-quadrupole to help reduce noise"],
        ["Acquisition", "Fast data acquisition compatible with high-speed gas chromatography"],
        ["Scan modes", "Alternating full scan and SIM enables qualitative and quantitative analysis in one injection"],
        ["Filament control", "Fine control of the two filaments for more reliable operation"],
      ],
      functions: [
        "Analyze samples in life sciences, chemical engineering, pharmaceuticals and light manufacturing.",
        "Support food testing, commodity inspection, forestry, pesticide analysis and geology.",
        "Support environmental monitoring and detection of carcinogenic substances and doping agents.",
      ],
    },
  ],
  C05: [
    {
      model: "Agilent 1260",
      specs: [
        ["Pump", "Binary-gradient high-pressure mixing pump"],
        ["Pressure rating", "600 bar"],
        ["Detector", "Diode-array detector"],
        ["Detector wavelength range", "190–640 nm"],
      ],
      functions: [
        "Separate and detect neutral, weakly acidic and weakly basic organic compounds or polymers.",
        "Support organic synthesis, drug analysis, testing of environmental samples and chemical-product purity analysis.",
        "Resolve chiral compounds.",
        "Separate and detect naturally occurring organic compounds and polymers.",
      ],
    },
  ],
  C06: [
    {
      model: "Agilent 6460 Triple Quadrupole LC/MS",
      specs: [
        ["LC pump", "Binary-gradient high-pressure mixing pump"],
        ["LC pressure rating", "600 bar"],
        ["MS mass range", "m/z 5–3000"],
        ["MS resolution", "0.5 Da FWHM across the full mass range"],
        ["Positive ESI sensitivity", "S/N >500:1 for m/z 609→195 with 1 pg reserpine on column, monitoring three MRM transitions simultaneously"],
        ["Scan speed", "5200 amu/s"],
        ["Mass accuracy", "<0.01%"],
      ],
      functions: [
        "Separate organic mixtures.",
        "Obtain molecular weight and structural information for organic compounds and quantify them.",
        "Support food safety, environmental analysis, pharmacokinetic studies, metabolite identification and impurity analysis.",
      ],
    },
  ],
  C07: [
    {
      model: "Waters ACQUITY UPLC H-Class PLUS / Xevo G2-XS QTof",
      specs: [
        ["Positive ESI sensitivity", "S/N ≥1000:1 for 200 fg reserpine in TOF MS mode"],
        ["Mass range in ion-selection mode", "m/z 20–4000"],
        ["Mass range in ion-transmission mode", "m/z 20–16,000"],
        ["Mass range in TOF mode", "m/z 20–100,000"],
        ["Acquisition rate", "Up to 25 spectra/s across the full mass range"],
        ["Mass accuracy", "<1 ppm"],
        ["Resolution", "≥40,000 FWHM at the maximum acquisition rate"],
      ],
      functions: [
        "Determine molecular weights, elemental compositions and structures in organic compounds and mixtures.",
        "Investigate peptide structures.",
        "Analyze and identify organic toxicants and pollutants.",
        "Characterize drug structures, support pharmacology studies and analyze constituents of Chinese herbal medicines.",
        "Test food and analyze the composition of food flavorings.",
        "Characterize additives and other petroleum products.",
      ],
    },
  ],
  C08: [
    {
      model: "Thermo Scientific Dionex Aquion",
      specs: [
        ["Maximum operating pressure", "5000 psi"],
        ["Detector", "Conductivity detector"],
        ["Anion exchange and guard columns", "AS11 / AG11, 4 mm"],
        ["Anion suppressor", "AERS 500"],
        ["Cation exchange and guard columns", "CS12 / CG12, 4 mm"],
        ["Cation suppressor", "CRS 500"],
      ],
      functions: [
        "Identify and quantify common anions and cations in drinking water, surface water, mineral water, rainwater, wastewater and other aqueous samples, including readily soluble inorganic salts.",
        "Measure anions including F⁻, Cl⁻, ClO⁻, ClO₂⁻, ClO₃⁻, Br⁻, BrO₃⁻, I⁻, CN⁻, SO₃²⁻, SO₄²⁻, NO₂⁻, NO₃⁻ and PO₄³⁻.",
        "Measure NH₄⁺ and common metal cations.",
      ],
    },
  ],
  C09: [
    {
      model: "Agilent 7100",
      specs: [
        ["Temperature range", "10 °C below ambient to 60 °C (±0.1 °C), with a minimum of 4 °C"],
        ["Detector", "Diode-array detector"],
        ["Detector wavelength range", "190–600 nm"],
      ],
      functions: [
        "Separate and detect organic compounds.",
        "Analyze ions, drugs, chiral compounds, amino acids and proteins.",
      ],
    },
  ],
  C10: [
    {
      model: "Kaiser Optical Systems Raman Rxn2",
      specs: [],
      functions: [
        "Characterize materials in inorganic, organic, electrochemical, catalytic and biochemical reactions using Raman spectroscopy.",
        "Investigate toxic substances and isotopes, and study processes in fluid chemistry, environmental chemistry and biochemistry.",
      ],
    },
  ],
  C11: [
    {
      model: "Hitachi F-4600",
      specs: [],
      functions: [
        "Acquire excitation, emission, synchronous fluorescence and three-dimensional fluorescence spectra.",
        "Use the spectra for qualitative and quantitative analysis.",
      ],
    },
    {
      model: "PerkinElmer LS 55",
      specs: [],
      functions: [
        "Acquire excitation, emission, synchronous fluorescence and three-dimensional fluorescence spectra.",
        "Use the spectra for qualitative and quantitative analysis.",
      ],
    },
  ],
  C12: [
    {
      model: "Shimadzu UV-3600 Plus",
      specs: [],
      functions: [
        "Record ultraviolet absorption spectra for qualitative and quantitative analysis.",
      ],
    },
  ],
  C13: [
    {
      model: "Bruker TENSOR II",
      specs: [],
      functions: [
        "Characterize the structure and properties of organic compounds, inorganic compounds and polymers.",
        "Perform qualitative and quantitative analysis of these materials.",
      ],
    },
    {
      model: "Thermo Scientific Nicolet 6700",
      specs: [],
      functions: [
        "Characterize the structure and properties of organic compounds, inorganic compounds and polymers.",
        "Perform qualitative and quantitative analysis of these materials.",
      ],
    },
  ],
  C14: [
    {
      model: "Agilent 7800",
      specs: [
        ["Sensitivity", "⁷Li ≥110 M, ¹¹⁵In ≥320 M, ²³⁸U ≥540 M (M as reported)"],
        ["Detection limits", "⁹Be ≤0.05, ¹¹⁵In ≤0.02, ²⁰⁹Bi ≤0.02 (units unspecified)"],
        ["Background", "≤0.5 cps"],
        ["Oxide ion level", "≤1.5%"],
        ["Doubly charged ion level", "≤3.0%"],
        ["Short-term stability", "≤2.0%"],
        ["Long-term stability", "≤3.0%"],
      ],
      functions: [
        "Measure most metallic elements and selected nonmetals simultaneously, typically at sample concentrations from ng/L to µg/L.",
        "Determine trace and ultratrace inorganic elements in environmental, materials, food and beverage, geological and mineral samples.",
        "Perform isotope measurements.",
      ],
    },
  ],
  C15: [
    {
      model: "PerkinElmer Avio 200",
      specs: [
        ["RF generator frequency", "40.68 MHz"],
        ["Optical system", "Echelle grating and quartz prism for dispersion"],
        ["Plasma viewing", "Horizontal and axial viewing with air shear to remove the plasma tail"],
        ["Wavelength range", "165–900 nm"],
        ["Detector", "Charge-coupled device (CCD)"],
        ["Spectral resolution", "≤0.003 nm at 200 nm"],
        ["Detection limits", "0.03–2 ng/mL"],
      ],
      functions: [
        "Determine most metallic elements and selected nonmetals simultaneously, typically at sample concentrations from µg/L to mg/L.",
        "Use high sensitivity and low detection limits to quantify minor and trace elements in environmental, materials, food and beverage, geological and mineral samples.",
      ],
    },
    {
      model: "PerkinElmer 7000 Series",
      specs: [
        ["Reported configuration", "7000 DV"],
        ["RF generator frequency", "40.68 MHz"],
        ["Optical system", "Echelle grating and quartz prism for dispersion"],
        ["Plasma viewing", "Horizontal and axial viewing with air shear to remove the plasma tail"],
        ["Wavelength range", "165–850 nm"],
        ["Detector", "Charge-coupled device (CCD)"],
        ["Spectral resolution", "≤0.003 nm at 200 nm"],
        ["Detection limits", "0.03–2 ng/mL"],
      ],
      functions: [
        "Determine most metallic elements and selected nonmetals simultaneously, typically at sample concentrations from µg/L to mg/L.",
        "Use high sensitivity and low detection limits to quantify minor and trace elements in environmental, materials, food and beverage, geological and mineral samples.",
      ],
    },
    {
      model: "Thermo Scientific iCAP 7400",
      specs: [
        ["RF generator frequency", "27.12 MHz"],
        ["Optical system", "Two-dimensional cross-dispersion with an echelle grating and a quartz prism"],
        ["Plasma viewing", "Horizontal and axial viewing"],
        ["Wavelength range", "165–850 nm"],
        ["Detector", "RACID86 two-dimensional imaging detector"],
        ["Spectral resolution", "≤0.007 nm at 200 nm"],
        ["Detection limits", "0.003–4 ng/mL"],
      ],
      functions: [
        "Determine most metallic elements and selected nonmetals simultaneously, typically at sample concentrations from µg/L to mg/L.",
        "Use high sensitivity and low detection limits to quantify minor and trace elements in environmental, materials, food and beverage, geological and mineral samples.",
        "Acquire full-spectrum scans.",
      ],
    },
  ],
  C16: [
    {
      model: "TA Instruments Nano ITC",
      specs: [
        ["Operating temperature", "2–80 °C"],
        ["Stirring speed", "0–400 rpm"],
        ["Titration syringe volume", "50 µL"],
        ["Minimum injection volume", "0.06 µL"],
        ["Sample cell volume", "190 µL"],
        ["Sample cell material", "24-karat gold"],
        ["Temperature stability", "±0.00005 °C at 25 °C"],
      ],
      functions: [
        "Directly measure the heat released or absorbed during biomolecular binding using high-sensitivity calorimetry, precise and stable temperature control, and efficient titration.",
        "Use the titration thermogram to determine the amount of reactant at the endpoint and the enthalpy change of the reaction.",
        "Determine the binding constant (Kₐ), stoichiometry (n), enthalpy change (ΔH) and entropy change (ΔS) of biomolecular interactions.",
      ],
    },
  ],
  C17: [
    {
      model: "TA Instruments Q2000",
      specs: [],
      functions: [
        "Characterize heat absorption and release qualitatively and quantitatively during phase changes, melting, oxidation and other thermally induced changes in materials.",
      ],
    },
    {
      model: "Shimadzu DSC-60",
      specs: [],
      functions: [
        "Determine purity, specific heat capacity, thermal conductivity, crystallinity, glass transition temperature and other physicochemical constants.",
        "Investigate decomposition temperature and kinetics, thermal stability and oxidation resistance.",
        "Measure the heat of reaction during materials synthesis.",
      ],
    },
  ],
  C18: [
    {
      model: "Shimadzu DTG-60H",
      specs: [],
      functions: [
        "Perform simultaneous thermogravimetric analysis (TG) and differential thermal analysis (DTA).",
        "Use TG to assess thermal stability, decomposition temperature, component content, reaction stages and reaction kinetics.",
        "Use DTA to assess phase-transition stability and enthalpy.",
      ],
    },
  ],
  C19: [
    {
      model: "TA Instruments SDT Q600",
      specs: [],
      functions: [
        "Run differential scanning calorimetry (DSC) and thermogravimetric analysis (TGA) simultaneously.",
        "Measure changes in heat flow and mass during transitions and reactions in materials, from room temperature to a reported upper limit of 1500 (unit unspecified).",
      ],
    },
  ],
  C20: [
    {
      model: "HEKA ElProScan ELP 1",
      specs: [],
      functions: [
        "Measure local electrochemical currents produced by oxidation or reduction.",
        "Map local electrochemical activity and related properties by scanning a microelectrode close to the surface of a conductor, insulator or semiconductor. The best spatial resolution reported is on the order of tens of nanometers.",
      ],
    },
  ],
  C21: [
    {
      model: "Bruker Dimension Icon",
      specs: [
        ["XY scan range", "90 µm × 90 µm"],
        ["Z scan range", "10 µm"],
        ["Optical system", "450× magnification, 1.6 µm resolution and a color CCD camera"],
        ["Noise level", "≤ 0.3 Å"],
        ["Data acquisition and analysis software", "NanoScope v9.2"],
      ],
      functions: [
        "Locate the region of interest rapidly and position the probe precisely using closed-loop scan control and high-resolution optics.",
        "Image surface features from the nanometer scale down to the atomic scale. The large sample stage accommodates specimens larger than 20 cm.",
        "Measure surface properties of solid or liquid samples using multiple scanning probe modes. Applications span physics, chemistry, materials science, polymer research and the life sciences.",
      ],
    },
  ],
  C22: [
    {
      model: "FEI Quanta FEG 250",
      specs: [],
      functions: [
        "Examine conductive and nonconductive specimens by high-resolution field-emission scanning electron microscopy with high- and low-vacuum operating modes.",
        "Acquire secondary-electron and backscattered-electron images using the instrument's intuitive control software.",
      ],
    },
  ],
  C23: [
    {
      model: "REX PXSJ-216",
      specs: [],
      functions: [
        "Measure electrode potential, pX (or pH) and concentration in solution using the corresponding ion measurement mode.",
        "Use an ion-selective indicator electrode appropriate to the analyte, paired with a reference electrode.",
      ],
    },
  ],
  C24: [
    {
      model: "CH Instruments CHI660D",
      specs: [],
      functions: [
        "Perform qualitative and quantitative analysis of inorganic and organic substances, including chemical speciation and oxidation-state analysis.",
        "Perform electrosynthesis of selected substances and investigate their properties.",
        "Study electrochemical reaction mechanisms and the kinetics of electrode reactions.",
      ],
    },
  ],
  C25: [
    {
      model: "Anton Paar SurPASS 3",
      specs: [
        ["Zeta potential range", "Unrestricted"],
        ["Zeta potential reproducibility", "±0.5 mV"],
        ["Isoelectric point reproducibility", "±0.1 pH units"],
        ["Operating temperature", "20–40 °C"],
        ["Working pH range", "pH 2–12"],
        ["Flat rectangular samples", "At least 35 mm × 15 mm with thickness < 40 mm, or at least 20 mm × 10 mm with thickness < 2 mm"],
        ["Flat circular samples", "Diameter 14 mm or 15 mm, thickness < 2 mm"],
        ["Fiber samples", "Minimum mass 100 mg"],
        ["Powder samples", "Minimum particle size 25 µm"],
      ],
      functions: [
        "Measure the zeta potential of macroscopic solid surfaces by streaming potential and streaming current measurements.",
        "Characterize surface charge and investigate the surface properties of materials.",
      ],
    },
  ],
  C26: [
    {
      model: "SPECS",
      specs: [],
      functions: [
        "Acquire X-ray or ultraviolet photoelectron spectra in gas atmospheres including nitrogen, hydrogen and carbon monoxide, at pressures up to 25 mbar.",
        "Heat specimens by laser or cool them with liquid nitrogen.",
        "Treat specimens at 20 atm in the high-pressure reactor, then transfer them directly under high vacuum for analysis without exposure to air.",
      ],
    },
  ],
  C27: [
    {
      model: "NanoFCM U30",
      specs: [],
      functions: [
        "Characterize natural biological particles, including subcellular structures, bacteria, viruses and exosomes, as well as functionalized nanoparticles.",
        "Measure individual particle sizes, size distributions, particle concentration and biochemical characteristics with high resolution, selectivity and throughput.",
        "Support nanoparticle analysis in the life sciences, biomedicine and nanotechnology.",
      ],
    },
  ],
  C28: [
    {
      model: "Leica RM2265",
      specs: [],
      functions: [
        "Cut uniform thin sections of specimens for examination under a microscope.",
        "Section paraffin-embedded specimens, resin-embedded specimens and harder materials.",
      ],
    },
  ],
};
