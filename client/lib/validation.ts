import { z } from "zod";

// Project Data Validation Schema
export const projectDataSchema = z.object({
  name: z
    .string()
    .min(1, "Project name is required")
    .max(100, "Project name too long"),
  client: z
    .string()
    .min(1, "Client name is required")
    .max(100, "Client name too long"),
  description: z.string().max(500, "Description too long").optional(),
  coolingCapacity: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      "Cooling capacity must be a positive number",
    ),
  heatingCapacity: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      "Heating capacity must be a positive number",
    ),
  airflowRequirements: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      "Airflow requirements must be a positive number",
    ),
  outdoorTemp: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= -50 && Number(val) <= 60,
      "Outdoor temperature must be between -50°C and 60°C",
    ),
  indoorTemp: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 16 && Number(val) <= 30,
      "Indoor temperature must be between 16°C and 30°C",
    ),
  relativeHumidity: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 30 && Number(val) <= 70,
      "Relative humidity must be between 30% and 70%",
    ),
});

// Building Dimensions Validation Schema
export const buildingDimensionsSchema = z.object({
  length: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 1000,
      "Building length must be between 0 and 1000 meters",
    ),
  width: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 1000,
      "Building width must be between 0 and 1000 meters",
    ),
  height: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 50,
      "Building height must be between 0 and 50 meters",
    ),
  floorCount: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 1 && Number(val) <= 50,
      "Floor count must be between 1 and 50",
    ),
  floorHeight: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 10,
      "Floor height must be between 0 and 10 meters",
    ),
});

// Space Validation Schema
export const spaceSchema = z.object({
  id: z.string().min(1, "Space ID is required"),
  name: z
    .string()
    .min(1, "Space name is required")
    .max(50, "Space name too long"),
  width: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 100,
      "Space width must be between 0 and 100 meters",
    ),
  length: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 100,
      "Space length must be between 0 and 100 meters",
    ),
  height: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 10,
      "Space height must be between 0 and 10 meters",
    ),
  ach: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 50,
      "Air changes per hour must be between 0 and 50",
    ),
});

// Load Estimation Validation Schema
export const loadEstimationSchema = z.object({
  sunlightPower: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 10000,
      "Sunlight power must be between 0 and 10000 W",
    ),
  machinePower: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100000,
      "Machine power must be between 0 and 100000 W",
    ),
  hotDayTemp: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 20 && Number(val) <= 55,
      "Hot day temperature must be between 20°C and 55°C",
    ),
  hotDayHumidity: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 20 && Number(val) <= 90,
      "Hot day humidity must be between 20% and 90%",
    ),
  coldDayTemp: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= -30 && Number(val) <= 15,
      "Cold day temperature must be between -30°C and 15°C",
    ),
  coldDayHumidity: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 20 && Number(val) <= 90,
      "Cold day humidity must be between 20% and 90%",
    ),
  wallMaterial: z.string().min(1, "Wall material is required"),
  wallUValue: z
    .number()
    .min(0.1, "Wall U-value must be at least 0.1")
    .max(10, "Wall U-value too high"),
  wallArea: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 10000,
      "Wall area must be between 0 and 10000 m²",
    ),
  ceilingMaterial: z.string().min(1, "Ceiling material is required"),
  ceilingUValue: z
    .number()
    .min(0.1, "Ceiling U-value must be at least 0.1")
    .max(10, "Ceiling U-value too high"),
  ceilingArea: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 10000,
      "Ceiling area must be between 0 and 10000 m²",
    ),
});

// Duct Configuration Validation Schema
export const ductConfigSchema = z.object({
  shape: z.enum(["circular", "rectangular"], {
    errorMap: () => ({ message: "Duct shape must be circular or rectangular" }),
  }),
  height: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 3,
      "Duct height must be between 0 and 3 meters",
    ),
  width: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 3,
      "Duct width must be between 0 and 3 meters",
    ),
  count: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 1 && Number(val) <= 20,
      "Duct count must be between 1 and 20",
    ),
  ventWidth: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 2,
      "Vent width must be between 0 and 2 meters",
    ),
  ventLength: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 2,
      "Vent length must be between 0 and 2 meters",
    ),
  ventCount: z
    .string()
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 1 && Number(val) <= 100,
      "Vent count must be between 1 and 100",
    ),
});

// Equipment Validation Schema
export const selectedEquipmentSchema = z.object({
  id: z.string().min(1, "Equipment ID is required"),
  name: z.string().min(1, "Equipment name is required"),
  category: z.string().min(1, "Equipment category is required"),
  manufacturer: z.string().min(1, "Manufacturer is required"),
  model: z.string().min(1, "Model is required"),
  quantity: z
    .number()
    .min(1, "Quantity must be at least 1")
    .max(100, "Quantity too high"),
  unitPrice: z.number().min(0, "Unit price cannot be negative"),
  totalPrice: z.number().min(0, "Total price cannot be negative"),
  specifications: z.record(z.any()).optional(),
});

// Validation Helper Functions
export type ValidationResult<T> = {
  success: boolean;
  data?: T;
  errors?: string[];
};

