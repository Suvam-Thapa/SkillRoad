import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

interface HeaderProps {
  currentPage?: string; // 'login' | 'signup' | undefined
}

const Header: React.FC<HeaderProps> = ({ currentPage }) => {
  const { user, signOut, isAdmin, adminStatusChecked } = useAuth();
  const location = useLocation();
  const currentPath = currentPage || location.pathname;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll effect for header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-30 md:hidden theme-bg0"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } md:hidden theme-bg1 theme-textfg`}
      >
        <div className="p-4 border-b border-gray-200 theme-border-grey0">
          <div className="flex items-center gap-3">
            <img src="/book.png" alt="SkillRoad Logo" height={40} width={40} className="rounded-md" />
            <span className="text-xl font-bold theme-textfg font-balsamiq">SkillRoad</span>
          </div>
        </div>

        <div className="flex flex-col py-4">
          <Link
            to="/roadmaps"
            className={`px-6 py-3 text-lg hover:bg-gray-100 transition-colors theme-hover-bg-grey0 font-balsamiq ${
              location.pathname === '/roadmaps' ? 'bg-blue-100 theme-bg-blue' : ''
            }`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Roadmaps
          </Link>
          <Link
            to="/project-ideas"
            className={`px-6 py-3 text-lg hover:bg-gray-100 transition-colors theme-hover-bg-grey0 font-balsamiq ${
              location.pathname === '/project-ideas' ? 'bg-blue-100 theme-bg-blue' : ''
            }`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Project Ideas
          </Link>
          {adminStatusChecked && isAdmin && (
            <Link
              to="/admin"
              className={`px-6 py-3 text-lg hover:bg-gray-100 transition-colors theme-hover-bg-grey0 font-balsamiq ${
                location.pathname === '/admin' ? 'bg-blue-100 theme-bg-blue' : ''
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Admin Panel
            </Link>
          )}

          {user ? (
            <>
              <div className="px-6 py-3">
                <p className="truncate font-balsamiq">Welcome, {user.user_metadata?.name || user.email}</p>
              </div>
              <Link
                to="/profile"
                className="px-6 py-3 flex items-center gap-3 hover:bg-gray-100 transition-colors theme-hover-bg-grey0"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <img
                  src={user.user_metadata?.avatar_url || "/user.png"}
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.onerror = null;
                    target.src = "/user.png";
                  }}
                />
                <span>Profile</span>
              </Link>
              <button
                onClick={async () => {
                  await signOut();
                  window.location.href = '/';
                }}
                className="text-left px-6 py-3 hover:bg-gray-100 transition-colors theme-hover-bg-grey0 font-balsamiq"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`px-6 py-3 hover:bg-gray-100 transition-colors theme-hover-bg-grey0 font-balsamiq ${
                  currentPath === '/login' ? 'bg-blue-100 theme-bg-blue' : ''
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className={`px-6 py-3 hover:bg-gray-100 transition-colors theme-hover-bg-grey0 font-balsamiq ${
                  currentPath === '/signup' ? 'bg-blue-100 theme-bg-blue' : ''
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <div className="absolute bottom-0 left-0 w-full p-4 border-t border-gray-200 theme-border-grey0">
          <div className="flex justify-center">
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Desktop Header */}
      <div className={`hidden md:block py-6 bg-white shadow-sm theme-bg1 theme-textfg ${isScrolled ? 'shadow-md' : ''}`}>
        <nav className="container-lg flex items-center justify-between">
          <div className="flex items-center gap-5">
            <Link to="/" className="flex items-center gap-2 sm:gap-3">
              <img src="/book.png" alt="SkillRoad Logo" height={32} width={32} className="rounded-md self-center -mt-1" />
              <span className="text-[1.8rem] font-bold text-gray-800 theme-textfg tracking-tight self-center font-balsamiq">SkillRoad</span>
            </Link>
            <div>
              <Link
                to="/roadmaps"
                className="text-orange-500 hover:text-gray-600 transition-colors theme-text-orange theme-hover-textfg font-balsamiq"
              >
                Roadmaps
              </Link>
            </div>
            <div>
              <Link
                to="/project-ideas"
                className="text-orange-500 hover:text-gray-600 transition-colors theme-text-orange theme-hover-textfg font-balsamiq"
              >
                Project Ideas
              </Link>
            </div>
            {adminStatusChecked && isAdmin && (
              <div>
                <Link
                  to="/admin"
                  className="text-orange-500 hover:text-gray-600 transition-colors theme-text-orange theme-hover-textfg font-balsamiq"
                >
                  Admin Panel
                </Link>
              </div>
            )}
          </div>
          <div className="flex gap-5 items-center">
            <ThemeToggle />
            <div>
              {user ? (
                <div className="flex items-center gap-4">
                  <span className="text-gray-700 theme-textfg max-w-xs truncate font-balsamiq">
                    Welcome, {user.user_metadata?.name || user.email}
                  </span>
                  <Link
                    to="/profile"
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-200 overflow-hidden border-2 border-transparent hover:border-blue-500 transition-all duration-200 transform hover:scale-105"
                  >
                    <img
                      src={user.user_metadata?.avatar_url || "/user.png"}
                      alt="Profile"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Fallback to user.png if custom avatar fails to load
                        const target = e.target as HTMLImageElement;
                        target.onerror = null; // Prevent infinite loop
                        target.src = "/user.png";
                      }}
                    />
                  </Link>
                  <button
                    onClick={async () => {
                      await signOut();
                      window.location.href = '/';
                    }}
                    className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors theme-btn-blue button-enhanced text-sm"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div>
                    {currentPath === '/login' ? (
                      <span className="px-4 py-2 bg-[var(--red)] text-white rounded-lg min-w-[80px] text-center theme-btn-orange cursor-default">
                        Login
                      </span>
                    ) : (
                      <Link
                        to="/login"
                        className="px-4 py-2 bg-[var(--red)] text-white rounded-lg hover:bg-[var(--orange)] transition-colors theme-btn-orange button-enhanced min-w-[80px] text-center"
                      >
                        Login
                      </Link>
                    )}
                  </div>
                  <div>
                    {currentPath === '/signup' ? (
                      <span className="px-4 py-2 bg-blue-500 text-white rounded-lg min-w-[80px] text-center theme-btn-blue cursor-default">
                        Sign Up
                      </span>
                    ) : (
                      <Link
                        to="/signup"
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors theme-btn-blue button-enhanced min-w-[80px] text-center"
                      >
                        Sign Up
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </nav>
      </div>

      {/* Mobile Header */}
      <div className={`md:hidden py-4 bg-white shadow-sm theme-bg1 theme-textfg ${isScrolled ? 'shadow-md' : ''}`}>
        <div className="container-lg flex items-center justify-between">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors theme-hover-bg-grey0"
            aria-label="Open menu"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 theme-textfg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <Link to="/" className="flex items-center gap-2">
            <img src="/book.png" alt="SkillRoad Logo" height={32} width={32} className="rounded-md" />
            <span className="text-xl font-bold theme-textfg font-balsamiq">SkillRoad</span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;