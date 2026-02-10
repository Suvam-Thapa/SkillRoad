# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Development Notes

### Authentication Setup

For development purposes, you may need to configure email settings in your Supabase dashboard:
1. Go to your Supabase project dashboard
2. Navigate to Authentication > Settings
3. Configure your email provider (SMTP settings) or temporarily disable email confirmations for development

To temporarily disable email confirmation during development:
- Go to Authentication > Settings in your Supabase dashboard
- Enable "Disable email confirmations" (only for development)

### Environment Variables

You need to set up the following environment variables in `.env.local`:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY` - Your Supabase anon key

### Database Setup

To set up the database tables for progress tracking:

1. Go to your Supabase dashboard
2. Navigate to Database > SQL Editor
3. Create a new query and paste the contents of `database/schema.sql`
4. Execute the query to create the required tables and policies

The schema includes:
- A `user_progress` table to track user progress on different roadmap topics
- Proper indexes for efficient querying
- Row Level Security (RLS) policies to ensure users can only access their own data
- A trigger to automatically update the `updated_at` timestamp

### Profile Picture Setup

To enable profile picture uploads, you'll need to set up Supabase Storage:

1. Go to your Supabase dashboard
2. Navigate to Storage
3. Create a new bucket named "avatars" (or use the SQL commands in `database/schema.sql` to set it up)
4. Set up the appropriate policies for user access

The profile page includes UI elements for profile picture upload, but the backend storage functionality requires setting up the Supabase Storage bucket as described above.

### Deployment Configuration

When deploying the application, you'll need to configure your server to handle client-side routing properly. This ensures that when users refresh the page on any route (like `/roadmaps` or `/roadmaps/frontend`), they remain on the correct page.

#### For Vercel (Recommended)
Add a `vercel.json` file with the following configuration:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

#### For Netlify
Add a `_redirects` file in the `public` folder:

```
/*    /index.html   200
```

Or add to `netlify.toml`:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### For Apache Servers
Add to `.htaccess` in the dist folder:

```
Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ index.html [QR,L]
```

#### For Nginx
Configure nginx to serve index.html for all routes:

```
location / {
  try_files $uri $uri/ /index.html;
}
```

These configurations ensure that all routes are handled by the client-side router, allowing users to refresh on any page and remain on the correct route.