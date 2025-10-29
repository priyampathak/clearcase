# ClearCase Database Architecture

## Overview

ClearCase uses a **multi-tenant, schema-based architecture** with role-based access control (RBAC) and feature-based entitlements. This document explains the database models, permissions system, and how they work together.

---

## Core Principles

### 1. **Security Isolation**

- **Regular Users** (`User`) and **Super Admins** (`SuperAdmin`) are in **separate collections**
- This creates an "air gap" preventing accidental privilege escalation
- Each user type has its own authentication flow

### 2. **Multi-Tenancy**

- Every data record is scoped to a **Firm** (tenant)
- `firmId` is required on all tenant-scoped models
- Middleware automatically filters queries by firmId

### 3. **Feature Entitlements**

- Features are controlled at **three levels**:
  1. **Global toggle** (Feature.isEnabledGlobally) - Emergency kill-switch
  2. **Plan inclusion** (Plan.features) - Which features are in each plan
  3. **Firm overrides** (Firm.featureOverrides) - Custom per-firm exceptions

---

## Database Models

### 1. User Model (`User.model.ts`)

**Purpose**: Represents employees of subscribing firms (your customers).

**Roles**:

- `Admin` - Firm partner with full firm management rights
- `Staff` - Firm associate with limited permissions

**Key Fields**:

```typescript
{
  name: string;
  email: string; // Must be unique per firm
  password: string; // Bcrypt hashed
  role: 'Admin' | 'Staff';
  firm: ObjectId; // Reference to Firm
  isActive: boolean;
  lastLoginAt: Date;
}
```

**Authentication**: Regular login at `/login`

**Permissions**: See RBAC system below

---

### 2. SuperAdmin Model (`SuperAdmin.model.ts`)

**Purpose**: Represents YOU (the platform owner) and your internal team.

**Roles**:

- `Super Admin` (expandable to `Support`, `Developer`, etc.)

**Key Fields**:

```typescript
{
  name: string;
  email: string; // Globally unique
  password: string; // Bcrypt hashed with higher work factor
  role: 'Super Admin';
  isActive: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret: string; // For 2FA
  lastLoginAt: Date;
}
```

**Authentication**: Separate login at `/owner/admin/login`

**Permissions**: Full platform access (manage firms, plans, features, impersonate users)

---

### 3. Firm Model (`Firm.model.ts`)

**Purpose**: The tenant/customer entity. All data is scoped to a Firm.

**Key Fields**:

```typescript
{
  name: string; // Company name
  subdomain: string; // Unique, for multi-tenant routing (e.g., "acme")
  owner: ObjectId; // Reference to User (firm owner)
  plan: ObjectId; // Reference to Plan
  billing: {
    stripeCustomerId: string;
    subscriptionId: string;
    status: 'active' | 'trialing' | 'past_due' | 'canceled';
    currentPeriodEnd: Date;
  };
  settings: {
    logoUrl: string;
    timezone: string; // e.g., "Asia/Kolkata"
    dateFormat: string; // e.g., "DD-MM-YYYY"
    locale: string;
  };
  featureOverrides: [
    {
      featureName: string; // e.g., "ai-assistant"
      isEnabled: boolean;
    }
  ];
  isActive: boolean;
}
```

**Subdomain Routing**: Used for multi-tenant URL routing (e.g., `acme.clearcase.com`)

**Feature Overrides**: Allows you to enable/disable features for specific firms independent of their plan.

---

### 4. Plan Model (`Plan.model.ts`)

**Purpose**: Subscription plans you sell (e.g., Starter, Pro, Enterprise).

**Key Fields**:

```typescript
{
  name: string; // e.g., "Professional"
  description: string;
  price: number; // In paise/cents (e.g., 249900 = ₹2499)
  stripePriceId: string; // Stripe Price ID for billing
  features: string[]; // Array of feature names (e.g., ["case-management", "ai-assistant"])
  limits: {
    maxUsers: number;
    maxStorageGB: number;
    maxClients: number;
    maxCases: number;
  };
  isPublic: boolean; // Show on pricing page?
}
```

**Usage**:

- Firms subscribe to a Plan
- Plans define which features are included
- Plans set resource limits

---

### 5. Feature Model (`Feature.model.ts`)

**Purpose**: Master list of all features/modules in your application.

**Key Fields**:

```typescript
{
  name: string; // Programmatic key (e.g., "ai-assistant") - NEVER change once set
  uiName: string; // User-facing name (e.g., "AI Assistant")
  description: string;
  category: string; // e.g., "Core", "Premium", "AI"
  isEnabledGlobally: boolean; // Emergency kill-switch
}
```

**Global Toggle**: If `isEnabledGlobally = false`, **NO ONE** has access, regardless of plan.

---

