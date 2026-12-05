import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface SocialPillProps {
  href: string;
  icon?: React.ReactNode;
  label: string;
  variant: 'github' | 'linkedin' | 'gmail' | 'twitter' | 'instagram';
  tilt?: number;
}

export const SocialPill: React.FC<SocialPillProps> = ({ href, icon, label, variant, tilt = 0 }) => {
  const shouldReduceMotion = useReducedMotion();

  const getVariantStyles = () => {
    switch (variant) {
      case 'github':
        return 'bg-[#1d4ed8] hover:bg-[#1e40af] dark:bg-[#2563eb] dark:hover:bg-[#3b82f6] text-white shadow-[#2563eb]/25';
      case 'twitter':
      case 'linkedin':
        return 'bg-[#0284c7] hover:bg-[#0369a1] dark:bg-[#0891b2] dark:hover:bg-[#06b6d4] text-white shadow-[#0ea5e9]/25';
      case 'instagram':
      case 'gmail':
        return 'bg-[#0d9488] hover:bg-[#0f766e] dark:bg-[#14b8a6] dark:hover:bg-[#2dd4bf] dark:hover:text-[#042f2e] text-white shadow-[#14b8a6]/25';
      default:
        return 'bg-[#0c192c] text-white shadow-[#0c192c]/20';
    }
  };

  const isMailto = href.startsWith('mailto:');

  if (shouldReduceMotion) {
    return (
      <a
        href={href}
        target={isMailto ? undefined : '_blank'}
        rel={isMailto ? undefined : 'noreferrer'}
        style={{ transform: `rotate(${tilt}deg)` }}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] font-space text-lg font-medium shadow-xs align-baseline mx-1 select-none text-white no-underline ${getVariantStyles()}`}
      >
        {icon && <span className="w-4 h-4 shrink-0 flex items-center justify-center">{icon}</span>}
        <span className="leading-none">{label}</span>
      </a>
    );
  }

  return (
    <motion.a
      href={href}
      target={isMailto ? undefined : '_blank'}
      rel={isMailto ? undefined : 'noreferrer'}
      initial={{ rotate: tilt }}
      whileHover={{
        scale: 1.07,
        rotate: tilt !== 0 ? tilt * 1.35 : 1,
        y: -1.5,
        transition: { type: 'spring', stiffness: 450, damping: 20 },
      }}
      whileTap={{ scale: 0.94 }}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] font-space text-lg font-medium shadow-xs hover:shadow-md align-baseline mx-1 select-none text-white no-underline transition-colors duration-150 cursor-pointer ${getVariantStyles()}`}
    >
      {icon && <span className="w-4 h-4 shrink-0 flex items-center justify-center">{icon}</span>}
      <span className="leading-none">{label}</span>
    </motion.a>
  );
};
