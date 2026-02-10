import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { getAdminStats } from '../lib/adminService';

const AdminPage: React.FC = () => {
  const [stats, setStats] = useState({
    roadmapCount: 0,
    projectCount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const adminStats = await getAdminStats();
        // Only update roadmap and project counts, ignore user count
        setStats({
          roadmapCount: adminStats.roadmapCount,
          projectCount: adminStats.projectCount
        });
      } catch (error) {
        console.error('Error fetching admin stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 theme-bg0">
      <Header currentPage="admin" />

      <main className="flex-grow py-8">
        <div className="container-lg px-4">
          <div className="mx-auto">
            <div className="bg-white rounded-xl shadow-md p-6 mb-8 theme-bg1 theme-textfg">
              <h1 className="text-3xl font-bold mb-6 text-center theme-textfg font-balsamiq">Admin Dashboard</h1>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200 theme-bg2 theme-border-green">
                  <h2 className="text-xl font-semibold mb-2 theme-textfg">Active Roadmaps</h2>
                  {loading ? (
                    <p className="text-3xl font-bold text-green-600 theme-text-green">Loading...</p>
                  ) : (
                    <p className="text-3xl font-bold text-green-600 theme-text-green">{stats.roadmapCount}</p>
                  )}
                </div>

                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 theme-bg2 theme-border-purple">
                  <h2 className="text-xl font-semibold mb-2 theme-textfg">Project Ideas</h2>
                  {loading ? (
                    <p className="text-3xl font-bold text-purple-600 theme-text-purple">Loading...</p>
                  ) : (
                    <p className="text-3xl font-bold text-purple-600 theme-text-purple">{stats.projectCount}</p>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 theme-bg2 theme-border-grey0">
                <h2 className="text-2xl font-semibold mb-4 theme-textfg">Admin Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Link to="/admin/manage-roadmaps" className="py-3 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors theme-btn-blue block text-center">
                    Manage Roadmaps
                  </Link>
                  <Link to="/admin/add-roadmap" className="py-3 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors theme-btn-green block text-center">
                    Add New Roadmap
                  </Link>
                  <button className="py-3 px-4 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors theme-btn-yellow">
                    Manage Project Ideas
                  </button>
                  <button className="py-3 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors theme-btn-red">
                    System Settings
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminPage;