import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { supabase } from '../lib/supabaseClient';

interface RoadmapSection {
  id: string;
  title: string;
  description: string;
}

const CreateRoadmapWithNodesPage: React.FC = () => {
  const navigate = useNavigate();

  // State for roadmap information
  const [roadmapInfo, setRoadmapInfo] = useState({
    title: '',
    slug: '',
    description: '',
    category: 'frontend',
    difficulty: 'beginner',
    published: false,
    subtitle: '',
    introduction_title: '',
    introduction_content: [] as string[],
    required_skills: [] as string[],
    technologies_to_learn: [] as string[]
  });

  // State for sections and resources
  const [sections, setSections] = useState<RoadmapSection[]>([]);
  const [newSection, setNewSection] = useState({ title: '', description: '' });
  

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle roadmap info changes
  const handleRoadmapChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'introduction_content' || name === 'required_skills' || name === 'technologies_to_learn') {
      setRoadmapInfo(prev => ({
        ...prev,
        [name]: value.split(',').map(item => item.trim()).filter(item => item)
      }));
    } else {
      setRoadmapInfo(prev => ({
        ...prev,
        [name]: name === 'published' ? (e.target as HTMLInputElement).checked : value
      }));
    }

    // Auto-generate slug when title changes
    if (name === 'title' && roadmapInfo.slug === '') {
      const generatedSlug = value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .replace(/-+/g, '-'); // Replace multiple hyphens with single hyphen
      setRoadmapInfo(prev => ({
        ...prev,
        slug: generatedSlug
      }));
    }
  };

  // Add a new section
  const addSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSection.title.trim()) return;
    
    const newSectionObj: RoadmapSection = {
      id: Date.now().toString(), // Temporary ID until saved to DB
      title: newSection.title,
      description: newSection.description
    };
    
    setSections([...sections, newSectionObj]);
    setNewSection({ title: '', description: '' });
  };

  // Remove a section
  const removeSection = (sectionId: string) => {
    setSections(sections.filter(section => section.id !== sectionId));
  };


  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // First, create the roadmap
      const { data: roadmapData, error: roadmapError } = await supabase
        .from('roadmaps')
        .insert([{
          title: roadmapInfo.title,
          slug: roadmapInfo.slug,
          description: roadmapInfo.description,
          category: roadmapInfo.category,
          difficulty: roadmapInfo.difficulty,
          published: roadmapInfo.published,
          subtitle: roadmapInfo.subtitle,
          introduction_title: roadmapInfo.introduction_title,
          introduction_content: roadmapInfo.introduction_content,
          required_skills: roadmapInfo.required_skills,
          technologies_to_learn: roadmapInfo.technologies_to_learn
        }])
        .select()
        .single();

      if (roadmapError) throw roadmapError;

      if (roadmapData) {
        // Now create sections for this roadmap
        if (sections.length > 0) {
          const sectionsWithRoadmapId = sections.map((section, index) => ({
            roadmap_id: roadmapData.id,
            title: section.title,
            description: section.description,
            position: index
          }));

          const { error: sectionsError } = await supabase
            .from('roadmap_sections')
            .insert(sectionsWithRoadmapId);

          if (sectionsError) throw sectionsError;
        }
      }

      // Redirect to manage roadmaps page after successful creation
      navigate('/admin/manage-roadmaps');
    } catch (err: any) {
      console.error('Error creating roadmap:', err);
      setError(err.message || 'An error occurred while creating the roadmap');
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel button
  const handleCancel = () => {
    navigate('/admin/manage-roadmaps');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 theme-bg0">
      <Header currentPage="admin" />

      <main className="flex-grow py-8">
        <div className="container-lg px-4">
          <div className="mx-auto max-w-4xl">
            <div className="bg-white rounded-xl shadow-md p-6 mb-8 theme-bg1 theme-textfg">
              <h1 className="text-3xl font-bold mb-6 theme-textfg font-balsamiq">Create Roadmap with Sections</h1>

              {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg theme-bg-red theme-text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Roadmap Information */}
                <div className="mb-8 p-4 bg-gray-50 rounded-lg theme-bg2">
                  <h2 className="text-xl font-semibold mb-4 theme-textfg">Roadmap Information</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Title */}
                    <div className="md:col-span-2">
                      <label htmlFor="title" className="block text-sm font-medium theme-textfg mb-1">
                        Title *
                      </label>
                      <input
                        type="text"
                        id="title"
                        name="title"
                        required
                        value={roadmapInfo.title}
                        onChange={handleRoadmapChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Enter roadmap title"
                      />
                    </div>

                    {/* Slug */}
                    <div>
                      <label htmlFor="slug" className="block text-sm font-medium theme-textfg mb-1">
                        Slug *
                      </label>
                      <input
                        type="text"
                        id="slug"
                        name="slug"
                        required
                        value={roadmapInfo.slug}
                        onChange={handleRoadmapChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Generated from title"
                      />
                    </div>

                    {/* Category */}
                    <div>
                      <label htmlFor="category" className="block text-sm font-medium theme-textfg mb-1">
                        Category *
                      </label>
                      <select
                        id="category"
                        name="category"
                        required
                        value={roadmapInfo.category}
                        onChange={handleRoadmapChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                      >
                        <option value="frontend">Frontend</option>
                        <option value="backend">Backend</option>
                        <option value="devops">DevOps</option>
                        <option value="mobile">Mobile</option>
                        <option value="fullstack">Full Stack</option>
                        <option value="database">Database</option>
                        <option value="security">Security</option>
                        <option value="ai-ml">AI/ML</option>
                        <option value="game">Game Development</option>
                        <option value="blockchain">Blockchain</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    {/* Difficulty */}
                    <div>
                      <label htmlFor="difficulty" className="block text-sm font-medium theme-textfg mb-1">
                        Difficulty
                      </label>
                      <select
                        id="difficulty"
                        name="difficulty"
                        value={roadmapInfo.difficulty}
                        onChange={handleRoadmapChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>

                    {/* Subtitle */}
                    <div className="md:col-span-2">
                      <label htmlFor="subtitle" className="block text-sm font-medium theme-textfg mb-1">
                        Subtitle
                      </label>
                      <input
                        type="text"
                        id="subtitle"
                        name="subtitle"
                        value={roadmapInfo.subtitle}
                        onChange={handleRoadmapChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Subtitle for the roadmap page"
                      />
                    </div>

                    {/* Introduction Title */}
                    <div className="md:col-span-2">
                      <label htmlFor="introduction_title" className="block text-sm font-medium theme-textfg mb-1">
                        Introduction Title
                      </label>
                      <input
                        type="text"
                        id="introduction_title"
                        name="introduction_title"
                        value={roadmapInfo.introduction_title}
                        onChange={handleRoadmapChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Title for the introduction section"
                      />
                    </div>

                    {/* Introduction Content */}
                    <div className="md:col-span-2">
                      <label htmlFor="introduction_content" className="block text-sm font-medium theme-textfg mb-1">
                        Introduction Content
                      </label>
                      <textarea
                        id="introduction_content"
                        name="introduction_content"
                        value={roadmapInfo.introduction_content.join(', ')}
                        onChange={handleRoadmapChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Comma-separated paragraphs for the introduction content"
                      ></textarea>
                      <p className="mt-1 text-xs text-gray-500 theme-textgrey1">
                        Enter comma-separated paragraphs for the introduction content
                      </p>
                    </div>

                    {/* Required Skills */}
                    <div className="md:col-span-2">
                      <label htmlFor="required_skills" className="block text-sm font-medium theme-textfg mb-1">
                        Required Skills
                      </label>
                      <textarea
                        id="required_skills"
                        name="required_skills"
                        value={roadmapInfo.required_skills.join(', ')}
                        onChange={handleRoadmapChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Comma-separated list of required skills"
                      ></textarea>
                      <p className="mt-1 text-xs text-gray-500 theme-textgrey1">
                        Enter comma-separated required skills
                      </p>
                    </div>

                    {/* Technologies to Learn */}
                    <div className="md:col-span-2">
                      <label htmlFor="technologies_to_learn" className="block text-sm font-medium theme-textfg mb-1">
                        Technologies to Learn
                      </label>
                      <textarea
                        id="technologies_to_learn"
                        name="technologies_to_learn"
                        value={roadmapInfo.technologies_to_learn.join(', ')}
                        onChange={handleRoadmapChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Comma-separated list of technologies to learn"
                      ></textarea>
                      <p className="mt-1 text-xs text-gray-500 theme-textgrey1">
                        Enter comma-separated technologies to learn
                      </p>
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                      <label htmlFor="description" className="block text-sm font-medium theme-textfg mb-1">
                        Description
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        value={roadmapInfo.description}
                        onChange={handleRoadmapChange}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Describe what this roadmap covers..."
                      ></textarea>
                    </div>

                    {/* Published Status */}
                    <div className="md:col-span-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          name="published"
                          checked={roadmapInfo.published}
                          onChange={handleRoadmapChange}
                          className="rounded text-blue-600 focus:ring-blue-500 theme-bg2 theme-textfg"
                        />
                        <span className="ml-2 text-sm theme-textfg">Published (Visible to users)</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Sections Management */}
                <div className="mb-8 p-4 bg-gray-50 rounded-lg theme-bg2">
                  <h2 className="text-xl font-semibold mb-4 theme-textfg">Sections</h2>
                  
                  {/* Add New Section Form */}
                  <div className="mb-6">
                    <h3 className="text-lg font-medium mb-3 theme-textfg">Add New Section</h3>
                    <form onSubmit={addSection}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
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
                        <div>
                          <label htmlFor="sectionDesc" className="block text-sm font-medium theme-textfg mb-1">
                            Section Description
                          </label>
                          <input
                            type="text"
                            id="sectionDesc"
                            value={newSection.description}
                            onChange={(e) => setNewSection({...newSection, description: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                            placeholder="Enter section description"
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
                  <div>
                    <h3 className="text-lg font-medium mb-3 theme-textfg">Current Sections</h3>
                    
                    {sections.length === 0 ? (
                      <p className="text-gray-500 theme-textgrey1">No sections added yet. Add a section to get started.</p>
                    ) : (
                      <div className="space-y-3">
                        {sections.map((section) => (
                          <div key={section.id} className="p-3 bg-white border border-gray-200 rounded-lg theme-bg2 theme-border-grey0 flex justify-between items-center">
                            <div>
                              <div className="font-medium theme-textfg">{section.title}</div>
                              <div className="text-sm text-gray-600 theme-textgrey1">{section.description}</div>
                            </div>
                            <button
                              onClick={() => removeSection(section.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Resources Management */}
                <div className="mb-8 p-4 bg-gray-50 rounded-lg theme-bg2">
                  <h2 className="text-xl font-semibold mb-4 theme-textfg">Resources (Coming Soon)</h2>
                  
                  <p className="text-gray-600 theme-textgrey1">
                    Resource creation will be available after the roadmap and sections are created.
                    You can add resources later using the "Manage Nodes" page.
                  </p>
                  
                  {/* This section would be expanded in a full implementation */}
                </div>

                {/* Form Actions */}
                <div className="flex flex-col sm:flex-row justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="py-2 px-6 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors theme-bg2 theme-textfg theme-border-grey0"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="py-2 px-6 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors theme-btn-green disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Creating...' : 'Create Roadmap'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CreateRoadmapWithNodesPage;