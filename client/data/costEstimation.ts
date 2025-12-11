export interface CostItem {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  unit: string;
  unitCost: number;
  quantity: number;
  totalCost: number;
  laborHours?: number;
  laborRate?: number;
  materialCost?: number;
  laborCost?: number;
  markupPercentage?: number;
  taxPercentage?: number;
  description?: string;
  vendor?: string;
  leadTime?: number;
}

export interface ProjectCosts {
  equipment: CostItem[];
  materials: CostItem[];
  labor: CostItem[];
  permits: CostItem[];
  other: CostItem[];
  summary: CostSummary;
}

export interface CostSummary {
  subtotal: number;
  laborTotal: number;
  materialTotal: number;
  equipmentTotal: number;
  markup: number;
  tax: number;
  contingency: number;
  total: number;
  costPerSqft: number;
  costPerTon: number;
}

export interface LaborRate {
  trade: string;
  level: string;
  hourlyRate: number;
  burdenRate: number; // Benefits, insurance, etc.
  totalRate: number;
}

export interface Regional {
  region: string;
  state: string;
  city: string;
  costIndex: number; // Multiplier for base costs
  laborRates: LaborRate[];
  permitCosts: Record<string, number>;
  taxRate: number;
}

// Labor rates database
export const laborRates: Record<string, LaborRate[]> = {
  "USA-Northeast": [
    {
      trade: "HVAC Technician",
      level: "Journeyman",
      hourlyRate: 45,
      burdenRate: 1.35,
      totalRate: 60.75
    },
    {
      trade: "HVAC Technician",
      level: "Apprentice",
      hourlyRate: 28,
      burdenRate: 1.35,
      totalRate: 37.80
    },
    {
      trade: "Electrician",
      level: "Journeyman",
      hourlyRate: 52,
      burdenRate: 1.40,
      totalRate: 72.80
    },
    {
      trade: "Plumber",
      level: "Journeyman",
      hourlyRate: 48,
      burdenRate: 1.38,
      totalRate: 66.24
    },
    {
      trade: "Sheet Metal Worker",
      level: "Journeyman",
      hourlyRate: 42,
      burdenRate: 1.35,
      totalRate: 56.70
    },
    {
      trade: "General Laborer",
      level: "Entry",
      hourlyRate: 22,
      burdenRate: 1.30,
      totalRate: 28.60
    }
  ],
  "USA-Southeast": [
    {
      trade: "HVAC Technician",
      level: "Journeyman",
      hourlyRate: 38,
      burdenRate: 1.32,
      totalRate: 50.16
    },
    {
      trade: "HVAC Technician",
      level: "Apprentice",
      hourlyRate: 24,
      burdenRate: 1.32,
      totalRate: 31.68
    },
    {
      trade: "Electrician",
      level: "Journeyman",
      hourlyRate: 44,
      burdenRate: 1.35,
      totalRate: 59.40
    },
    {
      trade: "Plumber",
      level: "Journeyman",
      hourlyRate: 40,
      burdenRate: 1.35,
      totalRate: 54.00
    },
    {
      trade: "Sheet Metal Worker",
      level: "Journeyman",
      hourlyRate: 36,
      burdenRate: 1.32,
      totalRate: 47.52
    },
    {
      trade: "General Laborer",
      level: "Entry",
      hourlyRate: 18,
      burdenRate: 1.28,
      totalRate: 23.04
    }
  ]
};

// Regional cost factors
export const regionalFactors: Record<string, Regional> = {
  "NEW_YORK": {
    region: "USA-Northeast",
    state: "New York",
    city: "New York City",
    costIndex: 1.45,
    laborRates: laborRates["USA-Northeast"],
    permitCosts: {
      "hvac_permit": 2500,
      "electrical_permit": 1200,
      "plumbing_permit": 800,
      "building_permit": 3500
    },
    taxRate: 0.085
  },
  "ATLANTA": {
    region: "USA-Southeast",
    state: "Georgia",
    city: "Atlanta",
    costIndex: 0.92,
    laborRates: laborRates["USA-Southeast"],
    permitCosts: {
      "hvac_permit": 1200,
      "electrical_permit": 600,
      "plumbing_permit": 400,
      "building_permit": 1800
    },
    taxRate: 0.075
  },
  "CHICAGO": {
    region: "USA-Midwest",
    state: "Illinois",
    city: "Chicago",
    costIndex: 1.15,
    laborRates: laborRates["USA-Northeast"],
    permitCosts: {
      "hvac_permit": 1800,
      "electrical_permit": 900,
      "plumbing_permit": 600,
      "building_permit": 2500
    },
    taxRate: 0.095
  }
};

