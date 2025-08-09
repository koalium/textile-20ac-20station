export interface EnergyData {
  timestamp: string;
  cooling: number; // kWh
  heating: number; // kWh
  ventilation: number; // kWh
  total: number; // kWh
  cost: number; // $
  temperature: number; // °C
  humidity: number; // %
  occupancy: number; // %
}

export interface EnergyMetrics {
  totalConsumption: number; // kWh/year
  peakDemand: number; // kW
  loadFactor: number; // %
  energyCost: number; // $/year
  carbonFootprint: number; // kg CO2/year
  energyIntensity: number; // kWh/m²/year
  cop: number; // Coefficient of Performance
  eer: number; // Energy Efficiency Ratio
  seer: number; // Seasonal Energy Efficiency Ratio
}

export interface EnergyBenchmark {
  buildingType: string;
  climateZone: string;
  energyIntensity: number; // kWh/m²/year
  heatingIntensity: number;
  coolingIntensity: number;
  source: string;
  percentile: number;
}

export interface EfficiencyMeasure {
  id: string;
  name: string;
  category: string;
  description: string;
  energySavings: number; // kWh/year
  costSavings: number; // $/year
  implementationCost: number; // $
  paybackPeriod: number; // years
  roi: number; // %
  complexity: 'Low' | 'Medium' | 'High';
  priority: 'Low' | 'Medium' | 'High';
  carbonReduction: number; // kg CO2/year
}

export interface ClimateData {
  location: string;
  coolingDegreeDays: number;
  heatingDegreeDays: number;
  averageTemp: number;
  humidity: number;
  solarRadiation: number; // kWh/m²/day
  windSpeed: number; // m/s
}

// Energy benchmarks for different building types
export const energyBenchmarks: Record<string, EnergyBenchmark[]> = {
  "office": [
    {
      buildingType: "Office",
      climateZone: "Hot-Humid",
      energyIntensity: 250,
      heatingIntensity: 45,
      coolingIntensity: 120,
      source: "DOE Commercial Building Energy Consumption Survey",
      percentile: 50
    },
    {
      buildingType: "Office",
      climateZone: "Hot-Dry",
      energyIntensity: 230,
      heatingIntensity: 35,
      coolingIntensity: 110,
      source: "DOE Commercial Building Energy Consumption Survey",
      percentile: 50
    },
    {
      buildingType: "Office",
      climateZone: "Mixed-Humid",
      energyIntensity: 200,
      heatingIntensity: 65,
      coolingIntensity: 85,
      source: "DOE Commercial Building Energy Consumption Survey",
      percentile: 50
    }
  ],
  "retail": [
    {
      buildingType: "Retail",
      climateZone: "Hot-Humid",
      energyIntensity: 180,
      heatingIntensity: 25,
      coolingIntensity: 95,
      source: "Energy Star Portfolio Manager",
      percentile: 50
    }
  ],
  "warehouse": [
    {
      buildingType: "Warehouse",
      climateZone: "Hot-Humid",
      energyIntensity: 85,
      heatingIntensity: 15,
      coolingIntensity: 35,
      source: "DOE Commercial Building Energy Consumption Survey",
      percentile: 50
    }
  ],
  "hospital": [
    {
      buildingType: "Hospital",
      climateZone: "Hot-Humid",
      energyIntensity: 450,
      heatingIntensity: 120,
      coolingIntensity: 180,
      source: "Energy Star Portfolio Manager",
      percentile: 50
    }
  ]
};

