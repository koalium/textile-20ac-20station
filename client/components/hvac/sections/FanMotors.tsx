import React, { useState, useMemo } from 'react';
import { Block } from '../shared/Block';
import { FormField } from '../shared/FormField';
import { CalculationResults } from '../shared/CalculationResults';
import { luwaFans, fanSeries, LuwaFan } from '../../../data/luwaFans';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

type AirflowUnit = 'cfm' | 'm3h' | 'm3s';
type PressureUnit = 'pa' | 'inwg';

export function FanMotors() {
  const [activeTab, setActiveTab] = useState<'selection' | 'performance' | 'calculations' | 'customization'>('selection');
  const [selectedSeries, setSelectedSeries] = useState('1120');
  const [selectedModel, setSelectedModel] = useState('F-1120A');
  const [currentUnit, setCurrentUnit] = useState<AirflowUnit>('cfm');
  
  // Performance analysis inputs
  const [systemAirflow, setSystemAirflow] = useState('');
  const [systemAirflowUnit, setSystemAirflowUnit] = useState<AirflowUnit>('cfm');
  const [systemPressure, setSystemPressure] = useState('');
  const [systemPressureUnit, setSystemPressureUnit] = useState<PressureUnit>('pa');
  
  // Calculation inputs
  const [calcAirflow, setCalcAirflow] = useState('');
  const [calcAirflowUnit, setCalcAirflowUnit] = useState<AirflowUnit>('cfm');
  const [calcPressure, setCalcPressure] = useState('');
  const [calcPowerAirflow, setCalcPowerAirflow] = useState('');
  const [calcPowerAirflowUnit, setCalcPowerAirflowUnit] = useState<AirflowUnit>('cfm');
  const [calcPowerPressure, setCalcPowerPressure] = useState('');
  const [calcEfficiency, setCalcEfficiency] = useState('75');
  const [calcAngle, setCalcAngle] = useState('');
  const [calcAnglePower, setCalcAnglePower] = useState('');
  const [calcAngleBlades, setCalcAngleBlades] = useState<'5' | '10'>('5');
  
  // Custom fan inputs
  const [customRPM, setCustomRPM] = useState('');
  const [customAngle, setCustomAngle] = useState('');
  const [customBlades, setCustomBlades] = useState<'5' | '10'>('5');

  const currentFan = luwaFans[selectedModel];

  const availableModels = useMemo(() => {
    return Object.entries(luwaFans)
      .filter(([_, fan]) => fan.series === selectedSeries)
      .map(([model, fan]) => ({ value: model, label: `${model} (${fan.bladeNumber} blades)` }));
  }, [selectedSeries]);

  // Unit conversion functions
  const convertAirflow = (value: number, fromUnit: AirflowUnit, toUnit: AirflowUnit): number => {
    // Convert to CFM first
    let cfm = value;
    if (fromUnit === 'm3h') cfm = value / 1.699;
    if (fromUnit === 'm3s') cfm = value * 3600 / 1.699;
    
    // Convert from CFM to target unit
    if (toUnit === 'cfm') return cfm;
    if (toUnit === 'm3h') return cfm * 1.699;
    if (toUnit === 'm3s') return cfm * 1.699 / 3600;
    return cfm;
  };

  const convertPressure = (value: number, fromUnit: PressureUnit, toUnit: PressureUnit): number => {
    if (fromUnit === toUnit) return value;
    if (fromUnit === 'pa' && toUnit === 'inwg') return value * 0.00401463;
    if (fromUnit === 'inwg' && toUnit === 'pa') return value / 0.00401463;
    return value;
  };

  // Performance chart data
  const chartData = useMemo(() => {
    if (!currentFan) return null;

    const labels = currentFan.performanceCurve.map(point => {
      const airflow = convertAirflow(point.airflowCFM, 'cfm', currentUnit);
      return currentUnit === 'm3s' ? airflow.toFixed(2) : Math.round(airflow).toString();
    });

    return {
      labels,
      datasets: [
        {
          label: 'Static Pressure (Pa)',
          data: currentFan.performanceCurve.map(point => point.staticPressurePa),
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          yAxisID: 'y',
          tension: 0.4,
          fill: false,
        },
        {
          label: 'Power Input (kW)',
          data: currentFan.performanceCurve.map(point => point.powerKW),
          borderColor: 'rgb(255, 99, 132)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          yAxisID: 'y1',
          tension: 0.4,
          fill: false,
        },
        {
          label: 'Efficiency (%)',
          data: currentFan.performanceCurve.map(point => point.efficiency),
          borderColor: 'rgb(54, 162, 235)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          yAxisID: 'y2',
          tension: 0.4,
          fill: false,
        },
      ],
    };
  }, [currentFan, currentUnit]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    scales: {
      x: {
        title: {
          display: true,
          text: `Airflow (${currentUnit === 'cfm' ? 'CFM' : currentUnit === 'm3h' ? 'm³/h' : 'm³/s'})`
        }
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Static Pressure (Pa)'
        }
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Power Input (kW)'
        },
        grid: {
          drawOnChartArea: false
        }
      },
      y2: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Efficiency (%)'
        },
        min: 0,
        max: 100,
        grid: {
          drawOnChartArea: false
        }
      }
    }
  };

  // Operating point analysis
  const analyzeOperatingPoint = () => {
    if (!systemAirflow || !systemPressure || !currentFan) return null;

    const airflowCFM = convertAirflow(parseFloat(systemAirflow), systemAirflowUnit, 'cfm');
    const pressurePa = convertPressure(parseFloat(systemPressure), systemPressureUnit, 'pa');

    let closestPoint = null;
    let minDistance = Infinity;

    currentFan.performanceCurve.forEach(point => {
      const distance = Math.sqrt(
        Math.pow(point.airflowCFM - airflowCFM, 2) + 
        Math.pow(point.staticPressurePa - pressurePa, 2)
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        closestPoint = point;
      }
    });

    return closestPoint;
  };

  // Engineering calculations
  const calculateBladeAngle = () => {
    if (!calcAirflow || !calcPressure || !currentFan) return null;
    
    const airflowCFM = convertAirflow(parseFloat(calcAirflow), calcAirflowUnit, 'cfm');
    const pressure = parseFloat(calcPressure);
    
    const k = currentFan.bladeNumber === 5 ? 0.00025 : 0.00020;
    const angle = k * airflowCFM !== 0 ? Math.sqrt(pressure / (k * airflowCFM)) : 0;
    
    return {
      airflowCFM,
      pressure,
      angle: angle.toFixed(1)
    };
  };

  const calculateMotorPower = () => {
    if (!calcPowerAirflow || !calcPowerPressure || !calcEfficiency) return null;
    
    const airflowM3s = convertAirflow(parseFloat(calcPowerAirflow), calcPowerAirflowUnit, 'm3s');
    const pressure = parseFloat(calcPowerPressure);
    const efficiency = parseFloat(calcEfficiency) / 100;
    
    const powerKW = (airflowM3s * pressure) / efficiency;
    const powerHP = powerKW / 0.7457;
    
    return {
      airflow: calcPowerAirflowUnit === 'cfm' ? calcPowerAirflow + ' CFM' : calcPowerAirflow + ' m³/h',
      pressure,
      efficiency: parseFloat(calcEfficiency),
      powerKW: powerKW.toFixed(2),
      powerHP: powerHP.toFixed(2)
    };
  };

  const calculateAirflowFromAngle = () => {
    if (!calcAngle || !calcAnglePower) return null;
    
    const angle = parseFloat(calcAngle);
    const power = parseFloat(calcAnglePower);
    const blades = parseInt(calcAngleBlades);
    
    const k = blades === 5 ? 0.82 : 0.79;
    const airflowCFM = k * angle * Math.sqrt(power);
    
    return {
      angle,
      power,
      blades,
      airflowCFM: airflowCFM.toFixed(2),
      airflowM3H: Math.round(airflowCFM * 1.699).toLocaleString()
    };
  };

  const specResults = currentFan ? [
    { label: 'Blades', value: currentFan.bladeNumber },
    { label: 'Blade Angle', value: currentFan.bladeAngle, unit: '°' },
    { label: 'Motor Power', value: currentFan.motorPowerHP, unit: 'HP' },
    { label: 'Max Airflow', value: currentFan.maxAirflowCFM.toLocaleString(), unit: 'CFM' },
    { label: 'Max Pressure', value: currentFan.maxStaticPressurePa, unit: 'Pa' },
  ] : [];

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-purple-500 pb-4">
        Fan & Motors
      </h2>

      {/* Tab Navigation */}
      <div className="flex mb-6 border-b border-gray-200">
        {[
          { id: 'selection', label: 'Fan Selection' },
          { id: 'performance', label: 'Performance Analysis' },
          { id: 'calculations', label: 'Engineering Calculations' },
          { id: 'customization', label: 'Custom Design' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-purple-500 text-purple-600 bg-purple-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Fan Selection Tab */}
      {activeTab === 'selection' && (
        <div className="space-y-6">
          <Block title="Fan Selection Parameters" defaultExpanded gradient="from-purple-50 to-indigo-50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                label="Fan Series"
                type="select"
                value={selectedSeries}
                onChange={(value) => {
                  setSelectedSeries(value);
                  const firstModel = Object.keys(luwaFans).find(model => luwaFans[model].series === value);
                  if (firstModel) setSelectedModel(firstModel);
                }}
                options={fanSeries.map(series => ({ value: series, label: `${series} Series` }))}
              />
              
              <FormField
                label="Fan Model"
                type="select"
                value={selectedModel}
                onChange={setSelectedModel}
                options={availableModels}
              />
            </div>
          </Block>

          {currentFan && (
            <>
              <Block title="Fan Specifications" defaultExpanded gradient="from-indigo-50 to-blue-50">
                <CalculationResults results={specResults} />
                
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-purple-600 text-white">
                        <th className="border border-gray-300 px-4 py-2 text-left">Parameter</th>
                        <th className="border border-gray-300 px-4 py-2 text-left">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td className="border border-gray-300 px-4 py-2">Model</td><td className="border border-gray-300 px-4 py-2">{selectedModel}</td></tr>
                      <tr><td className="border border-gray-300 px-4 py-2">Series</td><td className="border border-gray-300 px-4 py-2">{currentFan.series}</td></tr>
                      <tr><td className="border border-gray-300 px-4 py-2">Type</td><td className="border border-gray-300 px-4 py-2">{currentFan.type}</td></tr>
                      <tr><td className="border border-gray-300 px-4 py-2">Blade Diameter</td><td className="border border-gray-300 px-4 py-2">{currentFan.bladeDiameter} mm</td></tr>
                      <tr><td className="border border-gray-300 px-4 py-2">Hub Diameter</td><td className="border border-gray-300 px-4 py-2">{currentFan.hubDiameter} mm</td></tr>
                      <tr><td className="border border-gray-300 px-4 py-2">Motor RPM</td><td className="border border-gray-300 px-4 py-2">{currentFan.motorRPM}</td></tr>
                      <tr><td className="border border-gray-300 px-4 py-2">Sound Power Level</td><td className="border border-gray-300 px-4 py-2">{currentFan.soundPowerLevel} dB(A)</td></tr>
                      <tr><td className="border border-gray-300 px-4 py-2">Weight</td><td className="border border-gray-300 px-4 py-2">{currentFan.weight} kg</td></tr>
                      <tr><td className="border border-gray-300 px-4 py-2">Housing Material</td><td className="border border-gray-300 px-4 py-2">{currentFan.housingMaterial}</td></tr>
                    </tbody>
                  </table>
                </div>
              </Block>

              <Block title="Performance Curve" defaultExpanded gradient="from-blue-50 to-cyan-50">
                <div className="mb-4">
                  <div className="flex gap-2">
                    {(['cfm', 'm3h', 'm3s'] as AirflowUnit[]).map((unit) => (
                      <button
                        key={unit}
                        onClick={() => setCurrentUnit(unit)}
                        className={`px-4 py-2 rounded transition-colors ${
                          currentUnit === unit
                            ? 'bg-purple-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {unit === 'cfm' ? 'CFM' : unit === 'm3h' ? 'm³/h' : 'm³/s'}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="h-96">
                  {chartData && <Line data={chartData} options={chartOptions} />}
                </div>
              </Block>
            </>
          )}
        </div>
      )}

      {/* Performance Analysis Tab */}
      {activeTab === 'performance' && (
        <div className="space-y-6">
          <Block title="Operating Point Analysis" defaultExpanded gradient="from-green-50 to-teal-50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="flex gap-4">
                  <FormField
                    label="System Airflow"
                    type="number"
                    value={systemAirflow}
                    onChange={setSystemAirflow}
                    placeholder="Enter required airflow"
                    className="flex-1"
                  />
                  <FormField
                    label="Unit"
                    type="select"
                    value={systemAirflowUnit}
                    onChange={(value) => setSystemAirflowUnit(value as AirflowUnit)}
                    options={[
                      { value: 'cfm', label: 'CFM' },
                      { value: 'm3h', label: 'm³/h' },
                      { value: 'm3s', label: 'm³/s' },
                    ]}
                    className="w-32"
                  />
                </div>
              </div>
              
              <div>
                <div className="flex gap-4">
                  <FormField
                    label="System Pressure"
                    type="number"
                    value={systemPressure}
                    onChange={setSystemPressure}
                    placeholder="Enter required pressure"
                    className="flex-1"
                  />
                  <FormField
                    label="Unit"
                    type="select"
                    value={systemPressureUnit}
                    onChange={(value) => setSystemPressureUnit(value as PressureUnit)}
                    options={[
                      { value: 'pa', label: 'Pa' },
                      { value: 'inwg', label: 'inWG' },
                    ]}
                    className="w-32"
                  />
                </div>
              </div>
            </div>

            {systemAirflow && systemPressure && currentFan && (() => {
              const result = analyzeOperatingPoint();
              return result ? (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                  <h4 className="font-semibold text-blue-800 mb-3">Operating Point Result</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p><strong>Airflow:</strong> {result.airflowCFM.toLocaleString()} CFM ({Math.round(result.airflowCFM * 1.699).toLocaleString()} m³/h)</p>
                      <p><strong>Static Pressure:</strong> {result.staticPressurePa} Pa ({(result.staticPressurePa * 0.00401463).toFixed(2)} inWG)</p>
                    </div>
                    <div>
                      <p><strong>Power Input:</strong> {result.powerKW} kW</p>
                      <p><strong>Efficiency:</strong> {result.efficiency}%</p>
                    </div>
                  </div>
                </div>
              ) : null;
            })()}
          </Block>
        </div>
      )}

      {/* Engineering Calculations Tab */}
      {activeTab === 'calculations' && (
        <div className="space-y-6">
          <Block title="Calculate Required Blade Angle" defaultExpanded gradient="from-yellow-50 to-orange-50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Airflow"
                type="number"
                value={calcAirflow}
                onChange={setCalcAirflow}
                placeholder="Airflow value"
              />
              <FormField
                label="Unit"
                type="select"
                value={calcAirflowUnit}
                onChange={(value) => setCalcAirflowUnit(value as AirflowUnit)}
                options={[
                  { value: 'cfm', label: 'CFM' },
                  { value: 'm3h', label: 'm³/h' },
                ]}
              />
              <FormField
                label="Pressure (Pa)"
                type="number"
                value={calcPressure}
                onChange={setCalcPressure}
                placeholder="Pressure value"
              />
            </div>

            {calcAirflow && calcPressure && currentFan && (() => {
              const result = calculateBladeAngle();
              return result ? (
                <div className="mt-4 p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                  <h4 className="font-semibold text-yellow-800 mb-2">Required Blade Angle</h4>
                  <p>For {result.airflowCFM.toLocaleString()} CFM and {result.pressure} Pa pressure:</p>
                  <p><strong>Estimated Required Blade Angle:</strong> {result.angle}°</p>
                  <p className="text-sm text-gray-600 mt-2">
                    Note: This is a simplified estimation for demonstration purposes.
                  </p>
                </div>
              ) : null;
            })()}
          </Block>

          <Block title="Calculate Required Motor Power" gradient="from-red-50 to-pink-50">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <FormField
                label="Airflow"
                type="number"
                value={calcPowerAirflow}
                onChange={setCalcPowerAirflow}
                placeholder="Airflow value"
              />
              <FormField
                label="Unit"
                type="select"
                value={calcPowerAirflowUnit}
                onChange={(value) => setCalcPowerAirflowUnit(value as AirflowUnit)}
                options={[
                  { value: 'cfm', label: 'CFM' },
                  { value: 'm3h', label: 'm³/h' },
                ]}
              />
              <FormField
                label="Pressure (Pa)"
                type="number"
                value={calcPowerPressure}
                onChange={setCalcPowerPressure}
                placeholder="Pressure value"
              />
              <FormField
                label="Efficiency (%)"
                type="number"
                value={calcEfficiency}
                onChange={setCalcEfficiency}
                placeholder="75"
              />
            </div>

            {calcPowerAirflow && calcPowerPressure && calcEfficiency && (() => {
              const result = calculateMotorPower();
              return result ? (
                <div className="mt-4 p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
                  <h4 className="font-semibold text-red-800 mb-2">Required Motor Power</h4>
                  <p>For {result.airflow}, {result.pressure} Pa pressure, and {result.efficiency}% efficiency:</p>
                  <p><strong>Required Motor Power:</strong> {result.powerKW} kW ({result.powerHP} HP)</p>
                  <p className="text-sm text-gray-600 mt-2">
                    For real applications, add 10-20% safety margin.
                  </p>
                </div>
              ) : null;
            })()}
          </Block>

          <Block title="Calculate Airflow from Blade Angle" gradient="from-green-50 to-emerald-50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Blade Angle (°)"
                type="number"
                value={calcAngle}
                onChange={setCalcAngle}
                placeholder="11-27 degrees"
                min="11"
                max="27"
                step="0.1"
              />
              <FormField
                label="Motor Power (kW)"
                type="number"
                value={calcAnglePower}
                onChange={setCalcAnglePower}
                placeholder="Motor power"
              />
              <FormField
                label="Blade Number"
                type="select"
                value={calcAngleBlades}
                onChange={(value) => setCalcAngleBlades(value as '5' | '10')}
                options={[
                  { value: '5', label: '5 blades' },
                  { value: '10', label: '10 blades' },
                ]}
              />
            </div>

            {calcAngle && calcAnglePower && (() => {
              const result = calculateAirflowFromAngle();
              return result ? (
                <div className="mt-4 p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                  <h4 className="font-semibold text-green-800 mb-2">Estimated Airflow</h4>
                  <p>For {result.angle}° blade angle, {result.power} kW motor power, and {result.blades} blades:</p>
                  <p><strong>Estimated Airflow:</strong> {result.airflowCFM} CFM ({result.airflowM3H} m³/h)</p>
                  <p className="text-sm text-gray-600 mt-2">
                    Note: This is a simplified estimation for demonstration purposes.
                  </p>
                </div>
              ) : null;
            })()}
          </Block>
        </div>
      )}

      {/* Custom Design Tab */}
      {activeTab === 'customization' && (
        <div className="space-y-6">
          <Block title="Fan Customization" defaultExpanded gradient="from-indigo-50 to-purple-50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                label="Custom RPM"
                type="number"
                value={customRPM}
                onChange={setCustomRPM}
                placeholder="Enter custom RPM"
              />
              <FormField
                label="Custom Blade Angle (°)"
                type="number"
                value={customAngle}
                onChange={setCustomAngle}
                min="11"
                max="27"
                step="0.5"
                placeholder="11-27 degrees"
              />
              <FormField
                label="Blade Number"
                type="select"
                value={customBlades}
                onChange={(value) => setCustomBlades(value as '5' | '10')}
                options={[
                  { value: '5', label: '5 blades' },
                  { value: '10', label: '10 blades' },
                ]}
              />
            </div>

            {customRPM && customAngle && currentFan && (
              <div className="mt-6 p-4 bg-indigo-50 rounded-lg border-l-4 border-indigo-500">
                <h4 className="font-semibold text-indigo-800 mb-2">Custom Fan Specifications</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-indigo-600">{customBlades}</div>
                    <div className="text-sm text-gray-600">Blades</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-indigo-600">{customAngle}°</div>
                    <div className="text-sm text-gray-600">Blade Angle</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-indigo-600">{customRPM}</div>
                    <div className="text-sm text-gray-600">RPM</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-indigo-600">
                      {Math.round(currentFan.maxAirflowCFM * (parseFloat(customRPM) / currentFan.motorRPM)).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Est. Max CFM</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-indigo-600">
                      {Math.round(currentFan.maxStaticPressurePa * Math.pow(parseFloat(customRPM) / currentFan.motorRPM, 2))}
                    </div>
                    <div className="text-sm text-gray-600">Est. Max Pa</div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-4">
                  Note: Custom specifications are estimated using fan laws and may require validation.
                </p>
              </div>
            )}
          </Block>
        </div>
      )}
    </div>
  );
}
