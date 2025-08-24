import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Play, 
  Clock, 
  Users, 
  Star, 
  BookOpen, 
  Award, 
  CheckCircle,
  Lock,
  Heart,
  Share2,
  CreditCard
} from 'lucide-react';
import { useCourseStore } from '../store/courseStore';
import { useAuthStore } from '../store/authStore';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { PaymentModal } from '../components/payment/PaymentModal';
import { supabase } from '../lib/supabase';
import { emailAPI } from '../lib/integrations/email';
import toast from 'react-hot-toast';

export const CourseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { currentCourse, loading, fetchCourse } = useCourseStore();
  const { user } = useAuthStore();
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    if (id) {
      fetchCourse(id);
      checkEnrollment();
    }
  }, [id, user]);

  const checkEnrollment = async () => {
    if (!user || !id) return;

    const { data: enrollment } = await supabase
      .from('enrollments')
      .select('progress')
      .eq('user_id', user.id)
      .eq('course_id', id)
      .single();

    if (enrollment) {
      setIsEnrolled(true);
      setProgress(enrollment.progress);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      toast.error('Please sign in to enroll');
      return;
    }

    if (!currentCourse) return;

    // If it's a paid course, show payment modal
    if (currentCourse.price > 0) {
      setShowPaymentModal(true);
      return;
    }

    // Free enrollment
    setEnrolling(true);
    try {
      const { error } = await supabase
        .from('enrollments')
        .insert({
          user_id: user.id,
          course_id: currentCourse.id,
          progress: 0
        });

      if (error) throw error;

      // Update course enrollment count
      await supabase
        .from('courses')
        .update({ 
          enrollment_count: currentCourse.enrollment_count + 1 
        })
        .eq('id', currentCourse.id);

      // Send enrollment email
      await emailAPI.sendCourseEnrollmentEmail(
        user.email,
        user.full_name,
        currentCourse.title,
        currentCourse.id
      );

      setIsEnrolled(true);
      toast.success('Successfully enrolled in course!');
    } catch (error) {
      toast.error('Failed to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  const handlePaymentSuccess = async () => {
    setIsEnrolled(true);
    setShowPaymentModal(false);
    
    if (currentCourse && user) {
      // Send enrollment email
      await emailAPI.sendCourseEnrollmentEmail(
        user.email,
        user.full_name,
        currentCourse.title,
        currentCourse.id
      );
    }
    
    toast.success('Payment successful! You are now enrolled.');
  };

  if (loading || !currentCourse) {
    return <LoadingSpinner />;
  }

  const sortedLessons = [...currentCourse.lessons].sort((a, b) => a.order_index - b.order_index);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative">
        <div className="aspect-video bg-gradient-to-br from-purple-500 to-blue-500 relative overflow-hidden">
          {currentCourse.thumbnail_url ? (
            <>
              <img 
                src={currentCourse.thumbnail_url} 
                alt={currentCourse.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40" />
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen className="w-24 h-24 text-white/80" />
            </div>
          )}
          
          {/* Play Button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="bg-white/20 backdrop-blur-sm rounded-full p-6"
            >
              <Play className="w-12 h-12 text-white fill-current" />
            </motion.button>
          </div>
        </div>

        {/* Course Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-8">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-white"
            >
              <div className="flex items-center space-x-2 mb-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  currentCourse.difficulty_level === 'beginner' 
                    ? 'bg-green-500'
                    : currentCourse.difficulty_level === 'intermediate'
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                }`}>
                  {currentCourse.difficulty_level}
                </span>
                <span className="text-sm opacity-80">
                  by {currentCourse.creator?.full_name}
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {currentCourse.title}
              </h1>
              <p className="text-xl opacity-90 max-w-3xl">
                {currentCourse.description}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Course Content */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Course Stats */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Clock className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900">
                      {currentCourse.estimated_duration}m
                    </div>
                    <div className="text-sm text-gray-600">Duration</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900">
                      {currentCourse.enrollment_count}
                    </div>
                    <div className="text-sm text-gray-600">Students</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Star className="w-5 h-5 text-yellow-500 fill-current" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900">
                      {currentCourse.rating.toFixed(1)}
                    </div>
                    <div className="text-sm text-gray-600">Rating</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <BookOpen className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900">
                      {currentCourse.lessons.length}
                    </div>
                    <div className="text-sm text-gray-600">Lessons</div>
                  </div>
                </div>
              </div>

              {/* Course Description */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Course</h2>
                <div className="prose prose-purple max-w-none">
                  <p className="text-gray-600 leading-relaxed">
                    {currentCourse.description}
                  </p>
                </div>

                {/* Tags */}
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Topics Covered</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentCourse.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-purple-50 text-purple-600 rounded-full text-sm font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Lessons */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Content</h2>
                <div className="space-y-4">
                  {sortedLessons.map((lesson, index) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                          {isEnrolled ? (
                            <CheckCircle className="w-5 h-5 text-purple-600" />
                          ) : (
                            <Lock className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{lesson.title}</h3>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>{lesson.duration} min</span>
                            {lesson.ai_tutor_url && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded text-xs">
                                AI Tutor
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {isEnrolled ? (
                        <Link to={`/lesson/${currentCourse.id}/${lesson.id}`}>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                          >
                            <Play className="w-4 h-4" />
                          </motion.button>
                        </Link>
                      ) : (
                        <Lock className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-8">
                {/* Enrollment Card */}
                <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                  <div className="text-center mb-6">
                    <div className="text-3xl font-bold text-gray-900 mb-2">
                      {currentCourse.price === 0 ? 'Free' : `$${currentCourse.price}`}
                    </div>
                    {currentCourse.price > 0 && (
                      <div className="text-sm text-gray-600">One-time payment</div>
                    )}
                  </div>

                  {isEnrolled ? (
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-green-600 mb-2">
                          ✅ Enrolled
                        </div>
                        <div className="text-sm text-gray-600">
                          Progress: {progress}%
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                      
                      <Link to={`/lesson/${currentCourse.id}/${sortedLessons[0]?.id}`}>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors"
                        >
                          Continue Learning
                        </motion.button>
                      </Link>
                    </div>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleEnroll}
                      disabled={enrolling}
                      className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                    >
                      {enrolling ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Enrolling...</span>
                        </>
                      ) : (
                        <>
                          {currentCourse.price > 0 && <CreditCard className="w-4 h-4" />}
                          <span>
                            {currentCourse.price === 0 ? 'Enroll for Free' : 'Buy Now'}
                          </span>
                        </>
                      )}
                    </motion.button>
                  )}

                  <div className="flex items-center justify-center space-x-4 mt-4 pt-4 border-t border-gray-200">
                    <button className="flex items-center space-x-1 text-gray-600 hover:text-red-500 transition-colors">
                      <Heart className="w-4 h-4" />
                      <span className="text-sm">Save</span>
                    </button>
                    <button className="flex items-center space-x-1 text-gray-600 hover:text-blue-500 transition-colors">
                      <Share2 className="w-4 h-4" />
                      <span className="text-sm">Share</span>
                    </button>
                  </div>
                </div>

                {/* Features */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">This course includes:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm text-gray-600">
                        {currentCourse.lessons.length} video lessons
                      </span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm text-gray-600">AI-powered tutors</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm text-gray-600">Lifetime access</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm text-gray-600">Mobile and desktop access</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Award className="w-5 h-5 text-purple-500" />
                      <span className="text-sm text-gray-600">Blockchain certificate</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Modal */}
      {showPaymentModal && currentCourse && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          courseId={currentCourse.id}
          courseTitle={currentCourse.title}
          amount={currentCourse.price}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};