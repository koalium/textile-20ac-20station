import React, { useState, useCallback, useMemo } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { useHVAC } from "../../../context/HVACContext";
import {
  CubeIcon,
  CogIcon,
  BoltIcon,
  CircleStackIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  TrashIcon,
  WrenchScrewdriverIcon,
  AdjustmentsHorizontalIcon,
  EyeIcon,
  ClipboardDocumentListIcon,
  ShieldCheckIcon,
  Square3Stack3DIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  ComputerDesktopIcon,
  ServerIcon,
  SignalIcon,
} from "@heroicons/react/24/outline";

interface Sensor {
  id: number;
  name: string;
  count: number;
  description: string;
}

interface Actuator {
  id: number;
  name: string;
  type: string;
  count: number;
}

interface AdditionalSensor {
  id: number;
  name: string;
  type: string;
  bus: string;
  count: number;
  description: string;
}

interface PLCConfiguration {
  model: string;
  manufacturer: string;
  inputPoints: number;
  outputPoints: number;
  communicationPorts: string[];
  programmingLanguage: string;
  memorySize: string;
  scanTime: number;
  cost: number;
}

const plcConfigurations: PLCConfiguration[] = [
  {
    model: "S7-1200 CPU 1214C",
    manufacturer: "Siemens",
    inputPoints: 14,
    outputPoints: 10,
    communicationPorts: ["Ethernet", "RS485"],
    programmingLanguage: "LAD, FBD, SCL, STL",
    memorySize: "100KB",
    scanTime: 0.1,
    cost: 450,
  },
  {
    model: "CompactLogix 5380",
    manufacturer: "Allen-Bradley",
    inputPoints: 16,
    outputPoints: 16,
    communicationPorts: ["Ethernet/IP", "USB"],
    programmingLanguage: "Ladder Logic, Function Block",
    memorySize: "1MB",
    scanTime: 0.05,
    cost: 1200,
  },
  {
    model: "FX5U-32MR/ES",
    manufacturer: "Mitsubishi",
    inputPoints: 16,
    outputPoints: 16,
    communicationPorts: ["Ethernet", "RS422", "USB"],
    programmingLanguage: "Ladder, ST, SFC",
    memorySize: "256KB",
    scanTime: 0.08,
    cost: 650,
  },
  {
    model: "MODICON M241",
    manufacturer: "Schneider Electric",
    inputPoints: 24,
    outputPoints: 16,
    communicationPorts: ["Ethernet", "Serial", "CANopen"],
    programmingLanguage: "Ladder, FBD, ST, SFC",
    memorySize: "512KB",
    scanTime: 0.12,
    cost: 800,
  },
];

const communicationProtocols = [
  "Modbus TCP/IP",
  "Ethernet/IP",
  "PROFINET",
  "BACnet",
  "OPC UA",
  "DeviceNet",
  "CANopen",
  "HART",
  "Foundation Fieldbus",
];

const interfaceTypes = [
  "HMI (Human Machine Interface)",
  "SCADA System",
  "Building Management System (BMS)",
  "Mobile App Interface",
  "Web Interface",
  "Alarm System",
  "Data Logger",
  "Cloud Platform",
];

