import React, { useState, useMemo } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { useHVAC } from "../../../context/HVACContext";
import {
  AdjustmentsHorizontalIcon,
  CogIcon,
  ChartBarIcon,
  FireIcon,
  BeakerIcon,
  ScaleIcon,
  ArrowPathIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  CurrencyDollarIcon,
  MagnifyingGlassIcon,
  WrenchScrewdriverIcon,
  BuildingStorefrontIcon,
  RectangleStackIcon,
  Square3Stack3DIcon,
  CircleStackIcon,
  BoltIcon,
  CloudIcon,
  EyeIcon,
  Squares2X2Icon,
  ArrowsRightLeftIcon,
} from "@heroicons/react/24/outline";

interface DamperSpec {
  id: string;
  type: "parallel_blade" | "opposed_blade" | "butterfly" | "iris" | "louver";
  size: string;
  maxAirflow: number; // m³/h
  pressureDrop: {
    fullyOpen: number; // Pa
    halfOpen: number; // Pa
    quarterOpen: number; // Pa
  };
  leakageClass: "I" | "II" | "III" | "IV";
  operatingTemperature: {
    min: number; // °C
    max: number; // °C
  };
  material: string;
  actuator: {
    type: "electric" | "pneumatic" | "manual";
    torque: number; // Nm
    time: number; // seconds for 90° rotation
  };
  cost: number; // USD
  applications: string[];
}

interface CoilSpec {
  id: string;
  type: "heating" | "cooling" | "heat_recovery";
  rows: number;
  fins: number; // fins per inch
  faceArea: number; // m²
  capacity: {
    heating: number; // kW
    cooling: number; // kW
  };
  fluidType: "water" | "steam" | "glycol" | "refrigerant";
  pressureDrop: {
    air: number; // Pa
    fluid: number; // kPa
  };
  material: {
    tubes: string;
    fins: string;
    headers: string;
  };
  operatingConditions: {
    airFlow: number; // m³/h
    fluidFlow: number; // L/min
    airTempIn: number; // °C
    fluidTempIn: number; // °C
  };
  cost: number; // USD
  efficiency: number; // %
}

const damperDatabase: DamperSpec[] = [
  {
    id: "parallel_blade_600x600",
    type: "parallel_blade",
    size: "600x600",
    maxAirflow: 15000,
    pressureDrop: { fullyOpen: 25, halfOpen: 150, quarterOpen: 450 },
    leakageClass: "II",
    operatingTemperature: { min: -30, max: 150 },
    material: "Galvanized Steel",
    actuator: { type: "electric", torque: 15, time: 30 },
    cost: 850,
    applications: ["General Ventilation", "HVAC Systems", "Industrial"],
  },
  {
    id: "opposed_blade_800x600",
    type: "opposed_blade",
    size: "800x600",
    maxAirflow: 20000,
    pressureDrop: { fullyOpen: 20, halfOpen: 120, quarterOpen: 380 },
    leakageClass: "I",
    operatingTemperature: { min: -30, max: 150 },
    material: "Galvanized Steel",
    actuator: { type: "pneumatic", torque: 20, time: 15 },
    cost: 1200,
    applications: ["Precise Control", "VAV Systems", "Clean Rooms"],
  },
  {
    id: "butterfly_500_round",
    type: "butterfly",
    size: "Ø500",
    maxAirflow: 12000,
    pressureDrop: { fullyOpen: 30, halfOpen: 180, quarterOpen: 520 },
    leakageClass: "III",
    operatingTemperature: { min: -20, max: 120 },
    material: "Aluminum",
    actuator: { type: "electric", torque: 8, time: 20 },
    cost: 450,
    applications: ["Ductwork", "Exhaust Systems", "Simple Control"],
  },
  {
    id: "louver_1000x800",
    type: "louver",
    size: "1000x800",
    maxAirflow: 35000,
    pressureDrop: { fullyOpen: 35, halfOpen: 200, quarterOpen: 600 },
    leakageClass: "IV",
    operatingTemperature: { min: -40, max: 80 },
    material: "Aluminum",
    actuator: { type: "manual", torque: 0, time: 0 },
    cost: 650,
    applications: [
      "Outdoor Air Intake",
      "Weather Protection",
      "Natural Ventilation",
    ],
  },
];

