import React, { useMemo } from "react";
import { useHVAC } from "../../../context/HVACContext";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { AirFlowStationIndicator } from "../shared/AirFlowStationIndicator";

export function DuctVentilation() {
  const { state, dispatch } = useHVAC();

  const updateSupplyDuct = (field: string, value: string) => {
    dispatch({
      type: "UPDATE_SUPPLY_DUCT",
      payload: { [field]: value },
    });
  };

  const updateReturnDuct = (field: string, value: string) => {
    dispatch({
      type: "UPDATE_RETURN_DUCT",
      payload: { [field]: value },
    });
  };

  // Get airflow from Air Flow Station (centralized)
  const getAirflow = () => {
    const totalAirflowM3Hr = parseFloat(state.projectData.airflowRequirements) || 134000; // Default fallback
    return totalAirflowM3Hr / 3600; // Convert to m³/s
  };

  // Supply duct calculations
  const supplyCalculations = useMemo(() => {
    const airflow = getAirflow();
    const height = parseFloat(state.supplyDuct.height) || 0;
    const width = parseFloat(state.supplyDuct.width) || 0;
    const count = parseInt(state.supplyDuct.count) || 1;
    const ventWidth = parseFloat(state.supplyDuct.ventWidth) || 0;
    const ventLength = parseFloat(state.supplyDuct.ventLength) || 0;
    const ventCount = parseInt(state.supplyDuct.ventCount) || 1;

    // Calculate duct area based on shape
    let ductArea;
    if (state.supplyDuct.shape === "circular") {
      ductArea = (Math.PI * Math.pow(width, 2)) / 4;
    } else {
      ductArea = height * width;
    }

    const totalDuctArea = ductArea * count;
    const ductVelocity = totalDuctArea > 0 ? airflow / totalDuctArea : 0;

    const ventArea = ventWidth * ventLength;
    const totalVentArea = ventArea * ventCount;
    const ventVelocity = totalVentArea > 0 ? airflow / totalVentArea : 0;

    return {
      ductArea,
      totalDuctArea,
      ductVelocity,
      ventArea,
      totalVentArea,
      ventVelocity,
    };
  }, [state.supplyDuct, state.acBlocks]);

  // Return duct calculations
  const returnCalculations = useMemo(() => {
    const airflow = getAirflow();
    const height = parseFloat(state.returnDuct.height) || 0;
    const width = parseFloat(state.returnDuct.width) || 0;
    const count = parseInt(state.returnDuct.count) || 1;
    const ventWidth = parseFloat(state.returnDuct.ventWidth) || 0;
    const ventLength = parseFloat(state.returnDuct.ventLength) || 0;
    const ventCount = parseInt(state.returnDuct.ventCount) || 1;

    const ductArea = height * width; // Return ducts are typically rectangular
    const totalDuctArea = ductArea * count;
    const ductVelocity = totalDuctArea > 0 ? airflow / totalDuctArea : 0;

    const ventArea = ventWidth * ventLength;
    const totalVentArea = ventArea * ventCount;
    const ventVelocity = totalVentArea > 0 ? airflow / totalVentArea : 0;

    return {
      ductArea,
      totalDuctArea,
      ductVelocity,
      ventArea,
      totalVentArea,
      ventVelocity,
    };
  }, [state.returnDuct, state.acBlocks]);

  const getSupplyAdvice = () => {
    const { ductVelocity, ventVelocity } = supplyCalculations;
    let ductAdvice = "";
    let ventAdvice = "";
    let isWarning = false;

    if (ductVelocity < 3) {
      ductAdvice = `Duct velocity (${ductVelocity.toFixed(2)} m/s) is too low (recommended 3-5 m/s). Consider reducing duct size.`;
      isWarning = true;
    } else if (ductVelocity > 5) {
      ductAdvice = `Duct velocity (${ductVelocity.toFixed(2)} m/s) is too high (recommended 3-5 m/s). Consider increasing duct size or adding more ducts.`;
      isWarning = true;
    } else {
      ductAdvice = `Duct velocity (${ductVelocity.toFixed(2)} m/s) is within recommended range (3-5 m/s).`;
    }

    if (ventVelocity > 2.5) {
      ventAdvice = ` Vent velocity (${ventVelocity.toFixed(2)} m/s) is too high (recommended <2.5 m/s). Consider increasing vent size or number of vents.`;
      isWarning = true;
    } else {
      ventAdvice = ` Vent velocity (${ventVelocity.toFixed(2)} m/s) is acceptable.`;
    }

    return { advice: ductAdvice + ventAdvice, isWarning };
  };

  const getReturnAdvice = () => {
    const { ductVelocity, ventVelocity } = returnCalculations;
    let ductAdvice = "";
    let ventAdvice = "";
    let isWarning = false;

    if (ductVelocity < 2) {
      ductAdvice = `Duct velocity (${ductVelocity.toFixed(2)} m/s) is too low (recommended 2-4 m/s). Consider reducing duct size.`;
      isWarning = true;
    } else if (ductVelocity > 4) {
      ductAdvice = `Duct velocity (${ductVelocity.toFixed(2)} m/s) is too high (recommended 2-4 m/s). Consider increasing duct size or adding more ducts.`;
      isWarning = true;
    } else {
      ductAdvice = `Duct velocity (${ductVelocity.toFixed(2)} m/s) is within recommended range (2-4 m/s).`;
    }

    if (ventVelocity > 1.5) {
      ventAdvice = ` Vent velocity (${ventVelocity.toFixed(2)} m/s) is too high (recommended <1.5 m/s). Consider increasing vent size or number of vents.`;
      isWarning = true;
    } else {
      ventAdvice = ` Vent velocity (${ventVelocity.toFixed(2)} m/s) is acceptable.`;
    }

    return { advice: ductAdvice + ventAdvice, isWarning };
  };

  const supplyResults = [
    {
      label: "Duct Cross-Section Area",
      value: supplyCalculations.ductArea,
      unit: "m²",
    },
    {
      label: "Total Duct Area",
      value: supplyCalculations.totalDuctArea,
      unit: "m²",
    },
    {
      label: "Air Velocity in Duct",
      value: supplyCalculations.ductVelocity,
      unit: "m/s",
    },
    { label: "Vent Area", value: supplyCalculations.ventArea, unit: "m²" },
    {
      label: "Total Vent Area",
      value: supplyCalculations.totalVentArea,
      unit: "m²",
    },
    {
      label: "Air Velocity in Vent",
      value: supplyCalculations.ventVelocity,
      unit: "m/s",
    },
  ];

  const returnResults = [
    {
      label: "Duct Cross-Section Area",
      value: returnCalculations.ductArea,
      unit: "m²",
    },
    {
      label: "Total Duct Area",
      value: returnCalculations.totalDuctArea,
      unit: "m²",
    },
    {
      label: "Air Velocity in Duct",
      value: returnCalculations.ductVelocity,
      unit: "m/s",
    },
    { label: "Vent Area", value: returnCalculations.ventArea, unit: "m²" },
    {
      label: "Total Vent Area",
      value: returnCalculations.totalVentArea,
      unit: "m²",
    },
    {
      label: "Air Velocity in Vent",
      value: returnCalculations.ventVelocity,
      unit: "m/s",
    },
  ];

  const supplyAdvice = getSupplyAdvice();
  const returnAdvice = getReturnAdvice();

  const currentAirflow = getAirflow();

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 border-b-2 border-orange-500 pb-4">
          Duct & Ventilation
        </h2>
        <p className="text-sm text-gray-600 mt-2">
          🔗 Using Air Flow Station: <span className="font-semibold">{(currentAirflow * 3600).toLocaleString()} m³/h</span> ({currentAirflow.toFixed(2)} m³/s)
        </p>
      </div>

      {/* Supply Duct Block */}
      <Block
        title="Supply Duct Configuration"
        defaultExpanded
        gradient="from-blue-50 to-cyan-50"
      >
        <div className="space-y-6">
          {/* Shape Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Duct Shape
            </label>
            <div className="flex gap-4">
              <button
                onClick={() => updateSupplyDuct("shape", "circular")}
                className={`
                  flex items-center gap-2 px-4 py-2 border-2 rounded-lg transition-colors
                  ${
                    state.supplyDuct.shape === "circular"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-300 hover:border-gray-400"
                  }
                `}
              >
                <div className="w-4 h-4 rounded-full border-2 border-current"></div>
                Circular
              </button>
              <button
                onClick={() => updateSupplyDuct("shape", "rectangular")}
                className={`
                  flex items-center gap-2 px-4 py-2 border-2 rounded-lg transition-colors
                  ${
                    state.supplyDuct.shape === "rectangular"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-300 hover:border-gray-400"
                  }
                `}
              >
                <div className="w-4 h-4 border-2 border-current"></div>
                Rectangular
              </button>
            </div>
          </div>

          {/* Duct Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-semibold mb-4 text-gray-800">
                Duct Dimensions
              </h4>
              <div className="space-y-4">
                <FormField
                  label="Duct Height (m)"
                  type="number"
                  value={state.supplyDuct.height}
                  onChange={(value) => updateSupplyDuct("height", value)}
                  step="0.1"
                  min="0"
                />
                <FormField
                  label={
                    state.supplyDuct.shape === "circular"
                      ? "Duct Diameter (m)"
                      : "Duct Width (m)"
                  }
                  type="number"
                  value={state.supplyDuct.width}
                  onChange={(value) => updateSupplyDuct("width", value)}
                  step="0.1"
                  min="0"
                />
                <FormField
                  label="Number of Ducts"
                  type="number"
                  value={state.supplyDuct.count}
                  onChange={(value) => updateSupplyDuct("count", value)}
                  min="1"
                />
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4 text-gray-800">
                Vent Dimensions
              </h4>
              <div className="space-y-4">
                <FormField
                  label="Vent Width (m)"
                  type="number"
                  value={state.supplyDuct.ventWidth}
                  onChange={(value) => updateSupplyDuct("ventWidth", value)}
                  step="0.1"
                  min="0"
                />
                <FormField
                  label="Vent Length (m)"
                  type="number"
                  value={state.supplyDuct.ventLength}
                  onChange={(value) => updateSupplyDuct("ventLength", value)}
                  step="0.1"
                  min="0"
                />
                <FormField
                  label="Number of Vents"
                  type="number"
                  value={state.supplyDuct.ventCount}
                  onChange={(value) => updateSupplyDuct("ventCount", value)}
                  min="1"
                />
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4 text-gray-800">
              Supply Duct Calculations
            </h4>
            <CalculationResults results={supplyResults} />

            <div
              className={`mt-6 p-4 rounded-lg border-l-4 ${
                supplyAdvice.isWarning
                  ? "border-red-500 bg-red-50"
                  : "border-green-500 bg-green-50"
              }`}
            >
              <h4 className="font-semibold text-orange-800 mb-2">
                Recommendations
              </h4>
              <p className="text-gray-700">{supplyAdvice.advice}</p>
            </div>
          </div>
        </div>
      </Block>

      {/* Return Duct Block */}
      <Block
        title="Return Duct Configuration"
        defaultExpanded
        gradient="from-green-50 to-teal-50"
      >
        <div className="space-y-6">
          {/* Return Duct Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-semibold mb-4 text-gray-800">
                Duct Dimensions
              </h4>
              <div className="space-y-4">
                <FormField
                  label="Duct Height (m)"
                  type="number"
                  value={state.returnDuct.height}
                  onChange={(value) => updateReturnDuct("height", value)}
                  step="0.1"
                  min="0"
                />
                <FormField
                  label="Duct Width (m)"
                  type="number"
                  value={state.returnDuct.width}
                  onChange={(value) => updateReturnDuct("width", value)}
                  step="0.1"
                  min="0"
                />
                <FormField
                  label="Number of Ducts"
                  type="number"
                  value={state.returnDuct.count}
                  onChange={(value) => updateReturnDuct("count", value)}
                  min="1"
                />
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4 text-gray-800">
                Vent Dimensions
              </h4>
              <div className="space-y-4">
                <FormField
                  label="Vent Width (m)"
                  type="number"
                  value={state.returnDuct.ventWidth}
                  onChange={(value) => updateReturnDuct("ventWidth", value)}
                  step="0.01"
                  min="0"
                />
                <FormField
                  label="Vent Length (m)"
                  type="number"
                  value={state.returnDuct.ventLength}
                  onChange={(value) => updateReturnDuct("ventLength", value)}
                  step="0.1"
                  min="0"
                />
                <FormField
                  label="Number of Vents"
                  type="number"
                  value={state.returnDuct.ventCount}
                  onChange={(value) => updateReturnDuct("ventCount", value)}
                  min="1"
                />
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4 text-gray-800">
              Return Duct Calculations
            </h4>
            <CalculationResults results={returnResults} />

            <div
              className={`mt-6 p-4 rounded-lg border-l-4 ${
                returnAdvice.isWarning
                  ? "border-red-500 bg-red-50"
                  : "border-green-500 bg-green-50"
              }`}
            >
              <h4 className="font-semibold text-orange-800 mb-2">
                Recommendations
              </h4>
              <p className="text-gray-700">{returnAdvice.advice}</p>
            </div>
          </div>
        </div>
      </Block>
    </div>
  );
}
