import React from "react";

interface FormFieldProps {
  label: string;
  type?: "text" | "number" | "textarea" | "select";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  options?: { value: string; label: string }[];
  min?: string;
  max?: string;
  step?: string;
  rows?: number;
  className?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export function FormField({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  options,
  min,
  max,
  step,
  rows = 3,
  className = "",
  icon: IconComponent,
}: FormFieldProps) {
  const baseInputClass = `
    w-full px-4 py-3 border-2 border-slate-200 rounded-xl shadow-sm
    focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500
    transition-all duration-300 ease-in-out
    bg-white/80 backdrop-blur-sm
    hover:border-slate-300 hover:shadow-md
    placeholder-slate-400
    group-hover:border-blue-300
  `;

  const renderInput = () => {
    switch (type) {
      case "textarea":
        return (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            className={`${baseInputClass} resize-none`}
          />
        );

      case "select":
        return (
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`${baseInputClass} cursor-pointer`}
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
          <div className="relative">
            <input
              type={type}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              min={min}
              max={max}
              step={step}
              className={`${baseInputClass} ${IconComponent ? "pl-12" : ""}`}
            />
            {IconComponent && (
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                <IconComponent className="w-5 h-5" />
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className={`mb-6 group ${className}`}>
      <label
        className="block text-sm font-semibold text-slate-700 mb-3 
                        flex items-center gap-2 tracking-wide"
      >
        {IconComponent && <IconComponent className="w-4 h-4 text-slate-500" />}
        {label}
        <div className="flex-1 h-px bg-gradient-to-r from-slate-300 to-transparent"></div>
      </label>
      <div className="relative">
        {renderInput()}

        {/* Focus indicator */}
        <div
          className="absolute inset-0 rounded-xl border-2 border-blue-500 opacity-0 
                        scale-95 transition-all duration-300 pointer-events-none
                        group-focus-within:opacity-20 group-focus-within:scale-100"
        ></div>
      </div>
    </div>
  );
}
