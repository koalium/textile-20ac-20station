import React from "react";
import { Block } from "../shared/Block";

export function PlanDrawing() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-cyan-500 pb-4">
        Plan & Drawing
      </h2>
      <Block
        title="Drawing Tools"
        defaultExpanded
        gradient="from-cyan-50 to-blue-50"
      >
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">
            Drawing and plan tools coming soon...
          </p>
        </div>
      </Block>
    </div>
  );
}
