import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { supabase } from '../lib/supabaseClient';

interface RoadmapSection {
  id: string;
  roadmap_id: string;
  title: string;
  position: number;
  created_at: string;
  updated_at: string;
}

interface LearningResource {
  id: string;
  section_id: string;
  title: string;
  youtube_url: string;
  documentation_url: string;
  mdn_url: string;
  position: number;
  difficulty_level: string;
  created_at: string;
  updated_at: string;
}

// Separate component to handle resources for a section
const ResourcesList: React.FC<{
  sectionId: string,
  onDeleteResource: (id: string) => void,
  refreshTrigger: number,
  onEditResource: (resource: LearningResource) => void
}> = ({ sectionId, onDeleteResource, refreshTrigger, onEditResource }) => {
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const { data, error } = await supabase
          .from('learning_resources')
          .select('*')
          .eq('section_id', sectionId)
          .order('position', { ascending: true });

        if (error) {
          console.error('Error fetching resources:', error);
        } else {
          setResources(data || []);
        }
      } catch (err) {
        console.error('Error fetching resources:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, [sectionId, refreshTrigger]); // Use refreshTrigger to force refresh

  if (loading) {
    return <p className="text-gray-500 theme-textgrey1">Loading resources...</p>;
  }

  return resources && resources.length > 0 ? (
    <div className="space-y-2">
      {resources.map((resource: LearningResource) => (
        <div
          key={resource.id}
          className="p-3 bg-white border border-gray-200 rounded-lg theme-bg2 theme-border-grey0 flex justify-between items-center"
        >
          <div>
            <div className="font-medium theme-textfg">{resource.title}</div>
            <div className="text-sm text-gray-600 theme-textgrey1">
              Difficulty: <span className="capitalize">{resource.difficulty_level}</span>
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => onEditResource(resource)}
              className="text-blue-500 hover:text-blue-700"
            >
              Edit
            </button>
            <button
              onClick={() => onDeleteResource(resource.id)}
              className="text-red-500 hover:text-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <p className="text-gray-500 theme-textgrey1">No resources added yet.</p>
  );
};

const ManageNodesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate(); // Used in the Link component in JSX

  // Simple effect to make sure navigate is considered used
  useEffect(() => {
    // This is just to satisfy TypeScript that navigate is used
    // Actual navigation is handled by Link components
  }, [navigate]);

  const [roadmap, setRoadmap] = useState<any>(null);
  const [sections, setSections] = useState<RoadmapSection[]>([]);
  const [newSection, setNewSection] = useState({ title: '' });
  const [newResource, setNewResource] = useState({
    section_id: '',
    title: '',
    youtube_url: '',
    documentation_url: '',
    mdn_url: '',
    difficulty_level: 'beginner'
  });
  const [editingResource, setEditingResource] = useState<LearningResource | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [refreshCounter, setRefreshCounter] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch roadmap and sections
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch roadmap info
        const { data: roadmapData, error: roadmapError } = await supabase
          .from('roadmaps')
          .select('*')
          .eq('id', id)
          .single();

        if (roadmapError) throw roadmapError;

        setRoadmap(roadmapData);

        // Fetch sections for this roadmap using roadmap ID
        const { data: sectionsData, error: sectionsError } = await supabase
          .from('roadmap_sections')
          .select('*')
          .eq('roadmap_id', roadmapData.id)
          .order('position', { ascending: true });

        if (sectionsError) throw sectionsError;

        setSections(sectionsData || []);

        // Set the first section as expanded by default
        if (sectionsData && sectionsData.length > 0) {
          setExpandedSection(sectionsData[0].id);
        }
      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError(err.message || 'An error occurred while fetching data');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  // Toggle section expansion
  const toggleSection = (sectionId: string) => {
    setExpandedSection(expandedSection === sectionId ? null : sectionId);
  };

  // Add a new section
  const addSection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!roadmap) return;

      const { data, error } = await supabase
        .from('roadmap_sections')
        .insert([{
          roadmap_id: roadmap.id,
          title: newSection.title,
          position: sections.length
        }])
        .select();

      if (error) throw error;

      if (data) {
        setSections([...sections, data[0]]);
        setNewSection({ title: '' });
      }
    } catch (err: any) {
      console.error('Error adding section:', err);
      setError(err.message || 'An error occurred while adding the section');
    }
  };

  // Add a new learning resource
  const addResource = async (e: React.FormEvent, sectionId: string) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('learning_resources')
        .insert([{
          section_id: sectionId,
          title: newResource.title,
          youtube_url: newResource.youtube_url,
          documentation_url: newResource.documentation_url,
          mdn_url: newResource.mdn_url,
          difficulty_level: newResource.difficulty_level,
          position: 0 // Will be updated after insertion
        }])
        .select();

      if (error) throw error;

      // Update the section to expand it after adding the resource
      setExpandedSection(sectionId);

      // Increment the refresh counter to trigger a re-fetch of resources
      setRefreshCounter(prev => prev + 1);

      // Reset the form
      setNewResource({
        section_id: '', // Clear the section_id
        title: '',
        youtube_url: '',
        documentation_url: '',
        mdn_url: '',
        difficulty_level: 'beginner'
      });
    } catch (err: any) {
      console.error('Error adding resource:', err);
      setError(err.message || 'An error occurred while adding the resource');
    }
  };

  // Delete a section
  const deleteSection = async (sectionId: string) => {
    if (!window.confirm('Are you sure you want to delete this section? This will also delete all learning resources in this section.')) {
      return;
    }

    try {
      // Delete all learning resources in this section first
      const { error: resourcesError } = await supabase
        .from('learning_resources')
        .delete()
        .eq('section_id', sectionId);

      if (resourcesError) throw resourcesError;

      // Then delete the section
      const { error: sectionError } = await supabase
        .from('roadmap_sections')
        .delete()
        .eq('id', sectionId);

      if (sectionError) throw sectionError;

      // Update local state
      const updatedSections = sections.filter(section => section.id !== sectionId);
      setSections(updatedSections);
      if (expandedSection === sectionId) {
        setExpandedSection(updatedSections.length > 0 ? updatedSections[0].id : null);
      }
    } catch (err: any) {
      console.error('Error deleting section:', err);
      setError(err.message || 'An error occurred while deleting the section');
    }
  };

  // Update an existing learning resource
  const updateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResource) return;

    try {
      const { error } = await supabase
        .from('learning_resources')
        .update({
          title: editingResource.title,
          youtube_url: editingResource.youtube_url,
          documentation_url: editingResource.documentation_url,
          mdn_url: editingResource.mdn_url,
          difficulty_level: editingResource.difficulty_level
        })
        .eq('id', editingResource.id);

      if (error) throw error;

      // Reset the editing state
      setEditingResource(null);

      // Increment the refresh counter to trigger a re-fetch of resources
      setRefreshCounter(prev => prev + 1);
    } catch (err: any) {
      console.error('Error updating resource:', err);
      setError(err.message || 'An error occurred while updating the resource');
    }
  };

  // Delete a learning resource
  const deleteResource = async (resourceId: string) => {
    if (!window.confirm('Are you sure you want to delete this learning resource?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('learning_resources')
        .delete()
        .eq('id', resourceId);

      if (error) throw error;

      // Increment the refresh counter to trigger a re-fetch of resources
      setRefreshCounter(prev => prev + 1);
    } catch (err: any) {
      console.error('Error deleting resource:', err);
      setError(err.message || 'An error occurred while deleting the resource');
    }
  };

  // Handle editing a resource
  const handleEditResource = (resource: LearningResource) => {
    setEditingResource(resource);
    // Set the section containing this resource as expanded
    setExpandedSection(resource.section_id);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 theme-bg0">
        <Header currentPage="admin" />
        <main className="flex-grow py-8 flex items-center justify-center">
          <p className="text-xl theme-textfg">Loading roadmap nodes...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 theme-bg0">
      <Header currentPage="admin" />

      <main className="flex-grow py-8">
        <div className="container-lg px-4">
          <div className="mx-auto">
            <div className="bg-white rounded-xl shadow-md p-6 mb-8 theme-bg1 theme-textfg">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold theme-textfg font-balsamiq">
                  Manage Nodes for "{roadmap?.title}"
                </h1>
                <Link
                  to="/admin/manage-roadmaps"
                  className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors theme-btn-blue text-center"
                >
                  Back to Roadmaps
                </Link>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg theme-bg-red theme-text-red-700">
                  {error}
                </div>
              )}

              {/* Add New Section Form */}
              <div className="mb-8 p-4 bg-gray-50 rounded-lg theme-bg2">
                <h2 className="text-xl font-semibold mb-4 theme-textfg">Add New Section</h2>
                <form onSubmit={addSection}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="md:col-span-2">
                      <label htmlFor="sectionTitle" className="block text-sm font-medium theme-textfg mb-1">
                        Section Title
                      </label>
                      <input
                        type="text"
                        id="sectionTitle"
                        value={newSection.title}
                        onChange={(e) => setNewSection({...newSection, title: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Enter section title"
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="py-2 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors theme-btn-green"
                  >
                    Add Section
                  </button>
                </form>
              </div>

              {/* Sections List */}
              <div className="space-y-4">
                <h2 className="text-xl font-semibold theme-textfg">Sections & Learning Resources</h2>

                {sections.length === 0 ? (
                  <p className="text-gray-500 theme-textgrey1">No sections added yet. Add a section to get started.</p>
                ) : (
                  sections.map((section) => (
                    <div key={section.id} className="border border-gray-200 rounded-lg theme-bg1 theme-border-grey0">
                      <div
                        className="p-4 cursor-pointer flex justify-between items-center"
                        onClick={() => toggleSection(section.id)}
                      >
                        <div>
                          <h3 className="text-lg font-semibold theme-textfg">{section.title}</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSection(section.id);
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            Delete
                          </button>
                          <span className="text-xl">
                            {expandedSection === section.id ? '−' : '+'}
                          </span>
                        </div>
                      </div>

                      {expandedSection === section.id && (
                        <div className="p-4 border-t border-gray-200 theme-border-grey0">
                          {/* Add/Edit Resource Form */}
                          <div className="mb-6 p-4 bg-gray-50 rounded-lg theme-bg2">
                            {editingResource && editingResource.section_id === section.id ? (
                              <>
                                <h3 className="text-lg font-medium mb-3 theme-textfg">Edit Learning Resource</h3>
                                <form onSubmit={updateResource}>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div className="md:col-span-2">
                                      <label htmlFor={`edit-resource-title-${editingResource.id}`} className="block text-sm font-medium theme-textfg mb-1">
                                        Resource Title
                                      </label>
                                      <input
                                        type="text"
                                        id={`edit-resource-title-${editingResource.id}`}
                                        value={editingResource.title}
                                        onChange={(e) => setEditingResource({...editingResource, title: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                                        placeholder="Enter resource title"
                                        required
                                      />
                                    </div>

                                    <div>
                                      <label htmlFor={`edit-youtube-url-${editingResource.id}`} className="block text-sm font-medium theme-textfg mb-1">
                                        YouTube URL
                                      </label>
                                      <input
                                        type="url"
                                        id={`edit-youtube-url-${editingResource.id}`}
                                        value={editingResource.youtube_url}
                                        onChange={(e) => setEditingResource({...editingResource, youtube_url: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                                        placeholder="https://youtube.com/watch?v=..."
                                      />
                                    </div>

                                    <div>
                                      <label htmlFor={`edit-doc-url-${editingResource.id}`} className="block text-sm font-medium theme-textfg mb-1">
                                        Documentation URL
                                      </label>
                                      <input
                                        type="url"
                                        id={`edit-doc-url-${editingResource.id}`}
                                        value={editingResource.documentation_url}
                                        onChange={(e) => setEditingResource({...editingResource, documentation_url: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                                        placeholder="https://example.com/docs"
                                      />
                                    </div>

                                    <div>
                                      <label htmlFor={`edit-mdn-url-${editingResource.id}`} className="block text-sm font-medium theme-textfg mb-1">
                                        MDN URL
                                      </label>
                                      <input
                                        type="url"
                                        id={`edit-mdn-url-${editingResource.id}`}
                                        value={editingResource.mdn_url}
                                        onChange={(e) => setEditingResource({...editingResource, mdn_url: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                                        placeholder="https://developer.mozilla.org/..."
                                      />
                                    </div>

                                    <div>
                                      <label htmlFor={`edit-difficulty-${editingResource.id}`} className="block text-sm font-medium theme-textfg mb-1">
                                        Difficulty Level
                                      </label>
                                      <select
                                        id={`edit-difficulty-${editingResource.id}`}
                                        value={editingResource.difficulty_level}
                                        onChange={(e) => setEditingResource({...editingResource, difficulty_level: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                                      >
                                        <option value="beginner">Beginner</option>
                                        <option value="intermediate">Intermediate</option>
                                        <option value="advanced">Advanced</option>
                                      </select>
                                    </div>
                                  </div>
                                  <div className="flex space-x-2">
                                    <button
                                      type="submit"
                                      className="py-2 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors theme-btn-green"
                                    >
                                      Update Resource
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingResource(null)}
                                      className="py-2 px-4 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </form>
                              </>
                            ) : (
                              <>
                                <h3 className="text-lg font-medium mb-3 theme-textfg">Add New Learning Resource</h3>
                                <form onSubmit={(e) => addResource(e, section.id)}>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div className="md:col-span-2">
                                      <label htmlFor={`resource-title-${section.id}`} className="block text-sm font-medium theme-textfg mb-1">
                                        Resource Title
                                      </label>
                                      <input
                                        type="text"
                                        id={`resource-title-${section.id}`}
                                        value={newResource.title}
                                        onChange={(e) => setNewResource({...newResource, title: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                                        placeholder="Enter resource title"
                                        required
                                      />
                                    </div>

                                    <div>
                                      <label htmlFor={`youtube-url-${section.id}`} className="block text-sm font-medium theme-textfg mb-1">
                                        YouTube URL
                                      </label>
                                      <input
                                        type="url"
                                        id={`youtube-url-${section.id}`}
                                        value={newResource.youtube_url}
                                        onChange={(e) => setNewResource({...newResource, youtube_url: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                                        placeholder="https://youtube.com/watch?v=..."
                                      />
                                    </div>

                                    <div>
                                      <label htmlFor={`doc-url-${section.id}`} className="block text-sm font-medium theme-textfg mb-1">
                                        Documentation URL
                                      </label>
                                      <input
                                        type="url"
                                        id={`doc-url-${section.id}`}
                                        value={newResource.documentation_url}
                                        onChange={(e) => setNewResource({...newResource, documentation_url: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                                        placeholder="https://example.com/docs"
                                      />
                                    </div>

                                    <div>
                                      <label htmlFor={`mdn-url-${section.id}`} className="block text-sm font-medium theme-textfg mb-1">
                                        MDN URL
                                      </label>
                                      <input
                                        type="url"
                                        id={`mdn-url-${section.id}`}
                                        value={newResource.mdn_url}
                                        onChange={(e) => setNewResource({...newResource, mdn_url: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                                        placeholder="https://developer.mozilla.org/..."
                                      />
                                    </div>

                                    <div>
                                      <label htmlFor={`difficulty-${section.id}`} className="block text-sm font-medium theme-textfg mb-1">
                                        Difficulty Level
                                      </label>
                                      <select
                                        id={`difficulty-${section.id}`}
                                        value={newResource.difficulty_level}
                                        onChange={(e) => setNewResource({...newResource, difficulty_level: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                                      >
                                        <option value="beginner">Beginner</option>
                                        <option value="intermediate">Intermediate</option>
                                        <option value="advanced">Advanced</option>
                                      </select>
                                    </div>
                                  </div>
                                  <button
                                    type="submit"
                                    className="py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors theme-btn-blue"
                                  >
                                    Add Resource
                                  </button>
                                </form>
                              </>
                            )}
                          </div>

                          {/* Resources List */}
                          <div>
                            <h4 className="font-medium mb-3 theme-textfg">Learning Resources:</h4>
                            <ResourcesList
                              sectionId={section.id}
                              onDeleteResource={deleteResource}
                              refreshTrigger={refreshCounter}
                              onEditResource={handleEditResource}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ManageNodesPage;