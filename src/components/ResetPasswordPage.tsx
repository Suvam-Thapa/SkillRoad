import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import Header from './Header';

const ResetPasswordPage = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // On component mount, check for and process any auth parameters in the URL
  useEffect(() => {
    // Call getUser to trigger processing of URL parameters (like recovery tokens)
    const checkAndProcessUrlParams = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();

        if (error) {
          // If there's an error, it might mean the token is invalid/expired
          setError('Invalid or expired reset token. Please try resetting your password again.');
        } else if (user) {
          // If user exists, the recovery token was processed successfully
          // User can now change their password
          setMessage('');
        }
      } catch (err: any) {
        setError('An error occurred while processing the reset link. Please try again.');
      }
    };

    checkAndProcessUrlParams();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      // When the user arrives on this page after clicking the reset link in their email,
      // Supabase should have already authenticated them with a temporary session.
      // Updating the password should work if the session is valid.
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        throw updateError;
      }

      // Password update successful
      setMessage('Password reset successfully! Redirecting to login...');
      setError(''); // Clear any previous errors
      setIsSuccess(true); // Set success state

      // Sign out the temporary session
      await supabase.auth.signOut();

      // Wait a moment to show the success message before redirecting
      setTimeout(() => {
        navigate('/login');
      }, 2000); // Increased timeout to ensure user sees success message
    } catch (err: any) {
      // If there's an error, it could be due to an invalid/expired session
      setError(err.message || 'Failed to reset password. Please try the password reset process again.');
      setMessage(''); // Clear any success message
    } finally {
      // Ensure loading state is always reset
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header currentPage="reset-password" />

      {/* Reset Password Form */}
      <div className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 theme-bg0">
        <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-md theme-bg1 theme-textfg">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 theme-textfg">
              Reset your password
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600 theme-textgrey1">
              Enter your new password below
            </p>
          </div>

          {message && (
            <div className="rounded-md bg-green-50 p-4">
              <div className="text-sm text-green-700 theme-textgreen">
                {message}
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="text-sm text-red-700 theme-textred">
                {error}
              </div>
            </div>
          )}

          {!message && (
            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div className="rounded-md shadow-sm -space-y-px">
                <div>
                  <label htmlFor="new-password" className="sr-only">
                    New Password
                  </label>
                  <input
                    id="new-password"
                    name="password"
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm theme-bg2 theme-border-grey0 theme-textfg"
                    placeholder="New password"
                    disabled={loading} // Disable input when loading
                  />
                </div>
                <div>
                  <label htmlFor="confirm-password" className="sr-only">
                    Confirm New Password
                  </label>
                  <input
                    id="confirm-password"
                    name="confirm-password"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm theme-bg2 theme-border-grey0 theme-textfg"
                    placeholder="Confirm new password"
                    disabled={loading} // Disable input when loading
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white ${
                    loading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                  } theme-btn-blue`}
                >
                  {loading ? 'Resetting...' : isSuccess ? 'Successfully Reset!' : 'Reset Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;