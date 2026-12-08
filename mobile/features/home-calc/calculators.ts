import {
  areaToSqMeters,
  ceilSafe,
  cuMetersToSystemVolume,
  lengthToMeters,
  litersToSystemLiquid,
  round2,
  round3,
  smallLengthToMeters,
  sqMetersToArea,
  volumeToCuMeters,
  type UnitSystem,
} from "./units";
import { parseNumericInput, type ValidationErrorCode } from "./validation";

export type CalculatorId =
  | "paint"
  | "flooring"
  | "concrete"
  | "wood"
  | "fence"
  | "renovation";

export type RenovationType = "tiles" | "drywall" | "bricks" | "plaster";

export type CalcSuccess<T> = {
  ok: true;
  data: T;
  formula: string;
};

export type CalcFailure = {
  ok: false;
  field: string;
  code: ValidationErrorCode;
};

export type CalcResult<T> = CalcSuccess<T> | CalcFailure;

/* --------------------------------- PAINT --------------------------------- */

export interface PaintInput {
  system: UnitSystem;
  wallArea: string;
  ceilingArea: string;
  doorsCount: string;
  doorArea: string;
  windowsCount: string;
  windowArea: string;
  coats: string;
  coveragePerUnit: string; // m²/L (metric) or ft²/gal (imperial)
  wastePercent: string;
  canCapacity?: string; // L/can (metric) or gal/can (imperial), defaults to 1
}

export interface PaintOutput {
  grossArea: number;
  openingsArea: number;
  netArea: number;
  totalPaintArea: number;
  exactLiquid: number;
  purchasedLiquid: number;
  canCapacity: number;
  cansNeeded: number;
  totalFromCans: number;
}

export function calculatePaint(input: PaintInput): CalcResult<PaintOutput> {
  const wall = parseNumericInput(input.wallArea, "wallArea", { allowZero: true, defaultIfEmpty: 0 });
  if (!wall.ok) return wall;

  const ceiling = parseNumericInput(input.ceilingArea, "ceilingArea", { allowZero: true, defaultIfEmpty: 0 });
  if (!ceiling.ok) return ceiling;

  if (wall.value + ceiling.value <= 0) {
    return { ok: false, field: "wallArea", code: "mustBePositive" };
  }

  const doorsCount = parseNumericInput(input.doorsCount, "doorsCount", {
    allowZero: true,
    integer: true,
    defaultIfEmpty: 0,
  });
  if (!doorsCount.ok) return doorsCount;

  const doorArea = parseNumericInput(input.doorArea, "doorArea", {
    allowZero: true,
    defaultIfEmpty: 0,
  });
  if (!doorArea.ok) return doorArea;

  const windowsCount = parseNumericInput(input.windowsCount, "windowsCount", {
    allowZero: true,
    integer: true,
    defaultIfEmpty: 0,
  });
  if (!windowsCount.ok) return windowsCount;

  const windowArea = parseNumericInput(input.windowArea, "windowArea", {
    allowZero: true,
    defaultIfEmpty: 0,
  });
  if (!windowArea.ok) return windowArea;

  const coats = parseNumericInput(input.coats, "coats", { integer: true });
  if (!coats.ok) return coats;

  const coverage = parseNumericInput(input.coveragePerUnit, "coveragePerUnit");
  if (!coverage.ok) return coverage;

  const waste = parseNumericInput(input.wastePercent, "wastePercent", {
    allowZero: true,
    defaultIfEmpty: 0,
    max: 100,
  });
  if (!waste.ok) return waste;

  const canCapacity = parseNumericInput(input.canCapacity ?? "1", "canCapacity", {
    defaultIfEmpty: 1,
  });
  if (!canCapacity.ok) return canCapacity;

  const grossArea = wall.value + ceiling.value;
  const openingsArea =
    doorsCount.value * doorArea.value + windowsCount.value * windowArea.value;

  if (openingsArea >= grossArea) {
    return { ok: false, field: "doorsCount", code: "openingsExceedArea" };
  }

  const netArea = grossArea - openingsArea;
  const totalPaintArea = netArea * coats.value * (1 + waste.value / 100);
  const exactLiquid = totalPaintArea / coverage.value;
  const purchasedLiquid = ceilSafe(exactLiquid);
  const cansNeeded = ceilSafe(exactLiquid / canCapacity.value);
  const totalFromCans = round2(cansNeeded * canCapacity.value);

  const areaUnit = input.system === "metric" ? "m²" : "ft²";
  const liquidUnit = input.system === "metric" ? "L" : "gal";

  return {
    ok: true,
    data: {
      grossArea: round2(grossArea),
      openingsArea: round2(openingsArea),
      netArea: round2(netArea),
      totalPaintArea: round2(totalPaintArea),
      exactLiquid: round2(exactLiquid),
      purchasedLiquid,
      canCapacity: round2(canCapacity.value),
      cansNeeded,
      totalFromCans,
    },
    formula: `((${round2(grossArea)} - ${round2(openingsArea)}) ${areaUnit} × ${coats.value} × (1 + ${waste.value}%)) / ${coverage.value} ${areaUnit}/${liquidUnit} = ${round2(exactLiquid)} ${liquidUnit} → ${cansNeeded} × ${round2(canCapacity.value)} ${liquidUnit} (${totalFromCans} ${liquidUnit})`,
  };
}

