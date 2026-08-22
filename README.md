# PC Navigator — Digital Showroom

A complete, production-ready **Next.js 15** portfolio and digital showroom application. Everything is dynamic — add new services, projects, blog posts, activities, and media from the admin dashboard without touching a line of code.

---

## ✨ Features

### Public Website
- 🏠 **Homepage** — Hero, stats, services, portfolio, activities, testimonials, CTA
- 🛠️ **Services** — Dynamic service pages with pricing, features and gallery
- 📁 **Portfolio** — Filterable project grid with fullscreen image gallery
- 🖼️ **Gallery** — Pinterest masonry layout with lightbox zoom
- 📸 **Activities** — Facebook-style timeline feed
- ✍️ **Blog** — Rich content with categories and reading time
- 📞 **Contact** — Form, FAQs, WhatsApp integration
- 🔍 **Global Search** — Search across all content types
- 📄 **SEO** — Sitemap, robots.txt, Open Graph, Twitter Cards

### Admin Dashboard
- 📊 **Dashboard** — Stats, charts, recent activity, quick actions
- 📁 **Portfolio CRUD** — Full project management with image gallery
- 🛠️ **Services CRUD** — Manage services, features, pricing
- 📸 **Activities** — Post updates with images and tags
- 🖼️ **Gallery** — Upload and manage images with albums
- ✍️ **Blog Editor** — TipTap rich text editor with media
- 💬 **Messages** — Read and reply to contact messages
- 🗂️ **Categories** — Shared categories across all content types
- ⭐ **Testimonials** — Manage client reviews
- 📈 **Analytics** — Visitor charts, device breakdown, top pages
- 🔗 **Social Links** — Manage all social profiles
- 🎨 **Settings** — Edit hero, contact, branding, analytics codes
- 👤 **Profile** — Update personal info and password
- 📂 **Media Library** — Upload, organise and reuse files

---

## 🚀 Quick Start

### 1. Clone and install

```bash
git clone <your-repo-url>
cd pcnavigator
npm install
```

### 2. Set up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Go to **SQL Editor** and run the migration files in order:
   ```
   supabase/migrations/001_initial_schema.sql
   supabase/migrations/002_admin_access_and_analytics.sql
   ```
   The second migration is required for existing installations because it restricts CMS writes to explicit admin profiles and adds atomic content-view counters.
