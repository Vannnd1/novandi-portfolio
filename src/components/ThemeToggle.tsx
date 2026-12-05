import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/useTheme';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { theme, toggleTheme, isDark } = useTheme();

  return (
    <motion.button
      type="button"
      onClick={() => toggleTheme()}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-200 cursor-pointer select-none bg-[#eaf4ff] hover:bg-[#d8ecff] dark:bg-[#0d1930] dark:hover:bg-[#142544] border border-[#cfe2f5] dark:border-[#1e355c] text-[#1e3a5f] dark:text-[#f0f7ff] focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#00d9ff] shadow-xs overflow-hidden ${className}`}
      title={isDark ? 'Aktifkan Mode Terang (Arctic Daylight)' : 'Aktifkan Mode Gelap (Aurora Night)'}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={theme}
          initial={{ scale: 0.45, rotate: isDark ? -90 : 90, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          exit={{ scale: 0.45, rotate: isDark ? 90 : -90, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 28 }}
          className="flex items-center justify-center"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-[#38bdf8] hover:text-[#67e8f9] transition-colors" />
          ) : (
            <Moon className="w-4 h-4 text-[#2563eb] hover:text-[#0ea5e9] transition-colors" />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.button>
  );
};
