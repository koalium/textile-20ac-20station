import React from "react";
import { useHVAC } from "../../context/HVACContext";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  QuestionMarkCircleIcon,
  BuildingOfficeIcon,
  ScaleIcon,
  CubeIcon,
  WrenchScrewdriverIcon,
  MapIcon,
  FunnelIcon,
  Square3Stack3DIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  ListBulletIcon,
  PencilSquareIcon,
  ArrowsRightLeftIcon,
  CloudIcon,
  CloudArrowDownIcon,
  CircleStackIcon,
  SparklesIcon,
  AdjustmentsHorizontalIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DocumentDuplicateIcon,
  TrashIcon,
  EyeIcon,
  ShoppingCartIcon,
  CalculatorIcon,
  BoltIcon,
  CubeTransparentIcon,
  ClipboardDocumentListIcon,
  DocumentPlusIcon,
  TableCellsIcon,
} from "@heroicons/react/24/outline";

interface MenuItem {
  id: string;
  icon: any;
  label: string;
  color: string;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    id: "problem-definition",
    icon: QuestionMarkCircleIcon,
    label: "Problem Definition",
    color: "from-red-500 to-pink-500",
  },
  // AC Station (Parent Section) - Now includes Load Estimation and Building Dimension
  {
    id: "ac-station",
    icon: CubeIcon,
    label: "AC Station",
    color: "from-purple-500 to-indigo-500",
    children: [
      {
        id: "ac-station-main",
        icon: CubeIcon,
        label: "AC Station",
        color: "from-purple-500 to-indigo-500",
      },
      {
        id: "load-estimation",
        icon: ScaleIcon,
        label: "Load Estimation",
        color: "from-orange-500 to-yellow-500",
      },
      {
        id: "building-dimension",
        icon: BuildingOfficeIcon,
        label: "Building Dimension",
        color: "from-green-500 to-emerald-500",
      },
    ],
  },
  {
    id: "airflow-calculation",
    icon: WrenchScrewdriverIcon,
    label: "AirFlow Calculation",
    color: "from-cyan-500 to-blue-500",
  },
  {
    id: "duct-ventilation",
    icon: MapIcon,
    label: "Duct & Ventilation",
    color: "from-orange-500 to-red-500",
  },
  {
    id: "rotary-filtration",
    icon: FunnelIcon,
    label: "Rotary Filtration",
    color: "from-blue-500 to-indigo-500",
  },
  {
    id: "air-washer",
    icon: Square3Stack3DIcon,
    label: "Air Washer",
    color: "from-teal-500 to-cyan-500",
  },
  {
    id: "damper-coil",
    icon: Cog6ToothIcon,
    label: "Damper & Coil",
    color: "from-green-500 to-teal-500",
  },
  {
    id: "plc",
    icon: CubeIcon,
    label: "PLC",
    color: "from-indigo-500 to-blue-500",
  },
  {
    id: "fan-motors",
    icon: AdjustmentsHorizontalIcon,
    label: "Fan & Motors",
    color: "from-purple-500 to-pink-500",
  },
  // Optional Features (Parent Section) - New section for optional equipment
  {
    id: "optional-features",
    icon: SparklesIcon,
    label: "Optional Features",
    color: "from-amber-500 to-orange-500",
    children: [
      {
        id: "optional-features-main",
        icon: SparklesIcon,
        label: "Optional Features",
        color: "from-amber-500 to-orange-500",
      },
      {
        id: "heat-exchangers",
        icon: ArrowsRightLeftIcon,
        label: "Heat Exchangers",
        color: "from-orange-500 to-red-500",
      },
      {
        id: "humidifier",
        icon: CloudIcon,
        label: "Humidifier",
        color: "from-blue-500 to-cyan-500",
      },
      {
        id: "dehumidifier",
        icon: CloudArrowDownIcon,
        label: "Dehumidifier",
        color: "from-pink-500 to-rose-500",
      },
      {
        id: "additional-features",
        icon: TableCellsIcon,
        label: "Additional Features",
        color: "from-violet-500 to-purple-500",
      },
    ],
  },
  // Plan & Drawing (Parent Section)
  {
    id: "plan-drawing",
    icon: PencilSquareIcon,
    label: "Plan & Drawing",
    color: "from-cyan-500 to-blue-500",
    children: [
      {
        id: "plan-drawing-main",
        icon: PencilSquareIcon,
        label: "Plan & Drawing",
        color: "from-cyan-500 to-blue-500",
      },
      {
        id: "technical-drawings",
        icon: DocumentTextIcon,
        label: "Technical Drawings",
        color: "from-blue-500 to-indigo-500",
      },
      {
        id: "3d-view",
        icon: CubeTransparentIcon,
        label: "3D View",
        color: "from-purple-500 to-blue-500",
      },
      {
        id: "enhanced-3d-visualization",
        icon: CubeTransparentIcon,
        label: "Enhanced 3D View",
        color: "from-blue-500 to-purple-500",
      },
    ],
  },
  // Cost Estimation (Parent Section)
  {
    id: "cost-estimation",
    icon: CalculatorIcon,
    label: "Cost Estimation",
    color: "from-green-500 to-emerald-500",
    children: [
      {
        id: "cost-estimation-main",
        icon: CalculatorIcon,
        label: "Cost Estimation",
        color: "from-green-500 to-emerald-500",
      },
      {
        id: "bom",
        icon: ListBulletIcon,
        label: "BOM",
        color: "from-indigo-500 to-purple-500",
      },
      {
        id: "equipment-selection",
        icon: ShoppingCartIcon,
        label: "Equipment Selection",
        color: "from-emerald-500 to-teal-500",
      },
      {
        id: "mto",
        icon: ClipboardDocumentListIcon,
        label: "MTO",
        color: "from-teal-500 to-cyan-500",
      },
      {
        id: "mr-creator",
        icon: DocumentPlusIcon,
        label: "MR Creator",
        color: "from-blue-500 to-indigo-500",
      },
    ],
  },
  // Report (Parent Section) - Now includes Energy Analysis
  {
    id: "report",
    icon: DocumentTextIcon,
    label: "Report",
    color: "from-red-500 to-orange-500",
    children: [
      {
        id: "report-main",
        icon: DocumentTextIcon,
        label: "Report",
        color: "from-red-500 to-orange-500",
      },
      {
        id: "energy-analysis",
        icon: BoltIcon,
        label: "Energy Analysis",
        color: "from-yellow-500 to-orange-500",
      },
    ],
  },
  {
    id: "file-database",
    icon: CircleStackIcon,
    label: "File & Database",
    color: "from-slate-500 to-gray-500",
  },
];

