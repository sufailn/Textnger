# 🚀 Vercel Deployment Fix Guide

## Error: "An unexpected error happened when running this build"

This error typically occurs due to missing environment variables or build configuration issues.

## ✅ Solution Steps

### Step 1: Set Environment Variables in Vercel

Go to your Vercel project dashboard and add these environment variables:

#### Required Environment Variables:

1. **NEXT_PUBLIC_SUPABASE_URL**
   - Value: Your Supabase project URL
   - Get from: Supabase Dashboard → Settings → API → Project URL

2. **NEXT_PUBLIC_SUPABASE_ANON_KEY**
   - Value: Your Supabase anon/public key
   - Get from: Supabase Dashboard → Settings → API → Project API keys → anon/public

3. **SUPABASE_SERVICE_ROLE_KEY**
   - Value: Your Supabase service role key
   - Get from: Supabase Dashboard → Settings → API → Project API keys → service_role
   - ⚠️ **IMPORTANT**: Keep this secret!

4. **NEXTAUTH_SECRET**
   - Value: Generate with: `openssl rand -base64 32`
   - Or use any random 32+ character string

5. **NEXTAUTH_URL**
   - Value: Your production URL (e.g., `https://your-app.vercel.app`)
   - This will be auto-set by Vercel, but you can also set it manually

6. **GOOGLE_CLIENT_ID**
   - Value: Your Google OAuth client ID
   - Get from: Google Cloud Console → APIs & Services → Credentials

7. **GOOGLE_CLIENT_SECRET**
   - Value: Your Google OAuth client secret
   - Get from: Google Cloud Console → APIs & Services → Credentials

### Step 2: Update Google OAuth Settings

Add your Vercel URL to Google OAuth authorized redirect URIs:

1. Go to Google Cloud Console
2. Navigate to your OAuth 2.0 Client ID
3. Add to "Authorized redirect URIs":
   - `https://your-app.vercel.app/api/auth/callback/google`
   - `https://your-app-*.vercel.app/api/auth/callback/google` (for preview deployments)

### Step 3: Vercel Deployment Settings

In your Vercel project settings:

1. **Framework Preset**: Next.js (should be auto-detected)
2. **Node Version**: 18.x or later
3. **Build Command**: `npm run build` (default)
4. **Install Command**: `npm install` (default)
5. **Output Directory**: `.next` (default)

### Step 4: Redeploy

After setting all environment variables:

1. Go to your Vercel deployment
2. Click "Redeploy" on the failed deployment
3. Or push a new commit to trigger a new deployment

## 🔍 Troubleshooting

### Check Environment Variables on Vercel

Run this in your Vercel deployment logs to verify env vars:

```bash
node vercel-env-check.js
```

### Common Issues:

1. **Missing NEXTAUTH_SECRET**
   - Generate one: `openssl rand -base64 32`
   - Add to Vercel environment variables

2. **Wrong NEXTAUTH_URL**
   - Should be your production URL
   - Include protocol: `https://`
   - No trailing slash

3. **Google OAuth Not Configured**
   - Add Vercel URL to authorized redirect URIs
   - Wait 5-10 minutes for Google to update

4. **Supabase Keys Incorrect**
   - Double-check URL and keys from Supabase dashboard
   - Make sure you're using the right project

5. **Build Timeout**
   - Try deploying from Vercel dashboard instead of Git push
   - Check if dependencies are too large

## 🎯 Quick Checklist

- [ ] All 7 environment variables set in Vercel
- [ ] Google OAuth redirect URIs updated with Vercel URL
- [ ] NEXTAUTH_URL matches your Vercel domain
- [ ] Supabase URL and keys are correct
- [ ] Git pushed to connected repository
- [ ] Redeployed after setting environment variables

## 📞 Still Having Issues?

1. Check Vercel deployment logs for specific error messages
2. Visit: `/api/env-check` on your deployed app (if it deploys)
3. Contact Vercel Support: https://vercel.com/help
4. Check Vercel Status: https://www.vercel-status.com/

## 🔗 Useful Links

- [Vercel Environment Variables Docs](https://vercel.com/docs/environment-variables)
- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Supabase Integration Guide](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)

