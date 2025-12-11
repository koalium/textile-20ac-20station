// Technical drawings and BOM data extracted from HVAC system drawings
export interface TechnicalDrawing {
  id: string;
  title: string;
  dwgNumber: string;
  sheet: string;
  scale: string;
  description: string;
  sections: DrawingSection[];
  bomItems: BOMItem[];
}

export interface DrawingSection {
  id: string;
  name: string;
  sectionMarker: string;
  scale: string;
  description: string;
  details: SectionDetail[];
}

export interface SectionDetail {
  id: string;
  marker: string;
  description: string;
  dimensions: string;
  material?: string;
  notes?: string;
}

export interface BOMItem {
  id: string;
  itemNumber: number;
  description: string;
  arabicDescription?: string;
  specification: string;
  unit: string;
  quantity: number;
  location: string;
  category: BOMCategory;
  subCategory?: string;
  unitCost?: number;
  totalCost?: number;
  supplier?: string;
  partNumber?: string;
  drawingReference?: string;
  notes?: string;
}

export type BOMCategory =
  | "ducts_collector"
  | "fans_motors"
  | "rotation_controls"
  | "dampers"
  | "air_baffles"
  | "heating_controls"
  | "pumps"
  | "collectors"
  | "electrical_control"
  | "doors"
  | "eliminators"
  | "pipes_fittings"
  | "miscellaneous";

// HVAC System Technical Drawings Database
export const technicalDrawings: TechnicalDrawing[] = [
  {
    id: "hvac-main-assembly",
    title: "Hall Main Assembly",
    dwgNumber: "10368-AC System Building-05",
    sheet: "1 OF 20",
    scale: "1:100",
    description:
      "Main assembly drawing showing AC-01, AC-02, AC-03, AC-04 units and fiber store",
    sections: [
      {
        id: "main-isometric",
        name: "Main Isometric View",
        sectionMarker: "MAIN",
        scale: "1:100",
        description: "Complete HVAC system layout with 4 AC units",
        details: [
          {
            id: "ac-01",
            marker: "AC-01",
            description: "Air Conditioning Unit 1",
            dimensions: "24000×10300×8485",
            material: "Galvanized steel construction",
          },
          {
            id: "ac-02",
            marker: "AC-02",
            description: "Air Conditioning Unit 2",
            dimensions: "24000×10300×8485",
            material: "Galvanized steel construction",
          },
          {
            id: "ac-03",
            marker: "AC-03",
            description: "Air Conditioning Unit 3 (Mirrored)",
            dimensions: "22200×10300×8525",
            material: "Galvanized steel construction",
          },
          {
            id: "ac-04",
            marker: "AC-04",
            description: "Air Conditioning Unit 4",
            dimensions: "22200×10300×8525",
            material: "Galvanized steel construction",
          },
          {
            id: "fiber-store",
            marker: "FIBER STORE",
            description: "Fiber storage area with preparation section",
            dimensions: "9000×7000",
            material: "Sectioned storage layout",
          },
        ],
      },
    ],
    bomItems: [],
  },
  {
    id: "upper-ducts-plan",
    title: "Upper Ducts (Plan View)",
    dwgNumber: "10368-AC System Building-01",
    sheet: "2 OF 20",
    scale: "1:200",
    description: "Plan view of upper ductwork distribution system",
    sections: [
      {
        id: "duct-layout",
        name: "Duct Distribution Layout",
        sectionMarker: "PLAN",
        scale: "1:200",
        description: "Typical duct arrangement for zones 1-16",
        details: [
          {
            id: "supply-ducts",
            marker: "SUPPLY",
            description: "Supply ductwork distribution",
            dimensions:
              "Various diameters: Ø1400, Ø1250, Ø1100, Ø1000, Ø900, Ø750, Ø650, Ø600, Ø400",
            material: "Galvanized steel circular ducts",
          },
          {
            id: "return-ducts",
            marker: "RETURN",
            description: "Return ductwork collection",
            dimensions: "Rectangular sections: 9750×15524×8500",
            material: "Galvanized steel rectangular ducts",
          },
        ],
      },
    ],
    bomItems: [],
  },
];

