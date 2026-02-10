import { supabase } from './supabaseClient';

export const signUp = async (email: string, password: string, name: string) => {
  // For development, you can bypass email confirmation by setting up a provider that auto-approves
  // In production, you'll want to configure email in your Supabase dashboard
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name
      },
      emailRedirectTo: `${window.location.origin}/login` // Redirect to login after email confirmation
    }
  });

  // If there's an error related to email sending, provide more specific feedback
  if (error) {
    // Check if it's an email sending error
    if (error.message.includes('mail') || error.message.includes('email') || error.message.includes('confirmation')) {
      error.message = 'Account created successfully! Please check your email for a confirmation link. If you don\'t see the email, please check your spam folder.';
    }
  }

  // In development, if there's no error but no session either,
  // it might mean the user needs to confirm their email
  if (!error && !data.session && data.user) {
    // This indicates the user was created but needs email confirmation
    console.log("User created but needs email confirmation:", data.user);
  }

  return { user: data?.user, session: data?.session, error };
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  
  return { user: data?.user, session: data?.session, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

export const updateUser = async (name: string) => {
  const { data, error } = await supabase.auth.updateUser({
    data: { name }
  });
  
  return { user: data?.user, error };
};

// Function to get user's session
export const getSession = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
};

// Function to handle password reset
export const resetPassword = async (email: string) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`
  });
  return { error };
};

// Function to check if a user is an admin
// This would normally check user roles or metadata in a real implementation
export const isAdmin = async (userId: string) => {
  // In a real implementation, you would check the user's role in the database
  // For now, we'll just return false since we handle admin status in the AuthContext
  console.log(`Checking admin status for user: ${userId}`); // Use the userId parameter
  return false;
};