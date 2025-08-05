import React from 'react';

interface FormFieldProps {
  label: string;
  type?: 'text' | 'number' | 'textarea' | 'select';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  options?: { value: string; label: string }[];
  min?: string;
  max?: string;
  step?: string;
  rows?: number;
  className?: string;
}

export function FormField({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  options,
  min,
  max,
  step,
  rows = 3,
  className = ''
}: FormFieldProps) {
  const baseInputClass = `
    w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm
    focus:ring-2 focus:ring-blue-500 focus:border-blue-500
    transition-colors duration-200
  `;

  const renderInput = () => {
    switch (type) {
      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            className={baseInputClass}
          />
        );
      
      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={baseInputClass}
          >
            {options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      
      default:
        return (
          <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            min={min}
            max={max}
            step={step}
            className={baseInputClass}
          />
        );
    }
  };

  return (
    <div className={`mb-4 ${className}`}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      {renderInput()}
    </div>
  );
}
