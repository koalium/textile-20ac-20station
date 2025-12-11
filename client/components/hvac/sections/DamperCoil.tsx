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
  CalculatorIcon,
  BeakerIcon as ThermometerIcon,
  CubeIcon,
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
  hasFins: boolean;
  faceArea: number; // m²
  height: number; // m
  width: number; // m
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
    id: "parallel_blade_1520-2880",
    type: "parallel_blade",
    size: "1520*2880",
    maxAirflow: 144000,
    pressureDrop: { fullyOpen: 25, halfOpen: 150, quarterOpen: 450 },
    leakageClass: "II",
    operatingTemperature: { min: -30, max: 150 },
    material: "Galvanized Steel",
    actuator: { type: "electric", torque: 24, time: 30 },
    cost: 2850,
    applications: ["General Ventilation", "HVAC Systems", "Industrial"],
  },
  {
    id: "opposed_blade_1520-2080",
    type: "opposed_blade",
    size: "1520*2080",
    maxAirflow: 113000,
    pressureDrop: { fullyOpen: 20, halfOpen: 120, quarterOpen: 380 },
    leakageClass: "I",
    operatingTemperature: { min: -30, max: 150 },
    material: "Galvanized Steel",
    actuator: { type: "electric", torque: 20, time: 15 },
    cost: 2320,
    applications: ["Precise Control", "VAV Systems", "Clean Rooms"],
  },
  {
    id: "opposed_blade_1520-1520",
    type: "opposed_blade",
    size: "1520*1520",
    maxAirflow: 12000,
    pressureDrop: { fullyOpen: 30, halfOpen: 180, quarterOpen: 520 },
    leakageClass: "III",
    operatingTemperature: { min: -20, max: 120 },
    material: "galvanized steel",
    actuator: { type: "electric", torque: 16, time: 20 },
    cost: 1773,
    applications: ["Ductwork", "Exhaust Systems", "Simple Control"],
  },
  {
    id: "louver_1520*3880",
    type: "louver",
    size: "1520*3880",
    maxAirflow: 188000,
    pressureDrop: { fullyOpen: 35, halfOpen: 200, quarterOpen: 600 },
    leakageClass: "IV",
    operatingTemperature: { min: -40, max: 80 },
    material: "galvanized steel",
    actuator: { type: "electric", torque: 36, time: 30 },
    cost: 2650,
    applications: [
      "Outdoor Air Intake",
      "Weather Protection",
      "Natural Ventilation",
    ],
  },
];

// Enhanced coil database with default configurations
const coilDatabase: CoilSpec[] = [
  {
    id: "basic_heating_1row",
    type: "heating",
    rows: 1,
    hasFins: false,
    faceArea: 4.12, // 1.52 x 2.54
    height: 1.52,
    width: 2.74,
    capacity: { heating: 45, cooling: 0 },
    fluidType: "steam",
    pressureDrop: { air: 40, fluid: 15 },
    material: { tubes: "steel", fins: "None", headers: "Steel" },
    operatingConditions: {
      airFlow: 88000,
      fluidFlow: 60,
      airTempIn: 20,
      fluidTempIn: 130,
    },
    cost: 1800,
    efficiency: 69,
  },
  {
    id: "basic_heating_2row",
    type: "heating",
    rows: 2,
    hasFins: false,
    faceArea: 3.86,
    height: 1.52,
    width: 2.54,
    capacity: { heating: 85, cooling: 0 },
    fluidType: "steam",
    pressureDrop: { air: 75, fluid: 25 },
    material: { tubes: "Steel", fins: "None", headers: "Steel" },
    operatingConditions: {
      airFlow: 100000,
      fluidFlow: 120,
      airTempIn: 20,
      fluidTempIn: 130,
    },
    cost: 1200,
    efficiency: 78,
  },
  {
    id: "basic_heating_3row",
    type: "heating",
    rows: 3,
    hasFins: false,
    faceArea: 3.86,
    height: 1.52,
    width: 2.54,
    capacity: { heating: 120, cooling: 0 },
    fluidType: "steam",
    pressureDrop: { air: 110, fluid: 35 },
    material: { tubes: "Copper", fins: "None", headers: "Steel" },
    operatingConditions: {
      airFlow: 120000,
      fluidFlow: 170,
      airTempIn: 20,
      fluidTempIn: 130,
    },
    cost: 1600,
    efficiency: 86,
  },
  {
    id: "basic_cooling_1row",
    type: "cooling",
    rows: 1,
    hasFins: false,
    faceArea: 3.86,
    height: 1.52,
    width: 2.54,
    capacity: { heating: 0, cooling: 40 },
    fluidType: "water",
    pressureDrop: { air: 45, fluid: 18 },
    material: { tubes: "Copper", fins: "None", headers: "Steel" },
    operatingConditions: {
      airFlow: 8000,
      fluidFlow: 80,
      airTempIn: 35,
      fluidTempIn: 7,
    },
    cost: 900,
    efficiency: 70,
  },
  {
    id: "basic_cooling_2row",
    type: "cooling",
    rows: 2,
    hasFins: false,
    faceArea: 3.86,
    height: 1.52,
    width: 2.54,
    capacity: { heating: 0, cooling: 75 },
    fluidType: "water",
    pressureDrop: { air: 80, fluid: 30 },
    material: { tubes: "Copper", fins: "None", headers: "Steel" },
    operatingConditions: {
      airFlow: 10000,
      fluidFlow: 120,
      airTempIn: 35,
      fluidTempIn: 7,
    },
    cost: 1350,
    efficiency: 75,
  },
  {
    id: "basic_cooling_3row",
    type: "cooling",
    rows: 3,
    hasFins: false,
    faceArea: 3.86,
    height: 1.52,
    width: 2.54,
    capacity: { heating: 0, cooling: 110 },
    fluidType: "water",
    pressureDrop: { air: 115, fluid: 42 },
    material: { tubes: "Copper", fins: "None", headers: "Steel" },
    operatingConditions: {
      airFlow: 12000,
      fluidFlow: 160,
      airTempIn: 35,
      fluidTempIn: 7,
    },
    cost: 1800,
    efficiency: 80,
  },
];

