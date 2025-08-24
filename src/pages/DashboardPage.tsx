import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Plus, 
  BookOpen, 
  Users, 
  DollarSign, 
  Award,
  TrendingUp,
  Eye,
  Edit,
  Trash2,
  BarChart3,
  Calendar,
  Star,
  Play
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useCourseStore } from '../store/courseStore';
import { supabase } from '../lib/supabase';
import { Course, Enrollment } from '../types';
import toast from 'react-hot-toast';

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { courses, fetchCourses } = useCourseStore();
  const [userCourses, setUserCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalRevenue: 0,
    avgRating: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    certificatesEarned: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      if (user.role === 'creator') {
        // Fetch creator's courses
        const { data: creatorCourses } = await supabase
          .from('courses')
          .select(`
            *,
            lessons(*),
            enrollments(*)
          `)
          .eq('creator_id', user.id)
          .order('created_at', { ascending: false });

        if (creatorCourses) {
          setUserCourses(creatorCourses);
          
          // Calculate creator stats
          const totalStudents = creatorCourses.reduce((sum, course) => sum + course.enrollments.length, 0);
          const totalRevenue = creatorCourses.reduce((sum, course) => 
            sum + (course.price * course.enrollments.length), 0
          );
          const avgRating = creatorCourses.length > 0 
            ? creatorCourses.reduce((sum, course) => sum + course.rating, 0) / creatorCourses.length 
            : 0;

          setStats({
            totalCourses: creatorCourses.length,
            totalStudents,
            totalRevenue,
            avgRating,
            completedCourses: 0,
            inProgressCourses: 0,
            certificatesEarned: 0
          });
        }
      } else {
        // Fetch learner's enrollments
        const { data: learnerEnrollments } = await supabase
          .from('enrollments')
          .select(`
            *,
            course:courses(
              *,
              creator:profiles!creator_id(*)
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (learnerEnrollments) {
          setEnrollments(learnerEnrollments);
          
          // Calculate learner stats
          const completedCourses = learnerEnrollments.filter(e => e.progress === 100).length;
          const inProgressCourses = learnerEnrollments.filter(e => e.progress > 0 && e.progress < 100).length;
          
          // Fetch certificates
          const { data: certificates } = await supabase
            .from('certificates')
            .select('*')
            .eq('user_id', user.id);

          setStats({
            totalCourses: 0,
            totalStudents: 0,
            totalRevenue: 0,
            avgRating: 0,
            completedCourses,
            inProgressCourses,
            certificatesEarned: certificates?.length || 0
          });
        }
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;

    try {
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', courseId);

      if (error) throw error;

      setUserCourses(userCourses.filter(course => course.id !== courseId));
      toast.success('Course deleted successfully');
    } catch (error) {
      toast.error('Error deleting course');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-gray-600 mt-1">
            {user?.role === 'creator' 
              ? 'Manage your courses and track your teaching impact'
              : 'Continue your learning journey and track your progress'
            }
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {user?.role === 'creator' ? (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg border border-gray-200 p-6"
              >
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <BookOpen className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Courses</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalCourses}</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-lg border border-gray-200 p-6"
              >
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Students</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-lg border border-gray-200 p-6"
              >
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">${stats.totalRevenue.toFixed(2)}</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-lg border border-gray-200 p-6"
              >
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Star className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Avg Rating</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.avgRating.toFixed(1)}</p>
                  </div>
                </div>
              </motion.div>
            </>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg border border-gray-200 p-6"
              >
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Award className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Completed</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.completedCourses}</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-lg border border-gray-200 p-6"
              >
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">In Progress</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.inProgressCourses}</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-lg border border-gray-200 p-6"
              >
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Award className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Certificates</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.certificatesEarned}</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-lg border border-gray-200 p-6"
              >
                <div className="flex items-center">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <BookOpen className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Enrolled</p>
                    <p className="text-2xl font-bold text-gray-900">{enrollments.length}</p>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Courses/Enrollments List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {user?.role === 'creator' ? 'Your Courses' : 'Your Learning'}
                  </h2>
                  {user?.role === 'creator' && (
                    <Link to="/create-course/new">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-purple-700"
                      >
                        <Plus className="w-4 h-4" />
                        <span>New Course</span>
                      </motion.button>
                    </Link>
                  )}
                </div>
              </div>

              <div className="divide-y divide-gray-200">
                {user?.role === 'creator' ? (
                  userCourses.length > 0 ? (
                    userCourses.map((course, index) => (
                      <motion.div
                        key={course.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-6 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                              <BookOpen className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{course.title}</h3>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                <span>{course.lessons?.length || 0} lessons</span>
                                <span>{course.enrollment_count} students</span>
                                <span className={`px-2 py-1 rounded-full text-xs ${
                                  course.published 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {course.published ? 'Published' : 'Draft'}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Link to={`/course/${course.id}`}>
                              <button className="p-2 text-gray-600 hover:text-purple-600">
                                <Eye className="w-4 h-4" />
                              </button>
                            </Link>
                            <Link to={`/edit-course/${course.id}`}>
                              <button className="p-2 text-gray-600 hover:text-blue-600">
                                <Edit className="w-4 h-4" />
                              </button>
                            </Link>
                            <button 
                              onClick={() => deleteCourse(course.id)}
                              className="p-2 text-gray-600 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="p-8 text-center">
                      <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-gray-900 font-medium mb-2">No courses yet</h3>
                      <p className="text-gray-600 mb-4">Create your first course to start teaching</p>
                      <Link to="/create-course/new">
                        <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700">
                          Create Course
                        </button>
                      </Link>
                    </div>
                  )
                ) : (
                  enrollments.length > 0 ? (
                    enrollments.map((enrollment, index) => (
                      <motion.div
                        key={enrollment.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-6 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                              <BookOpen className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{enrollment.course.title}</h3>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                <span>by {enrollment.course.creator?.full_name}</span>
                                <span>{enrollment.progress}% complete</span>
                              </div>
                              <div className="w-32 bg-gray-200 rounded-full h-2 mt-2">
                                <div 
                                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${enrollment.progress}%` }}
                                />
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Link to={`/course/${enrollment.course_id}`}>
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                              >
                                <Play className="w-4 h-4" />
                                <span>Continue</span>
                              </motion.button>
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="p-8 text-center">
                      <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-gray-900 font-medium mb-2">No courses enrolled</h3>
                      <p className="text-gray-600 mb-4">Explore courses to start learning</p>
                      <Link to="/courses">
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                          Browse Courses
                        </button>
                      </Link>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                {user?.role === 'creator' ? (
                  <>
                    <Link to="/create-course/new" className="block">
                      <button className="w-full text-left p-3 rounded-lg hover:bg-gray-50 flex items-center space-x-3">
                        <Plus className="w-5 h-5 text-purple-600" />
                        <span>Create New Course</span>
                      </button>
                    </Link>
                    <Link to="/courses" className="block">
                      <button className="w-full text-left p-3 rounded-lg hover:bg-gray-50 flex items-center space-x-3">
                        <BarChart3 className="w-5 h-5 text-blue-600" />
                        <span>View Analytics</span>
                      </button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/courses" className="block">
                      <button className="w-full text-left p-3 rounded-lg hover:bg-gray-50 flex items-center space-x-3">
                        <BookOpen className="w-5 h-5 text-blue-600" />
                        <span>Browse Courses</span>
                      </button>
                    </Link>
                    <Link to="/certificates" className="block">
                      <button className="w-full text-left p-3 rounded-lg hover:bg-gray-50 flex items-center space-x-3">
                        <Award className="w-5 h-5 text-purple-600" />
                        <span>My Certificates</span>
                      </button>
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center space-x-3 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>Joined LearnEarn Hub</span>
                </div>
                {user?.role === 'creator' && stats.totalCourses > 0 && (
                  <div className="flex items-center space-x-3 text-gray-600">
                    <BookOpen className="w-4 h-4" />
                    <span>Created {stats.totalCourses} course{stats.totalCourses > 1 ? 's' : ''}</span>
                  </div>
                )}
                {user?.role === 'learner' && stats.completedCourses > 0 && (
                  <div className="flex items-center space-x-3 text-gray-600">
                    <Award className="w-4 h-4" />
                    <span>Completed {stats.completedCourses} course{stats.completedCourses > 1 ? 's' : ''}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};