export function validateData<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
): ValidationResult<T> {
  try {
    const validatedData = schema.parse(data);
    return {
      success: true,
      data: validatedData,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        errors: error.errors.map(
          (err) => `${err.path.join(".")}: ${err.message}`,
        ),
      };
    }
    return {
      success: false,
      errors: ["Unknown validation error"],
    };
  }
}

export function validateProjectData(
  data: unknown,
): ValidationResult<z.infer<typeof projectDataSchema>> {
  return validateData(projectDataSchema, data);
}

export function validateBuildingDimensions(
  data: unknown,
): ValidationResult<z.infer<typeof buildingDimensionsSchema>> {
  return validateData(buildingDimensionsSchema, data);
}

export function validateSpace(
  data: unknown,
): ValidationResult<z.infer<typeof spaceSchema>> {
  return validateData(spaceSchema, data);
}

export function validateLoadEstimation(
  data: unknown,
): ValidationResult<z.infer<typeof loadEstimationSchema>> {
  return validateData(loadEstimationSchema, data);
}

export function validateDuctConfig(
  data: unknown,
): ValidationResult<z.infer<typeof ductConfigSchema>> {
  return validateData(ductConfigSchema, data);
}

export function validateSelectedEquipment(
  data: unknown,
): ValidationResult<z.infer<typeof selectedEquipmentSchema>> {
  return validateData(selectedEquipmentSchema, data);
}

// Engineering Validation Functions
export function validateHVACDesign(
  projectData: any,
  buildingDimensions: any,
  loadEstimation: any,
): ValidationResult<any> {
  const errors: string[] = [];

  // Check if cooling capacity matches building load
  const coolingCapacity = Number(projectData.coolingCapacity);
  const buildingArea =
    Number(buildingDimensions.length) * Number(buildingDimensions.width);
  const minCapacityPerArea = 100; // W/m² minimum
  const maxCapacityPerArea = 500; // W/m² maximum

  if (coolingCapacity < buildingArea * minCapacityPerArea) {
    errors.push(
      `Cooling capacity too low for building size. Minimum required: ${((buildingArea * minCapacityPerArea) / 1000).toFixed(1)} kW`,
    );
  }

  if (coolingCapacity > buildingArea * maxCapacityPerArea) {
    errors.push(
      `Cooling capacity too high for building size. Maximum recommended: ${((buildingArea * maxCapacityPerArea) / 1000).toFixed(1)} kW`,
    );
  }

  // Check airflow requirements
  const airflow = Number(projectData.airflowRequirements);
  const minAirflowPerArea = 0.001; // m³/s per m²
  const maxAirflowPerArea = 0.02; // m³/s per m²

  if (airflow < buildingArea * minAirflowPerArea) {
    errors.push(
      `Airflow too low for building size. Minimum required: ${(buildingArea * minAirflowPerArea).toFixed(2)} m³/s`,
    );
  }

  if (airflow > buildingArea * maxAirflowPerArea) {
    errors.push(
      `Airflow too high for building size. Maximum recommended: ${(buildingArea * maxAirflowPerArea).toFixed(2)} m³/s`,
    );
  }

  // Check temperature differentials
  const indoorTemp = Number(projectData.indoorTemp);
  const outdoorTemp = Number(projectData.outdoorTemp);
  const hotDayTemp = Number(loadEstimation.hotDayTemp);

  if (Math.abs(indoorTemp - outdoorTemp) > 25) {
    errors.push(
      "Temperature differential between indoor and outdoor is too high (>25°C). Consider alternative solutions.",
    );
  }

  if (hotDayTemp < outdoorTemp) {
    errors.push(
      "Hot day temperature cannot be lower than design outdoor temperature",
    );
  }

  return {
    success: errors.length === 0,
    errors: errors.length > 0 ? errors : undefined,
  };
}

// Calculation Validation Functions
export function validateCalculationResults(
  results: any,
): ValidationResult<any> {
  const errors: string[] = [];

  // Check for NaN or infinite values
  Object.entries(results).forEach(([key, value]) => {
    if (typeof value === "number") {
      if (isNaN(value)) {
        errors.push(`Calculation error: ${key} resulted in NaN`);
      }
      if (!isFinite(value)) {
        errors.push(`Calculation error: ${key} resulted in infinite value`);
      }
    }
  });

  return {
    success: errors.length === 0,
    errors: errors.length > 0 ? errors : undefined,
  };
}

// Input Sanitization
export function sanitizeNumericInput(value: string): string {
  // Remove non-numeric characters except decimal point and minus sign
  return value.replace(/[^0-9.-]/g, "");
}

export function sanitizeTextInput(value: string): string {
  // Remove potentially dangerous characters
  return value.replace(/[<>]/g, "");
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// Form Field Validation
export function validateRequired(
  value: string,
  fieldName: string,
): string | null {
  if (!value || value.trim() === "") {
    return `${fieldName} is required`;
  }
  return null;
}

export function validateNumericRange(
  value: string,
  min: number,
  max: number,
  fieldName: string,
): string | null {
  const num = Number(value);
  if (isNaN(num)) {
    return `${fieldName} must be a valid number`;
  }
  if (num < min || num > max) {
    return `${fieldName} must be between ${min} and ${max}`;
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return "Please enter a valid email address";
  }
  return null;
}
