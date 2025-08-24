import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Smile, 
  Share2, 
  Trophy, 
  RefreshCw,
  ArrowRight,
  ThumbsUp,
  MessageCircle,
  ExternalLink
} from 'lucide-react';
import { reddit } from '../lib/integrations/reddit';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface MemeQuestion {
  id: string;
  meme_url: string;
  question: string;
  options: string[];
  correct_answer: number;
  course_topic?: string;
}

export const MemeQuizPage: React.FC = () => {
  const { user } = useAuthStore();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);
  const [memeQuestions, setMemeQuestions] = useState<MemeQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);

  const sampleMemes: MemeQuestion[] = [
    {
      id: '1',
      meme_url: 'https://i.imgflip.com/1bij.jpg',
      question: 'When you finally understand React hooks',
      options: ['Confused', 'Enlightened', 'Stressed', 'Hungry'],
      correct_answer: 1,
      course_topic: 'React'
    },
    {
      id: '2',
      meme_url: 'https://i.imgflip.com/2kbn1e.jpg',
      question: 'Me trying to explain JavaScript closures to someone',
      options: ['Confident', 'Overwhelmed', 'Excited', 'Sleepy'],
      correct_answer: 1,
      course_topic: 'JavaScript'
    },
    {
      id: '3',
      meme_url: 'https://i.imgflip.com/30b1gx.jpg',
      question: 'When CSS finally works the way you expected',
      options: ['Surprised', 'Angry', 'Bored', 'Crying'],
      correct_answer: 0,
      course_topic: 'CSS'
    },
    {
      id: '4',
      meme_url: 'https://i.imgflip.com/1ur9b0.jpg',
      question: 'Debugging code at 3 AM like',
      options: ['Wide awake', 'Philosophical', 'Energetic', 'Dancing'],
      correct_answer: 1,
      course_topic: 'Programming'
    },
    {
      id: '5',
      meme_url: 'https://i.imgflip.com/26am.jpg',
      question: 'When you copy code from Stack Overflow and it works',
      options: ['Guilty', 'Proud', 'Confused', 'Tired'],
      correct_answer: 1,
      course_topic: 'Programming'
    }
  ];

  useEffect(() => {
    loadMemeQuiz();
  }, []);

  const loadMemeQuiz = async () => {
    setLoading(true);
    try {
      // In a real app, this would fetch from the database
      // For demo, we'll use sample memes
      setMemeQuestions(sampleMemes);
    } catch (error) {
      console.error('Error loading meme quiz:', error);
      setMemeQuestions(sampleMemes);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    setShowResult(true);
    
    if (answerIndex === memeQuestions[currentQuestion].correct_answer) {
      setScore(score + 1);
    }

    // Auto-advance after 2 seconds
    setTimeout(() => {
      if (currentQuestion < memeQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setShowResult(false);
      } else {
        setQuizComplete(true);
        saveQuizResult();
      }
    }, 2000);
  };

  const saveQuizResult = async () => {
    if (!user) return;

    try {
      const answers = memeQuestions.map((q, index) => ({
        question_id: q.id,
        selected_answer: index <= currentQuestion ? selectedAnswer : null,
        correct: index <= currentQuestion ? selectedAnswer === q.correct_answer : false
      }));

      await supabase
        .from('quiz_attempts')
        .insert({
          user_id: user.id,
          quiz_id: 'meme-quiz-general',
          score,
          total_questions: memeQuestions.length,
          answers
        });
    } catch (error) {
      console.error('Error saving quiz result:', error);
    }
  };

  const shareToReddit = async () => {
    setSharing(true);
    try {
      const percentage = Math.round((score / memeQuestions.length) * 100);
      const result = await reddit.shareQuizResult(
        'LearnEarn Hub Meme Quiz',
        score,
        `https://learnearn.hub/meme-quiz`
      );

      if (result.success) {
        toast.success('Shared to Reddit successfully!');
        // Mark as shared in database
        await supabase
          .from('quiz_attempts')
          .update({ shared_to_reddit: true })
          .eq('user_id', user?.id)
          .eq('quiz_id', 'meme-quiz-general')
          .order('completed_at', { ascending: false })
          .limit(1);
      } else {
        toast.error('Failed to share to Reddit');
      }
    } catch (error) {
      toast.error('Error sharing to Reddit');
    } finally {
      setSharing(false);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setQuizComplete(false);
    loadMemeQuiz();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading meme quiz...</p>
        </div>
      </div>
    );
  }

  if (quizComplete) {
    const percentage = Math.round((score / memeQuestions.length) * 100);
    const getScoreMessage = () => {
      if (percentage >= 90) return "🏆 Meme Master!";
      if (percentage >= 70) return "😎 Pretty Good!";
      if (percentage >= 50) return "🤔 Not Bad!";
      return "😅 Better Luck Next Time!";
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl p-8 max-w-md w-full text-center"
        >
          <div className="text-6xl mb-4">
            {percentage >= 70 ? '🎉' : percentage >= 50 ? '😊' : '😔'}
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {getScoreMessage()}
          </h2>
          
          <div className="text-4xl font-bold text-purple-600 mb-2">
            {score}/{memeQuestions.length}
          </div>
          
          <p className="text-gray-600 mb-6">
            You got {percentage}% of the memes right!
          </p>

          <div className="space-y-3">
            {user && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={shareToReddit}
                disabled={sharing}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {sharing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Sharing...</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Share on Reddit</span>
                  </>
                )}
              </motion.button>
            )}
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={restartQuiz}
              className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 flex items-center justify-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try Again</span>
            </motion.button>

            <a 
              href="/courses" 
              className="block w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              Explore Courses
            </a>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Share your score and challenge your friends! 🚀
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentMeme = memeQuestions[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center space-x-2">
              <Smile className="w-6 h-6" />
              <h1 className="text-xl font-bold">Meme Quiz</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                Score: {score}/{currentQuestion + 1}
              </div>
              <div className="text-sm">
                {currentQuestion + 1}/{memeQuestions.length}
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4 w-full bg-white/20 rounded-full h-2">
            <div 
              className="bg-white h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / memeQuestions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quiz Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Meme Image */}
          <div className="aspect-video bg-gray-100 flex items-center justify-center">
            <img
              src={currentMeme.meme_url}
              alt="Meme"
              className="max-w-full max-h-full object-contain"
              onError={(e) => {
                // Fallback to a placeholder if image fails to load
                e.currentTarget.src = 'https://via.placeholder.com/600x400/e5e7eb/6b7280?text=Meme+Loading...';
              }}
            />
          </div>

          {/* Question */}
          <div className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              {currentMeme.question}
            </h2>

            {/* Answer Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentMeme.options.map((option, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={showResult}
                  className={`p-4 rounded-lg border-2 transition-all duration-300 text-left ${
                    showResult
                      ? index === currentMeme.correct_answer
                        ? 'border-green-500 bg-green-50 text-green-800'
                        : index === selectedAnswer
                        ? 'border-red-500 bg-red-50 text-red-800'
                        : 'border-gray-200 bg-gray-50 text-gray-600'
                      : 'border-gray-200 hover:border-purple-500 hover:bg-purple-50 text-gray-900'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium ${
                      showResult
                        ? index === currentMeme.correct_answer
                          ? 'bg-green-500 text-white'
                          : index === selectedAnswer
                          ? 'bg-red-500 text-white'
                          : 'bg-gray-300 text-gray-600'
                        : 'bg-purple-100 text-purple-600'
                    }`}>
                      {String.fromCharCode(65 + index)}
                    </div>
                    <span className="font-medium">{option}</span>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Result Feedback */}
            {showResult && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 text-center"
              >
                {selectedAnswer === currentMeme.correct_answer ? (
                  <div className="text-green-600">
                    <div className="text-2xl mb-2">🎉</div>
                    <div className="font-semibold">Correct!</div>
                  </div>
                ) : (
                  <div className="text-red-600">
                    <div className="text-2xl mb-2">😅</div>
                    <div className="font-semibold">
                      Oops! The correct answer was "{currentMeme.options[currentMeme.correct_answer]}"
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Course Topic Tag */}
        {currentMeme.course_topic && (
          <div className="text-center mt-4">
            <span className="inline-block bg-white/20 text-white px-4 py-2 rounded-full text-sm font-medium">
              Topic: {currentMeme.course_topic}
            </span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-white/10 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-white">
          <p className="text-sm opacity-80">
            Test your knowledge with programming memes! 
            <a href="/courses" className="underline hover:no-underline ml-1">
              Learn more with our courses
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};