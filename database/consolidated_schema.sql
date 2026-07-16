/*
 * Consolidated SkillRoad Database Schema
 * This file contains the complete, working schema for the application
 * Includes tables, functions, triggers, RLS policies, and sample data
 */

-- Create roadmaps table to store roadmap information
CREATE TABLE IF NOT EXISTS roadmaps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE, -- URL-friendly identifier for the roadmap
  category TEXT NOT NULL, -- e.g., 'frontend', 'backend', 'devops', etc.
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')), -- 'beginner', 'intermediate', 'advanced'
  prerequisites TEXT[], -- Array of prerequisite topics/skills
  published BOOLEAN DEFAULT FALSE, -- Whether the roadmap is publicly visible
  position INTEGER DEFAULT 0, -- Position for ordering
  subtitle TEXT,
  introduction_title TEXT,
  introduction_content TEXT[], -- Array of paragraphs for the introduction
  required_skills TEXT[], -- Array of required skills
  technologies_to_learn TEXT[], -- Array of technologies to learn
  project_suggestions JSONB, -- JSON field for project suggestions
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW())
);

-- Create user_progress table for tracking user progress on roadmaps
CREATE TABLE IF NOT EXISTS user_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL,  -- Changed from TEXT to UUID to match learning_resources.id
  roadmap_type TEXT NOT NULL DEFAULT 'frontend',
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW())
);

-- Create roadmap_sections table to store different sections of the roadmap
CREATE TABLE IF NOT EXISTS roadmap_sections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  roadmap_id UUID NOT NULL REFERENCES roadmaps(id) ON DELETE CASCADE, -- Reference to the roadmaps table
  title TEXT NOT NULL,
  description TEXT,
  position INTEGER NOT NULL, -- to maintain order of sections
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW())
);

-- Create learning_resources table to store individual learning resources/topics
CREATE TABLE IF NOT EXISTS learning_resources (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  section_id UUID NOT NULL REFERENCES roadmap_sections(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  youtube_url TEXT,
  documentation_url TEXT,
  mdn_url TEXT,
  practice_url TEXT,
  position INTEGER NOT NULL, -- to maintain order of resources within a section
  difficulty_level TEXT CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW())
);

-- Create admin_users table to store admin user IDs
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW())
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_user_progress_user_roadmap ON user_progress(user_id, roadmap_type);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_topic ON user_progress(user_id, topic_id);
CREATE INDEX IF NOT EXISTS idx_roadmaps_category ON roadmaps(category);
CREATE INDEX IF NOT EXISTS idx_roadmaps_slug ON roadmaps(slug);
CREATE INDEX IF NOT EXISTS idx_roadmaps_published ON roadmaps(published);
CREATE INDEX IF NOT EXISTS idx_roadmap_sections_roadmap ON roadmap_sections(roadmap_id);
CREATE INDEX IF NOT EXISTS idx_learning_resources_section ON learning_resources(section_id);

-- Enable Row Level Security (RLS)
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmap_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Create functions with proper search_path settings
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::TEXT, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql' SET search_path = 'public';

CREATE OR REPLACE FUNCTION update_user_topic_progress(p_user_id UUID, p_topic_id UUID, p_completed BOOLEAN, p_roadmap_type TEXT DEFAULT 'frontend')
RETURNS VOID AS $$
BEGIN
  INSERT INTO user_progress (user_id, topic_id, completed, roadmap_type)
  VALUES (p_user_id, p_topic_id, p_completed, p_roadmap_type)
  ON CONFLICT (user_id, topic_id, roadmap_type)
  DO UPDATE SET
    completed = EXCLUDED.completed,
    updated_at = TIMEZONE('utc'::TEXT, NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public';

-- Create a function to check if the current user is an admin
CREATE OR REPLACE FUNCTION is_current_user_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users WHERE user_id = auth.uid()
  );
END;
$$;

