import { useState, useEffect, useCallback, useMemo } from "react";
import {
  weatherService,
  type WeatherData,
  type DynamicLoadResult,
  type LoadCalculationFactors,
  defaultLoadFactors,
  climateZones,
} from "../lib/weatherService";

export interface WeatherIntegrationState {
  isLoading: boolean;
  error: string | null;
  location: {
    lat: number;
    lon: number;
    city: string;
    country: string;
    climateZone: string;
  } | null;
  weatherData: WeatherData | null;
  dynamicLoad: DynamicLoadResult | null;
  loadFactors: LoadCalculationFactors;
  lastUpdated: Date | null;
  autoRefresh: boolean;
  refreshInterval: number; // minutes
}

export interface WeatherIntegrationActions {
  setLocation: (
    lat: number,
    lon: number,
    city?: string,
    country?: string,
  ) => void;
  refreshWeatherData: () => Promise<void>;
  updateLoadFactors: (factors: Partial<LoadCalculationFactors>) => void;
  calculateDynamicLoad: (baseLoad: number, buildingData?: any) => void;
  toggleAutoRefresh: () => void;
  setRefreshInterval: (minutes: number) => void;
  getCurrentLocationWeather: () => Promise<void>;
  getClimateZoneInfo: () => (typeof climateZones)[string] | null;
  exportWeatherReport: () => string;
  getSeasonalRecommendations: () => Array<{
    season: string;
    recommendations: string[];
    adjustments: string[];
  }>;
}

const STORAGE_KEYS = {
  LOCATION: "hvac_weather_location",
  LOAD_FACTORS: "hvac_load_factors",
  AUTO_REFRESH: "hvac_auto_refresh",
  REFRESH_INTERVAL: "hvac_refresh_interval",
};

