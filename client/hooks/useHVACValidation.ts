import { useCallback, useEffect } from "react";
import { useHVAC } from "../context/HVACContext";
import {
  validateProjectData,
  validateBuildingDimensions,
  validateLoadEstimation,
  validateHVACDesign,
  ValidationResult,
} from "../lib/validation";

export function useHVACValidation() {
  const { state, dispatch } = useHVAC();

  // Validate project data
  const validateProject = useCallback(() => {
    const result = validateProjectData(state.projectData);
    const timestamp = new Date().toISOString();

    dispatch({
      type: "SET_VALIDATION_STATE",
      payload: {
        section: "projectData",
        state: {
          isValid: result.success,
          errors: result.errors ? { projectData: result.errors } : {},
          warnings: {},
          lastValidated: timestamp,
        },
      },
    });

    return result;
  }, [state.projectData, dispatch]);

  // Validate building dimensions
  const validateBuilding = useCallback(() => {
    const result = validateBuildingDimensions(state.buildingDimensions);
    const timestamp = new Date().toISOString();

    dispatch({
      type: "SET_VALIDATION_STATE",
      payload: {
        section: "buildingDimensions",
        state: {
          isValid: result.success,
          errors: result.errors ? { buildingDimensions: result.errors } : {},
          warnings: {},
          lastValidated: timestamp,
        },
      },
    });

    return result;
  }, [state.buildingDimensions, dispatch]);

  // Validate load estimation
  const validateLoad = useCallback(() => {
    const result = validateLoadEstimation(state.loadEstimation);
    const timestamp = new Date().toISOString();

    dispatch({
      type: "SET_VALIDATION_STATE",
      payload: {
        section: "loadEstimation",
        state: {
          isValid: result.success,
          errors: result.errors ? { loadEstimation: result.errors } : {},
          warnings: {},
          lastValidated: timestamp,
        },
      },
    });

    return result;
  }, [state.loadEstimation, dispatch]);

  // Validate overall HVAC design
  const validateOverallDesign = useCallback(() => {
    const projectResult = validateProjectData(state.projectData);
    const buildingResult = validateBuildingDimensions(state.buildingDimensions);
    const loadResult = validateLoadEstimation(state.loadEstimation);

    let designResult: ValidationResult<any> = { success: true };

    // Only validate engineering design if basic data is valid
    if (projectResult.success && buildingResult.success && loadResult.success) {
      designResult = validateHVACDesign(
        state.projectData,
        state.buildingDimensions,
        state.loadEstimation,
      );
    }

    const allErrors: string[] = [];
    if (projectResult.errors) allErrors.push(...projectResult.errors);
    if (buildingResult.errors) allErrors.push(...buildingResult.errors);
    if (loadResult.errors) allErrors.push(...loadResult.errors);
    if (designResult.errors) allErrors.push(...designResult.errors);

    const timestamp = new Date().toISOString();
    const isOverallValid = allErrors.length === 0;

    dispatch({
      type: "SET_VALIDATION_STATE",
      payload: {
        section: "overall",
        state: {
          isValid: isOverallValid,
          errors: allErrors.length > 0 ? { overall: allErrors } : {},
          warnings: {},
          lastValidated: timestamp,
        },
      },
    });

    return {
      success: isOverallValid,
      errors: allErrors.length > 0 ? allErrors : undefined,
    };
  }, [
    state.projectData,
    state.buildingDimensions,
    state.loadEstimation,
    dispatch,
  ]);

  // Validate all sections
  const validateAll = useCallback(() => {
    const projectResult = validateProject();
    const buildingResult = validateBuilding();
    const loadResult = validateLoad();
    const overallResult = validateOverallDesign();

    return {
      projectData: projectResult,
      buildingDimensions: buildingResult,
      loadEstimation: loadResult,
      overall: overallResult,
      isValid:
        projectResult.success &&
        buildingResult.success &&
        loadResult.success &&
        overallResult.success,
    };
  }, [validateProject, validateBuilding, validateLoad, validateOverallDesign]);

  // Get validation status for a specific section
  const getValidationStatus = useCallback(
    (section: keyof typeof state.validation) => {
      return state.validation[section];
    },
    [state.validation],
  );

  // Check if design is ready for next steps
  const isDesignReady = useCallback(() => {
    const overall = state.validation.overall;
    return overall.isValid && overall.lastValidated !== null;
  }, [state.validation.overall]);

  // Get overall completion percentage
  const getCompletionPercentage = useCallback(() => {
    let completed = 0;
    let total = 3; // project, building, load sections

    if (state.validation.projectData.isValid) completed++;
    if (state.validation.buildingDimensions.isValid) completed++;
    if (state.validation.loadEstimation.isValid) completed++;

    return Math.round((completed / total) * 100);
  }, [state.validation]);

  // Engineering validation helpers
  const calculateMinCoolingCapacity = useCallback(() => {
    const length = parseFloat(state.buildingDimensions.length) || 0;
    const width = parseFloat(state.buildingDimensions.width) || 0;
    const area = length * width;
    return area * 100; // 100 W/m² minimum
  }, [state.buildingDimensions]);

  const calculateMaxCoolingCapacity = useCallback(() => {
    const length = parseFloat(state.buildingDimensions.length) || 0;
    const width = parseFloat(state.buildingDimensions.width) || 0;
    const area = length * width;
    return area * 500; // 500 W/m² maximum
  }, [state.buildingDimensions]);

  const calculateMinAirflow = useCallback(() => {
    const length = parseFloat(state.buildingDimensions.length) || 0;
    const width = parseFloat(state.buildingDimensions.width) || 0;
    const area = length * width;
    return area * 0.001; // 0.001 m³/s per m² minimum
  }, [state.buildingDimensions]);

  const calculateMaxAirflow = useCallback(() => {
    const length = parseFloat(state.buildingDimensions.length) || 0;
    const width = parseFloat(state.buildingDimensions.width) || 0;
    const area = length * width;
    return area * 0.02; // 0.02 m³/s per m² maximum
  }, [state.buildingDimensions]);

  // Auto-validation on data changes
  useEffect(() => {
    if (state.hasUnsavedChanges) {
      // Debounce validation to avoid excessive calls
      const timeoutId = setTimeout(() => {
        validateAll();
      }, 1000);

      return () => clearTimeout(timeoutId);
    }
  }, [
    state.projectData,
    state.buildingDimensions,
    state.loadEstimation,
    validateAll,
    state.hasUnsavedChanges,
  ]);

  return {
    // Validation functions
    validateProject,
    validateBuilding,
    validateLoad,
    validateOverallDesign,
    validateAll,

    // Status getters
    getValidationStatus,
    isDesignReady,
    getCompletionPercentage,

    // Engineering helpers
    calculateMinCoolingCapacity,
    calculateMaxCoolingCapacity,
    calculateMinAirflow,
    calculateMaxAirflow,

    // Current validation state
    validation: state.validation,
    isValid: state.validation.overall.isValid,
    hasErrors: Object.values(state.validation).some(
      (v) => Object.keys(v.errors).length > 0,
    ),
    hasWarnings: Object.values(state.validation).some(
      (v) => Object.keys(v.warnings).length > 0,
    ),
  };
}

