import React from 'react';

interface ResultItem {
  label: string;
  value: string | number;
  unit?: string;
  onClick?: () => void;
}

interface CalculationResultsProps {
  results: ResultItem[];
  className?: string;
}

export function CalculationResults({ results, className = '' }: CalculationResultsProps) {
  const formatValue = (value: string | number): string => {
    if (typeof value === 'number') {
      return value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    }
    return value;
  };

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6 ${className}`}>
      {results.map((result, index) => (
        <div
          key={index}
          className={`
            p-4 bg-blue-50 border-l-4 border-blue-500 rounded-lg shadow-sm
            transition-all duration-200 hover:shadow-md
            ${result.onClick ? 'cursor-pointer hover:bg-blue-100' : ''}
          `}
          onClick={result.onClick}
          onDoubleClick={result.onClick}
        >
          <div className="text-sm text-gray-600 mb-1">
            {result.label}
          </div>
          <div className="text-lg font-bold text-slate-800">
            {formatValue(result.value)}
            {result.unit && <span className="text-sm font-normal text-gray-600 ml-1">{result.unit}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
