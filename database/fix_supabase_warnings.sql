-- SQL script to fix Supabase security warnings
-- Run these commands in your Supabase SQL Editor

-- 1. Fix function_search_path_mutable warnings by setting search_path for functions

-- Fix update_updated_at_column function by setting search_path
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    -- Set search_path to prevent security issues
    NEW.updated_at = TIMEZONE('utc'::TEXT, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql' SET search_path = 'public';

-- Fix update_user_topic_progress function by setting search_path
CREATE OR REPLACE FUNCTION update_user_topic_progress(p_user_id UUID, p_topic_id UUID, p_completed BOOLEAN, p_roadmap_type TEXT DEFAULT 'frontend')
RETURNS VOID AS $$
BEGIN
    -- Set search_path to prevent security issues
    INSERT INTO user_progress (user_id, topic_id, completed, roadmap_type)
    VALUES (p_user_id, p_topic_id, p_completed, p_roadmap_type)
    ON CONFLICT (user_id, topic_id, roadmap_type)
    DO UPDATE SET
        completed = EXCLUDED.completed,
        updated_at = TIMEZONE('utc'::TEXT, NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public';

-- Create or fix update_roadmap_configurations_updated_at_column function if it exists
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM pg_proc 
        WHERE proname = 'update_roadmap_configurations_updated_at_column'
    ) THEN
        DROP FUNCTION IF EXISTS update_roadmap_configurations_updated_at_column();
    END IF;
END $$;

CREATE OR REPLACE FUNCTION update_roadmap_configurations_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    -- Set search_path to prevent security issues
    NEW.updated_at = TIMEZONE('utc'::TEXT, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql' SET search_path = 'public';

-- 2. Fix overly permissive RLS policies for learning_resources, roadmap_sections, and roadmaps tables

-- Fix overly permissive RLS policies for learning_resources table
DROP POLICY IF EXISTS "Authenticated users can manage learning resources" ON public.learning_resources;

-- Create more restrictive policies for learning_resources table
CREATE POLICY "Admin users can manage learning resources" ON public.learning_resources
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

-- Allow authenticated users to read learning resources
CREATE POLICY "Authenticated users can read learning resources" ON public.learning_resources
  FOR SELECT TO authenticated
    USING (TRUE);

-- Allow anon users to read published learning resources
CREATE POLICY "Anon users can read learning resources" ON public.learning_resources
  FOR SELECT TO anon
    USING (TRUE);

-- Fix overly permissive RLS policies for roadmap_sections table
DROP POLICY IF EXISTS "Authenticated users can manage roadmap sections" ON public.roadmap_sections;

-- Create more restrictive policies for roadmap_sections table
CREATE POLICY "Admin users can manage roadmap sections" ON public.roadmap_sections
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

-- Allow authenticated users to read roadmap sections
CREATE POLICY "Authenticated users can read roadmap sections" ON public.roadmap_sections
  FOR SELECT TO authenticated
    USING (TRUE);

-- Allow anon users to read roadmap sections
CREATE POLICY "Anon users can read roadmap sections" ON public.roadmap_sections
  FOR SELECT TO anon
    USING (TRUE);

-- Fix overly permissive RLS policies for roadmaps table
DROP POLICY IF EXISTS "Authenticated users can manage roadmaps" ON public.roadmaps;

-- Create more restrictive policies for roadmaps table
CREATE POLICY "Admin users can manage roadmaps" ON public.roadmaps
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

-- Allow authenticated users to read published roadmaps
CREATE POLICY "Authenticated users can read published roadmaps" ON public.roadmaps
  FOR SELECT TO authenticated
    USING (published = TRUE);

-- Allow anon users to read published roadmaps
CREATE POLICY "Anon users can read published roadmaps" ON public.roadmaps
  FOR SELECT TO anon
    USING (published = TRUE);

-- Note: For the "Leaked Password Protection Disabled" warning, 
-- you need to enable this in your Supabase dashboard:
-- 1. Go to your Supabase Dashboard
-- 2. Navigate to Authentication → Settings
-- 3. Find the "Password Restrictions" section
-- 4. Enable "Check if password has been pwned using HaveIBeenPwned"
-- 5. Save the settings