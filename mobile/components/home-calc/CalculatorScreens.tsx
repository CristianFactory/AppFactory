import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";
import {
  calculateConcrete,
  calculateFence,
  calculateFlooring,
  calculatePaint,
  calculateRenovation,
  calculateWood,
  type CalculatorId,
  type ConcreteOutput,
  type FenceOutput,
  type FlooringOutput,
  type PaintOutput,
  type RenovationOutput,
  type RenovationType,
  type WoodOutput,
} from "@/features/home-calc/calculators";
import { appendSavedCalculation } from "@/features/home-calc/history-storage";
import { homeCalcLocales } from "@/features/home-calc/i18n";
import type { UnitSystem } from "@/features/home-calc/units";
import {
  CalcActions,
  NumericField,
  ResultCard,
  UnitSystemToggle,
  useHomeCalcTheme,
} from "./CalcShared";
import { CalculatorIllustration } from "./CalculatorIllustration";
import { SaveToProjectBar } from "./SaveToProjectBar";
import { resolveRenovationMaterialKey } from "@/features/home-calc/projects-domain";

/* --------------------------------- PAINT --------------------------------- */

export function PaintCalculatorScreen() {
  const { state } = useApp();
  const loc = homeCalcLocales[state.language];
  const [system, setSystem] = useState<UnitSystem>("metric");
  const [wallArea, setWallArea] = useState("");
  const [ceilingArea, setCeilingArea] = useState("");
  const [doorsCount, setDoorsCount] = useState("");
  const [doorArea, setDoorArea] = useState("");
  const [windowsCount, setWindowsCount] = useState("");
  const [windowArea, setWindowArea] = useState("");
  const [coats, setCoats] = useState("2");
  const [coveragePerUnit, setCoveragePerUnit] = useState("");
  const [wastePercent, setWastePercent] = useState("");
  const [canCapacity, setCanCapacity] = useState("5");
  const [error, setError] = useState<{ field: string; message: string } | null>(null);
  const [result, setResult] = useState<{ data: PaintOutput; formula: string } | null>(null);

  const areaUnit = system === "metric" ? loc.units.m2 : loc.units.ft2;
  const liquidUnit = system === "metric" ? loc.units.L : loc.units.gal;
  const canPresets = system === "metric" ? ["1", "2.5", "4", "5", "10", "15"] : ["1", "2", "5"];

  const handleSystemChange = (next: UnitSystem) => {
    setSystem(next);
    setCanCapacity(next === "metric" ? "5" : "1");
    setResult(null);
    setError(null);
  };

  const handleCalculate = () => {
    const res = calculatePaint({
      system,
      wallArea,
      ceilingArea,
      doorsCount,
      doorArea,
      windowsCount,
      windowArea,
      coats,
      coveragePerUnit,
      wastePercent,
      canCapacity,
    });
    if (!res.ok) {
      setError({ field: res.field, message: loc.errors[res.code] });
      setResult(null);
      return;
    }
    setError(null);
    setResult({ data: res.data, formula: res.formula });
    void appendSavedCalculation({
      calculator: "paint",
      system,
      summary: `${res.data.exactLiquid} ${liquidUnit} · ${res.data.cansNeeded} ${loc.units.cans} (${res.data.canCapacity} ${liquidUnit})`,
      formula: res.formula,
    });
  };

  const handleReset = () => {
    setWallArea("");
    setCeilingArea("");
    setDoorsCount("");
    setDoorArea("");
    setWindowsCount("");
    setWindowArea("");
    setCoats("2");
    setCoveragePerUnit("");
    setWastePercent("");
    setCanCapacity(system === "metric" ? "5" : "1");
    setError(null);
    setResult(null);
  };

  return (
    <View style={styles.form}>
      <UnitSystemToggle value={system} onChange={handleSystemChange} />
      <NumericField
        label={loc.fields.wallArea}
        unit={areaUnit}
        value={wallArea}
        onChangeText={setWallArea}
        placeholder={system === "metric" ? "40" : "430"}
        error={error?.field === "wallArea" ? error.message : null}
      />
      <NumericField
        label={loc.fields.ceilingArea}
        unit={areaUnit}
        value={ceilingArea}
        onChangeText={setCeilingArea}
        placeholder={system === "metric" ? "12" : "130"}
        error={error?.field === "ceilingArea" ? error.message : null}
      />
      <View style={styles.rowTwo}>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.doorsCount}
            value={doorsCount}
            onChangeText={setDoorsCount}
            placeholder="0"
            error={error?.field === "doorsCount" ? error.message : null}
          />
        </View>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.doorArea}
            unit={areaUnit}
            value={doorArea}
            onChangeText={setDoorArea}
            placeholder={system === "metric" ? "2.0" : "21"}
            error={error?.field === "doorArea" ? error.message : null}
          />
        </View>
      </View>
      <View style={styles.rowTwo}>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.windowsCount}
            value={windowsCount}
            onChangeText={setWindowsCount}
            placeholder="0"
            error={error?.field === "windowsCount" ? error.message : null}
          />
        </View>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.windowArea}
            unit={areaUnit}
            value={windowArea}
            onChangeText={setWindowArea}
            placeholder={system === "metric" ? "1.5" : "16"}
            error={error?.field === "windowArea" ? error.message : null}
          />
        </View>
      </View>
      <View style={styles.rowTwo}>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.coats}
            value={coats}
            onChangeText={setCoats}
            placeholder="2"
            error={error?.field === "coats" ? error.message : null}
          />
        </View>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.wastePercent}
            unit="%"
            value={wastePercent}
            onChangeText={setWastePercent}
            placeholder="10"
            error={error?.field === "wastePercent" ? error.message : null}
          />
        </View>
      </View>
      <NumericField
        label={loc.fields.coveragePerUnit}
        unit={`${areaUnit}/${liquidUnit}`}
        value={coveragePerUnit}
        onChangeText={setCoveragePerUnit}
        placeholder={system === "metric" ? "10" : "350"}
        error={error?.field === "coveragePerUnit" ? error.message : null}
      />
      <PaintCanSelector
        label={loc.fields.canCapacity}
        unit={liquidUnit}
        presets={canPresets}
        value={canCapacity}
        onChange={setCanCapacity}
        error={error?.field === "canCapacity" ? error.message : null}
      />
      <CalcActions onCalculate={handleCalculate} onReset={handleReset} />
      {result && (
        <>
          <ResultCard
            highlightLabel={loc.outputs.cansNeeded}
            highlightValue={`${result.data.cansNeeded} ${loc.units.cans} (${result.data.canCapacity} ${liquidUnit})`}
            formula={result.formula}
            rows={[
              { label: loc.exactLabel, value: `${result.data.exactLiquid} ${liquidUnit}` },
              { label: loc.outputs.totalFromCans, value: `${result.data.totalFromCans} ${liquidUnit}` },
              { label: loc.outputs.netArea, value: `${result.data.netArea} ${areaUnit}` },
              { label: loc.outputs.openingsArea, value: `${result.data.openingsArea} ${areaUnit}` },
              { label: loc.outputs.totalPaintArea, value: `${result.data.totalPaintArea} ${areaUnit}` },
            ]}
          />
          <SaveToProjectBar
            calculator="paint"
            system={system}
            summary={`${result.data.exactLiquid} ${liquidUnit} · ${result.data.cansNeeded} ${loc.units.cans}`}
            formula={result.formula}
            materials={[
              {
                key: "cans",
                nameKey: "paint",
                quantity: result.data.cansNeeded,
                unit: `${loc.units.cans} (${result.data.canCapacity} ${liquidUnit})`,
              },
            ]}
          />
        </>
      )}
    </View>
  );
}

