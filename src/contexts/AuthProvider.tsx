import React, { useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AuthContext } from './AuthContext';
import type { AppRole, Profile, AuthContextType } from './types';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = React.useState<any>(null);
  const [session, setSession] = React.useState<any>(null);
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [role, setRole] = React.useState<AppRole | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  // Server-side validation base URL
  const validationEndpoint = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/validate-auth`;

  const fetchUserData = async (userId: string) => {
    // Fetch profile
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    
    if (profileData) {
      setProfile(profileData);
    }

    // Fetch role
    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();
    
    if (roleData) {
      setRole(roleData.role as AppRole);
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        // Defer data fetching to avoid deadlock
        if (session?.user) {
          setTimeout(() => {
            fetchUserData(session.user.id);
          }, 0);
        } else {
          setProfile(null);
          setRole(null);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchUserData(session.user.id);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Server-side validation and rate limiting check
      const validationResp = await fetch(`${validationEndpoint}?action=login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!validationResp.ok) {
        const validationError = await validationResp.json();
        if (validationError.errors?.form) {
          return { success: false, error: validationError.errors.form };
        }
        if (validationError.errors?.email) {
          return { success: false, error: validationError.errors.email };
        }
      }

      // Attempt Supabase auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Never reveal whether email exists or password is wrong (security best practice)
        if (error.message.includes('Invalid login credentials')) {
          return { success: false, error: 'Invalid email or password' };
        }
        // For other errors, still be vague
        return { success: false, error: 'Login failed. Please check your credentials and try again.' };
      }

      if (data.user) {
        await fetchUserData(data.user.id);
      }

      return { success: true };
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      return { success: false, error: 'Login failed. Please try again.' };
    }
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    role: AppRole,
    phone?: string,
    telegramChatId?: string
  ): Promise<{ success: boolean; error?: string; fieldErrors?: Record<string, string> }> => {
    try {
      // Server-side validation and rate limiting check
      const validationResp = await fetch(`${validationEndpoint}?action=signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      });

      const validationData = await validationResp.json();

      if (!validationResp.ok) {
        // Return field errors for client to display
        return { 
          success: false, 
          error: Object.values(validationData.errors || {}).join('; ') || 'Validation failed',
          fieldErrors: validationData.errors,
        };
      }

      // Email uniqueness check passed, proceed with Supabase signup
      const redirectUrl = `${window.location.origin}/`;
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            name,
            role,
            phone,
            telegram_chat_id: telegramChatId,
          },
        },
      });

      if (error) {
        // Supabase auth errors
        if (error.message.includes('already registered')) {
          return { success: false, error: 'This email is already registered. Please login instead.' };
        }
        if (error.message.includes('Password')) {
          return { success: false, error: 'Password does not meet security requirements.' };
        }
        return { success: false, error: 'Signup failed. Please try again.' };
      }

      if (data.user) {
        await fetchUserData(data.user.id);
      }

      return { success: true };
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      return { success: false, error: 'Signup failed. Please try again.' };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setRole(null);
  };

  const value: AuthContextType = {
    user: user,
    session: session,
    profile,
    role,
    isLoading,
    login,
    signup,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