// Climate data for major cities
export const climateData: Record<string, ClimateData> = {
  "atlanta": {
    location: "Atlanta, GA",
    coolingDegreeDays: 1750,
    heatingDegreeDays: 1650,
    averageTemp: 16.8,
    humidity: 68,
    solarRadiation: 4.8,
    windSpeed: 3.2
  },
  "new_york": {
    location: "New York, NY",
    coolingDegreeDays: 1150,
    heatingDegreeDays: 2850,
    averageTemp: 12.9,
    humidity: 62,
    solarRadiation: 4.2,
    windSpeed: 4.1
  },
  "chicago": {
    location: "Chicago, IL",
    coolingDegreeDays: 850,
    heatingDegreeDays: 3650,
    averageTemp: 10.3,
    humidity: 68,
    solarRadiation: 4.1,
    windSpeed: 4.8
  },
  "phoenix": {
    location: "Phoenix, AZ",
    coolingDegreeDays: 3850,
    heatingDegreeDays: 950,
    averageTemp: 23.9,
    humidity: 35,
    solarRadiation: 6.2,
    windSpeed: 2.1
  },
  "seattle": {
    location: "Seattle, WA",
    coolingDegreeDays: 150,
    heatingDegreeDays: 2650,
    averageTemp: 11.8,
    humidity: 75,
    solarRadiation: 3.6,
    windSpeed: 3.5
  }
};

// Efficiency improvement measures database
export const efficiencyMeasures: Record<string, EfficiencyMeasure[]> = {
  "controls": [
    {
      id: "smart_thermostats",
      name: "Smart Thermostats",
      category: "Controls",
      description: "Install programmable smart thermostats with occupancy sensors",
      energySavings: 15000,
      costSavings: 1800,
      implementationCost: 8500,
      paybackPeriod: 4.7,
      roi: 21.2,
      complexity: "Low",
      priority: "High",
      carbonReduction: 7500
    },
    {
      id: "demand_control_ventilation",
      name: "Demand Control Ventilation",
      category: "Controls",
      description: "CO2-based ventilation control to reduce over-ventilation",
      energySavings: 25000,
      costSavings: 3000,
      implementationCost: 15000,
      paybackPeriod: 5.0,
      roi: 20.0,
      complexity: "Medium",
      priority: "High",
      carbonReduction: 12500
    },
    {
      id: "building_automation",
      name: "Building Automation System",
      category: "Controls",
      description: "Comprehensive BAS for optimal equipment scheduling and control",
      energySavings: 45000,
      costSavings: 5400,
      implementationCost: 35000,
      paybackPeriod: 6.5,
      roi: 15.4,
      complexity: "High",
      priority: "Medium",
      carbonReduction: 22500
    }
  ],
  "equipment": [
    {
      id: "high_efficiency_chillers",
      name: "High-Efficiency Chillers",
      category: "Equipment",
      description: "Replace existing chillers with ENERGY STAR certified models",
      energySavings: 65000,
      costSavings: 7800,
      implementationCost: 85000,
      paybackPeriod: 10.9,
      roi: 9.2,
      complexity: "High",
      priority: "Medium",
      carbonReduction: 32500
    },
    {
      id: "variable_speed_drives",
      name: "Variable Speed Drives",
      category: "Equipment",
      description: "Install VFDs on pumps and fans for better load matching",
      energySavings: 35000,
      costSavings: 4200,
      implementationCost: 25000,
      paybackPeriod: 6.0,
      roi: 16.8,
      complexity: "Medium",
      priority: "High",
      carbonReduction: 17500
    },
    {
      id: "heat_recovery",
      name: "Heat Recovery Ventilation",
      category: "Equipment",
      description: "Install energy recovery ventilators to capture waste heat",
      energySavings: 28000,
      costSavings: 3360,
      implementationCost: 22000,
      paybackPeriod: 6.5,
      roi: 15.3,
      complexity: "Medium",
      priority: "Medium",
      carbonReduction: 14000
    }
  ],
  "envelope": [
    {
      id: "insulation_upgrade",
      name: "Insulation Upgrade",
      category: "Building Envelope",
      description: "Improve wall and roof insulation to reduce thermal loads",
      energySavings: 18000,
      costSavings: 2160,
      implementationCost: 12000,
      paybackPeriod: 5.6,
      roi: 18.0,
      complexity: "Medium",
      priority: "Medium",
      carbonReduction: 9000
    },
    {
      id: "window_upgrade",
      name: "High-Performance Windows",
      category: "Building Envelope",
      description: "Replace single-pane windows with high-performance glazing",
      energySavings: 22000,
      costSavings: 2640,
      implementationCost: 35000,
      paybackPeriod: 13.3,
      roi: 7.5,
      complexity: "High",
      priority: "Low",
      carbonReduction: 11000
    },
    {
      id: "air_sealing",
      name: "Air Sealing",
      category: "Building Envelope",
      description: "Seal air leaks to reduce infiltration and energy waste",
      energySavings: 12000,
      costSavings: 1440,
      implementationCost: 5000,
      paybackPeriod: 3.5,
      roi: 28.8,
      complexity: "Low",
      priority: "High",
      carbonReduction: 6000
    }
  ],
  "renewables": [
    {
      id: "solar_pv",
      name: "Solar Photovoltaic System",
      category: "Renewable Energy",
      description: "Install rooftop solar PV system to offset electricity consumption",
      energySavings: 75000,
      costSavings: 9000,
      implementationCost: 120000,
      paybackPeriod: 13.3,
      roi: 7.5,
      complexity: "High",
      priority: "Medium",
      carbonReduction: 37500
    },
    {
      id: "geothermal",
      name: "Geothermal Heat Pumps",
      category: "Renewable Energy",
      description: "Install ground-source heat pumps for high-efficiency HVAC",
      energySavings: 85000,
      costSavings: 10200,
      implementationCost: 150000,
      paybackPeriod: 14.7,
      roi: 6.8,
      complexity: "High",
      priority: "Low",
      carbonReduction: 42500
    }
  ]
};