/* ------------------------------- FLOORING -------------------------------- */

export function FlooringCalculatorScreen() {
  const { state } = useApp();
  const loc = homeCalcLocales[state.language];
  const [system, setSystem] = useState<UnitSystem>("metric");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [wastePercent, setWastePercent] = useState("10");
  const [coveragePerBox, setCoveragePerBox] = useState("");
  const [error, setError] = useState<{ field: string; message: string } | null>(null);
  const [result, setResult] = useState<{ data: FlooringOutput; formula: string } | null>(null);

  const lenUnit = system === "metric" ? loc.units.m : loc.units.ft;
  const areaUnit = system === "metric" ? loc.units.m2 : loc.units.ft2;

  const handleCalculate = () => {
    const res = calculateFlooring({
      system,
      length,
      width,
      wastePercent,
      coveragePerBox,
    });
    if (!res.ok) {
      setError({ field: res.field, message: loc.errors[res.code] });
      setResult(null);
      return;
    }
    setError(null);
    setResult({ data: res.data, formula: res.formula });
    void appendSavedCalculation({
      calculator: "flooring",
      system,
      summary: `${res.data.purchasedBoxes} ${loc.units.boxes} (${res.data.totalAreaWithWaste} ${areaUnit})`,
      formula: res.formula,
    });
  };

  const handleReset = () => {
    setLength("");
    setWidth("");
    setWastePercent("10");
    setCoveragePerBox("");
    setError(null);
    setResult(null);
  };

  return (
    <View style={styles.form}>
      <UnitSystemToggle
        value={system}
        onChange={(next) => {
          setSystem(next);
          setResult(null);
          setError(null);
        }}
      />
      <View style={styles.rowTwo}>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.length}
            unit={lenUnit}
            value={length}
            onChangeText={setLength}
            error={error?.field === "length" ? error.message : null}
          />
        </View>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.width}
            unit={lenUnit}
            value={width}
            onChangeText={setWidth}
            error={error?.field === "width" ? error.message : null}
          />
        </View>
      </View>
      <NumericField
        label={loc.fields.wastePercent}
        unit="%"
        value={wastePercent}
        onChangeText={setWastePercent}
        error={error?.field === "wastePercent" ? error.message : null}
      />
      <NumericField
        label={loc.fields.coveragePerBox}
        unit={areaUnit}
        value={coveragePerBox}
        onChangeText={setCoveragePerBox}
        error={error?.field === "coveragePerBox" ? error.message : null}
      />
      <CalcActions onCalculate={handleCalculate} onReset={handleReset} />
      {result && (
        <>
          <ResultCard
            highlightLabel={loc.purchasedLabel}
            highlightValue={`${result.data.purchasedBoxes} ${loc.units.boxes}`}
            formula={result.formula}
            rows={[
              { label: loc.exactLabel, value: `${result.data.exactBoxes} ${loc.units.boxes}` },
              { label: loc.outputs.netArea, value: `${result.data.netArea} ${areaUnit}` },
              { label: loc.outputs.totalAreaWithWaste, value: `${result.data.totalAreaWithWaste} ${areaUnit}` },
            ]}
          />
          <SaveToProjectBar
            calculator="flooring"
            system={system}
            summary={`${result.data.purchasedBoxes} ${loc.units.boxes} (${result.data.totalAreaWithWaste} ${areaUnit})`}
            formula={result.formula}
            materials={[
              {
                key: "boxes",
                nameKey: "flooring",
                quantity: result.data.purchasedBoxes,
                unit: loc.units.boxes,
              },
            ]}
          />
        </>
      )}
    </View>
  );
}