const coilDatabase: CoilSpec[] = [
  {
    id: "heating_coil_6row",
    type: "heating",
    rows: 6,
    fins: 12,
    faceArea: 2.4,
    capacity: { heating: 120, cooling: 0 },
    fluidType: "water",
    pressureDrop: { air: 180, fluid: 35 },
    material: { tubes: "Copper", fins: "Aluminum", headers: "Steel" },
    operatingConditions: {
      airFlow: 12000,
      fluidFlow: 120,
      airTempIn: 20,
      fluidTempIn: 70,
    },
    cost: 2400,
    efficiency: 85,
  },
  {
    id: "cooling_coil_8row",
    type: "cooling",
    rows: 8,
    fins: 14,
    faceArea: 3.2,
    capacity: { heating: 0, cooling: 150 },
    fluidType: "water",
    pressureDrop: { air: 220, fluid: 45 },
    material: { tubes: "Copper", fins: "Aluminum", headers: "Steel" },
    operatingConditions: {
      airFlow: 15000,
      fluidFlow: 180,
      airTempIn: 35,
      fluidTempIn: 7,
    },
    cost: 3200,
    efficiency: 88,
  },
  {
    id: "heat_recovery_coil",
    type: "heat_recovery",
    rows: 4,
    fins: 10,
    faceArea: 1.8,
    capacity: { heating: 80, cooling: 75 },
    fluidType: "glycol",
    pressureDrop: { air: 120, fluid: 25 },
    material: { tubes: "Copper", fins: "Aluminum", headers: "Stainless Steel" },
    operatingConditions: {
      airFlow: 8000,
      fluidFlow: 90,
      airTempIn: 25,
      fluidTempIn: 35,
    },
    cost: 2800,
    efficiency: 75,
  },
];

