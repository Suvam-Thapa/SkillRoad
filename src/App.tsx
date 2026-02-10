import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import HomePage from './components/HomePage';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ResetPasswordPage from './components/ResetPasswordPage';
import RoadmapPage from './components/RoadmapPage';
import FullStackRoadmapPage from './components/FullStackRoadmapPage';
import ProjectIdeasPage from './components/ProjectIdeasPage';
import ProfilePage from './components/ProfilePage';
import AdminPage from './components/AdminPage';
import ManageRoadmapsPage from './components/ManageRoadmapsPage';
import AddNewRoadmapPage from './components/AddNewRoadmapPage';
import EditRoadmapPage from './components/EditRoadmapPage';
import ManageNodesPage from './components/ManageNodesPage';
import GenericRoadmapPage from './components/GenericRoadmapPage';
import PersonalPortfolioProjectPage from './components/PersonalPortfolioProjectPage';

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();

  if (!user) {
    // Redirect to login if not authenticated
    window.location.href = '/login';
    return null;
  }

  return <>{children}</>;
};

// Admin Route Component
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAdmin, adminStatusChecked } = useAuth();

  if (!user) {
    // Redirect to login if not authenticated
    window.location.href = '/login';
    return null;
  }

  // Wait until admin status is checked before determining access
  if (!adminStatusChecked) {
    return <div>Loading...</div>; // Show loading while checking admin status
  }

  // Check if user is an admin using the isAdmin property from context
  if (!isAdmin) {
    // Redirect to home if not an admin
    window.location.href = '/';
    return null;
  }

  return <>{children}</>;
};

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/roadmaps" element={<RoadmapPage />} />
        <Route path="/roadmaps/fullstack" element={<FullStackRoadmapPage />} />
        <Route path="/roadmaps/:roadmapType" element={<GenericRoadmapPage />} />
        <Route path="/projects/personal-portfolio" element={<PersonalPortfolioProjectPage />} />
        <Route path="/project-ideas" element={<ProjectIdeasPage />} />
        <Route path="/admin" element={
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        } />
        <Route path="/admin/manage-roadmaps" element={
          <AdminRoute>
            <ManageRoadmapsPage />
          </AdminRoute>
        } />
        <Route path="/admin/add-roadmap" element={
          <AdminRoute>
            <AddNewRoadmapPage />
          </AdminRoute>
        } />
        <Route path="/admin/edit-roadmap/:id" element={
          <AdminRoute>
            <EditRoadmapPage />
          </AdminRoute>
        } />
        <Route path="/admin/manage-nodes/:id" element={
          <AdminRoute>
            <ManageNodesPage />
          </AdminRoute>
        } />
      </Routes>
    </>
  );
}

export default App;
