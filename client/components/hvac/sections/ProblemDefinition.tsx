import React from "react";
import { useHVAC } from "../../../context/HVACContext";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import {
  InformationCircleIcon,
  CogIcon,
  CloudIcon,
  BuildingOfficeIcon,
  UserIcon,
  DocumentTextIcon,
  BoltIcon,
  FireIcon,
  BeakerIcon,
  SunIcon,
  EyeDropperIcon,
} from "@heroicons/react/24/outline";

export function ProblemDefinition() {
  const { state, dispatch } = useHVAC();

  const updateProjectData = (field: string, value: string) => {
    dispatch({
      type: "UPDATE_PROJECT_DATA",
      payload: { [field]: value },
    });
  };

  return (
    <div className="space-y-8">
      {/* Enhanced page header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-500 via-pink-500 to-rose-500 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
            <InformationCircleIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Problem Definition
            </h1>
            <p className="text-xl text-red-100 font-medium">
              Define your HVAC project requirements and environmental parameters
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-red-100">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Step 1 of 17</span>
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <span>Foundation Phase</span>
            </div>
          </div>
        </div>
      </div>

      <Block
        title="Project Information"
        defaultExpanded
        gradient="from-red-50 via-pink-50 to-rose-50"
        icon={BuildingOfficeIcon}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              label="Project Name"
              value={state.projectData.name}
              onChange={(value) => updateProjectData("name", value)}
              placeholder="Enter your project name"
              icon={DocumentTextIcon}
            />

            <FormField
              label="Client Name"
              value={state.projectData.client}
              onChange={(value) => updateProjectData("client", value)}
              placeholder="Enter client or organization name"
              icon={UserIcon}
            />
          </div>

          <FormField
            label="Project Description"
            type="textarea"
            value={state.projectData.description}
            onChange={(value) => updateProjectData("description", value)}
            placeholder="Describe the scope, objectives, and special requirements of this HVAC project..."
            rows={4}
            icon={DocumentTextIcon}
          />

          {/* Project status indicator */}
          <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-blue-800">
                Project initialized • Ready for technical specifications
              </span>
            </div>
          </div>
        </div>
      </Block>

      <Block
        title="Design Requirements"
        gradient="from-orange-50 via-amber-50 to-yellow-50"
        icon={CogIcon}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              label="Cooling Capacity (Ton)"
              type="number"
              value={state.projectData.coolingCapacity}
              onChange={(value) => updateProjectData("coolingCapacity", value)}
              placeholder="0"
              min="0"
              step="0.5"
              icon={BoltIcon}
            />

            <FormField
              label="Heating Capacity (kW)"
              type="number"
              value={state.projectData.heatingCapacity}
              onChange={(value) => updateProjectData("heatingCapacity", value)}
              placeholder="0"
              min="0"
              step="1"
              icon={FireIcon}
            />

            <FormField
              label="Airflow Requirements (CFM)"
              type="number"
              value={state.projectData.airflowRequirements}
              onChange={(value) =>
                updateProjectData("airflowRequirements", value)
              }
              placeholder="0"
              min="0"
              step="100"
              icon={BeakerIcon}
            />
          </div>

          {/* Quick estimation helper */}
          <div className="mt-6 p-6 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-200">
            <h4 className="text-lg font-semibold text-amber-800 mb-3 flex items-center gap-2">
              <BoltIcon className="w-5 h-5" />
              Quick Estimation Guide
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white/50 p-3 rounded-lg">
                <div className="font-medium text-amber-700">
                  Cooling Rule of Thumb
                </div>
                <div className="text-amber-600">400-600 sq ft per ton</div>
              </div>
              <div className="bg-white/50 p-3 rounded-lg">
                <div className="font-medium text-amber-700">
                  Heating Guideline
                </div>
                <div className="text-amber-600">30-50 W per sq meter</div>
              </div>
              <div className="bg-white/50 p-3 rounded-lg">
                <div className="font-medium text-amber-700">
                  Airflow Standard
                </div>
                <div className="text-amber-600">0.5-2 CFM per sq ft</div>
              </div>
            </div>
          </div>
        </div>
      </Block>

      <Block
        title="Environmental Conditions"
        gradient="from-blue-50 via-sky-50 to-cyan-50"
        icon={CloudIcon}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              label="Outdoor Design Temperature (°C)"
              type="number"
              value={state.projectData.outdoorTemp}
              onChange={(value) => updateProjectData("outdoorTemp", value)}
              placeholder="25"
              step="0.5"
              icon={SunIcon}
            />

            <FormField
              label="Indoor Design Temperature (°C)"
              type="number"
              value={state.projectData.indoorTemp}
              onChange={(value) => updateProjectData("indoorTemp", value)}
              placeholder="22"
              step="0.5"
              icon={SunIcon}
            />

            <FormField
              label="Relative Humidity (%)"
              type="number"
              value={state.projectData.relativeHumidity}
              onChange={(value) => updateProjectData("relativeHumidity", value)}
              placeholder="50"
              min="0"
              max="100"
              step="5"
              icon={EyeDropperIcon}
            />
          </div>

          {/* Climate zone indicator */}
          <div className="mt-6 p-6 bg-gradient-to-br from-sky-50 to-blue-50 rounded-xl border border-sky-200">
            <h4 className="text-lg font-semibold text-sky-800 mb-4 flex items-center gap-2">
              <CloudIcon className="w-5 h-5" />
              Climate Considerations
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 className="font-medium text-sky-700 mb-2">
                  Temperature Ranges
                </h5>
                <div className="space-y-2 text-sm text-sky-600">
                  <div className="flex justify-between">
                    <span>Tropical:</span>
                    <span className="font-medium">25-35°C outdoor</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Temperate:</span>
                    <span className="font-medium">-5 to 30°C outdoor</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Indoor Comfort:</span>
                    <span className="font-medium">20-24°C optimal</span>
                  </div>
                </div>
              </div>
              <div>
                <h5 className="font-medium text-sky-700 mb-2">
                  Humidity Guidelines
                </h5>
                <div className="space-y-2 text-sm text-sky-600">
                  <div className="flex justify-between">
                    <span>Comfort Zone:</span>
                    <span className="font-medium">40-60% RH</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dry Climate:</span>
                    <span className="font-medium">20-40% RH</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Humid Climate:</span>
                    <span className="font-medium">60-80% RH</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Block>

      {/* Progress indicator */}
      <div className="mt-12 p-6 bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-600">
            Project Definition Progress
          </span>
          <span className="text-sm text-slate-500">Step 1 of 17</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full w-1/17 transition-all duration-500"></div>
        </div>
        <div className="mt-3 text-xs text-slate-500 text-center">
          Complete this section to proceed to Building Dimensions
        </div>
      </div>
    </div>
  );
}
