import React from 'react';
import { Block } from '../shared/Block';

export function Report() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-red-500 pb-4">
        Report
      </h2>
      <Block title="Generate Report" defaultExpanded gradient="from-red-50 to-pink-50">
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">Report generation tools coming soon...</p>
        </div>
      </Block>
    </div>
  );
}
