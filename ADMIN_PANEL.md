# SkillRoad Admin Panel Documentation

## Overview

The SkillRoad Admin Panel provides a comprehensive management interface for administrators to manage roadmaps, sections, and learning resources. It's built with React, TypeScript, and Supabase, featuring role-based access control and a modern UI with Everforest theming.

## Features

### 1. Admin Dashboard (`/admin`)
- **Statistics Overview**: Shows active roadmaps count and project ideas count
- **Quick Actions**: Navigation cards to all admin management pages
- **Admin-only Access**: Protected by `AdminRoute` component

### 2. Manage Roadmaps (`/admin/manage-roadmaps`)
- **List all roadmaps** with search and category filtering
- **Display**: Title, category, skills/nodes count, publish status
- **Actions per roadmap**:
  - Toggle publish status (published/unpublished)
  - Edit roadmap (navigate to edit page)
  - Manage nodes/sections (navigate to ManageNodesPage)
  - Delete roadmap (with cascade deletion of sections & resources)
- **Real-time stats**: Fetches skills count per roadmap via Supabase queries

### 3. Add New Roadmap (`/admin/add-roadmap`)
- **Comprehensive form** with all roadmap fields:
  - Title (required) + auto-generated slug
  - Category (dropdown with 30+ options)
  - Difficulty (beginner/intermediate/advanced)
  - Published checkbox
  - Subtitle
  - Introduction title & content
  - Required skills (add/remove tags)
  - Technologies to learn (add/remove tags)
  - Project suggestions (JSONB)
- **Validation**: Required fields, slug uniqueness
- **Auto-slug generation** from title (editable)

### 4. Edit Roadmap (`/admin/edit-roadmap/:id`)
- **Pre-populated form** with existing roadmap data
- **Same fields** as Add New Roadmap
- **Update operation** via Supabase `.update()`

### 5. Manage Nodes/Sections (`/admin/manage-nodes/:id`)
- **Two-level hierarchy**: Sections → Learning Resources
- **Sections management**:
  - Add new section (title, auto-position)
  - Delete section (cascades to resources)
  - Expand/collapse accordion UI
- **Learning Resources management per section**:
  - Add resource: title, YouTube URL, documentation URL, MDN URL, difficulty
  - Edit existing resource (inline form)
  - Delete resource
  - Position ordering
- **Real-time updates**: Refresh counter triggers re-fetch

## Architecture

### Route Protection (`App.tsx`)

```typescript
// ProtectedRoute - requires authentication
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) { window.location.href = '/login'; return null; }
  return <>{children}</>;
};

// AdminRoute - requires authentication + admin role
const AdminRoute = ({ children }) => {
  const { user, isAdmin, adminStatusChecked } = useAuth();
  if (!user) { window.location.href = '/login'; return null; }
  if (!adminStatusChecked) return <div>Loading...</div>;
  if (!isAdmin) { window.location.href = '/'; return null; }
  return <>{children}</>;
};
```

### Admin Navigation (`Header.tsx`)

Admin link appears in header only when:
- `adminStatusChecked === true` AND `isAdmin === true`

```tsx
{adminStatusChecked && isAdmin && (
  <Link to="/admin" className="...">Admin Panel</Link>
)}
```

### Authentication Flow (`AuthContext.tsx`)

```typescript
// On auth state change:
const isUserAdmin = await checkIsAdmin(); // Queries admin_users table
setIsAdmin(isUserAdmin);
setAdminStatusChecked(true);
```

### Admin Service (`lib/adminService.ts`)

```typescript
export const getAdminStats = async () => {
  // Fetches:
  // - roadmapCount from roadmaps table
  // - projectCount (simulated, returns 0)
  // Returns: { roadmapCount, projectCount }
};
```

### Admin Management (`lib/adminManagement.ts`)

Server-side functions (require service role key):
- `makeUserAdmin(email)` - Add user to admin_users table
- `removeAdminStatus(email)` - Remove user from admin_users table

## Database Schema (Admin-Relevant Tables)

### `admin_users`
```sql
CREATE TABLE admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```
- RLS: Service role full access; users can check own status
- Functions: `is_current_user_admin()`, `add_admin()`, `remove_admin()`

### `roadmaps`
```sql
CREATE TABLE roadmaps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('beginner','intermediate','advanced')),
  prerequisites TEXT[],
  published BOOLEAN DEFAULT FALSE,
  position INTEGER DEFAULT 0,
  subtitle TEXT,
  introduction_title TEXT,
  introduction_content TEXT[],
  required_skills TEXT[],
  technologies_to_learn TEXT[],
  project_suggestions JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```
- RLS: Public read published; admin full CRUD
- Trigger: `update_roadmaps_updated_at`

### `roadmap_sections`
```sql
CREATE TABLE roadmap_sections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  roadmap_id UUID REFERENCES roadmaps(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  position INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```
- RLS: Public read; admin full CRUD

### `learning_resources`
```sql
CREATE TABLE learning_resources (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  section_id UUID REFERENCES roadmap_sections(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  youtube_url TEXT,
  documentation_url TEXT,
  mdn_url TEXT,
  practice_url TEXT,
  position INTEGER NOT NULL,
  difficulty_level TEXT CHECK (difficulty_level IN ('beginner','intermediate','advanced')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```
- RLS: Public read; admin full CRUD

## Admin Operations

### Adding an Admin User

**Method 1: SQL (Direct)**
```sql
-- 1. Find user ID
SELECT id, email FROM auth.users WHERE email = 'admin@example.com';

-- 2. Add to admin_users
INSERT INTO admin_users (user_id) VALUES ('USER_ID_HERE');
```

