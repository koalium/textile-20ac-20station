import React from "react";
import { Block } from "../shared/Block";

export function FileDatabase() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-gray-500 pb-4">
        File & Database
      </h2>
      <Block
        title="Manage Files"
        defaultExpanded
        gradient="from-gray-50 to-slate-50"
      >
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">
            File and database management coming soon...
          </p>
        </div>
      </Block>
    </div>
  );
}
