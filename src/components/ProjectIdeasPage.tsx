import { useState } from 'react';
// @ts-ignore - Link used in Header component
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Footer from './Footer';
import Header from './Header';

const ProjectIdeasPage = () => {
  // @ts-ignore - Used by Header component
  const { user } = useAuth();
  const isAuthenticated = !!user;
  // @ts-ignore - Using variable to avoid TypeScript error
  const _ = isAuthenticated ? 'authenticated' : 'not-authenticated';

  // Mock data for project idea categories
  const projectCategories = [
    { id: 'all', name: 'All Project Ideas' },
    { id: 'beginner', name: 'Beginner Projects' },
    { id: 'web', name: 'Web Development' },
    { id: 'mobile', name: 'Mobile Development' },
    { id: 'devops', name: 'DevOps' },
    { id: 'database', name: 'Databases' },
    { id: 'security', name: 'Security' },
    { id: 'ai-ml', name: 'AI/ML' },
    { id: 'game', name: 'Game Development' },
    { id: 'blockchain', name: 'Blockchain' },
  ];

  // Mock data for frontend project ideas
  const frontendProjects = [
    { id: 1, title: 'Personal Portfolio Website', description: 'Create a responsive portfolio website to showcase your work', category: 'Frontend', level: 'Beginner' },
    { id: 2, title: 'Weather Dashboard', description: 'Build a weather app that shows current and forecast weather', category: 'Frontend', level: 'Beginner' },
    { id: 3, title: 'Task Management App', description: 'Create a todo app with drag-and-drop functionality', category: 'Frontend', level: 'Intermediate' },
    { id: 4, title: 'E-commerce Website', description: 'Build a complete online store with cart functionality', category: 'Frontend', level: 'Advanced' },
    { id: 5, title: 'Social Media Dashboard', description: 'Create a dashboard for managing social media accounts', category: 'Frontend', level: 'Intermediate' },
    { id: 6, title: 'Interactive Quiz App', description: 'Develop a quiz application with multiple categories', category: 'Frontend', level: 'Intermediate' },
    { id: 7, title: 'Real-time Chat Application', description: 'Build a chat app with real-time messaging', category: 'Frontend', level: 'Advanced' },
    { id: 8, title: 'Recipe Finder App', description: 'Create an app to search and save recipes', category: 'Frontend', level: 'Beginner' },
  ];

  // Mock data for backend project ideas
  const backendProjects = [
    { id: 1, title: 'REST API for E-commerce', description: 'Build a complete REST API for an online store', category: 'Backend', level: 'Intermediate' },
    { id: 2, title: 'Authentication Service', description: 'Create a JWT-based authentication service', category: 'Backend', level: 'Intermediate' },
    { id: 3, title: 'File Upload Service', description: 'Build a service for handling file uploads and storage', category: 'Backend', level: 'Intermediate' },
    { id: 4, title: 'Microservices Architecture', description: 'Design a system with multiple interconnected services', category: 'Backend', level: 'Advanced' },
    { id: 5, title: 'Real-time Notification System', description: 'Create a system for sending real-time notifications', category: 'Backend', level: 'Advanced' },
    { id: 6, title: 'API Rate Limiting Service', description: 'Build a service to manage API request limits', category: 'Backend', level: 'Advanced' },
  ];

  // Mock data for fullstack project ideas
  const fullstackProjects = [
    { id: 1, title: 'Blog Platform', description: 'Complete blog platform with user authentication', category: 'Full Stack', level: 'Intermediate' },
    { id: 2, title: 'Task Management System', description: 'Full-featured task management with teams and projects', category: 'Full Stack', level: 'Intermediate' },
    { id: 3, title: 'Online Learning Platform', description: 'Platform for creating and taking courses', category: 'Full Stack', level: 'Advanced' },
    { id: 4, title: 'Real-time Collaboration Tool', description: 'Document editor with real-time collaboration', category: 'Full Stack', level: 'Advanced' },
    { id: 5, title: 'Job Board Application', description: 'Platform for job postings and applications', category: 'Full Stack', level: 'Intermediate' },
    { id: 6, title: 'E-learning Management System', description: 'System for managing courses and students', category: 'Full Stack', level: 'Advanced' },
  ];

  // Mock data for mobile project ideas
  const mobileProjects = [
    { id: 1, title: 'Fitness Tracker App', description: 'Track workouts and nutrition goals', category: 'Mobile', level: 'Intermediate' },
    { id: 2, title: 'Expense Tracker', description: 'Mobile app to track daily expenses', category: 'Mobile', level: 'Beginner' },
    { id: 3, title: 'Recipe Sharing App', description: 'Mobile app for sharing and discovering recipes', category: 'Mobile', level: 'Intermediate' },
    { id: 4, title: 'Language Learning App', description: 'Interactive app for learning new languages', category: 'Mobile', level: 'Advanced' },
    { id: 5, title: 'Travel Planning App', description: 'App to plan and organize travel itineraries', category: 'Mobile', level: 'Intermediate' },
    { id: 6, title: 'Health Monitoring App', description: 'Track health metrics and medical appointments', category: 'Mobile', level: 'Advanced' },
  ];

  // Mock data for DevOps project ideas
  const devopsProjects = [
    { id: 1, title: 'CI/CD Pipeline Setup', description: 'Set up automated deployment pipeline', category: 'DevOps', level: 'Intermediate' },
    { id: 2, title: 'Infrastructure as Code', description: 'Use Terraform to provision cloud resources', category: 'DevOps', level: 'Advanced' },
    { id: 3, title: 'Container Orchestration', description: 'Deploy applications with Kubernetes', category: 'DevOps', level: 'Advanced' },
    { id: 4, title: 'Monitoring Dashboard', description: 'Set up monitoring and alerting for services', category: 'DevOps', level: 'Intermediate' },
    { id: 5, title: 'Log Aggregation System', description: 'Collect and analyze logs from multiple services', category: 'DevOps', level: 'Advanced' },
  ];

  // Mock data for database project ideas
  const databaseProjects = [
    { id: 1, title: 'Library Management System', description: 'Database for managing library resources', category: 'Database', level: 'Beginner' },
    { id: 2, title: 'E-commerce Database Design', description: 'Design database schema for online store', category: 'Database', level: 'Intermediate' },
    { id: 3, title: 'Social Media Database', description: 'Database for a social media platform', category: 'Database', level: 'Advanced' },
    { id: 4, title: 'Data Warehouse', description: 'Build a data warehouse for analytics', category: 'Database', level: 'Advanced' },
    { id: 5, title: 'NoSQL Database Application', description: 'Build application using MongoDB or similar', category: 'Database', level: 'Intermediate' },
  ];

  // Mock data for security project ideas
  const securityProjects = [
    { id: 1, title: 'Password Manager', description: 'Secure password storage and management', category: 'Security', level: 'Intermediate' },
    { id: 2, title: 'Vulnerability Scanner', description: 'Tool to scan for common security vulnerabilities', category: 'Security', level: 'Advanced' },
    { id: 3, title: 'Encryption Tool', description: 'Build a file encryption and decryption tool', category: 'Security', level: 'Intermediate' },
    { id: 4, title: 'Security Audit Dashboard', description: 'Dashboard for tracking security metrics', category: 'Security', level: 'Advanced' },
  ];

  // Mock data for AI/ML project ideas
  const aiMlProjects = [
    { id: 1, title: 'Sentiment Analysis Tool', description: 'Analyze sentiment from text data', category: 'AI/ML', level: 'Intermediate' },
    { id: 2, title: 'Image Classification App', description: 'Classify images using deep learning', category: 'AI/ML', level: 'Advanced' },
    { id: 3, title: 'Recommendation System', description: 'Build a recommendation engine', category: 'AI/ML', level: 'Advanced' },
    { id: 4, title: 'Chatbot Application', description: 'Build an AI-powered chatbot', category: 'AI/ML', level: 'Intermediate' },
    { id: 5, title: 'Predictive Analytics Tool', description: 'Predict trends using historical data', category: 'AI/ML', level: 'Advanced' },
  ];

  // Mock data for game development project ideas
  const gameProjects = [
    { id: 1, title: 'Snake Game', description: 'Classic snake game with modern UI', category: 'Game', level: 'Beginner' },
    { id: 2, title: 'Memory Card Game', description: 'Match pairs of cards in a grid', category: 'Game', level: 'Beginner' },
    { id: 3, title: 'Platformer Game', description: '2D side-scrolling platformer', category: 'Game', level: 'Intermediate' },
    { id: 4, title: 'Puzzle Game', description: 'Create an engaging puzzle game', category: 'Game', level: 'Intermediate' },
    { id: 5, title: 'Strategy Game', description: 'Turn-based strategy game', category: 'Game', level: 'Advanced' },
  ];

  // Mock data for blockchain project ideas
  const blockchainProjects = [
    { id: 1, title: 'Cryptocurrency Wallet', description: 'Simple wallet for managing crypto assets', category: 'Blockchain', level: 'Advanced' },
    { id: 2, title: 'Smart Contract', description: 'Create a smart contract for specific use case', category: 'Blockchain', level: 'Advanced' },
    { id: 3, title: 'NFT Marketplace', description: 'Platform for buying and selling NFTs', category: 'Blockchain', level: 'Advanced' },
    { id: 4, title: 'Decentralized Voting', description: 'Secure voting system on blockchain', category: 'Blockchain', level: 'Advanced' },
  ];

  const [activeCategory, setActiveCategory] = useState('all');

  const filteredProjects = () => {
    switch (activeCategory) {
      case 'beginner':
        return [
          ...frontendProjects.filter(p => p.level === 'Beginner').map(p => ({...p, originalCategory: 'frontend'})),
          ...backendProjects.filter(p => p.level === 'Beginner').map(p => ({...p, originalCategory: 'backend'})),
          ...fullstackProjects.filter(p => p.level === 'Beginner').map(p => ({...p, originalCategory: 'fullstack'})),
          ...mobileProjects.filter(p => p.level === 'Beginner').map(p => ({...p, originalCategory: 'mobile'}))
        ];
      case 'web':
        return [
          ...frontendProjects.map(p => ({...p, originalCategory: 'frontend'})),
          ...fullstackProjects.map(p => ({...p, originalCategory: 'fullstack'}))
        ];
      case 'mobile':
        return mobileProjects.map(p => ({...p, originalCategory: 'mobile'}));
      case 'devops':
        return devopsProjects.map(p => ({...p, originalCategory: 'devops'}));
      case 'database':
        return databaseProjects.map(p => ({...p, originalCategory: 'database'}));
      case 'security':
        return securityProjects.map(p => ({...p, originalCategory: 'security'}));
      case 'ai-ml':
        return aiMlProjects.map(p => ({...p, originalCategory: 'ai-ml'}));
      case 'game':
        return gameProjects.map(p => ({...p, originalCategory: 'game'}));
      case 'blockchain':
        return blockchainProjects.map(p => ({...p, originalCategory: 'blockchain'}));
      default:
        return [
          ...frontendProjects.map(p => ({...p, originalCategory: 'frontend'})),
          ...backendProjects.map(p => ({...p, originalCategory: 'backend'})),
          ...fullstackProjects.map(p => ({...p, originalCategory: 'fullstack'})),
          ...mobileProjects.map(p => ({...p, originalCategory: 'mobile'})),
          ...devopsProjects.map(p => ({...p, originalCategory: 'devops'})),
          ...databaseProjects.map(p => ({...p, originalCategory: 'database'})),
          ...securityProjects.map(p => ({...p, originalCategory: 'security'})),
          ...aiMlProjects.map(p => ({...p, originalCategory: 'ai-ml'})),
          ...gameProjects.map(p => ({...p, originalCategory: 'game'})),
          ...blockchainProjects.map(p => ({...p, originalCategory: 'blockchain'}))
        ];
    }
  };

  const projects = filteredProjects();

  const navigate = useNavigate();

  const handleCardClick = (title: string) => {
    // Navigate to specific project details page based on the title
    if (title === 'Personal Portfolio Website') {
      navigate('/projects/personal-portfolio');
    } else {
      // For other projects, show an alert that the page is coming soon
      alert(`Project details page for ${title} coming soon!`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 theme-bg0">
      <Header />

      {/* Page Header */}
      <div className="py-[6rem] theme-bg-gradient text-white">
        <div className="container-lg text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[var(--bg0)] theme-text-hero-heading font-balsamiq">Project Ideas</h1>
          <p className="text-xl max-w-2xl mx-auto text-[var(--bg2)] theme-text-hero-subheading font-balsamiq">
            Discover project ideas to practice and showcase your skills across different technology domains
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
                {projectCategories.map((category) => (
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

          {/* Project Idea Cards */}
          <div className="lg:w-3/4">
            {/* Beginner Projects */}
            {projects.filter(p => p.level === 'Beginner').length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-6 theme-textfg font-balsamiq">Easy Projects</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {projects.filter(p => p.level === 'Beginner').map((project) => (
                    <div
                      key={`beginner-${project.originalCategory}-${project.id}`}
                      className="border border-gray-200 rounded-lg p-3 bg-white hover:shadow-md transition-shadow theme-bg1 theme-border-grey0 theme-textfg cursor-pointer"
                      onClick={() => handleCardClick(project.title)}
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="font-semibold text-gray-800 theme-textfg truncate text-sm">{project.title}</h3>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Intermediate Projects */}
            {projects.filter(p => p.level === 'Intermediate').length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-6 theme-textfg font-balsamiq">Medium Projects</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {projects.filter(p => p.level === 'Intermediate').map((project) => (
                    <div
                      key={`intermediate-${project.originalCategory}-${project.id}`}
                      className="border border-gray-200 rounded-lg p-3 bg-white hover:shadow-md transition-shadow theme-bg1 theme-border-grey0 theme-textfg cursor-pointer"
                      onClick={() => handleCardClick(project.title)}
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="font-semibold text-gray-800 theme-textfg truncate text-sm">{project.title}</h3>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Advanced Projects */}
            {projects.filter(p => p.level === 'Advanced').length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-6 theme-textfg font-balsamiq">Hard Projects</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {projects.filter(p => p.level === 'Advanced').map((project) => (
                    <div
                      key={`advanced-${project.originalCategory}-${project.id}`}
                      className="border border-gray-200 rounded-lg p-3 bg-white hover:shadow-md transition-shadow theme-bg1 theme-border-grey0 theme-textfg cursor-pointer"
                      onClick={() => handleCardClick(project.title)}
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="font-semibold text-gray-800 theme-textfg truncate text-sm">{project.title}</h3>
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

export default ProjectIdeasPage;