export function useWeatherIntegration(): WeatherIntegrationState &
  WeatherIntegrationActions {
  const [state, setState] = useState<WeatherIntegrationState>({
    isLoading: false,
    error: null,
    location: null,
    weatherData: null,
    dynamicLoad: null,
    loadFactors: defaultLoadFactors,
    lastUpdated: null,
    autoRefresh: false,
    refreshInterval: 15,
  });

  // Load saved settings on mount
  useEffect(() => {
    const savedLocation = localStorage.getItem(STORAGE_KEYS.LOCATION);
    const savedLoadFactors = localStorage.getItem(STORAGE_KEYS.LOAD_FACTORS);
    const savedAutoRefresh = localStorage.getItem(STORAGE_KEYS.AUTO_REFRESH);
    const savedRefreshInterval = localStorage.getItem(
      STORAGE_KEYS.REFRESH_INTERVAL,
    );

    setState((prev) => ({
      ...prev,
      location: savedLocation ? JSON.parse(savedLocation) : null,
      loadFactors: savedLoadFactors
        ? JSON.parse(savedLoadFactors)
        : defaultLoadFactors,
      autoRefresh: savedAutoRefresh === "true",
      refreshInterval: savedRefreshInterval
        ? parseInt(savedRefreshInterval)
        : 15,
    }));
  }, []);

  // Auto-refresh weather data
  useEffect(() => {
    if (state.autoRefresh && state.location) {
      const interval = setInterval(
        () => {
          refreshWeatherData();
        },
        state.refreshInterval * 60 * 1000,
      );

      return () => clearInterval(interval);
    }
  }, [state.autoRefresh, state.refreshInterval, state.location]);

  // Get user's current location
  const getCurrentLocationWeather = useCallback(async (): Promise<void> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      if (!navigator.geolocation) {
        throw new Error("Geolocation is not supported by this browser");
      }

      const position = await new Promise<GeolocationPosition>(
        (resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000, // 5 minutes
          });
        },
      );

      const { latitude, longitude } = position.coords;

      // Reverse geocoding for city name (simplified)
      const location = {
        lat: latitude,
        lon: longitude,
        city: "Current Location",
        country: "Auto-detected",
        climateZone: weatherService.determineClimateZone(latitude, longitude),
      };

      setState((prev) => ({ ...prev, location }));
      localStorage.setItem(STORAGE_KEYS.LOCATION, JSON.stringify(location));

      await refreshWeatherData();
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error:
          error instanceof Error ? error.message : "Failed to get location",
        isLoading: false,
      }));
    }
  }, []);

  // Set custom location
  const setLocation = useCallback(
    (
      lat: number,
      lon: number,
      city = "Custom Location",
      country = "Unknown",
    ): void => {
      const location = {
        lat,
        lon,
        city,
        country,
        climateZone: weatherService.determineClimateZone(lat, lon),
      };

      setState((prev) => ({ ...prev, location }));
      localStorage.setItem(STORAGE_KEYS.LOCATION, JSON.stringify(location));

      // Automatically fetch weather data for new location
      refreshWeatherData();
    },
    [],
  );

  // Refresh weather data
  const refreshWeatherData = useCallback(async (): Promise<void> => {
    if (!state.location) {
      setState((prev) => ({ ...prev, error: "No location set" }));
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const [current, forecast] = await Promise.all([
        weatherService.getCurrentWeather(
          state.location.lat,
          state.location.lon,
        ),
        weatherService.getForecast(state.location.lat, state.location.lon),
      ]);

      const historical = weatherService.getHistoricalAverages(
        state.location.climateZone,
      );

      const weatherData: WeatherData = {
        current,
        forecast,
        historical,
      };

      setState((prev) => ({
        ...prev,
        weatherData,
        lastUpdated: new Date(),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch weather data",
        isLoading: false,
      }));
    }
  }, [state.location]);

  // Update load calculation factors
  const updateLoadFactors = useCallback(
    (factors: Partial<LoadCalculationFactors>): void => {
      const newFactors = { ...state.loadFactors, ...factors };
      setState((prev) => ({ ...prev, loadFactors: newFactors }));
      localStorage.setItem(
        STORAGE_KEYS.LOAD_FACTORS,
        JSON.stringify(newFactors),
      );
    },
    [state.loadFactors],
  );

  // Calculate dynamic load based on current weather
  const calculateDynamicLoad = useCallback(
    (baseLoad: number, buildingData: any = {}): void => {
      if (!state.weatherData?.current) {
        setState((prev) => ({
          ...prev,
          error: "No weather data available for load calculation",
        }));
        return;
      }

      try {
        const dynamicLoad = weatherService.calculateDynamicLoad(
          baseLoad,
          state.weatherData.current,
          buildingData,
          state.loadFactors,
        );

        setState((prev) => ({ ...prev, dynamicLoad, error: null }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error:
            error instanceof Error
              ? error.message
              : "Failed to calculate dynamic load",
        }));
      }
    },
    [state.weatherData, state.loadFactors],
  );

  // Toggle auto-refresh
  const toggleAutoRefresh = useCallback((): void => {
    setState((prev) => {
      const newAutoRefresh = !prev.autoRefresh;
      localStorage.setItem(STORAGE_KEYS.AUTO_REFRESH, String(newAutoRefresh));
      return { ...prev, autoRefresh: newAutoRefresh };
    });
  }, []);

  // Set refresh interval
  const setRefreshInterval = useCallback((minutes: number): void => {
    setState((prev) => ({ ...prev, refreshInterval: minutes }));
    localStorage.setItem(STORAGE_KEYS.REFRESH_INTERVAL, String(minutes));
  }, []);

  // Get climate zone information
  const getClimateZoneInfo = useCallback(() => {
    if (!state.location?.climateZone) return null;
    return climateZones[state.location.climateZone] || null;
  }, [state.location]);

  // Export weather report
  const exportWeatherReport = useCallback((): string => {
    if (!state.weatherData || !state.location) {
      return JSON.stringify({ error: "No weather data available" }, null, 2);
    }

    const report = {
      location: state.location,
      climateZone: getClimateZoneInfo(),
      currentWeather: state.weatherData.current,
      forecast: {
        next24Hours: state.weatherData.forecast.hourly.slice(0, 24),
        next7Days: state.weatherData.forecast.daily,
      },
      historicalAverages: state.weatherData.historical.averages,
      dynamicLoad: state.dynamicLoad,
      loadFactors: state.loadFactors,
      generatedAt: new Date().toISOString(),
      recommendations: state.dynamicLoad?.recommendations || [],
    };

    return JSON.stringify(report, null, 2);
  }, [
    state.weatherData,
    state.location,
    state.dynamicLoad,
    state.loadFactors,
    getClimateZoneInfo,
  ]);

  // Get seasonal recommendations
  const getSeasonalRecommendations = useCallback(() => {
    const climateInfo = getClimateZoneInfo();
    if (!climateInfo) return [];

    const recommendations = [
      {
        season: "Winter",
        recommendations: [
          "Optimize heating system efficiency",
          "Monitor humidity levels to prevent condensation",
          "Check building envelope for air leaks",
          "Adjust ventilation rates for indoor air quality",
        ],
        adjustments: [
          `Increase heating capacity by ${climateInfo.heatingDegreeDays > 4000 ? "25%" : "15%"}`,
          "Reduce outside air intake during extreme cold",
          "Implement economizer lockout below freezing",
        ],
      },
      {
        season: "Spring",
        recommendations: [
          "Perform annual maintenance checks",
          "Clean and replace filters",
          "Calibrate sensors and controls",
          "Test emergency systems",
        ],
        adjustments: [
          "Balance heating and cooling transitions",
          "Optimize economizer operation",
          "Adjust setpoints for mild weather",
        ],
      },
      {
        season: "Summer",
        recommendations: [
          "Maximize cooling efficiency",
          "Monitor refrigerant levels",
          "Check condenser coil cleanliness",
          "Verify adequate ventilation",
        ],
        adjustments: [
          `Increase cooling capacity by ${climateInfo.coolingDegreeDays > 3000 ? "30%" : "20%"}`,
          "Implement demand-controlled ventilation",
          "Use economizer during cool nights",
        ],
      },
      {
        season: "Autumn",
        recommendations: [
          "Prepare systems for winter operation",
          "Inspect heating equipment",
          "Clean ductwork and vents",
          "Update system programming",
        ],
        adjustments: [
          "Gradually reduce cooling, increase heating",
          "Adjust humidity control settings",
          "Optimize transition schedules",
        ],
      },
    ];

    return recommendations;
  }, [getClimateZoneInfo]);

  // Derived state
  const isDataFresh = useMemo(() => {
    if (!state.lastUpdated) return false;
    const now = new Date();
    const diffMinutes =
      (now.getTime() - state.lastUpdated.getTime()) / (1000 * 60);
    return diffMinutes < state.refreshInterval;
  }, [state.lastUpdated, state.refreshInterval]);

  const weatherTrend = useMemo(() => {
    if (!state.weatherData?.forecast.hourly) return null;

    const next6Hours = state.weatherData.forecast.hourly.slice(0, 6);
    const tempTrend = next6Hours.map((h) => h.temperature);
    const humidityTrend = next6Hours.map((h) => h.humidity);

    return {
      temperature: {
        direction:
          tempTrend[tempTrend.length - 1] > tempTrend[0] ? "rising" : "falling",
        change: Math.abs(tempTrend[tempTrend.length - 1] - tempTrend[0]),
      },
      humidity: {
        direction:
          humidityTrend[humidityTrend.length - 1] > humidityTrend[0]
            ? "rising"
            : "falling",
        change: Math.abs(
          humidityTrend[humidityTrend.length - 1] - humidityTrend[0],
        ),
      },
    };
  }, [state.weatherData]);

  return {
    ...state,
    setLocation,
    refreshWeatherData,
    updateLoadFactors,
    calculateDynamicLoad,
    toggleAutoRefresh,
    setRefreshInterval,
    getCurrentLocationWeather,
    getClimateZoneInfo,
    exportWeatherReport,
    getSeasonalRecommendations,
    // Additional computed properties
    isDataFresh,
    weatherTrend,
  } as WeatherIntegrationState &
    WeatherIntegrationActions & {
      isDataFresh: boolean;
      weatherTrend: any;
    };
}