// Hook for real-time field validation
export function useFieldValidation(
  section: "projectData" | "buildingDimensions" | "loadEstimation",
) {
  const { state, dispatch } = useHVAC();

  const validateField = useCallback((fieldName: string, value: any) => {
    // This would be implemented with field-specific validation logic
    // For now, return a simple validation based on required fields

    const isEmpty =
      !value || (typeof value === "string" && value.trim() === "");
    const isNumeric = !isNaN(Number(value));

    let error: string | null = null;

    // Basic validation rules
    if (
      isEmpty &&
      ["name", "client", "length", "width", "height"].includes(fieldName)
    ) {
      error = `${fieldName} is required`;
    } else if (
      !isEmpty &&
      ["coolingCapacity", "heatingCapacity", "airflowRequirements"].includes(
        fieldName,
      ) &&
      !isNumeric
    ) {
      error = `${fieldName} must be a valid number`;
    }

    return error;
  }, []);

  return { validateField };
}

// Hook for validation warnings (non-blocking issues)
export function useValidationWarnings() {
  const { state } = useHVAC();

  const getWarnings = useCallback(() => {
    const warnings: string[] = [];

    // Check for design efficiency warnings
    const coolingCapacity = Number(state.projectData.coolingCapacity);
    const length = Number(state.buildingDimensions.length);
    const width = Number(state.buildingDimensions.width);
    const area = length * width;

    if (coolingCapacity && area) {
      const capacityPerArea = coolingCapacity / area;

      if (capacityPerArea > 400) {
        warnings.push(
          "High cooling capacity per area - consider energy efficiency measures",
        );
      }

      if (capacityPerArea < 150) {
        warnings.push(
          "Low cooling capacity per area - may be insufficient for textile manufacturing",
        );
      }
    }

    // Check for temperature differential warnings
    const indoorTemp = Number(state.projectData.indoorTemp);
    const outdoorTemp = Number(state.projectData.outdoorTemp);

    if (indoorTemp && outdoorTemp && Math.abs(indoorTemp - outdoorTemp) > 20) {
      warnings.push(
        "Large temperature differential may increase energy consumption",
      );
    }

    return warnings;
  }, [state]);

  return { getWarnings };
}