// Comprehensive BOM data extracted from technical drawings
export const hvacSystemBOM: BOMItem[] = [
  // AC Units 1-4 (Stations)
  {
    id: "ac-station-1",
    itemNumber: 1,
    description: "AC Station 1",
    arabicDescription: "دستگاه کولری 1",
    specification:
      "Complete air conditioning unit with fans, motors, dampers, filters",
    unit: "set",
    quantity: 1,
    location: "Station 1",
    category: "fans_motors",
    unitCost: 125000,
    totalCost: 125000,
    drawingReference: "AC-01",
    notes: "Main cooling unit with integrated controls",
  },
  {
    id: "ac-station-2",
    itemNumber: 2,
    description: "AC Station 2",
    arabicDescription: "دستگاه کولری 2",
    specification:
      "Complete air conditioning unit with fans, motors, dampers, filters",
    unit: "set",
    quantity: 1,
    location: "Station 2",
    category: "fans_motors",
    unitCost: 125000,
    totalCost: 125000,
    drawingReference: "AC-02",
    notes: "Main cooling unit with integrated controls",
  },
  {
    id: "ac-station-3",
    itemNumber: 3,
    description: "AC Station 3 (Mirrored)",
    arabicDescription: "دستگاه کولری 3",
    specification: "Complete air conditioning unit - mirrored configuration",
    unit: "set",
    quantity: 1,
    location: "Station 3",
    category: "fans_motors",
    unitCost: 125000,
    totalCost: 125000,
    drawingReference: "AC-03",
    notes: "Mirrored layout for space optimization",
  },
  {
    id: "ac-station-4",
    itemNumber: 4,
    description: "AC Station 4",
    arabicDescription: "دستگاه کولری 4",
    specification:
      "Complete air conditioning unit matching AC-03 configuration",
    unit: "set",
    quantity: 1,
    location: "Station 4",
    category: "fans_motors",
    unitCost: 125000,
    totalCost: 125000,
    drawingReference: "AC-04",
    notes: "Final cooling unit in sequence",
  },

  // Fans and Motors
  {
    id: "centrifugal-fans",
    itemNumber: 5,
    description: "Centrifugal Fan Assembly",
    arabicDescription: "فن حلزونی",
    specification: "B410-1120-22deg, 22kW-1500 rpm motor",
    unit: "pcs",
    quantity: 16,
    location: "All AC Units",
    category: "fans_motors",
    subCategory: "centrifugal_fans",
    unitCost: 8500,
    totalCost: 136000,
    partNumber: "B410-1120-22deg",
    notes: "Main supply and return fans",
  },
  {
    id: "return-fans",
    itemNumber: 6,
    description: "Return Fan Assembly",
    arabicDescription: "فن برگشت",
    specification: "B410-1120-19deg, 30kW-1500 rpm motor",
    unit: "pcs",
    quantity: 16,
    location: "All AC Units",
    category: "fans_motors",
    subCategory: "return_fans",
    unitCost: 9500,
    totalCost: 152000,
    partNumber: "B410-1120-19deg",
    notes: "Return air handling fans",
  },
  {
    id: "exhaust-fans",
    itemNumber: 7,
    description: "Exhaust Fan with Dampers",
    arabicDescription: "فن ارزاست",
    specification: "Ø1120 exhaust fan with 2 dampers",
    unit: "pcs",
    quantity: 16,
    location: "All AC Units",
    category: "fans_motors",
    subCategory: "exhaust_fans",
    unitCost: 5500,
    totalCost: 88000,
    notes: "Exhaust air with integrated damper control",
  },

  // Rotary Controls and Dampers
  {
    id: "rotary-dampers",
    itemNumber: 8,
    description: "Rotary Air Damper Assembly",
    arabicDescription: "دمپر هوای تازه",
    specification: "1520×2584(W×H), 24N.m-90 deg.-0-10 VDC-24V motor",
    unit: "pcs",
    quantity: 12,
    location: "AC Units 1-4",
    category: "rotation_controls",
    subCategory: "fresh_air_dampers",
    unitCost: 2800,
    totalCost: 33600,
    notes: "3 sets per AC unit for fresh air control",
  },
  {
    id: "return-dampers",
    itemNumber: 9,
    description: "Return Air Damper",
    arabicDescription: "دمپر هوای برگشت",
    specification: "1520×2584(W×H), 24N.m-90 deg.-0-10 VDC-24V motor",
    unit: "pcs",
    quantity: 12,
    location: "AC Units 1-4",
    category: "rotation_controls",
    subCategory: "return_dampers",
    unitCost: 2800,
    totalCost: 33600,
    notes: "3 sets per AC unit for return air control",
  },
  {
    id: "exhaust-dampers",
    itemNumber: 10,
    description: "Exhaust Air Damper",
    arabicDescription: "دمپر هوای اگزاست",
    specification: "1520×2584(W×H), 24N.m-90 deg.-0-10 VDC-24V motor",
    unit: "pcs",
    quantity: 12,
    location: "AC Units 1-4",
    category: "rotation_controls",
    subCategory: "exhaust_dampers",
    unitCost: 2800,
    totalCost: 33600,
    notes: "3 sets per AC unit for exhaust control",
  },

  // Air Baffles and Flow Control
  {
    id: "air-baffles",
    itemNumber: 11,
    description: "Air Baffle Assembly",
    arabicDescription: "ایربافل",
    specification: "3344×3000(W×H) frame with louvers",
    unit: "pcs",
    quantity: 8,
    location: "AC Units 1-4",
    category: "air_baffles",
    unitCost: 1250,
    totalCost: 10000,
    notes: "2 sets per AC unit for air distribution",
  },
  {
    id: "opening-baffles",
    itemNumber: 12,
    description: "Opening Air Baffle",
    arabicDescription: "ایربافل باز شو",
    specification: "3344×3000(W×H) with opening mechanism",
    unit: "pcs",
    quantity: 8,
    location: "AC Units 1-4",
    category: "air_baffles",
    unitCost: 1450,
    totalCost: 11600,
    notes: "Adjustable baffles for maintenance access",
  },

  // Heating and Cooling Controls
  {
    id: "heating-coils",
    itemNumber: 13,
    description: "Heating Coil Assembly",
    arabicDescription: "کو��ل گرمایش",
    specification: '2way steam valve 2" with external control',
    unit: "pcs",
    quantity: 4,
    location: "AC Units 1-4",
    category: "heating_controls",
    unitCost: 4500,
    totalCost: 18000,
    notes: "Steam heating coils with valve control",
  },
  {
    id: "filter-assemblies",
    itemNumber: 14,
    description: "Filter Assembly Set",
    arabicDescription: "فیلتر گرمایش",
    specification: "1520×2584(W×H) multi-stage filtration",
    unit: "set",
    quantity: 8,
    location: "AC Units 1-4",
    category: "heating_controls",
    subCategory: "filtration",
    unitCost: 1850,
    totalCost: 14800,
    notes: "2 sets per AC unit",
  },

  // Pumps and Water Systems
  {
    id: "circulation-pumps",
    itemNumber: 15,
    description: "Circulation Pump",
    arabicDescription: "پمپ",
    specification: "30 kW, 1450 rpm motor, 125-315-d319 pump",
    unit: "pcs",
    quantity: 4,
    location: "AC Units 1-4",
    category: "pumps",
    unitCost: 12500,
    totalCost: 50000,
    partNumber: "125-315-d319",
    notes: "Chilled water circulation",
  },
  {
    id: "pump-shafts",
    itemNumber: 16,
    description: "Pump Shaft Assembly",
    arabicDescription: "شافت پمپ",
    specification: "8 inch diameter main shaft",
    unit: "pcs",
    quantity: 4,
    location: "Pump Stations",
    category: "pumps",
    subCategory: "components",
    unitCost: 850,
    totalCost: 3400,
    notes: "Main drive shafts for pumps",
  },

  // Collectors and Ductwork
  {
    id: "main-collectors",
    itemNumber: 17,
    description: "Main Collector Assembly",
    arabicDescription: "کلکتور",
    specification: "Galvanized steel collector, 12 inch to 2.5m length",
    unit: "set",
    quantity: 16,
    location: "All AC Units",
    category: "collectors",
    unitCost: 3200,
    totalCost: 51200,
    notes: "Air collection and distribution manifolds",
  },
  {
    id: "steel-collectors",
    itemNumber: 18,
    description: "Steel Collector 4 inch",
    arabicDescription: "کلکتور فولادی",
    specification: "4 inch steel collector with flanges",
    unit: "pcs",
    quantity: 176,
    location: "Distribution Points",
    category: "collectors",
    subCategory: "steel_collectors",
    unitCost: 125,
    totalCost: 22000,
    notes: "Secondary distribution collectors",
  },

  // Pipes and Fittings
  {
    id: "flexible-connections",
    itemNumber: 19,
    description: "Flexible Connection PN16",
    arabicDescription: "انعطاف پذیر",
    specification: "PN16 flexible connection 5 inch",
    unit: "pcs",
    quantity: 2,
    location: "Pump Connections",
    category: "pipes_fittings",
    unitCost: 185,
    totalCost: 370,
    notes: "Vibration isolation connections",
  },
  {
    id: "butterfly-valves",
    itemNumber: 20,
    description: "Butterfly Valve PN16",
    arabicDescription: "شیر پروانه ای",
    specification: "PN16 butterfly valve 6 inch",
    unit: "pcs",
    quantity: 2,
    location: "Main Lines",
    category: "pipes_fittings",
    unitCost: 450,
    totalCost: 900,
    notes: "Flow control valves",
  },
  {
    id: "check-valves",
    itemNumber: 21,
    description: "Check Valve PN16",
    arabicDescription: "صافی جکی",
    specification: "PN16 check valve 8 inch",
    unit: "pcs",
    quantity: 2,
    location: "Main Supply",
    category: "pipes_fittings",
    unitCost: 650,
    totalCost: 1300,
    notes: "Backflow prevention",
  },

  // Electrical Controls
  {
    id: "control-panels",
    itemNumber: 22,
    description: "Electrical Control Panel",
    arabicDescription: "تابلو برق",
    specification: "Complete control cell with drives and sensors",
    unit: "pcs",
    quantity: 16,
    location: "All AC Units",
    category: "electrical_control",
    unitCost: 4500,
    totalCost: 72000,
    notes: "Modbus communication, internal/external sensors",
  },
  {
    id: "microswitches",
    itemNumber: 23,
    description: "Microswitch Assembly",
    arabicDescription: "میکروسوئیچ",
    specification: "Limit switches for damper position feedback",
    unit: "pcs",
    quantity: 16,
    location: "Damper Controls",
    category: "electrical_control",
    subCategory: "sensors",
    unitCost: 85,
    totalCost: 1360,
    notes: "Position feedback for automated dampers",
  },

  // Doors and Access
  {
    id: "access-doors",
    itemNumber: 24,
    description: "Access Door with Handle",
    arabicDescription: "درب",
    specification: "2160×860 door with handle and glass window 800×800",
    unit: "pcs",
    quantity: 28,
    location: "All AC Units",
    category: "doors",
    unitCost: 650,
    totalCost: 18200,
    notes: "Maintenance access doors with viewing windows",
  },
  {
    id: "inspection-windows",
    itemNumber: 25,
    description: "Inspection Window",
    arabicDescription: "درچه بازدید",
    specification: "800×800 inspection window with glass",
    unit: "pcs",
    quantity: 16,
    location: "Strategic Locations",
    category: "doors",
    subCategory: "windows",
    unitCost: 250,
    totalCost: 4000,
    notes: "Visual inspection access points",
  },

  // Eliminators
  {
    id: "eliminators",
    itemNumber: 26,
    description: "Eliminator Assembly",
    arabicDescription: "المیناتور",
    specification: "3344×3100(W×H) droplet elimination system",
    unit: "set",
    quantity: 4,
    location: "AC Units 1-4",
    category: "eliminators",
    unitCost: 2850,
    totalCost: 11400,
    notes: "Moisture elimination from air stream",
  },
  {
    id: "eliminator-tanks",
    itemNumber: 27,
    description: "Eliminator Tank",
    arabicDescription: "تیغه المیناتور",
    specification: "3344×3150(W×H) collection tank system",
    unit: "set",
    quantity: 4,
    location: "Below Eliminators",
    category: "eliminators",
    subCategory: "tanks",
    unitCost: 1950,
    totalCost: 7800,
    notes: "Collected moisture drainage system",
  },

  // Nozzles and Distribution
  {
    id: "spray-nozzles",
    itemNumber: 28,
    description: "Spray Nozzle Bank",
    arabicDescription: "نازل بانک",
    specification: "1/4 inch complete nozzle assembly with manifold",
    unit: "set",
    quantity: 12,
    location: "Air Treatment Sections",
    category: "miscellaneous",
    subCategory: "spray_systems",
    unitCost: 650,
    totalCost: 7800,
    notes: "37 nozzles per bank for air humidification",
  },
  {
    id: "nozzle-manifolds",
    itemNumber: 29,
    description: "Nozzle Manifold System",
    arabicDescription: "سیست نازل",
    specification: "1/4 inch manifold with distribution headers",
    unit: "set",
    quantity: 4,
    location: "Spray Sections",
    category: "miscellaneous",
    subCategory: "manifolds",
    unitCost: 850,
    totalCost: 3400,
    notes: "Water distribution for spray nozzles",
  },

  // Miscellaneous Hardware
  {
    id: "bolts-fasteners",
    itemNumber: 30,
    description: "Bolts and Fasteners",
    arabicDescription: "پیچ و شفت",
    specification: "1/4 to 1 inch bolts, various lengths",
    unit: "lot",
    quantity: 1,
    location: "All Locations",
    category: "miscellaneous",
    subCategory: "hardware",
    unitCost: 2500,
    totalCost: 2500,
    notes: "Complete fastener kit for assembly",
  },
  {
    id: "pipes-angles",
    itemNumber: 31,
    description: "Pipes and Angles",
    arabicDescription: "لوله و زانو",
    specification: "Various diameter pipes with elbows and fittings",
    unit: "lot",
    quantity: 1,
    location: "All Piping",
    category: "pipes_fittings",
    subCategory: "fittings",
    unitCost: 5500,
    totalCost: 5500,
    notes: "Complete piping system components",
  },
  {
    id: "insulation-materials",
    itemNumber: 32,
    description: "Insulation Materials",
    arabicDescription: "لوله",
    specification: "Thermal insulation for pipes and ducts",
    unit: "m²",
    quantity: 2925,
    location: "All Insulated Surfaces",
    category: "miscellaneous",
    subCategory: "insulation",
    unitCost: 25,
    totalCost: 73125,
    notes: "Energy efficiency insulation system",
  },
];

