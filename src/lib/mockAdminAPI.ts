// Mock API service for admin functions
// In a real implementation, this would be a server-side API endpoint

// Function to get user count from the backend
// This would use the service role key on the server side to access auth.users
export const getUserCountFromAPI = async (): Promise<number> => {
  try {
    // In a real implementation, this would be an API call to your backend
    // const response = await fetch('/api/admin/user-count', {
    //   headers: {
    //     'Authorization': `Bearer ${getAuthToken()}`, // Auth token for your API
    //   },
    // });
    // const data = await response.json();
    // return data.count;

    // For demo purposes, returning a simulated count
    // In a real app, the server would use the service role key to query auth.users
    return new Promise<number>((resolve) => {
      // Reduce the timeout to make it feel more responsive
      setTimeout(() => {
        // Return a more realistic count
        resolve(42); // This is still a placeholder, but we can make it configurable
      }, 200); // Reduced from 500ms to 200ms
    });
  } catch (error) {
    console.error('Error fetching user count from API:', error);
    return 0;
  }
};

// Function to get admin stats from the backend
export const getAdminStatsFromAPI = async () => {
  try {
    // In a real implementation, this would be an API call to your backend
    // const response = await fetch('/api/admin/stats', {
    //   headers: {
    //     'Authorization': `Bearer ${getAuthToken()}`,
    //   },
    // });
    // return await response.json();

    // For demo purposes, returning simulated data
    return new Promise<any>((resolve) => {
      setTimeout(async () => {
        const userCount = await getUserCountFromAPI();
        resolve({
          userCount,
          roadmapCount: 5, // Simulated roadmap count
          projectCount: 12 // Simulated project count
        });
      }, 500);
    });
  } catch (error) {
    console.error('Error fetching admin stats from API:', error);
    return {
      userCount: 0,
      roadmapCount: 0,
      projectCount: 0
    };
  }
};

// Function to get all users from the backend
export const getAllUsersFromAPI = async (page: number = 1, pageSize: number = 10) => {
  try {
    // In a real implementation, this would be an API call to your backend
    // const response = await fetch(`/api/admin/users?page=${page}&pageSize=${pageSize}`, {
    //   headers: {
    //     'Authorization': `Bearer ${getAuthToken()}`,
    //   },
    // });
    // return await response.json();

    // For demo purposes, returning simulated data
    return new Promise<any>((resolve) => {
      setTimeout(() => {
        // Generate mock users data
        const users = Array.from({ length: pageSize }, (_, i) => ({
          id: `user_${(page - 1) * pageSize + i + 1}`,
          email: `user${(page - 1) * pageSize + i + 1}@example.com`,
          created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        }));
        
        resolve({
          users,
          count: 100, // Total count
          totalPages: Math.ceil(100 / pageSize),
        });
      }, 500);
    });
  } catch (error) {
    console.error('Error fetching users from API:', error);
    return {
      users: [],
      count: 0,
      totalPages: 0
    };
  }
};