# Skillroad Database Scripts

This directory contains SQL scripts to help populate your Skillroad application with various roadmaps and learning resources.

## Available Scripts

### 1. `add_skill_based_roadmaps_corrected.sql`
Adds the following skill-based roadmaps:
- JavaScript
- Python
- React
- Node.js

Each roadmap includes sections and learning resources with:
- Title
- YouTube video links
- Documentation links
- MDN links (where applicable)
- Difficulty levels
- Positions for proper ordering

### 2. `add_more_skill_based_roadmaps.sql`
Adds the following additional skill-based roadmaps:
- Docker
- AWS
- TypeScript
- MySQL

### 3. `add_even_more_skill_based_roadmaps.sql`
Adds the following additional skill-based roadmaps:
- Kubernetes
- GraphQL
- MongoDB
- Git

### 4. `add_role_based_roadmaps.sql`
Adds the following role-based roadmaps:
- Full Stack Developer
- UI/UX Designer
- Data Scientist
- Game Developer

### 5. `add_more_role_based_roadmaps.sql`
Adds the following additional role-based roadmaps:
- Security Engineer
- AI/ML Engineer
- Blockchain Developer

### 6. `add_frontend_backend_roadmaps.sql`
Adds the following role-based roadmaps:
- Frontend Developer
- Backend Developer

### 7. `progress_tracking_fixes.sql`
Contains database functions and triggers to:
- Automatically clean up user_progress records when learning_resources are deleted
- Clean up orphaned user_progress records
- Recalculate user progress for specific roadmaps
- Get all learning resources for a roadmap with user completion status

### 8. `cleanup_orphaned_records.sql`
Contains a function to clean up any existing orphaned user_progress records that reference non-existent learning_resources.

### 9. `update_roadmap_slugs.sql`
Contains SQL commands to update roadmap slugs to ensure consistency between frontend navigation and database records.

## How to Use

### Adding New Roadmaps
1. Connect to your Supabase database using the SQL Editor
2. Copy and paste the contents of any of the `add_*_roadmaps.sql` files
3. Execute the script to add the roadmaps to your database

### Setting Up Progress Tracking Fixes
1. Run the `progress_tracking_fixes.sql` script to add the necessary functions and triggers
2. Run the `cleanup_orphaned_records.sql` script to clean up any existing orphaned records

### Notes
- The scripts use Common Table Expressions (CTEs) and the `RETURNING` clause which are supported by PostgreSQL
- All roadmaps are set to `published = true` so they will be visible to users immediately
- The difficulty levels used are: 'beginner', 'intermediate', 'advanced'
- All YouTube links are from popular educational channels
- All documentation links point to official documentation or MDN resources

## Customization
You can modify these scripts to:
- Change the difficulty levels of resources
- Update YouTube or documentation links
- Add more sections to existing roadmaps
- Create additional roadmaps by following the same pattern