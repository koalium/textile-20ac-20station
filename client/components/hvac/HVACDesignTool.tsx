import React from 'react';
import { useHVAC } from '../../context/HVACContext';
import { Sidebar } from './Sidebar';
import { MainContent } from './MainContent';
import { FloatingActions } from './shared/FloatingActions';
import { StatusIndicator } from './shared/StatusIndicator';

export function HVACDesignTool() {
  const { state } = useHVAC();

  return (
    <div className="flex min-h-screen bg-gray-50 relative">
      <Sidebar />
      <MainContent />
      <FloatingActions />
      <StatusIndicator />
    </div>
  );
}
