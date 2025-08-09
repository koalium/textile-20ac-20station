export interface Equipment {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  manufacturer: string;
  model: string;
  specifications: Record<string, any>;
  price: number;
  energyRating: string;
  efficiency: number;
  warranty: number;
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  weight: number;
  features: string[];
  certifications: string[];
  applications: string[];
  image?: string;
}

export interface ChillerEquipment extends Equipment {
  specifications: {
    coolingCapacity: number; // kW
    heatingCapacity?: number; // kW
    powerInput: number; // kW
    cop: number; // Coefficient of Performance
    eer: number; // Energy Efficiency Ratio
    refrigerant: string;
    waterFlowRate: number; // L/s
    operatingRange: {
      minTemp: number;
      maxTemp: number;
    };
    soundLevel: number; // dB
  };
}

export interface AHUEquipment extends Equipment {
  specifications: {
    airflowCapacity: number; // CFM
    staticPressure: number; // Pa
    motorPower: number; // kW
    filterType: string;
    heatingCoilType?: string;
    coolingCoilType?: string;
    humidifierType?: string;
    heatRecovery: boolean;
    soundLevel: number; // dB
  };
}

export interface HeatPumpEquipment extends Equipment {
  specifications: {
    heatingCapacity: number; // kW
    coolingCapacity: number; // kW
    powerInput: number; // kW
    cop: number;
    seer: number; // Seasonal Energy Efficiency Ratio
    hspf: number; // Heating Seasonal Performance Factor
    refrigerant: string;
    operatingRange: {
      minTemp: number;
      maxTemp: number;
    };
    defrostSystem: string;
    soundLevel: number; // dB
  };
}

export interface VRFEquipment extends Equipment {
  specifications: {
    capacity: number; // kW
    powerInput: number; // kW
    cop: number;
    eer: number;
    refrigerant: string;
    indoorUnits: number;
    pipingLength: number; // m
    elevationDifference: number; // m
    soundLevel: number; // dB
  };
}

