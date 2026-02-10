-- Fix for progress tracking issues when learning resources are deleted
-- This script adds a trigger to automatically clean up user_progress records
-- when learning_resources are deleted

-- Create a function to clean up user_progress records when learning_resources are deleted
CREATE OR REPLACE FUNCTION cleanup_user_progress_on_resource_delete()
RETURNS TRIGGER AS $$
BEGIN
  -- Delete all user progress records associated with the deleted learning resource
  DELETE FROM user_progress 
  WHERE topic_id = OLD.id;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically clean up user_progress records when learning_resources are deleted
DROP TRIGGER IF EXISTS cleanup_user_progress_trigger ON learning_resources;
CREATE TRIGGER cleanup_user_progress_trigger
    AFTER DELETE ON learning_resources
    FOR EACH ROW
    EXECUTE FUNCTION cleanup_user_progress_on_resource_delete();

-- Also create a similar function and trigger for when roadmap_sections are deleted
-- since deleting a section will delete all its resources
CREATE OR REPLACE FUNCTION cleanup_user_progress_on_section_delete()
RETURNS TRIGGER AS $$
BEGIN
  -- Delete all user progress records associated with learning resources in the deleted section
  DELETE FROM user_progress 
  WHERE topic_id IN (
    SELECT id FROM learning_resources WHERE section_id = OLD.id
  );
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically clean up user_progress records when roadmap_sections are deleted
DROP TRIGGER IF EXISTS cleanup_user_progress_section_trigger ON roadmap_sections;
CREATE TRIGGER cleanup_user_progress_section_trigger
    AFTER DELETE ON roadmap_sections
    FOR EACH ROW
    EXECUTE FUNCTION cleanup_user_progress_on_section_delete();

-- Additionally, create a function to clean up orphaned user_progress records
-- (records pointing to non-existent learning_resources)
CREATE OR REPLACE FUNCTION cleanup_orphaned_user_progress()
RETURNS void AS $$
BEGIN
  -- Delete user_progress records that reference non-existent learning_resources
  DELETE FROM user_progress 
  WHERE topic_id NOT IN (SELECT id FROM learning_resources)
  AND topic_id IN (SELECT id FROM learning_resources); -- Only clean up topic_ids that should come from learning_resources
  
  -- Also clean up any user_progress records that reference non-existent sections
  -- (for cases where we might track section progress in the future)
END;
$$ LANGUAGE plpgsql;

-- Create a function to recalculate user progress for a specific roadmap
CREATE OR REPLACE FUNCTION recalculate_user_progress(p_user_id UUID, p_roadmap_type TEXT)
RETURNS TABLE(
  total_resources BIGINT,
  completed_resources BIGINT,
  progress_percentage NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(total.total_count, 0)::BIGINT AS total_resources,
    COALESCE(completed.completed_count, 0)::BIGINT AS completed_resources,
    CASE 
      WHEN COALESCE(total.total_count, 0) = 0 THEN 0
      ELSE ROUND((COALESCE(completed.completed_count, 0)::NUMERIC / total.total_count * 100), 2)
    END AS progress_percentage
  FROM 
    (SELECT COUNT(*) AS total_count 
     FROM learning_resources lr
     JOIN roadmap_sections rs ON lr.section_id = rs.id
     JOIN roadmaps r ON rs.roadmap_id = r.id
     WHERE r.slug = p_roadmap_type OR r.category = p_roadmap_type) total
  LEFT JOIN 
    (SELECT COUNT(*) AS completed_count
     FROM user_progress up
     JOIN learning_resources lr ON up.topic_id = lr.id
     JOIN roadmap_sections rs ON lr.section_id = rs.id
     JOIN roadmaps r ON rs.roadmap_id = r.id
     WHERE up.user_id = p_user_id 
       AND up.completed = TRUE
       AND (r.slug = p_roadmap_type OR r.category = p_roadmap_type)) completed
  ON TRUE;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get all learning resources for a roadmap (to help frontend display progress)
CREATE OR REPLACE FUNCTION get_roadmap_learning_resources(p_roadmap_slug TEXT)
RETURNS TABLE(
  section_id UUID,
  section_title TEXT,
  resource_id UUID,
  resource_title TEXT,
  resource_youtube_url TEXT,
  resource_documentation_url TEXT,
  resource_mdn_url TEXT,
  resource_practice_url TEXT,
  resource_position INTEGER,
  resource_difficulty_level TEXT,
  user_completed BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    rs.id AS section_id,
    rs.title AS section_title,
    lr.id AS resource_id,
    lr.title AS resource_title,
    lr.youtube_url,
    lr.documentation_url,
    lr.mdn_url,
    lr.practice_url,
    lr.position,
    lr.difficulty_level,
    COALESCE(up.completed, FALSE) AS user_completed
  FROM roadmap_sections rs
  JOIN roadmaps r ON rs.roadmap_id = r.id
  JOIN learning_resources lr ON lr.section_id = rs.id
  LEFT JOIN user_progress up ON up.topic_id = lr.id AND up.roadmap_type = p_roadmap_slug
  WHERE r.slug = p_roadmap_slug OR r.category = p_roadmap_slug
  ORDER BY rs.position, lr.position;
END;
$$ LANGUAGE plpgsql;