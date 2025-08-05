import React from "react";
import { Block } from "../shared/Block";

export function DamperCoil() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-green-500 pb-4">
        Damper & Coil
      </h2>
      <Block
        title="Damper & Coil Selection"
        defaultExpanded
        gradient="from-green-50 to-emerald-50"
      >
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">
            Damper and coil sizing tools coming soon...
          </p>
        </div>
      </Block>
    </div>
  );
}