export function SidebarNew() {
  const { state, dispatch } = useHVAC();

  const toggleSidebar = () => {
    dispatch({ type: "TOGGLE_SIDEBAR" });
  };

  const setActiveSection = (sectionId: string) => {
    dispatch({ type: "SET_ACTIVE_SECTION", payload: sectionId });
  };

  const toggleSectionExpanded = (sectionId: string) => {
    dispatch({ type: "TOGGLE_SECTION_EXPANDED", payload: sectionId });
  };

  const loadDesign = (designId: string) => {
    dispatch({ type: "LOAD_DESIGN", payload: designId });
  };

  const deleteDesign = (designId: string) => {
    dispatch({ type: "DELETE_DESIGN", payload: designId });
  };

  const renderMenuButton = (item: MenuItem, isChild = false) => {
    const Icon = item.icon;
    const isActive = state.activeSection === item.id;
    const hasChildren = item.children && item.children.length > 0;

    return (
      <button
        onClick={() => {
          if (hasChildren) {
            toggleSectionExpanded(item.id);
          } else {
            setActiveSection(item.id);
          }
        }}
        className={`
          w-full flex items-center p-3 rounded-xl transition-all duration-300 group
          relative overflow-hidden
          ${isChild ? "py-2 text-sm ml-6" : ""}
          ${
            isActive
              ? `bg-gradient-to-r ${item.color} text-white shadow-lg shadow-blue-500/25
               transform scale-105 border border-white/20`
              : "hover:bg-slate-700/50 text-slate-300 hover:text-white hover:scale-105"
          }
        `}
        title={state.sidebarCollapsed ? item.label : undefined}
      >
        {/* Background glow effect */}
        <div
          className={`
          absolute inset-0 bg-gradient-to-r ${item.color} opacity-0
          group-hover:opacity-10 transition-opacity duration-300 rounded-xl
        `}
        ></div>

        {/* Icon container with enhanced styling */}
        <div
          className={`
          relative z-10 w-6 h-6 flex-shrink-0 transition-all duration-300
          ${isActive ? "text-white drop-shadow-lg" : "group-hover:scale-110"}
          ${isChild ? "w-5 h-5" : ""}
        `}
        >
          <Icon className="w-full h-full" />
        </div>

        {/* Text with smooth transitions */}
        <span
          className={`
          relative z-10 ml-4 transition-all duration-500 font-medium flex-1
          ${state.sidebarCollapsed ? "opacity-0 w-0 ml-0" : "opacity-100"}
          ${isActive ? "text-white font-semibold" : ""}
        `}
        >
          {item.label}
        </span>

        {/* Expand/Collapse indicator for parent sections */}
        {hasChildren && !state.sidebarCollapsed && (
          <div className="relative z-10 p-1">
            {state.expandedSections.includes(item.id) ? (
              <ChevronUpIcon className="w-4 h-4" />
            ) : (
              <ChevronDownIcon className="w-4 h-4" />
            )}
          </div>
        )}

        {/* Active indicator */}
        {isActive && (
          <div className="absolute right-2 w-2 h-2 bg-white rounded-full shadow-lg animate-pulse"></div>
        )}
      </button>
    );
  };

  const renderACStationDesigns = (item: MenuItem) => {
    const isACStation = item.id === "ac-station";
    const isExpanded = state.expandedSections.includes(item.id);
    const hasDesigns = isACStation && state.savedDesigns.length > 0;

    if (!isACStation || !isExpanded || !hasDesigns || state.sidebarCollapsed) {
      return null;
    }

    return (
      <div className="ml-6 space-y-1 border-l-2 border-slate-600/30 pl-4">
        {state.savedDesigns.map((design, designIndex) => {
          const isActiveDesign = state.activeDesignId === design.id;
          const designActive =
            state.activeSection === "ac-station" && isActiveDesign;

          return (
            <div
              key={design.id}
              style={{
                animationDelay: `${designIndex * 50}ms`,
              }}
              className="animate-fade-in"
            >
              <div
                className={`
                group/design flex items-center p-2 rounded-lg transition-all duration-200
                ${
                  designActive
                    ? "bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30"
                    : "hover:bg-slate-700/30"
                }
              `}
              >
                <button
                  onClick={() => loadDesign(design.id)}
                  className="flex-1 flex items-center gap-3 text-left"
                >
                  <DocumentDuplicateIcon
                    className={`w-4 h-4 ${designActive ? "text-blue-400" : "text-slate-400"}`}
                  />
                  <div className="flex-1 min-w-0">
                    <div
                      className={`text-sm font-medium truncate ${designActive ? "text-blue-300" : "text-slate-300"}`}
                    >
                      {design.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {design.summary.totalArea.toFixed(0)} m² •{" "}
                      {design.summary.equipmentCount} units
                    </div>
                  </div>
                </button>

                {/* Design Actions */}
                <div className="opacity-0 group-hover/design:opacity-100 transition-opacity flex gap-1">
                  <button
                    onClick={() => loadDesign(design.id)}
                    className="p-1 hover:bg-blue-500/20 rounded text-blue-400 hover:text-blue-300"
                    title="Load Design"
                  >
                    <EyeIcon className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => deleteDesign(design.id)}
                    className="p-1 hover:bg-red-500/20 rounded text-red-400 hover:text-red-300"
                    title="Delete Design"
                  >
                    <TrashIcon className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderMenuItem = (item: MenuItem, index: number) => {
    const isACStation = item.id === "ac-station";
    const hasDesigns = isACStation && state.savedDesigns.length > 0;
    const hasChildren = item.children && item.children.length > 0;
    const isChildExpanded =
      hasChildren && state.expandedSections.includes(item.id);

    return (
      <li
        key={item.id}
        style={{ animationDelay: `${index * 50}ms` }}
        className="animate-fade-in"
      >
        {/* Main Menu Button */}
        <div className="relative">
          {renderMenuButton(item)}

          {/* Special handling for AC Station saved designs count */}
          {isACStation && hasDesigns && !state.sidebarCollapsed && (
            <button
              onClick={() => toggleSectionExpanded(item.id)}
              className="absolute right-2 top-3 flex items-center gap-2 z-20"
            >
              <span className="bg-white/20 text-xs px-2 py-1 rounded-full font-bold">
                {state.savedDesigns.length}
              </span>
              <div className="p-1 hover:bg-white/20 rounded">
                {state.expandedSections.includes(item.id) ? (
                  <ChevronUpIcon className="w-4 h-4" />
                ) : (
                  <ChevronDownIcon className="w-4 h-4" />
                )}
              </div>
            </button>
          )}
        </div>

        {/* Child Menu Items - No nested <li> elements */}
        {hasChildren && isChildExpanded && !state.sidebarCollapsed && (
          <div className="mt-2 space-y-1">
            {item.children!.map((child, childIndex) => (
              <div key={child.id} className="animate-fade-in">
                {renderMenuButton(child, true)}
              </div>
            ))}
          </div>
        )}

        {/* AC Station Saved Designs - No nested <li> elements */}
        {renderACStationDesigns(item)}
      </li>
    );
  };

  return (
    <div
      className={`
      ${state.sidebarCollapsed ? "w-20" : "w-72"} 
      bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white 
      transition-all duration-500 ease-in-out
      sticky top-0 h-screen overflow-y-auto shadow-2xl border-r border-slate-700/50
      backdrop-blur-lg
    `}
    >
      {/* Header with enhanced styling */}
      <div className="relative p-6 border-b border-slate-700/50 h-20 bg-gradient-to-r from-slate-800 to-slate-700">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10"></div>
        <div className="relative flex items-center justify-between">
          <div
            className={`transition-all duration-500 flex items-center gap-3 ${state.sidebarCollapsed ? "opacity-0 w-0" : "opacity-100"}`}
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                AC Station Designer
              </h1>
              <p className="text-xs text-slate-400">for Textile Industry</p>
            </div>
          </div>
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-xl hover:bg-slate-700/50 transition-all duration-300 hover:scale-110 
                       bg-slate-800/50 backdrop-blur-sm border border-slate-600/30 shadow-lg"
            title="Toggle Sidebar"
          >
            {state.sidebarCollapsed ? (
              <ChevronRightIcon className="w-5 h-5" />
            ) : (
              <ChevronLeftIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Enhanced Menu Items with Hierarchical Structure */}
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => renderMenuItem(item, index))}
        </ul>

        {/* Enhanced footer with copyright */}
        {!state.sidebarCollapsed && (
          <div className="mt-8 p-4 bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl border border-slate-600/30">
            <div className="text-center">
              <div className="text-xs text-slate-400 mb-2">
                AC Station Designer for Textile
              </div>
              <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
                <SparklesIcon className="w-3 h-3" />
                Professional Edition
                <SparklesIcon className="w-3 h-3" />
              </div>
              <div className="mt-3 pt-3 border-t border-slate-600/30">
                <div className="text-xs text-slate-400 mb-1">
                  © 2024 CIINC & Gerami
                </div>
                <div className="text-xs text-slate-500">
                  All Rights Reserved
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}
