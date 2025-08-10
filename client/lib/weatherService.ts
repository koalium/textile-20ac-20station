export interface WeatherData {
  current: {
    temperature: number; // °C
    humidity: number; // %
    pressure: number; // hPa
    windSpeed: number; // m/s
    windDirection: number; // degrees
    cloudCover: number; // %
    visibility: number; // km
    uvIndex: number;
    dewPoint: number; // °C
    heatIndex: number; // °C
    weatherCode: number;
    description: string;
    timestamp: string;
  };
  forecast: {
    hourly: Array<{
      time: string;
      temperature: number;
      humidity: number;
      precipitation: number;
      windSpeed: number;
      cloudCover: number;
      pressure: number;
    }>;
    daily: Array<{
      date: string;
      tempMax: number;
      tempMin: number;
      humidity: number;
      precipitation: number;
      windSpeed: number;
      sunrise: string;
      sunset: string;
      description: string;
    }>;
  };
  historical: {
    averages: {
      temperature: {
        jan: number;
        feb: number;
        mar: number;
        apr: number;
        may: number;
        jun: number;
        jul: number;
        aug: number;
        sep: number;
        oct: number;
        nov: number;
        dec: number;
      };
      humidity: {
        jan: number;
        feb: number;
        mar: number;
        apr: number;
        may: number;
        jun: number;
        jul: number;
        aug: number;
        sep: number;
        oct: number;
        nov: number;
        dec: number;
      };
      heating_degree_days: number;
      cooling_degree_days: number;
    };
    extremes: {
      maxTemp: { value: number; date: string };
      minTemp: { value: number; date: string };
      maxHumidity: { value: number; date: string };
      minHumidity: { value: number; date: string };
    };
  };
}

export interface ClimateZone {
  zone: string;
  description: string;
  heatingDegreeDays: number;
  coolingDegreeDays: number;
  designTemperatures: {
    winter: number;
    summer: number;
  };
  humidity: {
    winter: number;
    summer: number;
  };
  characteristics: string[];
}

export interface LoadCalculationFactors {
  baseLoad: number;
  temperatureCoefficient: number;
  humidityCoefficient: number;
  windCoefficient: number;
  solarGainFactor: number;
  occupancyFactor: number;
  equipmentFactor: number;
  infiltrationFactor: number;
  seasonalAdjustments: {
    winter: number;
    spring: number;
    summer: number;
    autumn: number;
  };
}

export interface DynamicLoadResult {
  currentLoad: number;
  peakLoad: number;
  averageLoad: number;
  efficiency: number;
  energyConsumption: {
    daily: number;
    weekly: number;
    monthly: number;
    seasonal: number;
  };
  recommendations: Array<{
    type: "equipment" | "operation" | "maintenance";
    description: string;
    impact: number;
    season: string;
  }>;
  weatherImpact: {
    temperature: number;
    humidity: number;
    wind: number;
    solar: number;
  };
}

// Climate zones based on international standards
export const climateZones: Record<string, ClimateZone> = {
  "1A": {
    zone: "1A",
    description: "Very Hot - Humid",
    heatingDegreeDays: 0,
    coolingDegreeDays: 5000,
    designTemperatures: { winter: 20, summer: 35 },
    humidity: { winter: 60, summer: 80 },
    characteristics: ["high_cooling_load", "high_humidity", "minimal_heating"],
  },
  "2A": {
    zone: "2A",
    description: "Hot - Humid",
    heatingDegreeDays: 1000,
    coolingDegreeDays: 3500,
    designTemperatures: { winter: 15, summer: 33 },
    humidity: { winter: 55, summer: 75 },
    characteristics: ["high_cooling_load", "moderate_humidity", "low_heating"],
  },
  "3A": {
    zone: "3A",
    description: "Warm - Humid",
    heatingDegreeDays: 2000,
    coolingDegreeDays: 2500,
    designTemperatures: { winter: 10, summer: 30 },
    humidity: { winter: 50, summer: 70 },
    characteristics: [
      "moderate_cooling",
      "moderate_humidity",
      "moderate_heating",
    ],
  },
  "4A": {
    zone: "4A",
    description: "Mixed - Humid",
    heatingDegreeDays: 3000,
    coolingDegreeDays: 1500,
    designTemperatures: { winter: 5, summer: 28 },
    humidity: { winter: 45, summer: 65 },
    characteristics: ["balanced_loads", "four_seasons", "moderate_humidity"],
  },
  "5A": {
    zone: "5A",
    description: "Cool - Humid",
    heatingDegreeDays: 4000,
    coolingDegreeDays: 1000,
    designTemperatures: { winter: -5, summer: 25 },
    humidity: { winter: 40, summer: 60 },
    characteristics: ["high_heating_load", "moderate_cooling", "low_humidity"],
  },
  "6A": {
    zone: "6A",
    description: "Cold - Humid",
    heatingDegreeDays: 5500,
    coolingDegreeDays: 500,
    designTemperatures: { winter: -15, summer: 22 },
    humidity: { winter: 35, summer: 55 },
    characteristics: ["very_high_heating", "minimal_cooling", "dry_winters"],
  },
};