**Method 2: Server-Side Function** (Recommended)
```typescript
// In your backend/serverless function
import { makeUserAdmin } from './lib/adminManagement';
await makeUserAdmin('admin@example.com');
```

### Managing Roadmaps

**Create:**
```typescript
const { error } = await supabase
  .from('roadmaps')
  .insert([{
    title: 'New Roadmap',
    slug: 'new-roadmap',
    category: 'frontend',
    difficulty: 'beginner',
    published: true,
    // ... other fields
  }]);
```

**Update:**
```typescript
const { error } = await supabase
  .from('roadmaps')
  .update({ title: 'Updated Title', published: false })
  .eq('id', roadmapId);
```

**Delete (Cascade):**
```typescript
// 1. Get sections
const { data: sections } = await supabase
  .from('roadmap_sections')
  .select('id')
  .eq('roadmap_id', roadmapId);

// 2. Delete resources
const sectionIds = sections.map(s => s.id);
await supabase.from('learning_resources').delete().in('section_id', sectionIds);

// 3. Delete sections
await supabase.from('roadmap_sections').delete().in('id', sectionIds);

// 4. Delete roadmap
await supabase.from('roadmaps').delete().eq('id', roadmapId);
```

### Managing Sections & Resources

**Add Section:**
```typescript
const { data } = await supabase
  .from('roadmap_sections')
  .insert([{ roadmap_id: roadmapId, title: 'New Section', position: sections.length }])
  .select();
```

**Add Resource:**
```typescript
const { error } = await supabase
  .from('learning_resources')
  .insert([{
    section_id: sectionId,
    title: 'Learn React',
    youtube_url: 'https://youtube.com/...',
    documentation_url: 'https://react.dev',
    mdn_url: 'https://developer.mozilla.org/...',
    difficulty_level: 'intermediate',
    position: 0
  }]);
```

## UI Components

### Theme Integration
All admin pages use Everforest CSS variables:
- `theme-bg0`, `theme-bg1`, `theme-bg2` - Backgrounds
- `theme-textfg`, `theme-textgrey1` - Text colors
- `theme-border-grey0` - Borders
- `theme-btn-blue`, `theme-btn-green`, `theme-btn-red`, `theme-btn-yellow` - Buttons

### Layout Pattern
```tsx
<div className="min-h-screen flex flex-col bg-gray-50 theme-bg0">
  <Header currentPage="admin" />
  <main className="flex-grow py-8">
    <div className="container-lg px-4">
      <div className="mx-auto max-w-6xl">
        <div className="bg-white rounded-xl shadow-md p-6 theme-bg1 theme-textfg">
          {/* Page content */}
        </div>
      </div>
    </div>
  </main>
  <Footer />
</div>
```

### Loading & Error States
```tsx
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

// In useEffect:
try {
  // fetch data
} catch (err) {
  setError(err.message);
} finally {
  setLoading(false);
}

// Render:
if (loading) return <Loading />;
if (error) return <ErrorMessage message={error} />;
```

### Session Refresh Pattern
All Supabase queries include automatic session refresh on auth errors:
```typescript
if (error && (error.message.includes('JWT expired') || error.code === '401')) {
  await supabase.auth.refreshSession();
  // Retry query
}
```

## Security Considerations

1. **Client-Side Only**: Current admin functions run in browser with user's anon key
2. **RLS Enforcement**: All mutations protected by Supabase RLS policies
3. **Admin Check**: `admin_users` table + `is_current_user_admin()` function
4. **Service Role**: Only needed for `makeUserAdmin`/`removeAdminStatus` (server-side)
5. **No Direct Auth Access**: Client cannot query `auth.users` directly

## Future Enhancements

1. **Server-Side API Endpoints**: Move admin mutations to Next.js API routes or Edge Functions
2. **Bulk Operations**: Import/export roadmaps (CSV/JSON)
3. **Version History**: Track changes to roadmaps
4. **User Management**: View/edit/delete users from admin panel
5. **Analytics Dashboard**: User progress, popular roadmaps, completion rates
6. **Content Editor**: Rich text editor for introduction content
7. **Drag-and-Drop**: Reorder sections/resources visually
8. **Preview Mode**: Preview roadmap before publishing

## Troubleshooting

### Admin Link Not Showing
- Check `isAdmin` and `adminStatusChecked` in AuthContext
- Verify user exists in `admin_users` table
- Check browser console for `checkIsAdmin` errors

### Session Expired Errors
- Automatic refresh handled in service functions
- If persistent, user should log out and back in

### RLS Policy Errors
- Verify policies exist in Supabase Dashboard → Authentication → Policies
- Check `admin_users` table has correct user_id
- Ensure user is authenticated

### Cascade Delete Issues
- Foreign keys have `ON DELETE CASCADE`
- Delete order: resources → sections → roadmap
- Check for orphaned `user_progress` records (cleanup function available)

## File Reference

| File | Purpose |
|------|---------|
| `src/components/AdminPage.tsx` | Dashboard with stats & quick actions |
| `src/components/ManageRoadmapsPage.tsx` | List, filter, publish, delete roadmaps |
| `src/components/AddNewRoadmapPage.tsx` | Create new roadmap form |
| `src/components/EditRoadmapPage.tsx` | Edit existing roadmap form |
| `src/components/ManageNodesPage.tsx` | Manage sections & resources for a roadmap |
| `src/lib/adminService.ts` | Client-side admin stats fetching |
| `src/lib/adminManagement.ts` | Server-side admin user management |
| `src/context/AuthContext.tsx` | Auth state + admin detection |
| `src/components/Header.tsx` | Conditional admin nav link |
| `src/App.tsx` | Route definitions with AdminRoute |
| `database/consolidated_schema.sql` | Complete DB schema with admin tables |