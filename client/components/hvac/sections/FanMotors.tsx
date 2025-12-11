import React, { useState, useEffect, useMemo } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { useHVAC } from "../../../context/HVACContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { luwaFans } from "../../../data/luwaFans";
import { Button } from "../../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
);

interface FanChartData {
  airflow: number[];
  pressure: number[];
  power: number[];
}

interface FanSelection {
  model: string;
  count: number;
  airflow: number;
  bladeAngle: number;
  deltaP: number;
}

export function FanMotors() {
  const { state } = useHVAC();

  // Get total airflow from Air Flow Station
  const totalAirflowM3Hr = parseFloat(state.projectData.airflowRequirements) || 20000;
  const totalAirflowM3S = totalAirflowM3Hr / 3600;

  // Supply fan state
  const [supplyFan, setSupplyFan] = useState<FanSelection>({
    model: "F-1400A",
    count: 3,
    airflow: totalAirflowM3S, // Use calculated airflow
    bladeAngle: 16,
    deltaP: 330,
  });

  // Return fan state
  const [returnFan, setReturnFan] = useState<FanSelection>({
    model: "F-1600A",
    count: 2,
    airflow: totalAirflowM3S, // Use calculated airflow
    bladeAngle: 19,
    deltaP: 330,
  });

  // Chart data
  const [supplyChartData, setSupplyChartData] = useState<FanChartData>({
    airflow: [],
    pressure: [],
    power: [],
  });
  const [returnChartData, setReturnChartData] = useState<FanChartData>({
    airflow: [],
    pressure: [],
    power: [],
  });

  // Chart info
  const [supplyChartInfo, setSupplyChartInfo] = useState<string>(
    "(Click on chart points for data)",
  );
  const [returnChartInfo, setReturnChartInfo] = useState<string>(
    "(Click on chart points for data)",
  );

  // Calculate fan flow per unit
  const supplyFanFlow =
    supplyFan.count > 0 ? supplyFan.airflow / supplyFan.count : 0;
  const returnFanFlow =
    returnFan.count > 0 ? returnFan.airflow / returnFan.count : 0;

  // Update chart data when fan model changes
  const updateFanChart = (
    fanModel: string,
    setChartData: React.Dispatch<React.SetStateAction<FanChartData>>,
  ) => {
    const selectedFan = luwaFans[fanModel];

    if (selectedFan && selectedFan.performanceCurve) {
      const airflowDataCFM = selectedFan.performanceCurve.map(
        (p) => p.airflowCFM,
      );
      const pressureDataPa = selectedFan.performanceCurve.map(
        (p) => p.staticPressurePa,
      );
      const powerDataKW = selectedFan.performanceCurve.map((p) => p.powerKW);

      // Convert CFM to m³/s: CFM * 0.0004719
      const airflowDataM3S = airflowDataCFM.map((cfm) => cfm * 0.0004719);

      setChartData({
        airflow: airflowDataM3S,
        pressure: pressureDataPa,
        power: powerDataKW,
      });
    } else {
      setChartData({
        airflow: [],
        pressure: [],
        power: [],
      });
    }
  };

  // Update supply fan chart
  useEffect(() => {
    updateFanChart(supplyFan.model, setSupplyChartData);
  }, [supplyFan.model]);

  // Update return fan chart
  useEffect(() => {
    updateFanChart(returnFan.model, setReturnChartData);
  }, [returnFan.model]);

  // Chart options for pressure and power
  const createChartOptions = (
    title: string,
    yAxisLabel: string,
    onPointClick: (datasetIndex: number, index: number, chart: any) => void,
  ): ChartOptions<"line"> => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      title: {
        display: true,
        text: title,
        font: { size: 16 },
      },
      tooltip: {
        callbacks: {
          title: function (context) {
            const airflow = context[0]?.parsed?.x || 0;
            return `Airflow: ${airflow.toFixed(3)} m³/s`;
          },
          label: function (context) {
            const value = context.parsed.y;
            return `${context.dataset.label}: ${value.toFixed(3)}`;
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Airflow (m³/s)",
        },
      },
      y: {
        type: "linear",
        display: true,
        position: "left",
        title: {
          display: true,
          text: yAxisLabel,
        },
      },
      y1: yAxisLabel.includes("Static Pressure")
        ? {
            type: "linear",
            display: true,
            position: "right",
            title: {
              display: true,
              text: "Power Input (kW)",
            },
            grid: {
              drawOnChartArea: false,
            },
          }
        : undefined,
    },
    onClick: (event, elements, chart) => {
      if (elements.length > 0) {
        const element = elements[0];
        onPointClick(element.datasetIndex, element.index, chart);
      }
    },
  });

  // Generate chart data for display
  const generateChartDisplayData = (
    chartData: FanChartData,
    fanModel: string,
  ) => {
    const selectedFan = luwaFans[fanModel];

    if (!selectedFan || chartData.airflow.length === 0) {
      return {
        labels: [],
        datasets: [],
      };
    }

    const datasets = [
      {
        label: "Static Pressure (Pa)",
        data: chartData.airflow.map((airflow, index) => ({
          x: airflow,
          y: chartData.pressure[index],
        })),
        borderColor: "rgb(75, 192, 192)",
        backgroundColor: "rgba(75, 192, 192, 0.2)",
        tension: 0.3,
        yAxisID: "y",
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: "Power Input (kW)",
        data: chartData.airflow.map((airflow, index) => ({
          x: airflow,
          y: chartData.power[index],
        })),
        borderColor: "rgb(255, 99, 132)",
        backgroundColor: "rgba(255, 99, 132, 0.2)",
        tension: 0.3,
        yAxisID: "y1",
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ];

    return {
      labels: chartData.airflow,
      datasets,
    };
  };

  // Handle chart point clicks
  const handleSupplyChartClick = (
    datasetIndex: number,
    index: number,
    chart: any,
  ) => {
    const airflow = supplyChartData.airflow[index];
    const pressure = supplyChartData.pressure[index];
    const power = supplyChartData.power[index];

    setSupplyChartInfo(`
      <strong>Selected Point:</strong><br>
      Airflow: ${airflow.toFixed(5)} m³/s<br>
      Pressure: ${pressure.toFixed(5)} Pa<br>
      Power: ${power.toFixed(5)} kW
    `);
  };

  const handleReturnChartClick = (
    datasetIndex: number,
    index: number,
    chart: any,
  ) => {
    const airflow = returnChartData.airflow[index];
    const pressure = returnChartData.pressure[index];
    const power = returnChartData.power[index];

    setReturnChartInfo(`
      <strong>Selected Point:</strong><br>
      Airflow: ${airflow.toFixed(5)} m³/s<br>
      Pressure: ${pressure.toFixed(5)} Pa<br>
      Power: ${power.toFixed(5)} kW
    `);
  };

  // Calculate fan performance
  const calculateFanPerformance = () => {
    // Update chart info to show current calculations
    const selectedSupplyFan = luwaFans[supplyFan.model];
    const selectedReturnFan = luwaFans[returnFan.model];

    if (selectedSupplyFan) {
      setSupplyChartInfo(`
        <strong>Fan Model:</strong> ${supplyFan.model}<br>
        <strong>Flow per fan:</strong> ${supplyFanFlow.toFixed(3)} m³/s<br>
        <strong>Total fans:</strong> ${supplyFan.count}<br>
        <strong>Total airflow:</strong> ${supplyFan.airflow} m³/s
      `);
    }

    if (selectedReturnFan) {
      setReturnChartInfo(`
        <strong>Fan Model:</strong> ${returnFan.model}<br>
        <strong>Flow per fan:</strong> ${returnFanFlow.toFixed(3)} m³/s<br>
        <strong>Total fans:</strong> ${returnFan.count}<br>
        <strong>Total airflow:</strong> ${returnFan.airflow} m³/s
      `);
    }
  };

  // Get available fan models
  const fanModelOptions = Object.keys(luwaFans).map((key) => ({
    value: key,
    label: `${key} (${luwaFans[key].series} series, ${luwaFans[key].type})`,
  }));

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-purple-500 pb-4">
        Fan & Motors Selection and Analysis
      </h2>

      {/* Supply Fans Section */}
      <Block
        title="Supply Fans"
        defaultExpanded
        gradient="from-blue-50 to-indigo-50"
      >
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
            Supply Fan Parameters
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField
              label="Airflow (m³/s)"
              type="number"
              value={supplyFan.airflow.toString()}
              onChange={(value) =>
                setSupplyFan({ ...supplyFan, airflow: parseFloat(value) || 0 })
              }
              placeholder="Calculated airflow or default"
            />

            <FormField
              label="Fan Count"
              type="number"
              value={supplyFan.count.toString()}
              onChange={(value) =>
                setSupplyFan({ ...supplyFan, count: parseInt(value) || 1 })
              }
            />

            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Fan Flow (m³/s/fan)
              </label>
              <Badge variant="outline" className="self-start">
                {supplyFanFlow.toFixed(3)} m³/s/fan
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField
              label="Fan Model"
              type="select"
              value={supplyFan.model}
              onChange={(value) => setSupplyFan({ ...supplyFan, model: value })}
              options={fanModelOptions}
            />

            <FormField
              label="Blade Angle (°)"
              type="number"
              value={supplyFan.bladeAngle.toString()}
              onChange={(value) =>
                setSupplyFan({
                  ...supplyFan,
                  bladeAngle: parseFloat(value) || 0,
                })
              }
            />

            <FormField
              label="Delta P (Pa)"
              type="number"
              value={supplyFan.deltaP.toString()}
              onChange={(value) =>
                setSupplyFan({ ...supplyFan, deltaP: parseFloat(value) || 0 })
              }
            />
          </div>

          <div className="flex gap-4">
            <Button
              onClick={calculateFanPerformance}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Calculate
            </Button>
            <Button variant="secondary">Save</Button>
          </div>

          {/* Supply Fan Chart */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Fan Performance Curve & Data</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96 mb-4">
                <Line
                  data={generateChartDisplayData(
                    supplyChartData,
                    supplyFan.model,
                  )}
                  options={createChartOptions(
                    "Supply Fan Performance",
                    "Static Pressure (Pa)",
                    handleSupplyChartClick,
                  )}
                />
              </div>
              <div
                className="text-sm text-gray-600 p-3 bg-gray-50 rounded"
                dangerouslySetInnerHTML={{ __html: supplyChartInfo }}
              />
            </CardContent>
          </Card>
        </div>
      </Block>

      {/* Return Fans Section */}
      <Block
        title="Return Fans"
        defaultExpanded
        gradient="from-green-50 to-teal-50"
      >
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
            Return Fan Parameters
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField
              label="Airflow (m³/s)"
              type="number"
              value={returnFan.airflow.toString()}
              onChange={(value) =>
                setReturnFan({ ...returnFan, airflow: parseFloat(value) || 0 })
              }
              placeholder="Calculated airflow or default"
            />

            <FormField
              label="Fan Count"
              type="number"
              value={returnFan.count.toString()}
              onChange={(value) =>
                setReturnFan({ ...returnFan, count: parseInt(value) || 1 })
              }
            />

            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Fan Flow (m³/s/fan)
              </label>
              <Badge variant="outline" className="self-start">
                {returnFanFlow.toFixed(3)} m³/s/fan
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField
              label="Fan Model"
              type="select"
              value={returnFan.model}
              onChange={(value) => setReturnFan({ ...returnFan, model: value })}
              options={fanModelOptions}
            />

            <FormField
              label="Blade Angle (°)"
              type="number"
              value={returnFan.bladeAngle.toString()}
              onChange={(value) =>
                setReturnFan({
                  ...returnFan,
                  bladeAngle: parseFloat(value) || 0,
                })
              }
            />

            <FormField
              label="Delta P (Pa)"
              type="number"
              value={returnFan.deltaP.toString()}
              onChange={(value) =>
                setReturnFan({ ...returnFan, deltaP: parseFloat(value) || 0 })
              }
            />
          </div>

          <div className="flex gap-4">
            <Button
              onClick={calculateFanPerformance}
              className="bg-green-600 hover:bg-green-700"
            >
              Calculate
            </Button>
            <Button variant="secondary">Save</Button>
          </div>

          {/* Return Fan Chart */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Fan Performance Curve & Data</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96 mb-4">
                <Line
                  data={generateChartDisplayData(
                    returnChartData,
                    returnFan.model,
                  )}
                  options={createChartOptions(
                    "Return Fan Performance",
                    "Static Pressure (Pa)",
                    handleReturnChartClick,
                  )}
                />
              </div>
              <div
                className="text-sm text-gray-600 p-3 bg-gray-50 rounded"
                dangerouslySetInnerHTML={{ __html: returnChartInfo }}
              />
            </CardContent>
          </Card>
        </div>
      </Block>

      {/* Fan Specifications Summary */}
      <Block
        title="Selected Fan Specifications"
        defaultExpanded
        gradient="from-purple-50 to-pink-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Supply Fan Specs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-blue-600">
                Supply Fan: {supplyFan.model}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {luwaFans[supplyFan.model] && (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">Series:</span>
                    <span>{luwaFans[supplyFan.model].series}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Type:</span>
                    <span>{luwaFans[supplyFan.model].type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Blade Diameter:</span>
                    <span>{luwaFans[supplyFan.model].bladeDiameter} mm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Motor Power:</span>
                    <span>{luwaFans[supplyFan.model].motorPowerKW} kW</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Motor RPM:</span>
                    <span>{luwaFans[supplyFan.model].motorRPM}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Max Airflow:</span>
                    <span>{luwaFans[supplyFan.model].maxAirflowCFM} CFM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Max Pressure:</span>
                    <span>
                      {luwaFans[supplyFan.model].maxStaticPressurePa} Pa
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Weight:</span>
                    <span>{luwaFans[supplyFan.model].weight} kg</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Return Fan Specs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-green-600">
                Return Fan: {returnFan.model}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {luwaFans[returnFan.model] && (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">Series:</span>
                    <span>{luwaFans[returnFan.model].series}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Type:</span>
                    <span>{luwaFans[returnFan.model].type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Blade Diameter:</span>
                    <span>{luwaFans[returnFan.model].bladeDiameter} mm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Motor Power:</span>
                    <span>{luwaFans[returnFan.model].motorPowerKW} kW</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Motor RPM:</span>
                    <span>{luwaFans[returnFan.model].motorRPM}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Max Airflow:</span>
                    <span>{luwaFans[returnFan.model].maxAirflowCFM} CFM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Max Pressure:</span>
                    <span>
                      {luwaFans[returnFan.model].maxStaticPressurePa} Pa
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Weight:</span>
                    <span>{luwaFans[returnFan.model].weight} kg</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </Block>

      {/* System Summary */}
      <Block
        title="System Summary"
        defaultExpanded
        gradient="from-gray-50 to-slate-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Supply System</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Total Fans:</span>
                  <span>{supplyFan.count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Total Airflow:</span>
                  <span>{supplyFan.airflow} m³/s</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Flow per Fan:</span>
                  <span>{supplyFanFlow.toFixed(3)} m³/s</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Total Power:</span>
                  <span>
                    {(
                      luwaFans[supplyFan.model]?.motorPowerKW *
                        supplyFan.count || 0
                    ).toFixed(1)}{" "}
                    kW
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Return System</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Total Fans:</span>
                  <span>{returnFan.count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Total Airflow:</span>
                  <span>{returnFan.airflow} m³/s</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Flow per Fan:</span>
                  <span>{returnFanFlow.toFixed(3)} m³/s</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Total Power:</span>
                  <span>
                    {(
                      luwaFans[returnFan.model]?.motorPowerKW *
                        returnFan.count || 0
                    ).toFixed(1)}{" "}
                    kW
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </Block>
    </div>
  );
}