// Energy calculation functions
export function calculateEnergyConsumption(
  buildingArea: number,
  buildingType: string,
  climateZone: string,
  operatingHours: number = 2500
): EnergyMetrics {
  const benchmark = energyBenchmarks[buildingType]?.find(b => 
    b.climateZone === climateZone
  ) || energyBenchmarks.office[0];

  const baseIntensity = benchmark.energyIntensity;
  const totalConsumption = (baseIntensity * buildingArea) / 1000; // Convert to MWh, then back to kWh
  const heatingConsumption = (benchmark.heatingIntensity * buildingArea) / 1000;
  const coolingConsumption = (benchmark.coolingIntensity * buildingArea) / 1000;
  
  // Estimate peak demand (typically 40-60% of annual consumption divided by operating hours)
  const peakDemand = (totalConsumption * 0.5) / (operatingHours / 1000);
  
  // Load factor (average load / peak load)
  const averageLoad = totalConsumption / 8760; // Annual hours
  const loadFactor = (averageLoad / peakDemand) * 100;
  
  // Energy cost (assuming $0.12/kWh average)
  const energyCost = totalConsumption * 0.12;
  
  // Carbon footprint (EPA eGRID average: 0.5 kg CO2/kWh)
  const carbonFootprint = totalConsumption * 0.5;
  
  // Energy intensity
  const energyIntensity = totalConsumption / (buildingArea / 1000); // kWh/m²
  
  return {
    totalConsumption,
    peakDemand,
    loadFactor,
    energyCost,
    carbonFootprint,
    energyIntensity,
    cop: 3.5, // Default values - would be calculated from equipment
    eer: 12.0,
    seer: 16.0
  };
}

export function calculateEquipmentEfficiency(
  equipment: any[],
  operatingConditions: {
    ambientTemp: number;
    loadFactor: number;
    operatingHours: number;
  }
): { cop: number; eer: number; seer: number; efficiency: number } {
  if (!equipment.length) {
    return { cop: 3.5, eer: 12.0, seer: 16.0, efficiency: 85 };
  }
  
  // Calculate weighted average efficiency based on equipment capacity
  let totalCapacity = 0;
  let weightedCOP = 0;
  let weightedEER = 0;
  let weightedSEER = 0;
  let weightedEfficiency = 0;
  
  equipment.forEach(eq => {
    const capacity = eq.specifications?.coolingCapacity || eq.specifications?.heatingCapacity || 100;
    totalCapacity += capacity;
    
    // Extract efficiency values from equipment specifications
    const cop = eq.specifications?.cop || 3.5;
    const eer = eq.specifications?.eer || 12.0;
    const seer = eq.specifications?.seer || 16.0;
    const efficiency = eq.efficiency || 85;
    
    weightedCOP += cop * capacity;
    weightedEER += eer * capacity;
    weightedSEER += seer * capacity;
    weightedEfficiency += efficiency * capacity;
  });
  
  if (totalCapacity === 0) {
    return { cop: 3.5, eer: 12.0, seer: 16.0, efficiency: 85 };
  }
  
  // Apply operating condition adjustments
  const tempAdjustment = calculateTemperatureAdjustment(operatingConditions.ambientTemp);
  const loadAdjustment = calculateLoadAdjustment(operatingConditions.loadFactor);
  
  return {
    cop: (weightedCOP / totalCapacity) * tempAdjustment * loadAdjustment,
    eer: (weightedEER / totalCapacity) * tempAdjustment * loadAdjustment,
    seer: (weightedSEER / totalCapacity) * tempAdjustment,
    efficiency: (weightedEfficiency / totalCapacity) * tempAdjustment * loadAdjustment
  };
}

