// This would be a server-side function to add admin users
// It would use the service role key to authenticate with Supabase

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

/**
 * Add a user as an admin
 * This function should run on the server with service role privileges
 */
export async function makeUserAdmin(email: string) {
  try {
    // First, get the user by email
    const { data: userData, error: userError } = await supabase
      .from('auth.users')
      .select('id')
      .eq('email', email)
      .single();

    if (userError) {
      console.error('Error finding user:', userError);
      return { success: false, error: userError.message };
    }

    if (!userData) {
      return { success: false, error: 'User not found' };
    }

    // Add the user to the admin_users table
    const { error: insertError } = await supabase
      .from('admin_users')
      .insert([{ user_id: userData.id }]);

    if (insertError) {
      console.error('Error adding admin:', insertError);
      return { success: false, error: insertError.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Error in makeUserAdmin:', error);
    return { success: false, error: (error as Error).message };
  }
}

/**
 * Remove admin status from a user
 * This function should run on the server with service role privileges
 */
export async function removeAdminStatus(email: string) {
  try {
    // First, get the user by email
    const { data: userData, error: userError } = await supabase
      .from('auth.users')
      .select('id')
      .eq('email', email)
      .single();

    if (userError) {
      console.error('Error finding user:', userError);
      return { success: false, error: userError.message };
    }

    if (!userData) {
      return { success: false, error: 'User not found' };
    }

    // Remove the user from the admin_users table
    const { error: deleteError } = await supabase
      .from('admin_users')
      .delete()
      .eq('user_id', userData.id);

    if (deleteError) {
      console.error('Error removing admin:', deleteError);
      return { success: false, error: deleteError.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Error in removeAdminStatus:', error);
    return { success: false, error: (error as Error).message };
  }
}