/* ------------------------------- CONCRETE -------------------------------- */

export function ConcreteCalculatorScreen() {
  const { state } = useApp();
  const loc = homeCalcLocales[state.language];
  const [system, setSystem] = useState<UnitSystem>("metric");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [thickness, setThickness] = useState("");
  const [yieldPerBag, setYieldPerBag] = useState("");
  const [wastePercent, setWastePercent] = useState("5");
  const [error, setError] = useState<{ field: string; message: string } | null>(null);
  const [result, setResult] = useState<{ data: ConcreteOutput; formula: string } | null>(null);

  const lenUnit = system === "metric" ? loc.units.m : loc.units.ft;
  const smallUnit = system === "metric" ? loc.units.cm : loc.units.in;
  const volUnit = system === "metric" ? loc.units.m3 : loc.units.ft3;
  const yieldUnit = system === "metric" ? loc.units.L : loc.units.ft3;

  const handleCalculate = () => {
    const res = calculateConcrete({
      system,
      length,
      width,
      thickness,
      yieldPerBag,
      wastePercent,
    });
    if (!res.ok) {
      setError({ field: res.field, message: loc.errors[res.code] });
      setResult(null);
      return;
    }
    setError(null);
    setResult({ data: res.data, formula: res.formula });
    void appendSavedCalculation({
      calculator: "concrete",
      system,
      summary: `${res.data.purchasedBags} ${loc.units.bags} (${res.data.volumeM3} ${loc.units.m3})`,
      formula: res.formula,
    });
  };

  const handleReset = () => {
    setLength("");
    setWidth("");
    setThickness("");
    setYieldPerBag("");
    setWastePercent("5");
    setError(null);
    setResult(null);
  };

  return (
    <View style={styles.form}>
      <UnitSystemToggle
        value={system}
        onChange={(next) => {
          setSystem(next);
          setResult(null);
          setError(null);
        }}
      />
      <View style={styles.rowTwo}>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.length}
            unit={lenUnit}
            value={length}
            onChangeText={setLength}
            error={error?.field === "length" ? error.message : null}
          />
        </View>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.width}
            unit={lenUnit}
            value={width}
            onChangeText={setWidth}
            error={error?.field === "width" ? error.message : null}
          />
        </View>
      </View>
      <View style={styles.rowTwo}>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.thickness}
            unit={smallUnit}
            value={thickness}
            onChangeText={setThickness}
            error={error?.field === "thickness" ? error.message : null}
          />
        </View>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.wastePercent}
            unit="%"
            value={wastePercent}
            onChangeText={setWastePercent}
            error={error?.field === "wastePercent" ? error.message : null}
          />
        </View>
      </View>
      <NumericField
        label={loc.fields.yieldPerBag}
        unit={yieldUnit}
        value={yieldPerBag}
        onChangeText={setYieldPerBag}
        error={error?.field === "yieldPerBag" ? error.message : null}
      />
      <CalcActions onCalculate={handleCalculate} onReset={handleReset} />
      {result && (
        <>
          <ResultCard
            highlightLabel={loc.purchasedLabel}
            highlightValue={`${result.data.purchasedBags} ${loc.units.bags}`}
            formula={result.formula}
            rows={[
              { label: loc.exactLabel, value: `${result.data.exactBags} ${loc.units.bags}` },
              { label: `${loc.outputs.volume} (${loc.units.m3})`, value: `${result.data.volumeM3} ${loc.units.m3}` },
              { label: `${loc.outputs.volume} (${volUnit})`, value: `${result.data.volumeDisplay} ${volUnit}` },
            ]}
          />
          <SaveToProjectBar
            calculator="concrete"
            system={system}
            summary={`${result.data.purchasedBags} ${loc.units.bags} (${result.data.volumeM3} ${loc.units.m3})`}
            formula={result.formula}
            materials={[
              {
                key: "bags",
                nameKey: "concrete",
                quantity: result.data.purchasedBags,
                unit: loc.units.bags,
              },
            ]}
          />
        </>
      )}
    </View>
  );
}

