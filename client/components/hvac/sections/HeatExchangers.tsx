import React, { useState, useMemo } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { useHVAC } from "../../../context/HVACContext";

interface HeatExchanger {
  id: string;
  type: "plate" | "shell_tube" | "coil" | "finned_tube" | "air_to_air";
  name: string;
  manufacturer: string;
  model: string;
  capacity_range: { min: number; max: number }; // kW
  effectiveness: number; // 0-1
  pressure_drop: { hot: number; cold: number }; // Pa
  material: string;
  surface_area: number; // m²
  weight: number; // kg
  dimensions: { length: number; width: number; height: number };
  flow_arrangement: "parallel" | "counter" | "cross";
  operating_conditions: {
    max_temp: number;
    max_pressure: number;
    min_temp: number;
  };
  applications: string[];
  cost_factor: number; // Relative cost multiplier
}

const heatExchangerDatabase: HeatExchanger[] = [
  {
    id: "plate_hx_50",
    type: "plate",
    name: "Brazed Plate Heat Exchanger",
    manufacturer: "Alfa Laval",
    model: "CB110-50H",
    capacity_range: { min: 10, max: 100 },
    effectiveness: 0.85,
    pressure_drop: { hot: 25000, cold: 30000 },
    material: "Stainless Steel 316",
    surface_area: 15.5,
    weight: 45,
    dimensions: { length: 500, width: 300, height: 800 },
    flow_arrangement: "counter",
    operating_conditions: { max_temp: 180, max_pressure: 30, min_temp: -40 },
    applications: ["HVAC", "District Heating", "Heat Recovery"],
    cost_factor: 1.2,
  },
  {
    id: "shell_tube_100",
    type: "shell_tube",
    name: "Shell & Tube Heat Exchanger",
    manufacturer: "Xylem",
    model: "ST-100-600",
    capacity_range: { min: 50, max: 500 },
    effectiveness: 0.75,
    pressure_drop: { hot: 15000, cold: 20000 },
    material: "Carbon Steel/Copper",
    surface_area: 85.0,
    weight: 350,
    dimensions: { length: 2000, width: 600, height: 600 },
    flow_arrangement: "counter",
    operating_conditions: { max_temp: 150, max_pressure: 16, min_temp: 0 },
    applications: ["Industrial Process", "Power Generation", "Chemical"],
    cost_factor: 1.0,
  },
  {
    id: "coil_hx_25",
    type: "coil",
    name: "Hydronic Heating Coil",
    manufacturer: "Trane",
    model: "HC-25-3R",
    capacity_range: { min: 5, max: 50 },
    effectiveness: 0.7,
    pressure_drop: { hot: 12000, cold: 8000 },
    material: "Copper/Aluminum",
    surface_area: 8.5,
    weight: 25,
    dimensions: { length: 600, width: 400, height: 150 },
    flow_arrangement: "cross",
    operating_conditions: { max_temp: 120, max_pressure: 10, min_temp: 0 },
    applications: ["AHU Heating", "Fan Coil", "Heating Systems"],
    cost_factor: 0.8,
  },
  {
    id: "finned_tube_75",
    type: "finned_tube",
    name: "Finned Tube Heat Exchanger",
    manufacturer: "Kelvion",
    model: "FT-75-AL",
    capacity_range: { min: 20, max: 150 },
    effectiveness: 0.65,
    pressure_drop: { hot: 8000, cold: 15000 },
    material: "Aluminum/Copper",
    surface_area: 45.0,
    weight: 120,
    dimensions: { length: 1200, width: 800, height: 400 },
    flow_arrangement: "cross",
    operating_conditions: { max_temp: 100, max_pressure: 8, min_temp: -20 },
    applications: ["Air Conditioning", "Refrigeration", "Process Cooling"],
    cost_factor: 0.9,
  },
  {
    id: "air_to_air_150",
    type: "air_to_air",
    name: "Rotary Air-to-Air Heat Exchanger",
    manufacturer: "Swegon",
    model: "GOLD-150",
    capacity_range: { min: 30, max: 300 },
    effectiveness: 0.8,
    pressure_drop: { hot: 150, cold: 150 },
    material: "Aluminum Foil",
    surface_area: 120.0,
    weight: 180,
    dimensions: { length: 1500, width: 1500, height: 300 },
    flow_arrangement: "counter",
    operating_conditions: { max_temp: 60, max_pressure: 2, min_temp: -30 },
    applications: ["Heat Recovery Ventilation", "Energy Recovery", "HVAC"],
    cost_factor: 1.5,
  },
];