/* ------------------------------- FLOORING -------------------------------- */

export interface FlooringInput {
  system: UnitSystem;
  length: string;
  width: string;
  wastePercent: string;
  coveragePerBox: string; // m²/box or ft²/box
}

export interface FlooringOutput {
  netArea: number;
  totalAreaWithWaste: number;
  exactBoxes: number;
  purchasedBoxes: number;
}

export function calculateFlooring(input: FlooringInput): CalcResult<FlooringOutput> {
  const length = parseNumericInput(input.length, "length");
  if (!length.ok) return length;

  const width = parseNumericInput(input.width, "width");
  if (!width.ok) return width;

  const waste = parseNumericInput(input.wastePercent, "wastePercent", {
    allowZero: true,
    defaultIfEmpty: 0,
    max: 100,
  });
  if (!waste.ok) return waste;

  const boxCoverage = parseNumericInput(input.coveragePerBox, "coveragePerBox");
  if (!boxCoverage.ok) return boxCoverage;

  const netArea = length.value * width.value;
  const totalAreaWithWaste = netArea * (1 + waste.value / 100);
  const exactBoxes = totalAreaWithWaste / boxCoverage.value;
  const purchasedBoxes = ceilSafe(exactBoxes);
  const areaUnit = input.system === "metric" ? "m²" : "ft²";

  return {
    ok: true,
    data: {
      netArea: round2(netArea),
      totalAreaWithWaste: round2(totalAreaWithWaste),
      exactBoxes: round2(exactBoxes),
      purchasedBoxes,
    },
    formula: `(${length.value} × ${width.value} ${areaUnit} × (1 + ${waste.value}%)) / ${boxCoverage.value} ${areaUnit} = ${round2(exactBoxes)} → ${purchasedBoxes}`,
  };
}

/* ------------------------------- CONCRETE -------------------------------- */

export interface ConcreteInput {
  system: UnitSystem;
  length: string; // m or ft
  width: string; // m or ft
  thickness: string; // cm or in
  yieldPerBag: string; // L/bag (metric) or ft³/bag (imperial)
  wastePercent: string;
}

export interface ConcreteOutput {
  volumeM3: number;
  volumeDisplay: number;
  volumeWithWasteM3: number;
  exactBags: number;
  purchasedBags: number;
}

