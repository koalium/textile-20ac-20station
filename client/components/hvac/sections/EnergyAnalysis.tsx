import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Zap,
  TrendingUp,
  TrendingDown,
  Target,
  Leaf,
  BarChart3,
  LineChart,
  PieChart,
  Award,
  AlertTriangle,
  Thermometer,
  Droplets,
  Wind,
  Sun,
  Calculator,
  Lightbulb,
  CheckCircle,
  Clock,
  DollarSign,
  Gauge,
  Activity,
  Battery,
  Recycle,
  Settings,
  Cpu,
  Brain,
  Sparkles,
  RefreshCw,
  Download,
  Play,
  Users,
  Building,
  Factory,
  TreePine,
} from "lucide-react";
import { useHVAC } from "@/context/HVACContext";
import {
  EnergyOptimizer,
  EnergyMetrics,
  OptimizationRecommendation,
  OptimizationScenario,
  analyzeEnergyPerformance,
  generateEnergyReport,
} from "@/lib/energyOptimizer";
import { Line, Bar, Doughnut, Radar } from "react-chartjs-2";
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
  RadialLinearScale,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
);

interface AnalysisState {
  isLoading: boolean;
  currentMetrics: EnergyMetrics | null;
  recommendations: OptimizationRecommendation[];
  scenarios: OptimizationScenario[];
  benchmarkComparison: any;
  carbonAnalysis: any;
  costAnalysis: any;
}

