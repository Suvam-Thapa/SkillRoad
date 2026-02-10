import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import Header from './Header';

const ProfilePage = () => {
  const { user, signOut, updateUser, updateProfile } = useAuth();
  const [name, setName] = useState(user?.user_metadata?.name || '');
  const [isEditingName, setIsEditingName] = useState(false);
  const [progressData, setProgressData] = useState<any[]>([]);
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [showChangePasswordForm, setShowChangePasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordUpdateSuccess, setPasswordUpdateSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Clean up orphaned user progress records
  const cleanupOrphanedRecords = async () => {
    if (!user) return;

    try {
      // Call the database function to clean up orphaned records
      const { data, error } = await supabase.rpc('cleanup_orphaned_user_progress_records');

      if (error) {
        console.error('Error cleaning up orphaned records:', error);
      } else {
        console.log(`Cleaned up ${data?.[0]?.deleted_count || 0} orphaned progress records`);
      }
    } catch (error) {
      console.error('Error calling cleanup function:', error);
    }
  };

  // Load progress data when component mounts
  const loadProgress = async () => {
    if (!user) return;

    setLoadingProgress(true);

    // Clean up any orphaned records first
    await cleanupOrphanedRecords();

    try {
      // Load user progress
      const { data: progressData, error: progressError } = await supabase
        .from('user_progress')
        .select('topic_id, completed, roadmap_type')
        .eq('user_id', user.id);

      if (progressError) {
        console.error('Error loading progress:', progressError);
        setLoadingProgress(false);
        return;
      }

      // Load all roadmaps to get the mapping between roadmap_id and category
      const { data: roadmapsData, error: roadmapsError } = await supabase
        .from('roadmaps')
        .select('id, category');

      if (roadmapsError) {
        console.error('Error loading roadmaps:', roadmapsError);
        setLoadingProgress(false);
        return;
      }

      // Create a map from roadmap_id to category
      const roadmapCategoryMap: Record<string, string> = {};
      roadmapsData?.forEach((roadmap: any) => {
        roadmapCategoryMap[roadmap.id] = roadmap.category;
      });

      // Load all roadmap sections
      const { data: sectionsData, error: sectionsError } = await supabase
        .from('roadmap_sections')
        .select('id, roadmap_id')
        .order('position', { ascending: true });

      if (sectionsError) {
        console.error('Error loading roadmap sections:', sectionsError);
        setLoadingProgress(false);
        return;
      }

      // Load all learning resources
      const { data: resourcesData, error: resourcesError } = await supabase
        .from('learning_resources')
        .select('id, section_id')
        .order('position', { ascending: true });

      if (resourcesError) {
        console.error('Error loading learning resources:', resourcesError);
        setLoadingProgress(false);
        return;
      }

      // Group resources by roadmap type
      const resourcesByRoadmap: Record<string, any[]> = {};

      // For each resource, find its section, then find the roadmap category for that section
      resourcesData?.forEach((resource: any) => {
        // Find the section that this resource belongs to
        const section = sectionsData?.find((section: any) => section.id === resource.section_id);
        if (section) {
          // Find the roadmap category for this section
          const roadmapCategory = roadmapCategoryMap[section.roadmap_id];
          if (roadmapCategory && !resourcesByRoadmap[roadmapCategory]) {
            resourcesByRoadmap[roadmapCategory] = [];
          }
          if (roadmapCategory) {
            resourcesByRoadmap[roadmapCategory].push(resource);
          }
        }
      });

      // Calculate progress for each roadmap type
      const calculatedProgress = Object.keys(resourcesByRoadmap).map(roadmapType => {
        const allResources = resourcesByRoadmap[roadmapType];
        const totalTopics = allResources.length;

        // Count how many of these topics the user has completed
        const completedTopics = allResources.filter((resource: any) => {
          return progressData?.some((progress: any) =>
            progress.topic_id === resource.id && progress.completed
          );
        }).length;

        return {
          roadmap_type: roadmapType,
          totalTopics,
          completed: completedTopics,
          topic_id: null
        };
      });

      setProgressData(calculatedProgress);
    } catch (error) {
      console.error('Error loading progress:', error);
    } finally {
      setLoadingProgress(false);
    }
  };

  // Load progress data when component mounts
  useEffect(() => {
    loadProgress();
  }, []);

  const handleUpdateName = async () => {
    if (!user) return;

    try {
      await updateUser(name);
      setIsEditingName(false);
    } catch (error) {
      console.error('Error updating name:', error);
      alert('Error updating name. Please try again.');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !e.target.files || e.target.files.length === 0) {
      return;
    }

    const file = e.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/avatar.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    try {
      // Upload the file to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        throw uploadError;
      }

      // Get the public URL of the uploaded image
      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);

      if (data?.publicUrl) {
        // Update the user's profile with the avatar URL
        // For this implementation, we're storing the avatar URL in user metadata
        await updateProfile({
          ...user.user_metadata,
          avatar_url: data.publicUrl
        });

        alert('Profile picture updated successfully!');
      }
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      alert('Error uploading profile picture: ' + error.message);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordMessage('');
    setIsUpdatingPassword(true); // Set loading state
    setPasswordUpdateSuccess(false); // Reset success state

    // Validate passwords match
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match');
      setIsUpdatingPassword(false); // Reset loading state
      return;
    }

    // Validate password strength
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      setIsUpdatingPassword(false); // Reset loading state
      return;
    }

    try {
      // To verify the current password, we need to sign in with the provided current password
      // This will temporarily replace the current session
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user?.email || '',
        password: currentPassword
      });

      if (signInError) {
        setPasswordError('Current password is incorrect. Please try again.');
        setIsUpdatingPassword(false); // Reset loading state
        return;
      }

      // If sign in was successful with the current password, update to the new password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        throw updateError;
      }

      // After updating the password, show success message and set success state
      setPasswordMessage('Password changed successfully!');
      setPasswordError('');
      setPasswordUpdateSuccess(true); // Set success state

      // Reset form fields but keep the success state
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');

      // Since password changed, sign out and redirect to login
      setTimeout(async () => {
        await supabase.auth.signOut(); // Sign out the current session
        navigate('/login'); // Redirect to login
      }, 2000);
    } catch (error: any) {
      console.error('Error changing password:', error);
      setPasswordError(error.message || 'Error changing password. Please try again.');
    } finally {
      // Ensure loading state is always reset if not already handled in success case
      if (!passwordUpdateSuccess) {
        setIsUpdatingPassword(false);
      }
    }
  };

  // Group progress by roadmap type
  const progressByRoadmap: Record<string, any[]> = {};
  if (progressData.length > 0) {
    progressData.forEach(item => {
      const roadmapType = item.roadmap_type;
      if (!progressByRoadmap[roadmapType]) {
        progressByRoadmap[roadmapType] = [];
      }
      progressByRoadmap[roadmapType].push(item);
    });
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 theme-bg0">
        <div className="text-center">
          <h2 className="text-2xl font-bold theme-textfg">Please log in to view your profile</h2>
          <div className="mt-4">
            <Link to="/login" className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors theme-btn-blue">
              Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 theme-bg0">
      <Header />

      {/* Profile Content */}
      <div className="py-12 theme-bg0">
        <div className="container-lg max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm theme-bg1 theme-textfg p-8">
            <div className="flex items-start gap-6 mb-8">
              <div className="relative">
                <img
                  src={user.user_metadata?.avatar_url || "/user.png"}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover border-4 border-gray-200"
                  onError={(e) => {
                    // Fallback to user.png if custom avatar fails to load
                    const target = e.target as HTMLImageElement;
                    target.onerror = null; // Prevent infinite loop
                    target.src = "/user.png";
                  }}
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 bg-blue-500 text-white rounded-full p-1 hover:bg-blue-600 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                  </svg>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {isEditingName ? (
                    <>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="border border-gray-300 rounded px-3 py-1 theme-bg2 theme-border-grey0 theme-textfg flex-1"
                      />
                      <button
                        onClick={handleUpdateName}
                        className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setIsEditingName(false);
                          setName(user.user_metadata?.name || '');
                        }}
                        className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <h1 className="text-3xl font-bold theme-textfg">{user.user_metadata?.name || user.email}</h1>
                      <button
                        onClick={() => setIsEditingName(true)}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                      </button>
                    </>
                  )}
                </div>

                <p className="text-gray-600 theme-textgrey1 mb-4">{user.email}</p>
                <p className="text-sm text-gray-500 theme-textgrey1">
                  Member since {new Date(user.created_at || user.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
              {/* Account Information */}
              <div>
                <h2 className="text-xl font-semibold mb-4 theme-textfg">Account Information</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 theme-textfg">Email</label>
                    <p className="theme-textfg">{user.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 theme-textfg">Name</label>
                    <p className="theme-textfg">{user.user_metadata?.name || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 theme-textfg">Account Created</label>
                    <p className="theme-textfg">{new Date(user.created_at || user.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Progress Information */}
              <div className="hidden sm:block"> {/* Hidden on screens smaller than sm (640px) */}
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold theme-textfg">Your Progress</h2>
                  <button
                    onClick={loadProgress}
                    disabled={loadingProgress}
                    className="px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                  >
                    {loadingProgress ? 'Loading...' : 'Refresh'}
                  </button>
                </div>

                {progressData.length === 0 ? (
                  <p className="theme-textfg">No progress data found. Start learning on the roadmap pages!</p>
                ) : (
                  <div className="space-y-6">
                    {/* Compact progress bars - 3 per row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Object.entries(progressByRoadmap).map(([roadmap, items], index) => {
                        const item = items[0]; // We only have one item per roadmap type
                        const completedCount = item.completed;
                        const totalCount = item.totalTopics;
                        const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

                        // Create a unique ID for the tooltip
                        const tooltipId = `tooltip-${roadmap.replace(/\s+/g, '-').toLowerCase()}-${index}`;

                        return (
                          <div
                            key={roadmap}
                            className="relative"
                            onMouseEnter={() => {
                              const tooltip = document.getElementById(tooltipId);
                              if (tooltip) {
                                tooltip.classList.remove('opacity-0');
                                tooltip.classList.add('opacity-100');
                              }
                            }}
                            onMouseLeave={() => {
                              const tooltip = document.getElementById(tooltipId);
                              if (tooltip) {
                                tooltip.classList.remove('opacity-100');
                                tooltip.classList.add('opacity-0');
                              }
                            }}
                          >
                            {/* Tooltip */}
                            <div
                              id={tooltipId}
                              className="absolute z-10 bg-gray-800 text-white text-xs rounded py-2 px-3 w-max max-w-xs transition-opacity duration-300 opacity-0 pointer-events-none"
                              style={{ top: '-45px', left: '50%', transform: 'translateX(-50%)' }}
                            >
                              <div className="text-center">
                                <div className="font-medium capitalize">{roadmap}</div>
                                <div>{completedCount} of {totalCount} completed ({percentage}%)</div>
                              </div>
                              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-800"></div>
                            </div>

                            {/* Progress bar container */}
                            <div className="w-full">
                              <div className="w-full bg-gray-200 rounded h-2.5 theme-bg2 overflow-hidden">
                                <div
                                  className="h-full rounded-none bg-gradient-to-r from-green-400 to-blue-500 transition-all duration-500 ease-out"
                                  style={{ width: `${percentage}%` }}
                                ></div>
                              </div>
                              <div className="mt-1 text-xs text-center theme-textfg capitalize truncate">
                                {roadmap}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 theme-border-grey0">
              <h2 className="text-xl font-semibold mb-4 theme-textfg">Account Settings</h2>

              {/* Change Password Section */}
              <div className="mb-6">
                <button
                  onClick={() => setShowChangePasswordForm(!showChangePasswordForm)}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  {showChangePasswordForm ? 'Cancel Change Password' : 'Change Password'}
                </button>

                {showChangePasswordForm && (
                  <div className="mt-4 p-4 border border-gray-200 rounded-lg theme-border-grey0">
                    <h3 className="text-lg font-medium mb-3 theme-textfg">Change Password</h3>

                    {passwordMessage && (
                      <div className="mb-3 rounded-md bg-green-50 p-3">
                        <div className="text-sm text-green-700 theme-textgreen">
                          {passwordMessage}
                        </div>
                      </div>
                    )}

                    {passwordError && (
                      <div className="mb-3 rounded-md bg-red-50 p-3">
                        <div className="text-sm text-red-700 theme-textred">
                          {passwordError}
                        </div>
                      </div>
                    )}

                    <form onSubmit={handleChangePassword} className="space-y-4">
                      <div>
                        <label htmlFor="current-password" className="block text-sm font-medium mb-1 theme-textfg">
                          Current Password
                        </label>
                        <input
                          type="password"
                          id="current-password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md theme-bg2 theme-border-grey0 theme-textfg"
                          placeholder="Enter current password"
                          required
                          disabled={isUpdatingPassword} // Disable when processing
                        />
                      </div>

                      <div>
                        <label htmlFor="new-password" className="block text-sm font-medium mb-1 theme-textfg">
                          New Password
                        </label>
                        <input
                          type="password"
                          id="new-password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md theme-bg2 theme-border-grey0 theme-textfg"
                          placeholder="Enter new password"
                          required
                          disabled={isUpdatingPassword} // Disable when processing
                        />
                      </div>

                      <div>
                        <label htmlFor="confirm-new-password" className="block text-sm font-medium mb-1 theme-textfg">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          id="confirm-new-password"
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md theme-bg2 theme-border-grey0 theme-textfg"
                          placeholder="Confirm new password"
                          required
                          disabled={isUpdatingPassword} // Disable when processing
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                          disabled={isUpdatingPassword} // Disable when processing
                        >
                          {isUpdatingPassword ? 'Updating...' : passwordUpdateSuccess ? 'Updated Successfully!' : 'Update Password'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setShowChangePasswordForm(false);
                            setPasswordMessage('');
                            setPasswordError('');
                            setPasswordUpdateSuccess(false);
                            setCurrentPassword('');
                            setNewPassword('');
                            setConfirmNewPassword('');
                          }}
                          className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={async () => {
                    await signOut();
                    window.location.href = '/';
                  }}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;