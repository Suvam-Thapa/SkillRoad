# SkillRoad - Developer Roadmap Platform

[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-purple?logo=vite)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?logo=supabase)](https://supabase.com/)
[![React Router](https://img.shields.io/badge/React_Router-7-red?logo=react-router)](https://reactrouter.com/)

A modern, interactive developer roadmap platform built with React, TypeScript, and Supabase. Features dynamic roadmaps, progress tracking, admin management, and beautiful Everforest theming.

## 🌟 Features

### For Learners
- **Interactive Roadmaps** - Visual flow diagrams (React Flow) for frontend, backend, DevOps, mobile, fullstack, and more
- **Dynamic Content** - All roadmaps loaded from Supabase database
- **Progress Tracking** - Mark topics complete, syncs to Supabase, persists across devices
- **Rich Resources** - YouTube tutorials, official docs, MDN links, practice exercises
- **Dark/Light Mode** - Beautiful Everforest theme with system preference detection
- **Responsive Design** - Works on desktop, tablet, and mobile

### For Admins
- **Admin Dashboard** - Overview stats and quick actions
- **Roadmap Management** - Create, edit, publish/unpublish, delete roadmaps
- **Section & Resource Management** - Hierarchical organization with drag-and-drop ready structure
- **Role-Based Access** - Secure admin detection via `admin_users` table
- **Cascade Operations** - Safe deletion with automatic cleanup

### Technical Highlights
- **Type-Safe** - Full TypeScript with strict mode
- **Real-time Auth** - Supabase Auth with session persistence & refresh
- **Row Level Security** - Database-level authorization
- **Optimistic UI** - Instant feedback with background sync
- **Modern Stack** - React 19, Vite 7, Tailwind 4, React Router 7

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (free tier works)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/SkillRoad.git
cd SkillRoad

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your Supabase credentials

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file with:

```env
# Client-side (required)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key

# Server-side (for admin management scripts)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Database Setup

1. Create a new Supabase project
2. Go to **SQL Editor** in Supabase Dashboard
3. Copy and run the contents of `database/consolidated_schema.sql`
4. This creates all tables, functions, triggers, RLS policies, and sample data

### Adding Admin Users

After a user signs up, make them an admin:

```sql
-- In Supabase SQL Editor
-- 1. Find the user ID
SELECT id, email FROM auth.users WHERE email = 'admin@example.com';

-- 2. Add to admin_users table
INSERT INTO admin_users (user_id) VALUES ('USER_ID_FROM_STEP_1');
```

Or use the server-side function (requires service role key):
```typescript
// In a secure backend environment
import { makeUserAdmin } from './src/lib/adminManagement';
await makeUserAdmin('admin@example.com');
```

## 📁 Project Structure

```
SkillRoad/
├── database/
│   ├── consolidated_schema.sql    # Complete DB schema (run this)
│   └── README.md                  # Database documentation
├── public/
│   ├── book.png                   # Logo
│   └── user.png                   # Default avatar
├── src/
│   ├── components/                # React components
│   │   ├── AdminPage.tsx              # Admin dashboard
│   │   ├── AddNewRoadmapPage.tsx      # Create roadmap form
│   │   ├── EditRoadmapPage.tsx        # Edit roadmap form
│   │   ├── Footer.tsx                 # Site footer
│   │   ├── GenericRoadmapPage.tsx     # Dynamic roadmap viewer
│   │   ├── Header.tsx                 # Navigation + auth + theme
│   │   ├── HomePage.tsx               # Landing page
│   │   ├── LoginPage.tsx              # User login
│   │   ├── ManageNodesPage.tsx        # Admin: sections & resources
│   │   ├── ManageRoadmapsPage.tsx     # Admin: roadmap list
│   │   ├── ProfilePage.tsx            # User profile + progress
│   │   ├── ProjectIdeasPage.tsx       # Project ideas listing
│   │   ├── RoadmapFlow.tsx            # React Flow diagram
│   │   ├── RoadmapNode.tsx            # Custom node component
│   │   ├── RoadmapPage.tsx            # Roadmap category listing
│   │   ├── SignupPage.tsx             # User registration
│   │   ├── ThemeToggle.tsx            # Dark/light switch
│   │   └── ... (auth pages, legacy pages)
│   ├── context/
│   │   ├── AuthContext.tsx            # Auth state & methods
│   │   └── ThemeContext.tsx           # Everforest theme state
│   ├── hooks/
│   │   └── useOnScreen.ts             # IntersectionObserver hook
│   ├── lib/
│   │   ├── adminManagement.ts         # Server-side admin functions
│   │   ├── adminService.ts            # Client-side admin stats
│   │   ├── auth.ts                    # Auth helper functions
│   │   ├── mockAdminAPI.ts            # Demo/mock data
│   │   └── supabaseClient.ts          # Supabase client init
│   ├── App.tsx                        # Routes & route guards
│   ├── main.tsx                       # App entry point
│   ├── index.css                      # Tailwind + Everforest CSS
│   └── vite-env.d.ts                  # Vite TypeScript types
├── .env.example                       # Environment template
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── eslint.config.js
├── ADMIN_PANEL.md                     # Admin panel documentation
└── README.md                          # This file
```

## 🛣️ Roadmap Categories

### Role-Based Roadmaps
| Category | Slug | Description |
|----------|------|-------------|
| Frontend Developer | `frontend` | HTML, CSS, JS, React, Vue, tools |
| Backend Developer | `backend` | Node.js, Python, APIs, databases |
| Full Stack Developer | `fullstack` | Frontend + backend integration |
| DevOps Engineer | `devops` | Linux, CI/CD, Docker, K8s, cloud |
| Mobile Developer | `mobile` | React Native, Flutter, iOS, Android |
| Data Scientist | `data-science` | Python, ML, visualization |
| UI/UX Designer | `ui-ux` | Design principles, tools, prototyping |
| Game Developer | `game` | Unity, Unreal, C#, C++ |
| Security Engineer | `security` | AppSec, network security, cryptography |
| AI/ML Engineer | `ai-ml` | TensorFlow, PyTorch, MLOps |
| Blockchain Developer | `blockchain` | Solidity, Web3, smart contracts |

### Skill-Based Roadmaps
JavaScript, TypeScript, Python, React, Node.js, Docker, AWS, Kubernetes, PostgreSQL, MongoDB, Redis, GraphQL, Git, Linux, and 20+ more.

## 🗄️ Database Schema

### Core Tables

| Table | Purpose |
|-------|---------|
| `roadmaps` | Roadmap metadata (title, slug, category, difficulty, content) |
| `roadmap_sections` | Sections within a roadmap (ordered) |
| `learning_resources` | Individual topics with links & difficulty |
| `user_progress` | User completion status per resource |
| `admin_users` | Maps auth users to admin role |

### Key Features
- **UUID Primary Keys** - All tables use `gen_random_uuid()`
- **Foreign Keys** - Cascade deletes (roadmap → sections → resources)
- **Indexes** - Optimized for common query patterns
- **RLS Policies** - Secure by default
- **Triggers** - Auto-update `updated_at` timestamps
- **Functions** - `update_user_topic_progress()` for atomic upserts

### Sample Data
The schema includes 5 complete roadmaps with ~70 learning resources:
- Frontend, Backend, DevOps, Mobile, Full Stack

## 🔐 Authentication & Authorization

### Auth Flow
1. **Sign Up** → Email confirmation (configurable) → Session created
2. **Sign In** → JWT in localStorage → Auto-refresh on expiry
3. **Protected Routes** → Redirect to `/login` if no session
4. **Admin Routes** → Check `admin_users` table → Redirect if not admin

### AuthContext API
```typescript
const { user, isAdmin, signUp, signIn, signOut, updateUser, updateProfile } = useAuth();
```

### Admin Detection
```typescript
// In AuthContext.tsx
const isUserAdmin = await checkIsAdmin(); // Queries admin_users table
setIsAdmin(isUserAdmin);
```

## 🎨 Theming (Everforest)

### Color Palette
Both light and dark modes use the Everforest color scheme:
- **Backgrounds**: `bg0` through `bg5`, `bg_dim`, `bg_visual`
- **Semantic**: `bg_red`, `bg_green`, `bg_yellow`, `bg_blue`, `bg_purple`
- **Foreground**: `fg` (primary text), `grey0/1/2` (muted text)
- **Accents**: `red`, `green`, `yellow`, `blue`, `purple`, `aqua`, `orange`

### Usage in Components
```tsx
// CSS Variables (defined in index.css)
<div className="theme-bg1 theme-textfg theme-border-grey0">

// Or use semantic classes
<button className="theme-btn-blue theme-btn-green theme-btn-red theme-btn-yellow">
```

### ThemeContext API
```typescript
const { theme, toggleTheme, colors } = useTheme();
// theme: 'light' | 'dark'
// colors: EverforestColors object with all palette values
```

## 🛡️ Security

### Row Level Security (RLS)
All tables have RLS enabled with policies:

| Table | Public Read | Auth Read | Auth Write | Admin Write |
|-------|-------------|-----------|------------|-------------|
| roadmaps | Published only | Published only | ❌ | ✅ |
| roadmap_sections | ✅ | ✅ | ❌ | ✅ |
| learning_resources | ✅ | ✅ | ❌ | ✅ |
| user_progress | ❌ | Own only | Own only | ❌ |
| admin_users | ❌ | Own status | ❌ | Service role |

### Admin Functions (Server-Side Only)
```typescript
// lib/adminManagement.ts - Requires SUPABASE_SERVICE_ROLE_KEY
export async function makeUserAdmin(email: string)
export async function removeAdminStatus(email: string)
```

## 📦 Available Scripts

```bash
npm run dev        # Start dev server (Vite)
npm run build      # TypeScript compile + Vite build
npm run preview    # Preview production build
npm run lint       # ESLint check
```

## 🧪 Testing

Currently no automated tests. Recommended additions:
- Unit tests: Vitest + React Testing Library
- E2E tests: Playwright or Cypress
- Component tests: Storybook

## 🚀 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Netlify
1. Connect GitHub repo
2. Build command: `npm run build`
3. Output directory: `dist`
4. Add environment variables

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 4173
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Style
- TypeScript strict mode
- ESLint + Prettier (run `npm run lint`)
- Functional components with hooks
- Custom hooks for reusable logic

## 🙏 Acknowledgments

- [Everforest Theme](https://github.com/sainnhe/everforest) - Color palette
- [React Flow](https://reactflow.dev/) - Interactive diagrams
- [Dagre](https://github.com/dagrejs/dagre) - Graph layout
- [Supabase](https://supabase.com/) - Backend platform
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first styling
- [Balsamiq Sans](https://fonts.google.com/specimen/Balsamiq+Sans) - Handwritten font

---

**Built with ❤️ for developers learning their craft**
