import React, { useState } from 'react';
import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/outline';

interface BlockProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  className?: string;
  gradient?: string;
}

export function Block({ 
  title, 
  children, 
  defaultExpanded = false, 
  className = '',
  gradient = 'from-blue-50 to-indigo-50'
}: BlockProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className={`mb-6 border border-gray-200 rounded-lg overflow-hidden shadow-sm bg-gradient-to-r ${gradient} ${className}`}>
      <div 
        className="bg-slate-600 text-white p-4 cursor-pointer hover:bg-slate-700 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-lg">{title}</h3>
          <button className="p-1 hover:bg-slate-800 rounded">
            {isExpanded ? (
              <ChevronUpIcon className="w-5 h-5" />
            ) : (
              <ChevronDownIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
      
      {isExpanded && (
        <div className="p-6 bg-white">
          {children}
        </div>
      )}
    </div>
  );
}