export function DamperCoil() {
  const { state } = useHVAC();

  // Damper Configuration
  const [selectedDamperType, setSelectedDamperType] =
    useState<string>("opposed_blade");
  const [damperWidth, setDamperWidth] = useState<string>("1520");
  const [damperHeight, setDamperHeight] = useState<string>("2080");
  const [damperQuantity, setDamperQuantity] = useState<string>("3");
  const [controlType, setControlType] = useState<string>("modulating");
  const [installationLocation, setInstallationLocation] =
    useState<string>("supply_duct");

  // Enhanced Coil Configuration with defaults as specified
  const [selectedCoilType, setSelectedCoilType] = useState<string>("heating");
  const [coilRows, setCoilRows] = useState<string>("3"); // Default 2 rows
  const [coilHasFins, setCoilHasFins] = useState<boolean>(false); // Default no fins
  const [coilHeight, setCoilHeight] = useState<string>("1.52"); // Default height 1.52m
  const [coilWidth, setCoilWidth] = useState<string>("2.54"); // Default width 2.54m
  const [fluidType, setFluidType] = useState<string>("Steam");
  const [fluidTempIn, setFluidTempIn] = useState<string>("120");
  const [airTempIn, setAirTempIn] = useState<string>("10");
  const [targetTempOut, setTargetTempOut] = useState<string>("29");
  const [tubeThickness, setTubeThickness] = useState<string>("1.5"); // mm
  const [tubeDiameter, setTubeDiameter] = useState<string>("15.88"); // mm
  const [tubeSpacing, setTubeSpacing] = useState<string>("25.4"); // mm

  // Control System
  const [controlStrategy, setControlStrategy] = useState<string>("temperature");
  const [sensorType, setSensorType] = useState<string>("temperature");
  const [controllerType, setControllerType] = useState<string>("pid");
  const [responseTime, setResponseTime] = useState<string>("30");

  // Environmental Conditions
  const [ambientTemp, setAmbientTemp] = useState<string>("27");
  const [humidity, setHumidity] = useState<string>("66");
  const [operatingHours, setOperatingHours] = useState<string>("16");

  // Get airflow from HVAC context - prioritize airflow calculation results
  const totalAirflow =
    state.currentDesign?.airflow?.totalAirflow ||
      state.currentDesign?.airflow?.supplyAirflow ||
      state.currentDesign?.design?.coolingCapacity
      ? parseFloat(state.currentDesign.design.coolingCapacity) * 300 // Estimate based on cooling capacity
      : 220000; // Default fallback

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

  // Enhanced coil calculations with improved heat transfer
  const coilCalculations = useMemo(() => {
    const rows = parseInt(coilRows);
    const height = parseFloat(coilHeight);
    const width = parseFloat(coilWidth);
    const faceArea = height * width;
    const hasFins = coilHasFins;
    const fluidTempInValue = parseFloat(fluidTempIn);
    const airTempInValue = parseFloat(airTempIn);
    const targetTempOutValue = parseFloat(targetTempOut);
    const tubeDiam = parseFloat(tubeDiameter) / 1000; // Convert mm to m
    const tubeSpace = parseFloat(tubeSpacing) / 1000; // Convert mm to m

    // Calculate coil geometry
    const tubesPerRow = Math.floor(width / tubeSpace);
    const totalTubes = tubesPerRow * rows;
    const tubeLength = height;
    const totalTubeSurface = Math.PI * tubeDiam * tubeLength * totalTubes;

    // Face velocity calculation using actual airflow from context
    const faceVelocity = totalAirflow / faceArea / 3600;

    // Enhanced heat transfer calculations
    const airDensity = 1.2; // kg/m³
    const airSpecificHeat = 1.005; // kJ/kg·K
    const massFlowRate = (totalAirflow * airDensity) / 3600;

    // Heat transfer coefficient calculations
    let heatTransferCoeff = 25; // Base U-value W/m²·K for smooth tubes
    if (hasFins) {
      heatTransferCoeff *= 1.8; // Finned tubes improve heat transfer
    }

    // Adjust for velocity and tube arrangement
    const velocityFactor = Math.pow(faceVelocity / 2.5, 0.6);
    heatTransferCoeff *= velocityFactor;

    let heatTransferRate = 0;
    let fluidFlowRequired = 0;
    let effectiveness = 0;
    let LMTD = 0; // Log Mean Temperature Difference

    if (selectedCoilType === "heating") {
      const tempDifference = targetTempOutValue - airTempInValue;
      heatTransferRate = massFlowRate * airSpecificHeat * tempDifference;

      // Calculate LMTD for heating
      const deltaT1 = fluidTempInValue - airTempInValue;
      const deltaT2 = fluidTempInValue - targetTempOutValue;
      LMTD =
        deltaT1 > deltaT2
          ? (deltaT1 - deltaT2) / Math.log(deltaT1 / deltaT2)
          : deltaT2;

      // Required heat transfer area (check against available)
      const requiredArea =
        (heatTransferRate * 1000) / (heatTransferCoeff * LMTD);

      // Fluid flow calculation with improved accuracy
      const fluidSpecificHeat = 4.18; // kJ/kg·K for water
      const fluidTempOut =
        fluidTempInValue -
        heatTransferRate / (fluidFlowRequired * fluidSpecificHeat || 1);
      fluidFlowRequired =
        heatTransferRate /
        (fluidSpecificHeat * (fluidTempInValue - fluidTempOut || 10)); // L/s

      effectiveness = tempDifference / (fluidTempInValue - airTempInValue);
    } else if (selectedCoilType === "cooling") {
      const tempDifference = airTempInValue - targetTempOutValue;
      heatTransferRate = massFlowRate * airSpecificHeat * tempDifference;

      // Calculate LMTD for cooling
      const deltaT1 = airTempInValue - fluidTempInValue;
      const deltaT2 = targetTempOutValue - fluidTempInValue;
      LMTD =
        deltaT1 > deltaT2
          ? (deltaT1 - deltaT2) / Math.log(deltaT1 / deltaT2)
          : deltaT1;

      // Fluid flow calculation
      const fluidSpecificHeat = 4.18; // kJ/kg·K for water
      fluidFlowRequired = heatTransferRate / (fluidSpecificHeat * LMTD); // L/s

      effectiveness = tempDifference / (airTempInValue - fluidTempInValue);
    }

    // Enhanced pressure drop calculations
    const baseAirPressureDrop = rows * 15; // Pa per row base
    const velocityPressureDrop = 0.5 * airDensity * Math.pow(faceVelocity, 2);
    const airPressureDrop = baseAirPressureDrop + velocityPressureDrop;

    // Fluid pressure drop through tubes
    const fluidVelocity =
      fluidFlowRequired /
      1000 /
      (Math.PI * Math.pow(tubeDiam / 2, 2) * totalTubes); // m/s
    const fluidPressureDrop =
      (0.02 * tubeLength * Math.pow(fluidVelocity, 2) * 1000) / (2 * tubeDiam); // Pa

    // Coil performance factors
    const finEfficiency = hasFins ? 0.85 : 1.0; // No fins = 100% efficiency
    const overallEfficiency = effectiveness * finEfficiency;

    // Energy consumption
    const pumpPower = (fluidFlowRequired * fluidPressureDrop) / (36000 * 0.75); // kW (75% pump efficiency)
    const fanPowerIncrease =
      (airPressureDrop * totalAirflow) / (3600 * 1000 * 0.75); // kW

    return {
      faceArea: Math.round(faceArea * 100) / 100,
      tubesPerRow,
      totalTubes,
      totalTubeSurface: Math.round(totalTubeSurface * 100) / 100,
      faceVelocity: Math.round(faceVelocity * 100) / 100,
      heatTransferRate: Math.round(heatTransferRate * 10) / 10,
      heatTransferCoeff: Math.round(heatTransferCoeff * 10) / 10,
      LMTD: Math.round(LMTD * 10) / 10,
      fluidFlowRequired: Math.round(fluidFlowRequired * 100) / 100,
      effectiveness: Math.round(effectiveness * 1000) / 1000,
      airPressureDrop: Math.round(airPressureDrop),
      fluidPressureDrop: Math.round(fluidPressureDrop),
      overallEfficiency: Math.round(overallEfficiency * 1000) / 1000,
      pumpPower: Math.round(pumpPower * 100) / 100,
      fanPowerIncrease: Math.round(fanPowerIncrease * 100) / 100,
    };
  }, [
    coilRows,
    coilHasFins,
    coilHeight,
    coilWidth,
    fluidType,
    fluidTempIn,
    airTempIn,
    targetTempOut,
    selectedCoilType,
    totalAirflow,
    tubeDiameter,
    tubeSpacing,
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

    if (!coilHasFins && parseInt(coilRows) > 2) {
      recommendations.push({
        type: "info",
        message: "Consider adding fins for improved heat transfer with 3+ rows",
      });
    }

    if (coilCalculations.LMTD < 5) {
      recommendations.push({
        type: "warning",
        message:
          "Low temperature difference may require larger coil surface area",
      });
    }

    return recommendations;
  };

  const recommendations = getRecommendations();

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 p-4 sm:p-6 lg:p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
              <AdjustmentsHorizontalIcon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                Damper & Coil System
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-green-100 font-medium">
                Enhanced coil design & heat transfer with airflow integration
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-4 sm:mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2 sm:p-3 border border-white/20">
              <div className="text-lg sm:text-xl lg:text-2xl font-bold">
                {Math.round(totalAirflow / 1000)}k
              </div>
              <div className="text-xs sm:text-sm text-green-200">
                m³/h Airflow
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {coilCalculations.heatTransferRate}
              </div>
              <div className="text-sm text-green-200">kW Heat Transfer</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {coilCalculations.effectiveness}
              </div>
              <div className="text-sm text-green-200">Effectiveness</div>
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

      {/* Enhanced Coil Design & Heat Transfer */}
      <Block
        title="Enhanced Coil Design & Heat Transfer"
        defaultExpanded
        gradient="from-emerald-50 to-teal-50"
      >
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CubeIcon className="w-5 h-5 text-emerald-600" />
              Coil Configuration
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <FormField
                label="Coil Type"
                type="select"
                value={selectedCoilType}
                onChange={setSelectedCoilType}
                options={[
                  { value: "heating", label: "Heating Coil" },
                  { value: "cooling", label: "Cooling Coil" },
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
                ]}
              />
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h5 className="font-semibold text-blue-800 mb-3">
                Default Configuration
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                <FormField
                  label="Number of Rows (1-3)"
                  type="select"
                  value={coilRows}
                  onChange={setCoilRows}
                  options={[
                    { value: "1", label: "1 Row" },
                    { value: "2", label: "2 Rows" },
                    { value: "3", label: "3 Rows" },
                  ]}
                />

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="hasFins"
                    checked={coilHasFins}
                    onChange={(e) => setCoilHasFins(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                  />
                  <label
                    htmlFor="hasFins"
                    className="text-sm font-medium text-gray-700"
                  >
                    Has Fins
                  </label>
                </div>

                <div className="text-sm text-blue-700">
                  <div>Height: 1.52m (default)</div>
                  <div>Width: 2.54m (default)</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Coil Height (m)"
                type="number"
                value={coilHeight}
                onChange={setCoilHeight}
                step="0.01"
                min="0.5"
                max="5"
              />

              <FormField
                label="Coil Width (m)"
                type="number"
                value={coilWidth}
                onChange={setCoilWidth}
                step="0.01"
                min="0.5"
                max="5"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Tube Diameter (mm)"
                type="number"
                value={tubeDiameter}
                onChange={setTubeDiameter}
                step="0.1"
                min="10"
                max="30"
              />

              <FormField
                label="Tube Spacing (mm)"
                type="number"
                value={tubeSpacing}
                onChange={setTubeSpacing}
                step="0.1"
                min="15"
                max="50"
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
            <h4 className="font-semibold text-emerald-800 mb-3 flex items-center gap-2">
              <CalculatorIcon className="w-4 h-4" />
              Heat Transfer Analysis
            </h4>
            <CalculationResults
              results={[
                {
                  label: "Face Area",
                  value: coilCalculations.faceArea,
                  unit: "m²",
                },
                {
                  label: "Tubes per Row",
                  value: coilCalculations.tubesPerRow,
                },
                {
                  label: "Total Tubes",
                  value: coilCalculations.totalTubes,
                },
                {
                  label: "Heat Transfer Surface",
                  value: coilCalculations.totalTubeSurface,
                  unit: "m²",
                },
                {
                  label: "Face Velocity",
                  value: coilCalculations.faceVelocity,
                  unit: "m/s",
                },
                {
                  label: "Heat Transfer Coeff.",
                  value: coilCalculations.heatTransferCoeff,
                  unit: "W/m²·K",
                },
                {
                  label: "LMTD",
                  value: coilCalculations.LMTD,
                  unit: "°C",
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
                  label: "Overall Efficiency",
                  value: coilCalculations.overallEfficiency,
                },
              ]}
            />
          </div>
        </div>
      </Block>

      {/* Damper Configuration */}
      <Block
        title="Damper Configuration & Sizing"
        gradient="from-green-50 to-emerald-50"
      >
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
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
                  label: "Control Authority",
                  value: damperCalculations.controlAuthority,
                },
              ]}
            />
          </div>
        </div>
      </Block>

      {/* System Analysis & Performance */}
      <Block
        title="System Integration & Performance"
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

          {/* Performance Recommendations */}
          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ThermometerIcon className="w-5 h-5 text-blue-600" />
              Performance Assessment
            </h4>

            {recommendations.map((rec, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${rec.type === "success"
                    ? "border-green-400 bg-green-50"
                    : rec.type === "warning"
                      ? "border-yellow-400 bg-yellow-50"
                      : rec.type === "info"
                        ? "border-blue-400 bg-blue-50"
                        : "border-red-400 bg-red-50"
                  }`}
              >
                <div className="flex items-start gap-3">
                  {rec.type === "success" ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : (
                    <ExclamationTriangleIcon
                      className={`w-5 h-5 mt-0.5 ${rec.type === "warning"
                          ? "text-yellow-600"
                          : rec.type === "info"
                            ? "text-blue-600"
                            : "text-red-600"
                        }`}
                    />
                  )}
                  <p className="text-sm">{rec.message}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Design Guidelines */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-4 flex items-center gap-2">
              <WrenchScrewdriverIcon className="w-5 h-5" />
              Enhanced Design Guidelines
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-700">
              <div>
                <h5 className="font-semibold mb-2">Coil Design Rules:</h5>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Default: No fins, 1-3 rows (1.52m × 2.54m)</li>
                  <li>Face velocity 2.0-3.5 m/s for optimal performance</li>
                  <li>LMTD ≥ 5°C for efficient heat transfer</li>
                  <li>Consider fins for rows &gt; 2 to improve efficiency</li>
                  <li>Use calculated airflow from system design</li>
                </ul>
              </div>
              <div>
                <h5 className="font-semibold mb-2">
                  Heat Transfer Optimization:
                </h5>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Higher rows increase capacity but also pressure drop</li>
                  <li>Tube spacing affects heat transfer area</li>
                  <li>Monitor effectiveness for optimal performance</li>
                  <li>Balance heat transfer rate with energy consumption</li>
                  <li>Integrate with total system airflow calculations</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Block>
    </div>
  );
}
