# ClearCase - CA/CS Practice Management SaaS

**Eliminate internal chaos. Automate client collaboration. Scale your practice.**

ClearCase is a modern SaaS platform built specifically for CA (Chartered Accountant), CS (Company Secretary), and IPR (Intellectual Property Rights) firms to manage their client cases, documents, and workflows efficiently.

## 🚀 Features

### Phase 1 (Current - Foundation)

- ✅ Multi-tenant architecture with firm isolation
- ✅ Role-based access control (Admin, Staff, Client)
- ✅ Client database management
- ✅ Case management system
- ✅ MongoDB integration with Mongoose
- ✅ Complete project structure
- ⏳ NextAuth authentication (Next step)
- ⏳ Client document portal (Next step)

### Planned Features

- 📋 Visual Kanban workflow boards
- 📝 Internal task management
- 📅 Statutory deadline engine (GST, TDS calendars)
- 💬 Case-specific communication threads
- 🤖 AI document intelligence (OCR)
- 💰 Invoicing & payments
- 📊 Firm analytics dashboard

## 📁 Project Structure

```
clearcase/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication pages
│   │   ├── login/
│   │   ├── signup/
│   │   └── forgot-password/
│   ├── (dashboard)/              # Protected dashboard
│   │   ├── (main)/
│   │   │   ├── dashboard/
│   │   │   ├── cases/
│   │   │   ├── clients/
│   │   │   └── settings/
│   │   └── layout.tsx
│   ├── (marketing)/              # Public marketing pages
│   │   ├── features/
│   │   ├── pricing/
│   │   └── page.tsx              # Landing page
│   └── api/                      # API routes
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── shared/                   # Shared components
│   └── forms/                    # Form components
├── lib/
│   ├── db/
│   │   ├── models/               # Mongoose schemas
│   │   │   ├── Firm.model.ts
│   │   │   ├── User.model.ts
│   │   │   ├── Client.model.ts
│   │   │   ├── Case.model.ts
│   │   │   ├── Task.model.ts
│   │   │   └── Document.model.ts
│   │   ├── index.ts              # MongoDB connection
│   │   └── seed.ts               # Database seeder
│   ├── auth/                     # Authentication logic
│   ├── utils/                    # Utility functions
│   └── hooks/                    # Custom React hooks
├── constants/                    # App constants
├── types/                        # TypeScript types
├── middleware.ts                 # Multi-tenant routing
└── docker-compose.yml            # MailHog for email testing
```

## 🛠️ Tech Stack

- **Framework:** Next.js 16 with App Router
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** NextAuth.js v5 (Auth.js)
- **State Management:**
  - TanStack Query (React Query) for server state
  - Zustand for client state
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui
- **Forms:** React Hook Form + Zod
- **Email:** Nodemailer + MailHog (dev)
- **Code Quality:** ESLint, Prettier, Husky, Commitlint

## 📦 Prerequisites

- Node.js 20+ (LTS recommended)
- MongoDB Atlas account (or local MongoDB)
- npm or pnpm package manager
- Docker (optional, for MailHog email testing)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd clearcase
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

The `.env.development` file is already created with your MongoDB credentials. Verify the settings:

```env
MONGODB_URI=mongodb+srv://priyampathak20_db_user:Nvqb7a6cv4EZnTHp@cluster0.xs3cthk.mongodb.net/clearcase_development?retryWrites=true&w=majority&appName=Cluster0
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-change-this-in-production-min-32-chars-long-string-here
NODE_ENV=development
```

⚠️ **Security Note:** Generate a secure `NEXTAUTH_SECRET` for production:

```bash
openssl rand -base64 32
```

### 4. Start MailHog (Optional - for email testing)

```bash
docker-compose up -d
```

MailHog Web UI will be available at: http://localhost:8025

### 5. Seed the Database

Populate the database with test data (a firm, users, clients, and cases):

```bash
npm run db:seed
```

This will create:

- **Firm:** Mehra & Associates
- **Admin User:** admin@mehra-associates.com / Admin@123
- **Staff Users:**
  - priya@mehra-associates.com / Staff@123
  - rohan@mehra-associates.com / Staff@123
- **Test Clients:** StitchCraft Pvt Ltd, TechVision Solutions
- **Sample Cases:** 3 cases in different stages

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🏗️ Multi-Tenancy & Routing

ClearCase uses **subdomain-based multi-tenancy**:

- **Main Site:** `localhost:3000` → Marketing pages
- **Firm Workspace:** `mehra-associates.localhost:3000` → Dashboard

### Local Development with Subdomains

Since browsers don't support `localhost` subdomains by default, you have two options:

#### Option 1: Hosts File (Recommended)

Add to `/etc/hosts` (Mac/Linux) or `C:\Windows\System32\drivers\etc\hosts` (Windows):

```
127.0.0.1 mehra-associates.localhost
127.0.0.1 test-firm.localhost
```

Then access: `http://mehra-associates.localhost:3000`

#### Option 2: Use `/firms/[firmId]` Routes (Temporary)

For initial development, access firm workspaces via:

```
http://localhost:3000/firms/mehra-associates
```

The middleware will handle routing until you switch to production subdomains.

## 📝 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors
npm run format       # Format code with Prettier
npm run db:seed      # Seed database with test data
```

## 📊 Database Models

### Core Entities

1. **Firm** - The tenant (e.g., "Mehra & Associates")
2. **User** - Firm members (Admin, Staff roles)
3. **Client** - Firm's clients with GST/PAN details
4. **Case** - Client projects/engagements
5. **Task** - Internal to-dos within cases
6. **Document** - Files uploaded for cases

### Data Relationships

```
Firm (1) ──────→ (Many) Users
Firm (1) ──────→ (Many) Clients
Client (1) ─────→ (Many) Cases
Case (1) ───────→ (Many) Tasks
Case (1) ───────→ (Many) Documents
User (1) ───────→ (Many) Tasks (assigned)
```

## 🔐 Authentication & Authorization

### Roles

- **Admin (Partner):** Full control of firm workspace
- **Staff (Associate):** Access to assigned cases only
- **Client (Portal):** View-only access to specific cases

### Middleware Protection

The `middleware.ts` file handles:

- Subdomain routing
- Authentication checks (to be implemented)
- Multi-tenant data isolation

## 🎨 UI Components (shadcn/ui)

To add shadcn/ui components:

```bash
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add card
```

Components will be added to `components/ui/`.

## 🐛 Development Tools

### MailHog (Email Testing)

- **SMTP Server:** `localhost:1025`
- **Web UI:** http://localhost:8025

All emails sent during development are captured here instead of being sent to real addresses.

### MongoDB Compass (Database GUI)

Connect to your database using the connection string from `.env.development` to visualize and query data.

## 📚 Next Steps

1. **Complete NextAuth Setup**
   - Implement login/signup functionality
   - Add session management
   - Protect dashboard routes

2. **Build Client Portal**
   - Generate secure upload links
   - File upload interface
   - Document checklist

3. **Implement Kanban Board**
   - Visual case workflow
   - Drag-and-drop status updates

4. **Add Task Management**
   - Create/assign tasks
   - Due date tracking
   - Notifications

## 🤝 Contributing

This is a private project. For questions or issues, contact the development team.

## 📄 License

Proprietary - All rights reserved.

---

## 🎯 Project Status

**Current Phase:** Foundation Complete ✅

- [x] Project structure
- [x] Database models
- [x] Multi-tenant routing
- [x] Development environment
- [ ] Authentication (Next)
- [ ] Client portal (Next)

**Next Milestone:** Phase 1 MVP - Core Document Loop

---

**Built with ❤️ for CA/CS firms**
