import React from 'react';
import { Block } from '../shared/Block';

export function BOM() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-indigo-500 pb-4">
        BOM
      </h2>
      <Block title="Bill of Materials" defaultExpanded gradient="from-indigo-50 to-purple-50">
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">Bill of materials management coming soon...</p>
        </div>
      </Block>
    </div>
  );
}