### 6. Client Model (`Client.model.ts`)

**Purpose**: Represents clients of a firm (the firm's customers).

**Key Fields**:

```typescript
{
  firmId: ObjectId; // Tenant scope
  name: string;
  email: string;
  phone: string;
  gstin: string; // GST Number (India-specific)
  pan: string; // PAN Number
  address: string;
  gstStatus: 'active' | 'cancelled' | 'suspended' | 'unknown';
  contactPerson: string;
  notes: string;
  isActive: boolean;
}
```

**Multi-tenant Indexes**: All queries automatically filter by `firmId`.

---

### 7. Case Model (`Case.model.ts`)

**Purpose**: Represents a case/matter being handled by the firm.

**Key Fields**:

```typescript
{
  firmId: ObjectId; // Tenant scope
  clientId: ObjectId; // Reference to Client
  caseNumber: string; // Auto-generated (e.g., "CASE-20250127-0001")
  title: string;
  description: string;
  status: string; // e.g., "pending_docs", "in_progress", "completed"
  assignedTo: ObjectId[]; // Array of User references
  dueDate: Date;
  completedDate: Date;
  priority: string; // "low", "medium", "high"
  tags: string[];
  notes: string;
}
```

**Auto-generation**: Case number is auto-generated on save: `CASE-YYYYMMDD-XXXX`

---

## Permission System

### Feature Access (`lib/permissions/featureAccess.ts`)

**Check Feature Access**:

```typescript
import { hasFeatureAccess } from '@/lib/permissions';

// In API route or component
const canUseAI = await hasFeatureAccess(firmId, 'ai-assistant');
if (!canUseAI) {
  throw new Error('AI Assistant not available on your plan');
}
```

**Check Limits**:

```typescript
import { checkLimit } from '@/lib/permissions';

// Check if firm can add more users
const { allowed, limit, current } = await checkLimit(firmId, 'maxUsers', currentUserCount);

if (!allowed) {
  throw new Error(`User limit reached (${limit} users max)`);
}
```

**Feature Access Logic**:

1. ✅ Check if feature exists and is globally enabled (`Feature.isEnabledGlobally`)
2. ✅ Check if firm has a custom override (`Firm.featureOverrides`)
3. ✅ Check if feature is included in firm's plan (`Plan.features`)

---

### Role-Based Access Control (`lib/permissions/roleAccess.ts`)

**Admin Permissions**:

```typescript
ADMIN: {
  CREATE_USER: true,
  UPDATE_USER: true,
  DELETE_USER: true,
  VIEW_ALL_USERS: true,
  CREATE_CLIENT: true,
  UPDATE_CLIENT: true,
  DELETE_CLIENT: true,
  VIEW_ALL_CASES: true, // Can see all cases
  ASSIGN_CASE: true,
  UPDATE_FIRM_SETTINGS: true,
  VIEW_BILLING: true,
  EXPORT_DATA: true,
}
```

**Staff Permissions** (Limited):

```typescript
STAFF: {
  CREATE_USER: false,
  DELETE_CLIENT: false,
  VIEW_ALL_CASES: false, // Can only see assigned cases
  ASSIGN_CASE: false,
  UPDATE_FIRM_SETTINGS: false,
  VIEW_BILLING: false,
  EXPORT_DATA: false,
}
```

**Check Permissions**:

```typescript
import { hasPermission, requirePermission } from '@/lib/permissions';

// Check if user can create users
if (hasPermission(user, 'CREATE_USER')) {
  // Allow action
}

// Or throw error if permission denied
requirePermission(user, 'DELETE_CLIENT');
```

**Super Admin Permissions**:

```typescript
SUPER_ADMIN_PERMISSIONS: {
  MANAGE_ALL_FIRMS: true,
  MANAGE_PLANS: true,
  MANAGE_FEATURES: true,
  IMPERSONATE_USER: true,
  VIEW_SYSTEM_LOGS: true,
  // ... plus all regular admin permissions
}
```

---

## Database Seeding

Run the seed script to populate initial data:

```bash
npm run db:seed
```

**What Gets Created**:

### 1. Super Admin Account

```
Email: admin@clearcase.com
Password: Admin@123
Role: Super Admin
```

⚠️ **Change this password immediately!**

### 2. Features

- `case-management` - Core case tracking
- `client-portal` - Secure client portal
- `document-management` - Document upload/storage
- `task-automation` - Automated tasks
- `ai-assistant` - AI features (globally disabled by default)
- `advanced-reporting` - Analytics
- `team-collaboration` - Internal chat
- `api-access` - REST API

### 3. Plans

- **Trial** - ₹0 (14 days, limited features)
- **Starter** - ₹999/month (3 users, 5GB, 200 cases)
- **Professional** - ₹2,499/month (10 users, 25GB, 1000 cases)
- **Enterprise** - ₹4,999/month (50 users, 100GB, 10,000 cases)

### 4. Demo Firm

```
Subdomain: demo.clearcase.com
Owner: owner@demo.clearcase.com / Demo@123
Staff: staff@demo.clearcase.com / Demo@123
Plan: Trial
```

---

## Usage Examples

### Example 1: Check if Firm Can Use AI Assistant

```typescript
// In API route: /api/cases/ai-suggest
import { requireFeature } from '@/lib/permissions';
import { auth } from '@/lib/auth'; // Your auth logic

export async function POST(req: Request) {
  const session = await auth();
  const firmId = session.user.firm;

  // Will throw error if firm doesn't have AI feature
  await requireFeature(firmId, 'ai-assistant');

  // Proceed with AI logic
  const suggestions = await generateAISuggestions();
  return Response.json(suggestions);
}
```

### Example 2: Check User Permission Before Deletion

```typescript
// In API route: /api/clients/[id]
import { requirePermission } from '@/lib/permissions';

export async function DELETE(req: Request, { params }) {
  const session = await auth();
  const user = session.user;

  // Will throw error if user doesn't have DELETE_CLIENT permission
  requirePermission(user, 'DELETE_CLIENT');

  // Proceed with deletion
  await Client.findByIdAndDelete(params.id);
  return Response.json({ success: true });
}
```

### Example 3: Check User Limit Before Adding

```typescript
// In API route: /api/users
import { requireLimit } from '@/lib/permissions';
import User from '@/lib/db/models/User.model';

export async function POST(req: Request) {
  const session = await auth();
  const firmId = session.user.firm;

  // Count current users
  const currentUserCount = await User.countDocuments({ firm: firmId });

  // Will throw error if limit exceeded
  await requireLimit(firmId, 'maxUsers', currentUserCount + 1);

  // Proceed with user creation
  const newUser = await User.create({ ...userData, firm: firmId });
  return Response.json(newUser);
}
```

---

## Security Best Practices

### 1. Always Filter by Firm

```typescript
// ✅ GOOD
const cases = await Case.find({ firmId: session.user.firm });

// ❌ BAD - Returns data from ALL firms
const cases = await Case.find();
```

### 2. Validate Firm Ownership

```typescript
// Before updating a case
const case = await Case.findById(caseId);
if (case.firmId.toString() !== session.user.firm.toString()) {
  throw new Error('Unauthorized');
}
```

### 3. Use Middleware for Authentication

```typescript
// middleware.ts
export function middleware(req: NextRequest) {
  const token = req.cookies.get('session');
  if (!token) {
    return NextResponse.redirect('/login');
  }
  // Continue
}
```

### 4. Separate Super Admin Routes

```typescript
// Super admin routes should be under /api/super-admin/*
// Regular firm routes under /api/*

// Example: /api/super-admin/firms
export async function GET(req: Request) {
  const user = await getSuperAdminSession();
  requireSuperAdmin(user);

  // Can access ALL firms
  const firms = await Firm.find();
  return Response.json(firms);
}
```

---

## Database Indexes

All models have proper indexes for performance:

### User

- `{ email: 1, firm: 1 }` - Unique constraint
- `{ firm: 1, role: 1 }` - Filter by firm and role

### Firm

- `{ subdomain: 1 }` - Unique, for routing
- `{ 'billing.status': 1 }` - Filter active subscriptions

### Client

- `{ firmId: 1, email: 1 }` - Unique per firm
- `{ firmId: 1, isActive: 1 }` - Filter active clients
- `{ name: 'text' }` - Full-text search

### Case

- `{ firmId: 1, caseNumber: 1 }` - Unique per firm
- `{ firmId: 1, clientId: 1 }` - Filter by client
- `{ firmId: 1, assignedTo: 1 }` - Filter assigned cases
- `{ dueDate: 1 }` - Sort by due date

---

## Next Steps

### Phase 2: Authentication

1. Set up NextAuth.js with email/password
2. Implement separate auth flows for Users and Super Admins
3. Add session management with firmId

### Phase 3: API Routes

1. Create CRUD endpoints for Cases, Clients, Users
2. Add permission checks to all routes
3. Implement multi-tenant filtering middleware

### Phase 4: Client Portal

1. Build secure client-facing dashboard
2. Allow clients to view their cases
3. Enable document upload by clients

### Phase 5: Billing

1. Integrate Stripe for subscriptions
2. Handle webhook events (subscription.updated, etc.)
3. Enforce plan limits in real-time

---

## Questions?

Refer to the following files for implementation details:

- **Models**: `/lib/db/models/*.model.ts`
- **Permissions**: `/lib/permissions/*.ts`
- **Seed**: `/lib/db/seed.ts`

Happy coding! 🚀