// Thermal properties for common fluids
const fluidProperties = {
  water: { cp: 4186, density: 1000, viscosity: 0.001, k: 0.6 },
  air: { cp: 1005, density: 1.225, viscosity: 0.0000181, k: 0.026 },
  glycol_30: { cp: 3800, density: 1050, viscosity: 0.0035, k: 0.45 },
  oil: { cp: 2100, density: 850, viscosity: 0.05, k: 0.15 },
};

export function HeatExchangers() {
  const { state, dispatch } = useHVAC();

  // Process requirements
  const [heatDuty, setHeatDuty] = useState<string>("50");
  const [hotFluidType, setHotFluidType] = useState<string>("water");
  const [coldFluidType, setColdFluidType] = useState<string>("water");
  const [hotInletTemp, setHotInletTemp] = useState<string>("80");
  const [hotOutletTemp, setHotOutletTemp] = useState<string>("60");
  const [coldInletTemp, setColdInletTemp] = useState<string>("20");
  const [coldOutletTemp, setColdOutletTemp] = useState<string>("40");
  const [hotFlowRate, setHotFlowRate] = useState<string>("");
  const [coldFlowRate, setColdFlowRate] = useState<string>("");

  // Design constraints
  const [maxPressureDrop, setMaxPressureDrop] = useState<string>("50000");
  const [maxDimension, setMaxDimension] = useState<string>("2000");
  const [preferredType, setPreferredType] = useState<string>("any");
  const [applicationArea, setApplicationArea] = useState<string>("hvac");

  // Selected heat exchanger
  const [selectedHX, setSelectedHX] = useState<string>("");

  // Calculate thermal properties and flow rates
  const thermalCalculations = useMemo(() => {
    const duty = parseFloat(heatDuty);
    const hotIn = parseFloat(hotInletTemp);
    const hotOut = parseFloat(hotOutletTemp);
    const coldIn = parseFloat(coldInletTemp);
    const coldOut = parseFloat(coldOutletTemp);

    if (
      isNaN(duty) ||
      isNaN(hotIn) ||
      isNaN(hotOut) ||
      isNaN(coldIn) ||
      isNaN(coldOut)
    ) {
      return null;
    }

    // Get fluid properties
    const hotFluid =
      fluidProperties[hotFluidType as keyof typeof fluidProperties];
    const coldFluid =
      fluidProperties[coldFluidType as keyof typeof fluidProperties];

    if (!hotFluid || !coldFluid) return null;

    // Calculate flow rates if not provided
    let hotFlow = parseFloat(hotFlowRate);
    let coldFlow = parseFloat(coldFlowRate);

    if (isNaN(hotFlow)) {
      // Calculate hot flow rate from heat duty and temperature difference
      hotFlow =
        (duty * 1000) / (hotFluid.cp * hotFluid.density * (hotIn - hotOut)); // m³/s
    }

    if (isNaN(coldFlow)) {
      // Calculate cold flow rate from heat duty and temperature difference
      coldFlow =
        (duty * 1000) / (coldFluid.cp * coldFluid.density * (coldOut - coldIn)); // m³/s
    }

    // Temperature differences
    const deltaT1 = hotIn - coldOut; // Hot in - Cold out
    const deltaT2 = hotOut - coldIn; // Hot out - Cold in
    const lmtd =
      deltaT1 !== deltaT2
        ? (deltaT1 - deltaT2) / Math.log(deltaT1 / deltaT2)
        : deltaT1;

    // Heat capacity rates
    const hotCapacityRate = hotFlow * hotFluid.density * hotFluid.cp; // W/K
    const coldCapacityRate = coldFlow * coldFluid.density * coldFluid.cp; // W/K
    const minCapacityRate = Math.min(hotCapacityRate, coldCapacityRate);
    const maxCapacityRate = Math.max(hotCapacityRate, coldCapacityRate);
    const capacityRatio = minCapacityRate / maxCapacityRate;

    // Required effectiveness
    const qMax = minCapacityRate * (hotIn - coldIn); // Maximum possible heat transfer
    const effectiveness = (duty * 1000) / qMax;

    return {
      hotFlow: hotFlow * 3600, // Convert to m³/h for display
      coldFlow: coldFlow * 3600,
      lmtd,
      effectiveness,
      capacityRatio,
      hotCapacityRate,
      coldCapacityRate,
      qMax: qMax / 1000, // Convert back to kW
    };
  }, [
    heatDuty,
    hotFluidType,
    coldFluidType,
    hotInletTemp,
    hotOutletTemp,
    coldInletTemp,
    coldOutletTemp,
    hotFlowRate,
    coldFlowRate,
  ]);

  // Calculate suitability score for ranking
  const calculateSuitabilityScore = (hx: HeatExchanger): number => {
    if (!thermalCalculations) return 0;

    const duty = parseFloat(heatDuty);
    let score = 0;

    // Capacity match (40% weight)
    const capacityCenter = (hx.capacity_range.min + hx.capacity_range.max) / 2;
    const capacityScore = 1 - Math.abs(duty - capacityCenter) / capacityCenter;
    score += capacityScore * 40;

    // Effectiveness match (30% weight)
    const effectivenessScore = Math.min(
      hx.effectiveness / thermalCalculations.effectiveness,
      1,
    );
    score += effectivenessScore * 30;

    // Cost factor (20% weight) - lower is better
    const costScore = 2 - hx.cost_factor; // Invert cost factor
    score += costScore * 20;

    // Compactness (10% weight) - smaller is better for HVAC
    const volume =
      (hx.dimensions.length * hx.dimensions.width * hx.dimensions.height) /
      1000000; // m³
    const compactnessScore = Math.max(0, 1 - volume / 10); // Normalize by 10 m³
    score += compactnessScore * 10;

    return Math.max(0, score);
  };

  // Filter suitable heat exchangers
  const suitableHeatExchangers = useMemo(() => {
    const duty = parseFloat(heatDuty);
    const maxPD = parseFloat(maxPressureDrop);
    const maxDim = parseFloat(maxDimension);

    if (!thermalCalculations) return [];

    let filtered = heatExchangerDatabase.filter((hx) => {
      // Capacity check
      const capacityMatch =
        duty >= hx.capacity_range.min && duty <= hx.capacity_range.max;

      // Effectiveness check
      const effectivenessMatch =
        hx.effectiveness >= thermalCalculations.effectiveness * 0.9;

      // Pressure drop check
      const pressureMatch = !isNaN(maxPD)
        ? hx.pressure_drop.hot <= maxPD && hx.pressure_drop.cold <= maxPD
        : true;

      // Dimension check
      const dimensionMatch = !isNaN(maxDim)
        ? hx.dimensions.length <= maxDim &&
          hx.dimensions.width <= maxDim &&
          hx.dimensions.height <= maxDim
        : true;

      // Type check
      const typeMatch = preferredType === "any" || hx.type === preferredType;

      // Application check
      const applicationMatch = hx.applications.some((app) =>
        app.toLowerCase().includes(applicationArea.toLowerCase()),
      );

      return (
        capacityMatch &&
        effectivenessMatch &&
        pressureMatch &&
        dimensionMatch &&
        typeMatch &&
        applicationMatch
      );
    });

    // Sort by suitability score
    filtered.sort((a, b) => {
      const scoreA = calculateSuitabilityScore(a);
      const scoreB = calculateSuitabilityScore(b);
      return scoreB - scoreA;
    });

    return filtered;
  }, [
    heatDuty,
    maxPressureDrop,
    maxDimension,
    preferredType,
    applicationArea,
    thermalCalculations,
  ]);

  // Get detailed analysis for selected heat exchanger
  const getSelectedHXAnalysis = () => {
    const hx = heatExchangerDatabase.find((h) => h.id === selectedHX);
    if (!hx || !thermalCalculations) return null;

    const duty = parseFloat(heatDuty);
    const hotIn = parseFloat(hotInletTemp);
    const coldIn = parseFloat(coldInletTemp);

    // Estimate required surface area using simple LMTD method
    const assumedU =
      hx.type === "plate" ? 3000 : hx.type === "shell_tube" ? 1000 : 500; // W/m²K
    const requiredArea = (duty * 1000) / (assumedU * thermalCalculations.lmtd);

    // Safety factors and margins
    const areaSafety = requiredArea / hx.surface_area;
    const effectivenessMargin =
      hx.effectiveness / thermalCalculations.effectiveness;

    // Pressure drop analysis
    const hotFluid =
      fluidProperties[hotFluidType as keyof typeof fluidProperties];
    const coldFluid =
      fluidProperties[coldFluidType as keyof typeof fluidProperties];

    // Simplified pressure drop estimation (actual would require detailed geometry)
    const hotVelocity =
      thermalCalculations.hotFlow / 3600 / (hx.surface_area * 0.01); // Rough estimate
    const coldVelocity =
      thermalCalculations.coldFlow / 3600 / (hx.surface_area * 0.01);

    return {
      hx,
      requiredArea,
      areaSafety,
      effectivenessMargin,
      hotVelocity,
      coldVelocity,
      suitabilityScore: calculateSuitabilityScore(hx),
    };
  };

  const selectedAnalysis = getSelectedHXAnalysis();

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-orange-500 pb-4">
        Heat Exchanger Design & Selection
      </h2>

      {/* Process Requirements */}
      <Block
        title="Process Requirements"
        defaultExpanded
        gradient="from-blue-50 to-indigo-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <FormField
            label="Heat Duty (kW)"
            type="number"
            value={heatDuty}
            onChange={setHeatDuty}
            placeholder="Required heat transfer rate"
          />

          <FormField
            label="Hot Fluid Type"
            type="select"
            value={hotFluidType}
            onChange={setHotFluidType}
            options={[
              { value: "water", label: "Water" },
              { value: "air", label: "Air" },
              { value: "glycol_30", label: "30% Glycol Solution" },
              { value: "oil", label: "Thermal Oil" },
            ]}
          />

          <FormField
            label="Cold Fluid Type"
            type="select"
            value={coldFluidType}
            onChange={setColdFluidType}
            options={[
              { value: "water", label: "Water" },
              { value: "air", label: "Air" },
              { value: "glycol_30", label: "30% Glycol Solution" },
              { value: "oil", label: "Thermal Oil" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormField
            label="Hot Inlet Temp (°C)"
            type="number"
            value={hotInletTemp}
            onChange={setHotInletTemp}
          />

          <FormField
            label="Hot Outlet Temp (°C)"
            type="number"
            value={hotOutletTemp}
            onChange={setHotOutletTemp}
          />

          <FormField
            label="Cold Inlet Temp (°C)"
            type="number"
            value={coldInletTemp}
            onChange={setColdInletTemp}
          />

          <FormField
            label="Cold Outlet Temp (°C)"
            type="number"
            value={coldOutletTemp}
            onChange={setColdOutletTemp}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <FormField
            label="Hot Flow Rate (m³/h) - Optional"
            type="number"
            value={hotFlowRate}
            onChange={setHotFlowRate}
            placeholder="Leave blank to calculate"
          />

          <FormField
            label="Cold Flow Rate (m³/h) - Optional"
            type="number"
            value={coldFlowRate}
            onChange={setColdFlowRate}
            placeholder="Leave blank to calculate"
          />
        </div>
      </Block>

      {/* Design Constraints */}
      <Block title="Design Constraints" gradient="from-green-50 to-teal-50">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormField
            label="Max Pressure Drop (Pa)"
            type="number"
            value={maxPressureDrop}
            onChange={setMaxPressureDrop}
            placeholder="Maximum allowable ΔP"
          />

          <FormField
            label="Max Dimension (mm)"
            type="number"
            value={maxDimension}
            onChange={setMaxDimension}
            placeholder="Space constraints"
          />

          <FormField
            label="Preferred Type"
            type="select"
            value={preferredType}
            onChange={setPreferredType}
            options={[
              { value: "any", label: "Any Type" },
              { value: "plate", label: "Plate Heat Exchanger" },
              { value: "shell_tube", label: "Shell & Tube" },
              { value: "coil", label: "Coil Type" },
              { value: "finned_tube", label: "Finned Tube" },
              { value: "air_to_air", label: "Air-to-Air" },
            ]}
          />

          <FormField
            label="Application"
            type="select"
            value={applicationArea}
            onChange={setApplicationArea}
            options={[
              { value: "hvac", label: "HVAC Systems" },
              { value: "industrial", label: "Industrial Process" },
              { value: "power", label: "Power Generation" },
              { value: "refrigeration", label: "Refrigeration" },
              { value: "heat_recovery", label: "Heat Recovery" },
            ]}
          />
        </div>
      </Block>

      {/* Thermal Analysis */}
      {thermalCalculations && (
        <Block
          title="Thermal Analysis Results"
          defaultExpanded
          gradient="from-yellow-50 to-orange-50"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-lg mb-3">
                Calculated Flow Rates
              </h4>
              <CalculationResults
                results={[
                  {
                    label: "Hot Fluid Flow Rate",
                    value: thermalCalculations.hotFlow.toFixed(1),
                    unit: "m³/h",
                  },
                  {
                    label: "Cold Fluid Flow Rate",
                    value: thermalCalculations.coldFlow.toFixed(1),
                    unit: "m³/h",
                  },
                  {
                    label: "Hot Capacity Rate",
                    value: (thermalCalculations.hotCapacityRate / 1000).toFixed(
                      1,
                    ),
                    unit: "kW/K",
                  },
                  {
                    label: "Cold Capacity Rate",
                    value: (
                      thermalCalculations.coldCapacityRate / 1000
                    ).toFixed(1),
                    unit: "kW/K",
                  },
                ]}
              />
            </div>

            <div>
              <h4 className="font-semibold text-lg mb-3">
                Thermal Performance
              </h4>
              <CalculationResults
                results={[
                  {
                    label: "Log Mean Temperature Difference",
                    value: thermalCalculations.lmtd.toFixed(1),
                    unit: "°C",
                  },
                  {
                    label: "Required Effectiveness",
                    value: (thermalCalculations.effectiveness * 100).toFixed(1),
                    unit: "%",
                  },
                  {
                    label: "Capacity Rate Ratio",
                    value: thermalCalculations.capacityRatio.toFixed(3),
                  },
                  {
                    label: "Maximum Heat Transfer",
                    value: thermalCalculations.qMax.toFixed(1),
                    unit: "kW",
                  },
                ]}
              />
            </div>
          </div>
        </Block>
      )}

      {/* Heat Exchanger Selection */}
      <Block
        title="Recommended Heat Exchangers"
        defaultExpanded
        gradient="from-purple-50 to-pink-50"
      >
        {suitableHeatExchangers.length > 0 ? (
          <div className="space-y-4">
            {suitableHeatExchangers.map((hx) => {
              const score = calculateSuitabilityScore(hx);

              return (
                <div
                  key={hx.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedHX === hx.id
                      ? "border-orange-500 bg-orange-50 shadow-md"
                      : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                  }`}
                  onClick={() => setSelectedHX(hx.id)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-semibold text-lg">{hx.name}</h4>
                      <p className="text-gray-600">
                        {hx.manufacturer} • {hx.model}
                      </p>
                      <p className="text-sm text-gray-500">
                        {hx.type.replace("_", " ").toUpperCase()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-orange-600">
                        {score.toFixed(0)}% Match
                      </div>
                      <div className="text-sm text-gray-500">
                        Effectiveness: {(hx.effectiveness * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Capacity Range:</span>
                      <div className="font-medium">
                        {hx.capacity_range.min}-{hx.capacity_range.max} kW
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-500">Surface Area:</span>
                      <div className="font-medium">{hx.surface_area} m²</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Material:</span>
                      <div className="font-medium">{hx.material}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Weight:</span>
                      <div className="font-medium">{hx.weight} kg</div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {hx.applications.slice(0, 3).map((app, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                      >
                        {app}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600">
              No suitable heat exchangers found. Try adjusting your
              requirements.
            </p>
          </div>
        )}
      </Block>

      {/* Detailed Analysis for Selected HX */}
      {selectedAnalysis && (
        <Block
          title="Selected Heat Exchanger Analysis"
          defaultExpanded
          gradient="from-red-50 to-orange-50"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Analysis */}
            <div>
              <h4 className="font-semibold text-lg mb-4">
                Performance Analysis
              </h4>
              <CalculationResults
                results={[
                  {
                    label: "Required Surface Area",
                    value: selectedAnalysis.requiredArea.toFixed(1),
                    unit: "m²",
                  },
                  {
                    label: "Available Surface Area",
                    value: selectedAnalysis.hx.surface_area,
                    unit: "m²",
                  },
                  {
                    label: "Area Safety Factor",
                    value: selectedAnalysis.areaSafety.toFixed(2),
                  },
                  {
                    label: "Effectiveness Margin",
                    value: selectedAnalysis.effectivenessMargin.toFixed(2),
                  },
                  {
                    label: "Suitability Score",
                    value: selectedAnalysis.suitabilityScore.toFixed(0),
                    unit: "%",
                  },
                ]}
              />
            </div>

            {/* Physical Properties */}
            <div>
              <h4 className="font-semibold text-lg mb-4">
                Physical Properties
              </h4>
              <CalculationResults
                results={[
                  {
                    label: "Length",
                    value: selectedAnalysis.hx.dimensions.length,
                    unit: "mm",
                  },
                  {
                    label: "Width",
                    value: selectedAnalysis.hx.dimensions.width,
                    unit: "mm",
                  },
                  {
                    label: "Height",
                    value: selectedAnalysis.hx.dimensions.height,
                    unit: "mm",
                  },
                  {
                    label: "Weight",
                    value: selectedAnalysis.hx.weight,
                    unit: "kg",
                  },
                  {
                    label: "Flow Arrangement",
                    value: selectedAnalysis.hx.flow_arrangement,
                  },
                  {
                    label: "Max Operating Temp",
                    value: selectedAnalysis.hx.operating_conditions.max_temp,
                    unit: "°C",
                  },
                ]}
              />
            </div>
          </div>

          {/* Pressure Drop Analysis */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-3">Pressure Drop Analysis</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Hot Side ΔP:</span>
                <div className="font-medium">
                  {selectedAnalysis.hx.pressure_drop.hot.toLocaleString()} Pa
                </div>
              </div>
              <div>
                <span className="text-gray-600">Cold Side ΔP:</span>
                <div className="font-medium">
                  {selectedAnalysis.hx.pressure_drop.cold.toLocaleString()} Pa
                </div>
              </div>
              <div>
                <span className="text-gray-600">Hot Velocity:</span>
                <div className="font-medium">
                  {selectedAnalysis.hotVelocity.toFixed(2)} m/s
                </div>
              </div>
              <div>
                <span className="text-gray-600">Cold Velocity:</span>
                <div className="font-medium">
                  {selectedAnalysis.coldVelocity.toFixed(2)} m/s
                </div>
              </div>
            </div>
          </div>

          {/* Design Recommendations */}
          <div className="mt-6">
            <h4 className="font-semibold mb-3">Design Recommendations</h4>
            <div className="space-y-2">
              {selectedAnalysis.areaSafety < 1.0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
                  <strong>Warning:</strong> Heat exchanger may be undersized.
                  Consider a larger unit or multiple units in parallel.
                </div>
              )}
              {selectedAnalysis.areaSafety > 2.0 && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded text-yellow-800 text-sm">
                  <strong>Note:</strong> Heat exchanger is significantly
                  oversized. Consider a smaller, more economical unit.
                </div>
              )}
              {selectedAnalysis.effectivenessMargin > 1.2 && (
                <div className="p-3 bg-green-50 border border-green-200 rounded text-green-800 text-sm">
                  <strong>Good:</strong> Heat exchanger has excellent thermal
                  performance margin.
                </div>
              )}
              {thermalCalculations &&
                thermalCalculations.effectiveness > 0.9 && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded text-blue-800 text-sm">
                    <strong>Info:</strong> High effectiveness requirement.
                    Consider counter-flow arrangement for best performance.
                  </div>
                )}
            </div>
          </div>
        </Block>
      )}
    </div>
  );
}