export function calculateConcrete(input: ConcreteInput): CalcResult<ConcreteOutput> {
  const length = parseNumericInput(input.length, "length");
  if (!length.ok) return length;

  const width = parseNumericInput(input.width, "width");
  if (!width.ok) return width;

  const thickness = parseNumericInput(input.thickness, "thickness");
  if (!thickness.ok) return thickness;

  const yieldPerBag = parseNumericInput(input.yieldPerBag, "yieldPerBag");
  if (!yieldPerBag.ok) return yieldPerBag;

  const waste = parseNumericInput(input.wastePercent, "wastePercent", {
    allowZero: true,
    defaultIfEmpty: 0,
    max: 100,
  });
  if (!waste.ok) return waste;

  const lengthM = lengthToMeters(length.value, input.system);
  const widthM = lengthToMeters(width.value, input.system);
  const thicknessM = smallLengthToMeters(thickness.value, input.system);

  const volumeM3 = lengthM * widthM * thicknessM;
  const volumeWithWasteM3 = volumeM3 * (1 + waste.value / 100);

  // Convert bag yield to m³: metric input is in Liters (1000 L = 1 m³), imperial is in ft³.
  const yieldM3PerBag =
    input.system === "metric"
      ? yieldPerBag.value / 1000
      : volumeToCuMeters(yieldPerBag.value, "imperial");

  const exactBags = volumeWithWasteM3 / yieldM3PerBag;
  const purchasedBags = ceilSafe(exactBags);
  const volumeDisplay = cuMetersToSystemVolume(volumeM3, input.system);

  return {
    ok: true,
    data: {
      volumeM3: round3(volumeM3),
      volumeDisplay: round3(volumeDisplay),
      volumeWithWasteM3: round3(volumeWithWasteM3),
      exactBags: round2(exactBags),
      purchasedBags,
    },
    formula: `${round3(volumeM3)} m³ × (1 + ${waste.value}%) / ${round3(yieldM3PerBag)} m³ = ${round2(exactBags)} → ${purchasedBags}`,
  };
}

/* --------------------------------- WOOD ---------------------------------- */

export interface WoodInput {
  system: UnitSystem;
  length: string; // m or ft
  width: string; // cm or in
  thickness: string; // cm or in
  pieces: string;
}

export interface WoodOutput {
  volumePerPiece: number; // m³ or ft³
  totalVolume: number; // m³ or ft³
  totalVolumeM3: number;
  faceArea: number; // m² or ft²
  pieces: number;
}

export function calculateWood(input: WoodInput): CalcResult<WoodOutput> {
  const length = parseNumericInput(input.length, "length");
  if (!length.ok) return length;

  const width = parseNumericInput(input.width, "width");
  if (!width.ok) return width;

  const thickness = parseNumericInput(input.thickness, "thickness");
  if (!thickness.ok) return thickness;

  const pieces = parseNumericInput(input.pieces, "pieces", { integer: true });
  if (!pieces.ok) return pieces;

  const lengthM = lengthToMeters(length.value, input.system);
  const widthM = smallLengthToMeters(width.value, input.system);
  const thicknessM = smallLengthToMeters(thickness.value, input.system);

  const pieceM3 = lengthM * widthM * thicknessM;
  const totalVolumeM3 = pieceM3 * pieces.value;
  const volumePerPiece = cuMetersToSystemVolume(pieceM3, input.system);
  const totalVolume = cuMetersToSystemVolume(totalVolumeM3, input.system);
  const faceArea = sqMetersToArea(lengthM * widthM * pieces.value, input.system);

  const volUnit = input.system === "metric" ? "m³" : "ft³";

  return {
    ok: true,
    data: {
      volumePerPiece: round3(volumePerPiece),
      totalVolume: round3(totalVolume),
      totalVolumeM3: round3(totalVolumeM3),
      faceArea: round2(faceArea),
      pieces: pieces.value,
    },
    formula: `${round3(volumePerPiece)} ${volUnit} × ${pieces.value} = ${round3(totalVolume)} ${volUnit}`,
  };
}

/* --------------------------------- FENCE --------------------------------- */

export interface FenceInput {
  system: UnitSystem;
  totalLength: string; // m or ft
  postSpacing: string; // m or ft
  wastePercent: string;
}

export interface FenceOutput {
  fullPanels: number;
  hasPartialSpan: boolean;
  partialSpanLength: number;
  linePanels: number;
  exactPanels: number;
  panels: number;
  posts: number;
  totalLength: number;
}

