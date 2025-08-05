import React, { useMemo } from "react";
import { useHVAC } from "../../../context/HVACContext";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";

const materialOptions = {
  wall: [
    { value: "brick", label: "Brick (U=1.5 W/m²K)" },
    { value: "concrete", label: "Concrete (U=2.5 W/m²K)" },
    { value: "insulated", label: "Insulated Wall (U=0.5 W/m²K)" },
    { value: "custom", label: "Custom" },
  ],
  ceiling: [
    { value: "concrete", label: "Concrete (U=2.5 W/m²K)" },
    { value: "insulated", label: "Insulated Ceiling (U=0.8 W/m²K)" },
    { value: "metal", label: "Metal Roof (U=5.0 W/m²K)" },
    { value: "custom", label: "Custom" },
  ],
};

const materialUValues = {
  wall: { brick: 1.5, concrete: 2.5, insulated: 0.5 },
  ceiling: { concrete: 2.5, insulated: 0.8, metal: 5.0 },
};

export function LoadEstimation() {
  const { state, dispatch } = useHVAC();

  const updateLoadEstimation = (field: string, value: string | number) => {
    dispatch({
      type: "UPDATE_LOAD_ESTIMATION",
      payload: { [field]: value },
    });
  };

  // Calculate heat load
  const heatLoadCalculations = useMemo(() => {
    const length = parseFloat(state.buildingDimensions.length) || 0;
    const width = parseFloat(state.buildingDimensions.width) || 0;
    const roofArea = length * width;

    const sunlightPower = parseFloat(state.loadEstimation.sunlightPower) || 0;
    const sunlightHeating = (roofArea * sunlightPower) / 1000; // Convert to kW

    const machinePower = parseFloat(state.loadEstimation.machinePower) || 0;
    const totalAddedHeat = sunlightHeating + machinePower;

    return {
      roofArea,
      sunlightHeating,
      totalAddedHeat,
    };
  }, [
    state.buildingDimensions,
    state.loadEstimation.sunlightPower,
    state.loadEstimation.machinePower,
  ]);

  // Calculate thermal load
  const thermalLoadCalculations = useMemo(() => {
    const length = parseFloat(state.buildingDimensions.length) || 0;
    const width = parseFloat(state.buildingDimensions.width) || 0;
    const height = parseFloat(state.buildingDimensions.height) || 0;

    // Calculate wall area
    const wallArea = length * height * 2 + width * height * 2;
    const ceilingArea = length * width;

    // Get U-values
    const wallU =
      state.loadEstimation.wallMaterial === "custom"
        ? state.loadEstimation.wallUValue
        : materialUValues.wall[
            state.loadEstimation
              .wallMaterial as keyof typeof materialUValues.wall
          ] || 1.5;

    const ceilingU =
      state.loadEstimation.ceilingMaterial === "custom"
        ? state.loadEstimation.ceilingUValue
        : materialUValues.ceiling[
            state.loadEstimation
              .ceilingMaterial as keyof typeof materialUValues.ceiling
          ] || 2.5;

    // Calculate heat transfer coefficients
    const wallHeatTransfer = wallU * wallArea;
    const ceilingHeatTransfer = ceilingU * ceilingArea;

    // Calculate heat loss (assuming indoor temp of 22°C)
    const indoorTemp = 22;
    const coldDayTemp = parseFloat(state.loadEstimation.coldDayTemp) || 0;
    const totalHeatLoss =
      ((wallHeatTransfer + ceilingHeatTransfer) * (indoorTemp - coldDayTemp)) /
      1000; // kW

    return {
      wallArea,
      ceilingArea,
      wallHeatTransfer,
      ceilingHeatTransfer,
      totalHeatLoss,
    };
  }, [state.buildingDimensions, state.loadEstimation]);

  const heatSourceResults = [
    { label: "Roof Area", value: heatLoadCalculations.roofArea, unit: "m²" },
    {
      label: "Sunlight Heating",
      value: heatLoadCalculations.sunlightHeating,
      unit: "kW",
    },
    {
      label: "Total Added Heat",
      value: heatLoadCalculations.totalAddedHeat,
      unit: "kW",
    },
  ];

  const thermalLoadResults = [
    {
      label: "Wall Heat Transfer",
      value: thermalLoadCalculations.wallHeatTransfer,
      unit: "W/K",
    },
    {
      label: "Ceiling Heat Transfer",
      value: thermalLoadCalculations.ceilingHeatTransfer,
      unit: "W/K",
    },
    {
      label: "Total Heat Loss",
      value: thermalLoadCalculations.totalHeatLoss,
      unit: "kW",
    },
  ];

  const getAdvice = () => {
    const totalHeatLoss = thermalLoadCalculations.totalHeatLoss;
    const hotDayTemp = parseFloat(state.loadEstimation.hotDayTemp) || 0;
    const coldDayTemp = parseFloat(state.loadEstimation.coldDayTemp) || 0;

    if (totalHeatLoss > 0) {
      let advice = `For a building with total heat loss of ${totalHeatLoss.toFixed(2)} kW `;
      advice += `(outdoor temp ${coldDayTemp}°C), consider a heating system with at least ${(totalHeatLoss * 1.2).toFixed(2)} kW capacity. `;

      if (hotDayTemp > 30) {
        const coolingLoad = (totalHeatLoss * 1.5).toFixed(2);
        advice += `For cooling on hot days (${hotDayTemp}°C), estimate cooling load of ${coolingLoad} kW.`;
      }
      return advice;
    }
    return "Enter building dimensions and material properties to calculate thermal load.";
  };

  const adviceColor =
    thermalLoadCalculations.totalHeatLoss > 50
      ? "border-red-500 bg-red-50"
      : "border-green-500 bg-green-50";

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-orange-500 pb-4">
        Load Estimation
      </h2>

      <Block
        title="Heat Sources Calculation"
        defaultExpanded
        gradient="from-yellow-50 to-orange-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            label="Sunlight Power (W/m²)"
            type="number"
            value={state.loadEstimation.sunlightPower}
            onChange={(value) => updateLoadEstimation("sunlightPower", value)}
            min="0"
          />

          <FormField
            label="Machine Power Consumption (kW)"
            type="number"
            value={state.loadEstimation.machinePower}
            onChange={(value) => updateLoadEstimation("machinePower", value)}
            min="0"
          />
        </div>

        <CalculationResults results={heatSourceResults} />
      </Block>

      <Block
        title="Thermal Load Calculation"
        defaultExpanded
        gradient="from-green-50 to-teal-50"
      >
        <div className="space-y-6">
          <div>
            <h4 className="text-lg font-semibold mb-4">Worst Case Scenario</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                label="Hottest Day Temp (°C)"
                type="number"
                value={state.loadEstimation.hotDayTemp}
                onChange={(value) => updateLoadEstimation("hotDayTemp", value)}
              />

              <FormField
                label="Humidity (%)"
                type="number"
                value={state.loadEstimation.hotDayHumidity}
                onChange={(value) =>
                  updateLoadEstimation("hotDayHumidity", value)
                }
                min="0"
                max="100"
              />
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Coldest Day Scenario</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                label="Coldest Day Temp (°C)"
                type="number"
                value={state.loadEstimation.coldDayTemp}
                onChange={(value) => updateLoadEstimation("coldDayTemp", value)}
              />

              <FormField
                label="Humidity (%)"
                type="number"
                value={state.loadEstimation.coldDayHumidity}
                onChange={(value) =>
                  updateLoadEstimation("coldDayHumidity", value)
                }
                min="0"
                max="100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <FormField
                label="Wall Material"
                type="select"
                value={state.loadEstimation.wallMaterial}
                onChange={(value) =>
                  updateLoadEstimation("wallMaterial", value)
                }
                options={materialOptions.wall}
              />

              {state.loadEstimation.wallMaterial === "custom" && (
                <FormField
                  label="Wall U-Value (W/m²K)"
                  type="number"
                  value={state.loadEstimation.wallUValue.toString()}
                  onChange={(value) =>
                    updateLoadEstimation("wallUValue", parseFloat(value) || 0)
                  }
                  step="0.1"
                  min="0"
                />
              )}
            </div>

            <div>
              <FormField
                label="Ceiling Material"
                type="select"
                value={state.loadEstimation.ceilingMaterial}
                onChange={(value) =>
                  updateLoadEstimation("ceilingMaterial", value)
                }
                options={materialOptions.ceiling}
              />

              {state.loadEstimation.ceilingMaterial === "custom" && (
                <FormField
                  label="Ceiling U-Value (W/m²K)"
                  type="number"
                  value={state.loadEstimation.ceilingUValue.toString()}
                  onChange={(value) =>
                    updateLoadEstimation(
                      "ceilingUValue",
                      parseFloat(value) || 0,
                    )
                  }
                  step="0.1"
                  min="0"
                />
              )}
            </div>
          </div>
        </div>

        <CalculationResults results={thermalLoadResults} />

        <div className={`mt-6 p-4 rounded-lg border-l-4 ${adviceColor}`}>
          <h4 className="font-semibold text-orange-800 mb-2">
            Recommendations
          </h4>
          <p className="text-gray-700">{getAdvice()}</p>
        </div>
      </Block>
    </div>
  );
}
