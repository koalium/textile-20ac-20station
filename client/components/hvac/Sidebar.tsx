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
} from "@heroicons/react/24/outline";

const menuItems = [
  {
    id: "problem-definition",
    icon: QuestionMarkCircleIcon,
    label: "Problem Definition",
    color: "from-red-500 to-pink-500",
  },
  {
    id: "building-dimension",
    icon: BuildingOfficeIcon,
    label: "Building Dimension",
    color: "from-green-500 to-emerald-500",
  },
  {
    id: "load-estimation",
    icon: ScaleIcon,
    label: "Load Estimation",
    color: "from-orange-500 to-yellow-500",
  },
  {
    id: "ac-station",
    icon: CubeIcon,
    label: "AC Station",
    color: "from-purple-500 to-indigo-500",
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
    id: "fan-motors",
    icon: AdjustmentsHorizontalIcon,
    label: "Fan & Motors",
    color: "from-purple-500 to-pink-500",
  },
  {
    id: "report",
    icon: DocumentTextIcon,
    label: "Report",
    color: "from-red-500 to-orange-500",
  },
  {
    id: "bom",
    icon: ListBulletIcon,
    label: "BOM",
    color: "from-indigo-500 to-purple-500",
  },
  {
    id: "plan-drawing",
    icon: PencilSquareIcon,
    label: "Plan & Drawing",
    color: "from-cyan-500 to-blue-500",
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
    id: "file-database",
    icon: CircleStackIcon,
    label: "File & Database",
    color: "from-gray-500 to-slate-500",
  },
];

export function Sidebar() {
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
                HVAC Designer
              </h1>
              <p className="text-xs text-slate-400">Professional Tools</p>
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

      {/* Enhanced Menu Items */}
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = state.activeSection === item.id;

            return (
              <li
                key={item.id}
                style={{ animationDelay: `${index * 50}ms` }}
                className="animate-fade-in"
              >
                <button
                  onClick={() => setActiveSection(item.id)}
                  className={`
                    w-full flex items-center p-3 rounded-xl transition-all duration-300 group
                    relative overflow-hidden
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
                  `}
                  >
                    <Icon className="w-full h-full" />
                  </div>

                  {/* Text with smooth transitions */}
                  <span
                    className={`
                    relative z-10 ml-4 transition-all duration-500 font-medium
                    ${state.sidebarCollapsed ? "opacity-0 w-0 ml-0" : "opacity-100"}
                    ${isActive ? "text-white font-semibold" : ""}
                  `}
                  >
                    {item.label}
                  </span>

                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute right-2 w-2 h-2 bg-white rounded-full shadow-lg animate-pulse"></div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Enhanced footer */}
        {!state.sidebarCollapsed && (
          <div className="mt-8 p-4 bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl border border-slate-600/30">
            <div className="text-center">
              <div className="text-xs text-slate-400 mb-2">
                Advanced HVAC Design
              </div>
              <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
                <SparklesIcon className="w-3 h-3" />
                Professional Edition
                <SparklesIcon className="w-3 h-3" />
              </div>
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}
