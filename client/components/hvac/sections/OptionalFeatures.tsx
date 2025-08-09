import React from "react";
import { Block } from "../shared/Block";
import {
  SparklesIcon,
  ArrowsRightLeftIcon,
  CloudIcon,
  CloudArrowDownIcon,
} from "@heroicons/react/24/outline";
import { useHVAC } from "../../../context/HVACContext";

export function OptionalFeatures() {
  const { dispatch } = useHVAC();

  const features = [
    {
      id: "heat-exchangers",
      name: "Heat Exchangers",
      description: "Energy recovery and heat transfer optimization systems",
      icon: ArrowsRightLeftIcon,
      color: "from-orange-500 to-red-500",
      benefits: ["Energy Recovery", "Efficiency Improvement", "Cost Savings"],
    },
    {
      id: "humidifier",
      name: "Humidifier",
      description: "Moisture control and air quality enhancement systems",
      icon: CloudIcon,
      color: "from-blue-500 to-cyan-500",
      benefits: ["Comfort Enhancement", "Air Quality", "Health Benefits"],
    },
    {
      id: "dehumidifier",
      name: "Dehumidifier",
      description: "Advanced moisture removal with chiller integration",
      icon: CloudArrowDownIcon,
      color: "from-pink-500 to-rose-500",
      benefits: ["Humidity Control", "Mold Prevention", "Energy Efficient"],
    },
  ];

  const navigateToFeature = (featureId: string) => {
    dispatch({ type: "SET_ACTIVE_SECTION", payload: featureId });
  };

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl">
            <SparklesIcon className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Optional Features
            </h1>
            <p className="text-lg text-gray-600 mt-2">
              Advanced HVAC components for enhanced performance and efficiency
            </p>
          </div>
        </div>
      </div>

      <Block
        title="Optional HVAC Components"
        defaultExpanded
        gradient="from-amber-50 to-orange-50"
      >
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.id}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200 hover:border-gray-300 cursor-pointer transform hover:scale-105"
                onClick={() => navigateToFeature(feature.id)}
              >
                <div
                  className={`h-32 bg-gradient-to-r ${feature.color} flex items-center justify-center`}
                >
                  <Icon className="w-16 h-16 text-white" />
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {feature.name}
                  </h3>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                    {feature.description}
                  </p>

                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-gray-700">
                      Key Benefits:
                    </h4>
                    <ul className="space-y-1">
                      {feature.benefits.map((benefit, index) => (
                        <li
                          key={index}
                          className="text-xs text-gray-600 flex items-center gap-2"
                        >
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigateToFeature(feature.id);
                    }}
                    className={`mt-4 w-full py-2 px-4 bg-gradient-to-r ${feature.color} text-white rounded-lg font-medium text-sm hover:shadow-lg transition-all duration-200`}
                  >
                    Configure {feature.name}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Block>

      <Block title="Integration Benefits" gradient="from-blue-50 to-cyan-50">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-3">
              System Integration
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <span>Seamless integration with main HVAC system</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <span>Automated control and monitoring</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <span>Energy optimization algorithms</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-3">
              Cost Effectiveness
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <span>Reduced operating costs through efficiency</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <span>Lower maintenance requirements</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <span>Extended equipment lifespan</span>
              </li>
            </ul>
          </div>
        </div>
      </Block>
    </div>
  );
}
