import React, { useMemo, useEffect } from "react";
import { useHVAC } from "../../../context/HVACContext";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-cyan-500 pb-4">
        AirFlow Calculation
      </h2>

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
