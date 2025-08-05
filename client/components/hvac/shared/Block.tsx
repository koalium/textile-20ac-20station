import React, { useState } from "react";
import {
  ChevronUpIcon,
  ChevronDownIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";

interface BlockProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  className?: string;
  gradient?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export function Block({
  title,
  children,
  defaultExpanded = false,
  className = "",
  gradient = "from-blue-50 via-indigo-50 to-purple-50",
  icon: IconComponent,
}: BlockProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div
      className={`
      mb-8 border border-slate-200/50 rounded-2xl overflow-hidden shadow-xl
      bg-gradient-to-br ${gradient} backdrop-blur-sm
      hover:shadow-2xl transition-all duration-500 hover:scale-[1.02]
      ${className}
    `}
    >
      {/* Enhanced Header */}
      <div
        className="bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 text-white p-6 cursor-pointer 
                   hover:from-slate-600 hover:via-slate-500 hover:to-slate-600 
                   transition-all duration-300 relative overflow-hidden group"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Animated background effect */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 
                        opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        ></div>

        {/* Moving background animation */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent 
                        -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
        ></div>

        <div className="relative z-10 flex justify-between items-center">
          <div className="flex items-center gap-4">
            {IconComponent && (
              <div
                className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center 
                              backdrop-blur-sm border border-white/20 shadow-lg"
              >
                <IconComponent className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3 className="font-bold text-xl tracking-wide drop-shadow-lg">
                {title}
              </h3>
              <div
                className="w-16 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400 mt-1 
                              transform origin-left transition-transform duration-500 
                              group-hover:scale-x-150"
              ></div>
            </div>
          </div>

          <button
            className="p-2 hover:bg-white/10 rounded-xl transition-all duration-300 
                             hover:scale-110 backdrop-blur-sm"
          >
            {isExpanded ? (
              <ChevronUpIcon className="w-6 h-6 transform transition-transform duration-300" />
            ) : (
              <ChevronDownIcon className="w-6 h-6 transform transition-transform duration-300" />
            )}
          </button>
        </div>
      </div>

      {/* Enhanced Content with smooth animations */}
      <div
        className={`
        transition-all duration-500 ease-in-out overflow-hidden
        ${isExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"}
      `}
      >
        <div className="p-8 bg-white/80 backdrop-blur-sm relative">
          {/* Decorative elements */}
          <div className="absolute top-4 right-4 opacity-5">
            <SparklesIcon className="w-12 h-12 text-slate-600" />
          </div>

          {/* Content with fade-in animation */}
          <div
            className={`
            transition-all duration-700 delay-200
            ${isExpanded ? "transform translate-y-0 opacity-100" : "transform translate-y-4 opacity-0"}
          `}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
