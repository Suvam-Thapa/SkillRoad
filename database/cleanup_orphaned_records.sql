-- Function to clean up orphaned user_progress records
-- This function removes user_progress records that reference non-existent learning_resources
CREATE OR REPLACE FUNCTION cleanup_orphaned_user_progress_records()
RETURNS TABLE(deleted_count INT)
AS $$
DECLARE
  deleted_count_var INT;
BEGIN
  -- Delete user_progress records that reference non-existent learning_resources
  DELETE FROM user_progress 
  WHERE topic_id NOT IN (SELECT id FROM learning_resources)
  AND topic_id IN (SELECT DISTINCT id FROM learning_resources);
  
  GET DIAGNOSTICS deleted_count_var = ROW_COUNT;
  
  RETURN QUERY SELECT deleted_count_var;
END;
$$ LANGUAGE plpgsql;

-- Execute the function to clean up any existing orphaned records
SELECT cleanup_orphaned_user_progress_records();