import React, { useState, useMemo } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { useHVAC } from "../../../context/HVACContext";
import {
  BeakerIcon,
  CogIcon,
  ChartBarIcon,
  WrenchScrewdriverIcon,
  BuildingStorefrontIcon,
  FireIcon,
  ScaleIcon,
  ArrowPathIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  CurrencyDollarIcon,
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  RectangleStackIcon,
  Square3Stack3DIcon,
  CircleStackIcon,
} from "@heroicons/react/24/outline";

export function AirWasher() {
  const { state } = useHVAC();

  // Air Washer Window Configuration
  const [awWindowWidth, setAwWindowWidth] = useState<string>("3.0");
  const [awWindowHeight, setAwWindowHeight] = useState<string>("2.5");

  // Zone Configuration
  const [awZoneNumber, setAwZoneNumber] = useState<string>("2");
  const [awCollectorPerZone, setAwCollectorPerZone] = useState<string>("4");
  const [awCollectorSize, setAwCollectorSize] = useState<string>("6"); // inches

  // Nozzle Configuration
  const [awRiserSpaces, setAwRiserSpaces] = useState<string>("200");
  const [awNozzleSpaces, setAwNozzleSpaces] = useState<string>("150");
  const [awNozzleFlow, setAwNozzleFlow] = useState<string>("2.5");

  // Pump Configuration
  const [awPumpHead, setAwPumpHead] = useState<string>("25");

  // Baffle Configuration
  const [awBaffleWidth, setAwBaffleWidth] = useState<string>("2.8");
  const [awBaffleHeight, setAwBaffleHeight] = useState<string>("2.3");

  // Eliminator Configuration
  const [awEliminatorWidth, setAwEliminatorWidth] = useState<string>("3.0");
  const [awEliminatorSpaces, setAwEliminatorSpaces] = useState<string>("125");

  // Get total airflow from state or use default
  const totalAirflow = state.currentDesign?.airflow?.totalAirflow || 10000;

  // Air Washer calculations based on provided module
  const calculateAirWasher = useMemo(() => {
    const windowWidth = parseFloat(awWindowWidth);
    const windowHeight = parseFloat(awWindowHeight);
    const awArea = windowWidth * windowHeight;
    const awAirVelocity = awArea > 0 ? totalAirflow / awArea / 3600 : 0; // m/s

    const zoneNumber = parseInt(awZoneNumber);
    const collectorPerZone = parseInt(awCollectorPerZone);
    const collectorSize = parseFloat(awCollectorSize);
    const riserSpaces = parseFloat(awRiserSpaces);
    const nozzleSpaces = parseFloat(awNozzleSpaces);
    const nozzleFlow = parseFloat(awNozzleFlow);

    // Riser calculations
    const riserLen = windowHeight * 1000 - collectorSize * 25.4 * 2;
    const riserPerCollector = Math.round(
      (windowWidth * 1000 - 150) / riserSpaces,
    );
    const nozzlePerRiser = Math.round((riserLen - 75) / nozzleSpaces);
    const totalNozzles =
      nozzlePerRiser * riserPerCollector * collectorPerZone * zoneNumber;
    const waterFlowLtrMin = totalNozzles * nozzleFlow;

    // Pump calculations
    const pumpHead = parseFloat(awPumpHead);
    const awPumpFlowRateM3Hr = (waterFlowLtrMin * 60) / 1000;
    const awPumpFlowRateM3S = awPumpFlowRateM3Hr / 3600;
    const awPumpFlowRateLitS = waterFlowLtrMin / 60;

    // Baffle calculations
    const baffleWidth = parseFloat(awBaffleWidth);
    const baffleHeight = parseFloat(awBaffleHeight);
    const awBaffleArea = baffleWidth * baffleHeight;
    const awBaffleAirVelocity =
      awBaffleArea > 0 ? totalAirflow / awBaffleArea / 3600 : 0;

    // Eliminator calculations
    const eliminatorWidth = parseFloat(awEliminatorWidth);
    const eliminatorSpaces = parseFloat(awEliminatorSpaces);
    const awEliminatorCount = Math.round(
      (eliminatorWidth * 1000) / eliminatorSpaces,
    );

    return {
      window: {
        area: Math.round(awArea * 100) / 100,
        airVelocity: Math.round(awAirVelocity * 100) / 100,
      },
      risers: {
        length: Math.round(riserLen),
        perCollector: riserPerCollector,
        nozzlePerRiser: nozzlePerRiser,
        totalNozzles: totalNozzles,
      },
      water: {
        flowLtrMin: Math.round(waterFlowLtrMin * 10) / 10,
        pumpFlowRateM3Hr: Math.round(awPumpFlowRateM3Hr * 100) / 100,
        pumpFlowRateM3S: Math.round(awPumpFlowRateM3S * 1000) / 1000,
        pumpFlowRateLitS: Math.round(awPumpFlowRateLitS * 100) / 100,
      },
      baffle: {
        area: Math.round(awBaffleArea * 100) / 100,
        airVelocity: Math.round(awBaffleAirVelocity * 100) / 100,
      },
      eliminator: {
        count: awEliminatorCount,
      },
    };
  }, [
    awWindowWidth,
    awWindowHeight,
    awZoneNumber,
    awCollectorPerZone,
    awCollectorSize,
    awRiserSpaces,
    awNozzleSpaces,
    awNozzleFlow,
    awPumpHead,
    awBaffleWidth,
    awBaffleHeight,
    awEliminatorWidth,
    awEliminatorSpaces,
    totalAirflow,
  ]);

  // Performance assessment
  const getPerformanceAssessment = () => {
    const assessments = [];

    if (calculateAirWasher.window.airVelocity < 2.0) {
      assessments.push({
        type: "success",
        message: "Window air velocity is optimal for efficient washing",
      });
    } else if (calculateAirWasher.window.airVelocity < 3.0) {
      assessments.push({
        type: "warning",
        message: "Window air velocity is acceptable but may reduce efficiency",
      });
    } else {
      assessments.push({
        type: "error",
        message: "Window air velocity is too high - increase window area",
      });
    }

    if (calculateAirWasher.baffle.airVelocity < 2.5) {
      assessments.push({
        type: "success",
        message: "Baffle air velocity is optimal for water separation",
      });
    } else {
      assessments.push({
        type: "warning",
        message: "Baffle air velocity is high - may cause water carryover",
      });
    }

    if (calculateAirWasher.water.flowLtrMin > 100) {
      assessments.push({
        type: "info",
        message: "High water flow rate - ensure adequate pump capacity",
      });
    }

    return assessments;
  };

  const performanceAssessments = getPerformanceAssessment();

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
              <BeakerIcon className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight">
                Air Washer System
              </h1>
              <p className="text-xl text-cyan-100 font-medium">
                Advanced air washing and humidification design
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {(totalAirflow / 1000).toFixed(1)}k
              </div>
              <div className="text-sm text-cyan-200">m³/h Airflow</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {calculateAirWasher.risers.totalNozzles}
              </div>
              <div className="text-sm text-cyan-200">Total Nozzles</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {calculateAirWasher.water.flowLtrMin}
              </div>
              <div className="text-sm text-cyan-200">L/min Water Flow</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">{awZoneNumber}</div>
              <div className="text-sm text-cyan-200">Wash Zones</div>
            </div>
          </div>
        </div>
      </div>

      {/* Window Configuration */}
      <Block
        title="Air Washer Window Configuration"
        defaultExpanded
        gradient="from-teal-50 to-cyan-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <RectangleStackIcon className="w-5 h-5 text-teal-600" />
              Window Dimensions
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Window Width (m)"
                type="number"
                value={awWindowWidth}
                onChange={setAwWindowWidth}
                step="0.1"
                min="1"
                max="10"
              />

              <FormField
                label="Window Height (m)"
                type="number"
                value={awWindowHeight}
                onChange={setAwWindowHeight}
                step="0.1"
                min="1"
                max="5"
              />
            </div>
          </div>

          <div className="bg-teal-50 p-4 rounded-lg">
            <h4 className="font-semibold text-teal-800 mb-3">
              Window Performance
            </h4>
            <CalculationResults
              results={[
                {
                  label: "Window Area",
                  value: calculateAirWasher.window.area,
                  unit: "m²",
                },
                {
                  label: "Air Velocity",
                  value: calculateAirWasher.window.airVelocity,
                  unit: "m/s",
                },
                {
                  label: "Total Airflow",
                  value: totalAirflow.toLocaleString(),
                  unit: "m³/h",
                },
              ]}
            />
          </div>
        </div>
      </Block>

      {/* Zone and Collector Configuration */}
      <Block
        title="Zone & Collector Configuration"
        defaultExpanded
        gradient="from-cyan-50 to-blue-50"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Square3Stack3DIcon className="w-5 h-5 text-cyan-600" />
              Zone Setup
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Number of Zones"
                type="number"
                value={awZoneNumber}
                onChange={setAwZoneNumber}
                min="1"
                max="10"
              />

              <FormField
                label="Collectors per Zone"
                type="number"
                value={awCollectorPerZone}
                onChange={setAwCollectorPerZone}
                min="1"
                max="20"
              />

              <FormField
                label="Collector Size (inches)"
                type="number"
                value={awCollectorSize}
                onChange={setAwCollectorSize}
                step="0.5"
                min="4"
                max="12"
              />
            </div>

            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mt-6">
              <CircleStackIcon className="w-5 h-5 text-blue-600" />
              Nozzle Configuration
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Riser Spacing (mm)"
                type="number"
                value={awRiserSpaces}
                onChange={setAwRiserSpaces}
                min="100"
                max="500"
              />

              <FormField
                label="Nozzle Spacing (mm)"
                type="number"
                value={awNozzleSpaces}
                onChange={setAwNozzleSpaces}
                min="75"
                max="300"
              />

              <FormField
                label="Nozzle Flow (L/min)"
                type="number"
                value={awNozzleFlow}
                onChange={setAwNozzleFlow}
                step="0.1"
                min="1"
                max="10"
              />
            </div>
          </div>

          <div className="bg-cyan-50 p-4 rounded-lg">
            <h4 className="font-semibold text-cyan-800 mb-3">
              Riser & Nozzle Calculations
            </h4>
            <CalculationResults
              results={[
                {
                  label: "Riser Length",
                  value: calculateAirWasher.risers.length,
                  unit: "mm",
                },
                {
                  label: "Risers per Collector",
                  value: calculateAirWasher.risers.perCollector,
                },
                {
                  label: "Nozzles per Riser",
                  value: calculateAirWasher.risers.nozzlePerRiser,
                },
                {
                  label: "Total Nozzles",
                  value: calculateAirWasher.risers.totalNozzles,
                },
                {
                  label: "Total Collectors",
                  value: parseInt(awZoneNumber) * parseInt(awCollectorPerZone),
                },
              ]}
            />
          </div>
        </div>
      </Block>

      {/* Water System Configuration */}
      <Block
        title="Water System & Pump Sizing"
        defaultExpanded
        gradient="from-blue-50 to-indigo-50"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <BeakerIcon className="w-5 h-5 text-blue-600" />
              Pump Configuration
            </h4>

            <FormField
              label="Pump Head (m)"
              type="number"
              value={awPumpHead}
              onChange={setAwPumpHead}
              min="10"
              max="100"
              step="5"
            />

            <div className="bg-blue-50 p-4 rounded-lg">
              <h5 className="font-semibold text-blue-800 mb-2">
                Water Flow Requirements
              </h5>
              <div className="text-sm text-blue-700">
                <p>
                  • Total water consumption:{" "}
                  {calculateAirWasher.water.flowLtrMin} L/min
                </p>
                <p>
                  • Based on {calculateAirWasher.risers.totalNozzles} nozzles at{" "}
                  {awNozzleFlow} L/min each
                </p>
                <p>
                  • Pump must handle {calculateAirWasher.water.pumpFlowRateM3Hr}{" "}
                  m³/hr at {awPumpHead}m head
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-3">
              Water System Calculations
            </h4>
            <CalculationResults
              results={[
                {
                  label: "Water Flow Rate",
                  value: calculateAirWasher.water.flowLtrMin,
                  unit: "L/min",
                },
                {
                  label: "Pump Flow Rate",
                  value: calculateAirWasher.water.pumpFlowRateM3Hr,
                  unit: "m³/hr",
                },
                {
                  label: "Pump Flow Rate",
                  value: calculateAirWasher.water.pumpFlowRateM3S,
                  unit: "m³/s",
                },
                {
                  label: "Pump Flow Rate",
                  value: calculateAirWasher.water.pumpFlowRateLitS,
                  unit: "L/s",
                },
                { label: "Pump Head", value: awPumpHead, unit: "m" },
              ]}
            />

            <div className="mt-4 p-3 bg-blue-100 rounded-lg">
              <h5 className="font-semibold text-blue-800 mb-2">
                Pump Selection Guide
              </h5>
              <div className="text-sm text-blue-700">
                <p>Select a centrifugal pump with:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>
                    Flow capacity:{" "}
                    {Math.ceil(calculateAirWasher.water.pumpFlowRateM3Hr * 1.2)}{" "}
                    m³/hr (20% safety factor)
                  </li>
                  <li>
                    Head: {Math.ceil(parseFloat(awPumpHead) * 1.15)} m (15%
                    safety factor)
                  </li>
                  <li>
                    Power: ~
                    {Math.ceil(
                      (calculateAirWasher.water.pumpFlowRateM3Hr *
                        parseFloat(awPumpHead)) /
                        360,
                    )}{" "}
                    kW
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Block>

      {/* Baffle and Eliminator Configuration */}
      <Block
        title="Baffle & Eliminator Design"
        defaultExpanded
        gradient="from-indigo-50 to-purple-50"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <AdjustmentsHorizontalIcon className="w-5 h-5 text-indigo-600" />
              Baffle Configuration
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Baffle Width (m)"
                type="number"
                value={awBaffleWidth}
                onChange={setAwBaffleWidth}
                step="0.1"
                min="1"
                max="5"
              />

              <FormField
                label="Baffle Height (m)"
                type="number"
                value={awBaffleHeight}
                onChange={setAwBaffleHeight}
                step="0.1"
                min="1"
                max="4"
              />
            </div>

            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mt-6">
              <ScaleIcon className="w-5 h-5 text-purple-600" />
              Drift Eliminator
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Eliminator Width (m)"
                type="number"
                value={awEliminatorWidth}
                onChange={setAwEliminatorWidth}
                step="0.1"
                min="1"
                max="5"
              />

              <FormField
                label="Eliminator Spacing (mm)"
                type="number"
                value={awEliminatorSpaces}
                onChange={setAwEliminatorSpaces}
                min="50"
                max="200"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-indigo-50 p-4 rounded-lg">
              <h4 className="font-semibold text-indigo-800 mb-3">
                Baffle Performance
              </h4>
              <CalculationResults
                results={[
                  {
                    label: "Baffle Area",
                    value: calculateAirWasher.baffle.area,
                    unit: "m²",
                  },
                  {
                    label: "Baffle Air Velocity",
                    value: calculateAirWasher.baffle.airVelocity,
                    unit: "m/s",
                  },
                ]}
              />
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-3">
                Eliminator Calculations
              </h4>
              <CalculationResults
                results={[
                  {
                    label: "Eliminator Count",
                    value: calculateAirWasher.eliminator.count,
                  },
                  {
                    label: "Eliminator Width",
                    value: awEliminatorWidth,
                    unit: "m",
                  },
                  { label: "Spacing", value: awEliminatorSpaces, unit: "mm" },
                ]}
              />
            </div>
          </div>
        </div>
      </Block>

      {/* Performance Summary */}
      <Block
        title="Performance Summary & Assessment"
        gradient="from-green-50 to-emerald-50"
      >
        <div className="space-y-6">
          {/* Key Performance Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                {calculateAirWasher.window.airVelocity}
              </div>
              <div className="text-sm opacity-90">Window Velocity (m/s)</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-cyan-500 to-cyan-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                {calculateAirWasher.water.flowLtrMin}
              </div>
              <div className="text-sm opacity-90">Water Flow (L/min)</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                {calculateAirWasher.risers.totalNozzles}
              </div>
              <div className="text-sm opacity-90">Total Nozzles</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                {calculateAirWasher.baffle.airVelocity}
              </div>
              <div className="text-sm opacity-90">Baffle Velocity (m/s)</div>
            </div>
          </div>

          {/* Performance Assessments */}
          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ChartBarIcon className="w-5 h-5 text-green-600" />
              Performance Assessment
            </h4>

            {performanceAssessments.map((assessment, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${
                  assessment.type === "success"
                    ? "border-green-400 bg-green-50"
                    : assessment.type === "warning"
                      ? "border-yellow-400 bg-yellow-50"
                      : assessment.type === "error"
                        ? "border-red-400 bg-red-50"
                        : "border-blue-400 bg-blue-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  {assessment.type === "success" ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : assessment.type === "warning" ? (
                    <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mt-0.5" />
                  ) : assessment.type === "error" ? (
                    <ExclamationTriangleIcon className="w-5 h-5 text-red-600 mt-0.5" />
                  ) : (
                    <MagnifyingGlassIcon className="w-5 h-5 text-blue-600 mt-0.5" />
                  )}
                  <p className="text-sm">{assessment.message}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Design Recommendations */}
          <div className="bg-emerald-50 p-6 rounded-lg border border-emerald-200">
            <h4 className="font-semibold text-emerald-800 mb-4 flex items-center gap-2">
              <WrenchScrewdriverIcon className="w-5 h-5" />
              Design Recommendations
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-emerald-700">
              <div>
                <h5 className="font-semibold mb-2">
                  Optimal Operating Conditions:
                </h5>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Window air velocity: 1.5-2.0 m/s</li>
                  <li>Baffle air velocity: &lt; 2.5 m/s</li>
                  <li>Water flow rate: 2-4 L/min per nozzle</li>
                  <li>Nozzle spacing: 100-200 mm</li>
                </ul>
              </div>
              <div>
                <h5 className="font-semibold mb-2">Maintenance Guidelines:</h5>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Clean nozzles weekly to prevent clogging</li>
                  <li>Inspect eliminators monthly</li>
                  <li>Check pump performance regularly</li>
                  <li>Monitor water quality and treatment</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Block>
    </div>
  );
}
