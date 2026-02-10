import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { supabase } from '../lib/supabaseClient';

interface Roadmap {
  id: string;
  title: string;
  slug: string;
  category: string;
  difficulty: string;
  prerequisites: string[];
  published: boolean;
  created_at: string;
  updated_at: string;
}

const ManageRoadmapsPage: React.FC = () => {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [filteredRoadmaps, setFilteredRoadmaps] = useState<Roadmap[]>([]);
  const [skillsCounts, setSkillsCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null); // ID of roadmap to delete

  // Categories for filtering
  const categories = [
    'all',
    'frontend',
    'backend',
    'devops',
    'mobile',
    'fullstack',
    'database',
    'security',
    'ai-ml',
    'game',
    'blockchain',
    'web'
  ];

  // Fetch roadmaps from Supabase
  useEffect(() => {
    const fetchRoadmaps = async () => {
      try {
        let { data, error } = await supabase
          .from('roadmaps')
          .select('*')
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
            .order('created_at', { ascending: false });

          data = retryResult.data;
          error = retryResult.error;
        }

        if (error) {
          console.error('Error fetching roadmaps:', error);
          throw error;
        } else if (data) {
          setRoadmaps(data);
          setFilteredRoadmaps(data);

          // Calculate skills counts for each roadmap
          const counts: Record<string, number> = {};
          const promises = data.map(async (roadmap) => {
            const count = await getSkillsCount(roadmap.id);
            counts[roadmap.id] = count;
          });

          await Promise.all(promises);
          setSkillsCounts(counts);
        }
      } catch (error) {
        console.error('Error fetching roadmaps:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRoadmaps();
  }, []);

  // Count skills/nodes for each roadmap
  const getSkillsCount = async (roadmapId: string) => {
    try {
      // Get sections for this roadmap
      let { data: sections, error: sectionsError } = await supabase
        .from('roadmap_sections')
        .select('id')
        .eq('roadmap_id', roadmapId);  // Updated to use roadmap_id instead of roadmap_type

      // If there's an auth/session error, try to refresh the session and retry
      if (sectionsError && (
        sectionsError.message?.includes('JWT expired') ||
        sectionsError.message?.includes('Invalid JWT') ||
        sectionsError.message?.includes('Authentication') ||
        sectionsError.code === '401' ||
        sectionsError.code === '403'
      )) {
        // Refresh the session
        const { error: refreshError } = await supabase.auth.refreshSession();

        if (refreshError) {
          console.error('Error refreshing session:', refreshError);
          return 0; // Return 0 if refresh failed
        }

        // Retry the API call after refreshing the session
        const retryResult = await supabase
          .from('roadmap_sections')
          .select('id')
          .eq('roadmap_id', roadmapId);

        sections = retryResult.data;
        sectionsError = retryResult.error;
      }

      if (sectionsError) {
        console.error('Error fetching sections:', sectionsError);
        return 0;
      }

      if (!sections || sections.length === 0) {
        return 0;
      }

      // Get learning resources for these sections
      const sectionIds = sections.map(section => section.id);
      let { count, error: resourcesError } = await supabase
        .from('learning_resources')
        .select('*', { count: 'exact', head: true })
        .in('section_id', sectionIds);

      // If there's an auth/session error, try to refresh the session and retry
      if (resourcesError && (
        resourcesError.message?.includes('JWT expired') ||
        resourcesError.message?.includes('Invalid JWT') ||
        resourcesError.message?.includes('Authentication') ||
        resourcesError.code === '401' ||
        resourcesError.code === '403'
      )) {
        // Refresh the session
        const { error: refreshError } = await supabase.auth.refreshSession();

        if (refreshError) {
          console.error('Error refreshing session:', refreshError);
          return 0; // Return 0 if refresh failed
        }

        // Retry the API call after refreshing the session
        const retryResult = await supabase
          .from('learning_resources')
          .select('*', { count: 'exact', head: true })
          .in('section_id', sectionIds);

        count = retryResult.count;
        resourcesError = retryResult.error;
      }

      if (resourcesError) {
        console.error('Error fetching resources:', resourcesError);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error('Error counting skills:', error);
      return 0;
    }
  };

  // Filter roadmaps based on search term and selected category
  useEffect(() => {
    let result = roadmaps;

    // Apply search filter
    if (searchTerm) {
      result = result.filter(roadmap =>
        roadmap.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        roadmap.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    if (selectedCategory !== 'all') {
      result = result.filter(roadmap => roadmap.category === selectedCategory);
    }

    setFilteredRoadmaps(result);
  }, [searchTerm, selectedCategory, roadmaps]);

  // Toggle roadmap publish status
  const togglePublishStatus = async (id: string, currentStatus: boolean) => {
    try {
      let { error } = await supabase
        .from('roadmaps')
        .update({ published: !currentStatus })
        .eq('id', id);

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
          .update({ published: !currentStatus })
          .eq('id', id);

        error = retryResult.error;
      }

      if (error) {
        console.error('Error updating roadmap status:', error);
        return;
      }

      // Update local state
      setRoadmaps(prev => prev.map(roadmap =>
        roadmap.id === id ? { ...roadmap, published: !currentStatus } : roadmap
      ));
    } catch (error) {
      console.error('Error updating roadmap status:', error);
    }
  };

  // Delete a roadmap
  const deleteRoadmap = async (id: string) => {
    try {
      // First delete all related sections
      let { data: sections, error: sectionsError } = await supabase
        .from('roadmap_sections')
        .select('id')
        .eq('roadmap_id', id);

      // If there's an auth/session error, try to refresh the session and retry
      if (sectionsError && (
        sectionsError.message?.includes('JWT expired') ||
        sectionsError.message?.includes('Invalid JWT') ||
        sectionsError.message?.includes('Authentication') ||
        sectionsError.code === '401' ||
        sectionsError.code === '403'
      )) {
        // Refresh the session
        const { error: refreshError } = await supabase.auth.refreshSession();

        if (refreshError) {
          console.error('Error refreshing session:', refreshError);
          return; // Exit if refresh failed
        }

        // Retry the API call after refreshing the session
        const retryResult = await supabase
          .from('roadmap_sections')
          .select('id')
          .eq('roadmap_id', id);

        sections = retryResult.data;
        sectionsError = retryResult.error;
      }

      if (sectionsError) {
        console.error('Error fetching sections for deletion:', sectionsError);
        return;
      }

      if (sections && sections.length > 0) {
        const sectionIds = sections.map(section => section.id);

        // Delete all learning resources in these sections
        let { error: resourcesError } = await supabase
          .from('learning_resources')
          .delete()
          .in('section_id', sectionIds);

        // If there's an auth/session error, try to refresh the session and retry
        if (resourcesError && (
          resourcesError.message?.includes('JWT expired') ||
          resourcesError.message?.includes('Invalid JWT') ||
          resourcesError.message?.includes('Authentication') ||
          resourcesError.code === '401' ||
          resourcesError.code === '403'
        )) {
          // Refresh the session
          const { error: refreshError } = await supabase.auth.refreshSession();

          if (refreshError) {
            console.error('Error refreshing session:', refreshError);
            return; // Exit if refresh failed
          }

          // Retry the API call after refreshing the session
          const retryResult = await supabase
            .from('learning_resources')
            .delete()
            .in('section_id', sectionIds);

          resourcesError = retryResult.error;
        }

        if (resourcesError) {
          console.error('Error deleting learning resources:', resourcesError);
          return;
        }

        // Delete the sections
        let { error: deleteSectionsError } = await supabase
          .from('roadmap_sections')
          .delete()
          .in('id', sectionIds);

        // If there's an auth/session error, try to refresh the session and retry
        if (deleteSectionsError && (
          deleteSectionsError.message?.includes('JWT expired') ||
          deleteSectionsError.message?.includes('Invalid JWT') ||
          deleteSectionsError.message?.includes('Authentication') ||
          deleteSectionsError.code === '401' ||
          deleteSectionsError.code === '403'
        )) {
          // Refresh the session
          const { error: refreshError } = await supabase.auth.refreshSession();

          if (refreshError) {
            console.error('Error refreshing session:', refreshError);
            return; // Exit if refresh failed
          }

          // Retry the API call after refreshing the session
          const retryResult = await supabase
            .from('roadmap_sections')
            .delete()
            .in('id', sectionIds);

          deleteSectionsError = retryResult.error;
        }

        if (deleteSectionsError) {
          console.error('Error deleting sections:', deleteSectionsError);
          return;
        }
      }

      // Finally delete the roadmap
      let { error } = await supabase
        .from('roadmaps')
        .delete()
        .eq('id', id);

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
          .delete()
          .eq('id', id);

        error = retryResult.error;
      }

      if (error) {
        console.error('Error deleting roadmap:', error);
        return;
      }

      // Update local state
      setRoadmaps(prev => prev.filter(roadmap => roadmap.id !== id));
      setConfirmDelete(null); // Close confirmation dialog
    } catch (error) {
      console.error('Error deleting roadmap:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 theme-bg0">
        <Header currentPage="admin" />
        <main className="flex-grow py-8 flex items-center justify-center">
          <p className="text-xl theme-textfg">Loading roadmaps...</p>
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
                <h1 className="text-3xl font-bold theme-textfg font-balsamiq">Manage Roadmaps</h1>
                <Link 
                  to="/admin/add-roadmap"
                  className="py-2 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors theme-btn-green text-center"
                >
                  Add New Roadmap
                </Link>
              </div>

              {/* Search and Filter Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label htmlFor="search" className="block text-sm font-medium theme-textfg mb-1">Search Roadmaps</label>
                  <input
                    type="text"
                    id="search"
                    placeholder="Search by title or category..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div>
                  <label htmlFor="category" className="block text-sm font-medium theme-textfg mb-1">Filter by Category</label>
                  <select
                    id="category"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Roadmaps Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 theme-border-grey0">
                  <thead className="bg-gray-50 theme-bg2">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider theme-textfg">
                        Title
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider theme-textfg">
                        Category
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider theme-textfg">
                        Skills/Nodes
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider theme-textfg">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider theme-textfg">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200 theme-bg1 theme-textfg">
                    {filteredRoadmaps.length > 0 ? (
                      filteredRoadmaps.map((roadmap) => (
                        <tr key={roadmap.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium theme-textfg">{roadmap.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm theme-textfg capitalize">{roadmap.category}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm theme-textfg">
                            <div className="text-sm theme-textfg">{skillsCounts[roadmap.id] ?? 'Loading...'}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => togglePublishStatus(roadmap.id, roadmap.published)}
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                roadmap.published
                                  ? 'bg-green-100 text-green-800 theme-bg-green theme-text-bg0'
                                  : 'bg-yellow-100 text-yellow-800 theme-bg-yellow theme-text-bg0'
                              }`}
                            >
                              {roadmap.published ? 'Published' : 'Draft'}
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                              <Link
                                to={`/admin/edit-roadmap/${roadmap.id}`}
                                className="text-blue-600 hover:text-blue-900 theme-text-blue-500"
                              >
                                Edit
                              </Link>
                              <Link
                                to={`/admin/manage-nodes/${roadmap.id}`}
                                className="text-purple-600 hover:text-purple-900 theme-text-purple-500"
                              >
                                Manage Nodes
                              </Link>
                              <button
                                onClick={() => setConfirmDelete(roadmap.id)}
                                className="text-red-600 hover:text-red-900 theme-text-red-500"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-4 text-center text-sm theme-textfg">
                          No roadmaps found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Confirmation Dialog for Delete */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full theme-bg1 theme-textfg">
            <h3 className="text-xl font-bold mb-4">Confirm Delete</h3>
            <p className="mb-6">Are you sure you want to delete this roadmap? This action cannot be undone and will also delete all associated sections and learning resources.</p>
            <div className="flex justify-end space-x-3">
              <button
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-colors theme-bg2 theme-textfg"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors theme-btn-red"
                onClick={() => deleteRoadmap(confirmDelete)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ManageRoadmapsPage;