/* --------------------------------- WOOD ---------------------------------- */

export function WoodCalculatorScreen() {
  const { state } = useApp();
  const loc = homeCalcLocales[state.language];
  const [system, setSystem] = useState<UnitSystem>("metric");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [thickness, setThickness] = useState("");
  const [pieces, setPieces] = useState("1");
  const [error, setError] = useState<{ field: string; message: string } | null>(null);
  const [result, setResult] = useState<{ data: WoodOutput; formula: string } | null>(null);

  const lenUnit = system === "metric" ? loc.units.m : loc.units.ft;
  const smallUnit = system === "metric" ? loc.units.cm : loc.units.in;
  const volUnit = system === "metric" ? loc.units.m3 : loc.units.ft3;
  const areaUnit = system === "metric" ? loc.units.m2 : loc.units.ft2;

  const handleCalculate = () => {
    const res = calculateWood({ system, length, width, thickness, pieces });
    if (!res.ok) {
      setError({ field: res.field, message: loc.errors[res.code] });
      setResult(null);
      return;
    }
    setError(null);
    setResult({ data: res.data, formula: res.formula });
    void appendSavedCalculation({
      calculator: "wood",
      system,
      summary: `${res.data.totalVolume} ${volUnit} (${res.data.pieces} ${loc.units.pieces})`,
      formula: res.formula,
    });
  };

  const handleReset = () => {
    setLength("");
    setWidth("");
    setThickness("");
    setPieces("1");
    setError(null);
    setResult(null);
  };

  return (
    <View style={styles.form}>
      <UnitSystemToggle value={system} onChange={setSystem} />
      <NumericField
        label={loc.fields.length}
        unit={lenUnit}
        value={length}
        onChangeText={setLength}
        error={error?.field === "length" ? error.message : null}
      />
      <View style={styles.rowTwo}>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.width}
            unit={smallUnit}
            value={width}
            onChangeText={setWidth}
            error={error?.field === "width" ? error.message : null}
          />
        </View>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.thickness}
            unit={smallUnit}
            value={thickness}
            onChangeText={setThickness}
            error={error?.field === "thickness" ? error.message : null}
          />
        </View>
      </View>
      <NumericField
        label={loc.fields.pieces}
        value={pieces}
        onChangeText={setPieces}
        error={error?.field === "pieces" ? error.message : null}
      />
      <CalcActions onCalculate={handleCalculate} onReset={handleReset} />
      {result && (
        <>
          <ResultCard
            highlightLabel={loc.outputs.totalVolume}
            highlightValue={`${result.data.totalVolume} ${volUnit}`}
            formula={result.formula}
            rows={[
              { label: loc.outputs.volumePerPiece, value: `${result.data.volumePerPiece} ${volUnit}` },
              { label: loc.outputs.faceArea, value: `${result.data.faceArea} ${areaUnit}` },
              { label: loc.fields.pieces, value: `${result.data.pieces} ${loc.units.pieces}` },
            ]}
          />
          <SaveToProjectBar
            calculator="wood"
            system={system}
            summary={`${result.data.totalVolume} ${volUnit} (${result.data.pieces} ${loc.units.pieces})`}
            formula={result.formula}
            materials={[
              {
                key: "pieces",
                nameKey: "wood",
                quantity: result.data.pieces,
                unit: loc.units.pieces,
              },
            ]}
          />
        </>
      )}
    </View>
  );
}

