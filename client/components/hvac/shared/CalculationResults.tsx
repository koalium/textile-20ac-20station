import React from "react";
import {
  ChartBarIcon,
  ClipboardDocumentIcon,
} from "@heroicons/react/24/outline";

interface ResultItem {
  label: string;
  value: string | number;
  unit?: string;
  onClick?: () => void;
}

interface CalculationResultsProps {
  results: ResultItem[];
  className?: string;
  title?: string;
}

export function CalculationResults({
  results,
  className = "",
  title,
}: CalculationResultsProps) {
  const formatValue = (value: string | number): string => {
    if (typeof value === "number") {
      return value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    }
    return value;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text.replace(/,/g, ""));
  };

  return (
    <div className={`mt-8 ${className}`}>
      {title && (
        <div className="mb-6 flex items-center gap-3">
          <ChartBarIcon className="w-6 h-6 text-blue-600" />
          <h4 className="text-lg font-bold text-slate-800 tracking-wide">
            {title}
          </h4>
          <div className="flex-1 h-px bg-gradient-to-r from-blue-300 to-transparent"></div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {results.map((result, index) => (
          <div
            key={index}
            className={`
              group relative p-6 bg-gradient-to-br from-white to-slate-50 
              border border-slate-200 rounded-2xl shadow-lg
              transition-all duration-500 hover:shadow-2xl hover:scale-105
              ${result.onClick ? "cursor-pointer hover:from-blue-50 hover:to-indigo-50" : ""}
              overflow-hidden
            `}
            onClick={result.onClick}
            onDoubleClick={() => copyToClipboard(formatValue(result.value))}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Background gradient animation */}
            <div
              className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 
                            opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            ></div>

            {/* Decorative corner element */}
            <div
              className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-blue-500/10 to-transparent 
                            rounded-bl-3xl transform translate-x-2 -translate-y-2"
            ></div>

            <div className="relative z-10">
              {/* Label */}
              <div className="text-sm font-medium text-slate-600 mb-2 flex items-center justify-between">
                <span className="tracking-wide">{result.label}</span>
                {result.onClick && (
                  <ClipboardDocumentIcon className="w-4 h-4 opacity-0 group-hover:opacity-50 transition-opacity duration-300" />
                )}
              </div>

              {/* Value */}
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-800 tracking-tight">
                  {formatValue(result.value)}
                </span>
                {result.unit && (
                  <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
                    {result.unit}
                  </span>
                )}
              </div>

              {/* Hover indicator */}
              {result.onClick && (
                <div
                  className="mt-3 text-xs text-slate-400 opacity-0 group-hover:opacity-100 
                                transition-opacity duration-300 flex items-center gap-1"
                >
                  <span>Double-click to copy</span>
                  <div className="w-1 h-1 bg-slate-400 rounded-full animate-pulse"></div>
                </div>
              )}
            </div>

            {/* Animated border */}
            <div
              className="absolute inset-0 rounded-2xl border-2 border-blue-500 opacity-0 
                            scale-95 group-hover:opacity-20 group-hover:scale-100 
                            transition-all duration-500 pointer-events-none"
            ></div>
          </div>
        ))}
      </div>

      {/* Info text */}
      <div className="mt-6 text-center">
        <p className="text-sm text-slate-500 flex items-center justify-center gap-2">
          <ClipboardDocumentIcon className="w-4 h-4" />
          Double-click any result to copy to clipboard
        </p>
      </div>
    </div>
  );
}
