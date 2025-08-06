import React, { useState, useMemo } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { useHVAC } from "../../../context/HVACContext";
import {
  BookmarkIcon,
  DocumentDuplicateIcon,
  TrashIcon,
  PlusIcon,
  ChartBarIcon,
  BuildingStorefrontIcon,
  FireIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

interface ACUnit {
  id: string;
  model: string;
  manufacturer: string;
  type: "split" | "packaged" | "vrf" | "chiller";
  capacity_kw: number;
  capacity_btu: number;
  power_kw: number;
  eer: number;
  cop: number;
  airflow_m3h: number;
  noise_level: number;
  refrigerant: string;
  weight_kg: number;
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  operating_range: {
    min_temp: number;
    max_temp: number;
    min_humidity: number;
    max_humidity: number;
  };
  features: string[];
}

const acUnitsDatabase: ACUnit[] = [
  {
    id: "daikin_vrf_24",
    model: "VRV X Series VRV240",
    manufacturer: "Daikin",
    type: "vrf",
    capacity_kw: 24.0,
    capacity_btu: 81900,
    power_kw: 6.8,
    eer: 12.0,
    cop: 3.53,
    airflow_m3h: 4800,
    noise_level: 58,
    refrigerant: "R410A",
    weight_kg: 285,
    dimensions: { length: 1500, width: 1200, height: 1650 },
    operating_range: {
      min_temp: -20,
      max_temp: 50,
      min_humidity: 20,
      max_humidity: 90,
    },
    features: [
      "Variable Refrigerant Flow",
      "Heat Recovery",
      "Inverter Control",
      "Smart Control",
    ],
  },
  {
    id: "carrier_packaged_30",
    model: "AquaForce 30XW",
    manufacturer: "Carrier",
    type: "chiller",
    capacity_kw: 30.0,
    capacity_btu: 102400,
    power_kw: 8.5,
    eer: 11.8,
    cop: 3.47,
    airflow_m3h: 6000,
    noise_level: 62,
    refrigerant: "R134a",
    weight_kg: 450,
    dimensions: { length: 2100, width: 1500, height: 1800 },
    operating_range: {
      min_temp: -10,
      max_temp: 45,
      min_humidity: 15,
      max_humidity: 95,
    },
    features: [
      "Scroll Compressor",
      "Microprocessor Control",
      "High Efficiency",
      "Low Noise",
    ],
  },
  {
    id: "mitsubishi_split_18",
    model: "MSZ-FH18NA",
    manufacturer: "Mitsubishi",
    type: "split",
    capacity_kw: 18.0,
    capacity_btu: 61400,
    power_kw: 5.2,
    eer: 11.8,
    cop: 3.46,
    airflow_m3h: 3600,
    noise_level: 45,
    refrigerant: "R410A",
    weight_kg: 125,
    dimensions: { length: 1200, width: 900, height: 1400 },
    operating_range: {
      min_temp: -15,
      max_temp: 48,
      min_humidity: 20,
      max_humidity: 85,
    },
    features: [
      "Inverter Technology",
      "Wi-Fi Control",
      "Advanced Filtration",
      "Quiet Operation",
    ],
  },
  {
    id: "trane_packaged_40",
    model: "Precedent Series TCGD40",
    manufacturer: "Trane",
    type: "packaged",
    capacity_kw: 40.0,
    capacity_btu: 136500,
    power_kw: 11.2,
    eer: 12.2,
    cop: 3.57,
    airflow_m3h: 8000,
    noise_level: 65,
    refrigerant: "R410A",
    weight_kg: 680,
    dimensions: { length: 2500, width: 1800, height: 2000 },
    operating_range: {
      min_temp: -25,
      max_temp: 52,
      min_humidity: 10,
      max_humidity: 95,
    },
    features: [
      "Variable Speed Drive",
      "Advanced Controls",
      "High Efficiency",
      "Modular Design",
    ],
  },
  {
    id: "york_chiller_50",
    model: "YVWA Magnetic Bearing",
    manufacturer: "York",
    type: "chiller",
    capacity_kw: 50.0,
    capacity_btu: 170600,
    power_kw: 13.8,
    eer: 12.4,
    cop: 3.62,
    airflow_m3h: 10000,
    noise_level: 70,
    refrigerant: "R134a",
    weight_kg: 950,
    dimensions: { length: 3000, width: 2000, height: 2200 },
    operating_range: {
      min_temp: -30,
      max_temp: 55,
      min_humidity: 5,
      max_humidity: 98,
    },
    features: [
      "Magnetic Bearing Technology",
      "Variable Speed",
      "Smart Controls",
      "High COP",
    ],
  },
];

const performanceFactors = {
  altitude: {
    0: 1.0,
    500: 0.98,
    1000: 0.96,
    1500: 0.94,
    2000: 0.92,
  },
  temperature: {
    35: 1.0,
    40: 0.95,
    45: 0.9,
    50: 0.85,
  },
};

export function ACStation() {
  const { state, dispatch } = useHVAC();

  // Design management state
  const [designName, setDesignName] = useState<string>("");
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);
  const [showDesignManager, setShowDesignManager] = useState<boolean>(false);

  // Selection criteria
  const [requiredCapacity, setRequiredCapacity] = useState<string>("25");
  const [preferredType, setPreferredType] = useState<string>("any");
  const [maxBudget, setMaxBudget] = useState<string>("");
  const [priorityFactor, setPriorityFactor] = useState<
    "efficiency" | "cost" | "capacity" | "noise"
  >("efficiency");

  // Environmental conditions
  const [ambientTemp, setAmbientTemp] = useState<string>("35");
  const [altitude, setAltitude] = useState<string>("0");
  const [operatingHours, setOperatingHours] = useState<string>("12");
  const [loadFactor, setLoadFactor] = useState<string>("0.8");

  // Selected unit
  const [selectedUnit, setSelectedUnit] = useState<string>("");

  // Advanced calculations
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // Filter and sort AC units based on criteria
  const filteredUnits = useMemo(() => {
    const capacity = parseFloat(requiredCapacity);
    if (isNaN(capacity)) return acUnitsDatabase;

    let filtered = acUnitsDatabase.filter((unit) => {
      const capacityMatch =
        unit.capacity_kw >= capacity * 0.9 &&
        unit.capacity_kw <= capacity * 1.3;
      const typeMatch = preferredType === "any" || unit.type === preferredType;
      return capacityMatch && typeMatch;
    });

    // Sort by priority factor
    filtered.sort((a, b) => {
      switch (priorityFactor) {
        case "efficiency":
          return b.cop - a.cop;
        case "capacity":
          return (
            Math.abs(a.capacity_kw - capacity) -
            Math.abs(b.capacity_kw - capacity)
          );
        case "noise":
          return a.noise_level - b.noise_level;
        case "cost":
          // Simplified cost estimation based on capacity and efficiency
          const costA = (a.capacity_kw * 1000) / a.cop;
          const costB = (b.capacity_kw * 1000) / b.cop;
          return costA - costB;
        default:
          return 0;
      }
    });

    return filtered;
  }, [requiredCapacity, preferredType, priorityFactor]);

  // Calculate performance adjustments
  const calculateAdjustedPerformance = (unit: ACUnit) => {
    const temp = parseFloat(ambientTemp);
    const alt = parseFloat(altitude);

    let tempFactor = 1.0;
    let altFactor = 1.0;

    // Temperature derating
    if (temp <= 35) tempFactor = 1.0;
    else if (temp <= 40) tempFactor = 0.95;
    else if (temp <= 45) tempFactor = 0.9;
    else tempFactor = 0.85;

    // Altitude derating
    if (alt <= 0) altFactor = 1.0;
    else if (alt <= 500) altFactor = 0.98;
    else if (alt <= 1000) altFactor = 0.96;
    else if (alt <= 1500) altFactor = 0.94;
    else altFactor = 0.92;

    const adjustedCapacity = unit.capacity_kw * tempFactor * altFactor;
    const adjustedPower = unit.power_kw / (tempFactor * altFactor);
    const adjustedCOP = adjustedCapacity / adjustedPower;

    return {
      adjustedCapacity,
      adjustedPower,
      adjustedCOP,
      tempFactor,
      altFactor,
    };
  };

  // Calculate annual operating costs
  const calculateOperatingCosts = (unit: ACUnit) => {
    const hours = parseFloat(operatingHours) || 12;
    const factor = parseFloat(loadFactor) || 0.8;
    const performance = calculateAdjustedPerformance(unit);

    const dailyConsumption = performance.adjustedPower * hours * factor; // kWh/day
    const annualConsumption = dailyConsumption * 365; // kWh/year
    const electricityRate = 0.12; // $/kWh (adjustable)
    const annualCost = annualConsumption * electricityRate;

    return {
      dailyConsumption: dailyConsumption.toFixed(1),
      annualConsumption: annualConsumption.toFixed(0),
      annualCost: annualCost.toFixed(0),
    };
  };

  // Get unit details for selected unit
  const getSelectedUnitDetails = () => {
    const unit = acUnitsDatabase.find((u) => u.id === selectedUnit);
    if (!unit) return null;

    const performance = calculateAdjustedPerformance(unit);
    const costs = calculateOperatingCosts(unit);

    return { unit, performance, costs };
  };

  const unitDetails = getSelectedUnitDetails();

  // Generate sizing recommendations
  const generateSizingRecommendations = () => {
    const capacity = parseFloat(requiredCapacity);
    if (isNaN(capacity)) return [];

    const recommendations = [];

    // Safety factor recommendation
    if (capacity < 20) {
      recommendations.push({
        label: "Safety Factor",
        recommendation:
          "15-20% oversizing recommended for residential applications",
        priority: "medium",
      });
    } else {
      recommendations.push({
        label: "Safety Factor",
        recommendation:
          "10-15% oversizing recommended for commercial applications",
        priority: "medium",
      });
    }

    // Efficiency recommendation
    const bestCOP = Math.max(...filteredUnits.map((u) => u.cop));
    recommendations.push({
      label: "Efficiency Target",
      recommendation: `Target COP ≥ ${(bestCOP * 0.9).toFixed(2)} for optimal energy savings`,
      priority: "high",
    });

    // Noise level recommendation
    recommendations.push({
      label: "Noise Level",
      recommendation:
        "Consider units with noise level < 60 dB for occupied spaces",
      priority: "medium",
    });

    return recommendations;
  };

  const sizingRecommendations = generateSizingRecommendations();

  // Design management functions
  const saveCurrentDesign = () => {
    if (!designName.trim()) return;
    dispatch({
      type: "SAVE_DESIGN",
      payload: { name: designName.trim() },
    });
    setDesignName("");
    setShowSaveModal(false);
  };

  const loadDesign = (designId: string) => {
    dispatch({ type: "LOAD_DESIGN", payload: designId });
  };

  const deleteDesign = (designId: string) => {
    dispatch({ type: "DELETE_DESIGN", payload: designId });
  };

  const generateCombinedReport = () => {
    // This would trigger the report generation with all saved designs
    dispatch({ type: "SET_ACTIVE_SECTION", payload: "report" });
  };

  const currentDesign = state.activeDesignId
    ? state.savedDesigns.find((d) => d.id === state.activeDesignId)
    : null;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
              <BuildingStorefrontIcon className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight">
                Textile Factory AC Station Design
              </h1>
              <p className="text-xl text-purple-100 font-medium">
                Professional saloon climate control system design
              </p>
            </div>
          </div>

          {currentDesign && (
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <h3 className="font-semibold text-lg mb-2">
                Current Design: {currentDesign.name}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-purple-200">Total Area</div>
                  <div className="font-bold">
                    {currentDesign.summary.totalArea.toFixed(0)} m²
                  </div>
                </div>
                <div>
                  <div className="text-purple-200">Equipment</div>
                  <div className="font-bold">
                    {currentDesign.summary.equipmentCount} units
                  </div>
                </div>
                <div>
                  <div className="text-purple-200">Capacity</div>
                  <div className="font-bold">
                    {currentDesign.summary.totalCapacity.toFixed(0)} kW
                  </div>
                </div>
                <div>
                  <div className="text-purple-200">Est. Cost</div>
                  <div className="font-bold">
                    ${currentDesign.summary.estimatedCost.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Design Management Section */}
      <Block
        title="Design Management"
        defaultExpanded
        gradient="from-indigo-50 to-purple-50"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Save Current Design */}
          <div className="bg-white p-6 rounded-xl border border-indigo-200 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BookmarkIcon className="w-5 h-5 text-indigo-600" />
              Save Current Design
            </h3>
            <div className="space-y-4">
              <FormField
                label="Design Name"
                type="text"
                value={designName}
                onChange={setDesignName}
                placeholder="e.g., Main Production Hall AC, Quality Control Area AC"
              />
              <button
                onClick={saveCurrentDesign}
                disabled={!designName.trim()}
                className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                <BookmarkIcon className="w-4 h-4" />
                Save Design for Textile Factory
              </button>
            </div>
          </div>

          {/* Saved Designs Overview */}
          <div className="bg-white p-6 rounded-xl border border-purple-200 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <DocumentDuplicateIcon className="w-5 h-5 text-purple-600" />
              Saved Designs ({state.savedDesigns.length})
            </h3>

            {state.savedDesigns.length > 0 ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-gray-600">Total Area</div>
                    <div className="font-bold text-xl text-purple-600">
                      {state.savedDesigns
                        .reduce((sum, d) => sum + d.summary.totalArea, 0)
                        .toFixed(0)}{" "}
                      m²
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-600">Total Capacity</div>
                    <div className="font-bold text-xl text-purple-600">
                      {state.savedDesigns
                        .reduce((sum, d) => sum + d.summary.totalCapacity, 0)
                        .toFixed(0)}{" "}
                      kW
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={generateCombinedReport}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    <DocumentTextIcon className="w-4 h-4" />
                    Combined Report
                  </button>
                  <button
                    onClick={() => setShowDesignManager(!showDesignManager)}
                    className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    <ChartBarIcon className="w-4 h-4" />
                    Manage Designs
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">
                No designs saved yet. Save your first textile factory AC design
                above.
              </p>
            )}
          </div>
        </div>

        {/* Design Manager Expanded View */}
        {showDesignManager && state.savedDesigns.length > 0 && (
          <div className="mt-6 bg-gray-50 p-6 rounded-xl border border-gray-200">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              Manage Textile Factory Designs
            </h4>
            <div className="grid gap-4">
              {state.savedDesigns.map((design) => (
                <div
                  key={design.id}
                  className="bg-white p-4 rounded-lg border border-gray-200 flex items-center justify-between"
                >
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900">{design.name}</h5>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Area:</span>{" "}
                        {design.summary.totalArea.toFixed(0)} m²
                      </div>
                      <div>
                        <span className="font-medium">Capacity:</span>{" "}
                        {design.summary.totalCapacity.toFixed(0)} kW
                      </div>
                      <div>
                        <span className="font-medium">Equipment:</span>{" "}
                        {design.summary.equipmentCount} units
                      </div>
                      <div>
                        <span className="font-medium">Cost:</span> $
                        {design.summary.estimatedCost.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Created: {new Date(design.createdAt).toLocaleDateString()}{" "}
                      • Modified:{" "}
                      {new Date(design.lastModified).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => loadDesign(design.id)}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                    >
                      Load
                    </button>
                    <button
                      onClick={() => deleteDesign(design.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Block>

      {/* Selection Criteria */}
      <Block
        title="Selection Criteria"
        defaultExpanded
        gradient="from-blue-50 to-indigo-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <FormField
            label="Required Capacity (kW)"
            type="number"
            value={requiredCapacity}
            onChange={setRequiredCapacity}
            placeholder="Enter cooling capacity"
          />

          <FormField
            label="Preferred Type"
            type="select"
            value={preferredType}
            onChange={setPreferredType}
            options={[
              { value: "any", label: "Any Type" },
              { value: "split", label: "Split System" },
              { value: "packaged", label: "Packaged Unit" },
              { value: "vrf", label: "VRF System" },
              { value: "chiller", label: "Chiller System" },
            ]}
          />

          <FormField
            label="Priority Factor"
            type="select"
            value={priorityFactor}
            onChange={(value) =>
              setPriorityFactor(
                value as "efficiency" | "cost" | "capacity" | "noise",
              )
            }
            options={[
              { value: "efficiency", label: "Energy Efficiency" },
              { value: "cost", label: "Operating Cost" },
              { value: "capacity", label: "Capacity Match" },
              { value: "noise", label: "Low Noise" },
            ]}
          />

          <FormField
            label="Max Budget ($)"
            type="number"
            value={maxBudget}
            onChange={setMaxBudget}
            placeholder="Optional budget limit"
          />
        </div>
      </Block>

      {/* Environmental Conditions */}
      <Block title="Operating Conditions" gradient="from-green-50 to-teal-50">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormField
            label="Ambient Temperature (°C)"
            type="number"
            value={ambientTemp}
            onChange={setAmbientTemp}
            placeholder="Design temperature"
          />

          <FormField
            label="Altitude (m)"
            type="number"
            value={altitude}
            onChange={setAltitude}
            placeholder="Installation altitude"
          />

          <FormField
            label="Daily Operating Hours"
            type="number"
            value={operatingHours}
            onChange={setOperatingHours}
            placeholder="Hours per day"
          />

          <FormField
            label="Load Factor"
            type="number"
            value={loadFactor}
            onChange={setLoadFactor}
            step="0.1"
            min="0.1"
            max="1.0"
            placeholder="0.8 typical"
          />
        </div>
      </Block>

      {/* Equipment Selection Results */}
      <Block
        title="Recommended Equipment"
        defaultExpanded
        gradient="from-yellow-50 to-orange-50"
      >
        {filteredUnits.length > 0 ? (
          <div className="space-y-4">
            <div className="grid gap-4">
              {filteredUnits.slice(0, 5).map((unit) => {
                const performance = calculateAdjustedPerformance(unit);
                const costs = calculateOperatingCosts(unit);

                return (
                  <div
                    key={unit.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedUnit === unit.id
                        ? "border-blue-500 bg-blue-50 shadow-md"
                        : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                    }`}
                    onClick={() => setSelectedUnit(unit.id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold text-lg">{unit.model}</h4>
                        <p className="text-gray-600">
                          {unit.manufacturer} • {unit.type.toUpperCase()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-blue-600">
                          {performance.adjustedCapacity.toFixed(1)} kW
                        </div>
                        <div className="text-sm text-gray-500">
                          COP: {performance.adjustedCOP.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Power:</span>
                        <div className="font-medium">
                          {performance.adjustedPower.toFixed(1)} kW
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Airflow:</span>
                        <div className="font-medium">
                          {unit.airflow_m3h.toLocaleString()} m³/h
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Noise:</span>
                        <div className="font-medium">{unit.noise_level} dB</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Annual Cost:</span>
                        <div className="font-medium">${costs.annualCost}</div>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {unit.features.slice(0, 3).map((feature, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600">
              No units match your criteria. Try adjusting the capacity or type
              requirements.
            </p>
          </div>
        )}
      </Block>

      {/* Detailed Analysis for Selected Unit */}
      {unitDetails && (
        <Block
          title="Selected Unit Analysis"
          defaultExpanded
          gradient="from-purple-50 to-pink-50"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Technical Specifications */}
            <div>
              <h4 className="font-semibold text-lg mb-4">
                Technical Specifications
              </h4>
              <div className="space-y-3">
                <CalculationResults
                  results={[
                    { label: "Model", value: unitDetails.unit.model },
                    {
                      label: "Manufacturer",
                      value: unitDetails.unit.manufacturer,
                    },
                    {
                      label: "Type",
                      value: unitDetails.unit.type.toUpperCase(),
                    },
                    {
                      label: "Nominal Capacity",
                      value: unitDetails.unit.capacity_kw,
                      unit: "kW",
                    },
                    {
                      label: "Nominal Power",
                      value: unitDetails.unit.power_kw,
                      unit: "kW",
                    },
                    {
                      label: "Nominal COP",
                      value: unitDetails.unit.cop.toFixed(2),
                    },
                    {
                      label: "Refrigerant",
                      value: unitDetails.unit.refrigerant,
                    },
                    {
                      label: "Weight",
                      value: unitDetails.unit.weight_kg,
                      unit: "kg",
                    },
                  ]}
                />
              </div>
            </div>

            {/* Performance Analysis */}
            <div>
              <h4 className="font-semibold text-lg mb-4">
                Performance at Operating Conditions
              </h4>
              <div className="space-y-3">
                <CalculationResults
                  results={[
                    {
                      label: "Adjusted Capacity",
                      value:
                        unitDetails.performance.adjustedCapacity.toFixed(1),
                      unit: "kW",
                    },
                    {
                      label: "Adjusted Power",
                      value: unitDetails.performance.adjustedPower.toFixed(1),
                      unit: "kW",
                    },
                    {
                      label: "Adjusted COP",
                      value: unitDetails.performance.adjustedCOP.toFixed(2),
                    },
                    {
                      label: "Temperature Factor",
                      value: (unitDetails.performance.tempFactor * 100).toFixed(
                        0,
                      ),
                      unit: "%",
                    },
                    {
                      label: "Altitude Factor",
                      value: (unitDetails.performance.altFactor * 100).toFixed(
                        0,
                      ),
                      unit: "%",
                    },
                    {
                      label: "Daily Consumption",
                      value: unitDetails.costs.dailyConsumption,
                      unit: "kWh",
                    },
                    {
                      label: "Annual Consumption",
                      value: unitDetails.costs.annualConsumption,
                      unit: "kWh",
                    },
                    {
                      label: "Annual Operating Cost",
                      value: "$" + unitDetails.costs.annualCost,
                    },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Dimensions and Installation */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-3">
              Dimensions & Installation Requirements
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Length:</span>
                <div className="font-medium">
                  {unitDetails.unit.dimensions.length} mm
                </div>
              </div>
              <div>
                <span className="text-gray-600">Width:</span>
                <div className="font-medium">
                  {unitDetails.unit.dimensions.width} mm
                </div>
              </div>
              <div>
                <span className="text-gray-600">Height:</span>
                <div className="font-medium">
                  {unitDetails.unit.dimensions.height} mm
                </div>
              </div>
              <div>
                <span className="text-gray-600">Floor Area:</span>
                <div className="font-medium">
                  {(
                    (unitDetails.unit.dimensions.length *
                      unitDetails.unit.dimensions.width) /
                    1000000
                  ).toFixed(1)}{" "}
                  m²
                </div>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="mt-4">
            <h4 className="font-semibold mb-3">Features & Benefits</h4>
            <div className="flex flex-wrap gap-2">
              {unitDetails.unit.features.map((feature, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        </Block>
      )}

      {/* Engineering Recommendations */}
      <Block
        title="Engineering Recommendations"
        gradient="from-green-50 to-emerald-50"
      >
        <div className="space-y-4">
          {sizingRecommendations.map((rec, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border-l-4 ${
                rec.priority === "high"
                  ? "border-red-400 bg-red-50"
                  : rec.priority === "medium"
                    ? "border-yellow-400 bg-yellow-50"
                    : "border-green-400 bg-green-50"
              }`}
            >
              <h4 className="font-semibold">{rec.label}</h4>
              <p className="text-sm mt-1">{rec.recommendation}</p>
            </div>
          ))}

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">
              Additional Considerations
            </h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Ensure adequate clearance for maintenance and airflow</li>
              <li>• Consider future expansion requirements</li>
              <li>• Verify electrical supply capacity</li>
              <li>• Plan for condensate drainage</li>
              <li>• Consider noise impact on adjacent spaces</li>
              <li>• Review local codes and energy efficiency requirements</li>
            </ul>
          </div>
        </div>
      </Block>
    </div>
  );
}
