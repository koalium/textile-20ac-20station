import React, { useState } from "react";
import { Block } from "../shared/Block";
import {
  TableCellsIcon,
  PlusIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import { FormField } from "../shared/FormField";

interface AdditionalFeature {
  id: string;
  name: string;
  category: string;
  description: string;
  specifications: string;
  estimatedCost: number;
  leadTime: string;
  selected: boolean;
  priority: "high" | "medium" | "low";
}

export function AdditionalFeatures() {
  const [features, setFeatures] = useState<AdditionalFeature[]>([
    {
      id: "uv-sterilization",
      name: "UV-C Sterilization System",
      category: "Air Quality",
      description:
        "Advanced UV-C light system for air sterilization and pathogen elimination",
      specifications:
        "254nm wavelength, 99.9% pathogen elimination, low maintenance",
      estimatedCost: 15000,
      leadTime: "4-6 weeks",
      selected: false,
      priority: "high",
    },
    {
      id: "smart-sensors",
      name: "Smart Environmental Sensors",
      category: "Monitoring",
      description: "IoT-enabled sensors for real-time air quality monitoring",
      specifications: "CO2, VOC, PM2.5, temperature, humidity monitoring",
      estimatedCost: 8000,
      leadTime: "2-3 weeks",
      selected: false,
      priority: "medium",
    },
    {
      id: "energy-recovery",
      name: "Enhanced Energy Recovery Wheel",
      category: "Efficiency",
      description: "High-efficiency enthalpy wheel for maximum energy recovery",
      specifications:
        "85% efficiency, corrosion resistant, variable speed control",
      estimatedCost: 25000,
      leadTime: "6-8 weeks",
      selected: false,
      priority: "high",
    },
    {
      id: "noise-control",
      name: "Advanced Noise Control Package",
      category: "Comfort",
      description:
        "Comprehensive noise reduction system with acoustic materials",
      specifications:
        "Sound attenuation up to 25dB, premium acoustic insulation",
      estimatedCost: 12000,
      leadTime: "3-4 weeks",
      selected: false,
      priority: "medium",
    },
    {
      id: "backup-system",
      name: "Emergency Backup System",
      category: "Reliability",
      description:
        "Automatic backup power and control system for critical operations",
      specifications: "UPS backup, emergency generators, automatic switchover",
      estimatedCost: 35000,
      leadTime: "8-10 weeks",
      selected: false,
      priority: "high",
    },
    {
      id: "remote-monitoring",
      name: "Remote Monitoring & Control",
      category: "Technology",
      description: "Cloud-based monitoring and control system with mobile app",
      specifications: "24/7 monitoring, predictive maintenance, mobile alerts",
      estimatedCost: 18000,
      leadTime: "2-3 weeks",
      selected: false,
      priority: "medium",
    },
  ]);

  const [customFeature, setCustomFeature] = useState({
    name: "",
    category: "",
    description: "",
    specifications: "",
    estimatedCost: 0,
    leadTime: "",
    priority: "medium" as "high" | "medium" | "low",
  });

  const toggleFeatureSelection = (featureId: string) => {
    setFeatures((prev) =>
      prev.map((feature) =>
        feature.id === featureId
          ? { ...feature, selected: !feature.selected }
          : feature,
      ),
    );
  };

  const addCustomFeature = () => {
    if (customFeature.name && customFeature.category) {
      const newFeature: AdditionalFeature = {
        id: `custom-${Date.now()}`,
        ...customFeature,
        selected: true,
      };
      setFeatures((prev) => [...prev, newFeature]);
      setCustomFeature({
        name: "",
        category: "",
        description: "",
        specifications: "",
        estimatedCost: 0,
        leadTime: "",
        priority: "medium",
      });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-600 bg-red-100";
      case "medium":
        return "text-yellow-600 bg-yellow-100";
      case "low":
        return "text-green-600 bg-green-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const selectedFeatures = features.filter((f) => f.selected);
  const totalCost = selectedFeatures.reduce(
    (sum, f) => sum + f.estimatedCost,
    0,
  );

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-violet-500 to-purple-500 rounded-xl">
            <TableCellsIcon className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Additional Features
            </h1>
            <p className="text-lg text-gray-600 mt-2">
              Customize your HVAC system with advanced features and technologies
            </p>
          </div>
        </div>
      </div>

      {/* Selection Summary */}
      {selectedFeatures.length > 0 && (
        <Block
          title="Selected Features Summary"
          defaultExpanded
          gradient="from-emerald-50 to-green-50"
        >
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircleIcon className="w-6 h-6 text-emerald-600" />
              <h3 className="text-lg font-bold text-gray-900">
                {selectedFeatures.length} Feature
                {selectedFeatures.length !== 1 ? "s" : ""} Selected
              </h3>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  ${totalCost.toLocaleString()}
                </div>
                <div className="text-sm text-blue-600">
                  Total Estimated Cost
                </div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {Math.max(
                    ...selectedFeatures.map((f) =>
                      parseInt(f.leadTime.split("-")[1] || "0"),
                    ),
                  )}{" "}
                  weeks
                </div>
                <div className="text-sm text-orange-600">Maximum Lead Time</div>
              </div>
            </div>

            <div className="space-y-2">
              {selectedFeatures.map((feature) => (
                <div
                  key={feature.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <span className="font-medium text-gray-900">
                    {feature.name}
                  </span>
                  <span className="text-gray-600">
                    ${feature.estimatedCost.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Block>
      )}

      {/* Available Features */}
      <Block
        title="Available Additional Features"
        defaultExpanded
        gradient="from-violet-50 to-purple-50"
      >
        <div className="grid gap-6">
          {features.map((feature) => (
            <div
              key={feature.id}
              className={`bg-white rounded-xl shadow-sm border-2 transition-all duration-200 ${
                feature.selected
                  ? "border-emerald-500 shadow-lg"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">
                        {feature.name}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(feature.priority)}`}
                      >
                        {feature.priority.toUpperCase()}
                      </span>
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                        {feature.category}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{feature.description}</p>
                    <p className="text-sm text-gray-500 mb-3">
                      {feature.specifications}
                    </p>

                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-1">
                        <span className="font-medium text-gray-700">Cost:</span>
                        <span className="text-green-600 font-bold">
                          ${feature.estimatedCost.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-medium text-gray-700">
                          Lead Time:
                        </span>
                        <span className="text-blue-600">
                          {feature.leadTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleFeatureSelection(feature.id)}
                    className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                      feature.selected
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    {feature.selected ? "Selected" : "Select"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Block>

      {/* Add Custom Feature */}
      <Block title="Add Custom Feature" gradient="from-blue-50 to-indigo-50">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <PlusIcon className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-bold text-gray-900">
              Custom Feature Request
            </h3>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <FormField
              label="Feature Name"
              value={customFeature.name}
              onChange={(value) =>
                setCustomFeature((prev) => ({ ...prev, name: value }))
              }
              placeholder="Enter feature name"
            />
            <FormField
              label="Category"
              value={customFeature.category}
              onChange={(value) =>
                setCustomFeature((prev) => ({ ...prev, category: value }))
              }
              placeholder="e.g., Air Quality, Efficiency"
            />
          </div>

          <div className="mb-4">
            <FormField
              label="Description"
              value={customFeature.description}
              onChange={(value) =>
                setCustomFeature((prev) => ({ ...prev, description: value }))
              }
              placeholder="Describe the feature and its benefits"
            />
          </div>

          <div className="mb-4">
            <FormField
              label="Specifications"
              value={customFeature.specifications}
              onChange={(value) =>
                setCustomFeature((prev) => ({ ...prev, specifications: value }))
              }
              placeholder="Technical specifications and requirements"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <FormField
              label="Estimated Cost ($)"
              type="number"
              value={customFeature.estimatedCost.toString()}
              onChange={(value) =>
                setCustomFeature((prev) => ({
                  ...prev,
                  estimatedCost: parseFloat(value) || 0,
                }))
              }
              placeholder="0"
            />
            <FormField
              label="Lead Time"
              value={customFeature.leadTime}
              onChange={(value) =>
                setCustomFeature((prev) => ({ ...prev, leadTime: value }))
              }
              placeholder="e.g., 2-3 weeks"
            />
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Priority
              </label>
              <select
                value={customFeature.priority}
                onChange={(e) =>
                  setCustomFeature((prev) => ({
                    ...prev,
                    priority: e.target.value as "high" | "medium" | "low",
                  }))
                }
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <button
            onClick={addCustomFeature}
            disabled={!customFeature.name || !customFeature.category}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            Add Custom Feature
          </button>
        </div>
      </Block>

      {/* Implementation Notes */}
      <Block title="Implementation Notes" gradient="from-yellow-50 to-amber-50">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <InformationCircleIcon className="w-6 h-6 text-blue-600 mt-1" />
            <div>
              <h3 className="font-bold text-gray-900 mb-2">
                Important Considerations
              </h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>
                  • Additional features may require design modifications and
                  extended lead times
                </li>
                <li>
                  • Custom features require engineering review and approval
                </li>
                <li>
                  • Installation complexity may increase with additional
                  features
                </li>
                <li>
                  • Some features may require additional electrical or
                  structural work
                </li>
                <li>
                  • Warranty terms may vary for optional and custom features
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Block>
    </div>
  );
}