// Comprehensive equipment database
export const hvacEquipment: Record<string, Equipment> = {
  // Chillers
  "carrier-30xa-100": {
    id: "carrier-30xa-100",
    name: "30XA Air-Cooled Screw Chiller",
    category: "Chillers",
    subcategory: "Air-Cooled",
    manufacturer: "Carrier",
    model: "30XA-100",
    specifications: {
      coolingCapacity: 350,
      powerInput: 120,
      cop: 2.9,
      eer: 10.5,
      refrigerant: "R-134a",
      waterFlowRate: 60,
      operatingRange: { minTemp: -10, maxTemp: 46 },
      soundLevel: 82
    },
    price: 85000,
    energyRating: "ENERGY STAR",
    efficiency: 92,
    warranty: 5,
    dimensions: { width: 2400, height: 2100, depth: 6000 },
    weight: 3200,
    features: [
      "Variable speed drive",
      "Advanced control system",
      "Remote monitoring",
      "Automatic staging",
      "Fault diagnostics"
    ],
    certifications: ["AHRI", "ENERGY STAR", "CE"],
    applications: ["Commercial buildings", "Hospitals", "Data centers"]
  },

  "trane-cgam-150": {
    id: "trane-cgam-150",
    name: "CGAM Water-Cooled Centrifugal Chiller",
    category: "Chillers",
    subcategory: "Water-Cooled",
    manufacturer: "Trane",
    model: "CGAM-150",
    specifications: {
      coolingCapacity: 520,
      powerInput: 145,
      cop: 3.6,
      eer: 12.8,
      refrigerant: "R-134a",
      waterFlowRate: 90,
      operatingRange: { minTemp: 4, maxTemp: 40 },
      soundLevel: 78
    },
    price: 120000,
    energyRating: "ENERGY STAR",
    efficiency: 96,
    warranty: 5,
    dimensions: { width: 1800, height: 2300, depth: 4200 },
    weight: 2800,
    features: [
      "Magnetic bearing compressor",
      "Variable frequency drive",
      "Advanced diagnostics",
      "Remote connectivity",
      "Oil-free operation"
    ],
    certifications: ["AHRI", "ENERGY STAR", "ASHRAE"],
    applications: ["Large commercial", "Industrial", "District cooling"]
  },

  // Air Handling Units
  "daikin-ahu-2000": {
    id: "daikin-ahu-2000",
    name: "Modular Air Handling Unit",
    category: "Air Handling Units",
    subcategory: "Modular",
    manufacturer: "Daikin",
    model: "AHU-2000",
    specifications: {
      airflowCapacity: 2000,
      staticPressure: 800,
      motorPower: 5.5,
      filterType: "HEPA",
      heatingCoilType: "Hot water",
      coolingCoilType: "Chilled water",
      humidifierType: "Steam",
      heatRecovery: true,
      soundLevel: 65
    },
    price: 35000,
    energyRating: "ErP 2018",
    efficiency: 88,
    warranty: 3,
    dimensions: { width: 1200, height: 1800, depth: 4000 },
    weight: 850,
    features: [
      "Heat recovery wheel",
      "Variable air volume",
      "Direct digital control",
      "Energy efficient EC fans",
      "Hygienic design"
    ],
    certifications: ["Eurovent", "ErP", "ISO 14001"],
    applications: ["Office buildings", "Hospitals", "Clean rooms"]
  },

  "york-ahu-3500": {
    id: "york-ahu-3500",
    name: "Custom Air Handler",
    category: "Air Handling Units",
    subcategory: "Custom",
    manufacturer: "York",
    model: "CAH-3500",
    specifications: {
      airflowCapacity: 3500,
      staticPressure: 1200,
      motorPower: 8.2,
      filterType: "Bag filter",
      heatingCoilType: "Electric",
      coolingCoilType: "DX",
      heatRecovery: false,
      soundLevel: 72
    },
    price: 28000,
    energyRating: "Standard",
    efficiency: 85,
    warranty: 2,
    dimensions: { width: 1500, height: 2000, depth: 3500 },
    weight: 1200,
    features: [
      "Stainless steel construction",
      "Variable frequency drive",
      "Thermal break",
      "Access doors",
      "Drain pan"
    ],
    certifications: ["AHRI", "UL"],
    applications: ["Industrial", "Manufacturing", "Warehouses"]
  },

  // Heat Pumps
  "mitsubishi-vrf-city": {
    id: "mitsubishi-vrf-city",
    name: "City Multi VRF System",
    category: "Heat Pumps",
    subcategory: "VRF",
    manufacturer: "Mitsubishi Electric",
    model: "PURY-P450",
    specifications: {
      heatingCapacity: 50,
      coolingCapacity: 45,
      powerInput: 12.8,
      cop: 3.9,
      seer: 16.5,
      hspf: 9.2,
      refrigerant: "R-410A",
      operatingRange: { minTemp: -20, maxTemp: 43 },
      defrostSystem: "Hot gas",
      soundLevel: 58
    },
    price: 45000,
    energyRating: "ENERGY STAR",
    efficiency: 94,
    warranty: 5,
    dimensions: { width: 950, height: 1680, depth: 765 },
    weight: 185,
    features: [
      "Inverter technology",
      "Individual zone control",
      "Heat recovery",
      "Advanced filtration",
      "Quiet operation"
    ],
    certifications: ["AHRI", "ENERGY STAR", "CEE"],
    applications: ["Multi-zone buildings", "Hotels", "Apartments"]
  },

  "carrier-heat-pump-25": {
    id: "carrier-heat-pump-25",
    name: "Aquazone Heat Pump",
    category: "Heat Pumps",
    subcategory: "Water Source",
    manufacturer: "Carrier",
    model: "50PSW025",
    specifications: {
      heatingCapacity: 25,
      coolingCapacity: 22,
      powerInput: 6.8,
      cop: 3.7,
      seer: 14.2,
      hspf: 8.5,
      refrigerant: "R-410A",
      operatingRange: { minTemp: -15, maxTemp: 50 },
      defrostSystem: "Reverse cycle",
      soundLevel: 52
    },
    price: 18000,
    energyRating: "ENERGY STAR",
    efficiency: 91,
    warranty: 4,
    dimensions: { width: 660, height: 1220, depth: 660 },
    weight: 95,
    features: [
      "Ground source compatible",
      "Variable speed compressor",
      "Low ambient operation",
      "Compact design",
      "Digital controls"
    ],
    certifications: ["AHRI", "ENERGY STAR", "WaterSense"],
    applications: ["Residential", "Small commercial", "Geothermal systems"]
  },

  // Ventilation Equipment
  "systemair-axc-560": {
    id: "systemair-axc-560",
    name: "AXC Axial Fan",
    category: "Ventilation",
    subcategory: "Axial Fans",
    manufacturer: "Systemair",
    model: "AXC-560",
    specifications: {
      airflowCapacity: 15000,
      staticPressure: 450,
      motorPower: 3.0,
      efficiency: 78,
      soundLevel: 68
    },
    price: 8500,
    energyRating: "IE3",
    efficiency: 78,
    warranty: 2,
    dimensions: { width: 560, height: 560, depth: 350 },
    weight: 45,
    features: [
      "Aluminum impeller",
      "EC motor available",
      "Weather protection",
      "Vibration dampers",
      "Speed control"
    ],
    certifications: ["CE", "ErP", "ISO 9001"],
    applications: ["Industrial ventilation", "Parking garages", "Tunnels"]
  },

  "greenheck-centrifugal-18": {
    id: "greenheck-centrifugal-18",
    name: "Centrifugal Exhaust Fan",
    category: "Ventilation",
    subcategory: "Centrifugal Fans",
    manufacturer: "Greenheck",
    model: "G-18",
    specifications: {
      airflowCapacity: 8500,
      staticPressure: 1250,
      motorPower: 7.5,
      efficiency: 82,
      soundLevel: 75
    },
    price: 12000,
    energyRating: "NEMA Premium",
    efficiency: 82,
    warranty: 3,
    dimensions: { width: 900, height: 800, depth: 1200 },
    weight: 180,
    features: [
      "Backward curved blades",
      "Heavy duty construction",
      "Corrosion resistant",
      "Seismic certification",
      "Variable speed drives"
    ],
    certifications: ["AMCA", "UL", "AHRI"],
    applications: ["Industrial exhaust", "Laboratory fume", "Kitchen exhaust"]
  }
};

