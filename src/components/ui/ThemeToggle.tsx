import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';

export const ThemeToggle: React.FC = () => {
  const { isDark, toggleTheme } = useThemeStore();

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleTheme}
      className={`relative w-14 h-8 rounded-full p-1 transition-colors duration-300 ${
        isDark 
          ? 'bg-gray-700 border border-gray-600' 
          : 'bg-gray-200 border border-gray-300'
      }`}
    >
      <motion.div
        animate={{
          x: isDark ? 24 : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 500,
          damping: 30
        }}
        className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors duration-300 ${
          isDark 
            ? 'bg-purple-600 text-white' 
            : 'bg-yellow-500 text-white'
        }`}
      >
        {isDark ? (
          <Moon className="w-3 h-3" />
        ) : (
          <Sun className="w-3 h-3" />
        )}
      </motion.div>
    </motion.button>
  );
};