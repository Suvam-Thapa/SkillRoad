# SkillRoad Database Schema

This directory contains the **single source of truth** for the SkillRoad application database schema.

## Files

- **`consolidated_schema.sql`** - Complete database schema including all tables, functions, triggers, RLS policies, indexes, and sample data.

## How to Use

### Fresh Setup (New Supabase Project)

1. Go to your Supabase Dashboard → SQL Editor
2. Copy the entire contents of `consolidated_schema.sql`
3. Paste and execute in the SQL Editor
4. This will create:
   - All tables: `roadmaps`, `roadmap_sections`, `learning_resources`, `user_progress`, `admin_users`
   - All indexes for performance
   - All Row Level Security (RLS) policies
   - All PostgreSQL functions and triggers
   - Sample data for 5 roadmaps (Frontend, Backend, DevOps, Mobile, Full Stack)

### Adding Admin Users

After creating your first user account through the app, run this in SQL Editor:

```sql
-- Find your user ID
SELECT id, email FROM auth.users WHERE email = 'your-email@example.com';

-- Add as admin (replace with actual user ID)
INSERT INTO admin_users (user_id) VALUES ('USER_ID_HERE');
```

Or use the server-side function (requires service role key):
```sql
SELECT add_admin('USER_ID_HERE');
```

### Updating Existing Database

If you have an existing database, you can run the schema incrementally. The script uses `CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, and `DROP POLICY IF EXISTS` so it's safe to re-run.

**Note:** The sample data `DO $$` blocks will fail on duplicate key if re-run. Remove or comment out the sample data sections (lines 265-608) when updating an existing database.

## Schema Overview

### Tables

| Table | Purpose |
|-------|---------|
| `roadmaps` | Main roadmap definitions (title, slug, category, difficulty, metadata) |
| `roadmap_sections` | Sections within a roadmap (ordered by position) |
| `learning_resources` | Individual learning resources (YouTube, docs, MDN, difficulty) |
| `user_progress` | User completion status per resource (topic_id references learning_resources.id) |
| `admin_users` | Maps Supabase auth users to admin role |

### Key Functions

| Function | Purpose |
|----------|---------|
| `update_updated_at_column()` | Trigger function to auto-update `updated_at` timestamp |
| `update_user_topic_progress()` | Upsert user progress (used by RPC) |
| `is_current_user_admin()` | Check if current user is admin (used in RLS policies) |
| `add_admin(user_id)` | Add admin (service role only) |
| `remove_admin(user_id)` | Remove admin (service role only) |
| `cleanup_orphaned_user_progress_records()` | Clean progress for deleted resources |

### RLS Policies

All tables have Row Level Security enabled:

- **user_progress**: Users can only CRUD their own records
- **roadmaps**: Public/anon can read published; admins can manage all
- **roadmap_sections**: Public/anon can read; admins can manage
- **learning_resources**: Public/anon can read; admins can manage
- **admin_users**: Service role manages; users can check own status

## Sample Data

The schema includes 5 complete roadmaps with sections and resources:

1. **Frontend Developer** (frontend) - 4 sections, 24 resources
2. **Backend Developer** (backend) - 4 sections, 16 resources
3. **DevOps Engineer** (devops) - 4 sections, 13 resources
4. **Mobile Developer** (mobile) - 4 sections, 15 resources
5. **Full Stack Developer** (fullstack) - 4 sections, 16 resources

Each resource includes:
- YouTube tutorial link
- Official documentation link
- MDN link (where applicable)
- Difficulty level (beginner/intermediate/advanced)
- Position ordering

## Environment Variables Required

```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_anon_key

# For server-side admin functions (adminManagement.ts):
SUPABASE_URL=your_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## Verification

After running the schema, verify in Supabase Dashboard:

1. **Table Editor** → Check all 5 tables exist with correct columns
2. **Authentication** → Policies → Verify RLS policies on each table
3. **Database** → Functions → Verify 6 functions exist
4. **Table Editor** → roadmaps → Should see 5 sample roadmaps
