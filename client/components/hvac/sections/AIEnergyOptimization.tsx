import React, { useState } from "react";
import { useEnergyOptimization } from "../../../hooks/useEnergyOptimization";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Progress } from "../../ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { Switch } from "../../ui/switch";
import { Label } from "../../ui/label";
import { Alert, AlertDescription } from "../../ui/alert";
import { Separator } from "../../ui/separator";
import {
  Zap,
  TrendingUp,
  TrendingDown,
  Clock,
  DollarSign,
  Leaf,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Download,
  BarChart3,
  Lightbulb,
  CheckCircle,
  AlertCircle,
  Info,
  Target,
  ThermometerSun,
  Wind,
  Gauge,
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
];

const MetricCard: React.FC<{
  title: string;
  value: string | number;
  unit?: string;
  trend?: number;
  icon: React.ElementType;
  color: string;
}> = ({ title, value, unit, trend, icon: Icon, color }) => (
  <Card>
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <div className="flex items-baseline space-x-1">
            <p className="text-2xl font-bold">{value}</p>
            {unit && <span className="text-sm text-gray-500">{unit}</span>}
          </div>
          {trend !== undefined && (
            <div
              className={`flex items-center space-x-1 text-sm ${trend >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              {trend >= 0 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>{Math.abs(trend).toFixed(1)}%</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </CardContent>
  </Card>
);

const RecommendationCard: React.FC<{
  recommendation: any;
  isApplied: boolean;
  onApply: (id: string) => void;
  onCalculateROI: (id: string) => {
    paybackPeriod: number;
    roi: number;
    npv: number;
  };
}> = ({ recommendation, isApplied, onApply, onCalculateROI }) => {
  const roi = onCalculateROI(recommendation.id);
  const priorityColors = {
    high: "bg-red-100 text-red-800",
    medium: "bg-yellow-100 text-yellow-800",
    low: "bg-green-100 text-green-800",
  };

  const complexityColors = {
    simple: "bg-green-100 text-green-800",
    moderate: "bg-yellow-100 text-yellow-800",
    complex: "bg-red-100 text-red-800",
  };

  return (
    <Card
      className={`transition-all duration-200 ${isApplied ? "bg-green-50 border-green-200" : "hover:shadow-md"}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold">{recommendation.name}</h3>
              {isApplied && <CheckCircle className="w-5 h-5 text-green-600" />}
            </div>
            <div className="flex space-x-2">
              <Badge className={priorityColors[recommendation.priority]}>
                {recommendation.priority}
              </Badge>
              <Badge variant="outline" className="capitalize">
                {recommendation.category}
              </Badge>
              <Badge
                className={
                  complexityColors[recommendation.implementation.complexity]
                }
              >
                {recommendation.implementation.complexity}
              </Badge>
            </div>
          </div>
          <div className="text-right space-y-1">
            <p className="text-lg font-bold text-green-600">
              ${recommendation.potentialSavings.cost.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500">annual savings</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">{recommendation.description}</p>

        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <p className="font-medium text-blue-600">
              {recommendation.potentialSavings.energy}%
            </p>
            <p className="text-gray-500">Energy Savings</p>
          </div>
          <div className="text-center">
            <p className="font-medium text-green-600">
              {roi.paybackPeriod.toFixed(1)} years
            </p>
            <p className="text-gray-500">Payback</p>
          </div>
          <div className="text-center">
            <p className="font-medium text-purple-600">{roi.roi.toFixed(0)}%</p>
            <p className="text-gray-500">10-year ROI</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Implementation Cost:</span>
            <span className="font-medium">
              ${recommendation.implementation.cost.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Timeframe:</span>
            <span className="font-medium">
              {recommendation.implementation.timeframe}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span>CO₂ Reduction:</span>
            <span className="font-medium">
              {recommendation.potentialSavings.co2.toLocaleString()} kg/year
            </span>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <p className="text-sm font-medium">Recommendation:</p>
          <p className="text-sm text-gray-600">
            {recommendation.recommendation}
          </p>
        </div>

        <Button
          onClick={() => onApply(recommendation.id)}
          disabled={isApplied}
          className="w-full"
          variant={isApplied ? "secondary" : "default"}
        >
          {isApplied ? (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              Applied
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-2" />
              Apply Optimization
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export const AIEnergyOptimization: React.FC = () => {
  const {
    isAnalyzing,
    analysis,
    realTimeMetrics,
    trends,
    selectedTimeframe,
    autoOptimizationEnabled,
    appliedOptimizations,
    lastUpdated,
    analyzeSystem,
    refreshMetrics,
    setTimeframe,
    applyOptimization,
    toggleAutoOptimization,
    resetOptimizations,
    exportOptimizationReport,
    getRecommendationsByCategory,
    calculateROI,
  } = useEnergyOptimization();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const handleExportReport = () => {
    const report = exportOptimizationReport();
    const blob = new Blob([report], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `energy-optimization-report-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredRecommendations =
    selectedCategory === "all"
      ? analysis?.recommendations || []
      : getRecommendationsByCategory(selectedCategory);

  const scoreData = analysis
    ? [
        {
          name: "Equipment",
          value: analysis.score.equipment,
          color: COLORS[0],
        },
        { name: "Controls", value: analysis.score.controls, color: COLORS[1] },
        { name: "Design", value: analysis.score.design, color: COLORS[2] },
        {
          name: "Operation",
          value: analysis.score.operation,
          color: COLORS[3],
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            AI Energy Optimization
          </h1>
          <p className="text-gray-600 mt-1">
            Real-time analysis and intelligent recommendations for optimal
            energy efficiency
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Label htmlFor="auto-optimization">Auto-Optimize</Label>
            <Switch
              id="auto-optimization"
              checked={autoOptimizationEnabled}
              onCheckedChange={toggleAutoOptimization}
            />
          </div>
          <Button onClick={refreshMetrics} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={analyzeSystem} disabled={isAnalyzing} size="sm">
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Target className="w-4 h-4 mr-2" />
                Analyze System
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Status Alert */}
      {autoOptimizationEnabled && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Auto-optimization is enabled. Simple, high-ROI improvements will be
            applied automatically.
          </AlertDescription>
        </Alert>
      )}

      {/* Real-time Metrics */}
      {realTimeMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Energy Efficiency"
            value={realTimeMetrics.efficiency.toFixed(1)}
            unit="%"
            trend={5.2}
            icon={Zap}
            color="bg-blue-500"
          />
          <MetricCard
            title="Energy Consumption"
            value={realTimeMetrics.energyConsumption.toFixed(0)}
            unit="kWh"
            trend={-3.1}
            icon={Gauge}
            color="bg-green-500"
          />
          <MetricCard
            title="Operating Cost"
            value={`$${realTimeMetrics.operatingCost.toFixed(2)}`}
            unit="/hour"
            trend={-2.8}
            icon={DollarSign}
            color="bg-yellow-500"
          />
          <MetricCard
            title="Carbon Footprint"
            value={realTimeMetrics.carbonFootprint.toFixed(0)}
            unit="kg CO₂"
            trend={-4.5}
            icon={Leaf}
            color="bg-emerald-500"
          />
        </div>
      )}

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* System Analysis Overview */}
          {analysis && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Efficiency Score */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="w-5 h-5" />
                    <span>System Efficiency Score</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-blue-600">
                      {analysis.score.overall.toFixed(0)}
                    </div>
                    <p className="text-gray-600">Overall Score</p>
                  </div>

                  <div className="space-y-3">
                    {scoreData.map((item, index) => (
                      <div key={item.name} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{item.name}</span>
                          <span className="font-medium">
                            {item.value.toFixed(0)}%
                          </span>
                        </div>
                        <Progress value={item.value} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Potential Savings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5" />
                    <span>Optimization Potential</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">
                        {analysis.currentEfficiency.toFixed(1)}%
                      </p>
                      <p className="text-sm text-gray-600">
                        Current Efficiency
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">
                        {analysis.potentialEfficiency.toFixed(1)}%
                      </p>
                      <p className="text-sm text-gray-600">
                        Potential Efficiency
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Annual Energy Savings:</span>
                      <span className="font-medium">
                        {analysis.totalSavings.energy.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Annual Cost Savings:</span>
                      <span className="font-medium text-green-600">
                        ${analysis.totalSavings.cost.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">CO₂ Reduction:</span>
                      <span className="font-medium text-emerald-600">
                        {analysis.totalSavings.co2.toLocaleString()} kg/year
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Payback Period:</span>
                      <span className="font-medium">
                        {analysis.totalSavings.paybackPeriod.toFixed(1)} years
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lightbulb className="w-5 h-5" />
                <span>Quick Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  onClick={analyzeSystem}
                  disabled={isAnalyzing}
                  className="w-full"
                >
                  <Target className="w-4 h-4 mr-2" />
                  {isAnalyzing ? "Analyzing..." : "Run Analysis"}
                </Button>
                <Button
                  onClick={resetOptimizations}
                  variant="outline"
                  className="w-full"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reset Optimizations
                </Button>
                <Button
                  onClick={handleExportReport}
                  variant="outline"
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          {/* Category Filter */}
          <Card>
            <CardHeader>
              <CardTitle>Filter Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-2">
                {["all", "equipment", "controls", "design", "operation"].map(
                  (category) => (
                    <Button
                      key={category}
                      variant={
                        selectedCategory === category ? "default" : "outline"
                      }
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                      className="capitalize"
                    >
                      {category}
                    </Button>
                  ),
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recommendations List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredRecommendations.map((recommendation) => (
              <RecommendationCard
                key={recommendation.id}
                recommendation={recommendation}
                isApplied={appliedOptimizations.includes(recommendation.id)}
                onApply={applyOptimization}
                onCalculateROI={calculateROI}
              />
            ))}
          </div>

          {filteredRecommendations.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  All Optimizations Applied!
                </h3>
                <p className="text-gray-600">
                  No additional recommendations in this category. Your system is
                  running optimally.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          {/* Timeframe Selector */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-2 mb-6">
                {["hour", "day", "week", "month"].map((timeframe) => (
                  <Button
                    key={timeframe}
                    variant={
                      selectedTimeframe === timeframe ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => setTimeframe(timeframe as any)}
                    className="capitalize"
                  >
                    {timeframe}
                  </Button>
                ))}
              </div>

              {/* Efficiency Trend Chart */}
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={(value) =>
                        new Date(value).toLocaleTimeString()
                      }
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(value) =>
                        new Date(value).toLocaleString()
                      }
                      formatter={(value: any, name: string) => [
                        name === "efficiency"
                          ? `${value.toFixed(1)}%`
                          : name === "energyConsumption"
                            ? `${value.toFixed(0)} kWh`
                            : `$${value.toFixed(2)}`,
                        name === "efficiency"
                          ? "Efficiency"
                          : name === "energyConsumption"
                            ? "Energy"
                            : "Cost",
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="efficiency"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="efficiency"
                    />
                    <Line
                      type="monotone"
                      dataKey="energyConsumption"
                      stroke="#ef4444"
                      strokeWidth={2}
                      name="energyConsumption"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Cost Trend Chart */}
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={(value) =>
                        new Date(value).toLocaleTimeString()
                      }
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(value) =>
                        new Date(value).toLocaleString()
                      }
                      formatter={(value: any) => [
                        `$${value.toFixed(2)}`,
                        "Operating Cost",
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="cost"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5" />
                <span>System Reports</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Generate Reports</h3>
                  <div className="space-y-2">
                    <Button
                      onClick={handleExportReport}
                      className="w-full justify-start"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Optimization Report (JSON)
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Download className="w-4 h-4 mr-2" />
                      Executive Summary (PDF)
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Download className="w-4 h-4 mr-2" />
                      Technical Analysis (Excel)
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Report Status</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Last Analysis:</span>
                      <span className="font-medium">
                        {lastUpdated ? lastUpdated.toLocaleString() : "Never"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Applied Optimizations:</span>
                      <span className="font-medium">
                        {appliedOptimizations.length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Auto-Optimization:</span>
                      <span className="font-medium">
                        {autoOptimizationEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
