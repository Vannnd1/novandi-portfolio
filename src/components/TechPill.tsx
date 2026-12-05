import React from 'react';

interface TechPillProps {
  name: string;
  size?: 'sm' | 'base';
  className?: string;
}

export const TechPill: React.FC<TechPillProps> = ({ name, size = 'base', className = '' }) => {
  const normalized = name.toLowerCase();

  const getBadgeClass = (tech: string) => {
    if (tech === 'next.js' || tech.includes('typescript') || tech.includes('fastapi') || tech.includes('express')) {
      return 'bg-white dark:bg-[#0d1930] text-[#0c192c] dark:text-[#f0f7ff] border-[#cfe2f5] dark:border-[#1e355c]';
    }
    if (tech === 'react.js' || tech.includes('react') || tech.includes('golang') || tech.includes('frontend')) {
      return 'bg-[#bae6fd] text-[#082f49] border-[#38bdf8]';
    }
    if (tech === 'supabase' || tech.includes('sql') || tech.includes('mongo') || tech.includes('node')) {
      return 'bg-[#99f6e4] text-[#042f2e] border-[#2dd4bf]';
    }
    if (tech === 'python' || tech.includes('javascript')) {
      return 'bg-[#bfdbfe] text-[#172554] border-[#60a5fa]';
    }
    if (tech === 'xgboost' || tech.includes('numba') || tech.includes('crypto')) {
      return 'bg-[#c7d2fe] text-[#1e1b4b] border-[#818cf8]';
    }
    if (tech === 'nest.js' || tech.includes('tensorflow') || tech.includes('huggingface') || tech.includes('opencv') || tech.includes('nist')) {
      return 'bg-[#a5f3fc] text-[#083344] border-[#22d3ee]';
    }
    return 'bg-white dark:bg-[#0d1930] text-[#0c192c] dark:text-[#f0f7ff] border-[#cfe2f5] dark:border-[#1e355c]';
  };

  const sizeClasses = size === 'sm' ? 'text-xs sm:text-sm px-2.5 py-1' : 'text-base px-3 py-1.5';

  return (
    <span
      className={`inline-flex items-center font-space font-medium rounded-full border transition-transform duration-150 hover:scale-105 select-none leading-none ${sizeClasses} ${getBadgeClass(
        normalized
      )} ${className}`}
    >
      {name}
    </span>
  );
};