function calculateTemperatureAdjustment(ambientTemp: number): number {
  // Efficiency typically decreases with higher ambient temperatures
  const baseTemp = 25; // °C
  const tempDiff = ambientTemp - baseTemp;
  return Math.max(0.7, 1 - (tempDiff * 0.02)); // 2% reduction per degree above base
}

function calculateLoadAdjustment(loadFactor: number): number {
  // Part-load efficiency curve - most equipment is less efficient at part load
  if (loadFactor < 0.3) return 0.75;
  if (loadFactor < 0.5) return 0.85;
  if (loadFactor < 0.7) return 0.95;
  if (loadFactor < 0.9) return 1.0;
  return 0.98; // Slight reduction at very high loads
}

export function identifyEfficiencyMeasures(
  currentMetrics: EnergyMetrics,
  buildingCharacteristics: {
    age: number;
    area: number;
    type: string;
    hasControls: boolean;
    equipmentAge: number;
  }
): EfficiencyMeasure[] {
  const measures: EfficiencyMeasure[] = [];
  
  // Analyze each category and add applicable measures
  Object.values(efficiencyMeasures).forEach(category => {
    category.forEach(measure => {
      let applicable = false;
      
      switch (measure.category) {
        case "Controls":
          applicable = !buildingCharacteristics.hasControls || 
                      buildingCharacteristics.age > 10;
          break;
          
        case "Equipment":
          applicable = buildingCharacteristics.equipmentAge > 15 ||
                      currentMetrics.cop < 3.0;
          break;
          
        case "Building Envelope":
          applicable = buildingCharacteristics.age > 20;
          break;
          
        case "Renewable Energy":
          applicable = buildingCharacteristics.area > 5000; // Only for larger buildings
          break;
          
        default:
          applicable = true;
      }
      
      if (applicable) {
        // Scale savings based on building size
        const scaleFactor = buildingCharacteristics.area / 10000; // Base: 10,000 sq ft
        const scaledMeasure = {
          ...measure,
          energySavings: measure.energySavings * scaleFactor,
          costSavings: measure.costSavings * scaleFactor,
          implementationCost: measure.implementationCost * scaleFactor,
          carbonReduction: measure.carbonReduction * scaleFactor
        };
        
        measures.push(scaledMeasure);
      }
    });
  });
  
  // Sort by priority and payback period
  return measures.sort((a, b) => {
    const priorityOrder = { "High": 3, "Medium": 2, "Low": 1 };
    const aPriority = priorityOrder[a.priority];
    const bPriority = priorityOrder[b.priority];
    
    if (aPriority !== bPriority) return bPriority - aPriority;
    return a.paybackPeriod - b.paybackPeriod;
  });
}

export function calculateCarbonFootprint(
  energyConsumption: number,
  gridMix: {
    coal: number;
    naturalGas: number;
    nuclear: number;
    hydro: number;
    wind: number;
    solar: number;
    other: number;
  } = {
    coal: 0.20,
    naturalGas: 0.40,
    nuclear: 0.20,
    hydro: 0.07,
    wind: 0.08,
    solar: 0.03,
    other: 0.02
  }
): { total: number; breakdown: Record<string, number> } {
  // Carbon intensity factors (kg CO2/kWh)
  const carbonFactors = {
    coal: 0.95,
    naturalGas: 0.35,
    nuclear: 0.012,
    hydro: 0.024,
    wind: 0.011,
    solar: 0.041,
    other: 0.45
  };
  
  const breakdown: Record<string, number> = {};
  let total = 0;
  
  Object.entries(gridMix).forEach(([source, percentage]) => {
    const emissions = energyConsumption * percentage * carbonFactors[source as keyof typeof carbonFactors];
    breakdown[source] = emissions;
    total += emissions;
  });
  
  return { total, breakdown };
}

