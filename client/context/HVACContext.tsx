import React, {
  createContext,
  useContext,
  useReducer,
  ReactNode,
  useEffect,
} from "react";
import { systemIntegration, COMPONENT_REGISTRY } from "@/lib/systemIntegration";

// Types for the HVAC state
export interface ProjectData {
  name: string;
  client: string;
  description: string;
  coolingCapacity: string;
  heatingCapacity: string;
  airflowRequirements: string;
  outdoorTemp: string;
  indoorTemp: string;
  relativeHumidity: string;
}

export interface BuildingDimensions {
  length: string;
  width: string;
  height: string;
  floorCount: string;
  floorHeight: string;
}

export interface LoadEstimation {
  sunlightPower: string;
  machinePower: string;
  hotDayTemp: string;
  hotDayHumidity: string;
  coldDayTemp: string;
  coldDayHumidity: string;
  wallMaterial: string;
  wallUValue: number;
  wallArea: string;
  ceilingMaterial: string;
  ceilingUValue: number;
  ceilingArea: string;
}

export interface Space {
  id: string;
  name: string;
  width: string;
  length: string;
  height: string;
  ach: string;
}

export interface ACBlock {
  id: string;
  spaces: Space[];
}

export interface SelectedFilter {
  diameter: number;
  length: number;
}

export interface DuctConfig {
  shape: "circular" | "rectangular";
  height: string;
  width: string;
  count: string;
  ventWidth: string;
  ventLength: string;
  ventCount: string;
}

export interface SelectedEquipment {
  id: string;
  name: string;
  category: string;
  manufacturer: string;
  model: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specifications: Record<string, any>;
}

export interface SavedDesign {
  id: string;
  name: string;
  type: "textile_factory_saloon";
  createdAt: string;
  lastModified: string;
  projectData: ProjectData;
  buildingDimensions: BuildingDimensions;
  loadEstimation: LoadEstimation;
  acBlocks: ACBlock[];
  selectedFilter: SelectedFilter | null;
  filterCount: string;
  supplyDuct: DuctConfig;
  returnDuct: DuctConfig;
  selectedEquipment: SelectedEquipment[];
  summary: {
    totalCapacity: number;
    totalArea: number;
    equipmentCount: number;
    estimatedCost: number;
  };
}

export interface ValidationState {
  isValid: boolean;
  errors: Record<string, string[]>;
  warnings: Record<string, string[]>;
  lastValidated: string | null;
}

export interface HVACState {
  activeSection: string;
  sidebarCollapsed: boolean;
  projectData: ProjectData;
  buildingDimensions: BuildingDimensions;
  loadEstimation: LoadEstimation;
  acBlocks: ACBlock[];
  selectedFilter: SelectedFilter | null;
  filterCount: string;
  supplyDuct: DuctConfig;
  returnDuct: DuctConfig;
  selectedEquipment: SelectedEquipment[];
  savedDesigns: SavedDesign[];
  activeDesignId: string | null;
  expandedSections: string[];
  validation: {
    projectData: ValidationState;
    buildingDimensions: ValidationState;
    loadEstimation: ValidationState;
    overall: ValidationState;
  };
  isAutoSaving: boolean;
  lastSaved: string | null;
  hasUnsavedChanges: boolean;
}

// Actions
type HVACAction =
  | { type: "SET_ACTIVE_SECTION"; payload: string }
  | { type: "TOGGLE_SIDEBAR" }
  | { type: "UPDATE_PROJECT_DATA"; payload: Partial<ProjectData> }
  | { type: "UPDATE_BUILDING_DIMENSIONS"; payload: Partial<BuildingDimensions> }
  | { type: "UPDATE_LOAD_ESTIMATION"; payload: Partial<LoadEstimation> }
  | { type: "ADD_AC_BLOCK" }
  | { type: "REMOVE_AC_BLOCK"; payload: string }
  | { type: "UPDATE_AC_BLOCK"; payload: { blockId: string; spaces: Space[] } }
  | { type: "ADD_SPACE"; payload: string }
  | { type: "REMOVE_SPACE"; payload: { blockId: string; spaceId: string } }
  | {
    type: "UPDATE_SPACE";
    payload: { blockId: string; spaceId: string; space: Partial<Space> };
  }
  | { type: "SET_SELECTED_FILTER"; payload: SelectedFilter | null }
  | { type: "UPDATE_FILTER_COUNT"; payload: string }
  | { type: "UPDATE_SUPPLY_DUCT"; payload: Partial<DuctConfig> }
  | { type: "UPDATE_RETURN_DUCT"; payload: Partial<DuctConfig> }
  | { type: "ADD_SELECTED_EQUIPMENT"; payload: SelectedEquipment }
  | { type: "REMOVE_SELECTED_EQUIPMENT"; payload: string }
  | {
    type: "UPDATE_SELECTED_EQUIPMENT";
    payload: { id: string; updates: Partial<SelectedEquipment> };
  }
  | { type: "CLEAR_SELECTED_EQUIPMENT" }
  | { type: "SAVE_DESIGN"; payload: { name: string } }
  | { type: "LOAD_DESIGN"; payload: string }
  | { type: "DELETE_DESIGN"; payload: string }
  | {
    type: "UPDATE_DESIGN";
    payload: { designId: string; updates: Partial<SavedDesign> };
  }
  | {
    type: "SET_VALIDATION_STATE";
    payload: {
      section: keyof HVACState["validation"];
      state: ValidationState;
    };
  }
  | { type: "CLEAR_VALIDATION_ERRORS"; payload?: keyof HVACState["validation"] }
  | { type: "SET_AUTO_SAVING"; payload: boolean }
  | { type: "SET_LAST_SAVED"; payload: string }
  | { type: "SET_UNSAVED_CHANGES"; payload: boolean }
  | { type: "TOGGLE_SECTION_EXPANDED"; payload: string };

