# 🚀 Quick Start Guide

## Get ClearCase running in 5 minutes

### 1️⃣ Install Dependencies

```bash
npm install
```

### 2️⃣ Start MailHog (Optional - for email testing)

```bash
docker-compose up -d
```

View emails at: http://localhost:8025

### 3️⃣ Seed the Database

```bash
npm run db:seed
```

This creates:

- ✅ Test firm: "Mehra & Associates"
- ✅ Admin user: `admin@mehra-associates.com` / `Admin@123`
- ✅ Staff users with test data
- ✅ Sample clients and cases

### 4️⃣ Start Development Server

```bash
npm run dev
```

### 5️⃣ Access the Application

**Marketing Site (Landing Page):**
http://localhost:3000

**Firm Dashboard (After setting up hosts):**
http://mehra-associates.localhost:3000

## 🔧 Setup Subdomain for Local Testing

### Mac/Linux

```bash
sudo nano /etc/hosts
```

Add this line:

```
127.0.0.1 mehra-associates.localhost
```

### Windows

1. Run Notepad as Administrator
2. Open: `C:\Windows\System32\drivers\etc\hosts`
3. Add: `127.0.0.1 mehra-associates.localhost`

## 📋 Test Credentials

| Role  | Email                      | Password  |
| ----- | -------------------------- | --------- |
| Admin | admin@mehra-associates.com | Admin@123 |
| Staff | priya@mehra-associates.com | Staff@123 |
| Staff | rohan@mehra-associates.com | Staff@123 |

## ✅ What's Working

- [x] Multi-tenant subdomain routing
- [x] MongoDB connection with test data
- [x] Complete folder structure
- [x] Mongoose models (Firm, User, Client, Case, Task, Document)
- [x] Basic UI pages (Landing, Login, Dashboard)
- [x] Code quality tools (ESLint, Prettier, Husky)

## 🚧 Next Steps (Not Yet Implemented)

- [ ] NextAuth authentication (login functionality)
- [ ] Protected routes with session management
- [ ] Client portal with document upload
- [ ] shadcn/ui components integration
- [ ] TanStack Query for data fetching

## 🐛 Troubleshooting

### MongoDB Connection Error

- Verify `.env.development` has correct MONGODB_URI
- Check if your IP is whitelisted in MongoDB Atlas

### Port 3000 Already in Use

```bash
# Find and kill the process
lsof -ti:3000 | xargs kill -9
```

### Subdomain Not Working

- Clear browser cache
- Verify hosts file changes
- Try: http://localhost:3000 first to ensure server is running

## 📚 Documentation

For full documentation, see [README.md](./README.md)

## 💡 Need Help?

Check the project structure in README.md or review the PDF documentation in `docs/ClearCase (1).pdf`

---

**Happy Coding! 🎉**
