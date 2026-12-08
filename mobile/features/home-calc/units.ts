export type UnitSystem = "metric" | "imperial";

export const METERS_PER_FOOT = 0.3048;
export const METERS_PER_INCH = 0.0254;
export const LITERS_PER_US_GALLON = 3.785411784;
export const SQ_METERS_PER_SQ_FOOT = METERS_PER_FOOT * METERS_PER_FOOT; // 0.09290304
export const CU_METERS_PER_CU_FOOT = METERS_PER_FOOT * METERS_PER_FOOT * METERS_PER_FOOT; // 0.028316846592

export function lengthToMeters(value: number, system: UnitSystem): number {
  return system === "metric" ? value : value * METERS_PER_FOOT;
}

export function smallLengthToMeters(value: number, system: UnitSystem): number {
  // Metric uses centimeters for thickness/width of wood or mortar; imperial uses inches.
  return system === "metric" ? value / 100 : value * METERS_PER_INCH;
}

export function areaToSqMeters(value: number, system: UnitSystem): number {
  return system === "metric" ? value : value * SQ_METERS_PER_SQ_FOOT;
}

export function sqMetersToArea(sqMeters: number, system: UnitSystem): number {
  return system === "metric" ? sqMeters : sqMeters / SQ_METERS_PER_SQ_FOOT;
}

export function cuMetersToSystemVolume(cuMeters: number, system: UnitSystem): number {
  return system === "metric" ? cuMeters : cuMeters / CU_METERS_PER_CU_FOOT;
}

export function volumeToCuMeters(value: number, system: UnitSystem): number {
  return system === "metric" ? value : value * CU_METERS_PER_CU_FOOT;
}

export function litersToSystemLiquid(liters: number, system: UnitSystem): number {
  return system === "metric" ? liters : liters / LITERS_PER_US_GALLON;
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function round3(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

/**
 * Rounds up to the next integer while avoiding IEEE-754 noise (e.g. 96.00000000000001 -> 96).
 */
export function ceilSafe(value: number): number {
  return Math.ceil(Number(value.toFixed(6)));
}
