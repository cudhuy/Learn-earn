import React from 'react';
import { Heart, ExternalLink } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';

export const Footer: React.FC = () => {
  const { isDark } = useThemeStore();

  return (
    <footer className={`${
      isDark ? 'bg-gray-900 text-white border-gray-800' : 'bg-gray-100 text-gray-900 border-gray-200'
    } border-t transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <h3 className={`text-xl font-bold mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              LearnEarn Hub
            </h3>
            <p className={`${
              isDark ? 'text-gray-300' : 'text-gray-600'
            } mb-4`}>
              The ultimate platform for creators to build AI-powered micro-courses 
              and earn from their expertise. Join thousands of learners and creators 
              building the future of education.
            </p>
            <div className={`flex items-center space-x-2 text-sm ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <span>Built with</span>
              <Heart className="w-4 h-4 text-red-500 fill-current" />
              <span>using</span>
              <a
                href="https://bolt.new"
                target="_blank"
                rel="noopener noreferrer"
                className={`${
                  isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-700'
                } flex items-center space-x-1 transition-colors`}
              >
                <span>Bolt.new</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className={`text-lg font-semibold mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Platform
            </h4>
            <ul className={`space-y-2 ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            }`}>
              <li>
                <a 
                  href="/courses" 
                  className={`${
                    isDark ? 'hover:text-white' : 'hover:text-gray-900'
                  } transition-colors`}
                >
                  Browse Courses
                </a>
              </li>
              <li>
                <a 
                  href="/create-course" 
                  className={`${
                    isDark ? 'hover:text-white' : 'hover:text-gray-900'
                  } transition-colors`}
                >
                  Create Course
                </a>
              </li>
              <li>
                <a 
                  href="/meme-quiz" 
                  className={`${
                    isDark ? 'hover:text-white' : 'hover:text-gray-900'
                  } transition-colors`}
                >
                  Meme Quiz
                </a>
              </li>
              <li>
                <a 
                  href="/certificates" 
                  className={`${
                    isDark ? 'hover:text-white' : 'hover:text-gray-900'
                  } transition-colors`}
                >
                  Certificates
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className={`text-lg font-semibold mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Support
            </h4>
            <ul className={`space-y-2 ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            }`}>
              <li>
                <a 
                  href="/help" 
                  className={`${
                    isDark ? 'hover:text-white' : 'hover:text-gray-900'
                  } transition-colors`}
                >
                  Help Center
                </a>
              </li>
              <li>
                <a 
                  href="/contact" 
                  className={`${
                    isDark ? 'hover:text-white' : 'hover:text-gray-900'
                  } transition-colors`}
                >
                  Contact Us
                </a>
              </li>
              <li>
                <a 
                  href="/privacy" 
                  className={`${
                    isDark ? 'hover:text-white' : 'hover:text-gray-900'
                  } transition-colors`}
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a 
                  href="/terms" 
                  className={`${
                    isDark ? 'hover:text-white' : 'hover:text-gray-900'
                  } transition-colors`}
                >
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className={`border-t ${
          isDark ? 'border-gray-800' : 'border-gray-200'
        } mt-8 pt-8 flex flex-col md:flex-row justify-between items-center`}>
          <p className={`${
            isDark ? 'text-gray-400' : 'text-gray-500'
          } text-sm`}>
            © 2025 LearnEarn Hub. All rights reserved.
          </p>
          <div className="flex items-center space-x-2 mt-4 md:mt-0">
            <span className={`${
              isDark ? 'text-gray-400' : 'text-gray-500'
            } text-sm`}>
              Powered by:
            </span>
            <div className={`flex items-center space-x-4 text-xs ${
              isDark ? 'text-gray-500' : 'text-gray-400'
            }`}>
              <span>Supabase</span>
              <span>•</span>
              <span>Tavus</span>
              <span>•</span>
              <span>ElevenLabs</span>
              <span>•</span>
              <span>Algorand</span>
              <span>•</span>
              <span>RevenueCat</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};