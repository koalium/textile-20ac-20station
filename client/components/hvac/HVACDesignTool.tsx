import React from "react";
import { useHVAC } from "../../context/HVACContext";
import { SidebarNew as Sidebar } from "./SidebarNew";
import { MainContent } from "./MainContent";
import { FloatingActions } from "./shared/FloatingActions";
import { StatusIndicator } from "./shared/StatusIndicator";
import { ProjectManagerToolbar } from "../shared/ProjectManager";
import { ReportGeneratorToolbar } from "../shared/ReportGenerator";
import ErrorBoundary from "../shared/ErrorBoundary";

export function HVACDesignTool() {
  const { state } = useHVAC();

  return (
    <ErrorBoundary>
      <div className="flex flex-col min-h-screen bg-gray-50">
        {/* Top Toolbar */}
        <div className="bg-white border-b border-gray-200 px-6 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-gray-900">
                AC Station Designer for Textile
              </h1>
              <div className="h-6 w-px bg-gray-300"></div>
              <ProjectManagerToolbar />
            </div>
            <div className="flex items-center gap-2">
              <ReportGeneratorToolbar />
              <div className="h-6 w-px bg-gray-300"></div>
              <StatusIndicator compact />
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex flex-1 relative">
          <Sidebar />
          <MainContent />
          <FloatingActions />
        </div>
      </div>
    </ErrorBoundary>
  );
}
