export function specificationRows(fields, values, limits, verifiedParticleSize = true) {
  if (fields.length !== values.length || fields.length !== limits.length) {
    throw new Error("Each specification needs a matching value and reference limit");
  }
  return fields.flatMap((label, i) => {
    if (!verifiedParticleSize && label.startsWith("Particle size,")) return [];
    const unit = label.match(/ \(([^)]+)\)$/)?.[1];
    const suffix = unit && unit !== "%" ? " " + unit : unit || "";
    const parameter = unit ? label.slice(0, -unit.length - 3) : label;
    return [[parameter, `${values[i]}${suffix} (ref. ${limits[i]}${suffix})`]];
  });
}