-- Function to add an admin (can only be called from server-side with service role)
CREATE OR REPLACE FUNCTION add_admin(user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO admin_users (user_id) VALUES (user_id)
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

-- Function to remove an admin (can only be called from server-side with service role)
CREATE OR REPLACE FUNCTION remove_admin(user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM admin_users WHERE user_id = user_id;
END;
$$;

-- Create triggers to automatically update the 'updated_at' column
CREATE TRIGGER update_user_progress_updated_at
    BEFORE UPDATE ON user_progress
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_roadmap_sections_updated_at
    BEFORE UPDATE ON roadmap_sections
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_resources_updated_at
    BEFORE UPDATE ON learning_resources
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_roadmaps_updated_at
    BEFORE UPDATE ON roadmaps
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create RLS policies with proper security
-- For user_progress table
CREATE POLICY "Users can view their own progress" ON user_progress
  FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress" ON user_progress
  FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress" ON user_progress
  FOR UPDATE TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own progress" ON user_progress
  FOR DELETE TO authenticated
    USING (auth.uid() = user_id);

-- For roadmaps table
CREATE POLICY "Anyone can read published roadmaps" ON roadmaps
  FOR SELECT TO authenticated, anon
    USING (published = TRUE);

CREATE POLICY "Admin users can manage roadmaps" ON roadmaps
  FOR ALL TO authenticated
    USING (
      EXISTS (
        SELECT 1 FROM admin_users WHERE user_id = auth.uid()
      )
    )
    WITH CHECK (
      EXISTS (
        SELECT 1 FROM admin_users WHERE user_id = auth.uid()
      )
    );

-- For roadmap_sections table
CREATE POLICY "Anyone can read roadmap sections" ON roadmap_sections
  FOR SELECT TO authenticated, anon
    USING (TRUE);

CREATE POLICY "Admin users can manage roadmap sections" ON roadmap_sections
  FOR ALL TO authenticated
    USING (
      EXISTS (
        SELECT 1 FROM admin_users WHERE user_id = auth.uid()
      )
    )
    WITH CHECK (
      EXISTS (
        SELECT 1 FROM admin_users WHERE user_id = auth.uid()
      )
    );

-- For learning_resources table
CREATE POLICY "Anyone can read learning resources" ON learning_resources
  FOR SELECT TO authenticated, anon
    USING (TRUE);

CREATE POLICY "Admin users can manage learning resources" ON learning_resources
  FOR ALL TO authenticated
    USING (
      EXISTS (
        SELECT 1 FROM admin_users WHERE user_id = auth.uid()
      )
    )
    WITH CHECK (
      EXISTS (
        SELECT 1 FROM admin_users WHERE user_id = auth.uid()
      )
    );

-- For admin_users table
CREATE POLICY "Allow service role to manage admin users" ON admin_users
  FOR ALL TO service_role
    USING (TRUE);

CREATE POLICY "Allow users to check their own admin status" ON admin_users
  FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION update_user_topic_progress(UUID, UUID, BOOLEAN, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION is_current_user_admin() TO service_role, authenticated;
GRANT EXECUTE ON FUNCTION add_admin(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION remove_admin(UUID) TO service_role;

-- Add unique constraint to user_progress table
ALTER TABLE user_progress
ADD CONSTRAINT user_progress_user_id_topic_id_roadmap_type_unique
UNIQUE (user_id, topic_id, roadmap_type);

-- Add foreign key constraint to roadmap_sections table
ALTER TABLE roadmap_sections
ADD CONSTRAINT roadmap_sections_roadmap_id_fkey
FOREIGN KEY (roadmap_id) REFERENCES roadmaps(id) ON DELETE CASCADE;

-- Insert sample data for frontend roadmap
DO $$
DECLARE
  frontend_roadmap_id UUID;
  html_css_section_id UUID;
  js_section_id UUID;
  frameworks_section_id UUID;
  tools_section_id UUID;
BEGIN
  -- Insert the roadmap and get its ID
  INSERT INTO roadmaps (title, subtitle, slug, category, difficulty, published, introduction_title, introduction_content, required_skills, technologies_to_learn)
  VALUES
    ('Frontend Developer', 'Master the skills needed to become a Frontend Developer', 'frontend', 'frontend', 'beginner', true, 'Introduction to Frontend Development', ARRAY['Frontend development involves building the user interface and user experience of websites and applications.', 'This roadmap will guide you through the essential technologies and concepts needed to become a proficient frontend developer.'], ARRAY['Basic computer literacy', 'Understanding of web browsers'], ARRAY['HTML', 'CSS', 'JavaScript', 'React'])
  RETURNING id INTO frontend_roadmap_id;

  -- Insert sections and get their IDs
  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (frontend_roadmap_id, 'HTML & CSS', 'The foundation of web development', 1)
  RETURNING id INTO html_css_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (frontend_roadmap_id, 'JavaScript', 'Programming language of the web', 2)
  RETURNING id INTO js_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (frontend_roadmap_id, 'Frontend Frameworks', 'Popular frameworks to build modern applications', 3)
  RETURNING id INTO frameworks_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (frontend_roadmap_id, 'Tools & Practices', 'Essential tools and practices for modern development', 4)
  RETURNING id INTO tools_section_id;

  -- Insert learning resources for HTML & CSS
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, mdn_url, position, difficulty_level)
  VALUES
    (html_css_section_id, 'HTML Basics', 'https://www.youtube.com/watch?v=kUMe1FH4CHE', 'https://developer.mozilla.org/en-US/docs/Web/HTML', 'https://developer.mozilla.org/en-US/docs/Learn/HTML/Introduction_to_HTML', 1, 'beginner'),
    (html_css_section_id, 'CSS Basics', 'https://www.youtube.com/watch?v=OXGznpKZ_sA', 'https://developer.mozilla.org/en-US/docs/Web/CSS', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/First_steps', 2, 'beginner'),
    (html_css_section_id, 'Flexbox', 'https://www.youtube.com/watch?v=H1lREysgdgc', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Flexible_Box_Layout', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Flexbox', 3, 'intermediate'),
    (html_css_section_id, 'CSS Grid', 'https://www.youtube.com/watch?v=EFafSY9fJVE', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Grid_Layout', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Grids', 4, 'intermediate'),
    (html_css_section_id, 'Responsive Design', 'https://www.youtube.com/watch?v=yU7jJ3NbPdA', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Media_Queries', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design', 5, 'intermediate'),
    (html_css_section_id, 'CSS Frameworks', 'https://www.youtube.com/watch?v=QLWMc6VdJ8E', 'https://getbootstrap.com/', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/Practical_positioning_examples', 6, 'intermediate'),
    (html_css_section_id, 'CSS Preprocessors', 'https://www.youtube.com/watch?v=RVNVeuHi53I', 'https://sass-lang.com/guide', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Understanding_client-side_tools/Introducing_complete_toolchain', 7, 'intermediate');

  -- Insert learning resources for JavaScript
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, mdn_url, position, difficulty_level)
  VALUES
    (js_section_id, 'JavaScript Basics', 'https://www.youtube.com/watch?v=W6NZfCO5SIk', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/First_steps', 1, 'beginner'),
    (js_section_id, 'DOM Manipulation', 'https://www.youtube.com/watch?v=3-9fnjzmZ-M', 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model', 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Client-side_web_APIs/Manipulating_documents', 2, 'intermediate'),
    (js_section_id, 'ES6+ Features', 'https://www.youtube.com/watch?v=tpnm55Hh308', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/New_in_JavaScript', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions', 3, 'intermediate'),
    (js_section_id, 'Async Programming', 'https://www.youtube.com/watch?v=vn3tm0quoqE', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncFunction', 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous', 4, 'intermediate'),
    (js_section_id, 'Modules', 'https://www.youtube.com/watch?v=OjJ7XgWpYS0', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules', 5, 'intermediate'),
    (js_section_id, 'Testing', 'https://www.youtube.com/watch?v=r9HdJ8P6GQI', 'https://jestjs.io/', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Cross_browser_testing/Your_own_automation_environment', 6, 'advanced');

  -- Insert learning resources for Frontend Frameworks
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, mdn_url, position, difficulty_level)
  VALUES
    (frameworks_section_id, 'React', 'https://www.youtube.com/watch?v=Ke90Tje7VS0', 'https://react.dev/', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Client-side_JavaScript_frameworks/React_getting_started', 1, 'intermediate'),
    (frameworks_section_id, 'Vue.js', 'https://www.youtube.com/watch?v=FXpIoQ_rT_c', 'https://vuejs.org/', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Client-side_JavaScript_frameworks/Vue_getting_started', 2, 'intermediate'),
    (frameworks_section_id, 'Angular', 'https://www.youtube.com/watch?v=2OHbjep_WjQ', 'https://angular.io/', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Client-side_JavaScript_frameworks/Angular_getting_started', 3, 'intermediate'),
    (frameworks_section_id, 'Svelte', 'https://www.youtube.com/watch?v=3TVy6GdtNuQ', 'https://svelte.dev/', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Client-side_JavaScript_frameworks/Svelte_getting_started', 4, 'intermediate');

  -- Insert learning resources for Tools & Practices
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, mdn_url, position, difficulty_level)
  VALUES
    (tools_section_id, 'Package Managers', 'https://www.youtube.com/watch?v=1nVUfZg2dSA', 'https://docs.npmjs.com/', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Understanding_client-side_tools/Package_management', 1, 'beginner'),
    (tools_section_id, 'Bundlers', 'https://www.youtube.com/watch?v=6Z4p-qjnCKM', 'https://webpack.js.org/concepts/', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Understanding_client-side_tools/Build_tools', 2, 'intermediate'),
    (tools_section_id, 'Version Control (Git)', 'https://www.youtube.com/watch?v=HVsySz-h9r4', 'https://git-scm.com/doc', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/GitGithub', 3, 'beginner'),
    (tools_section_id, 'Linting & Formatting', 'https://www.youtube.com/watch?v=6YfBA7BSMFA', 'https://eslint.org/docs/latest/', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Understanding_client-side_tools/Introducing_complete_toolchain', 4, 'intermediate'),
    (tools_section_id, 'Deployment', 'https://www.youtube.com/watch?v=VL7z46MvGOk', 'https://pages.github.com/', 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Client-side_JavaScript_frameworks/Deployment', 5, 'intermediate');
END $$;

-- Insert sample data for backend roadmap
DO $$
DECLARE
  backend_roadmap_id UUID;
  backend_section_id UUID;
  api_section_id UUID;
  databases_section_id UUID;
  devops_section_id UUID;
  languages_section_id UUID;
BEGIN
  -- Insert the roadmap and get its ID
  INSERT INTO roadmaps (title, subtitle, slug, category, difficulty, published, introduction_title, introduction_content, required_skills, technologies_to_learn)
  VALUES
    ('Backend Developer', 'Master the skills needed to become a Backend Developer', 'backend', 'backend', 'beginner', true, 'Introduction to Backend Development', ARRAY['Backend development involves building the server-side logic, databases, and application architecture.', 'This roadmap will guide you through the essential technologies and concepts needed to become a proficient backend developer.'], ARRAY['Basic programming knowledge', 'Understanding of databases'], ARRAY['Node.js', 'Python', 'Java', 'Databases', 'APIs'])
  RETURNING id INTO backend_roadmap_id;

  -- Insert sections and get their IDs
  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (backend_roadmap_id, 'Backend Languages', 'Programming languages for server-side development', 1)
  RETURNING id INTO languages_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (backend_roadmap_id, 'API Development', 'Building and managing APIs', 2)
  RETURNING id INTO api_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (backend_roadmap_id, 'Databases', 'Data storage and retrieval systems', 3)
  RETURNING id INTO databases_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (backend_roadmap_id, 'DevOps & Deployment', 'Deployment and operational practices', 4)
  RETURNING id INTO devops_section_id;

  -- Insert learning resources for Backend Languages
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (languages_section_id, 'Node.js Basics', 'https://www.youtube.com/watch?v=TlB_eWDSMt4', 'https://nodejs.org/en/docs/', 1, 'beginner'),
    (languages_section_id, 'Python for Backend', 'https://www.youtube.com/watch?v=tmYafFZ-Plc', 'https://docs.python.org/', 2, 'beginner'),
    (languages_section_id, 'Java Spring Boot', 'https://www.youtube.com/watch?v=9SGDpanrc8U', 'https://spring.io/projects/spring-boot', 3, 'intermediate'),
    (languages_section_id, 'C# and .NET', 'https://www.youtube.com/watch?v=2Y4e7vC-B20', 'https://docs.microsoft.com/en-us/dotnet/', 4, 'intermediate');

  -- Insert learning resources for API Development
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (api_section_id, 'REST API Design', 'https://www.youtube.com/watch?v=2gfT9y5ZF3k', 'https://restfulapi.net/', 1, 'beginner'),
    (api_section_id, 'GraphQL', 'https://www.youtube.com/watch?v=I6ypD7qv3Z8', 'https://graphql.org/learn/', 2, 'intermediate'),
    (api_section_id, 'API Security', 'https://www.youtube.com/watch?v=ncJ3F8cNS6Q', 'https://owasp.org/www-project-api-security/', 3, 'advanced'),
    (api_section_id, 'Microservices', 'https://www.youtube.com/watch?v=654egSoj8EI', 'https://microservices.io/', 4, 'advanced');

  -- Insert learning resources for Databases
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (databases_section_id, 'SQL Basics', 'https://www.youtube.com/watch?v=HXV3zeQKqGY', 'https://www.postgresql.org/docs/', 1, 'beginner'),
    (databases_section_id, 'PostgreSQL', 'https://www.youtube.com/watch?v=qw--VYLpxGs', 'https://www.postgresql.org/docs/', 2, 'intermediate'),
    (databases_section_id, 'MongoDB', 'https://www.youtube.com/watch?v=9OPP_1qh7eA', 'https://docs.mongodb.com/', 3, 'intermediate'),
    (databases_section_id, 'Redis', 'https://www.youtube.com/watch?v=Hbt56gFj998', 'https://redis.io/documentation', 4, 'intermediate');

  -- Insert learning resources for DevOps & Deployment
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (devops_section_id, 'Docker', 'https://www.youtube.com/watch?v=fqMOX6JJhGo', 'https://docs.docker.com/', 1, 'intermediate'),
    (devops_section_id, 'Kubernetes', 'https://www.youtube.com/watch?v=X48VuDVv0do', 'https://kubernetes.io/docs/', 2, 'advanced'),
    (devops_section_id, 'CI/CD Pipelines', 'https://www.youtube.com/watch?v=2C5U4Sk8J74', 'https://docs.gitlab.com/ee/ci/', 3, 'intermediate'),
    (devops_section_id, 'AWS Basics', 'https://www.youtube.com/watch?v=ulprqHHWlng', 'https://aws.amazon.com/getting-started/', 4, 'intermediate');
END $$;

-- Insert sample data for devops roadmap
DO $$
DECLARE
  devops_roadmap_id UUID;
  linux_section_id UUID;
  ci_cd_section_id UUID;
  containerization_section_id UUID;
  cloud_section_id UUID;
BEGIN
  -- Insert the roadmap and get its ID
  INSERT INTO roadmaps (title, subtitle, slug, category, difficulty, published, introduction_title, introduction_content, required_skills, technologies_to_learn)
  VALUES
    ('DevOps Engineer', 'Master the skills needed to become a DevOps Engineer', 'devops', 'devops', 'intermediate', true, 'Introduction to DevOps', ARRAY['DevOps is a set of practices that combines software development and IT operations.', 'This roadmap will guide you through the essential tools and practices needed to become a proficient DevOps engineer.'], ARRAY['Basic Linux knowledge', 'Understanding of software development'], ARRAY['Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Azure', 'Monitoring'])
  RETURNING id INTO devops_roadmap_id;

  -- Insert sections and get their IDs
  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (devops_roadmap_id, 'Linux & Command Line', 'Essential Linux skills for DevOps', 1)
  RETURNING id INTO linux_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (devops_roadmap_id, 'CI/CD Pipelines', 'Continuous Integration and Deployment', 2)
  RETURNING id INTO ci_cd_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (devops_roadmap_id, 'Containerization & Orchestration', 'Container technologies and orchestration', 3)
  RETURNING id INTO containerization_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (devops_roadmap_id, 'Cloud Platforms', 'Cloud infrastructure and services', 4)
  RETURNING id INTO cloud_section_id;

  -- Insert learning resources for Linux & Command Line
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (linux_section_id, 'Linux Command Line Basics', 'https://www.youtube.com/watch?v=Z5VnN6_0bYk', 'https://linux.die.net/', 1, 'beginner'),
    (linux_section_id, 'Shell Scripting', 'https://www.youtube.com/watch?v=ekT2dxJYm4M', 'https://www.gnu.org/software/bash/manual/', 2, 'intermediate'),
    (linux_section_id, 'System Administration', 'https://www.youtube.com/watch?v=saLdqw5P8UY', 'https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/', 3, 'intermediate');

  -- Insert learning resources for CI/CD Pipelines
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (ci_cd_section_id, 'Jenkins', 'https://www.youtube.com/watch?v=3a8pVxyvcqU', 'https://www.jenkins.io/doc/', 1, 'intermediate'),
    (ci_cd_section_id, 'GitLab CI/CD', 'https://www.youtube.com/watch?v=8BsZYd50AGo', 'https://docs.gitlab.com/ee/ci/', 2, 'intermediate'),
    (ci_cd_section_id, 'GitHub Actions', 'https://www.youtube.com/watch?v=R8_ve61FKQQ', 'https://docs.github.com/en/actions', 3, 'intermediate');

  -- Insert learning resources for Containerization & Orchestration
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (containerization_section_id, 'Docker', 'https://www.youtube.com/watch?v=fqMOX6JJhGo', 'https://docs.docker.com/', 1, 'intermediate'),
    (containerization_section_id, 'Kubernetes', 'https://www.youtube.com/watch?v=X48VuDVv0do', 'https://kubernetes.io/docs/', 2, 'advanced'),
    (containerization_section_id, 'Docker Compose', 'https://www.youtube.com/watch?v=QzF1d0vQ_8w', 'https://docs.docker.com/compose/', 3, 'intermediate');

  -- Insert learning resources for Cloud Platforms
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (cloud_section_id, 'AWS Fundamentals', 'https://www.youtube.com/watch?v=ulprqHHWlng', 'https://aws.amazon.com/getting-started/', 1, 'intermediate'),
    (cloud_section_id, 'Azure Fundamentals', 'https://www.youtube.com/watch?v=N89aV0Q3w8o', 'https://docs.microsoft.com/en-us/azure/', 2, 'intermediate'),
    (cloud_section_id, 'Google Cloud Platform', 'https://www.youtube.com/watch?v=7gG2ax9_APM', 'https://cloud.google.com/docs', 3, 'intermediate');
END $$;

-- Insert sample data for mobile roadmap
DO $$
DECLARE
  mobile_roadmap_id UUID;
  native_section_id UUID;
  cross_platform_section_id UUID;
  tools_section_id UUID;
  deployment_section_id UUID;
BEGIN
  -- Insert the roadmap and get its ID
  INSERT INTO roadmaps (title, subtitle, slug, category, difficulty, published, introduction_title, introduction_content, required_skills, technologies_to_learn)
  VALUES
    ('Mobile Developer', 'Master the skills needed to become a Mobile Developer', 'mobile', 'mobile', 'beginner', true, 'Introduction to Mobile Development', ARRAY['Mobile development involves creating applications for smartphones and tablets.', 'This roadmap will guide you through the essential technologies and frameworks needed to become a proficient mobile developer.'], ARRAY['Basic programming knowledge', 'Understanding of UI/UX concepts'], ARRAY['React Native', 'Flutter', 'Swift', 'Kotlin', 'iOS', 'Android'])
  RETURNING id INTO mobile_roadmap_id;

  -- Insert sections and get their IDs
  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (mobile_roadmap_id, 'Native Development', 'Platform-specific mobile development', 1)
  RETURNING id INTO native_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (mobile_roadmap_id, 'Cross-Platform Development', 'Frameworks for multi-platform apps', 2)
  RETURNING id INTO cross_platform_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (mobile_roadmap_id, 'Tools & Testing', 'Development tools and testing practices', 3)
  RETURNING id INTO tools_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (mobile_roadmap_id, 'Deployment & Distribution', 'Publishing and managing mobile apps', 4)
  RETURNING id INTO deployment_section_id;

  -- Insert learning resources for Native Development
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (native_section_id, 'iOS Development with Swift', 'https://www.youtube.com/watch?v=CGIwR3HMYMM', 'https://developer.apple.com/swift/', 1, 'intermediate'),
    (native_section_id, 'Android Development with Kotlin', 'https://www.youtube.com/watch?v=Hx_4uEaTqB4', 'https://developer.android.com/kotlin', 2, 'intermediate'),
    (native_section_id, 'Xcode Essentials', 'https://www.youtube.com/watch?v=5Yx8j8Z0L4w', 'https://developer.apple.com/xcode/', 3, 'beginner'),
    (native_section_id, 'Android Studio', 'https://www.youtube.com/watch?v=4T2EjB2QvX4', 'https://developer.android.com/studio', 4, 'beginner');

  -- Insert learning resources for Cross-Platform Development
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (cross_platform_section_id, 'React Native', 'https://www.youtube.com/watch?v=0-S5Hk7E3c8', 'https://reactnative.dev/', 1, 'intermediate'),
    (cross_platform_section_id, 'Flutter', 'https://www.youtube.com/watch?v=VPvVD8t02U8', 'https://flutter.dev/', 2, 'intermediate'),
    (cross_platform_section_id, 'Ionic', 'https://www.youtube.com/watch?v=JfEBQdCEeC4', 'https://ionicframework.com/', 3, 'intermediate'),
    (cross_platform_section_id, 'Xamarin', 'https://www.youtube.com/watch?v=5cC5DvctT7U', 'https://dotnet.microsoft.com/apps/xamarin', 4, 'advanced');

  -- Insert learning resources for Tools & Testing
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (tools_section_id, 'Mobile Testing', 'https://www.youtube.com/watch?v=2lLd2Hc0z98', 'https://developer.android.com/training/testing', 1, 'intermediate'),
    (tools_section_id, 'Mobile Debugging', 'https://www.youtube.com/watch?v=8rD1KJaa6c', 'https://developer.apple.com/documentation/xcode/diagnosing_issues', 2, 'intermediate'),
    (tools_section_id, 'Firebase for Mobile', 'https://www.youtube.com/watch?v=9kRgVxULbag', 'https://firebase.google.com/docs', 3, 'intermediate');

  -- Insert learning resources for Deployment & Distribution
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (deployment_section_id, 'App Store Publishing', 'https://www.youtube.com/watch?v=8L272649YD0', 'https://developer.apple.com/app-store/', 1, 'intermediate'),
    (deployment_section_id, 'Google Play Publishing', 'https://www.youtube.com/watch?v=QHcQBLb17ZU', 'https://play.google.com/console/about', 2, 'intermediate'),
    (deployment_section_id, 'Mobile Analytics', 'https://www.youtube.com/watch?v=1Hh82fg3f5w', 'https://firebase.google.com/docs/analytics', 3, 'intermediate');
END $$;

-- Insert sample data for fullstack roadmap
DO $$
DECLARE
  fullstack_roadmap_id UUID;
  frontend_section_id UUID;
  backend_section_id UUID;
  database_section_id UUID;
  deployment_section_id UUID;
BEGIN
  -- Insert the roadmap and get its ID
  INSERT INTO roadmaps (title, subtitle, slug, category, difficulty, published, introduction_title, introduction_content, required_skills, technologies_to_learn)
  VALUES
    ('Full Stack Developer', 'Master the skills needed to become a Full Stack Developer', 'fullstack', 'fullstack', 'intermediate', true, 'Introduction to Full Stack Development', ARRAY['Full stack development involves building both the frontend and backend of web applications.', 'This roadmap will guide you through the essential technologies and frameworks needed to become a proficient full stack developer.'], ARRAY['Basic programming knowledge', 'Understanding of web technologies'], ARRAY['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL'])
  RETURNING id INTO fullstack_roadmap_id;

  -- Insert sections and get their IDs
  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (fullstack_roadmap_id, 'Frontend Development', 'Client-side technologies and frameworks', 1)
  RETURNING id INTO frontend_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (fullstack_roadmap_id, 'Backend Development', 'Server-side technologies and frameworks', 2)
  RETURNING id INTO backend_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (fullstack_roadmap_id, 'Database Management', 'Data storage and retrieval systems', 3)
  RETURNING id INTO database_section_id;

  INSERT INTO roadmap_sections (roadmap_id, title, description, position)
  VALUES
    (fullstack_roadmap_id, 'Fullstack Integration', 'Connecting frontend, backend, and database', 4)
  RETURNING id INTO deployment_section_id;

  -- Insert learning resources for Frontend Development
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (frontend_section_id, 'HTML & CSS', 'https://www.youtube.com/watch?v=qz0aGYrrlhU', 'https://developer.mozilla.org/en-US/docs/Web/HTML', 1, 'beginner'),
    (frontend_section_id, 'JavaScript', 'https://www.youtube.com/watch?v=PkZNo7MFNFg', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', 2, 'beginner'),
    (frontend_section_id, 'React', 'https://www.youtube.com/watch?v=Ke90Tje7VS0', 'https://react.dev/', 3, 'intermediate'),
    (frontend_section_id, 'State Management', 'https://www.youtube.com/watch?v=ZmNJvVr7bEc', 'https://redux.js.org/', 4, 'intermediate');

  -- Insert learning resources for Backend Development
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (backend_section_id, 'Node.js', 'https://www.youtube.com/watch?v=TlB_eWDSMt4', 'https://nodejs.org/en/docs/', 1, 'intermediate'),
    (backend_section_id, 'Express.js', 'https://www.youtube.com/watch?v=L72fhGm1tfE', 'https://expressjs.com/', 2, 'intermediate'),
    (backend_section_id, 'API Development', 'https://www.youtube.com/watch?v=2gfT9y5ZF3k', 'https://expressjs.com/en/guide/writing-middleware.html', 3, 'intermediate'),
    (backend_section_id, 'Authentication', 'https://www.youtube.com/watch?v=6b1il8KC64M', 'https://auth0.com/docs', 4, 'intermediate');

  -- Insert learning resources for Database Management
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (database_section_id, 'SQL Fundamentals', 'https://www.youtube.com/watch?v=HXV3zeQKqGY', 'https://www.postgresql.org/docs/', 1, 'beginner'),
    (database_section_id, 'MongoDB', 'https://www.youtube.com/watch?v=9OPP_1qh7eA', 'https://docs.mongodb.com/', 2, 'intermediate'),
    (database_section_id, 'Database Design', 'https://www.youtube.com/watch?v=ztHopE5Wnpc', 'https://www.postgresql.org/docs/current/ddl.html', 3, 'intermediate'),
    (database_section_id, 'ORM Tools', 'https://www.youtube.com/watch?v=27u7rOZ7D-A', 'https://sequelize.org/', 4, 'intermediate');

  -- Insert learning resources for Fullstack Integration
  INSERT INTO learning_resources (section_id, title, youtube_url, documentation_url, position, difficulty_level)
  VALUES
    (deployment_section_id, 'REST APIs', 'https://www.youtube.com/watch?v=8bWdDYR6ndc', 'https://restfulapi.net/', 1, 'intermediate'),
    (deployment_section_id, 'GraphQL', 'https://www.youtube.com/watch?v=I6ypD7qv3Z8', 'https://graphql.org/learn/', 2, 'advanced'),
    (deployment_section_id, 'Deployment', 'https://www.youtube.com/watch?v=VL7z46MvGOk', 'https://vercel.com/docs', 3, 'intermediate'),
    (deployment_section_id, 'Fullstack Project', 'https://www.youtube.com/watch?v=JvqUBJEYK9c', 'https://nextjs.org/docs', 4, 'advanced');
END $$;