/* --------------------------------- FENCE --------------------------------- */

export function FenceCalculatorScreen() {
  const { state } = useApp();
  const loc = homeCalcLocales[state.language];
  const [system, setSystem] = useState<UnitSystem>("metric");
  const [totalLength, setTotalLength] = useState("");
  const [postSpacing, setPostSpacing] = useState("");
  const [wastePercent, setWastePercent] = useState("");
  const [error, setError] = useState<{ field: string; message: string } | null>(null);
  const [result, setResult] = useState<{ data: FenceOutput; formula: string } | null>(null);

  const lenUnit = system === "metric" ? loc.units.m : loc.units.ft;

  const handleCalculate = () => {
    const res = calculateFence({ system, totalLength, postSpacing, wastePercent });
    if (!res.ok) {
      setError({ field: res.field, message: loc.errors[res.code] });
      setResult(null);
      return;
    }
    setError(null);
    setResult({ data: res.data, formula: res.formula });
    void appendSavedCalculation({
      calculator: "fence",
      system,
      summary: `${res.data.panels} ${loc.units.panels} + ${res.data.posts} ${loc.units.posts}`,
      formula: res.formula,
    });
  };

  const handleReset = () => {
    setTotalLength("");
    setPostSpacing("");
    setWastePercent("");
    setError(null);
    setResult(null);
  };

  return (
    <View style={styles.form}>
      <UnitSystemToggle
        value={system}
        onChange={(next) => {
          setSystem(next);
          setResult(null);
          setError(null);
        }}
      />
      <NumericField
        label={loc.fields.totalLength}
        unit={lenUnit}
        value={totalLength}
        onChangeText={setTotalLength}
        error={error?.field === "totalLength" ? error.message : null}
      />
      <NumericField
        label={loc.fields.postSpacing}
        unit={lenUnit}
        value={postSpacing}
        onChangeText={setPostSpacing}
        error={error?.field === "postSpacing" ? error.message : null}
      />
      <NumericField
        label={loc.fields.wastePercent}
        unit="%"
        value={wastePercent}
        onChangeText={setWastePercent}
        error={error?.field === "wastePercent" ? error.message : null}
      />
      <CalcActions onCalculate={handleCalculate} onReset={handleReset} />
      {result && (
        <>
          <ResultCard
            highlightLabel={loc.purchasedLabel}
            highlightValue={`${result.data.panels} ${loc.units.panels} · ${result.data.posts} ${loc.units.posts}`}
            formula={result.formula}
            rows={[
              { label: loc.outputs.panels, value: `${result.data.panels} ${loc.units.panels}` },
              { label: loc.outputs.fullPanels, value: `${result.data.fullPanels} ${loc.units.panels}` },
              ...(result.data.hasPartialSpan
                ? [
                    {
                      label: loc.outputs.partialSpan,
                      value: `1 (${result.data.partialSpanLength} ${lenUnit})`,
                    },
                  ]
                : []),
              { label: loc.outputs.posts, value: `${result.data.posts} ${loc.units.posts}` },
            ]}
          />
          <SaveToProjectBar
            calculator="fence"
            system={system}
            summary={`${result.data.panels} ${loc.units.panels} + ${result.data.posts} ${loc.units.posts}`}
            formula={result.formula}
            materials={[
              {
                key: "panels",
                nameKey: "fencePanels",
                quantity: result.data.panels,
                unit: loc.units.panels,
              },
              {
                key: "posts",
                nameKey: "fencePosts",
                quantity: result.data.posts,
                unit: loc.units.posts,
              },
            ]}
          />
        </>
      )}
    </View>
  );
}