class WeatherService {
  private apiKey: string;
  private baseUrl = "https://api.openweathermap.org/data/2.5";
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTimeout = 15 * 60 * 1000; // 15 minutes

  constructor(
    apiKey: string = import.meta.env.VITE_WEATHER_API_KEY || "demo_key",
  ) {
    this.apiKey = apiKey;
  }

  private async fetchWithCache(url: string): Promise<any> {
    const cacheKey = url;
    const cached = this.cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();
      this.cache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (error) {
      console.warn("Weather API unavailable, using simulated data");
      return this.getSimulatedWeatherData();
    }
  }

  private getSimulatedWeatherData(): any {
    // Simulated weather data for demo purposes
    const now = new Date();
    const month = now.getMonth();

    // Seasonal temperature variations
    const seasonalTemp = [5, 8, 15, 20, 25, 30, 33, 31, 26, 18, 10, 6][month];
    const dailyVariation = Math.sin(((now.getHours() - 6) * Math.PI) / 12) * 8;

    return {
      main: {
        temp: seasonalTemp + dailyVariation + (Math.random() - 0.5) * 4,
        humidity: 60 + (Math.random() - 0.5) * 30,
        pressure: 1013 + (Math.random() - 0.5) * 20,
      },
      wind: {
        speed: 3 + Math.random() * 7,
        deg: Math.random() * 360,
      },
      clouds: {
        all: Math.random() * 100,
      },
      visibility: 8000 + Math.random() * 2000,
      weather: [
        {
          id: 800,
          description: "clear sky",
        },
      ],
      dt: Math.floor(Date.now() / 1000),
    };
  }

  async getCurrentWeather(
    lat: number,
    lon: number,
  ): Promise<WeatherData["current"]> {
    const url = `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`;
    const data = await this.fetchWithCache(url);

    return {
      temperature: data.main.temp,
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: data.wind?.speed || 0,
      windDirection: data.wind?.deg || 0,
      cloudCover: data.clouds?.all || 0,
      visibility: (data.visibility || 10000) / 1000,
      uvIndex: data.uvi || 5,
      dewPoint: this.calculateDewPoint(data.main.temp, data.main.humidity),
      heatIndex: this.calculateHeatIndex(data.main.temp, data.main.humidity),
      weatherCode: data.weather[0]?.id || 800,
      description: data.weather[0]?.description || "clear",
      timestamp: new Date(data.dt * 1000).toISOString(),
    };
  }

  async getForecast(
    lat: number,
    lon: number,
  ): Promise<WeatherData["forecast"]> {
    const url = `${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`;
    const data = await this.fetchWithCache(url);

    // Simulated forecast data if API unavailable
    if (!data.list) {
      return this.getSimulatedForecast();
    }

    const hourly = data.list.slice(0, 24).map((item: any) => ({
      time: new Date(item.dt * 1000).toISOString(),
      temperature: item.main.temp,
      humidity: item.main.humidity,
      precipitation: item.rain?.["3h"] || 0,
      windSpeed: item.wind?.speed || 0,
      cloudCover: item.clouds?.all || 0,
      pressure: item.main.pressure,
    }));

    const daily = this.groupForecastByDay(data.list);

    return { hourly, daily };
  }

  private getSimulatedForecast(): WeatherData["forecast"] {
    const hourly = Array.from({ length: 24 }, (_, i) => {
      const baseTemp = 20 + Math.sin(((i - 6) * Math.PI) / 12) * 8;
      return {
        time: new Date(Date.now() + i * 3600000).toISOString(),
        temperature: baseTemp + (Math.random() - 0.5) * 3,
        humidity: 60 + (Math.random() - 0.5) * 20,
        precipitation: Math.random() * 2,
        windSpeed: 3 + Math.random() * 5,
        cloudCover: Math.random() * 100,
        pressure: 1013 + (Math.random() - 0.5) * 10,
      };
    });

    const daily = Array.from({ length: 7 }, (_, i) => {
      const baseTemp = 20 + (Math.random() - 0.5) * 10;
      return {
        date: new Date(Date.now() + i * 86400000).toISOString().split("T")[0],
        tempMax: baseTemp + 5,
        tempMin: baseTemp - 5,
        humidity: 60 + (Math.random() - 0.5) * 20,
        precipitation: Math.random() * 5,
        windSpeed: 3 + Math.random() * 7,
        sunrise: "06:30",
        sunset: "18:30",
        description: ["clear", "cloudy", "rainy", "partly cloudy"][
          Math.floor(Math.random() * 4)
        ],
      };
    });

    return { hourly, daily };
  }

