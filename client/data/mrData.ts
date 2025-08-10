// Material Request data management
export interface MRTemplate {
  id: string;
  name: string;
  description: string;
  category: "hvac" | "electrical" | "mechanical" | "general";
  sections: Array<{
    name: string;
    category: string;
    items: Array<{
      partNumber: string;
      description: string;
      specification: string;
      quantity: number;
      unit: string;
      estimatedCost: number;
    }>;
  }>;
  totalEstimatedCost: number;
  averageLeadTime: number;
  approvalLevel: number;
  tags: string[];
}

export interface VendorInfo {
  id: string;
  name: string;
  contact: {
    email: string;
    phone: string;
    address: string;
  };
  specialties: string[];
  rating: number;
  deliveryTime: number;
  paymentTerms: string;
  certifications: string[];
  preferredCategories: string[];
}

export interface ApprovalRule {
  id: string;
  condition: {
    type: "cost" | "category" | "priority" | "department";
    operator: ">" | "<" | "=" | "contains";
    value: any;
  };
  approver: {
    role: string;
    department: string;
    level: number;
  };
  notificationSettings: {
    email: boolean;
    sms: boolean;
    inApp: boolean;
  };
}

// Predefined MR Templates
export const mrTemplates: MRTemplate[] = [
  {
    id: "hvac-complete",
    name: "Complete HVAC System",
    description: "Full HVAC system installation including all major components",
    category: "hvac",
    sections: [
      {
        name: "Air Handling Units",
        category: "mechanical",
        items: [
          {
            partNumber: "AHU-001",
            description: "Packaged Air Handling Unit - 5000 CFM",
            specification: "Centrifugal fan, heating/cooling coils, filters",
            quantity: 2,
            unit: "units",
            estimatedCost: 25000,
          },
          {
            partNumber: "FAN-001",
            description: "Centrifugal Fan - High Efficiency",
            specification: "15 HP, 3600 RPM, TEFC motor",
            quantity: 4,
            unit: "units",
            estimatedCost: 3500,
          },
        ],
      },
      {
        name: "Ductwork & Distribution",
        category: "mechanical",
        items: [
          {
            partNumber: "DUCT-001",
            description: "Galvanized Steel Ductwork",
            specification: "22 gauge, rectangular, with insulation",
            quantity: 500,
            unit: "linear feet",
            estimatedCost: 25,
          },
          {
            partNumber: "DIFF-001",
            description: "Supply Air Diffusers",
            specification: "4-way adjustable, 24x24 inch",
            quantity: 50,
            unit: "pieces",
            estimatedCost: 150,
          },
        ],
      },
      {
        name: "Controls & Automation",
        category: "electrical",
        items: [
          {
            partNumber: "PLC-001",
            description: "Building Management System Controller",
            specification: "Modular PLC with HMI interface",
            quantity: 1,
            unit: "system",
            estimatedCost: 15000,
          },
          {
            partNumber: "SENSOR-001",
            description: "Temperature/Humidity Sensors",
            specification: "4-20mA output, wall mounted",
            quantity: 25,
            unit: "pieces",
            estimatedCost: 250,
          },
        ],
      },
    ],
    totalEstimatedCost: 95000,
    averageLeadTime: 45,
    approvalLevel: 3,
    tags: ["hvac", "complete-system", "installation", "high-value"],
  },
  {
    id: "electrical-controls",
    name: "Electrical Controls Package",
    description: "Complete electrical control system for HVAC",
    category: "electrical",
    sections: [
      {
        name: "Control Panels",
        category: "electrical",
        items: [
          {
            partNumber: "PANEL-001",
            description: "Main Control Panel",
            specification: "NEMA 4X, stainless steel, with breakers",
            quantity: 1,
            unit: "panel",
            estimatedCost: 8500,
          },
          {
            partNumber: "VFD-001",
            description: "Variable Frequency Drives",
            specification: "15 HP, 480V, with bypass",
            quantity: 4,
            unit: "drives",
            estimatedCost: 2200,
          },
        ],
      },
      {
        name: "Wiring & Conduit",
        category: "electrical",
        items: [
          {
            partNumber: "WIRE-001",
            description: "Control Wire",
            specification: "16 AWG, multi-conductor, shielded",
            quantity: 2000,
            unit: "feet",
            estimatedCost: 2.5,
          },
          {
            partNumber: "CONDUIT-001",
            description: "EMT Conduit",
            specification: "3/4 inch, with fittings",
            quantity: 500,
            unit: "feet",
            estimatedCost: 4,
          },
        ],
      },
    ],
    totalEstimatedCost: 22800,
    averageLeadTime: 21,
    approvalLevel: 2,
    tags: ["electrical", "controls", "automation"],
  },
  {
    id: "maintenance-kit",
    name: "Standard Maintenance Kit",
    description: "Regular maintenance supplies and spare parts",
    category: "general",
    sections: [
      {
        name: "Filters & Consumables",
        category: "mechanical",
        items: [
          {
            partNumber: "FILTER-001",
            description: "HEPA Filters",
            specification: "24x24x12 inch, 99.97% efficiency",
            quantity: 20,
            unit: "filters",
            estimatedCost: 125,
          },
          {
            partNumber: "BELT-001",
            description: "V-Belts",
            specification: "Various sizes for fan drives",
            quantity: 10,
            unit: "belts",
            estimatedCost: 35,
          },
        ],
      },
      {
        name: "Spare Parts",
        category: "mechanical",
        items: [
          {
            partNumber: "BEARING-001",
            description: "Fan Bearings",
            specification: "Heavy duty, sealed",
            quantity: 8,
            unit: "bearings",
            estimatedCost: 180,
          },
          {
            partNumber: "GASKET-001",
            description: "Access Door Gaskets",
            specification: "EPDM rubber, various sizes",
            quantity: 5,
            unit: "sets",
            estimatedCost: 45,
          },
        ],
      },
    ],
    totalEstimatedCost: 4375,
    averageLeadTime: 7,
    approvalLevel: 1,
    tags: ["maintenance", "spare-parts", "consumables"],
  },
];