// Initial state
const initialState: HVACState = {
  activeSection: "problem-definition",
  sidebarCollapsed: false,
  projectData: {
    name: "project",
    client: "ciinc",
    description: "",
    coolingCapacity: "1800",
    heatingCapacity: "660",
    airflowRequirements: "",
    outdoorTemp: "34",
    indoorTemp: "27",
    relativeHumidity: "65",
  },
  buildingDimensions: {
    length: "220",
    width: "50",
    height: "4.88",
    floorCount: "1",
    floorHeight: "6",
  },
  loadEstimation: {
    sunlightPower: "800",
    machinePower: "1050",
    hotDayTemp: "35",
    hotDayHumidity: "40",
    coldDayTemp: "-2",
    coldDayHumidity: "10",
    wallMaterial: "brick",
    wallUValue: 1.5,
    wallArea: "",
    ceilingMaterial: "concrete",
    ceilingUValue: 2.5,
    ceilingArea: "",
  },
  acBlocks: [
    {
      id: "ac_1",
      spaces: [
        {
          id: "1",
          name: "spinning 1",
          width: "21",
          length: "44",
          height: "4.74",
          ach: "33",
        },
      ],
    },
  ],
  selectedFilter: null,
  filterCount: "1",
  supplyDuct: {
    shape: "circular",
    height: "1.2",
    width: "1.2",
    count: "4",
    ventWidth: "0.5",
    ventLength: "1.2",
    ventCount: "21",
  },
  returnDuct: {
    shape: "rectangular",
    height: "1.2",
    width: "1.8",
    count: "4",
    ventWidth: "0.05",
    ventLength: "1.8",
    ventCount: "164",
  },
  selectedEquipment: [],
  savedDesigns: [],
  activeDesignId: null,
  expandedSections: ["ac-station"],
  validation: {
    projectData: {
      isValid: false,
      errors: {},
      warnings: {},
      lastValidated: null,
    },
    buildingDimensions: {
      isValid: false,
      errors: {},
      warnings: {},
      lastValidated: null,
    },
    loadEstimation: {
      isValid: false,
      errors: {},
      warnings: {},
      lastValidated: null,
    },
    overall: {
      isValid: false,
      errors: {},
      warnings: {},
      lastValidated: null,
    },
  },
  isAutoSaving: false,
  lastSaved: null,
  hasUnsavedChanges: false,
};

