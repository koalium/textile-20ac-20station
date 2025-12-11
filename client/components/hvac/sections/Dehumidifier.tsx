import React, { useState, useEffect } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { MetricCard } from "../shared/MetricCard";
import {
  CloudArrowDownIcon,
  CalculatorIcon,
  CubeIcon,
  BoltIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/outline";

interface DehumidifierInputs {
  airFlow: number; // m³/h
  inletHumidity: number; // %RH
  outletHumidity: number; // %RH
  inletTemperature: number; // °C
  outletTemperature: number; // °C
  operatingHours: number; // hours/day
  electricityCost: number; // $/kWh
}

interface DehumidifierResults {
  moistureRemovalRate: number; // kg/h
  chillerCapacity: number; // kW
  chillerSize: string;
  energyConsumption: number; // kW
  dailyOperatingCost: number; // $/day
  annualOperatingCost: number; // $/year
  condensateFlow: number; // L/h
  chillerCOP: number;
  totalCapitalCost: number; // $
}

export function Dehumidifier() {
  const [inputs, setInputs] = useState<DehumidifierInputs>({
    airFlow: 10000,
    inletHumidity: 80,
    outletHumidity: 50,
    inletTemperature: 30,
    outletTemperature: 25,
    operatingHours: 16,
    electricityCost: 0.12,
  });

  const [results, setResults] = useState<DehumidifierResults | null>(null);

  // Psychrometric properties and calculations
  const calculateSaturationPressure = (temp: number): number => {
    // Antoine equation for water vapor pressure (kPa)
    return Math.exp(16.7362 - 4030.183 / (temp + 235.0));
  };

  const calculateHumidityRatio = (temp: number, rh: number): number => {
    // kg water / kg dry air
    const satPressure = calculateSaturationPressure(temp);
    const vaporPressure = (rh / 100) * satPressure;
    const atmosphericPressure = 101.325; // kPa
    return 0.622 * (vaporPressure / (atmosphericPressure - vaporPressure));
  };

  const calculateEnthalpy = (temp: number, humidityRatio: number): number => {
    // kJ/kg dry air
    return 1.006 * temp + humidityRatio * (2501 + 1.86 * temp);
  };

  const calculateChillerSize = (capacity: number): string => {
    if (capacity < 50) return "Small (< 50 kW)";
    else if (capacity < 150) return "Medium (50-150 kW)";
    else if (capacity < 500) return "Large (150-500 kW)";
    else return "Industrial (> 500 kW)";
  };

  const calculateResults = (): DehumidifierResults => {
    // Air density at standard conditions (kg/m³)
    const airDensity = 1.2;
    const massFlowRate = (inputs.airFlow * airDensity) / 3600; // kg/s

    // Humidity ratios
    const inletHumidityRatio = calculateHumidityRatio(
      inputs.inletTemperature,
      inputs.inletHumidity,
    );
    const outletHumidityRatio = calculateHumidityRatio(
      inputs.outletTemperature,
      inputs.outletHumidity,
    );

    // Moisture removal rate
    const moistureRemovalRate =
      massFlowRate * (inletHumidityRatio - outletHumidityRatio) * 3600; // kg/h

    // Enthalpy calculations
    const inletEnthalpy = calculateEnthalpy(
      inputs.inletTemperature,
      inletHumidityRatio,
    );
    const outletEnthalpy = calculateEnthalpy(
      inputs.outletTemperature,
      outletHumidityRatio,
    );

    // Cooling load (sensible + latent)
    const coolingLoad = massFlowRate * (inletEnthalpy - outletEnthalpy); // kW

    // Chiller capacity (includes safety factor of 1.2)
    const chillerCapacity = coolingLoad * 1.2;
    const chillerSize = calculateChillerSize(chillerCapacity);

    // Chiller COP based on size and efficiency
    let chillerCOP: number;
    if (chillerCapacity < 50) chillerCOP = 3.0;
    else if (chillerCapacity < 150) chillerCOP = 3.5;
    else if (chillerCapacity < 500) chillerCOP = 4.0;
    else chillerCOP = 4.5;

    // Energy consumption
    const chillerPower = chillerCapacity / chillerCOP;
    const fanPower = inputs.airFlow * 0.0008; // kW (estimated)
    const pumpPower = chillerCapacity * 0.03; // kW (estimated)
    const totalEnergyConsumption = chillerPower + fanPower + pumpPower;

    // Operating costs
    const dailyOperatingCost =
      totalEnergyConsumption * inputs.operatingHours * inputs.electricityCost;
    const annualOperatingCost = dailyOperatingCost * 365;

    // Condensate flow rate
    const condensateFlow = moistureRemovalRate; // L/h (assuming 1 kg/L density)

    // Capital cost estimation
    const chillerCost = chillerCapacity * 800; // $/kW
    const dehumidifierCost = moistureRemovalRate * 500; // $/kg/h capacity
    const installationCost = (chillerCost + dehumidifierCost) * 0.3;
    const totalCapitalCost = chillerCost + dehumidifierCost + installationCost;

    return {
      moistureRemovalRate,
      chillerCapacity,
      chillerSize,
      energyConsumption: totalEnergyConsumption,
      dailyOperatingCost,
      annualOperatingCost,
      condensateFlow,
      chillerCOP,
      totalCapitalCost,
    };
  };

  useEffect(() => {
    if (inputs.airFlow > 0 && inputs.inletHumidity > inputs.outletHumidity) {
      setResults(calculateResults());
    }
  }, [inputs]);

  const updateInput = (field: keyof DehumidifierInputs, value: string) => {
    setInputs((prev) => ({
      ...prev,
      [field]: parseFloat(value) || 0,
    }));
  };

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl">
            <CloudArrowDownIcon className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Advanced Dehumidifier
            </h1>
            <p className="text-lg text-gray-600 mt-2">
              Professional dehumidification with chiller integration and energy
              analysis
            </p>
          </div>
        </div>
      </div>

      <Block
        title="Air Conditions & Flow Parameters"
        defaultExpanded
        gradient="from-blue-50 to-cyan-50"
      >
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FormField
            label="Air Flow Rate (m³/h)"
            type="number"
            value={inputs.airFlow.toString()}
            onChange={(value) => updateInput("airFlow", value)}
            placeholder="10000"
          />
          <FormField
            label="Inlet Temperature (°C)"
            type="number"
            value={inputs.inletTemperature.toString()}
            onChange={(value) => updateInput("inletTemperature", value)}
            placeholder="30"
          />
          <FormField
            label="Outlet Temperature (°C)"
            type="number"
            value={inputs.outletTemperature.toString()}
            onChange={(value) => updateInput("outletTemperature", value)}
            placeholder="25"
          />
          <FormField
            label="Inlet Humidity (%RH)"
            type="number"
            value={inputs.inletHumidity.toString()}
            onChange={(value) => updateInput("inletHumidity", value)}
            placeholder="80"
          />
          <FormField
            label="Target Outlet Humidity (%RH)"
            type="number"
            value={inputs.outletHumidity.toString()}
            onChange={(value) => updateInput("outletHumidity", value)}
            placeholder="50"
          />
          <FormField
            label="Operating Hours/Day"
            type="number"
            value={inputs.operatingHours.toString()}
            onChange={(value) => updateInput("operatingHours", value)}
            placeholder="16"
          />
        </div>
      </Block>

      <Block title="Economic Parameters" gradient="from-green-50 to-emerald-50">
        <div className="grid md:grid-cols-2 gap-6">
          <FormField
            label="Electricity Cost ($/kWh)"
            type="number"
            step="0.01"
            value={inputs.electricityCost.toString()}
            onChange={(value) => updateInput("electricityCost", value)}
            placeholder="0.12"
          />
        </div>
      </Block>

      {results && (
        <>
          <Block
            title="Dehumidification Calculations"
            defaultExpanded
            gradient="from-pink-50 to-rose-50"
          >
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Moisture Removal"
                value={`${results.moistureRemovalRate.toFixed(2)} kg/h`}
                description="Water vapor removed from air"
                icon={CloudArrowDownIcon}
                color="text-blue-600"
              />
              <MetricCard
                title="Condensate Flow"
                value={`${results.condensateFlow.toFixed(2)} L/h`}
                description="Liquid water production rate"
                icon={CloudArrowDownIcon}
                color="text-cyan-600"
              />
              <MetricCard
                title="Chiller Capacity"
                value={`${results.chillerCapacity.toFixed(1)} kW`}
                description={`Required cooling capacity (${results.chillerSize})`}
                icon={CubeIcon}
                color="text-purple-600"
              />
              <MetricCard
                title="Chiller COP"
                value={results.chillerCOP.toFixed(1)}
                description="Coefficient of performance"
                icon={CalculatorIcon}
                color="text-green-600"
              />
            </div>
          </Block>

          <Block
            title="Energy Consumption & Performance"
            gradient="from-yellow-50 to-orange-50"
          >
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <MetricCard
                title="Total Power"
                value={`${results.energyConsumption.toFixed(1)} kW`}
                description="Chiller + fans + pumps"
                icon={BoltIcon}
                color="text-yellow-600"
              />
              <MetricCard
                title="Daily Operating Cost"
                value={`$${results.dailyOperatingCost.toFixed(2)}/day`}
                description={`Based on ${inputs.operatingHours}h operation`}
                icon={CurrencyDollarIcon}
                color="text-green-600"
              />
              <MetricCard
                title="Annual Operating Cost"
                value={`$${results.annualOperatingCost.toLocaleString()}/year`}
                description="Annual electricity costs"
                icon={CurrencyDollarIcon}
                color="text-red-600"
              />
            </div>
          </Block>

          <Block
            title="Equipment Sizing & Capital Cost"
            gradient="from-purple-50 to-indigo-50"
          >
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-900">
                    Chiller Specifications
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cooling Capacity:</span>
                      <span className="font-medium">
                        {results.chillerCapacity.toFixed(1)} kW
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Size Category:</span>
                      <span className="font-medium">{results.chillerSize}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Efficiency (COP):</span>
                      <span className="font-medium">
                        {results.chillerCOP.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Power Consumption:</span>
                      <span className="font-medium">
                        {(results.chillerCapacity / results.chillerCOP).toFixed(
                          1,
                        )}{" "}
                        kW
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-900">
                    Investment Analysis
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Equipment Cost:</span>
                      <span className="font-medium">
                        ${(results.totalCapitalCost * 0.77).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Installation Cost:</span>
                      <span className="font-medium">
                        ${(results.totalCapitalCost * 0.23).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-bold">
                      <span className="text-gray-900">Total Capital Cost:</span>
                      <span className="text-green-600">
                        ${results.totalCapitalCost.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Simple Payback:</span>
                      <span className="font-medium">
                        {results.annualOperatingCost > 0
                          ? `${(results.totalCapitalCost / results.annualOperatingCost).toFixed(1)} years`
                          : "N/A"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="text-lg font-bold text-gray-900 mb-3">
                  Performance Metrics
                </h3>
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-xl font-bold text-blue-600">
                      {(
                        results.moistureRemovalRate / results.energyConsumption
                      ).toFixed(2)}
                    </div>
                    <div className="text-sm text-blue-600">kg/kWh</div>
                    <div className="text-xs text-gray-600">
                      Specific Moisture Removal
                    </div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-xl font-bold text-green-600">
                      {(
                        (results.moistureRemovalRate *
                          inputs.operatingHours *
                          365) /
                        1000
                      ).toFixed(1)}
                    </div>
                    <div className="text-sm text-green-600">tonnes/year</div>
                    <div className="text-xs text-gray-600">
                      Annual Water Removal
                    </div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-xl font-bold text-purple-600">
                      {(
                        (results.energyConsumption *
                          inputs.operatingHours *
                          365) /
                        1000
                      ).toFixed(0)}
                    </div>
                    <div className="text-sm text-purple-600">MWh/year</div>
                    <div className="text-xs text-gray-600">Annual Energy</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-xl font-bold text-orange-600">
                      {(
                        ((inputs.inletHumidity - inputs.outletHumidity) /
                          inputs.inletHumidity) *
                        100
                      ).toFixed(0)}
                      %
                    </div>
                    <div className="text-sm text-orange-600">Humidity</div>
                    <div className="text-xs text-gray-600">
                      Reduction Efficiency
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Block>

          <Block
            title="Design Recommendations"
            gradient="from-gray-50 to-slate-50"
          >
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Engineering Notes
              </h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <span>
                    <strong>Chiller Selection:</strong> {results.chillerSize}{" "}
                    capacity chiller recommended with COP ≥{" "}
                    {results.chillerCOP.toFixed(1)}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <span>
                    <strong>Condensate Management:</strong> Install drainage
                    system for {results.condensateFlow.toFixed(1)} L/h
                    condensate flow
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                  <span>
                    <strong>Control Strategy:</strong> Implement humidity
                    control with ±2% accuracy for optimal performance
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <span>
                    <strong>Energy Efficiency:</strong> Consider heat recovery
                    from chiller condenser to improve overall system COP
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                  <span>
                    <strong>Maintenance:</strong> Schedule regular coil cleaning
                    and refrigerant level checks for optimal performance
                  </span>
                </div>
              </div>
            </div>
          </Block>
        </>
      )}
    </div>
  );
}