export function generateEnergyReport(
  currentMetrics: EnergyMetrics,
  benchmarkData: EnergyBenchmark,
  efficiency: any,
  measures: EfficiencyMeasure[]
): {
  summary: string;
  performance: 'Excellent' | 'Good' | 'Average' | 'Below Average' | 'Poor';
  recommendations: string[];
  potentialSavings: { energy: number; cost: number; carbon: number };
} {
  const performanceRatio = currentMetrics.energyIntensity / benchmarkData.energyIntensity;
  
  let performance: 'Excellent' | 'Good' | 'Average' | 'Below Average' | 'Poor';
  if (performanceRatio <= 0.7) performance = 'Excellent';
  else if (performanceRatio <= 0.85) performance = 'Good';
  else if (performanceRatio <= 1.15) performance = 'Average';
  else if (performanceRatio <= 1.4) performance = 'Below Average';
  else performance = 'Poor';
  
  const totalEnergySavings = measures.reduce((sum, m) => sum + m.energySavings, 0);
  const totalCostSavings = measures.reduce((sum, m) => sum + m.costSavings, 0);
  const totalCarbonReduction = measures.reduce((sum, m) => sum + m.carbonReduction, 0);
  
  const summary = `Your building's energy intensity is ${currentMetrics.energyIntensity.toFixed(1)} kWh/m²/year, which is ${performanceRatio > 1 ? 'above' : 'below'} the ${benchmarkData.buildingType.toLowerCase()} benchmark of ${benchmarkData.energyIntensity} kWh/m²/year.`;
  
  const recommendations = measures
    .filter(m => m.priority === 'High')
    .slice(0, 3)
    .map(m => `${m.name}: ${m.description} (${m.paybackPeriod.toFixed(1)} year payback)`);
  
  return {
    summary,
    performance,
    recommendations,
    potentialSavings: {
      energy: totalEnergySavings,
      cost: totalCostSavings,
      carbon: totalCarbonReduction
    }
  };
}

// Generate sample hourly energy data for visualization
export function generateSampleEnergyData(
  totalAnnualConsumption: number,
  buildingType: string = "office"
): EnergyData[] {
  const data: EnergyData[] = [];
  const hoursInYear = 8760;
  
  for (let hour = 0; hour < 24; hour++) {
    const timestamp = new Date(2024, 0, 1, hour).toISOString();
    
    // Create realistic daily profile
    let loadFactor = 0.3; // Base load
    
    if (buildingType === "office") {
      if (hour >= 8 && hour <= 18) loadFactor = 0.8; // Business hours
      else if (hour >= 19 && hour <= 22) loadFactor = 0.5; // Evening
    } else if (buildingType === "retail") {
      if (hour >= 10 && hour <= 21) loadFactor = 0.9; // Store hours
      else if (hour >= 22 && hour <= 23) loadFactor = 0.6; // Cleaning
    }
    
    const hourlyConsumption = (totalAnnualConsumption / hoursInYear) * loadFactor;
    const cooling = hourlyConsumption * 0.4;
    const heating = hourlyConsumption * 0.3;
    const ventilation = hourlyConsumption * 0.2;
    const other = hourlyConsumption * 0.1;
    
    data.push({
      timestamp,
      cooling,
      heating,
      ventilation,
      total: hourlyConsumption,
      cost: hourlyConsumption * 0.12,
      temperature: 22 + Math.sin(hour * Math.PI / 12) * 3,
      humidity: 50 + Math.sin(hour * Math.PI / 8) * 10,
      occupancy: loadFactor * 100
    });
  }
  
  return data;
}