// Material cost database
export const materialCosts: Record<string, number> = {
  // Ductwork (per sq ft)
  "galvanized_ductwork": 12.50,
  "stainless_ductwork": 18.75,
  "fiberglass_ductwork": 8.25,
  "flexible_ductwork": 6.50,
  
  // Insulation (per sq ft)
  "duct_insulation_2in": 2.25,
  "duct_insulation_4in": 3.50,
  "pipe_insulation_1in": 3.80,
  "pipe_insulation_2in": 5.20,
  
  // Piping (per linear foot)
  "copper_pipe_1in": 8.50,
  "copper_pipe_2in": 15.20,
  "copper_pipe_4in": 28.75,
  "steel_pipe_2in": 12.40,
  "steel_pipe_4in": 22.80,
  "pex_pipe_1in": 2.85,
  
  // Electrical (per linear foot)
  "conduit_1in": 4.25,
  "conduit_2in": 7.50,
  "wire_12awg": 1.25,
  "wire_10awg": 1.85,
  "control_cable": 2.40,
  
  // Fittings and accessories
  "duct_fitting_standard": 25.00,
  "duct_fitting_transition": 45.00,
  "pipe_fitting_standard": 15.00,
  "valve_ball_2in": 85.00,
  "valve_ball_4in": 165.00,
  "damper_manual_12in": 125.00,
  "damper_motorized_12in": 285.00,
  
  // Controls
  "thermostat_programmable": 185.00,
  "thermostat_smart": 285.00,
  "sensor_temperature": 85.00,
  "sensor_humidity": 125.00,
  "actuator_damper": 225.00,
  "actuator_valve": 185.00,
  "control_panel": 1250.00,
  
  // Support and mounting
  "duct_hanger": 8.50,
  "pipe_hanger": 12.25,
  "vibration_isolator": 45.00,
  "equipment_pad": 125.00,
  "curb_adapter": 185.00
};

// Installation labor hours database
export const laborHours: Record<string, number> = {
  // Equipment installation (hours per unit)
  "chiller_installation": 24,
  "ahu_installation": 16,
  "heat_pump_installation": 8,
  "vrf_installation": 12,
  "boiler_installation": 20,
  "cooling_tower_installation": 18,
  
  // Ductwork (hours per 100 sq ft)
  "ductwork_fabrication": 8,
  "ductwork_installation": 12,
  "ductwork_insulation": 4,
  
  // Piping (hours per 100 linear feet)
  "piping_installation": 16,
  "piping_insulation": 6,
  "piping_testing": 4,
  
  // Electrical (hours per 100 linear feet)
  "conduit_installation": 8,
  "wire_pulling": 6,
  "control_wiring": 12,
  
  // Controls and commissioning
  "controls_programming": 16,
  "system_commissioning": 24,
  "testing_balancing": 32,
  
  // Startup and training
  "equipment_startup": 8,
  "operator_training": 4
};

// Cost calculation functions
export function calculateEquipmentCosts(
  equipment: any[],
  markupPercentage: number = 15
): CostItem[] {
  return equipment.map(eq => ({
    id: eq.id,
    name: eq.name,
    category: "Equipment",
    subcategory: eq.category,
    unit: "each",
    unitCost: eq.price,
    quantity: eq.quantity || 1,
    totalCost: eq.price * (eq.quantity || 1) * (1 + markupPercentage / 100),
    markupPercentage,
    description: `${eq.manufacturer} ${eq.model}`,
    vendor: eq.manufacturer
  }));
}

