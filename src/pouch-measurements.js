// Separate pouch full-cell tests. Electrode pairings and pack-level results were not reported.
export const pouchMeasurements = [
  ["Low-temperature cycling", "−30 °C · 0.3C charge / 1C discharge · 90% depth of discharge", "93.69% capacity retention after 819 cycles"],
  ["Low-temperature discharge", "−40 °C · 0.5C discharge", "88.54% of room-temperature discharge capacity"],
  ["Elevated-temperature cycling", "45 °C · 2C · 100% depth of discharge", "80% capacity retention at 17,000 cycles"],
  ["Storage cycling", "25 °C · 1C charge / 4C discharge · 100% depth of discharge", "85.46% capacity retention at 24,400 cycles"],
  ["Fast-charge cycling", "4C charge / 4C discharge", "93.54% and 92.33% capacity retention in two reported tests"],
  ["Fast-charge cycling", "5C charge / 5C discharge", "87.23% and 87.63% capacity retention in two reported tests"],
  ["High-rate charge", "50C charge", "86% state of charge reached in 1 minute"],
  ["High-rate discharge", "50C discharge", "80% discharge capacity retention"],
];
export const pouchFigures = [
  {slug:"cold-pouch-cycling", caption:"−30 °C · 0.3C charge / 1C discharge · 90% depth of discharge", end:850, ticks:[0,200,400,600,800]},
  {slug:"storage-pouch-cycling", caption:"25 °C · 1C charge / 4C discharge · 100% depth of discharge", end:30000, ticks:[0,10000,20000,30000]},
].map(plot => ({
  src: "images/pouch-cells/" + plot.slug + ".svg", width:500, height:334, xAxis:"Cycle number", xUnit:"",
  xScale:"linear", xDomain:[0,plot.end], xTicks:plot.ticks, yAxis:"Capacity retention",
  caption:plot.caption + " · Approximate trace digitized from the reported test.", alt:"Pouch full-cell capacity retention versus cycle number. " + plot.caption,
}));