  private groupForecastByDay(
    forecast: any[],
  ): WeatherData["forecast"]["daily"] {
    const days = new Map();

    forecast.forEach((item) => {
      const date = new Date(item.dt * 1000).toISOString().split("T")[0];
      if (!days.has(date)) {
        days.set(date, {
          date,
          temps: [],
          humidity: [],
          precipitation: 0,
          windSpeed: 0,
          descriptions: [],
        });
      }

      const day = days.get(date);
      day.temps.push(item.main.temp);
      day.humidity.push(item.main.humidity);
      day.precipitation += item.rain?.["3h"] || 0;
      day.windSpeed = Math.max(day.windSpeed, item.wind?.speed || 0);
      day.descriptions.push(item.weather[0]?.description || "");
    });

    return Array.from(days.values())
      .slice(0, 7)
      .map((day) => ({
        date: day.date,
        tempMax: Math.max(...day.temps),
        tempMin: Math.min(...day.temps),
        humidity:
          day.humidity.reduce((a: number, b: number) => a + b, 0) /
          day.humidity.length,
        precipitation: day.precipitation,
        windSpeed: day.windSpeed,
        sunrise: "06:30",
        sunset: "18:30",
        description: day.descriptions[0],
      }));
  }

  getHistoricalAverages(climateZone: string): WeatherData["historical"] {
    const zone = climateZones[climateZone] || climateZones["4A"];

    // Simulated historical data based on climate zone
    const tempVariation =
      zone.designTemperatures.summer - zone.designTemperatures.winter;
    const baseTemp =
      (zone.designTemperatures.summer + zone.designTemperatures.winter) / 2;

    const temperature = {
      jan: baseTemp - tempVariation * 0.4,
      feb: baseTemp - tempVariation * 0.3,
      mar: baseTemp - tempVariation * 0.1,
      apr: baseTemp + tempVariation * 0.1,
      may: baseTemp + tempVariation * 0.2,
      jun: baseTemp + tempVariation * 0.35,
      jul: baseTemp + tempVariation * 0.4,
      aug: baseTemp + tempVariation * 0.35,
      sep: baseTemp + tempVariation * 0.2,
      oct: baseTemp + tempVariation * 0.1,
      nov: baseTemp - tempVariation * 0.1,
      dec: baseTemp - tempVariation * 0.3,
    };

    const humidity = {
      jan: zone.humidity.winter,
      feb: zone.humidity.winter + 5,
      mar: zone.humidity.winter + 10,
      apr: (zone.humidity.winter + zone.humidity.summer) / 2,
      may: (zone.humidity.winter + zone.humidity.summer) / 2 + 5,
      jun: zone.humidity.summer,
      jul: zone.humidity.summer,
      aug: zone.humidity.summer,
      sep: zone.humidity.summer - 5,
      oct: (zone.humidity.winter + zone.humidity.summer) / 2,
      nov: zone.humidity.winter + 10,
      dec: zone.humidity.winter + 5,
    };

    return {
      averages: {
        temperature,
        humidity,
        heating_degree_days: zone.heatingDegreeDays,
        cooling_degree_days: zone.coolingDegreeDays,
      },
      extremes: {
        maxTemp: {
          value: zone.designTemperatures.summer + 5,
          date: "2023-07-15",
        },
        minTemp: {
          value: zone.designTemperatures.winter - 5,
          date: "2023-01-20",
        },
        maxHumidity: { value: zone.humidity.summer + 10, date: "2023-08-10" },
        minHumidity: { value: zone.humidity.winter - 10, date: "2023-02-05" },
      },
    };
  }

