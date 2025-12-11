import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import {
  Droplets,
  Gauge,
  Calculator,
  Info,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Thermometer,
  Wind,
  Settings,
  Zap,
  Factory,
  Beaker,
  Wrench,
  BarChart3,
} from "lucide-react";
import { useHVAC } from "@/context/HVACContext";

interface HumidificationCalculations {
  vaporNeeded: number;
  adjustedVaporNeeded: number;
  pumpPowerRequired: number;
  humidifierArea: number;
  humidifierDiameter: number;
  humidifierLength: number;
  pipeSize: number;
  inletSize: number;
  outletSize: number;
}

interface PumpSpecs {
  efficiency: number;
  powerFactor: number;
  description: string;
  features: string[];
  applications: string[];
}

const pumpSpecifications: Record<string, PumpSpecs> = {
  centrifugal: {
    efficiency: 0.75,
    powerFactor: 0.02,
    description:
      "High-volume, continuous operation pump ideal for large textile facilities",
    features: [
      "High flow rates",
      "Reliable operation",
      "Low maintenance",
      "Variable speed capable",
    ],
    applications: [
      "Large textile mills",
      "Continuous production",
      "High-pressure systems",
    ],
  },
  diaphragm: {
    efficiency: 0.65,
    powerFactor: 0.025,
    description: "Precise dosing pump perfect for controlled humidification",
    features: [
      "Precise control",
      "Chemical resistant",
      "Self-priming",
      "Pulse-free flow",
    ],
    applications: [
      "Precision humidification",
      "Chemical dosing",
      "Variable load conditions",
    ],
  },
  piston: {
    efficiency: 0.6,
    powerFactor: 0.03,
    description: "High-pressure pump for demanding industrial applications",
    features: [
      "High pressure capability",
      "Robust construction",
      "Long service life",
      "Easy maintenance",
    ],
    applications: [
      "High-pressure misting",
      "Industrial processes",
      "Heavy-duty operations",
    ],
  },
  rotary: {
    efficiency: 0.7,
    powerFactor: 0.022,
    description:
      "Smooth, quiet operation pump for noise-sensitive environments",
    features: [
      "Quiet operation",
      "Smooth flow",
      "Compact design",
      "Energy efficient",
    ],
    applications: [
      "Noise-sensitive areas",
      "Continuous operation",
      "Medium pressure systems",
    ],
  },
};

const fiberTypes = {
  cotton: {
    factor: 1.0,
    idealRH: "50-65%",
    description: "Natural fiber requiring moderate humidity",
  },
  wool: {
    factor: 1.2,
    idealRH: "60-70%",
    description: "High moisture absorption, needs higher humidity",
  },
  synthetic: {
    factor: 0.8,
    idealRH: "45-55%",
    description: "Low moisture absorption, lower humidity needed",
  },
  blend: {
    factor: 0.9,
    idealRH: "50-60%",
    description: "Mixed fibers with balanced humidity requirements",
  },
  silk: {
    factor: 1.1,
    idealRH: "55-65%",
    description: "Delicate fiber requiring controlled humidity",
  },
  linen: {
    factor: 1.0,
    idealRH: "55-65%",
    description: "Natural fiber with moderate humidity needs",
  },
};