// Preferred Vendors
export const preferredVendors: VendorInfo[] = [
  {
    id: "vendor-001",
    name: "Industrial HVAC Solutions",
    contact: {
      email: "sales@industrialhvac.com",
      phone: "+1 (555) 123-4567",
      address: "123 Industrial Blvd, Manufacturing City, ST 12345",
    },
    specialties: ["Air Handling Units", "Centrifugal Fans", "Ductwork"],
    rating: 4.8,
    deliveryTime: 14,
    paymentTerms: "Net 30",
    certifications: ["ISO 9001", "AHRI Certified"],
    preferredCategories: ["mechanical"],
  },
  {
    id: "vendor-002",
    name: "Control Systems Pro",
    contact: {
      email: "orders@controlsystemspro.com",
      phone: "+1 (555) 987-6543",
      address: "456 Technology Dr, Automation Valley, ST 67890",
    },
    specialties: ["PLCs", "HMI Systems", "Building Automation", "VFDs"],
    rating: 4.9,
    deliveryTime: 10,
    paymentTerms: "Net 45",
    certifications: ["UL Listed", "CSA Approved"],
    preferredCategories: ["electrical", "instrumentation"],
  },
  {
    id: "vendor-003",
    name: "MRO Supply Express",
    contact: {
      email: "service@mrosupply.com",
      phone: "+1 (555) 456-7890",
      address: "789 Supply Chain Ave, Distribution Hub, ST 13579",
    },
    specialties: ["Maintenance Supplies", "Spare Parts", "Consumables"],
    rating: 4.6,
    deliveryTime: 3,
    paymentTerms: "Net 15",
    certifications: ["ISO 14001"],
    preferredCategories: ["misc"],
  },
];

// Approval Rules
export const approvalRules: ApprovalRule[] = [
  {
    id: "rule-001",
    condition: {
      type: "cost",
      operator: ">",
      value: 25000,
    },
    approver: {
      role: "Project Manager",
      department: "Engineering",
      level: 3,
    },
    notificationSettings: {
      email: true,
      sms: false,
      inApp: true,
    },
  },
  {
    id: "rule-002",
    condition: {
      type: "cost",
      operator: ">",
      value: 75000,
    },
    approver: {
      role: "Department Head",
      department: "Engineering",
      level: 4,
    },
    notificationSettings: {
      email: true,
      sms: true,
      inApp: true,
    },
  },
  {
    id: "rule-003",
    condition: {
      type: "priority",
      operator: "=",
      value: "urgent",
    },
    approver: {
      role: "Operations Manager",
      department: "Operations",
      level: 3,
    },
    notificationSettings: {
      email: true,
      sms: true,
      inApp: true,
    },
  },
];

// Utility functions
export const getVendorsByCategory = (category: string): VendorInfo[] => {
  return preferredVendors.filter((vendor) =>
    vendor.preferredCategories.includes(category),
  );
};

export const getApprovalLevel = (cost: number, priority: string): number => {
  if (priority === "urgent") return 3;
  if (cost > 75000) return 4;
  if (cost > 25000) return 3;
  if (cost > 10000) return 2;
  return 1;
};

export const calculateLeadTime = (items: any[]): number => {
  if (items.length === 0) return 7;
  const avgLeadTime =
    items.reduce((sum, item) => sum + (item.delivery?.leadTime || 7), 0) /
    items.length;
  return Math.ceil(avgLeadTime);
};

export const formatCurrency = (
  amount: number,
  currency: string = "USD",
): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const generateMRNumber = (): string => {
  const year = new Date().getFullYear();
  const timestamp = Date.now().toString().slice(-4);
  return `MR-${year}-${timestamp}`;
};

export const validateMRCompleteness = (
  mr: any,
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!mr.title) errors.push("Request title is required");
  if (!mr.requestor?.name) errors.push("Requestor name is required");
  if (!mr.timeline?.required) errors.push("Required date is required");
  if (mr.sections.length === 0) errors.push("At least one section is required");

  mr.sections.forEach((section: any, sIndex: number) => {
    if (!section.name) errors.push(`Section ${sIndex + 1} requires a name`);
    if (section.items.length === 0)
      errors.push(`Section "${section.name}" has no items`);

    section.items.forEach((item: any, iIndex: number) => {
      if (!item.description)
        errors.push(
          `Item ${iIndex + 1} in "${section.name}" requires description`,
        );
      if (!item.quantity?.requested || item.quantity.requested <= 0) {
        errors.push(`Item "${item.description}" requires valid quantity`);
      }
    });
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
};
