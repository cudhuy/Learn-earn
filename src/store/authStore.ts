import { create } from 'zustand';
import { User } from '../types';
import { supabase, getCurrentUser, ensureProfileExists } from '../lib/supabase';

interface AuthState {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  initialize: async () => {
    try {
      const user = await getCurrentUser();
      if (user) {
        // Ensure profile exists and fetch it
        const profile = await ensureProfileExists();
        
        if (profile) {
          set({
            user: {
              id: user.id,
              email: user.email!,
              full_name: profile.full_name || '',
              avatar_url: profile.avatar_url,
              role: profile.role || 'learner',
              created_at: profile.created_at,
              subscription_tier: profile.subscription_tier || 'free'
            }
          });
        } else {
          // If profile creation failed, still set basic user info
          set({
            user: {
              id: user.id,
              email: user.email!,
              full_name: user.user_metadata?.full_name || 'User',
              avatar_url: undefined,
              role: user.user_metadata?.role || 'learner',
              created_at: user.created_at,
              subscription_tier: 'free'
            }
          });
        }
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
    } finally {
      set({ loading: false });
    }
  }
}));

// Listen for auth changes
supabase.auth.onAuthStateChange(async (event, session) => {
  if (event === 'SIGNED_OUT') {
    useAuthStore.getState().setUser(null);
  } else if (event === 'SIGNED_IN' && session?.user) {
    useAuthStore.getState().initialize();
  }
});