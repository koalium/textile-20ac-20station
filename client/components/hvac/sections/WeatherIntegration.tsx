import React, { useState, useEffect } from "react";
import { useWeatherIntegration } from "../../../hooks/useWeatherIntegration";
import { useHVAC } from "../../../context/HVACContext";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Badge } from "../../ui/badge";
import { Progress } from "../../ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { Separator } from "../../ui/separator";
import { Alert, AlertDescription } from "../../ui/alert";
import { Switch } from "../../ui/switch";
import { Slider } from "../../ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import {
  CloudIcon,
  ThermometerSunIcon,
  WindIcon,
  EyeIcon,
  MapPinIcon,
  ClockIcon,
  RefreshCwIcon,
  DownloadIcon,
  AlertTriangleIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  SunIcon,
  CloudRainIcon,
  SnowflakeIcon,
  ZapIcon,
  GaugeIcon,
  BarChart3Icon,
  CalendarIcon,
  SettingsIcon,
  InfoIcon,
  ExternalLinkIcon,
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
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const WEATHER_COLORS = {
  temperature: "#ef4444",
  humidity: "#3b82f6",
  pressure: "#8b5cf6",
  wind: "#10b981",
  load: "#f59e0b",
};

const WeatherIcon: React.FC<{ code: number; size?: number }> = ({
  code,
  size = 24,
}) => {
  if (code >= 200 && code < 300)
    return <CloudRainIcon size={size} className="text-gray-600" />;
  if (code >= 300 && code < 400)
    return <CloudRainIcon size={size} className="text-blue-500" />;
  if (code >= 500 && code < 600)
    return <CloudRainIcon size={size} className="text-blue-600" />;
  if (code >= 600 && code < 700)
    return <SnowflakeIcon size={size} className="text-blue-200" />;
  if (code >= 700 && code < 800)
    return <CloudIcon size={size} className="text-gray-500" />;
  if (code === 800) return <SunIcon size={size} className="text-yellow-500" />;
  return <CloudIcon size={size} className="text-gray-400" />;
};

