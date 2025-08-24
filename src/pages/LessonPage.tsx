import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Play, 
  Pause,
  Volume2,
  VolumeX,
  BookOpen,
  Bot,
  Award,
  Share2,
  Loader2
} from 'lucide-react';
import { useCourseStore } from '../store/courseStore';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';
import { algorand } from '../lib/integrations/algorand';
import toast from 'react-hot-toast';

export const LessonPage: React.FC = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const navigate = useNavigate();
  const { currentCourse, fetchCourse } = useCourseStore();
  const { user } = useAuthStore();
  
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [showCertificate, setShowCertificate] = useState(false);
  const [generatingCertificate, setGeneratingCertificate] = useState(false);
  const [certificateData, setCertificateData] = useState<any>(null);

  useEffect(() => {
    if (courseId) {
      fetchCourse(courseId);
      loadProgress();
    }
  }, [courseId]);

  useEffect(() => {
    if (currentCourse && lessonId) {
      const lessonIndex = currentCourse.lessons.findIndex(l => l.id === lessonId);
      if (lessonIndex !== -1) {
        setCurrentLessonIndex(lessonIndex);
      }
    }
  }, [currentCourse, lessonId]);

  const loadProgress = async () => {
    if (!user || !courseId) return;

    const { data: enrollment } = await supabase
      .from('enrollments')
      .select('progress, completed_lessons')
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .single();

    if (enrollment) {
      setProgress(enrollment.progress);
      setCompletedLessons(enrollment.completed_lessons || []);
    }
  };

  const markLessonComplete = async () => {
    if (!user || !courseId || !currentCourse) return;

    const currentLesson = currentCourse.lessons[currentLessonIndex];
    if (!currentLesson || completedLessons.includes(currentLesson.id)) return;

    const newCompletedLessons = [...completedLessons, currentLesson.id];
    const newProgress = Math.round((newCompletedLessons.length / currentCourse.lessons.length) * 100);

    try {
      await supabase
        .from('enrollments')
        .update({
          progress: newProgress,
          completed_lessons: newCompletedLessons,
          completed_at: newProgress === 100 ? new Date().toISOString() : null
        })
        .eq('user_id', user.id)
        .eq('course_id', courseId);

      setCompletedLessons(newCompletedLessons);
      setProgress(newProgress);

      // If course is complete, generate certificate
      if (newProgress === 100) {
        setShowCertificate(true);
        generateCertificate();
      }

      toast.success('Lesson completed!');
    } catch (error) {
      toast.error('Error updating progress');
    }
  };

  const generateCertificate = async () => {
    if (!user || !currentCourse) return;

    setGeneratingCertificate(true);
    try {
      // Check if user has an Algorand wallet
      const { data: profile } = await supabase
        .from('profiles')
        .select('algorand_address')
        .eq('id', user.id)
        .single();

      const completionDate = new Date().toISOString().split('T')[0];
      
      const result = await algorand.createCertificateNFT(
        currentCourse.id,
        user.id,
        currentCourse.title,
        user.full_name,
        completionDate
      );

      if (result.success) {
        // Save certificate to database
        const { data: certificate, error } = await supabase
          .from('certificates')
          .insert({
            user_id: user.id,
            course_id: currentCourse.id,
            blockchain_hash: result.blockchainHash,
            nft_id: result.assetId,
            transaction_id: result.transactionId,
            verification_url: result.verificationUrl
          })
          .select()
          .single();

        if (error) throw error;

        setCertificateData({
          ...certificate,
          assetUrl: result.assetUrl,
          metadata: result.metadata,
          network: result.network
        });

        toast.success('🎉 Blockchain certificate generated!');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Certificate generation error:', error);
      toast.error('Error generating certificate. Please try again.');
    } finally {
      setGeneratingCertificate(false);
    }
  };

  const goToNextLesson = () => {
    if (!currentCourse) return;
    
    if (currentLessonIndex < currentCourse.lessons.length - 1) {
      const nextLesson = currentCourse.lessons[currentLessonIndex + 1];
      navigate(`/lesson/${courseId}/${nextLesson.id}`);
    }
  };

  const goToPreviousLesson = () => {
    if (!currentCourse) return;
    
    if (currentLessonIndex > 0) {
      const prevLesson = currentCourse.lessons[currentLessonIndex - 1];
      navigate(`/lesson/${courseId}/${prevLesson.id}`);
    }
  };

  const openCertificateInExplorer = () => {
    if (certificateData?.assetUrl) {
      window.open(certificateData.assetUrl, '_blank');
    }
  };

  if (!currentCourse) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading lesson...</p>
        </div>
      </div>
    );
  }

  const currentLesson = currentCourse.lessons[currentLessonIndex];
  const isLessonComplete = currentLesson && completedLessons.includes(currentLesson.id);
  const sortedLessons = [...currentCourse.lessons].sort((a, b) => a.order_index - b.order_index);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link to={`/course/${courseId}`} className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">{currentCourse.title}</h1>
                <p className="text-sm text-gray-600">
                  Lesson {currentLessonIndex + 1} of {currentCourse.lessons.length}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Progress: {progress}%
              </div>
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Lesson Content */}
          <div className="lg:col-span-3">
            {/* Video Player */}
            {currentLesson?.video_url && (
              <div className="bg-black rounded-lg overflow-hidden mb-6 aspect-video">
                <iframe
                  src={currentLesson.video_url}
                  className="w-full h-full"
                  allowFullScreen
                  title={currentLesson.title}
                />
              </div>
            )}

            {/* AI Tutor */}
            {currentLesson?.ai_tutor_url && (
              <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Bot className="w-6 h-6 text-purple-600" />
                  <h3 className="text-lg font-semibold">AI Tutor Explanation</h3>
                </div>
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <video
                    controls
                    className="w-full h-full"
                    src={currentLesson.ai_tutor_url}
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
              </div>
            )}

            {/* Voice Tutor */}
            {currentLesson?.voice_tutor_url && (
              <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Volume2 className="w-6 h-6 text-green-600" />
                  <h3 className="text-lg font-semibold">Voice Tutor</h3>
                </div>
                <audio controls className="w-full">
                  <source src={currentLesson.voice_tutor_url} type="audio/mpeg" />
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}

            {/* Lesson Content */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{currentLesson?.title}</h2>
                {isLessonComplete && (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">Completed</span>
                  </div>
                )}
              </div>
              
              <div 
                className="prose prose-purple max-w-none"
                dangerouslySetInnerHTML={{ __html: currentLesson?.content || '' }}
              />
            </div>

            {/* Lesson Navigation */}
            <div className="flex items-center justify-between">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={goToPreviousLesson}
                disabled={currentLessonIndex === 0}
                className="flex items-center space-x-2 bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous</span>
              </motion.button>

              <div className="flex items-center space-x-4">
                {!isLessonComplete && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={markLessonComplete}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 flex items-center space-x-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Mark Complete</span>
                  </motion.button>
                )}

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={goToNextLesson}
                  disabled={currentLessonIndex === currentCourse.lessons.length - 1}
                  className="flex items-center space-x-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Course Progress */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Progress</h3>
              <div className="text-center mb-4">
                <div className="text-3xl font-bold text-purple-600">{progress}%</div>
                <div className="text-sm text-gray-600">Complete</div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                <div 
                  className="bg-purple-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-sm text-gray-600">
                {completedLessons.length} of {currentCourse.lessons.length} lessons completed
              </div>
            </div>

            {/* Lesson List */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Lessons</h3>
              <div className="space-y-2">
                {sortedLessons.map((lesson, index) => (
                  <Link key={lesson.id} to={`/lesson/${courseId}/${lesson.id}`}>
                    <div className={`p-3 rounded-lg transition-colors cursor-pointer ${
                      lesson.id === currentLesson?.id
                        ? 'bg-purple-50 border border-purple-200'
                        : 'hover:bg-gray-50'
                    }`}>
                      <div className="flex items-center space-x-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          completedLessons.includes(lesson.id)
                            ? 'bg-green-500 text-white'
                            : lesson.id === currentLesson?.id
                            ? 'bg-purple-500 text-white'
                            : 'bg-gray-200 text-gray-600'
                        }`}>
                          {completedLessons.includes(lesson.id) ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            <span className="text-xs font-medium">{index + 1}</span>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className={`text-sm font-medium ${
                            lesson.id === currentLesson?.id ? 'text-purple-600' : 'text-gray-900'
                          }`}>
                            {lesson.title}
                          </div>
                          <div className="text-xs text-gray-600">{lesson.duration} min</div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      {showCertificate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-8 max-w-md w-full text-center"
          >
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              🎉 Congratulations!
            </h2>
            <p className="text-gray-600 mb-6">
              You've completed the course! Your blockchain certificate is being generated on Algorand.
            </p>
            
            {generatingCertificate ? (
              <div className="flex items-center justify-center space-x-2 text-purple-600 mb-4">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Minting NFT certificate on Algorand...</span>
              </div>
            ) : certificateData ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-green-800">Certificate Minted!</span>
                  </div>
                  <div className="text-sm text-green-700">
                    <div>Asset ID: {certificateData.nft_id}</div>
                    <div>Network: {certificateData.network || 'Algorand Testnet'}</div>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <Link to="/certificates" className="flex-1">
                    <button className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700">
                      View Certificate
                    </button>
                  </Link>
                  <button
                    onClick={openCertificateInExplorer}
                    className="bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700"
                    title="View on Algorand Explorer"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
                
                <button
                  onClick={() => setShowCertificate(false)}
                  className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300"
                >
                  Continue Learning
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="text-sm text-red-700">
                    Certificate generation failed. Please try again or contact support.
                  </div>
                </div>
                <button
                  onClick={() => setShowCertificate(false)}
                  className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
};