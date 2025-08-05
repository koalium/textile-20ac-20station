import React from 'react';
import { useHVAC } from '../../context/HVACContext';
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
} from '@heroicons/react/24/outline';

const menuItems = [
  { id: 'problem-definition', icon: QuestionMarkCircleIcon, label: 'Problem Definition' },
  { id: 'building-dimension', icon: BuildingOfficeIcon, label: 'Building Dimension' },
  { id: 'load-estimation', icon: ScaleIcon, label: 'Load Estimation' },
  { id: 'ac-station', icon: CubeIcon, label: 'AC Station' },
  { id: 'airflow-calculation', icon: WrenchScrewdriverIcon, label: 'AirFlow Calculation' },
  { id: 'duct-ventilation', icon: MapIcon, label: 'Duct & Ventilation' },
  { id: 'rotary-filtration', icon: FunnelIcon, label: 'Rotary Filtration' },
  { id: 'air-washer', icon: Square3Stack3DIcon, label: 'Air Washer' },
  { id: 'damper-coil', icon: Cog6ToothIcon, label: 'Damper & Coil' },
  { id: 'fan-motors', icon: WrenchScrewdriverIcon, label: 'Fan & Motors' },
  { id: 'report', icon: DocumentTextIcon, label: 'Report' },
  { id: 'bom', icon: ListBulletIcon, label: 'BOM' },
  { id: 'plan-drawing', icon: PencilSquareIcon, label: 'Plan & Drawing' },
  { id: 'heat-exchangers', icon: ArrowsRightLeftIcon, label: 'Heat Exchangers' },
  { id: 'humidifier', icon: CloudIcon, label: 'Humidifier' },
  { id: 'dehumidifier', icon: CloudArrowDownIcon, label: 'Dehumidifier' },
  { id: 'file-database', icon: CircleStackIcon, label: 'File & Database' },
];

export function Sidebar() {
  const { state, dispatch } = useHVAC();

  const toggleSidebar = () => {
    dispatch({ type: 'TOGGLE_SIDEBAR' });
  };

  const setActiveSection = (sectionId: string) => {
    dispatch({ type: 'SET_ACTIVE_SECTION', payload: sectionId });
  };

  return (
    <div className={`
      ${state.sidebarCollapsed ? 'w-16' : 'w-64'} 
      bg-slate-800 text-white transition-all duration-300 ease-in-out
      sticky top-0 h-screen overflow-y-auto
    `}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700 h-16">
        <div className={`transition-all duration-300 ${state.sidebarCollapsed ? 'opacity-0 w-0' : 'opacity-100'}`}>
          <h1 className="text-lg font-bold whitespace-nowrap">HVAC Designer</h1>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-1 rounded hover:bg-slate-700 transition-colors"
          title="Toggle Sidebar"
        >
          {state.sidebarCollapsed ? (
            <ChevronRightIcon className="w-5 h-5" />
          ) : (
            <ChevronLeftIcon className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="p-2">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = state.activeSection === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveSection(item.id)}
                  className={`
                    w-full flex items-center p-3 rounded-lg transition-all duration-200
                    ${isActive 
                      ? 'bg-blue-600 text-white shadow-lg transform translate-x-1' 
                      : 'hover:bg-slate-700 text-slate-300 hover:text-white'
                    }
                  `}
                  title={state.sidebarCollapsed ? item.label : undefined}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className={`
                    ml-3 transition-all duration-300 whitespace-nowrap
                    ${state.sidebarCollapsed ? 'opacity-0 w-0' : 'opacity-100'}
                  `}>
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
