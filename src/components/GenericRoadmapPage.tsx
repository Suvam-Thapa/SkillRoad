import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import Footer from './Footer';
import Header from './Header';

const GenericRoadmapPage = () => {
  const { roadmapType } = useParams<{ roadmapType: string }>();
  const { user } = useAuth();
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [activeResourceSection, setActiveResourceSection] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [currentVideo, setCurrentVideo] = useState<string | null>(null);
  const [roadmapData, setRoadmapData] = useState<any>(null);
  const [sections, setSections] = useState<any[]>([]);

  const navigate = useNavigate();

  // Load user progress from Supabase if logged in
  useEffect(() => {
    const loadProgress = async () => {
      if (user) {
        try {
          const { data, error } = await supabase
            .from('user_progress')
            .select('topic_id, completed')
            .eq('user_id', user.id)
            .eq('roadmap_type', roadmapType); // Use the dynamic roadmap type

          if (error) {
            console.error('Error loading progress:', error);
          } else if (data) {
            // Convert the fetched data to the expected format
            const progressMap: Record<string, boolean> = {};
            data.forEach((item: any) => {
              progressMap[item.topic_id] = item.completed;
            });
            setProgress(progressMap);
          }
        } catch (error) {
          console.error('Error loading progress:', error);
        }
      }
    };

    loadProgress();
  }, [user, roadmapType]);

  // Load roadmap data from Supabase
  useEffect(() => {
    if (!roadmapType) {
      // If no roadmapType is provided, navigate back to roadmaps page
      navigate('/roadmaps');
      return;
    }

    const loadRoadmapData = async () => {
      try {
        // Fetch roadmap details
        const { data: roadmapDetails, error: roadmapError } = await supabase
          .from('roadmaps')
          .select('*')
          .eq('slug', roadmapType)
          .single();

        if (roadmapError) {
          console.error('Error fetching roadmap:', roadmapError);
          // If error occurs, navigate back to roadmaps page
          navigate('/roadmaps');
          return;
        }

        if (!roadmapDetails || !roadmapDetails.id) {
          // If no roadmap found with this slug, navigate back
          navigate('/roadmaps');
          return;
        }

        setRoadmapData(roadmapDetails);

        // Fetch roadmap sections using the roadmap ID
        const { data: sectionsData, error: sectionsError } = await supabase
          .from('roadmap_sections')
          .select('*')
          .eq('roadmap_id', roadmapDetails.id)
          .order('position', { ascending: true });

        if (sectionsError) {
          console.error('Error fetching sections:', sectionsError);
          throw sectionsError;
        }

        // Fetch all learning resources for these sections
        const sectionIds = sectionsData?.map((section: any) => section.id) || [];
        const { data: resourcesData, error: resourcesError } = await supabase
          .from('learning_resources')
          .select('*')
          .in('section_id', sectionIds)
          .order('position', { ascending: true });

        if (resourcesError) {
          console.error('Error fetching resources:', resourcesError);
          throw resourcesError;
        }

        // Group resources by section
        const sectionsWithResources = sectionsData?.map((section: any) => {
          const sectionResources = resourcesData?.filter(
            (resource: any) => resource.section_id === section.id
          ) || [];

          return {
            id: section.id,
            title: section.title,
            description: section.description,
            topics: sectionResources.map((resource: any) => ({
              id: resource.id,
              title: resource.title,
              youtubeUrl: resource.youtube_url,
              documentationUrl: resource.documentation_url,
              mdnUrl: resource.mdn_url,
              practiceUrl: resource.practice_url
            }))
          };
        }) || [];

        setSections(sectionsWithResources);
      } catch (error) {
        console.error('Error loading roadmap data:', error);
        // If error occurs, navigate back to roadmaps page
        navigate('/roadmaps');
      }
    };

    loadRoadmapData();
  }, [roadmapType, navigate]);

  const toggleTopicProgress = async (topicId: string) => {
    if (!user) {
      // Show the authentication modal if user is not logged in
      setShowAuthModal(true);
      return;
    }

    try {
      // Use the database function to handle the upsert safely
      const { error } = await supabase
        .rpc('update_user_topic_progress', {
          p_user_id: user.id,
          p_topic_id: topicId,
          p_completed: !progress[topicId],
          p_roadmap_type: roadmapType
        });

      if (error) {
        console.error('Error saving progress:', error);
        alert(`Error saving progress: ${error.message}. Please try again.`);
        return;
      }
    } catch (error: any) {
      console.error('Error saving progress:', error);
      alert(`Error saving progress: ${error.message || 'Please try again.'}`);
      return;
    }

    setProgress(prev => ({
      ...prev,
      [topicId]: !prev[topicId]
    }));
  };

  const toggleSection = (sectionId: string) => {
    setActiveSection(activeSection === sectionId ? null : sectionId);
  };

  const toggleResourceSection = (sectionId: string) => {
    setActiveResourceSection(activeResourceSection === sectionId ? null : sectionId);
  };

  const totalTopics = sections.reduce((acc: number, section: any) => acc + section.topics.length, 0);
  const completedTopics = Object.values(progress).filter(Boolean).length;
  const progressPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  if (!roadmapData) {
    return (
      <div className="min-h-screen bg-gray-50 theme-bg0">
        <Header />
        <div className="flex justify-center items-center h-64">
          <p className="text-xl theme-textfg">Loading roadmap...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 theme-bg0">
      <Header />

      {/* Hero Section */}
      <div className="theme-bg0 flex items-center mt-2">
        <div className="container-lg w-full">
          <div className="h-32 sm:h-40 md:h-[16rem] p-4 sm:p-6 md:p-8 bg-white rounded-xl shadow-sm theme-bg1 theme-textfg text-center flex flex-col justify-center">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-3 theme-textfg font-balsamiq">
              {roadmapData.title.toUpperCase()}
            </h1>
            <p className="text-sm sm:text-base md:text-xl max-w-2xl mx-auto theme-textfg font-balsamiq">
              {roadmapData.subtitle || `Step by step guide to becoming a ${roadmapData.title} in 2025`}
            </p>
          </div>
        </div>
      </div>

      {/* Introduction */}
      {(roadmapData.introduction_title || roadmapData.introduction_content || roadmapData.required_skills || roadmapData.technologies_to_learn) && (
        <div className="py-4 sm:py-6 theme-bg0">
          <div className="container-lg">
            <div className="mb-4 sm:mb-6 p-4 sm:p-6 bg-white rounded-xl shadow-sm theme-bg1 theme-textfg">
              <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">{roadmapData.introduction_title || "Introduction"}</h2>
              <div className="space-y-3 sm:space-y-4">
                {roadmapData.introduction_content && Array.isArray(roadmapData.introduction_content) && 
                  roadmapData.introduction_content.map((paragraph: string, index: number) => (
                    <p key={index} className="text-sm sm:text-base text-gray-700 theme-textfg">{paragraph}</p>
                  ))
                }
              </div>

              {roadmapData.required_skills && Array.isArray(roadmapData.required_skills) && roadmapData.required_skills.length > 0 && (
                <>
                  <h3 className="text-lg sm:text-xl font-semibold mt-4 sm:mt-6 mb-2 sm:mb-3">Required Skills</h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-2">
                    {roadmapData.required_skills.map((skill: string, index: number) => (
                      <li key={index} className="flex items-start text-xs sm:text-sm">
                        <span className="text-green-500 mr-2 mt-0.5">•</span>
                        <span className="text-gray-700 theme-textfg">{skill}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {roadmapData.technologies_to_learn && Array.isArray(roadmapData.technologies_to_learn) && roadmapData.technologies_to_learn.length > 0 && (
                <>
                  <h3 className="text-lg sm:text-xl font-semibold mt-4 sm:mt-6 mb-2 sm:mb-3">Technologies to Learn</h3>
                  <div className="flex flex-wrap gap-1 sm:gap-2">
                    {roadmapData.technologies_to_learn.map((tech: string, index: number) => (
                      <span
                        key={index}
                        className="px-2 sm:px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs sm:text-sm theme-bg-blue theme-text-bg0"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Progress Section */}
      <div className="py-4 bg-white theme-bg0 theme-textfg">
        <div className="container-lg">
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
              <div className="w-full sm:w-48 bg-gray-200 rounded-full h-2.5 theme-bg2">
                <div
                  className="bg-blue-600 h-2.5 rounded-full"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <span className="font-medium theme-textfg shrink-0">{progressPercentage}% Done</span>
            </div>
            <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
              <button
                className="px-3 py-1 sm:px-4 sm:py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors theme-btn-blue text-sm sm:text-base flex-1 sm:flex-none"
                onClick={() => document.getElementById('track-your-progress')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Track Progress
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Learning Resources Section */}
      <div className="py-8 theme-bg0">
        <div className="container-lg">
          <h2 className="text-2xl font-bold mb-6 theme-textfg">Learning Path/Resources</h2>
          <div className="space-y-4 sm:space-y-6">
            {sections.map((section: any) => (
              <div key={section.id} className="border border-gray-200 rounded-xl theme-bg1 theme-border-grey0 theme-textfg overflow-hidden">
                <div className="p-3 sm:p-4 cursor-pointer flex justify-between items-center" onClick={() => toggleResourceSection(section.id)}>
                  <div className="flex-1">
                    <h3 className="text-lg sm:text-xl font-semibold theme-textfg">{section.title}</h3>
                    <p className="text-sm sm:text-base text-gray-600 theme-textgrey1">{section.description}</p>
                  </div>
                  <div className="text-xl sm:text-2xl ml-2">
                    {activeResourceSection === section.id ? '−' : '+'}
                  </div>
                </div>

                {activeResourceSection === section.id && (
                  <div className="p-3 sm:p-4 border-t border-gray-200 theme-border-grey0">
                    <ul className="space-y-2 sm:space-y-3">
                      {section.topics.map((topic: any) => (
                        <li key={topic.id} className="p-2 sm:p-3 rounded-lg bg-gray-100 theme-bg2">
                          <h4 className="font-medium theme-textfg mb-2 text-sm sm:text-base">{topic.title}</h4>

                          {currentVideo === topic.id ? (
                            <div className="mb-3 sm:mb-4">
                              <div className="flex justify-between items-center mb-2">
                                <h5 className="text-xs sm:text-sm font-medium theme-textfg">YouTube Tutorial</h5>
                                <button
                                  onClick={() => setCurrentVideo(null)}
                                  className="text-xs sm:text-sm bg-red-100 text-red-700 px-2 sm:px-3 py-1 rounded-lg hover:bg-red-200 transition-colors font-medium"
                                >
                                  Close
                                </button>
                              </div>
                              <div className="relative pt-[56.25%] bg-black rounded-lg overflow-hidden border border-gray-300">
                                {topic.youtubeUrl && (
                                  <iframe
                                    src={topic.youtubeUrl.replace('watch?v=', 'embed/')}
                                    title={topic.title}
                                    className="absolute top-0 left-0 w-full h-full"
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    onError={(e) => {
                                      console.warn('Failed to load YouTube video:', e);
                                    }}
                                  ></iframe>
                                )}
                              </div>
                            </div>
                          ) : null}

                          <ul className="space-y-1 sm:space-y-2 ml-3 sm:ml-4">
                            {topic.documentationUrl && (
                              <li>
                                <a
                                  href={topic.documentationUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline text-xs sm:text-sm theme-text-blue-500 block"
                                >
                                  Official Documentation
                                </a>
                              </li>
                            )}
                            {topic.mdnUrl && (
                              <li>
                                <a
                                  href={topic.mdnUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline text-xs sm:text-sm theme-text-blue-500 block"
                                >
                                  Free Course on MDN
                                </a>
                              </li>
                            )}
                            {topic.youtubeUrl && (
                              <li>
                                <button
                                  onClick={() => setCurrentVideo(topic.id)}
                                  className="text-blue-600 hover:underline text-xs sm:text-sm theme-text-blue-500 text-left"
                                >
                                  Watch Video
                                </button>
                              </li>
                            )}
                            {topic.practiceUrl && (
                              <li>
                                <a
                                  href={topic.practiceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline text-xs sm:text-sm theme-text-blue-500 block"
                                >
                                  Interactive Practice
                                </a>
                              </li>
                            )}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Track Your Progress Section */}
      <div id="track-your-progress" className="py-8 theme-bg0">
        <div className="container-lg">
          <h2 className="text-2xl font-bold mb-6 theme-textfg">Track Your Progress</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Left column: even-indexed sections (0, 2, etc.) */}
            <div className="flex flex-col gap-4 sm:w-1/2">
              {sections
                .filter((_: any, index: number) => index % 2 === 0)
                .map((section: any) => (
                  <div
                    key={section.id}
                    className="border border-gray-200 rounded-xl theme-bg1 theme-border-grey0 theme-textfg overflow-hidden flex flex-col"
                  >
                    <div
                      className="p-3 sm:p-4 cursor-pointer flex justify-between items-center"
                      onClick={() => toggleSection(section.id)}
                    >
                      <div className="flex-1">
                        <h3 className="text-lg sm:text-xl font-semibold theme-textfg">{section.title}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 theme-textgrey1">{section.description}</p>
                      </div>
                      <div className="text-lg sm:text-xl ml-2">
                        {activeSection === section.id ? '−' : '+'}
                      </div>
                    </div>

                    {activeSection === section.id && (
                      <div className="p-3 sm:p-4 border-t border-gray-200 theme-border-grey0">
                        <div className="space-y-1 sm:space-y-2 max-h-60 overflow-y-auto">
                          {section.topics.map((topic: any) => (
                            <div
                              key={topic.id}
                              className={`p-2 rounded-lg cursor-pointer transition-colors flex items-center ${
                                progress[topic.id]
                                  ? 'bg-green-100 text-green-800 theme-bg-green theme-text-bg0'
                                  : 'bg-gray-100 hover:bg-gray-200 theme-bg2 theme-textfg'
                              }`}
                              onClick={() => toggleTopicProgress(topic.id)}
                            >
                              <span className="mr-2 text-xs sm:text-sm">
                                {progress[topic.id] ? '✓' : '○'}
                              </span>
                              <span className="text-xs sm:text-sm truncate">{topic.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              }
            </div>

            {/* Right column: odd-indexed sections (1, 3, etc.) */}
            <div className="flex flex-col gap-4 sm:w-1/2">
              {sections
                .filter((_: any, index: number) => index % 2 === 1)
                .map((section: any) => (
                  <div
                    key={section.id}
                    className="border border-gray-200 rounded-xl theme-bg1 theme-border-grey0 theme-textfg overflow-hidden flex flex-col"
                  >
                    <div
                      className="p-3 sm:p-4 cursor-pointer flex justify-between items-center"
                      onClick={() => toggleSection(section.id)}
                    >
                      <div className="flex-1">
                        <h3 className="text-lg sm:text-xl font-semibold theme-textfg">{section.title}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 theme-textgrey1">{section.description}</p>
                      </div>
                      <div className="text-lg sm:text-xl ml-2">
                        {activeSection === section.id ? '−' : '+'}
                      </div>
                    </div>

                    {activeSection === section.id && (
                      <div className="p-3 sm:p-4 border-t border-gray-200 theme-border-grey0">
                        <div className="space-y-1 sm:space-y-2 max-h-60 overflow-y-auto">
                          {section.topics.map((topic: any) => (
                            <div
                              key={topic.id}
                              className={`p-2 rounded-lg cursor-pointer transition-colors flex items-center ${
                                progress[topic.id]
                                  ? 'bg-green-100 text-green-800 theme-bg-green theme-text-bg0'
                                  : 'bg-gray-100 hover:bg-gray-200 theme-bg2 theme-textfg'
                              }`}
                              onClick={() => toggleTopicProgress(topic.id)}
                            >
                              <span className="mr-2 text-xs sm:text-sm">
                                {progress[topic.id] ? '✓' : '○'}
                              </span>
                              <span className="text-xs sm:text-sm truncate">{topic.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      </div>

      {/* Related Project Ideas Section - using mock data for now */}
      <div className="py-8 theme-bg0">
        <div className="container-lg">
          <h2 className="text-2xl font-bold mb-6 theme-textfg">Related Project Ideas</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {/* Project idea cards will go here */}
            {[
              { id: 1, title: 'Personal Portfolio Website', level: 'Beginner' },
              { id: 2, title: 'Weather Dashboard', level: 'Beginner' },
              { id: 3, title: 'Task Management App', level: 'Intermediate' },
              { id: 4, title: 'E-commerce Website', level: 'Advanced' },
              { id: 5, title: 'Social Media Dashboard', level: 'Intermediate' },
              { id: 6, title: 'Interactive Quiz App', level: 'Intermediate' },
            ].map((project) => {
              return (
                <div
                  key={project.id}
                  className="border border-gray-200 rounded-lg p-2 sm:p-3 bg-white hover:shadow-md transition-shadow theme-bg1 theme-border-grey0 theme-textfg cursor-pointer"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800 theme-textfg truncate text-sm">{project.title}</h3>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      project.level === 'Beginner' ? 'bg-green-100 text-green-800 theme-bg-green theme-text-bg0' :
                      project.level === 'Intermediate' ? 'bg-yellow-100 text-yellow-800 theme-bg-yellow theme-text-bg0' :
                      'bg-red-100 text-red-800 theme-bg-red theme-text-bg0'
                    }`}>
                      {project.level === 'Beginner' ? 'B' : project.level === 'Intermediate' ? 'I' : 'A'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Authentication Modal */}
      {showAuthModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowAuthModal(false)}
        >
          <div
            className="bg-white rounded-lg p-6 max-w-md w-full theme-bg1 theme-textfg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold mb-4">Track Your Progress</h3>
            <p className="mb-6">To track your progress, please sign in to your account.</p>
            <div className="flex flex-col gap-3">
              <a
                href="/login"
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-center theme-btn-blue"
                onClick={() => setShowAuthModal(false)}
              >
                Login
              </a>
              <a
                href="/signup"
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors text-center theme-bg2 theme-textfg"
                onClick={() => setShowAuthModal(false)}
              >
                Sign Up
              </a>
            </div>
            <button
              className="mt-4 text-red-500 hover:text-red-700 text-sm"
              onClick={() => setShowAuthModal(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default GenericRoadmapPage;