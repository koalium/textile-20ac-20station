import React from "react";
import { SparklesIcon } from "@heroicons/react/24/outline";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  message?: string;
}

export function LoadingSpinner({ size = "md", message }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-12 h-12",
    lg: "w-16 h-16",
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      {/* Animated spinner */}
      <div className="relative">
        {/* Outer ring */}
        <div
          className={`
          ${sizeClasses[size]} border-4 border-slate-200 rounded-full
          animate-spin border-t-blue-500 border-r-purple-500
        `}
        ></div>

        {/* Inner sparkle */}
        <div className="absolute inset-0 flex items-center justify-center">
          <SparklesIcon
            className={`
            ${size === "sm" ? "w-3 h-3" : size === "md" ? "w-6 h-6" : "w-8 h-8"}
            text-blue-500 animate-pulse
          `}
          />
        </div>
      </div>

      {/* Loading message */}
      {message && (
        <div className="mt-4 text-center">
          <p className="text-slate-600 font-medium">{message}</p>
          <div className="flex items-center justify-center gap-1 mt-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-100"></div>
            <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce delay-200"></div>
          </div>
        </div>
      )}
    </div>
  );
}