3. Copy your project URL and keys from **Settings → API**

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=PC Navigator
```

### 4. Create your admin account

1. Go to your Supabase project → **Authentication → Users**
2. Click **Add User** → Enter your email and password
3. Your profile is auto-created via database trigger

### 5. Dashboard workflows

The dashboard now supports create, edit, publish/unpublish, and delete workflows for services, portfolio projects, activities, blog posts, and gallery images. Portfolio projects support a full description, thumbnail, multiple gallery images, technologies, tags, live URL, GitHub URL, video URL, category, pricing, and SEO fields. The Gallery upload page supports multiple local files or image URLs, album assignment, titles, descriptions, and featured images. Contacts is an alias for the Messages inbox, and Reports provides a live database-backed summary.

### 6. Run the app

```bash
npm run dev
```

Visit:
- **Public site**: http://localhost:3000
- **Admin dashboard**: http://localhost:3000/dashboard
- **Login**: http://localhost:3000/auth/login
- **Service editor**: http://localhost:3000/dashboard/services/new
- **Portfolio editor**: http://localhost:3000/dashboard/portfolio/new
- **Gallery upload**: http://localhost:3000/dashboard/gallery/upload

---

## 📁 Project Structure

```
src/
├── app/
│   ├── (public)/          # Public website pages
│   │   ├── page.tsx       # Homepage
│   │   ├── about/
│   │   ├── services/
│   │   ├── portfolio/
│   │   ├── gallery/
│   │   ├── activities/
│   │   ├── blog/
│   │   ├── contact/
│   │   ├── search/
│   │   ├── privacy/
│   │   └── terms/
│   ├── (dashboard)/       # Admin dashboard
│   │   └── dashboard/
│   │       ├── page.tsx   # Dashboard home
│   │       ├── portfolio/
│   │       ├── services/
│   │       ├── activities/
│   │       ├── gallery/
│   │       ├── blog/
│   │       ├── messages/
│   │       ├── categories/
│   │       ├── testimonials/
│   │       ├── analytics/
│   │       ├── visitors/
│   │       ├── media/
│   │       ├── social-links/
│   │       ├── settings/
│   │       └── profile/
│   ├── auth/login/        # Authentication
│   ├── api/og/            # Open Graph image generation
│   ├── sitemap.ts
│   └── robots.ts
├── components/
│   ├── layout/            # Navbar, Footer
│   ├── public/            # Public-facing UI components
│   ├── dashboard/         # Admin UI components
│   ├── shared/            # Shared utilities
│   └── ui/                # Base UI components
├── lib/
│   ├── actions/           # Server actions (CRUD)
│   ├── supabase/          # Supabase clients
│   └── utils/             # Helper functions
└── types/                 # TypeScript interfaces
```

---

## 🗄️ Database Tables

| Table | Purpose |
|-------|---------|
| `profiles` | Admin user profiles |
| `settings` | All site settings (key-value) |
| `social_links` | Social media profiles |
| `statistics` | Hero stat cards |
| `categories` | Shared categories for all content |
| `services` | Service listings |
| `service_features` | Feature bullet points per service |
| `service_gallery` | Service example images |
| `projects` | Portfolio projects |
| `project_images` | Project gallery images |
| `project_technologies` | Tech stack per project |
| `project_tags` | Tags per project |
| `gallery_albums` | Image albums |
| `gallery_images` | Gallery images |
| `activities` | Activity feed posts |
| `activity_images` | Activity photos |
| `skills` | Skills with proficiency % |
| `testimonials` | Client reviews |
| `blog_categories` | Blog post categories |
| `blog_posts` | Blog articles |
| `blog_tags` | Blog tags |
| `blog_post_tags` | Many-to-many blog/tags |
| `faqs` | FAQ entries |
| `messages` | Contact form submissions |
| `navigation` | Nav menu items |
| `footer_links` | Footer link sections |
| `media_library` | Uploaded file metadata |
| `visitor_logs` | Page visit tracking |
| `seo_settings` | Per-page SEO settings |
| `value_propositions` | "Why Choose Me" cards |
| `technologies` | Technology catalog |

---

## 🌐 Deployment on Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import your repo
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` (your production URL)
4. Click **Deploy**

---

## 🎨 Customising Your Site

Everything is editable from the dashboard — **no code changes needed**.

| What to change | Where in dashboard |
|---------------|-------------------|
| Your name, bio, photo | Settings → Hero |
| Contact info | Settings → Contact |
| Brand colors | Settings → Branding |
| Navigation items | (coming: Navigation manager) |
| Services | Dashboard → Services |
| Portfolio projects | Dashboard → Portfolio |
| Gallery images | Dashboard → Gallery |
| Activity posts | Dashboard → Activities |
| Blog posts | Dashboard → Blog |
| Testimonials | Dashboard → Testimonials |
| Social links | Dashboard → Social Links |
| Google Analytics | Settings → Analytics |
| Statistics cards | (via Supabase directly) |

---

## 🔐 Security

- **Row Level Security** enabled on all Supabase tables
- Public users can only read published content
- Only authenticated admins can write/update/delete
- Dashboard routes protected by middleware
- Contact form open for anyone (no auth required)

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Styling | Tailwind CSS |
| Components | shadcn/ui |
| Animations | Framer Motion |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| Editor | TipTap |
| Lightbox | yet-another-react-lightbox |
| Notifications | Sonner |
| Icons | Lucide React |

---

## 📝 License

MIT — free to use for personal and commercial projects.

---

Built with ❤️ using Next.js + Supabase
#   P o r t f o l i o - p c - n a v i g a t o r  
 