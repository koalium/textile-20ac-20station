import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Zap, TrendingUp, TrendingDown, Target, Leaf, 
  BarChart3, LineChart, PieChart, Award, AlertTriangle,
  Thermometer, Droplets, Wind, Sun, Calculator,
  Lightbulb, CheckCircle, Clock, DollarSign, 
  Gauge, Activity, Battery, Recycle
} from "lucide-react";
import {
  EnergyMetrics,
  EnergyBenchmark,
  EfficiencyMeasure,
  ClimateData,
  calculateEnergyConsumption,
  calculateEquipmentEfficiency,
  identifyEfficiencyMeasures,
  calculateCarbonFootprint,
  generateEnergyReport,
  generateSampleEnergyData,
  energyBenchmarks,
  climateData
} from "@/data/energyAnalysis";
import { useHVAC } from "@/context/HVACContext";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface EnergyAnalysisProps {
  selectedEquipment?: any[];
}

export function EnergyAnalysis({ selectedEquipment = [] }: EnergyAnalysisProps) {
  const { state } = useHVAC();
  const [activeTab, setActiveTab] = useState("overview");
  const [buildingType, setBuildingType] = useState("office");
  const [climateZone, setClimateZone] = useState("Hot-Humid");
  const [location, setLocation] = useState("atlanta");
  const [operatingHours, setOperatingHours] = useState(2500);
  const [energyRate, setEnergyRate] = useState(0.12);
  const [buildingAge, setBuildingAge] = useState(15);
  const [hasControls, setHasControls] = useState(false);

  // Calculate project parameters
  const projectParams = useMemo(() => {
    const area = parseFloat(state.buildingDimensions.length || "0") * 
                 parseFloat(state.buildingDimensions.width || "0");
    const height = parseFloat(state.buildingDimensions.height || "0");
    const capacity = parseFloat(state.projectData.coolingCapacity || "0");
    
    return {
      area: area || 5000,
      height: height || 3,
      capacity: capacity || area * 0.1
    };
  }, [state]);

  // Calculate energy metrics
  const energyMetrics = useMemo(() => {
    const metrics = calculateEnergyConsumption(
      projectParams.area,
      buildingType,
      climateZone,
      operatingHours
    );

    // Update with actual equipment efficiency if available
    if (selectedEquipment.length > 0) {
      const efficiency = calculateEquipmentEfficiency(
        selectedEquipment,
        {
          ambientTemp: 25,
          loadFactor: 0.7,
          operatingHours
        }
      );
      
      // Adjust metrics based on equipment efficiency
      const efficiencyFactor = efficiency.efficiency / 85; // Relative to standard efficiency
      metrics.totalConsumption *= (1 / efficiencyFactor);
      metrics.energyCost = metrics.totalConsumption * energyRate;
      metrics.carbonFootprint = metrics.totalConsumption * 0.5;
      metrics.cop = efficiency.cop;
      metrics.eer = efficiency.eer;
      metrics.seer = efficiency.seer;
    }

    return metrics;
  }, [projectParams, buildingType, climateZone, operatingHours, selectedEquipment, energyRate]);

  // Get benchmark data
  const benchmarkData = useMemo(() => {
    return energyBenchmarks[buildingType]?.find(b => b.climateZone === climateZone) ||
           energyBenchmarks.office[0];
  }, [buildingType, climateZone]);

  // Get climate data
  const currentClimate = useMemo(() => {
    return climateData[location] || climateData.atlanta;
  }, [location]);

  // Identify efficiency measures
  const efficiencyMeasures = useMemo(() => {
    return identifyEfficiencyMeasures(energyMetrics, {
      age: buildingAge,
      area: projectParams.area,
      type: buildingType,
      hasControls,
      equipmentAge: buildingAge
    });
  }, [energyMetrics, buildingAge, projectParams.area, buildingType, hasControls]);

  // Generate energy report
  const energyReport = useMemo(() => {
    return generateEnergyReport(
      energyMetrics,
      benchmarkData,
      { cop: energyMetrics.cop, eer: energyMetrics.eer },
      efficiencyMeasures
    );
  }, [energyMetrics, benchmarkData, efficiencyMeasures]);

  // Generate sample energy data for charts
  const sampleEnergyData = useMemo(() => {
    return generateSampleEnergyData(energyMetrics.totalConsumption, buildingType);
  }, [energyMetrics.totalConsumption, buildingType]);

  // Chart configurations
  const dailyProfileData = {
    labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
    datasets: [
      {
        label: 'Total Consumption (kWh)',
        data: sampleEnergyData.map(d => d.total),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
      },
      {
        label: 'Cooling (kWh)',
        data: sampleEnergyData.map(d => d.cooling),
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
      },
      {
        label: 'Heating (kWh)',
        data: sampleEnergyData.map(d => d.heating),
        borderColor: 'rgb(245, 158, 11)',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: true,
      }
    ]
  };

  const energyBreakdownData = {
    labels: ['Cooling', 'Heating', 'Ventilation', 'Other'],
    datasets: [
      {
        data: [
          energyMetrics.totalConsumption * 0.4,
          energyMetrics.totalConsumption * 0.3,
          energyMetrics.totalConsumption * 0.2,
          energyMetrics.totalConsumption * 0.1
        ],
        backgroundColor: [
          'rgba(239, 68, 68, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(107, 114, 128, 0.8)'
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }
    ]
  };

  const benchmarkComparisonData = {
    labels: ['Your Building', 'Industry Average', 'Best Practice'],
    datasets: [
      {
        label: 'Energy Intensity (kWh/m²/year)',
        data: [
          energyMetrics.energyIntensity,
          benchmarkData.energyIntensity,
          benchmarkData.energyIntensity * 0.7
        ],
        backgroundColor: [
          energyReport.performance === 'Excellent' || energyReport.performance === 'Good' ? 
            'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(34, 197, 94, 0.8)'
        ]
      }
    ]
  };

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'Excellent': return 'text-green-600 bg-green-50';
      case 'Good': return 'text-blue-600 bg-blue-50';
      case 'Average': return 'text-yellow-600 bg-yellow-50';
      case 'Below Average': return 'text-orange-600 bg-orange-50';
      case 'Poor': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Energy Efficiency Analysis</h2>
          <p className="text-gray-600">Comprehensive energy performance assessment and optimization</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={getPerformanceColor(energyReport.performance)}>
            <Award className="w-3 h-3 mr-1" />
            {energyReport.performance}
          </Badge>
          <Badge variant="outline" className="bg-green-50">
            <Leaf className="w-3 h-3 mr-1" />
            {energyMetrics.carbonFootprint.toFixed(0)} kg CO2/year
          </Badge>
        </div>
      </div>

      {/* Performance Alert */}
      <Alert className={
        energyReport.performance === 'Poor' || energyReport.performance === 'Below Average' ? 
          'border-orange-200 bg-orange-50' : 'border-green-200 bg-green-50'
      }>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {energyReport.summary}
        </AlertDescription>
      </Alert>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">
            <Gauge className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="consumption">
            <BarChart3 className="w-4 h-4 mr-2" />
            Consumption
          </TabsTrigger>
          <TabsTrigger value="efficiency">
            <Activity className="w-4 h-4 mr-2" />
            Efficiency
          </TabsTrigger>
          <TabsTrigger value="carbon">
            <Leaf className="w-4 h-4 mr-2" />
            Carbon Impact
          </TabsTrigger>
          <TabsTrigger value="measures">
            <Lightbulb className="w-4 h-4 mr-2" />
            Improvements
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Calculator className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Annual Consumption</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {(energyMetrics.totalConsumption / 1000).toFixed(0)} MWh
                    </p>
                  </div>
                  <Zap className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {energyMetrics.energyIntensity.toFixed(1)} kWh/m²/year
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Annual Cost</p>
                    <p className="text-2xl font-bold text-green-600">
                      ${energyMetrics.energyCost.toLocaleString()}
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  ${(energyMetrics.energyCost / projectParams.area).toFixed(2)}/m²/year
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Peak Demand</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {energyMetrics.peakDemand.toFixed(0)} kW
                    </p>
                  </div>
                  <Activity className="h-8 w-8 text-purple-600" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Load Factor: {energyMetrics.loadFactor.toFixed(1)}%
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Carbon Footprint</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {(energyMetrics.carbonFootprint / 1000).toFixed(1)} tons
                    </p>
                  </div>
                  <Leaf className="h-8 w-8 text-orange-600" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  CO2 equivalent per year
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Performance Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Energy Performance Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <Bar 
                  data={benchmarkComparisonData} 
                  options={{
                    responsive: true,
                    plugins: {
                      legend: { display: false }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        title: {
                          display: true,
                          text: 'kWh/m²/year'
                        }
                      }
                    }
                  }} 
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Energy Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <Doughnut 
                  data={energyBreakdownData} 
                  options={{
                    responsive: true,
                    plugins: {
                      legend: {
                        position: 'bottom',
                      }
                    }
                  }} 
                />
              </CardContent>
            </Card>
          </div>

          {/* Quick Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                Top Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {energyReport.recommendations.slice(0, 3).map((rec, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                    <p className="text-sm">{rec}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Consumption Tab */}
        <TabsContent value="consumption" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Daily Energy Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <Line 
                data={dailyProfileData} 
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top',
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      title: {
                        display: true,
                        text: 'Energy Consumption (kWh)'
                      }
                    }
                  }
                }} 
              />
            </CardContent>
          </Card>

          {/* Load Profile Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <Sun className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">
                  {Math.max(...sampleEnergyData.map(d => d.total)).toFixed(1)}
                </div>
                <div className="text-sm text-gray-600">Peak Load (kWh)</div>
                <div className="text-xs text-gray-500 mt-1">
                  Typically 2-4 PM
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <Battery className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">
                  {Math.min(...sampleEnergyData.map(d => d.total)).toFixed(1)}
                </div>
                <div className="text-sm text-gray-600">Base Load (kWh)</div>
                <div className="text-xs text-gray-500 mt-1">
                  Overnight minimum
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">
                  {energyMetrics.loadFactor.toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600">Load Factor</div>
                <div className="text-xs text-gray-500 mt-1">
                  Average/Peak ratio
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Efficiency Tab */}
        <TabsContent value="efficiency" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm font-medium text-gray-600">COP (Cooling)</div>
                  <Thermometer className="h-5 w-5 text-blue-500" />
                </div>
                <div className="text-2xl font-bold mb-2">{energyMetrics.cop.toFixed(1)}</div>
                <Progress value={(energyMetrics.cop / 6) * 100} className="h-2" />
                <div className="text-xs text-gray-500 mt-2">
                  {energyMetrics.cop >= 4 ? 'Excellent' : energyMetrics.cop >= 3 ? 'Good' : 'Needs Improvement'}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm font-medium text-gray-600">EER Rating</div>
                  <Zap className="h-5 w-5 text-yellow-500" />
                </div>
                <div className="text-2xl font-bold mb-2">{energyMetrics.eer.toFixed(1)}</div>
                <Progress value={(energyMetrics.eer / 20) * 100} className="h-2" />
                <div className="text-xs text-gray-500 mt-2">
                  {energyMetrics.eer >= 13 ? 'Excellent' : energyMetrics.eer >= 11 ? 'Good' : 'Needs Improvement'}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm font-medium text-gray-600">SEER Rating</div>
                  <Award className="h-5 w-5 text-purple-500" />
                </div>
                <div className="text-2xl font-bold mb-2">{energyMetrics.seer.toFixed(1)}</div>
                <Progress value={(energyMetrics.seer / 25) * 100} className="h-2" />
                <div className="text-xs text-gray-500 mt-2">
                  {energyMetrics.seer >= 16 ? 'Excellent' : energyMetrics.seer >= 13 ? 'Good' : 'Needs Improvement'}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Climate Impact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wind className="w-5 h-5" />
                Climate Considerations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">
                    {currentClimate.coolingDegreeDays}
                  </div>
                  <div className="text-sm text-gray-600">Cooling Degree Days</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-lg font-bold text-orange-600">
                    {currentClimate.heatingDegreeDays}
                  </div>
                  <div className="text-sm text-gray-600">Heating Degree Days</div>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg">
                  <div className="text-lg font-bold text-yellow-600">
                    {currentClimate.solarRadiation}
                  </div>
                  <div className="text-sm text-gray-600">Solar Radiation (kWh/m²/day)</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {currentClimate.humidity}%
                  </div>
                  <div className="text-sm text-gray-600">Average Humidity</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Carbon Impact Tab */}
        <TabsContent value="carbon" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Carbon Footprint Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Direct Emissions (Scope 1)</span>
                    <span className="font-semibold">0 kg CO2</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Electricity (Scope 2)</span>
                    <span className="font-semibold">{energyMetrics.carbonFootprint.toFixed(0)} kg CO2</span>
                  </div>
                  <div className="flex justify-between items-center border-t pt-2">
                    <span className="font-medium">Total Annual Emissions</span>
                    <span className="text-lg font-bold text-orange-600">
                      {(energyMetrics.carbonFootprint / 1000).toFixed(1)} tons CO2
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Environmental Impact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Recycle className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="text-sm font-medium">Equivalent to</div>
                    <div className="text-lg font-bold">
                      {Math.round(energyMetrics.carbonFootprint / 404)} cars
                    </div>
                    <div className="text-xs text-gray-500">driven for one year</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Leaf className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="text-sm font-medium">Trees needed to offset</div>
                    <div className="text-lg font-bold">
                      {Math.round(energyMetrics.carbonFootprint / 21.8)}
                    </div>
                    <div className="text-xs text-gray-500">mature trees per year</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Potential Carbon Reduction */}
          <Card>
            <CardHeader>
              <CardTitle>Carbon Reduction Potential</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {efficiencyMeasures.slice(0, 5).map((measure) => (
                  <div key={measure.id} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <div>
                      <div className="font-medium">{measure.name}</div>
                      <div className="text-sm text-gray-600">{measure.description}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">
                        -{(measure.carbonReduction / 1000).toFixed(1)} tons CO2
                      </div>
                      <div className="text-xs text-gray-500">per year</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Efficiency Measures Tab */}
        <TabsContent value="measures" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-6 text-center">
                <DollarSign className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">
                  ${energyReport.potentialSavings.cost.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Potential Annual Savings</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <Zap className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">
                  {(energyReport.potentialSavings.energy / 1000).toFixed(0)} MWh
                </div>
                <div className="text-sm text-gray-600">Energy Savings Potential</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <Leaf className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">
                  {(energyReport.potentialSavings.carbon / 1000).toFixed(1)} tons
                </div>
                <div className="text-sm text-gray-600">CO2 Reduction Potential</div>
              </CardContent>
            </Card>
          </div>

          <ScrollArea className="h-[500px]">
            <div className="space-y-4">
              {efficiencyMeasures.map((measure) => (
                <EfficiencyMeasureCard key={measure.id} measure={measure} />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Building Parameters */}
            <Card>
              <CardHeader>
                <CardTitle>Building Parameters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="building-type">Building Type</Label>
                  <Select value={buildingType} onValueChange={setBuildingType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="office">Office</SelectItem>
                      <SelectItem value="retail">Retail</SelectItem>
                      <SelectItem value="warehouse">Warehouse</SelectItem>
                      <SelectItem value="hospital">Hospital</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="climate-zone">Climate Zone</Label>
                  <Select value={climateZone} onValueChange={setClimateZone}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hot-Humid">Hot-Humid</SelectItem>
                      <SelectItem value="Hot-Dry">Hot-Dry</SelectItem>
                      <SelectItem value="Mixed-Humid">Mixed-Humid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="location">Location</Label>
                  <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(climateData).map(([key, data]) => (
                        <SelectItem key={key} value={key}>{data.location}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="building-age">Building Age (years)</Label>
                  <Input
                    id="building-age"
                    type="number"
                    value={buildingAge}
                    onChange={(e) => setBuildingAge(parseInt(e.target.value) || 0)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Operating Parameters */}
            <Card>
              <CardHeader>
                <CardTitle>Operating Parameters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="operating-hours">Annual Operating Hours</Label>
                  <Input
                    id="operating-hours"
                    type="number"
                    value={operatingHours}
                    onChange={(e) => setOperatingHours(parseInt(e.target.value) || 2500)}
                  />
                </div>

                <div>
                  <Label htmlFor="energy-rate">Energy Rate ($/kWh)</Label>
                  <Input
                    id="energy-rate"
                    type="number"
                    step="0.01"
                    value={energyRate}
                    onChange={(e) => setEnergyRate(parseFloat(e.target.value) || 0.12)}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="has-controls"
                    checked={hasControls}
                    onChange={(e) => setHasControls(e.target.checked)}
                    className="rounded"
                  />
                  <Label htmlFor="has-controls">Building has advanced controls</Label>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface EfficiencyMeasureCardProps {
  measure: EfficiencyMeasure;
}

function EfficiencyMeasureCard({ measure }: EfficiencyMeasureCardProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-semibold text-lg">{measure.name}</h3>
            <p className="text-gray-600 text-sm">{measure.description}</p>
          </div>
          <div className="flex gap-2">
            <Badge className={getPriorityColor(measure.priority)}>
              {measure.priority} Priority
            </Badge>
            <Badge className={getComplexityColor(measure.complexity)}>
              {measure.complexity} Complexity
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-lg font-bold text-green-600">
              ${measure.costSavings.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Annual Savings</div>
          </div>

          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-lg font-bold text-blue-600">
              {(measure.energySavings / 1000).toFixed(0)} MWh
            </div>
            <div className="text-sm text-gray-600">Energy Savings</div>
          </div>

          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-lg font-bold text-purple-600">
              {measure.paybackPeriod.toFixed(1)} years
            </div>
            <div className="text-sm text-gray-600">Payback Period</div>
          </div>

          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="text-lg font-bold text-orange-600">
              {measure.roi.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600">ROI</div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Implementation Cost: <span className="font-medium">${measure.implementationCost.toLocaleString()}</span>
            </div>
            <div className="text-sm text-gray-600">
              Carbon Reduction: <span className="font-medium">{(measure.carbonReduction / 1000).toFixed(1)} tons CO2/year</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
