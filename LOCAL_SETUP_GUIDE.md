# 🚀 Textenger Local Setup Guide

## ❌ Issue Found
Your `.env.local` file is **missing all required environment variables**. The dev server is running but the app won't work without proper configuration.

---

## ✅ Solution: Configure Environment Variables

### **Step 1: Edit `.env.local` File**

Open `.env.local` in your editor and replace it with this content:

```env
# Supabase Configuration (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# NextAuth Configuration (REQUIRED)
NEXTAUTH_SECRET=zoyF2azrl0i6XeBBHAB5C5TShFf9NdfdvUVaJ7puQhU=
NEXTAUTH_URL=http://localhost:3000

# Google OAuth Configuration (REQUIRED)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

---

## 📝 How to Get Each Value

### **1. Supabase Configuration**

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. **Create a new project** (or select existing one)
   - Project Name: `textenger` (or your choice)
   - Database Password: (choose a strong password)
   - Region: Choose closest to you
   - Wait 2-3 minutes for setup to complete

3. Go to **Settings** → **API**
4. Copy these values to `.env.local`:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ (Keep this secret!)

### **2. NextAuth Secret** ✅ Already Generated
```
NEXTAUTH_SECRET=zoyF2azrl0i6XeBBHAB5C5TShFf9NdfdvUVaJ7puQhU=
```
(Already filled in above)

### **3. Google OAuth Configuration**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. **Create a new project** (or select existing)
   - Project Name: `Textenger`
   - Click "Create"

3. **Enable Google+ API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click "Enable"

4. **Create OAuth 2.0 Credentials**:
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - Application type: "Web application"
   - Name: `Textenger Local`
   - **Authorized redirect URIs**: Add these:
     - `http://localhost:3000/api/auth/callback/google`
   - Click "Create"

5. Copy the credentials:
   - **Client ID** → `GOOGLE_CLIENT_ID`
   - **Client Secret** → `GOOGLE_CLIENT_SECRET`

---

## 🗄️ Step 2: Setup Supabase Database

After configuring Supabase, you **MUST** run the database schema:

1. Go to your Supabase dashboard
2. Click **SQL Editor** in the left sidebar
3. Click **New query**
4. Open `scripts/01-create-tables.sql` from this project
5. Copy the entire content and paste it into the SQL editor
6. Click **Run**

This creates:
- ✅ users table
- ✅ chats table
- ✅ chat_participants table
- ✅ messages table
- ✅ Row Level Security (RLS) policies

**Optional but recommended**: Also run `scripts/02-optimize-indexes.sql`

---

## 🔄 Step 3: Restart Dev Server

After updating `.env.local`:

1. Stop the current dev server (Ctrl+C in terminal)
2. Start it again:
   ```bash
   npm run dev
   ```

---

## ✅ Step 4: Test the Application

1. Open [http://localhost:3000](http://localhost:3000)
2. Click **"Sign in with Google"**
3. Authenticate with your Google account
4. If successful, you should see the chat interface!

---

## 🐛 Common Errors & Solutions

### Error: "redirect_uri_mismatch"
**Solution**: Make sure you added `http://localhost:3000/api/auth/callback/google` to Google OAuth authorized redirect URIs

### Error: "relation 'users' does not exist"
**Solution**: You haven't run the SQL schema. Go to Supabase SQL Editor and run `scripts/01-create-tables.sql`

### Error: "Invalid login credentials"
**Solution**: Check that your Supabase keys are correct in `.env.local`

### Error: "NO_SECRET"
**Solution**: Make sure `NEXTAUTH_SECRET` is set in `.env.local`

### Port 3000 already in use
```bash
# Kill all Node processes
taskkill /F /IM node.exe

# Or use a different port
npm run dev -- -p 3001
```

---

## 📋 Complete `.env.local` Template

Here's what your final `.env.local` should look like (with your actual values):

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# NextAuth Configuration
NEXTAUTH_SECRET=zoyF2azrl0i6XeBBHAB5C5TShFf9NdfdvUVaJ7puQhU=
NEXTAUTH_URL=http://localhost:3000

# Google OAuth Configuration
GOOGLE_CLIENT_ID=123456789-xxxxxxxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxx
```

---

## ⚠️ Security Notes

- **Never commit `.env.local` to git** (already in `.gitignore`)
- **Never share your service_role key** (full database access)
- **Never share your Google client secret**
- Use environment variables in production (Vercel automatically handles this)

---

## 🎉 You're All Set!

Once configured, your Textenger app should work perfectly locally. You can then:
- Test messaging features
- Create multiple accounts (different Google accounts)
- Test real-time features
- Prepare for deployment

---

**Need more help?** Check:
- `README.md` - Full documentation
- `SETUP_INSTRUCTIONS.md` - Detailed setup guide
- Supabase Docs: https://supabase.com/docs
- NextAuth Docs: https://next-auth.js.org/

---

**Quick Start Checklist:**
- [ ] Configure Supabase (URL + 2 keys)
- [ ] Set NEXTAUTH_SECRET (already generated)
- [ ] Configure Google OAuth (Client ID + Secret)
- [ ] Run database schema in Supabase
- [ ] Restart dev server
- [ ] Test login at http://localhost:3000

Good luck! 🚀

