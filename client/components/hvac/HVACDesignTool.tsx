import React from 'react';
import { useHVAC } from '../../context/HVACContext';
import { Sidebar } from './Sidebar';
import { MainContent } from './MainContent';

export function HVACDesignTool() {
  const { state } = useHVAC();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <MainContent />
    </div>
  );
}
