import { supabase } from './supabaseClient';

// Function to check if the current user is an admin
export const checkIsAdmin = async (): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    // Check if the user exists in the admin_users table
    // Using a select with RLS policy that only allows user to check their own status
    let { data, error } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle(); // Using maybeSingle to not throw error if not found

    // If there's an auth/session error, try to refresh the session and retry
    if (error && (
      error.message?.includes('JWT expired') ||
      error.message?.includes('Invalid JWT') ||
      error.message?.includes('Authentication') ||
      error.code === '401' ||
      error.code === '403'
    )) {
      // Refresh the session
      const { error: refreshError } = await supabase.auth.refreshSession();

      if (refreshError) {
        console.error('Error refreshing session:', refreshError);
        return false; // Return false if refresh failed
      }

      // Retry the API call after refreshing the session
      const retryResult = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      data = retryResult.data;
      error = retryResult.error;
    }

    if (error) {
      console.error('Error checking admin status:', error);
      return false;
    }

    console.log('checkIsAdmin result:', !!data);
    return !!data;
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};

// Function to get user count
// Note: This requires service role key which should only be used server-side
// For this implementation, we'll return a simulated count
export const getUserCount = async (): Promise<number> => {
  try {
    // In a real implementation, you would need a server-side API endpoint
    // that uses the service role key to access auth.users table
    // For demo purposes, we'll return a simulated count
    console.log("Note: In a real app, this would require a server-side API call with service role key");
    return 42; // Simulated user count
  } catch (error) {
    console.error('Error getting user count:', error);
    return 0;
  }
};

// Function to get stats for the admin dashboard
export const getAdminStats = async () => {
  try {
    // For demo purposes, we'll use simulated data for user count
    // since accessing auth.users requires service role key
    const userCount = await getUserCount();

    // For roadmap count
    let { count: roadmapCount, error: roadmapError } = await supabase
      .from('roadmaps') // Using the new roadmaps table
      .select('*', { count: 'exact', head: true });

    // If there's an auth/session error, try to refresh the session and retry
    if (roadmapError && (
      roadmapError.message?.includes('JWT expired') ||
      roadmapError.message?.includes('Invalid JWT') ||
      roadmapError.message?.includes('Authentication') ||
      roadmapError.code === '401' ||
      roadmapError.code === '403'
    )) {
      // Refresh the session
      const { error: refreshError } = await supabase.auth.refreshSession();

      if (refreshError) {
        console.error('Error refreshing session:', refreshError);
        return {
          userCount: userCount,
          roadmapCount: 0,
          projectCount: 0
        }; // Return default values if refresh failed
      }

      // Retry the API call after refreshing the session
      const retryResult = await supabase
        .from('roadmaps') // Using the new roadmaps table
        .select('*', { count: 'exact', head: true });

      roadmapCount = retryResult.count;
      roadmapError = retryResult.error;
    }

    if (roadmapError) {
      console.error('Error getting roadmap count:', roadmapError);
    }

    roadmapCount = roadmapCount || 0;

    // For project/resource count - returning 0 since we haven't implemented project ideas yet
    const projectCount = 0;

    return {
      userCount: userCount,
      roadmapCount: roadmapCount,
      projectCount: projectCount
    };
  } catch (error) {
    console.error('Error getting admin stats:', error);
    return {
      userCount: 0,
      roadmapCount: 0,
      projectCount: 0
    };
  }
};

// Function to get all users (paginated)
// Note: This requires service role key which should only be used server-side
export const getAllUsers = async (_page: number = 1, _pageSize: number = 10) => {
  try {
    // In a real implementation, this would be done server-side with service role
    console.log("Note: In a real app, this would require a server-side API call with service role key");

    // Return empty array for now since we can't access auth table from client
    return { users: [], count: 0 };
  } catch (error) {
    console.error('Error getting users:', error);
    return { users: [], count: 0 };
  }
};