export function PLC() {
  const { state } = useHVAC();

  // PLC Configuration
  const [selectedPLC, setSelectedPLC] = useState<string>("S7-1200 CPU 1214C");
  const [selectedProtocols, setSelectedProtocols] = useState<string[]>([
    "Modbus TCP/IP",
    "BACnet",
  ]);
  const [selectedInterfaces, setSelectedInterfaces] = useState<string[]>([
    "HMI (Human Machine Interface)",
    "SCADA System",
  ]);

  // Sensors Management
  const [sensors, setSensors] = useState<Sensor[]>([
    {
      id: 1,
      name: "Temperature Sensor",
      count: 4,
      description: "Room temperature monitoring",
    },
    {
      id: 2,
      name: "Humidity Sensor",
      count: 4,
      description: "Relative humidity monitoring",
    },
    {
      id: 3,
      name: "Pressure Sensor",
      count: 2,
      description: "Duct pressure monitoring",
    },
  ]);

  // Actuators Management
  const [actuators, setActuators] = useState<Actuator[]>([
    { id: 1, name: "Damper Actuator", type: "Electric", count: 6 },
    { id: 2, name: "Valve Actuator", type: "Pneumatic", count: 4 },
    { id: 3, name: "Fan Controller", type: "VFD", count: 2 },
  ]);

  // Additional Sensors
  const [additionalSensors, setAdditionalSensors] = useState<
    AdditionalSensor[]
  >([
    {
      id: 1,
      name: "CO2 Sensor",
      type: "Analog",
      bus: "Modbus",
      count: 2,
      description: "Air quality monitoring",
    },
    {
      id: 2,
      name: "Flow Sensor",
      type: "Digital",
      bus: "Ethernet",
      count: 1,
      description: "Airflow measurement",
    },
  ]);

  // Counters for new items
  const [sensorCounter, setSensorCounter] = useState(4);
  const [actuatorCounter, setActuatorCounter] = useState(4);
  const [additionalSensorCounter, setAdditionalSensorCounter] = useState(3);

  // PLC Analysis
  const plcAnalysis = useMemo(() => {
    const selectedConfig =
      plcConfigurations.find((plc) => plc.model === selectedPLC) ||
      plcConfigurations[0];

    const totalInputs =
      sensors.reduce((sum, s) => sum + s.count, 0) +
      additionalSensors.reduce((sum, s) => sum + s.count, 0);
    const totalOutputs = actuators.reduce((sum, a) => sum + a.count, 0);

    const inputUtilization = (totalInputs / selectedConfig.inputPoints) * 100;
    const outputUtilization =
      (totalOutputs / selectedConfig.outputPoints) * 100;

    const expansionNeeded = inputUtilization > 85 || outputUtilization > 85;

    const totalSystemCost =
      selectedConfig.cost +
      totalInputs * 25 + // Input module costs
      totalOutputs * 35 + // Output module costs
      selectedProtocols.length * 150 + // Protocol licensing
      selectedInterfaces.length * 300; // Interface costs

    return {
      selectedConfig,
      totalInputs,
      totalOutputs,
      inputUtilization: Math.round(inputUtilization),
      outputUtilization: Math.round(outputUtilization),
      expansionNeeded,
      totalSystemCost,
      recommendedPLC: expansionNeeded
        ? "Consider upgrading to higher I/O count PLC"
        : "Current PLC sufficient",
    };
  }, [
    selectedPLC,
    sensors,
    actuators,
    additionalSensors,
    selectedProtocols,
    selectedInterfaces,
  ]);

  // Add new sensor
  const addSensor = useCallback(() => {
    const newSensor: Sensor = {
      id: sensorCounter,
      name: "",
      count: 1,
      description: "",
    };
    setSensors((prev) => [...prev, newSensor]);
    setSensorCounter((prev) => prev + 1);
  }, [sensorCounter]);

  // Remove sensor
  const removeSensor = useCallback((id: number) => {
    setSensors((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // Update sensor
  const updateSensor = useCallback(
    (id: number, field: keyof Sensor, value: string | number) => {
      setSensors((prev) =>
        prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
      );
    },
    [],
  );

  // Add new actuator
  const addActuator = useCallback(() => {
    const newActuator: Actuator = {
      id: actuatorCounter,
      name: "",
      type: "",
      count: 1,
    };
    setActuators((prev) => [...prev, newActuator]);
    setActuatorCounter((prev) => prev + 1);
  }, [actuatorCounter]);

  // Remove actuator
  const removeActuator = useCallback((id: number) => {
    setActuators((prev) => prev.filter((a) => a.id !== id));
  }, []);

  // Update actuator
  const updateActuator = useCallback(
    (id: number, field: keyof Actuator, value: string | number) => {
      setActuators((prev) =>
        prev.map((a) => (a.id === id ? { ...a, [field]: value } : a)),
      );
    },
    [],
  );

  // Add additional sensor
  const addAdditionalSensor = useCallback(() => {
    const newSensor: AdditionalSensor = {
      id: additionalSensorCounter,
      name: "",
      type: "",
      bus: "",
      count: 1,
      description: "",
    };
    setAdditionalSensors((prev) => [...prev, newSensor]);
    setAdditionalSensorCounter((prev) => prev + 1);
  }, [additionalSensorCounter]);

  // Remove additional sensor
  const removeAdditionalSensor = useCallback((id: number) => {
    setAdditionalSensors((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // Update additional sensor
  const updateAdditionalSensor = useCallback(
    (id: number, field: keyof AdditionalSensor, value: string | number) => {
      setAdditionalSensors((prev) =>
        prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
      );
    },
    [],
  );

  // Toggle protocol selection
  const toggleProtocol = useCallback((protocol: string) => {
    setSelectedProtocols((prev) =>
      prev.includes(protocol)
        ? prev.filter((p) => p !== protocol)
        : [...prev, protocol],
    );
  }, []);

  // Toggle interface selection
  const toggleInterface = useCallback((interfaceType: string) => {
    setSelectedInterfaces((prev) =>
      prev.includes(interfaceType)
        ? prev.filter((i) => i !== interfaceType)
        : [...prev, interfaceType],
    );
  }, []);

  // Performance recommendations
  const getRecommendations = () => {
    const recommendations = [];

    if (plcAnalysis.inputUtilization > 85) {
      recommendations.push({
        type: "warning",
        message:
          "Input utilization is high. Consider adding expansion modules or upgrading PLC.",
      });
    }

    if (plcAnalysis.outputUtilization > 85) {
      recommendations.push({
        type: "warning",
        message:
          "Output utilization is high. Consider adding expansion modules or upgrading PLC.",
      });
    }

    if (selectedProtocols.length === 0) {
      recommendations.push({
        type: "error",
        message:
          "No communication protocols selected. Select at least one protocol for integration.",
      });
    }

    if (selectedInterfaces.length === 0) {
      recommendations.push({
        type: "warning",
        message:
          "No user interfaces selected. Consider adding HMI or SCADA for monitoring.",
      });
    }

    if (plcAnalysis.totalSystemCost > 5000) {
      recommendations.push({
        type: "info",
        message:
          "High system cost detected. Review component requirements for optimization.",
      });
    }

    recommendations.push({
      type: "success",
      message:
        "Consider implementing redundancy for critical control functions.",
    });

    return recommendations;
  };

  const recommendations = getRecommendations();

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
              <CubeIcon className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight">
                PLC Control System
              </h1>
              <p className="text-xl text-blue-100 font-medium">
                Advanced programmable logic controller design
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {plcAnalysis.totalInputs}
              </div>
              <div className="text-sm text-blue-200">Total Inputs</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {plcAnalysis.totalOutputs}
              </div>
              <div className="text-sm text-blue-200">Total Outputs</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {selectedProtocols.length}
              </div>
              <div className="text-sm text-blue-200">Protocols</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                ${plcAnalysis.totalSystemCost.toLocaleString()}
              </div>
              <div className="text-sm text-blue-200">Total Cost</div>
            </div>
          </div>
        </div>
      </div>

      {/* PLC Configuration */}
      <Block
        title="PLC Configuration & Selection"
        defaultExpanded
        gradient="from-indigo-50 to-blue-50"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ComputerDesktopIcon className="w-5 h-5 text-indigo-600" />
              PLC Selection
            </h4>

            <FormField
              label="PLC Model"
              type="select"
              value={selectedPLC}
              onChange={setSelectedPLC}
              options={plcConfigurations.map((plc) => ({
                value: plc.model,
                label: `${plc.manufacturer} ${plc.model}`,
              }))}
            />

            {plcAnalysis.selectedConfig && (
              <div className="bg-indigo-50 p-4 rounded-lg">
                <h5 className="font-semibold text-indigo-800 mb-3">
                  Selected PLC Specifications
                </h5>
                <CalculationResults
                  results={[
                    {
                      label: "Manufacturer",
                      value: plcAnalysis.selectedConfig.manufacturer,
                    },
                    {
                      label: "Input Points",
                      value: plcAnalysis.selectedConfig.inputPoints,
                    },
                    {
                      label: "Output Points",
                      value: plcAnalysis.selectedConfig.outputPoints,
                    },
                    {
                      label: "Memory Size",
                      value: plcAnalysis.selectedConfig.memorySize,
                    },
                    {
                      label: "Scan Time",
                      value: plcAnalysis.selectedConfig.scanTime,
                      unit: "ms",
                    },
                    {
                      label: "Cost",
                      value: plcAnalysis.selectedConfig.cost,
                      unit: "$",
                    },
                  ]}
                />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ChartBarIcon className="w-5 h-5 text-blue-600" />
              System Analysis
            </h4>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h5 className="font-semibold text-blue-800 mb-3">
                I/O Utilization
              </h5>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Input Utilization</span>
                    <span className="font-medium">
                      {plcAnalysis.inputUtilization}%
                    </span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        plcAnalysis.inputUtilization > 85
                          ? "bg-red-600"
                          : plcAnalysis.inputUtilization > 70
                            ? "bg-yellow-600"
                            : "bg-green-600"
                      }`}
                      style={{
                        width: `${Math.min(plcAnalysis.inputUtilization, 100)}%`,
                      }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Output Utilization</span>
                    <span className="font-medium">
                      {plcAnalysis.outputUtilization}%
                    </span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        plcAnalysis.outputUtilization > 85
                          ? "bg-red-600"
                          : plcAnalysis.outputUtilization > 70
                            ? "bg-yellow-600"
                            : "bg-green-600"
                      }`}
                      style={{
                        width: `${Math.min(plcAnalysis.outputUtilization, 100)}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <CalculationResults
              results={[
                { label: "Total Inputs Used", value: plcAnalysis.totalInputs },
                {
                  label: "Total Outputs Used",
                  value: plcAnalysis.totalOutputs,
                },
                {
                  label: "Available Inputs",
                  value:
                    plcAnalysis.selectedConfig.inputPoints -
                    plcAnalysis.totalInputs,
                },
                {
                  label: "Available Outputs",
                  value:
                    plcAnalysis.selectedConfig.outputPoints -
                    plcAnalysis.totalOutputs,
                },
                {
                  label: "System Cost",
                  value: plcAnalysis.totalSystemCost,
                  unit: "$",
                },
              ]}
            />
          </div>
        </div>
      </Block>

      {/* Sensors Management */}
      <Block
        title="Sensors Configuration"
        defaultExpanded
        gradient="from-green-50 to-emerald-50"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CircleStackIcon className="w-5 h-5 text-green-600" />
              Standard Sensors
            </h4>
            <button
              onClick={addSensor}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <PlusIcon className="w-4 h-4" />
              Add Sensor
            </button>
          </div>

          <div className="grid gap-4">
            {sensors.map((sensor) => (
              <div
                key={sensor.id}
                className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <FormField
                    label="Sensor Name"
                    type="text"
                    value={sensor.name}
                    onChange={(value) => updateSensor(sensor.id, "name", value)}
                    placeholder="Enter sensor name"
                  />

                  <FormField
                    label="Count"
                    type="number"
                    value={sensor.count.toString()}
                    onChange={(value) =>
                      updateSensor(sensor.id, "count", parseInt(value) || 0)
                    }
                    min="0"
                  />

                  <FormField
                    label="Description"
                    type="text"
                    value={sensor.description}
                    onChange={(value) =>
                      updateSensor(sensor.id, "description", value)
                    }
                    placeholder="Enter description"
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => removeSensor(sensor.id)}
                      className="bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700 transition-colors flex items-center gap-1"
                    >
                      <TrashIcon className="w-4 h-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Block>

      {/* Actuators Management */}
      <Block
        title="Actuators Configuration"
        defaultExpanded
        gradient="from-purple-50 to-pink-50"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CogIcon className="w-5 h-5 text-purple-600" />
              Control Actuators
            </h4>
            <button
              onClick={addActuator}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
            >
              <PlusIcon className="w-4 h-4" />
              Add Actuator
            </button>
          </div>

          <div className="grid gap-4">
            {actuators.map((actuator) => (
              <div
                key={actuator.id}
                className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <FormField
                    label="Actuator Name"
                    type="text"
                    value={actuator.name}
                    onChange={(value) =>
                      updateActuator(actuator.id, "name", value)
                    }
                    placeholder="Enter actuator name"
                  />

                  <FormField
                    label="Type"
                    type="text"
                    value={actuator.type}
                    onChange={(value) =>
                      updateActuator(actuator.id, "type", value)
                    }
                    placeholder="Electric, Pneumatic, etc."
                  />

                  <FormField
                    label="Count"
                    type="number"
                    value={actuator.count.toString()}
                    onChange={(value) =>
                      updateActuator(actuator.id, "count", parseInt(value) || 0)
                    }
                    min="0"
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => removeActuator(actuator.id)}
                      className="bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700 transition-colors flex items-center gap-1"
                    >
                      <TrashIcon className="w-4 h-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Block>

      {/* Additional Sensors */}
      <Block title="Additional Sensors" gradient="from-cyan-50 to-blue-50">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ServerIcon className="w-5 h-5 text-cyan-600" />
              Advanced Sensors
            </h4>
            <div className="flex gap-2">
              <button
                onClick={addAdditionalSensor}
                className="bg-cyan-600 text-white px-4 py-2 rounded-lg hover:bg-cyan-700 transition-colors flex items-center gap-2"
              >
                <PlusIcon className="w-4 h-4" />
                Add Sensor
              </button>
              <button
                onClick={() => {
                  if (
                    confirm(
                      "Are you sure you want to clear all additional sensors?",
                    )
                  ) {
                    setAdditionalSensors([]);
                  }
                }}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
              >
                <TrashIcon className="w-4 h-4" />
                Clear All
              </button>
            </div>
          </div>

          <div className="grid gap-4">
            {additionalSensors.map((sensor) => (
              <div
                key={sensor.id}
                className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm"
              >
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                  <FormField
                    label="Sensor Name"
                    type="text"
                    value={sensor.name}
                    onChange={(value) =>
                      updateAdditionalSensor(sensor.id, "name", value)
                    }
                    placeholder="Enter sensor name"
                  />

                  <FormField
                    label="Type"
                    type="text"
                    value={sensor.type}
                    onChange={(value) =>
                      updateAdditionalSensor(sensor.id, "type", value)
                    }
                    placeholder="Analog, Digital"
                  />

                  <FormField
                    label="Bus"
                    type="text"
                    value={sensor.bus}
                    onChange={(value) =>
                      updateAdditionalSensor(sensor.id, "bus", value)
                    }
                    placeholder="Modbus, Ethernet"
                  />

                  <FormField
                    label="Count"
                    type="number"
                    value={sensor.count.toString()}
                    onChange={(value) =>
                      updateAdditionalSensor(
                        sensor.id,
                        "count",
                        parseInt(value) || 0,
                      )
                    }
                    min="0"
                  />

                  <FormField
                    label="Description"
                    type="text"
                    value={sensor.description}
                    onChange={(value) =>
                      updateAdditionalSensor(sensor.id, "description", value)
                    }
                    placeholder="Enter description"
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => removeAdditionalSensor(sensor.id)}
                      className="bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700 transition-colors flex items-center gap-1"
                    >
                      <TrashIcon className="w-4 h-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Block>

      {/* Communication Protocols */}
      <Block
        title="Communication Protocols"
        gradient="from-orange-50 to-red-50"
      >
        <div className="space-y-4">
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <SignalIcon className="w-5 h-5 text-orange-600" />
              Protocol Selection
            </h4>
            <p className="text-sm text-gray-600 mb-4">
              Selected:{" "}
              {selectedProtocols.length > 0
                ? selectedProtocols.join(", ")
                : "No protocols selected"}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {communicationProtocols.map((protocol) => (
              <div
                key={protocol}
                className={`p-3 border rounded-lg cursor-pointer transition-all ${
                  selectedProtocols.includes(protocol)
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => toggleProtocol(protocol)}
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedProtocols.includes(protocol)}
                    onChange={() => toggleProtocol(protocol)}
                    className="rounded"
                  />
                  <span className="text-sm font-medium">{protocol}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Block>

      {/* User Interfaces */}
      <Block title="User Interfaces" gradient="from-yellow-50 to-orange-50">
        <div className="space-y-4">
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <ComputerDesktopIcon className="w-5 h-5 text-yellow-600" />
              Interface Selection
            </h4>
            <p className="text-sm text-gray-600 mb-4">
              Selected:{" "}
              {selectedInterfaces.length > 0
                ? selectedInterfaces.join(", ")
                : "No interfaces selected"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {interfaceTypes.map((interfaceType) => (
              <div
                key={interfaceType}
                className={`p-3 border rounded-lg cursor-pointer transition-all ${
                  selectedInterfaces.includes(interfaceType)
                    ? "border-yellow-500 bg-yellow-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => toggleInterface(interfaceType)}
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedInterfaces.includes(interfaceType)}
                    onChange={() => toggleInterface(interfaceType)}
                    className="rounded"
                  />
                  <span className="text-sm font-medium">{interfaceType}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Block>

      {/* System Summary & Recommendations */}
      <Block
        title="System Summary & Recommendations"
        gradient="from-gray-50 to-blue-50"
      >
        <div className="space-y-6">
          {/* Performance Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                {plcAnalysis.inputUtilization}%
              </div>
              <div className="text-sm opacity-90">Input Usage</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                {plcAnalysis.outputUtilization}%
              </div>
              <div className="text-sm opacity-90">Output Usage</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-cyan-500 to-cyan-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                {selectedProtocols.length}
              </div>
              <div className="text-sm opacity-90">Protocols</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-lg">
              <div className="text-2xl font-bold">
                ${(plcAnalysis.totalSystemCost / 1000).toFixed(1)}k
              </div>
              <div className="text-sm opacity-90">Total Cost</div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <EyeIcon className="w-5 h-5 text-blue-600" />
              System Recommendations
            </h4>

            {recommendations.map((rec, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${
                  rec.type === "success"
                    ? "border-green-400 bg-green-50"
                    : rec.type === "warning"
                      ? "border-yellow-400 bg-yellow-50"
                      : rec.type === "error"
                        ? "border-red-400 bg-red-50"
                        : "border-blue-400 bg-blue-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  {rec.type === "success" ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : rec.type === "warning" ? (
                    <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mt-0.5" />
                  ) : rec.type === "error" ? (
                    <ExclamationTriangleIcon className="w-5 h-5 text-red-600 mt-0.5" />
                  ) : (
                    <ClipboardDocumentListIcon className="w-5 h-5 text-blue-600 mt-0.5" />
                  )}
                  <p className="text-sm">{rec.message}</p>
                </div>
              </div>
            ))}
          </div>

          {/* PLC Recommendations */}
          <div className="bg-indigo-50 p-6 rounded-lg border border-indigo-200">
            <h4 className="font-semibold text-indigo-800 mb-4 flex items-center gap-2">
              <ShieldCheckIcon className="w-5 h-5" />
              PLC System Guidelines
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-indigo-700">
              <div>
                <h5 className="font-semibold mb-2">Design Best Practices:</h5>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Keep I/O utilization below 80% for future expansion</li>
                  <li>Implement redundancy for critical control functions</li>
                  <li>Use standardized communication protocols</li>
                  <li>Plan for regular firmware updates and maintenance</li>
                </ul>
              </div>
              <div>
                <h5 className="font-semibold mb-2">Safety & Compliance:</h5>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Implement emergency stop functions</li>
                  <li>Use fail-safe programming techniques</li>
                  <li>Ensure proper grounding and surge protection</li>
                  <li>Document all programming and configuration</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Block>
    </div>
  );
}
