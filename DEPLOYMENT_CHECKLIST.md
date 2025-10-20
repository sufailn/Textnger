# 📋 Vercel Deployment Checklist

## Before Deploying

### 1. Local Setup ✅
- [x] Project builds successfully locally (`npm run build`)
- [x] Dependencies installed (`npm install`)
- [x] No TypeScript errors (or ignored in config)

### 2. Environment Variables 🔑

Set these in Vercel Dashboard → Your Project → Settings → Environment Variables:

#### Supabase (3 variables)
- [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - Where: Supabase → Settings → API → Project URL
  - Example: `https://xxxxx.supabase.co`

- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - Where: Supabase → Settings → API → anon/public key
  - Starts with: `eyJ...`

- [ ] `SUPABASE_SERVICE_ROLE_KEY`
  - Where: Supabase → Settings → API → service_role key
  - Starts with: `eyJ...`
  - ⚠️ Keep this secret! Only for server-side use

#### NextAuth (2 variables)
- [ ] `NEXTAUTH_SECRET`
  - Generate: `openssl rand -base64 32`
  - Or any 32+ character random string

- [ ] `NEXTAUTH_URL`
  - Your production URL
  - Example: `https://your-app.vercel.app`
  - Note: Vercel auto-sets this, but good to verify

#### Google OAuth (2 variables)
- [ ] `GOOGLE_CLIENT_ID`
  - Where: Google Cloud Console → Credentials
  - Ends with: `.apps.googleusercontent.com`

- [ ] `GOOGLE_CLIENT_SECRET`
  - Where: Google Cloud Console → Credentials
  - Format: `GOCSPX-...`

### 3. Google OAuth Configuration 🔐

Update Google Cloud Console → Your OAuth Client → Authorized redirect URIs:

- [ ] Production: `https://your-app.vercel.app/api/auth/callback/google`
- [ ] Preview: `https://your-app-*.vercel.app/api/auth/callback/google`

⏰ Wait 5-10 minutes after adding for Google to propagate changes.

### 4. Vercel Project Settings ⚙️

- [ ] Framework Preset: **Next.js** (auto-detected)
- [ ] Node.js Version: **18.x or later**
- [ ] Build Command: `npm run build`
- [ ] Install Command: `npm install`
- [ ] Output Directory: `.next`

### 5. Repository Setup 📦

- [ ] Code pushed to GitHub/GitLab/Bitbucket
- [ ] Repository connected to Vercel project
- [ ] Main branch selected for production

## Deployment Steps

### Option 1: Deploy from Git (Recommended)
1. Push changes to your repository
2. Vercel auto-deploys on push
3. Check deployment status in Vercel dashboard

### Option 2: Manual Deploy from Vercel Dashboard
1. Go to Vercel Dashboard → Your Project
2. Click "Deployments" tab
3. Click "Redeploy" on latest deployment

### Option 3: Deploy from CLI
```bash
npm i -g vercel
vercel login
vercel --prod
```

## After Deployment

### Verify Deployment ✅
- [ ] Visit your app URL
- [ ] Check home page loads
- [ ] Test sign-in flow
- [ ] Check `/api/health` endpoint
- [ ] Test environment variables: `/api/env-check`

### Test Core Features
- [ ] Google OAuth sign-in works
- [ ] Can create new chats
- [ ] Messages send/receive in real-time
- [ ] Notifications appear
- [ ] User search works
- [ ] PWA features work (if applicable)

### Monitor
- [ ] Check Vercel deployment logs for errors
- [ ] Monitor Vercel Analytics (if enabled)
- [ ] Check Supabase logs for database issues

## Troubleshooting

### Build Fails on Vercel
1. ✅ Check all environment variables are set
2. ✅ Review Vercel build logs for specific errors
3. ✅ Try deploying from dashboard instead of Git
4. ✅ Check Node.js version compatibility

### Authentication Issues
1. ✅ Verify `NEXTAUTH_SECRET` is set
2. ✅ Confirm `NEXTAUTH_URL` matches your domain
3. ✅ Check Google OAuth redirect URIs include Vercel URL
4. ✅ Wait 10 minutes after updating Google OAuth settings

### Database Connection Issues
1. ✅ Verify Supabase URL and keys are correct
2. ✅ Check Supabase project is active
3. ✅ Confirm Row Level Security (RLS) policies allow access
4. ✅ Check Supabase logs for connection errors

### Need Help?
- 📄 Read: `VERCEL_DEPLOYMENT_FIX.md`
- 🔍 Run locally: `npm run env-check`
- 💬 Vercel Support: https://vercel.com/help
- 📊 Vercel Status: https://www.vercel-status.com/

---

**Last Updated**: October 2025
**Project**: Textenger - Real-time Messaging App