// Reducer
function hvacReducer(state: HVACState, action: HVACAction): HVACState {
  switch (action.type) {
    case "SET_ACTIVE_SECTION":
      return { ...state, activeSection: action.payload };

    case "TOGGLE_SIDEBAR":
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };

    case "UPDATE_PROJECT_DATA":
      return {
        ...state,
        projectData: { ...state.projectData, ...action.payload },
      };

    case "UPDATE_BUILDING_DIMENSIONS":
      return {
        ...state,
        buildingDimensions: { ...state.buildingDimensions, ...action.payload },
      };

    case "UPDATE_LOAD_ESTIMATION":
      return {
        ...state,
        loadEstimation: { ...state.loadEstimation, ...action.payload },
      };

    case "ADD_AC_BLOCK":
      const newBlockId = `ac_${state.acBlocks.length + 1}`;
      return {
        ...state,
        acBlocks: [
          ...state.acBlocks,
          {
            id: newBlockId,
            spaces: [
              {
                id: "1",
                name: "Space 1",
                width: "21",
                length: "44",
                height: "4.4",
                ach: "33",
              },
            ],
          },
        ],
      };

    case "REMOVE_AC_BLOCK":
      return {
        ...state,
        acBlocks: state.acBlocks.filter((block) => block.id !== action.payload),
      };

    case "UPDATE_AC_BLOCK":
      return {
        ...state,
        acBlocks: state.acBlocks.map((block) =>
          block.id === action.payload.blockId
            ? { ...block, spaces: action.payload.spaces }
            : block,
        ),
      };

    case "ADD_SPACE":
      return {
        ...state,
        acBlocks: state.acBlocks.map((block) => {
          if (block.id === action.payload) {
            const newSpaceId = String(block.spaces.length + 1);
            return {
              ...block,
              spaces: [
                ...block.spaces,
                {
                  id: newSpaceId,
                  name: `Space ${newSpaceId}`,
                  width: "21",
                  length: "44",
                  height: "4.4",
                  ach: "33",
                },
              ],
            };
          }
          return block;
        }),
      };

    case "REMOVE_SPACE":
      return {
        ...state,
        acBlocks: state.acBlocks.map((block) => {
          if (block.id === action.payload.blockId) {
            return {
              ...block,
              spaces: block.spaces.filter(
                (space) => space.id !== action.payload.spaceId,
              ),
            };
          }
          return block;
        }),
      };

    case "UPDATE_SPACE":
      return {
        ...state,
        acBlocks: state.acBlocks.map((block) => {
          if (block.id === action.payload.blockId) {
            return {
              ...block,
              spaces: block.spaces.map((space) =>
                space.id === action.payload.spaceId
                  ? { ...space, ...action.payload.space }
                  : space,
              ),
            };
          }
          return block;
        }),
      };

    case "SET_SELECTED_FILTER":
      return { ...state, selectedFilter: action.payload };

    case "UPDATE_FILTER_COUNT":
      return { ...state, filterCount: action.payload };

    case "UPDATE_SUPPLY_DUCT":
      return {
        ...state,
        supplyDuct: { ...state.supplyDuct, ...action.payload },
      };

    case "UPDATE_RETURN_DUCT":
      return {
        ...state,
        returnDuct: { ...state.returnDuct, ...action.payload },
      };

    case "ADD_SELECTED_EQUIPMENT":
      const existingIndex = state.selectedEquipment.findIndex(
        (eq) => eq.id === action.payload.id,
      );

      if (existingIndex >= 0) {
        // Update existing equipment quantity
        return {
          ...state,
          selectedEquipment: state.selectedEquipment.map((eq, index) =>
            index === existingIndex
              ? {
                ...eq,
                quantity: eq.quantity + action.payload.quantity,
                totalPrice:
                  eq.unitPrice * (eq.quantity + action.payload.quantity),
              }
              : eq,
          ),
        };
      } else {
        // Add new equipment
        return {
          ...state,
          selectedEquipment: [...state.selectedEquipment, action.payload],
        };
      }

    case "REMOVE_SELECTED_EQUIPMENT":
      return {
        ...state,
        selectedEquipment: state.selectedEquipment.filter(
          (eq) => eq.id !== action.payload,
        ),
      };

    case "UPDATE_SELECTED_EQUIPMENT":
      return {
        ...state,
        selectedEquipment: state.selectedEquipment.map((eq) =>
          eq.id === action.payload.id
            ? { ...eq, ...action.payload.updates }
            : eq,
        ),
      };

    case "CLEAR_SELECTED_EQUIPMENT":
      return {
        ...state,
        selectedEquipment: [],
      };

    case "SAVE_DESIGN":
      const newDesign: SavedDesign = {
        id: `design_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: action.payload.name,
        type: "textile_factory_saloon",
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        projectData: state.projectData,
        buildingDimensions: state.buildingDimensions,
        loadEstimation: state.loadEstimation,
        acBlocks: state.acBlocks,
        selectedFilter: state.selectedFilter,
        filterCount: state.filterCount,
        supplyDuct: state.supplyDuct,
        returnDuct: state.returnDuct,
        selectedEquipment: state.selectedEquipment,
        summary: {
          totalCapacity: parseFloat(state.projectData.coolingCapacity) || 0,
          totalArea:
            (parseFloat(state.buildingDimensions.length) || 220) *
            (parseFloat(state.buildingDimensions.width) || 48),
          equipmentCount:
            state.acBlocks.length + state.selectedEquipment.length,
          estimatedCost:
            state.selectedEquipment.reduce(
              (sum, eq) => sum + eq.totalPrice,
              0,
            ) +
            state.acBlocks.length * 25000,
        },
      };
      return {
        ...state,
        savedDesigns: [...state.savedDesigns, newDesign],
        activeDesignId: newDesign.id,
      };

    case "LOAD_DESIGN":
      const designToLoad = state.savedDesigns.find(
        (d) => d.id === action.payload,
      );
      if (!designToLoad) return state;
      return {
        ...state,
        projectData: designToLoad.projectData,
        buildingDimensions: designToLoad.buildingDimensions,
        loadEstimation: designToLoad.loadEstimation,
        acBlocks: designToLoad.acBlocks,
        selectedFilter: designToLoad.selectedFilter,
        filterCount: designToLoad.filterCount,
        supplyDuct: designToLoad.supplyDuct,
        returnDuct: designToLoad.returnDuct,
        selectedEquipment: designToLoad.selectedEquipment || [],
        activeDesignId: action.payload,
      };

    case "DELETE_DESIGN":
      return {
        ...state,
        savedDesigns: state.savedDesigns.filter((d) => d.id !== action.payload),
        activeDesignId:
          state.activeDesignId === action.payload ? null : state.activeDesignId,
      };

    case "UPDATE_DESIGN":
      return {
        ...state,
        savedDesigns: state.savedDesigns.map((design) =>
          design.id === action.payload.designId
            ? {
              ...design,
              ...action.payload.updates,
              lastModified: new Date().toISOString(),
            }
            : design,
        ),
      };

    case "TOGGLE_SECTION_EXPANDED":
      const sectionId = action.payload;
      const isExpanded = state.expandedSections.includes(sectionId);
      return {
        ...state,
        expandedSections: isExpanded
          ? state.expandedSections.filter((id) => id !== sectionId)
          : [...state.expandedSections, sectionId],
      };

    case "SET_VALIDATION_STATE":
      return {
        ...state,
        validation: {
          ...state.validation,
          [action.payload.section]: action.payload.state,
        },
        hasUnsavedChanges: true,
      };

    case "CLEAR_VALIDATION_ERRORS":
      if (action.payload) {
        return {
          ...state,
          validation: {
            ...state.validation,
            [action.payload]: {
              ...state.validation[action.payload],
              errors: {},
              warnings: {},
            },
          },
        };
      } else {
        return {
          ...state,
          validation: {
            projectData: {
              ...state.validation.projectData,
              errors: {},
              warnings: {},
            },
            buildingDimensions: {
              ...state.validation.buildingDimensions,
              errors: {},
              warnings: {},
            },
            loadEstimation: {
              ...state.validation.loadEstimation,
              errors: {},
              warnings: {},
            },
            overall: { ...state.validation.overall, errors: {}, warnings: {} },
          },
        };
      }

    case "SET_AUTO_SAVING":
      return {
        ...state,
        isAutoSaving: action.payload,
      };

    case "SET_LAST_SAVED":
      return {
        ...state,
        lastSaved: action.payload,
        hasUnsavedChanges: false,
      };

    case "SET_UNSAVED_CHANGES":
      return {
        ...state,
        hasUnsavedChanges: action.payload,
      };

    default:
      return state;
  }
}

// Context
const HVACContext = createContext<{
  state: HVACState;
  dispatch: React.Dispatch<HVACAction>;
} | null>(null);

// Provider
export function HVACProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(hvacReducer, initialState);

  // System integration effect - propagate changes to system integration layer
  useEffect(() => {
    // Notify system integration of state changes
    const handleStateChange = () => {
      // Building dimensions changes
      if (state.buildingDimensions.length && state.buildingDimensions.width) {
        systemIntegration.propagateChange(
          COMPONENT_REGISTRY.BUILDING_DIMENSION,
          state.buildingDimensions,
          state,
        );
      }

      // Load estimation changes
      if (state.loadEstimation.sunlightPower) {
        systemIntegration.propagateChange(
          COMPONENT_REGISTRY.LOAD_ESTIMATION,
          state.loadEstimation,
          state,
        );
      }

      // Airflow calculation changes
      if (state.currentDesign?.airflow?.totalAirflow) {
        systemIntegration.propagateChange(
          COMPONENT_REGISTRY.AIRFLOW_CALCULATION,
          state.currentDesign.airflow,
          state,
        );
      }

      // Equipment selection changes
      if (state.selectedEquipment.length > 0) {
        systemIntegration.propagateChange(
          COMPONENT_REGISTRY.FAN_MOTORS,
          { selectedEquipment: state.selectedEquipment },
          state,
        );
      }
    };

    // Debounce state changes to avoid too many propagations
    const timeoutId = setTimeout(handleStateChange, 500);
    return () => clearTimeout(timeoutId);
  }, [state]);

  return (
    <HVACContext.Provider value={{ state, dispatch }}>
      {children}
    </HVACContext.Provider>
  );
}

// Hook
export function useHVAC() {
  const context = useContext(HVACContext);
  if (!context) {
    throw new Error("useHVAC must be used within HVACProvider");
  }
  return context;
}
