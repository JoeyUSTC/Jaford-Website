const instrument = (id, name, ...models) => ({ id, name, models });

export const testingInstrumentGroups = [
  {
    title: "Electrochemical Testing Instruments",
    instruments: [
      instrument("C24", "Electrochemical Workstation", "CH Instruments CHI660D"),
    ],
  },
];

export const characterizationInstrumentGroups = [
  {
    title: "X-ray Analysis",
    instruments: [
      instrument("C01", "Powder X-ray Diffractometer (XRD)", "Rigaku SmartLab SE", "Rigaku SmartLab"),
      instrument("C26", "Near-Ambient-Pressure X-ray Photoelectron Spectrometer (NAP-XPS)", "SPECS"),
    ],
  },
  {
    title: "Chromatography and Mass Spectrometry",
    instruments: [
      instrument("C03", "Gas Chromatograph (GC)", "Agilent 6890N", "Agilent 7890 Series"),
      instrument("C04", "Gas Chromatograph–Mass Spectrometer (GC–MS)", "Thermo Scientific TRACE 1300 GC / ISQ LT", "Thermo Scientific TRACE GC Ultra / ISQ MS"),
      instrument("C05", "High-Performance Liquid Chromatograph (HPLC)", "Agilent 1260"),
      instrument("C06", "Triple Quadrupole LC–MS/MS System", "Agilent 6460 Triple Quadrupole LC/MS"),
      instrument("C07", "Liquid Chromatograph–Quadrupole Time-of-Flight Mass Spectrometer (LC–QTOF–MS)", "Waters ACQUITY UPLC H-Class PLUS / Xevo G2-XS QTof"),
      instrument("C08", "Ion Chromatograph (IC)", "Thermo Scientific Dionex Aquion"),
      instrument("C09", "Capillary Electrophoresis Instrument (CE)", "Agilent 7100"),
    ],
  },
  {
    title: "Molecular Spectroscopy",
    instruments: [
      instrument("C02", "Nuclear Magnetic Resonance Spectrometer (NMR)", "JEOL JNM-ECZ600R", "Bruker AVANCE 300", "Bruker AVANCE III HD 400"),
      instrument("C10", "Fiber-Coupled Dual-Channel Raman Analyzer", "Kaiser Optical Systems Raman Rxn2"),
      instrument("C11", "Fluorescence Spectrophotometer", "Hitachi F-4600", "PerkinElmer LS 55"),
      instrument("C12", "UV–Visible Spectrophotometer", "Shimadzu UV-3600 Plus"),
      instrument("C13", "Fourier Transform Infrared Spectrometer (FTIR)", "Bruker TENSOR II", "Thermo Scientific Nicolet 6700"),
    ],
  },
  {
    title: "Elemental Analysis",
    instruments: [
      instrument("C14", "Inductively Coupled Plasma Mass Spectrometer (ICP–MS)", "Agilent 7800"),
      instrument("C15", "Inductively Coupled Plasma Optical Emission Spectrometer (ICP–OES)", "PerkinElmer Avio 200", "PerkinElmer 7000 Series", "Thermo Scientific iCAP 7400"),
    ],
  },
  {
    title: "Thermal Analysis and Calorimetry",
    instruments: [
      instrument("C16", "Isothermal Titration Calorimeter (ITC)", "TA Instruments Nano ITC"),
      instrument("C17", "Differential Scanning Calorimeter (DSC)", "TA Instruments Q2000", "Shimadzu DSC-60"),
      instrument("C18", "Simultaneous Thermal Analyzer (TG–DTA)", "Shimadzu DTG-60H"),
      instrument("C19", "Simultaneous TGA–DSC Analyzer", "TA Instruments SDT Q600"),
    ],
  },
  {
    title: "Microscopy",
    instruments: [
      instrument("C20", "Scanning Electrochemical Microscope (SECM)", "HEKA ElProScan ELP 1"),
      instrument("C21", "Atomic Force Microscope (AFM)", "Bruker Dimension Icon"),
      instrument("C22", "Field-Emission Scanning Electron Microscope (FE-SEM)", "FEI Quanta FEG 250"),
    ],
  },
  {
    title: "Ion, Surface and Particle Analysis",
    instruments: [
      instrument("C23", "Ion Analyzer", "REX PXSJ-216"),
      instrument("C25", "Solid-Surface Zeta Potential Analyzer", "Anton Paar SurPASS 3"),
      instrument("C27", "Nano Flow Cytometer", "NanoFCM U30"),
    ],
  },
  {
    title: "Sample Preparation",
    instruments: [
      instrument("C28", "Microtome for Thin Sections", "Leica RM2265"),
    ],
  },
];
