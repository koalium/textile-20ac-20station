import React, { useState } from "react";
import {
  QuestionMarkCircleIcon,
  BookOpenIcon,
  Cog6ToothIcon,
  ChevronUpIcon,
  ArrowUpIcon,
} from "@heroicons/react/24/outline";

export function FloatingActions() {
  const [isExpanded, setIsExpanded] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const actions = [
    {
      icon: BookOpenIcon,
      label: "Documentation",
      color: "bg-blue-500 hover:bg-blue-600",
    },
    {
      icon: QuestionMarkCircleIcon,
      label: "Help & Support",
      color: "bg-green-500 hover:bg-green-600",
    },
    {
      icon: Cog6ToothIcon,
      label: "Settings",
      color: "bg-purple-500 hover:bg-purple-600",
    },
  ];

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {/* Action buttons */}
      <div
        className={`
        transition-all duration-500 ease-out space-y-3 mb-4
        ${isExpanded ? "opacity-100 transform translate-y-0" : "opacity-0 transform translate-y-8 pointer-events-none"}
      `}
      >
        {actions.map((action, index) => (
          <div
            key={action.label}
            className={`
              ${action.color} text-white p-3 rounded-full shadow-lg
              transition-all duration-300 hover:scale-110 cursor-pointer
              backdrop-blur-sm border border-white/20
            `}
            style={{ animationDelay: `${index * 100}ms` }}
            title={action.label}
          >
            <action.icon className="w-5 h-5" />
          </div>
        ))}

        {/* Scroll to top */}
        <div
          onClick={scrollToTop}
          className="bg-slate-600 hover:bg-slate-700 text-white p-3 rounded-full shadow-lg
                     transition-all duration-300 hover:scale-110 cursor-pointer
                     backdrop-blur-sm border border-white/20"
          title="Scroll to Top"
        >
          <ArrowUpIcon className="w-5 h-5" />
        </div>
      </div>

      {/* Main toggle button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`
          w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 text-white 
          rounded-full shadow-2xl flex items-center justify-center
          transition-all duration-300 hover:scale-110 hover:shadow-3xl
          backdrop-blur-sm border border-white/20
          ${isExpanded ? "rotate-45" : "hover:rotate-12"}
        `}
      >
        <ChevronUpIcon
          className={`w-6 h-6 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
        />
      </button>
    </div>
  );
}
