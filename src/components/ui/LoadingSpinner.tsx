import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4"
        >
          <BookOpen className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-xl font-semibold text-white mb-2">LearnEarn Hub</h2>
        <p className="text-purple-200">Loading your learning experience...</p>
      </motion.div>
    </div>
  );
};