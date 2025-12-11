import React from "react";
import { useHVAC } from "../../../context/HVACContext";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import {
  BuildingOfficeIcon,
  RectangleStackIcon,
  CubeIcon,
  ArrowsPointingOutIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";

export function BuildingDimension() {
  const { state, dispatch } = useHVAC();

  const updateBuildingDimensions = (field: string, value: string) => {
    dispatch({
      type: "UPDATE_BUILDING_DIMENSIONS",
      payload: { [field]: value },
    });
  };

  // Calculate building metrics
  const length = parseFloat(state.buildingDimensions.length) || 220;
  const width = parseFloat(state.buildingDimensions.width) || 52;
  const height = parseFloat(state.buildingDimensions.height) || 4.77;
  const floors = parseFloat(state.buildingDimensions.floorCount) || 1;

  const floorArea = length * width;
  const totalArea = floorArea * floors;
  const volume = floorArea * height * floors;
  const wallArea = 2 * (length + width) * height * floors;

  const buildingMetrics = [
    { label: "Floor Area", value: floorArea, unit: "m²" },
    { label: "Total Building Area", value: totalArea, unit: "m²" },
    { label: "Building Volume", value: volume, unit: "m³" },
    { label: "Wall Surface Area", value: wallArea, unit: "m²" },
  ];

  return (
    <div className="space-y-8">
      {/* Enhanced page header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
            <BuildingOfficeIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Building Dimension
            </h1>
            <p className="text-xl text-green-100 font-medium">
              Define the physical characteristics and geometry of your building
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-green-100">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Step 2 of 17</span>
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <span>Structural Analysis</span>
            </div>
          </div>
        </div>
      </div>

      <Block
        title="Building Dimensions"
        defaultExpanded
        gradient="from-green-50 via-emerald-50 to-teal-50"
        icon={CubeIcon}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              label="Length (m)"
              type="number"
              value={state.buildingDimensions.length}
              onChange={(value) => updateBuildingDimensions("length", value)}
              placeholder="0"
              min="0"
              step="0.1"
              icon={ArrowsPointingOutIcon}
            />

            <FormField
              label="Width (m)"
              type="number"
              value={state.buildingDimensions.width}
              onChange={(value) => updateBuildingDimensions("width", value)}
              placeholder="0"
              min="0"
              step="0.1"
              icon={ArrowsPointingOutIcon}
            />

            <FormField
              label="Height (m)"
              type="number"
              value={state.buildingDimensions.height}
              onChange={(value) => updateBuildingDimensions("height", value)}
              placeholder="0"
              min="0"
              step="0.1"
              icon={ArrowsPointingOutIcon}
            />
          </div>

          {/* Live calculation results */}
          {length > 0 && width > 0 && (
            <CalculationResults
              results={buildingMetrics}
              title="Building Metrics"
            />
          )}

          {/* Building visualization */}
          <div className="mt-8 p-6 bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl border border-emerald-200">
            <h4 className="text-lg font-semibold text-emerald-800 mb-4 flex items-center gap-2">
              <ChartBarIcon className="w-5 h-5" />
              Building Visualization
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 3D representation */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-center text-emerald-600 font-medium mb-4">
                  3D Perspective
                </div>
                <div className="relative h-32 bg-gradient-to-b from-blue-100 to-green-100 rounded-lg overflow-hidden">
                  {length > 0 && width > 0 && height > 0 && (
                    <div className="absolute inset-4">
                      <div
                        className="bg-gradient-to-br from-emerald-400 to-green-500 shadow-lg transform rotate-3 rounded"
                        style={{
                          width: `${Math.min(80, (width / Math.max(length, width)) * 80)}%`,
                          height: `${Math.min(80, (height / Math.max(height, length, width)) * 80)}%`,
                          transformOrigin: "bottom left",
                        }}
                      ></div>
                    </div>
                  )}
                </div>
              </div>

              {/* Floor plan */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-center text-emerald-600 font-medium mb-4">
                  Floor Plan
                </div>
                <div className="h-32 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg flex items-center justify-center">
                  {length > 0 && width > 0 ? (
                    <div
                      className="bg-gradient-to-br from-emerald-300 to-green-400 border-2 border-emerald-500 rounded"
                      style={{
                        width: `${Math.min(80, (width / Math.max(length, width)) * 80)}%`,
                        height: `${Math.min(80, (length / Math.max(length, width)) * 80)}%`,
                      }}
                    ></div>
                  ) : (
                    <div className="text-slate-400 text-sm">
                      Enter dimensions to view
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Block>

      <Block
        title="Floor Information"
        gradient="from-teal-50 via-cyan-50 to-sky-50"
        icon={RectangleStackIcon}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              label="Number of Floors"
              type="number"
              value={state.buildingDimensions.floorCount}
              onChange={(value) =>
                updateBuildingDimensions("floorCount", value)
              }
              placeholder="1"
              min="1"
              icon={RectangleStackIcon}
            />

            <FormField
              label="Floor to Floor Height (m)"
              type="number"
              value={state.buildingDimensions.floorHeight}
              onChange={(value) =>
                updateBuildingDimensions("floorHeight", value)
              }
              placeholder="3.0"
              min="0"
              step="0.1"
              icon={ArrowsPointingOutIcon}
            />
          </div>

          {/* Building standards reference */}
          <div className="mt-6 p-6 bg-gradient-to-br from-sky-50 to-cyan-50 rounded-xl border border-sky-200">
            <h4 className="text-lg font-semibold text-sky-800 mb-4">
              Building Standards Reference
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white/50 p-4 rounded-lg">
                <div className="font-medium text-sky-700 mb-2">Residential</div>
                <div className="space-y-1 text-sky-600">
                  <div>Floor Height: 6.5-9.0m</div>
                  <div>Ceiling: 4.4-5.0m</div>
                </div>
              </div>
              <div className="bg-white/50 p-4 rounded-lg">
                <div className="font-medium text-sky-700 mb-2">Commercial</div>
                <div className="space-y-1 text-sky-600">
                  <div>Floor Height: 5.0-8.0m</div>
                  <div>Ceiling: 4.7-5.5m</div>
                </div>
              </div>
              <div className="bg-white/50 p-4 rounded-lg">
                <div className="font-medium text-sky-700 mb-2">Industrial</div>
                <div className="space-y-1 text-sky-600">
                  <div>Floor Height: 6.0-8.0m</div>
                  <div>Ceiling: 4.5-7.5m</div>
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
            Building Analysis Progress
          </span>
          <span className="text-sm text-slate-500">Step 2 of 17</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div className="bg-gradient-to-r from-green-500 to-teal-500 h-2 rounded-full w-2/17 transition-all duration-500"></div>
        </div>
        <div className="mt-3 text-xs text-slate-500 text-center">
          Building dimensions captured • Ready for load estimation
        </div>
      </div>
    </div>
  );
}
