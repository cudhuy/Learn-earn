import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if Supabase is properly configured
const isSupabaseConfigured = () => {
  return supabaseUrl && 
         supabaseAnonKey && 
         supabaseUrl !== 'https://your-project-ref.supabase.co' &&
         supabaseAnonKey !== 'your-actual-anon-key-here' &&
         !supabaseUrl.includes('your-project') &&
         !supabaseAnonKey.includes('your-');
};

// Create Supabase client with fallback
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseAnonKey || 'placeholder-key'
);

// Auth helpers with configuration checks
export const signUp = async (email: string, password: string, fullName: string, role: 'creator' | 'learner') => {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: {
        message: 'Supabase is not configured. Please click the "Connect to Supabase" button in the top right to set up your database connection.',
        name: 'ConfigurationError'
      }
    };
  }

  try {
    // First, create the auth user
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
        },
      },
    });

    if (error) {
      return { data, error };
    }

    // If user creation succeeded but profile wasn't created automatically, create it manually
    if (data.user && !error) {
      try {
        // Wait a moment for the trigger to potentially work
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Check if profile exists
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', data.user.id)
          .single();

        // If no profile exists, create one manually
        if (!existingProfile) {
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              email: email,
              full_name: fullName,
              role: role
            });

          if (profileError) {
            console.error('Profile creation error:', profileError);
            // Don't fail the signup, just log the error
          }
        }
      } catch (profileError) {
        console.error('Error ensuring profile exists:', profileError);
        // Don't fail the signup, just log the error
      }
    }

    return { data, error };
  } catch (error) {
    console.error('Signup error:', error);
    return { 
      data: null, 
      error: {
        message: 'Unable to connect to the database. Please check your Supabase configuration.',
        name: 'ConnectionError'
      }
    };
  }
};

export const signIn = async (email: string, password: string) => {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: {
        message: 'Supabase is not configured. Please click the "Connect to Supabase" button in the top right to set up your database connection.',
        name: 'ConfigurationError'
      }
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  } catch (error) {
    console.error('Signin error:', error);
    return { 
      data: null, 
      error: {
        message: 'Unable to connect to the database. Please check your Supabase configuration.',
        name: 'ConnectionError'
      }
    };
  }
};

export const signOut = async () => {
  if (!isSupabaseConfigured()) {
    return {
      error: {
        message: 'Supabase is not configured.',
        name: 'ConfigurationError'
      }
    };
  }

  try {
    const { error } = await supabase.auth.signOut();
    return { error };
  } catch (error) {
    console.error('Signout error:', error);
    return { 
      error: {
        message: 'Unable to connect to the database.',
        name: 'ConnectionError'
      }
    };
  }
};

export const getCurrentUser = async () => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  } catch (error) {
    console.error('Get user error:', error);
    return null;
  }
};

// Helper function to ensure profile exists for current user
export const ensureProfileExists = async () => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const user = await getCurrentUser();
  if (!user) return null;

  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!profile) {
      // Create profile if it doesn't exist
      const { data: newProfile, error } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email!,
          full_name: user.user_metadata?.full_name || 'User',
          role: user.user_metadata?.role || 'learner'
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating profile:', error);
        return null;
      }
      return newProfile;
    }

    return profile;
  } catch (error) {
    console.error('Error ensuring profile exists:', error);
    return null;
  }
};

// Export configuration status for UI components to check
export const isConfigured = isSupabaseConfigured;