import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { supabase } from '../lib/supabaseClient';

const EditRoadmapPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'frontend',
    difficulty: 'beginner',
    prerequisites: [] as string[],
    published: false,
    subtitle: '',
    introduction_title: '',
    introduction_content: [] as string[],
    required_skills: [] as string[],
    technologies_to_learn: [] as string[],
    project_suggestions: []
  });

  const [newSkill, setNewSkill] = useState('');
  const [newTechnology, setNewTechnology] = useState('');
  const [slugChangedManually, setSlugChangedManually] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch roadmap data
  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        const { data, error } = await supabase
          .from('roadmaps')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          throw error;
        }

        if (data) {
          setFormData({
            title: data.title,
            slug: data.slug,
            category: data.category || 'frontend',
            difficulty: data.difficulty || 'beginner',
            prerequisites: Array.isArray(data.prerequisites) ? data.prerequisites : [],
            published: data.published,
            subtitle: data.subtitle || '',
            introduction_title: data.introduction_title || '',
            introduction_content: Array.isArray(data.introduction_content) ? data.introduction_content : [],
            required_skills: Array.isArray(data.required_skills) ? data.required_skills : [],
            technologies_to_learn: Array.isArray(data.technologies_to_learn) ? data.technologies_to_learn : [],
            project_suggestions: Array.isArray(data.project_suggestions) ? data.project_suggestions : []
          });
        }
      } catch (err: any) {
        console.error('Error fetching roadmap:', err);
        setError(err.message || 'An error occurred while fetching the roadmap');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchRoadmap();
    }
  }, [id]);

  // Handle form input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === 'introduction_content') {
      // For introduction_content, treat as plain text (no comma separation)
      setFormData(prev => ({
        ...prev,
        [name]: [value] // Store as an array with one element
      }));
    } else if (name === 'slug') {
      // If user manually changes the slug, mark it as changed
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
      setSlugChangedManually(true);
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: name === 'published' ? (e.target as HTMLInputElement).checked : value
      }));

      // Auto-generate slug when title changes (only if user hasn't manually changed it)
      if (name === 'title' && !slugChangedManually) {
        const generatedSlug = value
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
          .replace(/\s+/g, '-') // Replace spaces with hyphens
          .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
          .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
        setFormData(prev => ({
          ...prev,
          slug: generatedSlug
        }));
      }
    }
  };

  // Add a new skill
  const addSkill = () => {
    if (newSkill.trim() !== '') {
      setFormData(prev => ({
        ...prev,
        required_skills: [...prev.required_skills, newSkill.trim()]
      }));
      setNewSkill(''); // Clear the input field
    }
  };

  // Remove a skill
  const removeSkill = (index: number) => {
    setFormData(prev => ({
      ...prev,
      required_skills: prev.required_skills.filter((_, i) => i !== index)
    }));
  };

  // Add a new technology
  const addTechnology = () => {
    if (newTechnology.trim() !== '') {
      setFormData(prev => ({
        ...prev,
        technologies_to_learn: [...prev.technologies_to_learn, newTechnology.trim()]
      }));
      setNewTechnology(''); // Clear the input field
    }
  };

  // Remove a technology
  const removeTechnology = (index: number) => {
    setFormData(prev => ({
      ...prev,
      technologies_to_learn: prev.technologies_to_learn.filter((_, i) => i !== index)
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase
        .from('roadmaps')
        .update({
          title: formData.title,
          slug: formData.slug,
          category: formData.category,
          difficulty: formData.difficulty,
          prerequisites: formData.prerequisites,
          published: formData.published,
          subtitle: formData.subtitle,
          introduction_title: formData.introduction_title,
          introduction_content: formData.introduction_content.length > 0 ? formData.introduction_content : [],
          required_skills: formData.required_skills,
          technologies_to_learn: formData.technologies_to_learn,
          project_suggestions: formData.project_suggestions
        })
        .eq('id', id);

      if (error) {
        throw error;
      }

      // Redirect to manage roadmaps page after successful update
      navigate('/admin/manage-roadmaps');
    } catch (err: any) {
      console.error('Error updating roadmap:', err);
      setError(err.message || 'An error occurred while updating the roadmap');
    } finally {
      setLoading(false);
    }
  };

  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 theme-bg0">
        <Header currentPage="admin" />
        <main className="flex-grow py-8 flex items-center justify-center">
          <p className="text-xl theme-textfg">Loading roadmap...</p>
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
          <div className="mx-auto max-w-3xl">
            <div className="bg-white rounded-xl shadow-md p-6 mb-8 theme-bg1 theme-textfg">
              <h1 className="text-3xl font-bold mb-6 theme-textfg font-balsamiq">Edit Roadmap</h1>

              {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg theme-bg-red theme-text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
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
                      value={formData.title}
                      onChange={handleChange}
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
                      value={formData.slug}
                      onChange={handleChange}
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
                      value={formData.category}
                      onChange={handleChange}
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
                      <option value="html">HTML</option>
                      <option value="css">CSS</option>
                      <option value="javascript">JavaScript</option>
                      <option value="react">React</option>
                      <option value="node">Node.js</option>
                      <option value="python">Python</option>
                      <option value="java">Java</option>
                      <option value="csharp">C#</option>
                      <option value="php">PHP</option>
                      <option value="ruby">Ruby</option>
                      <option value="go">Go</option>
                      <option value="rust">Rust</option>
                      <option value="swift">Swift</option>
                      <option value="kotlin">Kotlin</option>
                      <option value="flutter">Flutter</option>
                      <option value="android">Android</option>
                      <option value="ios">iOS</option>
                      <option value="angular">Angular</option>
                      <option value="vue">Vue.js</option>
                      <option value="svelte">Svelte</option>
                      <option value="docker">Docker</option>
                      <option value="kubernetes">Kubernetes</option>
                      <option value="aws">AWS</option>
                      <option value="azure">Azure</option>
                      <option value="gcp">GCP</option>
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
                      value={formData.difficulty}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>



                  {/* Published Status */}
                  <div className="md:col-span-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="published"
                        checked={formData.published}
                        onChange={handleChange}
                        className="rounded text-blue-600 focus:ring-blue-500 theme-bg2 theme-textfg"
                      />
                      <span className="ml-2 text-sm theme-textfg">Published (Visible to users)</span>
                    </label>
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
                      value={formData.subtitle}
                      onChange={handleChange}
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
                      value={formData.introduction_title}
                      onChange={handleChange}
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
                      value={formData.introduction_content.length > 0 ? formData.introduction_content[0] : ''}
                      onChange={handleChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                      placeholder="Enter introduction content for the roadmap"
                    ></textarea>
                    <p className="mt-1 text-xs text-gray-500 theme-textgrey1">
                      Enter introduction content for the roadmap
                    </p>
                  </div>

                  {/* Required Skills */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium theme-textfg mb-1">
                      Required Skills
                    </label>
                    <div className="flex mb-2">
                      <input
                        type="text"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkill();
                          }
                        }}
                        className="flex-grow px-3 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Enter a required skill"
                      />
                      <button
                        type="button"
                        onClick={addSkill}
                        className="py-2 px-4 bg-blue-500 text-white rounded-r-lg hover:bg-blue-600 transition-colors theme-btn-blue"
                      >
                        Add
                      </button>
                    </div>
                    <div className="mt-2">
                      {formData.required_skills.map((skill, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-100 rounded-lg px-3 py-2 mb-2 theme-bg2 theme-textfg">
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => removeSkill(index)}
                            className="text-red-500 hover:text-red-700 ml-2"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-gray-500 theme-textgrey1">
                      Add required skills one by one
                    </p>
                  </div>

                  {/* Technologies to Learn */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium theme-textfg mb-1">
                      Technologies to Learn
                    </label>
                    <div className="flex mb-2">
                      <input
                        type="text"
                        value={newTechnology}
                        onChange={(e) => setNewTechnology(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addTechnology();
                          }
                        }}
                        className="flex-grow px-3 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 theme-bg2 theme-textfg theme-border-grey0"
                        placeholder="Enter a technology to learn"
                      />
                      <button
                        type="button"
                        onClick={addTechnology}
                        className="py-2 px-4 bg-blue-500 text-white rounded-r-lg hover:bg-blue-600 transition-colors theme-btn-blue"
                      >
                        Add
                      </button>
                    </div>
                    <div className="mt-2">
                      {formData.technologies_to_learn.map((tech, index) => (
                        <div key={index} className="inline-block bg-blue-100 text-blue-800 rounded-full px-3 py-1 mr-2 mb-2 theme-bg-blue theme-text-bg0">
                          <span className="mr-2">{tech}</span>
                          <button
                            type="button"
                            onClick={() => removeTechnology(index)}
                            className="text-blue-800 hover:text-blue-900 font-bold"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-gray-500 theme-textgrey1">
                      Add technologies to learn one by one
                    </p>
                  </div>

                </div>

                {/* Form Actions */}
                <div className="flex flex-col sm:flex-row justify-end gap-3">
                  <Link
                    to="/admin/manage-roadmaps"
                    className="py-2 px-6 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors theme-bg2 theme-textfg theme-border-grey0 text-center"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={loading}
                    className="py-2 px-6 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors theme-btn-green disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Updating...' : 'Update Roadmap'}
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

export default EditRoadmapPage;