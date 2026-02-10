-- Add indexes to improve query performance for learning_resources table
-- These indexes will help with faster lookups when fetching resources by section
CREATE INDEX IF NOT EXISTS idx_learning_resources_section_id ON learning_resources(section_id);

-- Add a constraint to ensure difficulty_level values are valid
-- This is already handled by the CHECK constraint in the original schema
-- But we're documenting it here for completeness
ALTER TABLE learning_resources 
ADD CONSTRAINT chk_difficulty_level 
CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced'));

-- Optional: Add a description field to learning_resources table if needed in the future
-- ALTER TABLE learning_resources ADD COLUMN IF NOT EXISTS description TEXT;

-- Update the RLS policy to ensure admins can update resources as well
-- This is already handled in the original schema, but confirming the policy is in place
DROP POLICY IF EXISTS "Admin users can manage learning resources" ON learning_resources;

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