  calculateDynamicLoad(
    baseLoad: number,
    weatherData: WeatherData["current"],
    buildingData: any,
    factors: LoadCalculationFactors,
  ): DynamicLoadResult {
    // Temperature impact
    const designTemp = 23; // Standard comfort temperature
    const tempDiff = Math.abs(weatherData.temperature - designTemp);
    const tempImpact = tempDiff * factors.temperatureCoefficient;

    // Humidity impact
    const designHumidity = 50;
    const humidityDiff = Math.abs(weatherData.humidity - designHumidity);
    const humidityImpact = humidityDiff * factors.humidityCoefficient;

    // Wind impact (infiltration)
    const windImpact = weatherData.windSpeed * factors.windCoefficient;

    // Solar gain (based on cloud cover)
    const solarImpact =
      ((100 - weatherData.cloudCover) / 100) * factors.solarGainFactor;

    // Calculate current season
    const month = new Date().getMonth();
    const season =
      month < 3
        ? "winter"
        : month < 6
          ? "spring"
          : month < 9
            ? "summer"
            : "autumn";
    const seasonalAdjustment = factors.seasonalAdjustments[season];

    // Combined load calculation
    const currentLoad =
      baseLoad *
      (1 +
        (tempImpact + humidityImpact + windImpact + solarImpact) / 100 +
        seasonalAdjustment);

    const peakLoad = currentLoad * 1.25; // 25% safety factor
    const averageLoad = currentLoad * 0.75;
    const efficiency = Math.max(
      0.6,
      Math.min(0.95, 0.85 - (tempImpact + humidityImpact) / 200),
    );

    const energyConsumption = {
      daily: (currentLoad * 24) / 1000, // kWh
      weekly: (currentLoad * 24 * 7) / 1000,
      monthly: (currentLoad * 24 * 30) / 1000,
      seasonal: (currentLoad * 24 * 90) / 1000,
    };

    const recommendations = this.generateRecommendations(
      weatherData,
      season,
      currentLoad,
      baseLoad,
    );

    return {
      currentLoad: Math.round(currentLoad),
      peakLoad: Math.round(peakLoad),
      averageLoad: Math.round(averageLoad),
      efficiency: Math.round(efficiency * 100) / 100,
      energyConsumption,
      recommendations,
      weatherImpact: {
        temperature: Math.round(tempImpact * 100) / 100,
        humidity: Math.round(humidityImpact * 100) / 100,
        wind: Math.round(windImpact * 100) / 100,
        solar: Math.round(solarImpact * 100) / 100,
      },
    };
  }

  private generateRecommendations(
    weather: WeatherData["current"],
    season: string,
    currentLoad: number,
    baseLoad: number,
  ): DynamicLoadResult["recommendations"] {
    const recommendations = [];
    const loadIncrease = (currentLoad - baseLoad) / baseLoad;

    if (weather.temperature > 30) {
      recommendations.push({
        type: "operation",
        description:
          "Increase cooling capacity due to high ambient temperature",
        impact: 15,
        season,
      });
    }

    if (weather.temperature < 5) {
      recommendations.push({
        type: "operation",
        description: "Optimize heating system for low ambient temperature",
        impact: 20,
        season,
      });
    }

    if (weather.humidity > 70) {
      recommendations.push({
        type: "equipment",
        description: "Consider additional dehumidification capacity",
        impact: 10,
        season,
      });
    }

    if (weather.windSpeed > 8) {
      recommendations.push({
        type: "maintenance",
        description: "Check building envelope for air leakage",
        impact: 8,
        season,
      });
    }

    if (loadIncrease > 0.2) {
      recommendations.push({
        type: "equipment",
        description:
          "Current weather conditions require 20%+ additional capacity",
        impact: Math.round(loadIncrease * 100),
        season,
      });
    }

    return recommendations;
  }

  private calculateDewPoint(temp: number, humidity: number): number {
    const a = 17.27;
    const b = 237.7;
    const alpha = (a * temp) / (b + temp) + Math.log(humidity / 100);
    return (b * alpha) / (a - alpha);
  }

  private calculateHeatIndex(temp: number, humidity: number): number {
    if (temp < 26.7) return temp;

    const c1 = -8.78469475556;
    const c2 = 1.61139411;
    const c3 = 2.33854883889;
    const c4 = -0.14611605;
    const c5 = -0.012308094;
    const c6 = -0.0164248277778;
    const c7 = 0.002211732;
    const c8 = 0.00072546;
    const c9 = -0.000003582;

    const t = temp;
    const h = humidity;

    return (
      c1 +
      c2 * t +
      c3 * h +
      c4 * t * h +
      c5 * t * t +
      c6 * h * h +
      c7 * t * t * h +
      c8 * t * h * h +
      c9 * t * t * h * h
    );
  }

  determineClimateZone(lat: number, lon: number): string {
    // Simplified climate zone determination based on latitude
    const absLat = Math.abs(lat);

    if (absLat < 23.5) return "1A"; // Tropical
    if (absLat < 35) return "2A"; // Subtropical
    if (absLat < 40) return "3A"; // Warm temperate
    if (absLat < 45) return "4A"; // Cool temperate
    if (absLat < 55) return "5A"; // Cold temperate
    return "6A"; // Subarctic
  }
}

export const weatherService = new WeatherService();

// Default load calculation factors
export const defaultLoadFactors: LoadCalculationFactors = {
  baseLoad: 100,
  temperatureCoefficient: 2.5,
  humidityCoefficient: 1.2,
  windCoefficient: 0.8,
  solarGainFactor: 1.5,
  occupancyFactor: 1.0,
  equipmentFactor: 1.0,
  infiltrationFactor: 1.0,
  seasonalAdjustments: {
    winter: 0.15,
    spring: -0.05,
    summer: 0.2,
    autumn: -0.1,
  },
};
