import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';
import { checkIsAdmin } from '../lib/adminService';

interface AuthContextType {
  user: any;
  isAdmin: boolean;
  adminStatusChecked: boolean;
  signUp: (email: string, password: string, name: string) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<any>;
  updateUser: (name: string) => Promise<any>;
  updateProfile: (profileData: { [key: string]: any }) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [adminStatusChecked, setAdminStatusChecked] = useState<boolean>(false);

  useEffect(() => {
    // Get initial session
    const fetchSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user || null;
      setUser(currentUser);

      // Check if user is admin using the new admin checking function
      if (currentUser) {
        const isUserAdmin = await checkIsAdmin();
        console.log('Initial session - setting isAdmin to:', isUserAdmin, 'for user:', currentUser.email);
        setIsAdmin(isUserAdmin);
        setAdminStatusChecked(true);
      } else {
        console.log('Setting isAdmin to false (no user)');
        setIsAdmin(false);
        setAdminStatusChecked(true);
      }

      setLoading(false);

      // Listen for auth changes
      const { data: { subscription } } = await supabase.auth.onAuthStateChange(
        async (_event, session) => {
          const newUser = session?.user || null;
          setUser(newUser);

          // Update admin status when auth state changes
          if (newUser) {
            const isUserAdmin = await checkIsAdmin();
            console.log('Auth state changed - setting isAdmin to:', isUserAdmin, 'for user:', newUser.email);
            setIsAdmin(isUserAdmin);
            setAdminStatusChecked(true);
          } else {
            console.log('Auth state changed - setting isAdmin to false (no user)');
            setIsAdmin(false);
            setAdminStatusChecked(true);
          }

          setLoading(false);
        }
      );

      return () => {
        subscription.unsubscribe();
      };
    };

    fetchSession();
  }, []);

  const signUp = async (email: string, password: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name
        }
      }
    });

    return { user: data?.user, error };
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    return { user: data?.user, error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  const updateUser = async (name: string) => {
    const { data, error } = await supabase.auth.updateUser({
      data: { name }
    });

    return { user: data?.user, error };
  };

  const updateProfile = async (profileData: { [key: string]: any }) => {
    const { data, error } = await supabase.auth.updateUser({
      data: profileData
    });

    if (!error && data?.user) {
      // Update the local user state to reflect the changes immediately
      setUser(data.user);
    }

    return { user: data?.user, error };
  };

  const value = {
    user,
    isAdmin,
    adminStatusChecked,
    signUp,
    signIn,
    signOut,
    updateUser,
    updateProfile
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};