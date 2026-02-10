import { useState, useEffect } from 'react';
// @ts-ignore - Link used in Header component
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Footer from './Footer';
import Header from './Header';
import { supabase } from '../lib/supabaseClient';

const RoadmapPage = () => {
  // @ts-ignore - Used by Header component
  const { user } = useAuth();
  const isAuthenticated = !!user;
  // @ts-ignore - Using variable to avoid TypeScript error
  const _ = isAuthenticated ? 'authenticated' : 'not-authenticated';

  // Define role-based categories (these are considered role-based roadmaps)
  const roleBasedCategories = [
    'frontend', 'backend', 'devops', 'mobile', 'fullstack',
    'data-science', 'ui-ux', 'game', 'security', 'ai-ml', 'blockchain'
  ];

  // Define skill-based categories (these are considered skill-based roadmaps)
  const skillBasedCategories = [
    'javascript', 'python', 'react', 'node', 'docker', 'aws',
    'typescript', 'graphql', 'mongodb', 'postgresql', 'kubernetes',
    'terraform', 'rust', 'go', 'vue', 'svelte', 'mysql', 'redis',
    'elasticsearch', 'sqlite', 'unity', 'unreal', 'solidity', 'web3',
    'html', 'css', 'java', 'csharp', 'php', 'ruby', 'swift', 'kotlin',
    'flutter', 'android', 'ios', 'angular', 'gcp', 'azure'
  ];

  // Define categories for the filter sidebar
  const roadmapCategories = [
    { id: 'all', name: 'All Roadmaps' },
    { id: 'role-based', name: 'Role Based' },
    { id: 'skill-based', name: 'Skill Based' },
    { id: 'beginner', name: 'Absolute Beginners' },
    { id: 'web', name: 'Web Development' },
    { id: 'mobile', name: 'Mobile Development' },
    { id: 'devops', name: 'DevOps' },
    { id: 'database', name: 'Databases' },
    { id: 'security', name: 'Security' },
    { id: 'ai-ml', name: 'AI/ML' },
    { id: 'game', name: 'Game Development' },
    { id: 'blockchain', name: 'Blockchain' },
  ];

  // Dynamic data for all roadmaps fetched from database
  const [allRoadmaps, setAllRoadmaps] = useState<any[]>([]);

  // Fetch roadmaps from Supabase
  useEffect(() => {
    const fetchRoadmaps = async () => {
      try {
        let { data, error } = await supabase
          .from('roadmaps')
          .select('*')
          .eq('published', true) // Only show published roadmaps
          .order('created_at', { ascending: false });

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
            return; // Exit if refresh failed
          }

          // Retry the API call after refreshing the session
          const retryResult = await supabase
            .from('roadmaps')
            .select('*')
            .eq('published', true) // Only show published roadmaps
            .order('created_at', { ascending: false });

          data = retryResult.data;
          error = retryResult.error;
        }

        if (error) {
          console.error('Error fetching roadmaps:', error);
        } else if (data) {
          // Transform data to match the expected format
          const transformedData = data.map((roadmap: any) => ({
            id: roadmap.id,
            title: roadmap.title,
            description: roadmap.description || 'Learn the skills needed for this role',
            category: roadmap.category,
            slug: roadmap.slug,
            difficulty: roadmap.difficulty || 'Beginner'
          }));
          setAllRoadmaps(transformedData);
        }
      } catch (error) {
        console.error('Error fetching roadmaps:', error);
      }
    };

    fetchRoadmaps();
  }, []);

  const [activeCategory, setActiveCategory] = useState('all');

  // Separate roadmaps into role-based and skill-based
  const roleBasedRoadmaps = allRoadmaps.filter(roadmap =>
    roleBasedCategories.includes(roadmap.category)
  );

  const skillBasedRoadmaps = allRoadmaps.filter(roadmap =>
    skillBasedCategories.includes(roadmap.category) ||
    (!roleBasedCategories.includes(roadmap.category) && !skillBasedCategories.includes(roadmap.category))
  );

  // Filter roadmaps based on active category
  const filteredRoadmaps = () => {
    switch (activeCategory) {
      case 'role-based':
        return { role: roleBasedRoadmaps, skill: [] };
      case 'skill-based':
        return { role: [], skill: skillBasedRoadmaps };
      case 'beginner':
        return {
          role: roleBasedRoadmaps.filter(r => r.difficulty.toLowerCase() === 'beginner'),
          skill: skillBasedRoadmaps.filter(s => s.difficulty.toLowerCase() === 'beginner')
        };
      case 'web':
        return {
          role: roleBasedRoadmaps.filter(r => ['frontend', 'backend', 'fullstack'].includes(r.category)),
          skill: skillBasedRoadmaps.filter(s => ['javascript', 'react', 'node', 'typescript', 'html', 'css'].includes(s.category))
        };
      case 'mobile':
        return {
          role: roleBasedRoadmaps.filter(r => r.category === 'mobile'),
          skill: skillBasedRoadmaps.filter(s => ['react-native', 'flutter', 'swift', 'kotlin'].includes(s.category))
        };
      case 'devops':
        return {
          role: roleBasedRoadmaps.filter(r => r.category === 'devops'),
          skill: skillBasedRoadmaps.filter(s => ['docker', 'kubernetes', 'jenkins', 'terraform', 'ansible'].includes(s.category))
        };
      case 'database':
        return {
          role: [],
          skill: skillBasedRoadmaps.filter(s => ['mongodb', 'postgresql', 'mysql', 'redis', 'elasticsearch', 'sqlite'].includes(s.category))
        };
      case 'security':
        return {
          role: roleBasedRoadmaps.filter(r => r.category === 'security'),
          skill: skillBasedRoadmaps.filter(s => s.category === 'security')
        };
      case 'ai-ml':
        return {
          role: roleBasedRoadmaps.filter(r => r.category === 'ai-ml'),
          skill: skillBasedRoadmaps.filter(s => ['python', 'tensorflow', 'pytorch', 'scikit-learn'].includes(s.category))
        };
      case 'game':
        return {
          role: roleBasedRoadmaps.filter(r => r.category === 'game'),
          skill: skillBasedRoadmaps.filter(s => ['unity', 'unreal', 'csharp', 'cpp'].includes(s.category))
        };
      case 'blockchain':
        return {
          role: roleBasedRoadmaps.filter(r => r.category === 'blockchain'),
          skill: skillBasedRoadmaps.filter(s => ['solidity', 'web3', 'ethereum', 'bitcoin'].includes(s.category))
        };
      default:
        return { role: roleBasedRoadmaps, skill: skillBasedRoadmaps };
    }
  };

  const { role, skill } = filteredRoadmaps();

  const navigate = useNavigate();

  const handleCardClick = (roadmap: any) => {
    // Navigate to specific roadmap page based on the roadmap slug
    // The slug should already be in the correct format from the database
    navigate(`/roadmaps/${roadmap.slug}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 theme-bg0">
      <Header />

      {/* Page Header */}
      <div className="py-[6rem] theme-bg-gradient-alt text-white">
        <div className="container-lg text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[var(--bg0)] theme-text-hero-heading font-balsamiq">Developer Roadmaps</h1>
          <p className="text-xl max-w-2xl mx-auto text-[var(--bg2)] theme-text-hero-subheading font-balsamiq">
            Community curated roadmaps, study plans, paths and resources for the budding developers
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-12 theme-bg0">
        <div className="container-lg flex flex-col lg:flex-row gap-8">
          {/* Sidebar with filters */}
          <div className="lg:w-1/4">
            <div className="bg-white p-6 rounded-xl shadow-sm theme-bg1 theme-textfg sticky top-6">
              <h3 className="text-xl font-bold mb-4 theme-textfg">Categories</h3>
              <div className="space-y-2">
                {roadmapCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      activeCategory === category.id
                        ? 'bg-blue-500 text-white theme-btn-blue'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700 theme-bg2 theme-textfg theme-hover-bg-grey0'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Roadmap Cards */}
          <div className="lg:w-3/4">
            {/* Role-Based Roadmaps */}
            {role.length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-6 theme-textfg font-balsamiq">Role Based Roadmaps</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {role.map((roadmap) => (
                    <div
                      key={roadmap.id}
                      className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow duration-300 bg-white theme-bg1 theme-border-grey0 theme-textfg cursor-pointer"
                      onClick={() => handleCardClick(roadmap)}
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="font-semibold text-gray-800 theme-textfg truncate text-sm">{roadmap.title}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          roadmap.difficulty.toLowerCase() === 'beginner' ? 'bg-green-100 text-green-800 theme-bg-green theme-text-bg0' :
                          roadmap.difficulty.toLowerCase() === 'intermediate' ? 'bg-yellow-100 text-yellow-800 theme-bg-yellow theme-text-bg0' :
                          'bg-red-100 text-red-800 theme-bg-red theme-text-bg0'
                        }`}>
                          {roadmap.difficulty}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skill-Based Roadmaps */}
            {skill.length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-6 theme-textfg font-balsamiq">Skill Based Roadmaps</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {skill.map((skillItem) => (
                    <div
                      key={skillItem.id}
                      className="border border-gray-200 rounded-lg p-3 bg-white hover:shadow-md transition-shadow theme-bg1 theme-border-grey0 theme-textfg cursor-pointer"
                      onClick={() => handleCardClick(skillItem)}
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="font-semibold text-gray-800 theme-textfg truncate text-sm">{skillItem.title}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          skillItem.difficulty.toLowerCase() === 'beginner' ? 'bg-green-100 text-green-800 theme-bg-green theme-text-bg0' :
                          skillItem.difficulty.toLowerCase() === 'intermediate' ? 'bg-yellow-100 text-yellow-800 theme-bg-yellow theme-text-bg0' :
                          'bg-red-100 text-red-800 theme-bg-red theme-text-bg0'
                        }`}>
                          {skillItem.difficulty}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default RoadmapPage;