import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

const Footer = () => {
  const { user, signOut } = useAuth();

  return (
    <footer className="bg-gray-800 text-white py-12 theme-bg1 theme-textfg">
      <div className="container-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/book.png" alt="SkillRoad Logo" height={32} width={32} />
              <span className="text-xl font-bold theme-textfg font-balsamiq">SkillRoad</span>
            </div>
            <p className="text-gray-400 theme-textgrey1">
              Your learning journey starts here. Follow structured roadmaps to master in-demand tech skills.
            </p>
          </div>

          {/* Hide Navigation section on small screens */}
          <div className="hidden sm:block">
            <h3 className="text-lg font-semibold mb-4 theme-textfg font-balsamiq">Navigation</h3>
            <ul className="space-y-2">
              <li><a href="/" className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua">Home</a></li>
              {user ? (
                <>
                  <li><Link to="/profile" className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua">Profile</Link></li>
                  <li>
                    <button
                      onClick={async () => {
                        await signOut();
                        window.location.href = '/';
                      }}
                      className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua text-left w-full"
                    >
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li><Link to="/login" className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua">Login</Link></li>
                  <li><Link to="/signup" className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua">Sign Up</Link></li>
                </>
              )}
            </ul>
          </div>

          {/* Resources and Connect sections in one row on small screens */}
          <div className="sm:col-span-2">
            <div className="grid grid-cols-2 gap-4 sm:gap-8">
              <div>
                <h3 className="text-lg font-semibold mb-4 theme-textfg font-balsamiq">Resources</h3>
                <ul className="space-y-2">
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua">Roadmaps</a></li>
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua">Projects</a></li>
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua">Tutorials</a></li>
                </ul>
              </div>

              <div className="text-right sm:text-left">
                <h3 className="text-lg font-semibold mb-4 theme-textfg font-balsamiq">Connect with us</h3>
                <ul className="space-y-2">
                  <li><a href="https://github.com/Suvam-Thapa?tab=repositories" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua">GitHub</a></li>
                  <li><a href="https://www.linkedin.com/in/suvam-thapa-89a559382" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua">LinkedIn</a></li>
                  <li><a href="https://www.instagram.com/o.suvam.o/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors theme-textgrey1 theme-hover-textaqua">Instagram</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400 theme-border-grey0 theme-textgrey1">
          <div className="flex justify-center mb-4">
            <ThemeToggle />
          </div>
          <p>&copy; {new Date().getFullYear()} SkillRoad. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;