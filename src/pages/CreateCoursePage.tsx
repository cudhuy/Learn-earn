import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, Plus, Trash2, Upload, Eye, ArrowLeft, BookOpen, Video, Image as ImageIcon, Settings, Fish as Publish } from 'lucide-react';
import { RichTextEditor } from '../components/editor/RichTextEditor';
import { AITutorGenerator } from '../components/ai/AITutorGenerator';
import { useAuthStore } from '../store/authStore';
import { useCourseStore } from '../store/courseStore';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface Lesson {
  id?: string;
  title: string;
  content: string;
  video_url?: string;
  ai_tutor_url?: string;
  voice_tutor_url?: string;
  order_index: number;
  duration: number;
}

export const CreateCoursePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { currentCourse, fetchCourse, createCourse, updateCourse } = useCourseStore();
  
  const [activeTab, setActiveTab] = useState<'details' | 'lessons' | 'settings'>('details');
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    thumbnail_url: '',
    price: 0,
    tags: [] as string[],
    difficulty_level: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    estimated_duration: 0,
    ai_tutor_enabled: true,
    voice_tutor_enabled: true,
    custom_domain: ''
  });

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    if (id && id !== 'new') {
      fetchCourse(id);
    }
  }, [id]);

  useEffect(() => {
    if (currentCourse && id !== 'new') {
      setCourseData({
        title: currentCourse.title,
        description: currentCourse.description,
        thumbnail_url: currentCourse.thumbnail_url || '',
        price: currentCourse.price,
        tags: currentCourse.tags,
        difficulty_level: currentCourse.difficulty_level,
        estimated_duration: currentCourse.estimated_duration,
        ai_tutor_enabled: currentCourse.ai_tutor_enabled || false,
        voice_tutor_enabled: currentCourse.voice_tutor_enabled || false,
        custom_domain: currentCourse.custom_domain || ''
      });
      
      const sortedLessons = [...currentCourse.lessons].sort((a, b) => a.order_index - b.order_index);
      setLessons(sortedLessons.map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        content: lesson.content,
        video_url: lesson.video_url,
        ai_tutor_url: lesson.ai_tutor_url,
        voice_tutor_url: lesson.voice_tutor_url,
        order_index: lesson.order_index,
        duration: lesson.duration
      })));
    }
  }, [currentCourse]);

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const coursePayload = {
        ...courseData,
        creator_id: user.id,
        estimated_duration: lessons.reduce((total, lesson) => total + lesson.duration, 0)
      };

      let courseId = id;
      
      if (id === 'new') {
        const newCourse = await createCourse(coursePayload);
        if (!newCourse) throw new Error('Failed to create course');
        courseId = newCourse.id;
        navigate(`/edit-course/${courseId}`, { replace: true });
      } else {
        await updateCourse(id!, coursePayload);
      }

      // Save lessons
      for (const lesson of lessons) {
        const lessonPayload = {
          course_id: courseId,
          title: lesson.title,
          content: lesson.content,
          video_url: lesson.video_url,
          ai_tutor_url: lesson.ai_tutor_url,
          voice_tutor_url: lesson.voice_tutor_url,
          order_index: lesson.order_index,
          duration: lesson.duration
        };

        if (lesson.id) {
          await supabase
            .from('lessons')
            .update(lessonPayload)
            .eq('id', lesson.id);
        } else {
          const { data } = await supabase
            .from('lessons')
            .insert(lessonPayload)
            .select()
            .single();
          
          if (data) {
            lesson.id = data.id;
          }
        }
      }

      toast.success('Course saved successfully!');
    } catch (error) {
      toast.error('Error saving course');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!courseData.title || !courseData.description || lessons.length === 0) {
      toast.error('Please complete course details and add at least one lesson');
      return;
    }

    setPublishing(true);
    try {
      await updateCourse(id!, { published: true });
      toast.success('Course published successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Error publishing course');
    } finally {
      setPublishing(false);
    }
  };

  const addLesson = () => {
    const newLesson: Lesson = {
      title: `Lesson ${lessons.length + 1}`,
      content: '',
      order_index: lessons.length,
      duration: 5
    };
    setLessons([...lessons, newLesson]);
    setCurrentLesson(newLesson);
  };

  const deleteLesson = (index: number) => {
    const updatedLessons = lessons.filter((_, i) => i !== index);
    setLessons(updatedLessons.map((lesson, i) => ({ ...lesson, order_index: i })));
    setCurrentLesson(null);
  };

  const addTag = () => {
    if (newTag.trim() && !courseData.tags.includes(newTag.trim())) {
      setCourseData({
        ...courseData,
        tags: [...courseData.tags, newTag.trim()]
      });
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setCourseData({
      ...courseData,
      tags: courseData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center space-x-2">
                <BookOpen className="w-6 h-6 text-purple-600" />
                <h1 className="text-xl font-semibold text-gray-900">
                  {id === 'new' ? 'Create New Course' : 'Edit Course'}
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                disabled={saving}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-gray-700 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save'}</span>
              </motion.button>
              
              {id !== 'new' && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlePublish}
                  disabled={publishing}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-purple-700 disabled:opacity-50"
                >
                  <Publish className="w-4 h-4" />
                  <span>{publishing ? 'Publishing...' : 'Publish'}</span>
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="bg-white rounded-lg border border-gray-200 mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'details', label: 'Course Details', icon: BookOpen },
                { id: 'lessons', label: 'Lessons', icon: Video },
                { id: 'settings', label: 'Settings', icon: Settings }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Course Details Tab */}
            {activeTab === 'details' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Course Title *
                    </label>
                    <input
                      type="text"
                      value={courseData.title}
                      onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter course title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={courseData.price}
                      onChange={(e) => setCourseData({ ...courseData, price: parseFloat(e.target.value) || 0 })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={courseData.description}
                    onChange={(e) => setCourseData({ ...courseData, description: e.target.value })}
                    rows={4}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Describe what students will learn in this course"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Course Thumbnail URL
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="url"
                      value={courseData.thumbnail_url}
                      onChange={(e) => setCourseData({ ...courseData, thumbnail_url: e.target.value })}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="https://example.com/image.jpg"
                    />
                    <button className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-200 flex items-center space-x-2">
                      <Upload className="w-4 h-4" />
                      <span>Upload</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Difficulty Level
                    </label>
                    <select
                      value={courseData.difficulty_level}
                      onChange={(e) => setCourseData({ ...courseData, difficulty_level: e.target.value as any })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Custom Domain
                    </label>
                    <input
                      type="text"
                      value={courseData.custom_domain}
                      onChange={(e) => setCourseData({ ...courseData, custom_domain: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="mycourse.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {courseData.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm flex items-center space-x-1"
                      >
                        <span>{tag}</span>
                        <button
                          onClick={() => removeTag(tag)}
                          className="text-purple-600 hover:text-purple-800"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addTag()}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Add a tag"
                    />
                    <button
                      onClick={addTag}
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Lessons Tab */}
            {activeTab === 'lessons' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Course Lessons</h3>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={addLesson}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-purple-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Lesson</span>
                  </motion.button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Lessons List */}
                  <div className="lg:col-span-1">
                    <div className="space-y-2">
                      {lessons.map((lesson, index) => (
                        <div
                          key={index}
                          className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                            currentLesson === lesson
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setCurrentLesson(lesson)}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium text-gray-900">{lesson.title}</div>
                              <div className="text-sm text-gray-600">{lesson.duration} min</div>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteLesson(index);
                              }}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Lesson Editor */}
                  <div className="lg:col-span-2">
                    {currentLesson ? (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Lesson Title
                            </label>
                            <input
                              type="text"
                              value={currentLesson.title}
                              onChange={(e) => {
                                const updatedLessons = lessons.map(l => 
                                  l === currentLesson ? { ...l, title: e.target.value } : l
                                );
                                setLessons(updatedLessons);
                                setCurrentLesson({ ...currentLesson, title: e.target.value });
                              }}
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                              placeholder="Enter lesson title"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Duration (minutes)
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={currentLesson.duration}
                              onChange={(e) => {
                                const duration = parseInt(e.target.value) || 1;
                                const updatedLessons = lessons.map(l => 
                                  l === currentLesson ? { ...l, duration } : l
                                );
                                setLessons(updatedLessons);
                                setCurrentLesson({ ...currentLesson, duration });
                              }}
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Video URL (optional)
                          </label>
                          <input
                            type="url"
                            value={currentLesson.video_url || ''}
                            onChange={(e) => {
                              const updatedLessons = lessons.map(l => 
                                l === currentLesson ? { ...l, video_url: e.target.value } : l
                              );
                              setLessons(updatedLessons);
                              setCurrentLesson({ ...currentLesson, video_url: e.target.value });
                            }}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            placeholder="https://youtube.com/watch?v=..."
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Lesson Content
                          </label>
                          <RichTextEditor
                            content={currentLesson.content}
                            onChange={(content) => {
                              const updatedLessons = lessons.map(l => 
                                l === currentLesson ? { ...l, content } : l
                              );
                              setLessons(updatedLessons);
                              setCurrentLesson({ ...currentLesson, content });
                            }}
                            placeholder="Write your lesson content here..."
                          />
                        </div>

                        {/* AI Tutor Generator */}
                        <AITutorGenerator
                          lessonContent={currentLesson.content}
                          onVideoGenerated={(videoUrl) => {
                            const updatedLessons = lessons.map(l => 
                              l === currentLesson ? { ...l, ai_tutor_url: videoUrl } : l
                            );
                            setLessons(updatedLessons);
                            setCurrentLesson({ ...currentLesson, ai_tutor_url: videoUrl });
                          }}
                          onAudioGenerated={(audioUrl) => {
                            const updatedLessons = lessons.map(l => 
                              l === currentLesson ? { ...l, voice_tutor_url: audioUrl } : l
                            );
                            setLessons(updatedLessons);
                            setCurrentLesson({ ...currentLesson, voice_tutor_url: audioUrl });
                          }}
                        />
                      </div>
                    ) : (
                      <div className="text-center py-12 text-gray-500">
                        Select a lesson to edit or create a new one
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Features</h3>
                  <div className="space-y-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={courseData.ai_tutor_enabled}
                        onChange={(e) => setCourseData({ ...courseData, ai_tutor_enabled: e.target.checked })}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Enable AI Video Tutors (Tavus)
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={courseData.voice_tutor_enabled}
                        onChange={(e) => setCourseData({ ...courseData, voice_tutor_enabled: e.target.checked })}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Enable Voice Tutors (ElevenLabs)
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Publishing Options</h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-medium text-blue-900 mb-2">Custom Domain Publishing</h4>
                    <p className="text-sm text-blue-700 mb-3">
                      Publish your course to a custom domain using Entri and IONOS integration.
                    </p>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={courseData.custom_domain}
                        onChange={(e) => setCourseData({ ...courseData, custom_domain: e.target.value })}
                        className="flex-1 border border-blue-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="mycourse.com"
                      />
                      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                        Configure Domain
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Monetization</h3>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-medium text-green-900 mb-2">RevenueCat Integration</h4>
                    <p className="text-sm text-green-700 mb-3">
                      Set up subscription plans and accept payments for your course.
                    </p>
                    <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                      Configure Payments
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Blockchain Certificates</h3>
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <h4 className="font-medium text-purple-900 mb-2">Algorand NFT Certificates</h4>
                    <p className="text-sm text-purple-700 mb-3">
                      Automatically issue blockchain certificates to students who complete your course.
                    </p>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Enable automatic certificate issuance
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};