export function EnergyAnalysis() {
  const { state } = useHVAC();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedScenario, setSelectedScenario] =
    useState<string>("conservative");
  const [analysisConfig, setAnalysisConfig] = useState({
    electricityRate: 0.12,
    gasRate: 1.05,
    carbonIntensity: 0.5,
    analysisYears: 15,
    discountRate: 0.06,
  });

  const [analysisState, setAnalysisState] = useState<AnalysisState>({
    isLoading: false,
    currentMetrics: null,
    recommendations: [],
    scenarios: [],
    benchmarkComparison: null,
    carbonAnalysis: null,
    costAnalysis: null,
  });

  // Perform comprehensive energy analysis
  const performAnalysis = useCallback(async () => {
    setAnalysisState((prev) => ({ ...prev, isLoading: true }));

    try {
      const analysis = await analyzeEnergyPerformance(state);
      setAnalysisState({
        isLoading: false,
        currentMetrics: analysis.currentMetrics,
        recommendations: analysis.recommendations,
        scenarios: analysis.scenarios,
        benchmarkComparison: analysis.benchmarkComparison,
        carbonAnalysis: analysis.carbonAnalysis,
        costAnalysis: analysis.costAnalysis,
      });
    } catch (error) {
      console.error("Energy analysis failed:", error);
      setAnalysisState((prev) => ({ ...prev, isLoading: false }));
    }
  }, [state]);

  // Auto-run analysis when HVAC data changes
  useEffect(() => {
    if (state.projectData.name || state.selectedEquipment.length > 0) {
      performAnalysis();
    }
  }, [
    state.projectData,
    state.selectedEquipment,
    state.buildingDimensions,
    performAnalysis,
  ]);

  // Get performance rating color
  const getPerformanceColor = (value: number, max: number = 100) => {
    const percentage = (value / max) * 100;
    if (percentage >= 85) return "text-green-600";
    if (percentage >= 70) return "text-yellow-600";
    if (percentage >= 50) return "text-orange-600";
    return "text-red-600";
  };

  // Energy consumption breakdown chart
  const energyBreakdownChart = useMemo(() => {
    if (!analysisState.currentMetrics) return null;

    const data = {
      labels: [
        "Cooling",
        "Heating",
        "Ventilation",
        "Lighting",
        "Controls",
        "Auxiliary",
      ],
      datasets: [
        {
          data: [45, 20, 15, 10, 5, 5],
          backgroundColor: [
            "#3B82F6",
            "#EF4444",
            "#10B981",
            "#F59E0B",
            "#8B5CF6",
            "#6B7280",
          ],
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    };

    const options = {
      responsive: true,
      plugins: {
        legend: { position: "bottom" as const },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const percentage = context.parsed;
              const value = (
                (analysisState.currentMetrics!.totalEnergyConsumption *
                  percentage) /
                100
              ).toFixed(0);
              return `${context.label}: ${percentage}% (${value} kWh/year)`;
            },
          },
        },
      },
    };

    return { data, options };
  }, [analysisState.currentMetrics]);

  // Monthly energy consumption chart
  const monthlyConsumptionChart = useMemo(() => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    // Sample monthly data - in real implementation, this would come from analysis
    const baseConsumption =
      analysisState.currentMetrics?.totalEnergyConsumption || 0;
    const monthlyData = months.map((_, index) => {
      const seasonalFactor = 0.7 + 0.6 * Math.sin(((index - 3) * Math.PI) / 6);
      return (baseConsumption / 12) * seasonalFactor;
    });

    const data = {
      labels: months,
      datasets: [
        {
          label: "Current System",
          data: monthlyData,
          borderColor: "#3B82F6",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          tension: 0.4,
        },
        {
          label: "Optimized System",
          data: monthlyData.map((val) => val * 0.75),
          borderColor: "#10B981",
          backgroundColor: "rgba(16, 185, 129, 0.1)",
          tension: 0.4,
        },
      ],
    };

    const options = {
      responsive: true,
      plugins: {
        legend: { position: "top" as const },
        tooltip: {
          callbacks: {
            label: (context: any) =>
              `${context.dataset.label}: ${context.parsed.y.toLocaleString()} kWh`,
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: "Energy Consumption (kWh)" },
        },
      },
    };

    return { data, options };
  }, [analysisState.currentMetrics]);

  // Efficiency radar chart
  const efficiencyRadarChart = useMemo(() => {
    if (!analysisState.currentMetrics) return null;

    const data = {
      labels: [
        "Overall",
        "Cooling",
        "Heating",
        "Ventilation",
        "Lighting",
        "Controls",
      ],
      datasets: [
        {
          label: "Current Performance",
          data: [
            analysisState.currentMetrics.efficiency.overall,
            analysisState.currentMetrics.efficiency.cooling,
            analysisState.currentMetrics.efficiency.heating,
            analysisState.currentMetrics.efficiency.ventilation,
            analysisState.currentMetrics.efficiency.lighting,
            75, // Controls efficiency
          ],
          backgroundColor: "rgba(59, 130, 246, 0.2)",
          borderColor: "#3B82F6",
          pointBackgroundColor: "#3B82F6",
        },
        {
          label: "Industry Best",
          data: [95, 95, 95, 90, 95, 90],
          backgroundColor: "rgba(16, 185, 129, 0.2)",
          borderColor: "#10B981",
          pointBackgroundColor: "#10B981",
        },
      ],
    };

    const options = {
      responsive: true,
      plugins: {
        legend: { position: "top" as const },
      },
      scales: {
        r: {
          beginAtZero: true,
          max: 100,
          ticks: { stepSize: 20 },
        },
      },
    };

    return { data, options };
  }, [analysisState.currentMetrics]);

  const RecommendationCard = ({
    recommendation,
  }: {
    recommendation: OptimizationRecommendation;
  }) => {
    const priorityColors = {
      high: "bg-red-100 text-red-800 border-red-200",
      medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
      low: "bg-green-100 text-green-800 border-green-200",
    };

    const categoryIcons = {
      equipment: Settings,
      controls: Cpu,
      design: Building,
      operation: Users,
      renewable: Sun,
    };

    const IconComponent = categoryIcons[recommendation.category] || Settings;

    return (
      <Card className="transition-all duration-200 hover:shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <IconComponent className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg">
                  {recommendation.title}
                </CardTitle>
                <p className="text-sm text-gray-600">
                  {recommendation.category}
                </p>
              </div>
            </div>
            <Badge className={priorityColors[recommendation.priority]}>
              {recommendation.priority} priority
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-700">{recommendation.description}</p>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Energy Savings:</span>
                <span className="font-semibold">
                  {recommendation.impact.energySavings.toLocaleString()}{" "}
                  kWh/year
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Cost Savings:</span>
                <span className="font-semibold">
                  ${recommendation.impact.costSavings.toLocaleString()}/year
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Carbon Reduction:</span>
                <span className="font-semibold">
                  {recommendation.impact.carbonReduction.toLocaleString()} kg
                  CO₂/year
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Implementation Cost:</span>
                <span className="font-semibold">
                  ${recommendation.implementation.cost.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payback Period:</span>
                <span className="font-semibold">
                  {recommendation.impact.paybackPeriod.toFixed(1)} years
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">ROI:</span>
                <span className="font-semibold text-green-600">
                  {recommendation.impact.roi.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Difficulty:</span>
              <Badge variant="outline">
                {recommendation.implementation.difficulty}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm mt-1">
              <span className="text-gray-600">Timeframe:</span>
              <span className="font-medium">
                {recommendation.implementation.timeframe}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const ScenarioCard = ({ scenario }: { scenario: OptimizationScenario }) => {
    const riskColors = {
      low: "text-green-600 bg-green-100",
      medium: "text-yellow-600 bg-yellow-100",
      high: "text-red-600 bg-red-100",
    };

    const savingsPercent = analysisState.currentMetrics
      ? ((analysisState.currentMetrics.totalEnergyConsumption -
          scenario.metrics.totalEnergyConsumption) /
          analysisState.currentMetrics.totalEnergyConsumption) *
        100
      : 0;

    return (
      <Card
        className={`transition-all duration-200 hover:shadow-md cursor-pointer ${
          selectedScenario === scenario.id ? "ring-2 ring-blue-500" : ""
        }`}
        onClick={() => setSelectedScenario(scenario.id)}
      >
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{scenario.name}</CardTitle>
            <Badge className={riskColors[scenario.riskLevel]}>
              {scenario.riskLevel} risk
            </Badge>
          </div>
          <p className="text-sm text-gray-600">{scenario.description}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Energy Reduction:</span>
              <div className="text-xl font-bold text-green-600">
                {savingsPercent.toFixed(1)}%
              </div>
            </div>
            <div>
              <span className="text-gray-600">Implementation Cost:</span>
              <div className="text-xl font-bold">
                ${scenario.cost.toLocaleString()}
              </div>
            </div>
            <div>
              <span className="text-gray-600">Payback Period:</span>
              <div className="text-xl font-bold">
                {scenario.paybackPeriod.toFixed(1)} years
              </div>
            </div>
            <div>
              <span className="text-gray-600">Recommendations:</span>
              <div className="text-xl font-bold">
                {scenario.recommendations.length}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Annual Energy:</span>
              <span className="font-semibold">
                {scenario.metrics.totalEnergyConsumption.toLocaleString()} kWh
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Annual Cost:</span>
              <span className="font-semibold">
                ${scenario.metrics.operatingCost.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Carbon Footprint:</span>
              <span className="font-semibold">
                {scenario.metrics.carbonFootprint.toLocaleString()} kg CO₂
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 border-b-2 border-yellow-500 pb-2">
            Advanced Energy Analysis
          </h2>
          <p className="text-gray-600 mt-2">
            AI-powered energy optimization with comprehensive recommendations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={performAnalysis}
            disabled={analysisState.isLoading}
            className="flex items-center gap-2"
          >
            {analysisState.isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Brain className="w-4 h-4" />
            )}
            {analysisState.isLoading ? "Analyzing..." : "Run AI Analysis"}
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {analysisState.isLoading && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
              <div className="flex-1">
                <h3 className="font-semibold">
                  Running Advanced Energy Analysis...
                </h3>
                <p className="text-sm text-gray-600">
                  AI algorithms are analyzing your HVAC system for optimization
                  opportunities
                </p>
                <div className="mt-3 space-y-1 text-xs text-gray-500">
                  <p>• Calculating energy consumption patterns</p>
                  <p>• Analyzing equipment efficiency</p>
                  <p>• Generating optimization recommendations</p>
                  <p>• Performing cost-benefit analysis</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Analysis Results */}
      {!analysisState.isLoading && analysisState.currentMetrics && (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="recommendations">
              AI Recommendations
            </TabsTrigger>
            <TabsTrigger value="scenarios">Optimization Scenarios</TabsTrigger>
            <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger>
            <TabsTrigger value="carbon">Carbon Analysis</TabsTrigger>
            <TabsTrigger value="economics">Economics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Zap className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Annual Energy</div>
                      <div className="text-xl font-bold">
                        {analysisState.currentMetrics.totalEnergyConsumption.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">kWh/year</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <DollarSign className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">
                        Operating Cost
                      </div>
                      <div className="text-xl font-bold">
                        $
                        {analysisState.currentMetrics.operatingCost.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">per year</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <Leaf className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">
                        Carbon Footprint
                      </div>
                      <div className="text-xl font-bold">
                        {(
                          analysisState.currentMetrics.carbonFootprint / 1000
                        ).toFixed(1)}
                      </div>
                      <div className="text-xs text-gray-500">tons CO₂/year</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Gauge className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">
                        Efficiency Score
                      </div>
                      <div
                        className={`text-xl font-bold ${getPerformanceColor(analysisState.currentMetrics.efficiency.overall)}`}
                      >
                        {analysisState.currentMetrics.efficiency.overall.toFixed(
                          0,
                        )}
                        %
                      </div>
                      <div className="text-xs text-gray-500">overall</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Energy Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5" />
                    Energy Consumption Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {energyBreakdownChart && (
                    <Doughnut
                      data={energyBreakdownChart.data}
                      options={energyBreakdownChart.options}
                    />
                  )}
                </CardContent>
              </Card>

              {/* Efficiency Radar */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Performance Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {efficiencyRadarChart && (
                    <Radar
                      data={efficiencyRadarChart.data}
                      options={efficiencyRadarChart.options}
                    />
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Monthly Consumption Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LineChart className="w-5 h-5" />
                  Monthly Energy Consumption Profile
                </CardTitle>
              </CardHeader>
              <CardContent>
                {monthlyConsumptionChart && (
                  <Line
                    data={monthlyConsumptionChart.data}
                    options={monthlyConsumptionChart.options}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-yellow-500" />
                  AI-Powered Optimization Recommendations
                </h3>
                <p className="text-gray-600">
                  Machine learning algorithms have identified{" "}
                  {analysisState.recommendations.length} optimization
                  opportunities
                </p>
              </div>
              <Badge
                variant="outline"
                className="text-blue-600 border-blue-600"
              >
                {
                  analysisState.recommendations.filter(
                    (r) => r.priority === "high",
                  ).length
                }{" "}
                High Priority
              </Badge>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {analysisState.recommendations.map((recommendation) => (
                <RecommendationCard
                  key={recommendation.id}
                  recommendation={recommendation}
                />
              ))}
            </div>

            {analysisState.recommendations.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <Lightbulb className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No Recommendations Available
                  </h3>
                  <p className="text-gray-600">
                    Complete your HVAC system design to receive AI-powered
                    optimization recommendations.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Optimization Scenarios Tab */}
          <TabsContent value="scenarios" className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">
                Optimization Scenarios
              </h3>
              <p className="text-gray-600">
                Compare different optimization approaches and their impact
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {analysisState.scenarios.map((scenario) => (
                <ScenarioCard key={scenario.id} scenario={scenario} />
              ))}
            </div>

            {/* Selected Scenario Details */}
            {selectedScenario && analysisState.scenarios.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    Detailed Analysis:{" "}
                    {
                      analysisState.scenarios.find(
                        (s) => s.id === selectedScenario,
                      )?.name
                    }
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold">Implementation Plan</h4>
                      <div className="space-y-2">
                        {analysisState.scenarios
                          .find((s) => s.id === selectedScenario)
                          ?.recommendations.map((recId, index) => {
                            const rec = analysisState.recommendations.find(
                              (r) => r.id === recId,
                            );
                            return rec ? (
                              <div
                                key={recId}
                                className="flex items-center gap-2 text-sm"
                              >
                                <Badge variant="outline">{index + 1}</Badge>
                                <span>{rec.title}</span>
                              </div>
                            ) : null;
                          })}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h4 className="font-semibold">Financial Impact</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Total Investment:</span>
                          <span className="font-semibold">
                            $
                            {analysisState.scenarios
                              .find((s) => s.id === selectedScenario)
                              ?.cost.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Annual Savings:</span>
                          <span className="font-semibold text-green-600">
                            $
                            {(
                              (analysisState.currentMetrics?.operatingCost ||
                                0) -
                              (analysisState.scenarios.find(
                                (s) => s.id === selectedScenario,
                              )?.metrics.operatingCost || 0)
                            ).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Payback Period:</span>
                          <span className="font-semibold">
                            {analysisState.scenarios
                              .find((s) => s.id === selectedScenario)
                              ?.paybackPeriod.toFixed(1)}{" "}
                            years
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Benchmarks Tab */}
          <TabsContent value="benchmarks" className="space-y-6">
            {analysisState.benchmarkComparison && (
              <>
                <div>
                  <h3 className="text-xl font-semibold mb-2">
                    Industry Benchmarking
                  </h3>
                  <p className="text-gray-600">
                    Compare your energy performance against industry standards
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Award className="w-5 h-5" />
                        Performance Rating
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <div
                          className={`text-4xl font-bold ${
                            analysisState.benchmarkComparison.rating ===
                            "excellent"
                              ? "text-green-600"
                              : analysisState.benchmarkComparison.rating ===
                                  "good"
                                ? "text-blue-600"
                                : analysisState.benchmarkComparison.rating ===
                                    "fair"
                                  ? "text-yellow-600"
                                  : "text-red-600"
                          }`}
                        >
                          {analysisState.benchmarkComparison.rating.toUpperCase()}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {analysisState.benchmarkComparison.percentile}th
                          percentile
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Your EUI:</span>
                          <span className="font-semibold">
                            {analysisState.currentMetrics.energyIntensity.toFixed(
                              0,
                            )}{" "}
                            kWh/m²/year
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Industry Average:</span>
                          <span>
                            {analysisState.benchmarkComparison.industryAverage}{" "}
                            kWh/m²/year
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Best Practice:</span>
                          <span>
                            {
                              analysisState.benchmarkComparison.benchmarks
                                .excellent
                            }{" "}
                            kWh/m²/year
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5" />
                        Improvement Potential
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>To Good Performance</span>
                            <span>
                              {analysisState.benchmarkComparison.comparison.toGood.toFixed(
                                0,
                              )}{" "}
                              kWh/m²/year
                            </span>
                          </div>
                          <Progress
                            value={Math.max(
                              0,
                              100 -
                                (analysisState.benchmarkComparison.comparison
                                  .toGood /
                                  analysisState.currentMetrics
                                    .energyIntensity) *
                                  100,
                            )}
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>To Excellent Performance</span>
                            <span>
                              {analysisState.benchmarkComparison.comparison.toExcellent.toFixed(
                                0,
                              )}{" "}
                              kWh/m²/year
                            </span>
                          </div>
                          <Progress
                            value={Math.max(
                              0,
                              100 -
                                (analysisState.benchmarkComparison.comparison
                                  .toExcellent /
                                  analysisState.currentMetrics
                                    .energyIntensity) *
                                  100,
                            )}
                          />
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="text-sm text-gray-600">
                          Potential Annual Savings
                        </div>
                        <div className="text-xl font-bold text-green-600">
                          $
                          {analysisState.benchmarkComparison.potentialSavings.toLocaleString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          {/* Carbon Analysis Tab */}
          <TabsContent value="carbon" className="space-y-6">
            {analysisState.carbonAnalysis && (
              <>
                <div>
                  <h3 className="text-xl font-semibold mb-2">
                    Carbon Footprint Analysis
                  </h3>
                  <p className="text-gray-600">
                    Comprehensive analysis of your environmental impact and
                    reduction opportunities
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TreePine className="w-5 h-5 text-green-600" />
                        Current Footprint
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-gray-900">
                          {(analysisState.carbonAnalysis.total / 1000).toFixed(
                            1,
                          )}
                        </div>
                        <div className="text-sm text-gray-600">
                          tons CO₂ equivalent/year
                        </div>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Scope 2 (Electricity):</span>
                          <span className="font-semibold">
                            {(
                              analysisState.carbonAnalysis.breakdown.scope2 /
                              1000
                            ).toFixed(1)}{" "}
                            tons
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Scope 3 (Upstream):</span>
                          <span className="font-semibold">
                            {(
                              analysisState.carbonAnalysis.breakdown.scope3 /
                              1000
                            ).toFixed(1)}{" "}
                            tons
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-blue-600" />
                        Equivalents
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Cars off road:</span>
                        <span className="font-semibold">
                          {analysisState.carbonAnalysis.equivalents.cars}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Trees to plant:</span>
                        <span className="font-semibold">
                          {analysisState.carbonAnalysis.equivalents.trees}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Homes powered:</span>
                        <span className="font-semibold">
                          {analysisState.carbonAnalysis.equivalents.homes}
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-purple-600" />
                        Reduction Targets
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>2030 Target (50%):</span>
                          <span className="font-semibold">
                            {(
                              analysisState.carbonAnalysis.reductionTargets
                                .year2030 / 1000
                            ).toFixed(1)}{" "}
                            tons
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>2040 Target (80%):</span>
                          <span className="font-semibold">
                            {(
                              analysisState.carbonAnalysis.reductionTargets
                                .year2040 / 1000
                            ).toFixed(1)}{" "}
                            tons
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>2050 Net Zero:</span>
                          <span className="font-semibold">
                            {(
                              analysisState.carbonAnalysis.reductionTargets
                                .year2050 / 1000
                            ).toFixed(1)}{" "}
                            tons
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          {/* Economics Tab */}
          <TabsContent value="economics" className="space-y-6">
            {analysisState.costAnalysis && (
              <>
                <div>
                  <h3 className="text-xl font-semibold mb-2">
                    Economic Analysis
                  </h3>
                  <p className="text-gray-600">
                    Financial impact and investment analysis for optimization
                    measures
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-green-600" />
                        Investment Overview
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-gray-600">
                            Current Annual Cost
                          </div>
                          <div className="text-xl font-bold">
                            $
                            {analysisState.costAnalysis.currentAnnualCost.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600">
                            Optimized Annual Cost
                          </div>
                          <div className="text-xl font-bold text-green-600">
                            $
                            {analysisState.costAnalysis.optimizedAnnualCost.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600">
                            Implementation Cost
                          </div>
                          <div className="text-xl font-bold">
                            $
                            {analysisState.costAnalysis.implementationCost.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600">
                            Annual Savings
                          </div>
                          <div className="text-xl font-bold text-green-600">
                            $
                            {analysisState.costAnalysis.annualSavings.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <Separator />

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-gray-600">
                            Payback Period
                          </div>
                          <div className="text-xl font-bold">
                            {analysisState.costAnalysis.paybackPeriod.toFixed(
                              1,
                            )}{" "}
                            years
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600">ROI</div>
                          <div className="text-xl font-bold text-green-600">
                            {analysisState.costAnalysis.roi.toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calculator className="w-5 h-5 text-blue-600" />
                        Net Present Value
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <div
                          className={`text-3xl font-bold ${analysisState.costAnalysis.netPresentValue > 0 ? "text-green-600" : "text-red-600"}`}
                        >
                          $
                          {analysisState.costAnalysis.netPresentValue.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">
                          15-year NPV at 6% discount rate
                        </div>
                      </div>

                      {analysisState.costAnalysis.netPresentValue > 0 ? (
                        <Alert>
                          <CheckCircle className="w-4 h-4" />
                          <AlertDescription>
                            Positive NPV indicates this investment is
                            financially attractive and should be pursued.
                          </AlertDescription>
                        </Alert>
                      ) : (
                        <Alert>
                          <AlertTriangle className="w-4 h-4" />
                          <AlertDescription>
                            Negative NPV suggests this investment may not meet
                            your financial requirements at the current discount
                            rate.
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Financing Options */}
                <Card>
                  <CardHeader>
                    <CardTitle>Financing Options</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                      {analysisState.costAnalysis.financingOptions.map(
                        (option: any, index: number) => (
                          <Card key={index} className="border-2">
                            <CardHeader className="pb-2">
                              <CardTitle className="text-lg">
                                {option.name}
                              </CardTitle>
                              <p className="text-sm text-gray-600">
                                {option.description}
                              </p>
                            </CardHeader>
                            <CardContent className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Initial Cost:</span>
                                <span className="font-semibold">
                                  ${option.initialCost.toLocaleString()}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Monthly Payment:</span>
                                <span className="font-semibold">
                                  ${option.monthlyPayment.toLocaleString()}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Total Cost:</span>
                                <span className="font-semibold">
                                  ${option.totalCost.toLocaleString()}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Net Savings:</span>
                                <span
                                  className={`font-semibold ${option.netSavings > 0 ? "text-green-600" : "text-red-600"}`}
                                >
                                  ${option.netSavings.toLocaleString()}
                                </span>
                              </div>
                            </CardContent>
                          </Card>
                        ),
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* No Data State */}
      {!analysisState.isLoading && !analysisState.currentMetrics && (
        <Card>
          <CardContent className="p-8 text-center">
            <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Ready for AI Analysis
            </h3>
            <p className="text-gray-600 mb-4">
              Complete your HVAC system design to unlock advanced energy
              optimization insights powered by artificial intelligence.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 text-sm">
              <div className="p-3 bg-blue-50 rounded-lg">
                <Sparkles className="w-5 h-5 text-blue-600 mx-auto mb-2" />
                <div className="font-medium">AI Recommendations</div>
                <div className="text-gray-600">
                  Machine learning optimization
                </div>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <Target className="w-5 h-5 text-green-600 mx-auto mb-2" />
                <div className="font-medium">Benchmark Analysis</div>
                <div className="text-gray-600">
                  Industry performance comparison
                </div>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <Calculator className="w-5 h-5 text-purple-600 mx-auto mb-2" />
                <div className="font-medium">Financial Modeling</div>
                <div className="text-gray-600">
                  ROI and cost-benefit analysis
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
