export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  role: 'creator' | 'learner';
  created_at: string;
  subscription_tier?: 'free' | 'premium' | 'enterprise';
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail_url?: string;
  price: number;
  creator_id: string;
  creator?: User;
  lessons: Lesson[];
  created_at: string;
  updated_at: string;
  published: boolean;
  tags: string[];
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  estimated_duration: number; // in minutes
  enrollment_count: number;
  rating: number;
  ai_tutor_enabled?: boolean; // Tavus AI tutor
  voice_tutor_enabled?: boolean; // ElevenLabs voice tutor
  custom_domain?: string; // for enterprise users
}

export interface Lesson {
  id: string;
  course_id: string;
  title: string;
  content: string;
  video_url?: string;
  ai_tutor_url?: string; // Tavus generated video
  order_index: number;
  duration: number; // in minutes
  created_at: string;
  voice_tutor_url?: string; // ElevenLabs generated audio
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  progress: number; // 0-100
  completed_lessons: string[];
  created_at: string;
  completed_at?: string;
  course?: Course;
}

export interface Certificate {
  id: string;
  user_id: string;
  course_id: string;
  blockchain_hash: string; // Algorand transaction hash
  nft_id: string;
  issued_at: string;
  verification_url: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  tier: 'free' | 'premium' | 'enterprise';
  status: 'active' | 'cancelled' | 'expired';
  created_at: string;
  expires_at: string;
  revenue_cat_id: string;
}

export interface MemeQuiz {
  id: string;
  course_id: string;
  title: string;
  meme_url: string;
  question: string;
  options: string[];
  correct_answer: number;
  reddit_share_text: string;
  created_at: string;
}