export function calculateMaterialCosts(
  requirements: Record<string, number>,
  region: string = "ATLANTA",
  markupPercentage: number = 20
): CostItem[] {
  const regional = regionalFactors[region];
  const costIndex = regional?.costIndex || 1.0;
  
  return Object.entries(requirements).map(([material, quantity]) => {
    const baseCost = materialCosts[material] || 0;
    const adjustedCost = baseCost * costIndex;
    const totalCost = adjustedCost * quantity * (1 + markupPercentage / 100);
    
    return {
      id: material,
      name: material.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      category: "Materials",
      subcategory: getMaterialSubcategory(material),
      unit: getMaterialUnit(material),
      unitCost: adjustedCost,
      quantity,
      totalCost,
      materialCost: adjustedCost * quantity,
      markupPercentage,
      description: `Regional cost index: ${costIndex}`
    };
  });
}

export function calculateLaborCosts(
  laborRequirements: Record<string, { trade: string; hours: number }>,
  region: string = "ATLANTA"
): CostItem[] {
  const regional = regionalFactors[region];
  const rates = regional?.laborRates || laborRates["USA-Southeast"];
  
  return Object.entries(laborRequirements).map(([task, { trade, hours }]) => {
    const laborRate = rates.find(r => r.trade === trade);
    const hourlyRate = laborRate?.totalRate || 50; // Default rate
    const totalCost = hours * hourlyRate;
    
    return {
      id: task,
      name: task.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      category: "Labor",
      subcategory: trade,
      unit: "hours",
      unitCost: hourlyRate,
      quantity: hours,
      totalCost,
      laborHours: hours,
      laborRate: hourlyRate,
      laborCost: totalCost,
      description: `${trade} - ${laborRate?.level || 'Standard'} rate`
    };
  });
}

export function calculatePermitCosts(
  permitTypes: string[],
  region: string = "ATLANTA"
): CostItem[] {
  const regional = regionalFactors[region];
  const permits = regional?.permitCosts || {};
  
  return permitTypes.map(permitType => {
    const cost = permits[permitType] || 500; // Default permit cost
    
    return {
      id: permitType,
      name: permitType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      category: "Permits",
      subcategory: "Government Fees",
      unit: "each",
      unitCost: cost,
      quantity: 1,
      totalCost: cost,
      description: `${regional?.city || 'Local'} permit fee`
    };
  });
}

export function calculateProjectCosts(
  equipment: any[],
  materialRequirements: Record<string, number>,
  laborRequirements: Record<string, { trade: string; hours: number }>,
  permitTypes: string[],
  options: {
    region?: string;
    equipmentMarkup?: number;
    materialMarkup?: number;
    contingencyPercent?: number;
    projectArea?: number;
    totalCapacity?: number;
  } = {}
): ProjectCosts {
  const {
    region = "ATLANTA",
    equipmentMarkup = 15,
    materialMarkup = 20,
    contingencyPercent = 10,
    projectArea = 1000,
    totalCapacity = 100
  } = options;

  const regional = regionalFactors[region];
  
  // Calculate each cost category
  const equipmentCosts = calculateEquipmentCosts(equipment, equipmentMarkup);
  const materialCosts = calculateMaterialCosts(materialRequirements, region, materialMarkup);
  const laborCosts = calculateLaborCosts(laborRequirements, region);
  const permitCosts = calculatePermitCosts(permitTypes, region);
  const otherCosts: CostItem[] = [];

  // Calculate totals
  const equipmentTotal = equipmentCosts.reduce((sum, item) => sum + item.totalCost, 0);
  const materialTotal = materialCosts.reduce((sum, item) => sum + item.totalCost, 0);
  const laborTotal = laborCosts.reduce((sum, item) => sum + item.totalCost, 0);
  const permitTotal = permitCosts.reduce((sum, item) => sum + item.totalCost, 0);
  const otherTotal = otherCosts.reduce((sum, item) => sum + item.totalCost, 0);
  
  const subtotal = equipmentTotal + materialTotal + laborTotal + permitTotal + otherTotal;
  const contingency = subtotal * (contingencyPercent / 100);
  const tax = (subtotal + contingency) * (regional?.taxRate || 0.075);
  const total = subtotal + contingency + tax;

  const summary: CostSummary = {
    subtotal,
    laborTotal,
    materialTotal,
    equipmentTotal,
    markup: (equipmentTotal * equipmentMarkup / 100) + (materialTotal * materialMarkup / 100),
    tax,
    contingency,
    total,
    costPerSqft: total / projectArea,
    costPerTon: total / (totalCapacity / 3.517) // Convert kW to tons
  };

  return {
    equipment: equipmentCosts,
    materials: materialCosts,
    labor: laborCosts,
    permits: permitCosts,
    other: otherCosts,
    summary
  };
}

