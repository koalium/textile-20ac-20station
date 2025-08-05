import React from 'react';
import { Block } from '../shared/Block';

export function FanMotors() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-purple-500 pb-4">
        Fan & Motors
      </h2>
      <Block title="LUWA Fan Selection" defaultExpanded gradient="from-purple-50 to-indigo-50">
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">LUWA fan database and selection tools coming soon...</p>
        </div>
      </Block>
    </div>
  );
}