export function Humidifier() {
  const { state } = useHVAC();
  const [activeTab, setActiveTab] = useState("calculations");

  // Textile Production Parameters
  const [capacity, setCapacity] = useState(10);
  const [workHours, setWorkHours] = useState(10);
  const [cottonHumidity, setCottonHumidity] = useState(8);
  const [humidityLoss, setHumidityLoss] = useState(2);
  const [fiberType, setFiberType] = useState("cotton");

  // Humidification System Parameters
  const [pumpType, setPumpType] = useState("centrifugal");
  const [airVelocity, setAirVelocity] = useState(4);
  const [systemPressure, setSystemPressure] = useState(40);
  const [ambientTemp, setAmbientTemp] = useState(25);
  const [targetHumidity, setTargetHumidity] = useState(60);
  const [currentHumidity, setCurrentHumidity] = useState(40);

  // Advanced Parameters
  const [nozzleCount, setNozzleCount] = useState(50);
  const [nozzleSpacing, setNozzleSpacing] = useState(0.3);
  const [dropletSize, setDropletSize] = useState(10);
  const [evaporationEfficiency, setEvaporationEfficiency] = useState(85);

  // Calculate project parameters from HVAC state
  const projectParams = useMemo(() => {
    const area =
      parseFloat(state.buildingDimensions.length || "0") *
      parseFloat(state.buildingDimensions.width || "0");
    const height = parseFloat(state.buildingDimensions.height || "0");
    const airflow =
      parseFloat(state.projectData.airflowRequirements || "0") || area * 3;

    return {
      area: area || 1000,
      height: height || 4,
      airflow: airflow,
      designTemp: parseFloat(state.projectData.indoorTemp || "25"),
      designHumidity: parseFloat(state.projectData.relativeHumidity || "60"),
    };
  }, [state]);

  // Main humidification calculations
  const calculations = useMemo((): HumidificationCalculations => {
    const hourlyCapacity = capacity / workHours;
    const waterLoss = hourlyCapacity * (humidityLoss / 100);
    const vaporNeeded = waterLoss * 1000; // Convert to kg/h

    // Fiber specific adjustments
    const fiberFactor =
      fiberTypes[fiberType as keyof typeof fiberTypes]?.factor || 1;
    const adjustedVaporNeeded = vaporNeeded * fiberFactor;

    // Pump calculations
    const pumpSpecs = pumpSpecifications[pumpType];
    const pumpPowerRequired =
      (adjustedVaporNeeded * pumpSpecs.powerFactor) / pumpSpecs.efficiency;

    // Humidifier sizing based on air velocity
    const airflowM3s = projectParams.airflow / 3600;
    const humidifierArea = airflowM3s / airVelocity;
    const humidifierDiameter = Math.sqrt((4 * humidifierArea) / Math.PI) * 1000; // in mm
    const humidifierLength = humidifierDiameter * 1.5; // Typical aspect ratio

    // Pipe sizing calculations
    const pipeSize = Math.max(
      25,
      Math.min(100, Math.sqrt(adjustedVaporNeeded / 10) * 10),
    );
    const inletSize = pipeSize * (pumpType === "diaphragm" ? 1.0 : 1.25);
    const outletSize = pipeSize;

    return {
      vaporNeeded,
      adjustedVaporNeeded,
      pumpPowerRequired,
      humidifierArea,
      humidifierDiameter,
      humidifierLength,
      pipeSize,
      inletSize,
      outletSize,
    };
  }, [
    capacity,
    workHours,
    humidityLoss,
    fiberType,
    pumpType,
    airVelocity,
    projectParams.airflow,
  ]);

  // Psychrometric calculations
  const psychrometricCalculations = useMemo(() => {
    // Calculate humidity ratio difference
    const currentHR = calculateHumidityRatio(ambientTemp, currentHumidity);
    const targetHR = calculateHumidityRatio(ambientTemp, targetHumidity);
    const hrDifference = targetHR - currentHR;

    // Calculate water addition rate for air stream
    const airMassFlow = (projectParams.airflow / 3600) * 1.2; // kg/s (assuming 1.2 kg/m³ air density)
    const waterAdditionRate = airMassFlow * hrDifference * 3600; // kg/h

    // Calculate energy requirements
    const latentHeat = 2500; // kJ/kg for water evaporation
    const energyRequired = (waterAdditionRate * latentHeat) / 3600; // kW

    return {
      currentHR,
      targetHR,
      hrDifference: hrDifference * 1000, // g/kg
      waterAdditionRate,
      energyRequired,
      airMassFlow,
    };
  }, [ambientTemp, currentHumidity, targetHumidity, projectParams.airflow]);

  // Misting system calculations
  const mistingCalculations = useMemo(() => {
    const totalFlowRate = calculations.adjustedVaporNeeded; // kg/h
    const flowRatePerNozzle = totalFlowRate / nozzleCount; // kg/h per nozzle

    // Calculate pressure drop and efficiency
    const pressureDrop =
      Math.pow(dropletSize / 10, -1.5) * systemPressure * 0.1;
    const actualEfficiency = evaporationEfficiency * (1 - pressureDrop / 100);

    // Coverage area calculation
    const coveragePerNozzle = Math.PI * Math.pow(nozzleSpacing, 2);
    const totalCoverageArea = nozzleCount * coveragePerNozzle;

    return {
      flowRatePerNozzle,
      pressureDrop,
      actualEfficiency,
      coveragePerNozzle,
      totalCoverageArea,
      recommendedNozzles: Math.ceil(projectParams.area / coveragePerNozzle),
    };
  }, [
    calculations.adjustedVaporNeeded,
    nozzleCount,
    nozzleSpacing,
    dropletSize,
    systemPressure,
    evaporationEfficiency,
    projectParams.area,
  ]);

  // Helper function for humidity ratio calculation
  function calculateHumidityRatio(
    tempC: number,
    relativeHumidity: number,
  ): number {
    const satVapPress = 0.61078 * Math.exp((17.27 * tempC) / (tempC + 237.3));
    const vapPress = satVapPress * (relativeHumidity / 100);
    return (0.622 * vapPress) / (101.325 - vapPress);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Humidification System Design
          </h2>
          <p className="text-gray-600">
            Comprehensive textile factory humidification calculations and design
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50">
            <Droplets className="w-3 h-3 mr-1" />
            {calculations.adjustedVaporNeeded.toFixed(1)} kg/h
          </Badge>
          <Badge variant="outline" className="bg-green-50">
            <Factory className="w-3 h-3 mr-1" />
            {fiberTypes[fiberType as keyof typeof fiberTypes]?.idealRH}
          </Badge>
        </div>
      </div>

      {/* Project Summary */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Building: {projectParams.area.toFixed(0)}m² | Airflow:{" "}
          {projectParams.airflow.toFixed(0)} m³/h | Production: {capacity}{" "}
          ton/day | Fiber: {fiberType} | Pump: {pumpType}
        </AlertDescription>
      </Alert>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="calculations">
            <Calculator className="w-4 h-4 mr-2" />
            Calculations
          </TabsTrigger>
          <TabsTrigger value="sizing">
            <Gauge className="w-4 h-4 mr-2" />
            System Sizing
          </TabsTrigger>
          <TabsTrigger value="misting">
            <Droplets className="w-4 h-4 mr-2" />
            Misting System
          </TabsTrigger>
          <TabsTrigger value="psychrometric">
            <Thermometer className="w-4 h-4 mr-2" />
            Psychrometric
          </TabsTrigger>
          <TabsTrigger value="optimization">
            <TrendingUp className="w-4 h-4 mr-2" />
            Optimization
          </TabsTrigger>
        </TabsList>

        {/* Calculations Tab */}
        <TabsContent value="calculations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Parameters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Factory className="w-5 h-5" />
                  Production Parameters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="capacity">
                    Production Capacity (ton/day)
                  </Label>
                  <Input
                    id="capacity"
                    type="number"
                    value={capacity}
                    onChange={(e) =>
                      setCapacity(parseFloat(e.target.value) || 0)
                    }
                    min="0"
                    step="0.1"
                  />
                </div>

                <div>
                  <Label htmlFor="workHours">Work Hours per Day</Label>
                  <Input
                    id="workHours"
                    type="number"
                    value={workHours}
                    onChange={(e) =>
                      setWorkHours(parseFloat(e.target.value) || 1)
                    }
                    min="1"
                    max="24"
                  />
                </div>

                <div>
                  <Label htmlFor="cottonHumidity">
                    Cotton Input Humidity (%)
                  </Label>
                  <Input
                    id="cottonHumidity"
                    type="number"
                    value={cottonHumidity}
                    onChange={(e) =>
                      setCottonHumidity(parseFloat(e.target.value) || 0)
                    }
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </div>

                <div>
                  <Label htmlFor="humidityLoss">
                    Humidity Loss During Process (%)
                  </Label>
                  <Input
                    id="humidityLoss"
                    type="number"
                    value={humidityLoss}
                    onChange={(e) =>
                      setHumidityLoss(parseFloat(e.target.value) || 0)
                    }
                    min="0"
                    max="100"
                    step="0.1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Typical: Cotton 1.5-3%, Synthetics 0.5-1.5%
                  </p>
                </div>

                <div>
                  <Label htmlFor="fiberType">Fiber Type</Label>
                  <Select value={fiberType} onValueChange={setFiberType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(fiberTypes).map(([key, value]) => (
                        <SelectItem key={key} value={key}>
                          {key.charAt(0).toUpperCase() + key.slice(1)} -{" "}
                          {value.idealRH}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    {
                      fiberTypes[fiberType as keyof typeof fiberTypes]
                        ?.description
                    }
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Humidification Requirements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {(capacity / workHours).toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">
                      Hourly Capacity (ton/h)
                    </div>
                  </div>

                  <div className="text-center p-3 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">
                      {((capacity / workHours) * (humidityLoss / 100)).toFixed(
                        2,
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      Water Loss (ton/h)
                    </div>
                  </div>

                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {calculations.vaporNeeded.toFixed(1)}
                    </div>
                    <div className="text-sm text-gray-600">
                      Base Vapor (kg/h)
                    </div>
                  </div>

                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {calculations.adjustedVaporNeeded.toFixed(1)}
                    </div>
                    <div className="text-sm text-gray-600">
                      Adjusted Vapor (kg/h)
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Fiber Factor:</span>
                    <Badge variant="outline">
                      {fiberTypes[fiberType as keyof typeof fiberTypes]?.factor}
                      x
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Ideal RH Range:</span>
                    <Badge variant="outline">
                      {
                        fiberTypes[fiberType as keyof typeof fiberTypes]
                          ?.idealRH
                      }
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">
                      Daily Water Need:
                    </span>
                    <span className="font-semibold">
                      {(calculations.adjustedVaporNeeded * workHours).toFixed(
                        1,
                      )}{" "}
                      kg/day
                    </span>
                  </div>
                </div>

                {calculations.adjustedVaporNeeded >
                  calculations.vaporNeeded * 1.5 && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      High fiber factor - consider additional humidification
                      capacity
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* System Sizing Tab */}
        <TabsContent value="sizing" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pump Configuration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Pump Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="pumpType">Pump Type</Label>
                  <Select value={pumpType} onValueChange={setPumpType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(pumpSpecifications).map(([key, spec]) => (
                        <SelectItem key={key} value={key}>
                          {key.charAt(0).toUpperCase() + key.slice(1)} -{" "}
                          {(spec.efficiency * 100).toFixed(0)}% eff.
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    {pumpSpecifications[pumpType]?.description}
                  </p>
                </div>

                <div>
                  <Label htmlFor="airVelocity">
                    Air Velocity in Humidifier (m/s): {airVelocity}
                  </Label>
                  <Slider
                    value={[airVelocity]}
                    onValueChange={([value]) => setAirVelocity(value)}
                    max={6}
                    min={2}
                    step={0.1}
                    className="mt-2"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Recommended: 3-5 m/s for optimal efficiency
                  </p>
                </div>

                <div>
                  <Label htmlFor="systemPressure">System Pressure (bar)</Label>
                  <Input
                    id="systemPressure"
                    type="number"
                    value={systemPressure}
                    onChange={(e) =>
                      setSystemPressure(parseFloat(e.target.value) || 0)
                    }
                    min="10"
                    max="100"
                    step="1"
                  />
                </div>

                {/* Pump Features */}
                <div className="bg-gray-50 p-3 rounded-lg">
                  <h4 className="font-medium mb-2">Pump Features:</h4>
                  <ul className="text-sm space-y-1">
                    {pumpSpecifications[pumpType]?.features.map(
                      (feature, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <CheckCircle className="w-3 h-3 text-green-600" />
                          {feature}
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* System Specifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="w-5 h-5" />
                  System Specifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-lg font-bold text-blue-600">
                      {calculations.pumpPowerRequired.toFixed(1)} kW
                    </div>
                    <div className="text-xs text-gray-600">Pump Power</div>
                  </div>

                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-lg font-bold text-green-600">
                      {(pumpSpecifications[pumpType]?.efficiency * 100).toFixed(
                        0,
                      )}
                      %
                    </div>
                    <div className="text-xs text-gray-600">Efficiency</div>
                  </div>

                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-lg font-bold text-purple-600">
                      {calculations.humidifierDiameter.toFixed(0)} mm
                    </div>
                    <div className="text-xs text-gray-600">Humidifier Ø</div>
                  </div>

                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-lg font-bold text-orange-600">
                      {calculations.humidifierLength.toFixed(0)} mm
                    </div>
                    <div className="text-xs text-gray-600">Length</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">
                      Cross-Sectional Area:
                    </span>
                    <span className="font-semibold">
                      {calculations.humidifierArea.toFixed(3)} m²
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Main Pipe Size:</span>
                    <span className="font-semibold">
                      {calculations.pipeSize.toFixed(0)} mm
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Inlet Size:</span>
                    <span className="font-semibold">
                      {calculations.inletSize.toFixed(0)} mm
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Outlet Size:</span>
                    <span className="font-semibold">
                      {calculations.outletSize.toFixed(0)} mm
                    </span>
                  </div>
                </div>

                {airVelocity < 3 || airVelocity > 5 ? (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Air velocity outside optimal range (3-5 m/s) - efficiency
                      may be reduced
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      System parameters within optimal operating range
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Misting System Tab */}
        <TabsContent value="misting" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Nozzle Configuration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Droplets className="w-5 h-5" />
                  Nozzle Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="nozzleCount">Number of Nozzles</Label>
                  <Input
                    id="nozzleCount"
                    type="number"
                    value={nozzleCount}
                    onChange={(e) =>
                      setNozzleCount(parseInt(e.target.value) || 0)
                    }
                    min="1"
                    max="200"
                  />
                </div>

                <div>
                  <Label htmlFor="nozzleSpacing">
                    Nozzle Spacing (m): {nozzleSpacing}
                  </Label>
                  <Slider
                    value={[nozzleSpacing]}
                    onValueChange={([value]) => setNozzleSpacing(value)}
                    max={1}
                    min={0.1}
                    step={0.05}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="dropletSize">
                    Droplet Size (μm): {dropletSize}
                  </Label>
                  <Slider
                    value={[dropletSize]}
                    onValueChange={([value]) => setDropletSize(value)}
                    max={50}
                    min={5}
                    step={1}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="evaporationEfficiency">
                    Evaporation Efficiency (%): {evaporationEfficiency}
                  </Label>
                  <Slider
                    value={[evaporationEfficiency]}
                    onValueChange={([value]) => setEvaporationEfficiency(value)}
                    max={95}
                    min={60}
                    step={1}
                    className="mt-2"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Flow Calculations */}
            <Card>
              <CardHeader>
                <CardTitle>Flow Distribution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">
                    {mistingCalculations.flowRatePerNozzle.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-600">kg/h per nozzle</div>
                </div>

                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {mistingCalculations.totalCoverageArea.toFixed(1)}
                  </div>
                  <div className="text-xs text-gray-600">
                    Coverage Area (m²)
                  </div>
                </div>

                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-lg font-bold text-orange-600">
                    {mistingCalculations.actualEfficiency.toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-600">Actual Efficiency</div>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle>System Recommendations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Recommended Nozzles:</span>
                    <Badge variant="outline">
                      {mistingCalculations.recommendedNozzles}
                    </Badge>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm">Pressure Drop:</span>
                    <Badge
                      variant={
                        mistingCalculations.pressureDrop > 10
                          ? "destructive"
                          : "default"
                      }
                    >
                      {mistingCalculations.pressureDrop.toFixed(1)} bar
                    </Badge>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm">Coverage per Nozzle:</span>
                    <span className="text-sm font-medium">
                      {mistingCalculations.coveragePerNozzle.toFixed(2)} m²
                    </span>
                  </div>
                </div>

                <Progress
                  value={
                    (nozzleCount / mistingCalculations.recommendedNozzles) * 100
                  }
                  className="mt-3"
                />
                <p className="text-xs text-gray-500">
                  Nozzle coverage:{" "}
                  {(
                    (nozzleCount / mistingCalculations.recommendedNozzles) *
                    100
                  ).toFixed(0)}
                  %
                </p>

                {nozzleCount < mistingCalculations.recommendedNozzles * 0.8 && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Consider adding more nozzles for better coverage
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Psychrometric Tab */}
        <TabsContent value="psychrometric" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Environmental Conditions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Thermometer className="w-5 h-5" />
                  Environmental Conditions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="ambientTemp">Ambient Temperature (°C)</Label>
                  <Input
                    id="ambientTemp"
                    type="number"
                    value={ambientTemp}
                    onChange={(e) =>
                      setAmbientTemp(parseFloat(e.target.value) || 0)
                    }
                    step="0.1"
                  />
                </div>

                <div>
                  <Label htmlFor="currentHumidity">
                    Current Humidity (%RH)
                  </Label>
                  <Input
                    id="currentHumidity"
                    type="number"
                    value={currentHumidity}
                    onChange={(e) =>
                      setCurrentHumidity(parseFloat(e.target.value) || 0)
                    }
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </div>

                <div>
                  <Label htmlFor="targetHumidity">Target Humidity (%RH)</Label>
                  <Input
                    id="targetHumidity"
                    type="number"
                    value={targetHumidity}
                    onChange={(e) =>
                      setTargetHumidity(parseFloat(e.target.value) || 0)
                    }
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </div>

                <div className="bg-blue-50 p-3 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">
                    Recommended Ranges:
                  </h4>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Cotton spinning: 50-60% RH</li>
                    <li>• Weaving: 65-75% RH</li>
                    <li>• Synthetic fibers: 45-55% RH</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Psychrometric Results */}
            <Card>
              <CardHeader>
                <CardTitle>Psychrometric Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-lg font-bold text-blue-600">
                      {psychrometricCalculations.hrDifference.toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-600">
                      HR Difference (g/kg)
                    </div>
                  </div>

                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-lg font-bold text-green-600">
                      {psychrometricCalculations.waterAdditionRate.toFixed(1)}
                    </div>
                    <div className="text-xs text-gray-600">
                      Water Rate (kg/h)
                    </div>
                  </div>

                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-lg font-bold text-purple-600">
                      {psychrometricCalculations.energyRequired.toFixed(1)}
                    </div>
                    <div className="text-xs text-gray-600">Energy (kW)</div>
                  </div>

                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-lg font-bold text-orange-600">
                      {psychrometricCalculations.airMassFlow.toFixed(1)}
                    </div>
                    <div className="text-xs text-gray-600">Air Mass (kg/s)</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Current HR:</span>
                    <span className="font-semibold">
                      {(psychrometricCalculations.currentHR * 1000).toFixed(2)}{" "}
                      g/kg
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Target HR:</span>
                    <span className="font-semibold">
                      {(psychrometricCalculations.targetHR * 1000).toFixed(2)}{" "}
                      g/kg
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">
                      Daily Water Need:
                    </span>
                    <span className="font-semibold">
                      {(
                        psychrometricCalculations.waterAdditionRate * workHours
                      ).toFixed(1)}{" "}
                      kg/day
                    </span>
                  </div>
                </div>

                <Progress
                  value={(currentHumidity / targetHumidity) * 100}
                  className="mt-3"
                />
                <p className="text-xs text-gray-500">
                  Current humidity level:{" "}
                  {((currentHumidity / targetHumidity) * 100).toFixed(0)}% of
                  target
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Optimization Tab */}
        <TabsContent value="optimization" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Energy Optimization */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Energy Optimization
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900 mb-2">
                      Energy Savings Opportunities:
                    </h4>
                    <ul className="text-sm text-green-700 space-y-1">
                      <li>• Use waste heat for water preheating</li>
                      <li>• Install variable speed drives on pumps</li>
                      <li>• Implement demand-based control</li>
                      <li>• Consider heat recovery systems</li>
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-lg font-bold text-blue-600">
                        {(
                          (calculations.pumpPowerRequired * workHours * 365) /
                          1000
                        ).toFixed(1)}
                      </div>
                      <div className="text-xs text-gray-600">
                        Annual Energy (MWh)
                      </div>
                    </div>

                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <div className="text-lg font-bold text-purple-600">
                        {(
                          calculations.pumpPowerRequired *
                          workHours *
                          365 *
                          0.12
                        ).toFixed(0)}
                      </div>
                      <div className="text-xs text-gray-600">
                        Annual Cost ($)
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Maintenance Schedule */}
            <Card>
              <CardHeader>
                <CardTitle>Maintenance Recommendations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <h4 className="font-medium text-orange-900 mb-2">
                      Daily Checks:
                    </h4>
                    <ul className="text-sm text-orange-700 space-y-1">
                      <li>• Water level and quality</li>
                      <li>• Pump pressure and flow rate</li>
                      <li>• Nozzle spray pattern</li>
                      <li>• System leaks</li>
                    </ul>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">
                      Weekly Maintenance:
                    </h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>• Filter cleaning/replacement</li>
                      <li>• Nozzle inspection and cleaning</li>
                      <li>• System calibration check</li>
                      <li>• Pipe and connection inspection</li>
                    </ul>
                  </div>

                  <div className="p-3 bg-purple-50 rounded-lg">
                    <h4 className="font-medium text-purple-900 mb-2">
                      Monthly Service:
                    </h4>
                    <ul className="text-sm text-purple-700 space-y-1">
                      <li>• Pump overhaul and lubrication</li>
                      <li>• Control system calibration</li>
                      <li>• Performance testing</li>
                      <li>• Replacement parts inventory</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* System Summary */}
          <Card>
            <CardHeader>
              <CardTitle>System Summary & Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                  <Droplets className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-lg font-bold text-blue-900">
                    {calculations.adjustedVaporNeeded.toFixed(1)} kg/h
                  </div>
                  <div className="text-sm text-blue-700">
                    Total Humidification
                  </div>
                </div>

                <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                  <Zap className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="text-lg font-bold text-green-900">
                    {calculations.pumpPowerRequired.toFixed(1)} kW
                  </div>
                  <div className="text-sm text-green-700">
                    Power Requirement
                  </div>
                </div>

                <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                  <Settings className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-lg font-bold text-purple-900">
                    {mistingCalculations.recommendedNozzles}
                  </div>
                  <div className="text-sm text-purple-700">
                    Recommended Nozzles
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