export function calculateFence(input: FenceInput): CalcResult<FenceOutput> {
  const totalLength = parseNumericInput(input.totalLength, "totalLength");
  if (!totalLength.ok) return totalLength;

  const postSpacing = parseNumericInput(input.postSpacing, "postSpacing");
  if (!postSpacing.ok) return postSpacing;

  const waste = parseNumericInput(input.wastePercent, "wastePercent", {
    allowZero: true,
    defaultIfEmpty: 0,
    max: 100,
  });
  if (!waste.ok) return waste;

  const rawRatio = totalLength.value / postSpacing.value;
  const normalizedRatio = Number(rawRatio.toFixed(6));
  const fullPanels = Math.floor(normalizedRatio);
  const linePanels = Math.ceil(normalizedRatio);
  const hasPartialSpan = linePanels > fullPanels;
  const partialSpanLength = hasPartialSpan
    ? round2(totalLength.value - fullPanels * postSpacing.value)
    : 0;

  const exactPanels = linePanels * (1 + waste.value / 100);
  const panels = ceilSafe(exactPanels);
  // Posts along the physical fence line equal total line spans + 1 (start and end posts).
  const posts = linePanels + 1;
  const lenUnit = input.system === "metric" ? "m" : "ft";

  return {
    ok: true,
    data: {
      fullPanels,
      hasPartialSpan,
      partialSpanLength,
      linePanels,
      exactPanels: round2(exactPanels),
      panels,
      posts,
      totalLength: round2(totalLength.value),
    },
    formula: `${totalLength.value} ${lenUnit} / ${postSpacing.value} ${lenUnit} = ${fullPanels} + ${partialSpanLength} ${lenUnit} → ${linePanels} (+${waste.value}% = ${panels}) | ${linePanels} + 1 = ${posts}`,
  };
}

/* ------------------------------ RENOVATION ------------------------------- */

export interface RenovationInput {
  system: UnitSystem;
  type: RenovationType;
  length: string; // m or ft
  width: string; // m or ft
  unitYield: string; // coverage per box/sheet (m² or ft²) for tiles/drywall/plaster, or units per m²/ft² for bricks
  wastePercent: string;
}

export interface RenovationOutput {
  type: RenovationType;
  netArea: number;
  totalAreaWithWaste: number;
  exactUnits: number;
  purchasedUnits: number;
}

export function calculateRenovation(input: RenovationInput): CalcResult<RenovationOutput> {
  const length = parseNumericInput(input.length, "length");
  if (!length.ok) return length;

  const width = parseNumericInput(input.width, "width");
  if (!width.ok) return width;

  const unitYield = parseNumericInput(input.unitYield, "unitYield");
  if (!unitYield.ok) return unitYield;

  const waste = parseNumericInput(input.wastePercent, "wastePercent", {
    allowZero: true,
    defaultIfEmpty: 0,
    max: 100,
  });
  if (!waste.ok) return waste;

  const netArea = length.value * width.value;
  const totalAreaWithWaste = netArea * (1 + waste.value / 100);

  // For bricks, unitYield is units per area (e.g. bricks/m²); for tiles/drywall/plaster, it's area covered per unit (box/sheet/bag).
  const exactUnits =
    input.type === "bricks"
      ? totalAreaWithWaste * unitYield.value
      : totalAreaWithWaste / unitYield.value;
  const purchasedUnits = ceilSafe(exactUnits);

  const areaUnit = input.system === "metric" ? "m²" : "ft²";
  const op = input.type === "bricks" ? "×" : "/";

  return {
    ok: true,
    data: {
      type: input.type,
      netArea: round2(netArea),
      totalAreaWithWaste: round2(totalAreaWithWaste),
      exactUnits: round2(exactUnits),
      purchasedUnits,
    },
    formula: `(${round2(netArea)} ${areaUnit} × (1 + ${waste.value}%)) ${op} ${unitYield.value} = ${round2(exactUnits)} → ${purchasedUnits}`,
  };
}

export function getAreaInSqMeters(value: number, system: UnitSystem): number {
  return areaToSqMeters(value, system);
}

export function getLiquidInSystem(liters: number, system: UnitSystem): number {
  return litersToSystemLiquid(liters, system);
}
