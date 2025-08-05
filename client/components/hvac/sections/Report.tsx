import React from 'react';
import { Block } from '../shared/Block';

export function Report() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-red-500 pb-4">Report</h2>
      <Block title="Generate Report" defaultExpanded><div className="text-center py-8"><p className="text-gray-600 text-lg">Report generation tools coming soon...</p></div></Block>
    </div>
  );
}

export function BOM() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-indigo-500 pb-4">BOM</h2>
      <Block title="Bill of Materials" defaultExpanded><div className="text-center py-8"><p className="text-gray-600 text-lg">Bill of materials management coming soon...</p></div></Block>
    </div>
  );
}

export function PlanDrawing() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-cyan-500 pb-4">Plan & Drawing</h2>
      <Block title="Drawing Tools" defaultExpanded><div className="text-center py-8"><p className="text-gray-600 text-lg">Drawing and plan tools coming soon...</p></div></Block>
    </div>
  );
}

export function HeatExchangers() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-orange-500 pb-4">Heat Exchangers</h2>
      <Block title="Exchanger Sizing" defaultExpanded><div className="text-center py-8"><p className="text-gray-600 text-lg">Heat exchanger sizing tools coming soon...</p></div></Block>
    </div>
  );
}

export function Humidifier() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-blue-500 pb-4">Humidifier</h2>
      <Block title="Humidifier Selection" defaultExpanded><div className="text-center py-8"><p className="text-gray-600 text-lg">Humidifier selection tools coming soon...</p></div></Block>
    </div>
  );
}

export function Dehumidifier() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-pink-500 pb-4">Dehumidifier</h2>
      <Block title="Dehumidifier Selection" defaultExpanded><div className="text-center py-8"><p className="text-gray-600 text-lg">Dehumidifier selection tools coming soon...</p></div></Block>
    </div>
  );
}

export function FileDatabase() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-gray-500 pb-4">File & Database</h2>
      <Block title="Manage Files" defaultExpanded><div className="text-center py-8"><p className="text-gray-600 text-lg">File and database management coming soon...</p></div></Block>
    </div>
  );
}