// Equipment categories and filters
export const equipmentCategories = {
  "Chillers": ["Air-Cooled", "Water-Cooled", "Absorption"],
  "Air Handling Units": ["Modular", "Custom", "Packaged"],
  "Heat Pumps": ["Air Source", "Water Source", "VRF", "Geothermal"],
  "Ventilation": ["Axial Fans", "Centrifugal Fans", "Inline Fans", "Roof Fans"],
  "Boilers": ["Gas", "Electric", "Oil", "Biomass"],
  "Cooling Towers": ["Open Circuit", "Closed Circuit", "Evaporative"],
  "Controls": ["Building Automation", "Thermostats", "Sensors", "Actuators"]
};

export const manufacturers = [
  "Carrier", "Trane", "Daikin", "York", "Mitsubishi Electric",
  "LG", "Samsung", "Fujitsu", "Panasonic", "Hitachi",
  "Johnson Controls", "Honeywell", "Siemens", "Schneider Electric",
  "Greenheck", "Systemair", "Fantech", "Soler & Palau"
];

export const energyRatings = [
  "ENERGY STAR", "ErP 2018", "SEER 16+", "HSPF 9+", 
  "NEMA Premium", "IE3", "IE4", "Standard"
];

// Helper functions
export function getEquipmentByCategory(category: string): Equipment[] {
  return Object.values(hvacEquipment).filter(eq => eq.category === category);
}

export function getEquipmentByManufacturer(manufacturer: string): Equipment[] {
  return Object.values(hvacEquipment).filter(eq => eq.manufacturer === manufacturer);
}

export function searchEquipment(query: string): Equipment[] {
  const searchTerms = query.toLowerCase().split(' ');
  return Object.values(hvacEquipment).filter(eq => 
    searchTerms.every(term => 
      eq.name.toLowerCase().includes(term) ||
      eq.model.toLowerCase().includes(term) ||
      eq.manufacturer.toLowerCase().includes(term) ||
      eq.features.some(feature => feature.toLowerCase().includes(term))
    )
  );
}

export function filterEquipmentBySpecs(
  category: string,
  filters: Record<string, any>
): Equipment[] {
  const categoryEquipment = getEquipmentByCategory(category);
  
  return categoryEquipment.filter(eq => {
    return Object.entries(filters).every(([key, value]) => {
      if (value === null || value === undefined || value === '') return true;
      
      const specValue = eq.specifications[key];
      if (typeof value === 'number') {
        return specValue >= value;
      }
      if (typeof value === 'string') {
        return specValue?.toString().toLowerCase().includes(value.toLowerCase());
      }
      return true;
    });
  });
}

export function calculateEquipmentScore(
  equipment: Equipment,
  requirements: Record<string, any>
): number {
  let score = 0;
  let totalCriteria = 0;

  // Energy efficiency (30% weight)
  if (equipment.efficiency) {
    score += (equipment.efficiency / 100) * 30;
    totalCriteria += 30;
  }

  // Cost effectiveness (25% weight)
  if (requirements.maxBudget && equipment.price) {
    const costRatio = Math.min(requirements.maxBudget / equipment.price, 1);
    score += costRatio * 25;
    totalCriteria += 25;
  }

  // Capacity match (25% weight)
  if (requirements.capacity && equipment.specifications.coolingCapacity) {
    const capacityRatio = Math.min(
      equipment.specifications.coolingCapacity / requirements.capacity, 1
    );
    score += capacityRatio * 25;
    totalCriteria += 25;
  }

  // Warranty (10% weight)
  if (equipment.warranty) {
    score += Math.min(equipment.warranty / 5, 1) * 10;
    totalCriteria += 10;
  }

  // Energy rating (10% weight)
  const ratingScore = equipment.energyRating === "ENERGY STAR" ? 10 : 
                     equipment.energyRating === "ErP 2018" ? 8 : 5;
  score += ratingScore;
  totalCriteria += 10;

  return totalCriteria > 0 ? (score / totalCriteria) * 100 : 0;
}
