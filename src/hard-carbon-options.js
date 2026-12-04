export const electrodeReferences = {
  "hard-carbon": {
    "Phenolic Resin-derived Hard Carbon": "JF-HC-101",
    "Furan Resin-derived Hard Carbon": "JF-HC-102",
    "Coconut Shell-derived Hard Carbon": "JF-HC-103",
    "Nutshell-derived Hard Carbon": "JF-HC-104",
    "Lignin-derived Hard Carbon": "JF-HC-105",
    "Cellulose-derived Hard Carbon": "JF-HC-106",
  },
  "spherical-porous-carbon": {
    "Alkaline Activated": "JF-SP-101",
    "Water Activated": "JF-SP-102",
  },
  "nfpp-powder": {
    "NFPP": "JF-CP-105",
    "Rate-oriented NFPP": "JF-CP-106",
  },
  "cvd-silicon-carbon": {
    "Spherical, secondary carbon coating": "JF-AP-101",
  },
  "battery-binders": {
    "AL-3001A": "JF-BD-101",
    "JONE-174": "JF-BD-102",
  },
};

export const hardCarbonOptions = Object.keys(electrodeReferences["hard-carbon"]);
