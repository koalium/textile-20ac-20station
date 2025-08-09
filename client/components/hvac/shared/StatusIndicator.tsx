import React from "react";
import { useHVAC } from "../../../context/HVACContext";

interface StatusIndicatorProps {
  compact?: boolean;
}
import {
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";

const sectionInfo = {
  "problem-definition": {
    name: "Problem Definition",
    phase: "Foundation",
    color: "red",
  },
  "building-dimension": {
    name: "Building Dimension",
    phase: "Structural",
    color: "green",
  },
  "load-estimation": {
    name: "Load Estimation",
    phase: "Analysis",
    color: "orange",
  },
  "ac-station": { name: "AC Station", phase: "Equipment", color: "purple" },
  "airflow-calculation": {
    name: "Airflow Calculation",
    phase: "Engineering",
    color: "cyan",
  },
  "duct-ventilation": {
    name: "Duct & Ventilation",
    phase: "Engineering",
    color: "orange",
  },
  "rotary-filtration": {
    name: "Rotary Filtration",
    phase: "Equipment",
    color: "blue",
  },
  "air-washer": { name: "Air Washer", phase: "Equipment", color: "teal" },
  "damper-coil": { name: "Damper & Coil", phase: "Equipment", color: "green" },
  "fan-motors": { name: "Fan & Motors", phase: "Equipment", color: "purple" },
  report: { name: "Report", phase: "Documentation", color: "red" },
  bom: { name: "BOM", phase: "Documentation", color: "indigo" },
  "plan-drawing": {
    name: "Plan & Drawing",
    phase: "Documentation",
    color: "cyan",
  },
  "heat-exchangers": {
    name: "Heat Exchangers",
    phase: "Equipment",
    color: "orange",
  },
  humidifier: { name: "Humidifier", phase: "Equipment", color: "blue" },
  dehumidifier: { name: "Dehumidifier", phase: "Equipment", color: "pink" },
  "file-database": {
    name: "File & Database",
    phase: "Management",
    color: "gray",
  },
};

export function StatusIndicator({
  compact = false,
}: StatusIndicatorProps = {}) {
  const { state } = useHVAC();

  const currentSection =
    sectionInfo[state.activeSection as keyof typeof sectionInfo];
  const totalSections = Object.keys(sectionInfo).length;
  const currentIndex =
    Object.keys(sectionInfo).indexOf(state.activeSection) + 1;
  const progressPercentage = (currentIndex / totalSections) * 100;

  // Determine completion status based on filled data
  const getCompletionStatus = () => {
    const hasProjectData = state.projectData.name || state.projectData.client;
    const hasBuildingData =
      state.buildingDimensions.length || state.buildingDimensions.width;

    if (hasProjectData && hasBuildingData) return "in-progress";
    if (hasProjectData || hasBuildingData) return "partial";
    return "pending";
  };

  const status = getCompletionStatus();

  const statusConfig = {
    pending: {
      icon: ClockIcon,
      color: "text-slate-500",
      bg: "bg-slate-100",
      label: "Not Started",
    },
    partial: {
      icon: ExclamationTriangleIcon,
      color: "text-amber-600",
      bg: "bg-amber-100",
      label: "In Progress",
    },
    "in-progress": {
      icon: ChartBarIcon,
      color: "text-blue-600",
      bg: "bg-blue-100",
      label: "Active",
    },
    completed: {
      icon: CheckCircleIcon,
      color: "text-green-600",
      bg: "bg-green-100",
      label: "Completed",
    },
  };

  const currentStatus = statusConfig[status];
  const StatusIcon = currentStatus.icon;

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div
          className={`w-6 h-6 rounded-lg flex items-center justify-center ${currentStatus.bg}`}
        >
          <StatusIcon className={`w-4 h-4 ${currentStatus.color}`} />
        </div>
        <div className="text-sm">
          <span className="font-medium text-gray-900">
            {currentSection?.name}
          </span>
          <div className="text-xs text-gray-500">{currentStatus.label}</div>
        </div>
        <div className="w-20 bg-gray-200 rounded-full h-1.5">
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-1.5 rounded-full transition-all duration-1000"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
        <span className="text-xs text-gray-600 font-medium">
          {progressPercentage.toFixed(0)}%
        </span>
      </div>
    );
  }

  return (
    <div className="fixed top-4 right-4 z-40">
      <div className="bg-white/90 backdrop-blur-lg border border-slate-200 rounded-2xl shadow-xl p-4 min-w-[280px]">
        {/* Current section info */}
        <div className="flex items-center gap-3 mb-4">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${currentStatus.bg}`}
          >
            <StatusIcon className={`w-5 h-5 ${currentStatus.color}`} />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-slate-800">
              {currentSection?.name}
            </div>
            <div className="text-sm text-slate-500 flex items-center gap-2">
              <span>{currentSection?.phase} Phase</span>
              <div className="w-1 h-1 bg-slate-400 rounded-full"></div>
              <span className={currentStatus.color}>{currentStatus.label}</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Overall Progress</span>
            <span className="font-medium text-slate-800">
              {currentIndex} of {totalSections}
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          <div className="text-xs text-slate-500 text-center">
            {progressPercentage.toFixed(1)}% Complete
          </div>
        </div>

        {/* Phase indicator */}
        <div className="mt-4 pt-4 border-t border-slate-200">
          <div className="text-xs text-slate-500 mb-2">Current Phase</div>
          <div
            className={`
            px-3 py-1 rounded-full text-xs font-medium inline-block
            bg-gradient-to-r from-${currentSection?.color}-100 to-${currentSection?.color}-50
            text-${currentSection?.color}-700 border border-${currentSection?.color}-200
          `}
          >
            {currentSection?.phase}
          </div>
        </div>
      </div>
    </div>
  );
}
