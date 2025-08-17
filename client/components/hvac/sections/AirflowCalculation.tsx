import React, { useMemo, useEffect } from "react";
import { useHVAC } from "../../../context/HVACContext";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AirFlowStationIndicator } from "../shared/AirFlowStationIndicator";
import {
  PlusIcon,
  TrashIcon,
  ArrowPathIcon,
  CalculatorIcon,
  BuildingStorefrontIcon,
} from "@heroicons/react/24/outline";

export function AirflowCalculation() {
  const { state, dispatch } = useHVAC();

  const addACBlock = () => {
    dispatch({ type: "ADD_AC_BLOCK" });
  };

  const removeACBlock = (blockId: string) => {
    dispatch({ type: "REMOVE_AC_BLOCK", payload: blockId });
  };

  const addSpace = (blockId: string) => {
    dispatch({ type: "ADD_SPACE", payload: blockId });
  };

  const removeSpace = (blockId: string, spaceId: string) => {
    dispatch({ type: "REMOVE_SPACE", payload: { blockId, spaceId } });
  };

  const updateSpace = (
    blockId: string,
    spaceId: string,
    field: string,
    value: string,
  ) => {
    dispatch({
      type: "UPDATE_SPACE",
      payload: { blockId, spaceId, space: { [field]: value } },
    });
  };

  const calculateSpaceValues = (space: any) => {
    const width = parseFloat(space.width) || 0;
    const length = parseFloat(space.length) || 0;
    const height = parseFloat(space.height) || 0;
    const ach = parseFloat(space.ach) || 0;

    const area = width * length;
    const volume = area * height;
    const airflowM3Hr = volume * ach;
    const airflowM3S = airflowM3Hr / 3600;
    const airflowCfm = airflowM3Hr / 1.699;

    return {
      area,
      volume,
      airflowM3Hr,
      airflowM3S,
      airflowCfm,
    };
  };

  const resetSpace = (blockId: string, spaceId: string) => {
    dispatch({
      type: "UPDATE_SPACE",
      payload: {
        blockId,
        spaceId,
        space: {
          name: `Space ${spaceId}`,
          width: "21",
          length: "44",
          height: "4.4",
          ach: "33",
        },
      },
    });
  };

  // Calculate total air flow station (sum of all space airflows)
  const airFlowStation = useMemo(() => {
    let totalAirflowM3Hr = 0;
    let totalAirflowM3S = 0;
    let totalAirflowCfm = 0;
    let totalArea = 0;
    let totalVolume = 0;
    let totalSpaces = 0;

    state.acBlocks.forEach(block => {
      block.spaces.forEach(space => {
        const calculations = calculateSpaceValues(space);
        totalAirflowM3Hr += calculations.airflowM3Hr;
        totalAirflowM3S += calculations.airflowM3S;
        totalAirflowCfm += calculations.airflowCfm;
        totalArea += calculations.area;
        totalVolume += calculations.volume;
        totalSpaces += 1;
      });
    });

    return {
      totalAirflowM3Hr: Math.round(totalAirflowM3Hr * 100) / 100,
      totalAirflowM3S: Math.round(totalAirflowM3S * 1000) / 1000,
      totalAirflowCfm: Math.round(totalAirflowCfm * 100) / 100,
      totalArea: Math.round(totalArea * 100) / 100,
      totalVolume: Math.round(totalVolume * 100) / 100,
      totalSpaces,
      averageACH: totalVolume > 0 ? Math.round((totalAirflowM3Hr / totalVolume) * 100) / 100 : 0,
    };
  }, [state.acBlocks]);

  // Update global context with the calculated air flow station
  useEffect(() => {
    dispatch({
      type: "UPDATE_PROJECT_DATA",
      payload: {
        airflowRequirements: airFlowStation.totalAirflowM3Hr.toString(),
      },
    });
  }, [airFlowStation.totalAirflowM3Hr, dispatch]);

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
              <CalculatorIcon className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight">
                AirFlow Calculation
              </h1>
              <p className="text-xl text-cyan-100 font-medium">
                Calculate individual space airflows and total air flow station
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {(airFlowStation.totalAirflowM3Hr / 1000).toFixed(1)}k
              </div>
              <div className="text-sm text-cyan-200">m³/h Total Airflow</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {airFlowStation.totalSpaces}
              </div>
              <div className="text-sm text-cyan-200">Total Spaces</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {airFlowStation.totalArea.toLocaleString()}
              </div>
              <div className="text-sm text-cyan-200">m² Total Area</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">{airFlowStation.averageACH}</div>
              <div className="text-sm text-cyan-200">Average ACH</div>
            </div>
          </div>
        </div>
      </div>

      {/* Air Flow Station Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BuildingStorefrontIcon className="w-6 h-6 text-blue-600" />
              <div>
                <CardTitle className="text-2xl">Air Flow Station Summary</CardTitle>
                <p className="text-gray-600">Total calculated airflow for all spaces - Reference for other sections</p>
              </div>
            </div>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Reference Value
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg">
              <div className="text-3xl font-bold">
                {airFlowStation.totalAirflowM3Hr.toLocaleString()}
              </div>
              <div className="text-sm opacity-90">m³/h</div>
              <div className="text-xs opacity-75 mt-1">Total Airflow</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-cyan-500 to-cyan-600 text-white rounded-lg">
              <div className="text-3xl font-bold">
                {airFlowStation.totalAirflowM3S}
              </div>
              <div className="text-sm opacity-90">m³/s</div>
              <div className="text-xs opacity-75 mt-1">Total Airflow</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-lg">
              <div className="text-3xl font-bold">
                {airFlowStation.totalAirflowCfm.toLocaleString()}
              </div>
              <div className="text-sm opacity-90">CFM</div>
              <div className="text-xs opacity-75 mt-1">Total Airflow</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg">
              <div className="text-3xl font-bold">
                {airFlowStation.totalVolume.toLocaleString()}
              </div>
              <div className="text-sm opacity-90">m³</div>
              <div className="text-xs opacity-75 mt-1">Total Volume</div>
            </div>
          </div>

          <AirFlowStationIndicator showDetails className="mt-6" />

          <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-800 mb-2">✅ Sections Using This Air Flow Station</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-green-700">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span><strong>Air Washer System</strong> - Nozzle & water calculations</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span><strong>Fan & Motors</strong> - Fan sizing & capacity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span><strong>Duct & Ventilation</strong> - Sizing & velocities</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span><strong>Equipment Selection</strong> - Capacity matching</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span><strong>Energy Analysis</strong> - Power calculations</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span><strong>3D Visualization</strong> - System display</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {state.acBlocks.map((block, blockIndex) => (
        <Block
          key={block.id}
          title={`AC Unit ${blockIndex + 1}`}
          defaultExpanded
          gradient={`from-cyan-${50 + (blockIndex % 3) * 50} to-blue-${50 + (blockIndex % 3) * 50}`}
        >
          <div className="space-y-6">
            {block.spaces.map((space) => {
              const calculations = calculateSpaceValues(space);
              const results = [
                { label: "Area", value: calculations.area, unit: "m²" },
                { label: "Volume", value: calculations.volume, unit: "m³" },
                {
                  label: "Airflow",
                  value: calculations.airflowM3Hr,
                  unit: "m³/hr",
                },
                {
                  label: "Airflow",
                  value: calculations.airflowM3S,
                  unit: "m³/s",
                },
                {
                  label: "Airflow",
                  value: calculations.airflowCfm,
                  unit: "CFM",
                },
              ];

              return (
                <div
                  key={space.id}
                  className="bg-gray-50 rounded-lg p-6 border"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-semibold text-gray-800">
                      Space {space.id}
                    </h4>
                    <div className="flex gap-2">
                      <button
                        onClick={() => resetSpace(block.id, space.id)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Reset Space"
                      >
                        <ArrowPathIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removeSpace(block.id, space.id)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Remove Space"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
                    <FormField
                      label="Space Name"
                      value={space.name}
                      onChange={(value) =>
                        updateSpace(block.id, space.id, "name", value)
                      }
                    />
                    <FormField
                      label="Width (m)"
                      type="number"
                      value={space.width}
                      onChange={(value) =>
                        updateSpace(block.id, space.id, "width", value)
                      }
                      step="0.1"
                      min="0"
                    />
                    <FormField
                      label="Length (m)"
                      type="number"
                      value={space.length}
                      onChange={(value) =>
                        updateSpace(block.id, space.id, "length", value)
                      }
                      step="0.1"
                      min="0"
                    />
                    <FormField
                      label="Height (m)"
                      type="number"
                      value={space.height}
                      onChange={(value) =>
                        updateSpace(block.id, space.id, "height", value)
                      }
                      step="0.1"
                      min="0"
                    />
                    <FormField
                      label="ACH"
                      type="number"
                      value={space.ach}
                      onChange={(value) =>
                        updateSpace(block.id, space.id, "ach", value)
                      }
                      min="0"
                    />
                  </div>

                  <CalculationResults results={results} />
                </div>
              );
            })}

            <div className="flex gap-4 pt-4 border-t">
              <button
                onClick={() => addSpace(block.id)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <PlusIcon className="w-4 h-4" />
                Add Space
              </button>

              <button
                onClick={addACBlock}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <PlusIcon className="w-4 h-4" />
                Add AC Unit
              </button>

              {state.acBlocks.length > 1 && (
                <button
                  onClick={() => removeACBlock(block.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <TrashIcon className="w-4 h-4" />
                  Remove Unit
                </button>
              )}
            </div>
          </div>
        </Block>
      ))}
    </div>
  );
}