// BOM Summary Statistics
export const bomSummary = {
  totalItems: hvacSystemBOM.length,
  totalQuantity: hvacSystemBOM.reduce((sum, item) => sum + item.quantity, 0),
  totalCost: hvacSystemBOM.reduce(
    (sum, item) => sum + (item.totalCost || 0),
    0,
  ),
  categories: [...new Set(hvacSystemBOM.map((item) => item.category))].length,
  locations: [...new Set(hvacSystemBOM.map((item) => item.location))].length,
};

// Category-wise cost breakdown
export const categoryBreakdown = hvacSystemBOM.reduce(
  (acc, item) => {
    const category = item.category;
    if (!acc[category]) {
      acc[category] = {
        items: 0,
        totalCost: 0,
        quantity: 0,
      };
    }
    acc[category].items += 1;
    acc[category].totalCost += item.totalCost || 0;
    acc[category].quantity += item.quantity;
    return acc;
  },
  {} as Record<string, { items: number; totalCost: number; quantity: number }>,
);

// Drawing reference mapping
export const drawingReferences = {
  "AC-01": "Air Conditioning Unit 1 - Complete Assembly",
  "AC-02": "Air Conditioning Unit 2 - Complete Assembly",
  "AC-03": "Air Conditioning Unit 3 - Mirrored Configuration",
  "AC-04": "Air Conditioning Unit 4 - Standard Configuration",
  "FIBER STORE": "Fiber Storage and Preparation Area",
  PLAN: "Upper Ductwork Distribution Plan",
  SECTION: "Cross-sectional Views and Details",
};

// Export default comprehensive system data
export default {
  technicalDrawings,
  hvacSystemBOM,
  bomSummary,
  categoryBreakdown,
  drawingReferences,
};
