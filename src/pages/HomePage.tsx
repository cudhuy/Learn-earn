import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  Brain, 
  Coins, 
  Shield, 
  Globe, 
  Zap,
  ArrowRight,
  Play,
  Users,
  Award,
  Sparkles,
  Star
} from 'lucide-react';
import { useThemeStore } from '../store/themeStore';
import { HeroScene3D } from '../components/3d/HeroScene3D';
import { CourseCard3D } from '../components/3d/CourseCard3D';
import { InteractiveBackground } from '../components/3d/InteractiveBackground';

export const HomePage: React.FC = () => {
  const { isDark } = useThemeStore();

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Interactive Background */}
      <InteractiveBackground className="fixed inset-0 z-0" />
      
      {/* Hero Section */}
      <section className={`relative z-10 min-h-screen flex items-center ${
        isDark 
          ? 'bg-gradient-to-br from-purple-900/80 via-blue-900/80 to-indigo-900/80' 
          : 'bg-gradient-to-br from-purple-100/80 via-blue-100/80 to-indigo-100/80'
      } backdrop-blur-sm`}>
        {/* 3D Hero Scene */}
        <HeroScene3D className="absolute inset-0 z-0" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="flex items-center justify-center mb-6"
            >
              <Sparkles className={`w-8 h-8 ${
                isDark ? 'text-purple-400' : 'text-purple-600'
              } mr-3`} />
              <h1 className={`text-5xl md:text-7xl font-bold ${
                isDark ? 'text-white' : 'text-gray-900'
              } drop-shadow-2xl`}>
                Learn<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Earn</span> Hub
              </h1>
              <Sparkles className={`w-8 h-8 ${
                isDark ? 'text-purple-400' : 'text-purple-600'
              } ml-3`} />
            </motion.div>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className={`text-xl md:text-2xl ${
                isDark ? 'text-gray-200' : 'text-gray-700'
              } mb-8 max-w-3xl mx-auto drop-shadow-lg`}
            >
              Create AI-powered micro-courses with stunning 3D interfaces, earn from your expertise, 
              and issue blockchain certificates in an immersive learning environment.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Link to="/auth?mode=signup">
                <motion.button
                  whileHover={{ scale: 1.05, rotateX: 5 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 flex items-center space-x-2 shadow-2xl transform-gpu"
                >
                  <span>Start Creating</span>
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>
              <Link to="/courses">
                <motion.button
                  whileHover={{ scale: 1.05, rotateX: -5 }}
                  whileTap={{ scale: 0.95 }}
                  className={`${
                    isDark 
                      ? 'bg-white/10 border-white/20 text-white hover:bg-white/20' 
                      : 'bg-white/80 border-gray-200 text-gray-900 hover:bg-white'
                  } backdrop-blur-sm border px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 flex items-center space-x-2 shadow-2xl transform-gpu`}
                >
                  <Play className="w-5 h-5" />
                  <span>Explore Courses</span>
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 3D Features Section */}
      <section className={`relative z-10 py-20 ${
        isDark ? 'bg-gray-900/90' : 'bg-white/90'
      } backdrop-blur-sm`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className={`text-4xl font-bold ${
              isDark ? 'text-white' : 'text-gray-900'
            } mb-4`}>
              Immersive Learning Experience
            </h2>
            <p className={`text-xl ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            } max-w-3xl mx-auto`}>
              Experience education in a whole new dimension with our 3D-powered platform
            </p>
          </motion.div>

          {/* 3D Course Cards */}
          <CourseCard3D className="h-96 mb-16" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: 'AI-Powered 3D Tutors',
                description: 'Interactive 3D avatars powered by Tavus AI that guide you through lessons with spatial awareness.',
                color: 'purple',
                gradient: 'from-purple-500 to-purple-700'
              },
              {
                icon: Coins,
                title: 'Immersive Monetization',
                description: 'Create premium 3D learning experiences and earn more with engaging spatial content.',
                color: 'green',
                gradient: 'from-green-500 to-green-700'
              },
              {
                icon: Shield,
                title: '3D Blockchain Certificates',
                description: 'Visualize your achievements in 3D space with interactive NFT certificates on Algorand.',
                color: 'blue',
                gradient: 'from-blue-500 to-blue-700'
              },
              {
                icon: BookOpen,
                title: 'Spatial Course Creation',
                description: 'Design courses in 3D space with immersive environments and interactive elements.',
                color: 'orange',
                gradient: 'from-orange-500 to-orange-700'
              },
              {
                icon: Globe,
                title: '3D Custom Domains',
                description: 'Deploy your 3D learning environments to custom domains with full spatial navigation.',
                color: 'teal',
                gradient: 'from-teal-500 to-teal-700'
              },
              {
                icon: Zap,
                title: 'Interactive 3D Quizzes',
                description: 'Engage learners with spatial meme quizzes and 3D interactive assessments.',
                color: 'pink',
                gradient: 'from-pink-500 to-pink-700'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ 
                  scale: 1.05,
                  y: -10,
                  rotateX: 5,
                  rotateY: 5
                }}
                className={`${
                  isDark 
                    ? 'bg-gray-800/50 border-gray-700 hover:bg-gray-700/50' 
                    : 'bg-white/50 border-gray-200 hover:shadow-2xl'
                } backdrop-blur-sm rounded-xl border p-6 transition-all duration-300 transform-gpu perspective-1000`}
              >
                <motion.div 
                  className={`w-12 h-12 bg-gradient-to-r ${feature.gradient} rounded-lg flex items-center justify-center mb-4 shadow-lg`}
                  whileHover={{ rotateY: 180 }}
                  transition={{ duration: 0.6 }}
                >
                  <feature.icon className="w-6 h-6 text-white" />
                </motion.div>
                <h3 className={`text-xl font-semibold ${
                  isDark ? 'text-white' : 'text-gray-900'
                } mb-2`}>
                  {feature.title}
                </h3>
                <p className={`${
                  isDark ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3D Stats Section */}
      <section className={`relative z-10 py-20 ${
        isDark 
          ? 'bg-gradient-to-r from-purple-900/70 to-blue-900/70' 
          : 'bg-gradient-to-r from-purple-50/70 to-blue-50/70'
      } backdrop-blur-sm`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { icon: Users, value: '10K+', label: 'Active Creators' },
              { icon: BookOpen, value: '50K+', label: 'Courses Created' },
              { icon: Award, value: '100K+', label: 'Certificates Issued' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                whileHover={{ 
                  scale: 1.1,
                  rotateY: 10,
                  rotateX: 5
                }}
                className={`${
                  isDark 
                    ? 'bg-gray-800/60 border-gray-700' 
                    : 'bg-white/60 border-gray-200'
                } backdrop-blur-md rounded-xl p-8 shadow-2xl border transform-gpu perspective-1000`}
              >
                <motion.div 
                  className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg"
                  whileHover={{ rotateZ: 360 }}
                  transition={{ duration: 0.8 }}
                >
                  <stat.icon className="w-8 h-8 text-white" />
                </motion.div>
                <div className={`text-3xl font-bold ${
                  isDark ? 'text-white' : 'text-gray-900'
                } mb-2`}>
                  {stat.value}
                </div>
                <div className={`${
                  isDark ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3D CTA Section */}
      <section className={`relative z-10 py-20 ${
        isDark 
          ? 'bg-gradient-to-r from-purple-600/90 to-blue-600/90' 
          : 'bg-gradient-to-r from-purple-500/90 to-blue-500/90'
      } backdrop-blur-sm`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Enter the Future of Education?
            </h2>
            <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
              Join the revolution of 3D learning experiences with AI-powered courses 
              and immersive blockchain certificates.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/auth?mode=signup&role=creator">
                <motion.button
                  whileHover={{ 
                    scale: 1.05,
                    rotateX: 5,
                    rotateY: 5
                  }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white text-purple-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-all duration-300 shadow-2xl transform-gpu"
                >
                  Become a Creator
                </motion.button>
              </Link>
              <Link to="/auth?mode=signup&role=learner">
                <motion.button
                  whileHover={{ 
                    scale: 1.05,
                    rotateX: -5,
                    rotateY: -5
                  }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white hover:text-purple-600 transition-all duration-300 shadow-2xl transform-gpu"
                >
                  Start Learning
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};