// Helper functions
function getMaterialSubcategory(material: string): string {
  if (material.includes('ductwork')) return 'Ductwork';
  if (material.includes('insulation')) return 'Insulation';
  if (material.includes('pipe')) return 'Piping';
  if (material.includes('conduit') || material.includes('wire')) return 'Electrical';
  if (material.includes('fitting')) return 'Fittings';
  if (material.includes('valve') || material.includes('damper')) return 'Controls';
  if (material.includes('hanger') || material.includes('support')) return 'Support';
  return 'General';
}

function getMaterialUnit(material: string): string {
  if (material.includes('ductwork') || material.includes('insulation')) return 'sq ft';
  if (material.includes('pipe') || material.includes('conduit') || material.includes('wire')) return 'linear ft';
  return 'each';
}

// Estimate material requirements based on project parameters
export function estimateMaterialRequirements(
  projectArea: number,
  buildingHeight: number,
  equipmentCount: number,
  systemType: string = "standard"
): Record<string, number> {
  const ductworkArea = projectArea * 0.15; // 15% of floor area for ductwork
  const pipingLength = projectArea * 0.08; // Linear feet of piping
  const insulationArea = ductworkArea + (pipingLength * 3.14 * 0.5); // Approximate pipe surface area
  
  return {
    galvanized_ductwork: ductworkArea * 0.7,
    flexible_ductwork: ductworkArea * 0.3,
    duct_insulation_2in: ductworkArea,
    copper_pipe_2in: pipingLength * 0.6,
    steel_pipe_4in: pipingLength * 0.4,
    pipe_insulation_1in: pipingLength,
    conduit_1in: projectArea * 0.02,
    wire_12awg: projectArea * 0.05,
    control_cable: projectArea * 0.01,
    duct_fitting_standard: Math.ceil(ductworkArea / 50),
    pipe_fitting_standard: Math.ceil(pipingLength / 25),
    thermostat_programmable: Math.ceil(projectArea / 500),
    duct_hanger: Math.ceil(ductworkArea / 10),
    pipe_hanger: Math.ceil(pipingLength / 8),
    equipment_pad: equipmentCount
  };
}

// Estimate labor requirements based on project parameters
export function estimateLaborRequirements(
  projectArea: number,
  equipmentCount: number,
  systemComplexity: 'simple' | 'standard' | 'complex' = 'standard'
): Record<string, { trade: string; hours: number }> {
  const complexityMultiplier = systemComplexity === 'simple' ? 0.8 : 
                              systemComplexity === 'complex' ? 1.4 : 1.0;
  
  const baseHours = projectArea * 0.02 * complexityMultiplier;
  
  return {
    equipment_installation: {
      trade: "HVAC Technician",
      hours: equipmentCount * 16 * complexityMultiplier
    },
    ductwork_installation: {
      trade: "Sheet Metal Worker", 
      hours: baseHours * 8
    },
    piping_installation: {
      trade: "Plumber",
      hours: baseHours * 6
    },
    electrical_installation: {
      trade: "Electrician",
      hours: baseHours * 4
    },
    controls_programming: {
      trade: "HVAC Technician",
      hours: equipmentCount * 8 * complexityMultiplier
    },
    system_commissioning: {
      trade: "HVAC Technician",
      hours: equipmentCount * 12 * complexityMultiplier
    },
    testing_balancing: {
      trade: "HVAC Technician",
      hours: baseHours * 2
    }
  };
}

// Export template cost breakdowns for common project types
export const projectTemplates = {
  "small_office": {
    area: 2500,
    equipment: 2,
    complexity: "simple" as const,
    permits: ["hvac_permit", "electrical_permit"]
  },
  "medium_commercial": {
    area: 10000,
    equipment: 4,
    complexity: "standard" as const,
    permits: ["hvac_permit", "electrical_permit", "building_permit"]
  },
  "large_industrial": {
    area: 50000,
    equipment: 12,
    complexity: "complex" as const,
    permits: ["hvac_permit", "electrical_permit", "plumbing_permit", "building_permit"]
  }
};