/* ------------------------------ RENOVATION ------------------------------- */

const renovationTypes: RenovationType[] = ["tiles", "drywall", "bricks", "plaster"];

export function RenovationCalculatorScreen() {
  const { state } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];
  const [system, setSystem] = useState<UnitSystem>("metric");
  const [type, setType] = useState<RenovationType>("tiles");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [unitYield, setUnitYield] = useState("");
  const [wastePercent, setWastePercent] = useState("10");
  const [error, setError] = useState<{ field: string; message: string } | null>(null);
  const [result, setResult] = useState<{ data: RenovationOutput; formula: string } | null>(null);

  const lenUnit = system === "metric" ? loc.units.m : loc.units.ft;
  const areaUnit = system === "metric" ? loc.units.m2 : loc.units.ft2;

  const yieldLabel =
    type === "bricks" ? loc.fields.unitYieldDensity : loc.fields.unitYieldArea;
  const yieldUnit =
    type === "bricks" ? `${loc.units.units}/${areaUnit}` : areaUnit;

  const handleCalculate = () => {
    const res = calculateRenovation({
      system,
      type,
      length,
      width,
      unitYield,
      wastePercent,
    });
    if (!res.ok) {
      setError({ field: res.field, message: loc.errors[res.code] });
      setResult(null);
      return;
    }
    setError(null);
    setResult({ data: res.data, formula: res.formula });
    void appendSavedCalculation({
      calculator: "renovation",
      system,
      summary: `${loc.renovationTypes[type]}: ${res.data.purchasedUnits} ${loc.units.units}`,
      formula: res.formula,
    });
  };

  const handleReset = () => {
    setLength("");
    setWidth("");
    setUnitYield("");
    setWastePercent("10");
    setError(null);
    setResult(null);
  };

  return (
    <View style={styles.form}>
      <UnitSystemToggle
        value={system}
        onChange={(next) => {
          setSystem(next);
          setResult(null);
          setError(null);
        }}
      />

      <View style={styles.typeGroup}>
        <Text style={[styles.typeLabel, { color: palette.foreground }]}>
          {loc.fields.renovationType}
        </Text>
        <View style={styles.typeGrid}>
          {renovationTypes.map((item) => {
            const active = type === item;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  setType(item);
                  setResult(null);
                }}
                style={[
                  styles.typeChip,
                  {
                    backgroundColor: active ? palette.surfaceAccent : palette.surface,
                    borderColor: active ? palette.forest : palette.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.typeChipText,
                    { color: active ? palette.forest : palette.foreground },
                  ]}
                >
                  {loc.renovationTypes[item]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.rowTwo}>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.length}
            unit={lenUnit}
            value={length}
            onChangeText={setLength}
            error={error?.field === "length" ? error.message : null}
          />
        </View>
        <View style={styles.col}>
          <NumericField
            label={loc.fields.width}
            unit={lenUnit}
            value={width}
            onChangeText={setWidth}
            error={error?.field === "width" ? error.message : null}
          />
        </View>
      </View>
      <NumericField
        label={yieldLabel}
        unit={yieldUnit}
        value={unitYield}
        onChangeText={setUnitYield}
        error={error?.field === "unitYield" ? error.message : null}
      />
      <NumericField
        label={loc.fields.wastePercent}
        unit="%"
        value={wastePercent}
        onChangeText={setWastePercent}
        error={error?.field === "wastePercent" ? error.message : null}
      />
      <CalcActions onCalculate={handleCalculate} onReset={handleReset} />
      {result && (
        <>
          <ResultCard
            highlightLabel={loc.purchasedLabel}
            highlightValue={`${result.data.purchasedUnits} ${loc.units.units}`}
            formula={result.formula}
            rows={[
              { label: loc.exactLabel, value: `${result.data.exactUnits} ${loc.units.units}` },
              { label: loc.outputs.netArea, value: `${result.data.netArea} ${areaUnit}` },
              { label: loc.outputs.totalAreaWithWaste, value: `${result.data.totalAreaWithWaste} ${areaUnit}` },
            ]}
          />
          <SaveToProjectBar
            calculator="renovation"
            system={system}
            summary={`${loc.renovationTypes[type]}: ${result.data.purchasedUnits} ${loc.units.units}`}
            formula={result.formula}
            materials={[
              {
                key: type,
                nameKey: resolveRenovationMaterialKey(type),
                quantity: result.data.purchasedUnits,
                unit: loc.units.units,
              },
            ]}
          />
        </>
      )}
    </View>
  );
}

