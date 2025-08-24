import { create } from 'zustand';
import { Course, Lesson } from '../types';
import { supabase } from '../lib/supabase';

interface CourseState {
  courses: Course[];
  currentCourse: Course | null;
  loading: boolean;
  setCourses: (courses: Course[]) => void;
  setCurrentCourse: (course: Course | null) => void;
  setLoading: (loading: boolean) => void;
  fetchCourses: () => Promise<void>;
  fetchCourse: (id: string) => Promise<void>;
  createCourse: (course: Partial<Course>) => Promise<Course | null>;
  updateCourse: (id: string, updates: Partial<Course>) => Promise<void>;
}

export const useCourseStore = create<CourseState>((set, get) => ({
  courses: [],
  currentCourse: null,
  loading: false,
  setCourses: (courses) => set({ courses }),
  setCurrentCourse: (course) => set({ currentCourse: course }),
  setLoading: (loading) => set({ loading }),
  
  fetchCourses: async () => {
    set({ loading: true });
    try {
      const { data: courses, error } = await supabase
        .from('courses')
        .select(`
          *,
          creator:profiles!creator_id(*),
          lessons(*)
        `)
        .eq('published', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ courses: courses || [] });
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      set({ loading: false });
    }
  },

  fetchCourse: async (id: string) => {
    set({ loading: true });
    try {
      const { data: course, error } = await supabase
        .from('courses')
        .select(`
          *,
          creator:profiles!creator_id(*),
          lessons(*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      set({ currentCourse: course });
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      set({ loading: false });
    }
  },

  createCourse: async (courseData) => {
    try {
      const { data: course, error } = await supabase
        .from('courses')
        .insert(courseData)
        .select()
        .single();

      if (error) throw error;
      
      // Update local state
      const { courses } = get();
      set({ courses: [course, ...courses] });
      
      return course;
    } catch (error) {
      console.error('Error creating course:', error);
      return null;
    }
  },

  updateCourse: async (id: string, updates) => {
    try {
      const { error } = await supabase
        .from('courses')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      
      // Update local state
      const { courses, currentCourse } = get();
      const updatedCourses = courses.map(course => 
        course.id === id ? { ...course, ...updates } : course
      );
      set({ 
        courses: updatedCourses,
        currentCourse: currentCourse?.id === id ? { ...currentCourse, ...updates } : currentCourse
      });
    } catch (error) {
      console.error('Error updating course:', error);
    }
  }
}));