const MetricCard: React.FC<{
  title: string;
  value: string | number;
  unit?: string;
  trend?: "up" | "down" | "stable";
  icon: React.ElementType;
  color: string;
  subtitle?: string;
}> = ({ title, value, unit, trend, icon: Icon, color, subtitle }) => (
  <Card>
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <div className="flex items-baseline space-x-1">
            <p className="text-2xl font-bold">{value}</p>
            {unit && <span className="text-sm text-gray-500">{unit}</span>}
          </div>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
          {trend && (
            <div
              className={`flex items-center space-x-1 text-sm ${
                trend === "up"
                  ? "text-red-600"
                  : trend === "down"
                    ? "text-blue-600"
                    : "text-gray-600"
              }`}
            >
              {trend === "up" ? (
                <TrendingUpIcon className="w-4 h-4" />
              ) : trend === "down" ? (
                <TrendingDownIcon className="w-4 h-4" />
              ) : null}
              <span>
                {trend === "up"
                  ? "Rising"
                  : trend === "down"
                    ? "Falling"
                    : "Stable"}
              </span>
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

export const WeatherIntegration: React.FC = () => {
  const { state: hvacState } = useHVAC();
  const weather = useWeatherIntegration();
  const [selectedLocation, setSelectedLocation] = useState("");
  const [customLat, setCustomLat] = useState("");
  const [customLon, setCustomLon] = useState("");
  const [loadFactorsVisible, setLoadFactorsVisible] = useState(false);

  // Auto-fetch weather on component mount
  useEffect(() => {
    if (!weather.location) {
      weather.getCurrentLocationWeather();
    } else if (!weather.weatherData) {
      weather.refreshWeatherData();
    }
  }, []);

  // Auto-calculate load when weather data changes
  useEffect(() => {
    if (weather.weatherData && hvacState.loadEstimation) {
      const baseLoad = hvacState.loadEstimation.coolingLoad || 50000; // BTU/hr
      weather.calculateDynamicLoad(baseLoad, hvacState.buildingDimensions);
    }
  }, [
    weather.weatherData,
    hvacState.loadEstimation,
    hvacState.buildingDimensions,
  ]);

  const handleLocationSearch = () => {
    if (customLat && customLon) {
      const lat = parseFloat(customLat);
      const lon = parseFloat(customLon);
      if (!isNaN(lat) && !isNaN(lon)) {
        weather.setLocation(lat, lon, "Custom Location", "Manual Entry");
      }
    }
  };

  const handlePredefinedLocation = (location: string) => {
    const locations: Record<string, [number, number, string, string]> = {
      "new-york": [40.7128, -74.006, "New York", "USA"],
      london: [51.5074, -0.1278, "London", "UK"],
      tokyo: [35.6762, 139.6503, "Tokyo", "Japan"],
      sydney: [-33.8688, 151.2093, "Sydney", "Australia"],
      dubai: [25.2048, 55.2708, "Dubai", "UAE"],
      singapore: [1.3521, 103.8198, "Singapore", "Singapore"],
    };

    const [lat, lon, city, country] = locations[location] || [0, 0, "", ""];
    if (lat && lon) {
      weather.setLocation(lat, lon, city, country);
    }
  };

  const handleExportWeatherReport = () => {
    const report = weather.exportWeatherReport();
    const blob = new Blob([report], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `weather-report-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const climateZoneInfo = weather.getClimateZoneInfo();
  const seasonalRecs = weather.getSeasonalRecommendations();

  // Prepare chart data
  const hourlyChartData =
    weather.weatherData?.forecast.hourly.slice(0, 24).map((hour) => ({
      time: new Date(hour.time).getHours(),
      temperature: hour.temperature,
      humidity: hour.humidity,
      pressure: hour.pressure,
      windSpeed: hour.windSpeed,
    })) || [];

  const dailyChartData =
    weather.weatherData?.forecast.daily.map((day) => ({
      date: new Date(day.date).toLocaleDateString("en-US", {
        weekday: "short",
      }),
      high: day.tempMax,
      low: day.tempMin,
      humidity: day.humidity,
      precipitation: day.precipitation,
    })) || [];

  const loadImpactData = weather.dynamicLoad
    ? [
        {
          name: "Temperature",
          impact: weather.dynamicLoad.weatherImpact.temperature,
          color: WEATHER_COLORS.temperature,
        },
        {
          name: "Humidity",
          impact: weather.dynamicLoad.weatherImpact.humidity,
          color: WEATHER_COLORS.humidity,
        },
        {
          name: "Wind",
          impact: weather.dynamicLoad.weatherImpact.wind,
          color: WEATHER_COLORS.wind,
        },
        {
          name: "Solar",
          impact: weather.dynamicLoad.weatherImpact.solar,
          color: WEATHER_COLORS.load,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full"></div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
            <CloudIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Weather Integration Dashboard
            </h1>
            <p className="text-xl text-cyan-100 font-medium">
              Real-time weather data integration for dynamic HVAC load
              calculations
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-cyan-100">
              <div className="flex items-center gap-1">
                <MapPinIcon className="w-4 h-4" />
                <span>{weather.location?.city || "No location set"}</span>
              </div>
              {weather.location?.climateZone && (
                <>
                  <div className="w-px h-4 bg-white/30"></div>
                  <span>Zone {weather.location.climateZone}</span>
                </>
              )}
              {weather.lastUpdated && (
                <>
                  <div className="w-px h-4 bg-white/30"></div>
                  <span>
                    Updated {weather.lastUpdated.toLocaleTimeString()}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status and Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="w-5 h-5" />
              Location & Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Quick Locations</Label>
              <Select
                value={selectedLocation}
                onValueChange={(value) => {
                  setSelectedLocation(value);
                  handlePredefinedLocation(value);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a city" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new-york">New York, USA</SelectItem>
                  <SelectItem value="london">London, UK</SelectItem>
                  <SelectItem value="tokyo">Tokyo, Japan</SelectItem>
                  <SelectItem value="sydney">Sydney, Australia</SelectItem>
                  <SelectItem value="dubai">Dubai, UAE</SelectItem>
                  <SelectItem value="singapore">Singapore</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Custom Coordinates</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Latitude"
                  value={customLat}
                  onChange={(e) => setCustomLat(e.target.value)}
                />
                <Input
                  placeholder="Longitude"
                  value={customLon}
                  onChange={(e) => setCustomLon(e.target.value)}
                />
              </div>
              <Button
                onClick={handleLocationSearch}
                className="w-full"
                size="sm"
              >
                Set Location
              </Button>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="auto-refresh">Auto Refresh</Label>
              <Switch
                id="auto-refresh"
                checked={weather.autoRefresh}
                onCheckedChange={weather.toggleAutoRefresh}
              />
            </div>

            <div>
              <Label>Refresh Interval: {weather.refreshInterval} min</Label>
              <Slider
                value={[weather.refreshInterval]}
                onValueChange={(value) => weather.setRefreshInterval(value[0])}
                min={5}
                max={60}
                step={5}
                className="mt-2"
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={weather.refreshWeatherData}
                disabled={weather.isLoading}
                size="sm"
                className="flex-1"
              >
                <RefreshCwIcon
                  className={`w-4 h-4 mr-2 ${weather.isLoading ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
              <Button
                onClick={weather.getCurrentLocationWeather}
                disabled={weather.isLoading}
                size="sm"
                className="flex-1"
              >
                <MapPinIcon className="w-4 h-4 mr-2" />
                Auto-Locate
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <InfoIcon className="w-5 h-5" />
              Climate Zone Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            {climateZoneInfo ? (
              <div className="space-y-3">
                <div>
                  <Badge variant="outline" className="text-lg px-3 py-1">
                    Zone {weather.location?.climateZone}
                  </Badge>
                  <p className="text-sm text-gray-600 mt-1">
                    {climateZoneInfo.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Heating Degree Days:</span>
                    <div className="font-semibold">
                      {climateZoneInfo.heatingDegreeDays}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Cooling Degree Days:</span>
                    <div className="font-semibold">
                      {climateZoneInfo.coolingDegreeDays}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Winter Design:</span>
                    <div className="font-semibold">
                      {climateZoneInfo.designTemperatures.winter}°C
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Summer Design:</span>
                    <div className="font-semibold">
                      {climateZoneInfo.designTemperatures.summer}°C
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-gray-600 text-sm">
                    Characteristics:
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {climateZoneInfo.characteristics.map((char) => (
                      <Badge key={char} variant="secondary" className="text-xs">
                        {char.replace("_", " ")}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">
                Set a location to view climate zone information
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ZapIcon className="w-5 h-5" />
              Load Impact Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            {weather.dynamicLoad ? (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {weather.dynamicLoad.currentLoad.toLocaleString()} BTU/hr
                  </div>
                  <p className="text-sm text-gray-600">Current Load</p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Peak Load:</span>
                    <div className="font-semibold">
                      {weather.dynamicLoad.peakLoad.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Efficiency:</span>
                    <div className="font-semibold">
                      {(weather.dynamicLoad.efficiency * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Daily Energy:</span>
                    <div className="font-semibold">
                      {weather.dynamicLoad.energyConsumption.daily.toFixed(0)}{" "}
                      kWh
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Monthly Cost:</span>
                    <div className="font-semibold">
                      $
                      {(
                        weather.dynamicLoad.energyConsumption.monthly * 0.12
                      ).toFixed(0)}
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleExportWeatherReport}
                  className="w-full"
                  size="sm"
                >
                  <DownloadIcon className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
              </div>
            ) : (
              <p className="text-gray-500">
                Weather data needed for load calculations
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {weather.error && (
        <Alert variant="destructive">
          <AlertTriangleIcon className="h-4 w-4" />
          <AlertDescription>{weather.error}</AlertDescription>
        </Alert>
      )}

      {/* Current Weather */}
      {weather.weatherData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Temperature"
            value={weather.weatherData.current.temperature.toFixed(1)}
            unit="°C"
            trend={weather.weatherTrend?.temperature.direction as any}
            icon={ThermometerSunIcon}
            color="bg-red-500"
            subtitle={`Feels like ${weather.weatherData.current.heatIndex.toFixed(1)}°C`}
          />
          <MetricCard
            title="Humidity"
            value={weather.weatherData.current.humidity.toFixed(0)}
            unit="%"
            trend={weather.weatherTrend?.humidity.direction as any}
            icon={CloudIcon}
            color="bg-blue-500"
            subtitle={`Dew point ${weather.weatherData.current.dewPoint.toFixed(1)}°C`}
          />
          <MetricCard
            title="Wind Speed"
            value={weather.weatherData.current.windSpeed.toFixed(1)}
            unit="m/s"
            icon={WindIcon}
            color="bg-green-500"
            subtitle={`${weather.weatherData.current.windDirection}° direction`}
          />
          <MetricCard
            title="Pressure"
            value={weather.weatherData.current.pressure.toFixed(0)}
            unit="hPa"
            icon={GaugeIcon}
            color="bg-purple-500"
            subtitle={`${weather.weatherData.current.visibility.toFixed(0)}km visibility`}
          />
        </div>
      )}

      {/* Main Tabs */}
      <Tabs defaultValue="forecast" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="forecast">Forecast</TabsTrigger>
          <TabsTrigger value="load-analysis">Load Analysis</TabsTrigger>
          <TabsTrigger value="historical">Historical</TabsTrigger>
          <TabsTrigger value="settings">Load Factors</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        {/* Forecast Tab */}
        <TabsContent value="forecast" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>24-Hour Temperature & Humidity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={hourlyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="temperature"
                        stroke={WEATHER_COLORS.temperature}
                        strokeWidth={2}
                        name="Temperature (°C)"
                      />
                      <Line
                        type="monotone"
                        dataKey="humidity"
                        stroke={WEATHER_COLORS.humidity}
                        strokeWidth={2}
                        name="Humidity (%)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>7-Day Outlook</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="high"
                        stackId="1"
                        stroke={WEATHER_COLORS.temperature}
                        fill={WEATHER_COLORS.temperature}
                        fillOpacity={0.6}
                        name="High (°C)"
                      />
                      <Area
                        type="monotone"
                        dataKey="low"
                        stackId="1"
                        stroke={WEATHER_COLORS.temperature}
                        fill={WEATHER_COLORS.temperature}
                        fillOpacity={0.3}
                        name="Low (°C)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Daily Forecast Cards */}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {weather.weatherData?.forecast.daily.map((day, index) => (
              <Card key={index}>
                <CardContent className="p-4 text-center">
                  <div className="text-sm font-medium mb-2">
                    {new Date(day.date).toLocaleDateString("en-US", {
                      weekday: "short",
                    })}
                  </div>
                  <WeatherIcon code={800} size={32} />
                  <div className="mt-2 space-y-1">
                    <div className="text-lg font-bold">
                      {day.tempMax.toFixed(0)}°
                    </div>
                    <div className="text-sm text-gray-500">
                      {day.tempMin.toFixed(0)}°
                    </div>
                    <div className="text-xs text-gray-400">
                      {day.humidity.toFixed(0)}%
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Load Analysis Tab */}
        <TabsContent value="load-analysis" className="space-y-6">
          {weather.dynamicLoad ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Weather Impact on Load</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={loadImpactData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="impact" fill="#3b82f6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Load Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">
                            {weather.dynamicLoad.currentLoad.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600">
                            Current Load (BTU/hr)
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-red-600">
                            {weather.dynamicLoad.peakLoad.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600">
                            Peak Load (BTU/hr)
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>System Efficiency:</span>
                          <span className="font-semibold">
                            {(weather.dynamicLoad.efficiency * 100).toFixed(1)}%
                          </span>
                        </div>
                        <Progress
                          value={weather.dynamicLoad.efficiency * 100}
                        />
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-medium">Energy Consumption</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="flex justify-between">
                            <span>Daily:</span>
                            <span>
                              {weather.dynamicLoad.energyConsumption.daily.toFixed(
                                0,
                              )}{" "}
                              kWh
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Weekly:</span>
                            <span>
                              {weather.dynamicLoad.energyConsumption.weekly.toFixed(
                                0,
                              )}{" "}
                              kWh
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Monthly:</span>
                            <span>
                              {weather.dynamicLoad.energyConsumption.monthly.toFixed(
                                0,
                              )}{" "}
                              kWh
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Seasonal:</span>
                            <span>
                              {weather.dynamicLoad.energyConsumption.seasonal.toFixed(
                                0,
                              )}{" "}
                              kWh
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Current Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>Current Weather Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {weather.dynamicLoad.recommendations.map((rec, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge
                            variant={
                              rec.type === "equipment"
                                ? "default"
                                : rec.type === "operation"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {rec.type}
                          </Badge>
                          <Badge variant="outline">{rec.impact}% impact</Badge>
                        </div>
                        <p className="text-sm">{rec.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <ZapIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No Load Analysis Available
                </h3>
                <p className="text-gray-600 mb-4">
                  Weather data and HVAC system data are needed for load
                  analysis.
                </p>
                <Button onClick={weather.refreshWeatherData}>
                  <RefreshCwIcon className="w-4 h-4 mr-2" />
                  Refresh Weather Data
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Historical Tab */}
        <TabsContent value="historical" className="space-y-6">
          {weather.weatherData?.historical && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Annual Temperature Averages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={Object.entries(
                          weather.weatherData.historical.averages.temperature,
                        ).map(([month, temp]) => ({
                          month: month.charAt(0).toUpperCase() + month.slice(1),
                          temperature: temp,
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="temperature"
                          stroke={WEATHER_COLORS.temperature}
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Climate Characteristics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold text-red-500">
                        {weather.weatherData.historical.extremes.maxTemp.value}
                        °C
                      </div>
                      <div className="text-sm text-gray-600">Record High</div>
                      <div className="text-xs text-gray-500">
                        {new Date(
                          weather.weatherData.historical.extremes.maxTemp.date,
                        ).toLocaleDateString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-500">
                        {weather.weatherData.historical.extremes.minTemp.value}
                        °C
                      </div>
                      <div className="text-sm text-gray-600">Record Low</div>
                      <div className="text-xs text-gray-500">
                        {new Date(
                          weather.weatherData.historical.extremes.minTemp.date,
                        ).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Heating Degree Days:</span>
                      <span className="font-semibold">
                        {
                          weather.weatherData.historical.averages
                            .heating_degree_days
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Cooling Degree Days:</span>
                      <span className="font-semibold">
                        {
                          weather.weatherData.historical.averages
                            .cooling_degree_days
                        }
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Load Calculation Factors</CardTitle>
              <p className="text-sm text-gray-600">
                Adjust these factors to customize how weather conditions affect
                HVAC load calculations.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label>
                    Temperature Coefficient:{" "}
                    {weather.loadFactors.temperatureCoefficient}
                  </Label>
                  <Slider
                    value={[weather.loadFactors.temperatureCoefficient]}
                    onValueChange={(value) =>
                      weather.updateLoadFactors({
                        temperatureCoefficient: value[0],
                      })
                    }
                    min={0.5}
                    max={5.0}
                    step={0.1}
                    className="mt-2"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Impact of temperature deviation on load
                  </p>
                </div>

                <div>
                  <Label>
                    Humidity Coefficient:{" "}
                    {weather.loadFactors.humidityCoefficient}
                  </Label>
                  <Slider
                    value={[weather.loadFactors.humidityCoefficient]}
                    onValueChange={(value) =>
                      weather.updateLoadFactors({
                        humidityCoefficient: value[0],
                      })
                    }
                    min={0.2}
                    max={3.0}
                    step={0.1}
                    className="mt-2"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Impact of humidity deviation on load
                  </p>
                </div>

                <div>
                  <Label>
                    Wind Coefficient: {weather.loadFactors.windCoefficient}
                  </Label>
                  <Slider
                    value={[weather.loadFactors.windCoefficient]}
                    onValueChange={(value) =>
                      weather.updateLoadFactors({ windCoefficient: value[0] })
                    }
                    min={0.1}
                    max={2.0}
                    step={0.1}
                    className="mt-2"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Impact of wind speed on infiltration
                  </p>
                </div>

                <div>
                  <Label>
                    Solar Gain Factor: {weather.loadFactors.solarGainFactor}
                  </Label>
                  <Slider
                    value={[weather.loadFactors.solarGainFactor]}
                    onValueChange={(value) =>
                      weather.updateLoadFactors({ solarGainFactor: value[0] })
                    }
                    min={0.5}
                    max={3.0}
                    step={0.1}
                    className="mt-2"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Impact of solar radiation on cooling load
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium mb-4">Seasonal Adjustments</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(weather.loadFactors.seasonalAdjustments).map(
                    ([season, value]) => (
                      <div key={season}>
                        <Label className="capitalize">
                          {season}: {(value * 100).toFixed(0)}%
                        </Label>
                        <Slider
                          value={[value]}
                          onValueChange={(newValue) =>
                            weather.updateLoadFactors({
                              seasonalAdjustments: {
                                ...weather.loadFactors.seasonalAdjustments,
                                [season]: newValue[0],
                              },
                            })
                          }
                          min={-0.3}
                          max={0.5}
                          step={0.05}
                          className="mt-2"
                        />
                      </div>
                    ),
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {seasonalRecs.map((season, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5" />
                    {season.season} Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-sm mb-2">
                      General Recommendations
                    </h4>
                    <ul className="space-y-1">
                      {season.recommendations.map((rec, idx) => (
                        <li
                          key={idx}
                          className="text-sm flex items-start gap-2"
                        >
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium text-sm mb-2">
                      System Adjustments
                    </h4>
                    <ul className="space-y-1">
                      {season.adjustments.map((adj, idx) => (
                        <li
                          key={idx}
                          className="text-sm flex items-start gap-2"
                        >
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></span>
                          {adj}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