function PaintCanSelector({
  label,
  unit,
  presets,
  value,
  onChange,
  error,
}: {
  label: string;
  unit: string;
  presets: string[];
  value: string;
  onChange: (next: string) => void;
  error?: string | null;
}) {
  const palette = useHomeCalcTheme();
  return (
    <View style={styles.typeGroup}>
      <View style={styles.presetGrid}>
        {presets.map((preset) => {
          const active = value.trim().replace(",", ".") === preset;
          return (
            <Pressable
              key={preset}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(preset)}
              style={[
                styles.presetChip,
                {
                  backgroundColor: active ? palette.surfaceAccent : palette.surface,
                  borderColor: active ? palette.forest : palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.typeChipText,
                  { color: active ? palette.forest : palette.foreground },
                ]}
              >
                {preset} {unit}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <NumericField
        label={label}
        unit={unit}
        value={value}
        onChangeText={onChange}
        error={error}
      />
    </View>
  );
}

export function CalculatorHeaderBanner({ id }: { id: CalculatorId }) {
  const { state } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];
  const item = loc.calculators[id];

  return (
    <View
      style={[
        styles.headerBanner,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <CalculatorIllustration
        id={id}
        primary={palette.forest}
        soft={palette.surfaceSoft}
        accent={palette.surfaceAccent}
      />
      <View style={styles.headerBannerText}>
        <Text style={[styles.headerBannerTitle, { color: palette.foreground }]}>
          {item.title}
        </Text>
        <Text style={[styles.headerBannerDesc, { color: palette.muted }]}>
          {item.description}
        </Text>
      </View>
    </View>
  );
}

export function renderCalculatorScreen(id: CalculatorId) {
  switch (id) {
    case "paint":
      return <PaintCalculatorScreen />;
    case "flooring":
      return <FlooringCalculatorScreen />;
    case "concrete":
      return <ConcreteCalculatorScreen />;
    case "wood":
      return <WoodCalculatorScreen />;
    case "fence":
      return <FenceCalculatorScreen />;
    case "renovation":
      return <RenovationCalculatorScreen />;
  }
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
  },
  rowTwo: {
    flexDirection: "row",
    gap: spacing.md,
  },
  col: {
    flex: 1,
  },
  typeGroup: {
    gap: spacing.sm,
  },
  typeLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  typeChip: {
    width: "48%",
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
  },
  typeChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  presetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs + 2,
  },
  presetChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  headerBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md + 2,
    borderRadius: radius.xl,
    borderWidth: 1,
  },
  headerBannerText: {
    flex: 1,
    gap: 2,
  },
  headerBannerTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  headerBannerDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
});