export function DamperCoil() {
  const { state } = useHVAC();

  // Damper Configuration
  const [selectedDamperType, setSelectedDamperType] =
    useState<string>("opposed_blade");
  const [damperWidth, setDamperWidth] = useState<string>("800");
  const [damperHeight, setDamperHeight] = useState<string>("600");
  const [damperQuantity, setDamperQuantity] = useState<string>("2");
  const [controlType, setControlType] = useState<string>("modulating");
  const [installationLocation, setInstallationLocation] =
    useState<string>("supply_duct");

  // Coil Configuration
  const [selectedCoilType, setSelectedCoilType] = useState<string>("heating");
  const [coilRows, setCoilRows] = useState<string>("6");
  const [coilFins, setCoilFins] = useState<string>("12");
  const [coilFaceArea, setCoilFaceArea] = useState<string>("2.4");
  const [fluidType, setFluidType] = useState<string>("water");
  const [fluidTempIn, setFluidTempIn] = useState<string>("70");
  const [airTempIn, setAirTempIn] = useState<string>("20");
  const [targetTempOut, setTargetTempOut] = useState<string>("25");

  // Control System
  const [controlStrategy, setControlStrategy] = useState<string>("temperature");
  const [sensorType, setSensorType] = useState<string>("temperature");
  const [controllerType, setControllerType] = useState<string>("pid");
  const [responseTime, setResponseTime] = useState<string>("30");

  // Environmental Conditions
  const [ambientTemp, setAmbientTemp] = useState<string>("25");
  const [humidity, setHumidity] = useState<string>("65");
  const [operatingHours, setOperatingHours] = useState<string>("16");

  // Get total airflow from state
  const totalAirflow = state.currentDesign?.airflow?.totalAirflow || 12000;

  // Damper calculations
  const damperCalculations = useMemo(() => {
    const width = parseFloat(damperWidth) / 1000; // convert mm to m
    const height = parseFloat(damperHeight) / 1000;
    const quantity = parseInt(damperQuantity);

    const singleDamperArea = width * height;
    const totalDamperArea = singleDamperArea * quantity;
    const airVelocity =
      totalDamperArea > 0 ? totalAirflow / totalDamperArea / 3600 : 0;

    // Find matching damper from database
    const selectedDamper =
      damperDatabase.find((d) => d.type === selectedDamperType) ||
      damperDatabase[1];

    // Pressure drop calculations at different positions
    const pressureDropFullyOpen =
      selectedDamper.pressureDrop.fullyOpen * Math.pow(airVelocity / 3, 2);
    const pressureDropHalfOpen =
      selectedDamper.pressureDrop.halfOpen * Math.pow(airVelocity / 3, 2);

    // Control authority calculation
    const systemPressure = 500; // Pa, typical system pressure
    const controlAuthority =
      pressureDropHalfOpen / (systemPressure + pressureDropHalfOpen);

    // Leakage calculation
    const leakageRates = { I: 0.1, II: 0.5, III: 2.0, IV: 4.0 }; // cfm/ft² at 1 inch H2O
    const leakageRate =
      leakageRates[selectedDamper.leakageClass] * singleDamperArea * 10.764; // convert to m²

    return {
      singleArea: Math.round(singleDamperArea * 100) / 100,
      totalArea: Math.round(totalDamperArea * 100) / 100,
      airVelocity: Math.round(airVelocity * 100) / 100,
      pressureDropFullyOpen: Math.round(pressureDropFullyOpen),
      pressureDropHalfOpen: Math.round(pressureDropHalfOpen),
      controlAuthority: Math.round(controlAuthority * 100) / 100,
      leakageRate: Math.round(leakageRate * 100) / 100,
      selectedDamper,
    };
  }, [
    damperWidth,
    damperHeight,
    damperQuantity,
    selectedDamperType,
    totalAirflow,
  ]);

  // Coil calculations
  const coilCalculations = useMemo(() => {
    const rows = parseInt(coilRows);
    const fins = parseInt(coilFins);
    const faceArea = parseFloat(coilFaceArea);
    const fluidTempInValue = parseFloat(fluidTempIn);
    const airTempInValue = parseFloat(airTempIn);
    const targetTempOutValue = parseFloat(targetTempOut);

    // Find matching coil from database
    const selectedCoil =
      coilDatabase.find((c) => c.type === selectedCoilType) || coilDatabase[0];

    // Face velocity calculation
    const faceVelocity = totalAirflow / faceArea / 3600;

    // Heat transfer calculations
    const airDensity = 1.2; // kg/m��
    const airSpecificHeat = 1.005; // kJ/kg·K
    const massFlowRate = (totalAirflow * airDensity) / 3600;

    let heatTransferRate = 0;
    let fluidFlowRequired = 0;
    let effectiveness = 0;

    if (selectedCoilType === "heating") {
      heatTransferRate =
        massFlowRate * airSpecificHeat * (targetTempOutValue - airTempInValue);
      const deltaT =
        fluidTempInValue - (targetTempOutValue + airTempInValue) / 2;
      fluidFlowRequired = heatTransferRate / (4.18 * deltaT); // L/s
      effectiveness =
        (targetTempOutValue - airTempInValue) /
        (fluidTempInValue - airTempInValue);
    } else if (selectedCoilType === "cooling") {
      heatTransferRate =
        massFlowRate * airSpecificHeat * (airTempInValue - targetTempOutValue);
      const deltaT =
        (airTempInValue + targetTempOutValue) / 2 - fluidTempInValue;
      fluidFlowRequired = heatTransferRate / (4.18 * deltaT); // L/s
      effectiveness =
        (airTempInValue - targetTempOutValue) /
        (airTempInValue - fluidTempInValue);
    }

    // Pressure drop calculations
    const airPressureDrop =
      selectedCoil.pressureDrop.air * Math.pow(faceVelocity / 2.5, 1.8);
    const fluidPressureDrop =
      selectedCoil.pressureDrop.fluid * Math.pow(fluidFlowRequired / 2, 1.8);

    // Coil performance factors
    const finEfficiency = 0.85 - (fins - 8) * 0.02; // Approximate fin efficiency
    const overallEfficiency = (selectedCoil.efficiency * finEfficiency) / 100;

    // Energy consumption
    const pumpPower = (fluidFlowRequired * fluidPressureDrop) / (36 * 0.75); // kW (75% pump efficiency)
    const fanPowerIncrease =
      (airPressureDrop * totalAirflow) / (3600 * 1000 * 0.75); // kW

    return {
      faceVelocity: Math.round(faceVelocity * 100) / 100,
      heatTransferRate: Math.round(heatTransferRate * 10) / 10,
      fluidFlowRequired: Math.round(fluidFlowRequired * 100) / 100,
      effectiveness: Math.round(effectiveness * 1000) / 1000,
      airPressureDrop: Math.round(airPressureDrop),
      fluidPressureDrop: Math.round(fluidPressureDrop),
      overallEfficiency: Math.round(overallEfficiency * 1000) / 1000,
      pumpPower: Math.round(pumpPower * 100) / 100,
      fanPowerIncrease: Math.round(fanPowerIncrease * 100) / 100,
      selectedCoil,
    };
  }, [
    coilRows,
    coilFins,
    coilFaceArea,
    fluidType,
    fluidTempIn,
    airTempIn,
    targetTempOut,
    selectedCoilType,
    totalAirflow,
  ]);

  // System integration analysis
  const systemAnalysis = useMemo(() => {
    const totalPressureDrop =
      damperCalculations.pressureDropHalfOpen +
      coilCalculations.airPressureDrop;
    const totalPowerConsumption =
      coilCalculations.pumpPower + coilCalculations.fanPowerIncrease;
    const operatingHoursNum = parseFloat(operatingHours);
    const dailyEnergyConsumption = totalPowerConsumption * operatingHoursNum;
    const annualEnergyConsumption = dailyEnergyConsumption * 250; // working days
    const energyCost = annualEnergyConsumption * 0.12; // $/kWh

    // Control system performance
    const responseTimeNum = parseFloat(responseTime);
    const controlAccuracy = controllerType === "pid" ? 0.5 : 1.0; // °C
    const stabilityTime =
      responseTimeNum * (controlType === "modulating" ? 1 : 2);

    return {
      totalPressureDrop: Math.round(totalPressureDrop),
      totalPowerConsumption: Math.round(totalPowerConsumption * 100) / 100,
      dailyEnergyConsumption: Math.round(dailyEnergyConsumption * 100) / 100,
      annualEnergyConsumption: Math.round(annualEnergyConsumption),
      energyCost: Math.round(energyCost),
      controlAccuracy,
      stabilityTime: Math.round(stabilityTime),
      systemEfficiency: Math.round(
        coilCalculations.effectiveness *
          damperCalculations.controlAuthority *
          100,
      ),
    };
  }, [
    damperCalculations,
    coilCalculations,
    operatingHours,
    responseTime,
    controllerType,
    controlType,
  ]);

  // Performance recommendations
  const getRecommendations = () => {
    const recommendations = [];

    if (damperCalculations.airVelocity > 8) {
      recommendations.push({
        type: "warning",
        message:
          "High air velocity through damper may cause noise and excessive pressure drop",
      });
    }

    if (damperCalculations.controlAuthority < 0.3) {
      recommendations.push({
        type: "error",
        message:
          "Poor control authority - increase damper pressure drop or reduce system pressure",
      });
    }

    if (coilCalculations.faceVelocity > 3.5) {
      recommendations.push({
        type: "warning",
        message: "High coil face velocity may reduce heat transfer efficiency",
      });
    }

    if (coilCalculations.effectiveness > 0.9) {
      recommendations.push({
        type: "success",
        message:
          "Excellent coil effectiveness - optimal heat transfer performance",
      });
    }

    if (systemAnalysis.totalPressureDrop > 800) {
      recommendations.push({
        type: "warning",
        message:
          "High system pressure drop will increase fan power consumption",
      });
    }

    return recommendations;
  };

  const recommendations = getRecommendations();

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
              <AdjustmentsHorizontalIcon className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight">
                Damper & Coil System
              </h1>
              <p className="text-xl text-green-100 font-medium">
                Advanced air flow control and thermal management
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {damperCalculations.airVelocity}
              </div>
              <div className="text-sm text-green-200">m/s Air Velocity</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {coilCalculations.heatTransferRate}
              </div>
              <div className="text-sm text-green-200">kW Heat Transfer</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {systemAnalysis.controlAccuracy}
              </div>
              <div className="text-sm text-green-200">°C Control Accuracy</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {systemAnalysis.systemEfficiency}%
              </div>
              <div className="text-sm text-green-200">System Efficiency</div>
            </div>
          </div>
        </div>
      </div>

      {/* Damper Configuration */}
      <Block
        title="Damper Configuration & Sizing"
        defaultExpanded
        gradient="from-green-50 to-emerald-50"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <AdjustmentsHorizontalIcon className="w-5 h-5 text-green-600" />
              Damper Specifications
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Damper Type"
                type="select"
                value={selectedDamperType}
                onChange={setSelectedDamperType}
                options={[
                  { value: "parallel_blade", label: "Parallel Blade" },
                  { value: "opposed_blade", label: "Opposed Blade" },
                  { value: "butterfly", label: "Butterfly" },
                  { value: "iris", label: "Iris" },
                  { value: "louver", label: "Louver" },
                ]}
              />

              <FormField
                label="Control Type"
                type="select"
                value={controlType}
                onChange={setControlType}
                options={[
                  { value: "modulating", label: "Modulating" },
                  { value: "two_position", label: "Two Position" },
                  { value: "floating", label: "Floating" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Width (mm)"
                type="number"
                value={damperWidth}
                onChange={setDamperWidth}
                min="200"
                max="2000"
                step="50"
              />

              <FormField
                label="Height (mm)"
                type="number"
                value={damperHeight}
                onChange={setDamperHeight}
                min="200"
                max="2000"
                step="50"
              />

              <FormField
                label="Quantity"
                type="number"
                value={damperQuantity}
                onChange={setDamperQuantity}
                min="1"
                max="10"
              />
            </div>

            <FormField
              label="Installation Location"
              type="select"
              value={installationLocation}
              onChange={setInstallationLocation}
              options={[
                { value: "supply_duct", label: "Supply Duct" },
                { value: "return_duct", label: "Return Duct" },
                { value: "outdoor_air", label: "Outdoor Air Intake" },
                { value: "exhaust", label: "Exhaust" },
                { value: "mixing_box", label: "Mixing Box" },
              ]}
            />
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-semibold text-green-800 mb-3">
              Damper Performance
            </h4>
            <CalculationResults
              results={[
                {
                  label: "Single Damper Area",
                  value: damperCalculations.singleArea,
                  unit: "m²",
                },
                {
                  label: "Total Free Area",
                  value: damperCalculations.totalArea,
                  unit: "m²",
                },
                {
                  label: "Air Velocity",
                  value: damperCalculations.airVelocity,
                  unit: "m/s",
                },
                {
                  label: "Pressure Drop (Open)",
                  value: damperCalculations.pressureDropFullyOpen,
                  unit: "Pa",
                },
                {
                  label: "Pressure Drop (50%)",
                  value: damperCalculations.pressureDropHalfOpen,
                  unit: "Pa",
                },
                {
                  label: "Control Authority",
                  value: damperCalculations.controlAuthority,
                },
                {
                  label: "Leakage Rate",
                  value: damperCalculations.leakageRate,
                  unit: "m³/h",
                },
              ]}
            />
          </div>
        </div>
      </Block>

      {/* Coil Configuration */}
      <Block
        title="Coil Design & Heat Transfer"
        defaultExpanded
        gradient="from-emerald-50 to-teal-50"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FireIcon className="w-5 h-5 text-emerald-600" />
              Coil Configuration
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Coil Type"
                type="select"
                value={selectedCoilType}
                onChange={setSelectedCoilType}
                options={[
                  { value: "heating", label: "Heating Coil" },
                  { value: "cooling", label: "Cooling Coil" },
                  { value: "heat_recovery", label: "Heat Recovery" },
                ]}
              />

              <FormField
                label="Fluid Type"
                type="select"
                value={fluidType}
                onChange={setFluidType}
                options={[
                  { value: "water", label: "Water" },
                  { value: "steam", label: "Steam" },
                  { value: "glycol", label: "Glycol" },
                  { value: "refrigerant", label: "Refrigerant" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Number of Rows"
                type="number"
                value={coilRows}
                onChange={setCoilRows}
                min="2"
                max="12"
              />

              <FormField
                label="Fins per Inch"
                type="number"
                value={coilFins}
                onChange={setCoilFins}
                min="8"
                max="16"
              />

              <FormField
                label="Face Area (m²)"
                type="number"
                value={coilFaceArea}
                onChange={setCoilFaceArea}
                step="0.1"
                min="0.5"
                max="10"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Air Temp In (°C)"
                type="number"
                value={airTempIn}
                onChange={setAirTempIn}
                min="-20"
                max="50"
              />

              <FormField
                label="Fluid Temp In (°C)"
                type="number"
                value={fluidTempIn}
                onChange={setFluidTempIn}
                min="0"
                max="120"
              />

              <FormField
                label="Target Air Temp Out (°C)"
                type="number"
                value={targetTempOut}
                onChange={setTargetTempOut}
                min="-10"
                max="60"
              />
            </div>
          </div>

          <div className="bg-emerald-50 p-4 rounded-lg">
            <h4 className="font-semibold text-emerald-800 mb-3">
              Coil Performance
            </h4>
            <CalculationResults
              results={[
                {
                  label: "Face Velocity",
                  value: coilCalculations.faceVelocity,
                  unit: "m/s",
                },
                {
                  label: "Heat Transfer Rate",
                  value: coilCalculations.heatTransferRate,
                  unit: "kW",
                },
                {
                  label: "Fluid Flow Required",
                  value: coilCalculations.fluidFlowRequired,
                  unit: "L/s",
                },
                {
                  label: "Effectiveness",
                  value: coilCalculations.effectiveness,
                },
                {
                  label: "Air Pressure Drop",
                  value: coilCalculations.airPressureDrop,
                  unit: "Pa",
                },
                {
                  label: "Fluid Pressure Drop",
                  value: coilCalculations.fluidPressureDrop,
                  unit: "kPa",
                },
                {
                  label: "Overall Efficiency",
                  value: coilCalculations.overallEfficiency,
                },
              ]}
            />
          </div>
        </div>
      </Block>

      {/* Control System Integration */}
      <Block
        title="Control System Integration"
        gradient="from-teal-50 to-cyan-50"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <BoltIcon className="w-5 h-5 text-teal-600" />
              Control Configuration
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Control Strategy"
                type="select"
                value={controlStrategy}
                onChange={setControlStrategy}
                options={[
                  { value: "temperature", label: "Temperature Control" },
                  { value: "flow", label: "Flow Control" },
                  { value: "pressure", label: "Pressure Control" },
                  { value: "humidity", label: "Humidity Control" },
                ]}
              />

              <FormField
                label="Controller Type"
                type="select"
                value={controllerType}
                onChange={setControllerType}
                options={[
                  { value: "pid", label: "PID Controller" },
                  { value: "pi", label: "PI Controller" },
                  { value: "adaptive", label: "Adaptive Control" },
                  { value: "fuzzy", label: "Fuzzy Logic" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Sensor Type"
                type="select"
                value={sensorType}
                onChange={setSensorType}
                options={[
                  { value: "temperature", label: "Temperature Sensor" },
                  { value: "humidity", label: "Humidity Sensor" },
                  { value: "pressure", label: "Pressure Sensor" },
                  { value: "flow", label: "Flow Sensor" },
                ]}
              />

              <FormField
                label="Response Time (seconds)"
                type="number"
                value={responseTime}
                onChange={setResponseTime}
                min="5"
                max="300"
              />
            </div>
          </div>

          <div className="bg-teal-50 p-4 rounded-lg">
            <h4 className="font-semibold text-teal-800 mb-3">
              Control Performance
            </h4>
            <CalculationResults
              results={[
                {
                  label: "Control Accuracy",
                  value: systemAnalysis.controlAccuracy,
                  unit: "°C",
                },
                {
                  label: "Stability Time",
                  value: systemAnalysis.stabilityTime,
                  unit: "seconds",
                },
                {
                  label: "System Efficiency",
                  value: systemAnalysis.systemEfficiency,
                  unit: "%",
                },
              ]}
            />

            <div className="mt-4 p-3 bg-teal-100 rounded-lg">
              <h5 className="font-semibold text-teal-800 mb-2">
                Control Recommendations
              </h5>
              <div className="text-sm text-teal-700">
                <p>• Use PID control for precise temperature regulation</p>
                <p>• Install sensors upstream and downstream of coil</p>
                <p>• Consider adaptive control for varying loads</p>
                <p>• Implement fail-safe positions for dampers</p>
              </div>
            </div>
          </div>
        </div>
      </Block>

      {/* System Analysis & Performance */}
      <Block
        title="System Analysis & Performance"
        gradient="from-cyan-50 to-blue-50"
      >
        <div className="space-y-6">
          {/* Performance Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                {systemAnalysis.totalPressureDrop}
              </div>
              <div className="text-sm opacity-90">Total ΔP (Pa)</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                {systemAnalysis.totalPowerConsumption}
              </div>
              <div className="text-sm opacity-90">Power (kW)</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                {systemAnalysis.annualEnergyConsumption}
              </div>
              <div className="text-sm opacity-90">Annual Energy (kWh)</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-cyan-500 to-cyan-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                ${systemAnalysis.energyCost}
              </div>
              <div className="text-sm opacity-90">Annual Cost</div>
            </div>
          </div>

          {/* Detailed Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-3">
                Energy Analysis
              </h4>
              <CalculationResults
                results={[
                  {
                    label: "Daily Energy",
                    value: systemAnalysis.dailyEnergyConsumption,
                    unit: "kWh",
                  },
                  {
                    label: "Annual Energy",
                    value: systemAnalysis.annualEnergyConsumption,
                    unit: "kWh",
                  },
                  {
                    label: "Energy Cost",
                    value: systemAnalysis.energyCost,
                    unit: "$/year",
                  },
                ]}
              />
            </div>

            <div className="bg-indigo-50 p-4 rounded-lg">
              <h4 className="font-semibold text-indigo-800 mb-3">
                Component Summary
              </h4>
              <CalculationResults
                results={[
                  { label: "Damper Count", value: damperQuantity },
                  { label: "Coil Rows", value: coilRows },
                  {
                    label: "Total Airflow",
                    value: totalAirflow.toLocaleString(),
                    unit: "m³/h",
                  },
                ]}
              />
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-3">
                Performance Ratios
              </h4>
              <CalculationResults
                results={[
                  {
                    label: "Heat Transfer/Power",
                    value:
                      Math.round(
                        (coilCalculations.heatTransferRate /
                          systemAnalysis.totalPowerConsumption) *
                          10,
                      ) / 10,
                    unit: "kW/kW",
                  },
                  {
                    label: "Effectiveness",
                    value:
                      Math.round(coilCalculations.effectiveness * 1000) / 1000,
                  },
                  {
                    label: "Control Authority",
                    value: damperCalculations.controlAuthority,
                  },
                ]}
              />
            </div>
          </div>

          {/* Performance Recommendations */}
          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <MagnifyingGlassIcon className="w-5 h-5 text-blue-600" />
              Performance Assessment
            </h4>

            {recommendations.map((rec, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${
                  rec.type === "success"
                    ? "border-green-400 bg-green-50"
                    : rec.type === "warning"
                      ? "border-yellow-400 bg-yellow-50"
                      : "border-red-400 bg-red-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  {rec.type === "success" ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : rec.type === "warning" ? (
                    <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mt-0.5" />
                  ) : (
                    <ExclamationTriangleIcon className="w-5 h-5 text-red-600 mt-0.5" />
                  )}
                  <p className="text-sm">{rec.message}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Best Practices */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-4 flex items-center gap-2">
              <WrenchScrewdriverIcon className="w-5 h-5" />
              Design Best Practices
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-700">
              <div>
                <h5 className="font-semibold mb-2">Damper Guidelines:</h5>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Maintain control authority ≥ 0.3 for stable control</li>
                  <li>Keep air velocity &lt; 8 m/s to minimize noise</li>
                  <li>Use opposed blade for better control linearity</li>
                  <li>Install dampers in straight duct sections</li>
                </ul>
              </div>
              <div>
                <h5 className="font-semibold mb-2">Coil Optimization:</h5>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Face velocity 2.0-3.5 m/s for optimal performance</li>
                  <li>Add more rows for increased capacity</li>
                  <li>Higher fin density improves heat transfer</li>
                  <li>Consider bypass for frost protection</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Block>
    </div>
  );
}
