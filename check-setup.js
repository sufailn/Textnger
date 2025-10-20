#!/usr/bin/env node

/**
 * Textenger Setup Checker
 * 
 * This script verifies that all required environment variables
 * are configured properly for local development.
 */

console.log('\n🔍 Textenger Setup Checker\n');
console.log('=' .repeat(50));

// Check if .env.local exists
const fs = require('fs');
const path = require('path');

if (!fs.existsSync('.env.local')) {
  console.log('\n❌ ERROR: .env.local file not found!');
  console.log('\n📝 Solution:');
  console.log('   1. Copy ENV_LOCAL_EXAMPLE to .env.local');
  console.log('   2. Fill in your credentials');
  console.log('   3. See LOCAL_SETUP_GUIDE.md for details\n');
  process.exit(1);
}

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const requiredVars = {
  'NEXT_PUBLIC_SUPABASE_URL': {
    description: 'Supabase Project URL',
    example: 'https://xxxxxxxxxxxxx.supabase.co',
  },
  'NEXT_PUBLIC_SUPABASE_ANON_KEY': {
    description: 'Supabase Anon Key',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  },
  'SUPABASE_SERVICE_ROLE_KEY': {
    description: 'Supabase Service Role Key',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  },
  'NEXTAUTH_SECRET': {
    description: 'NextAuth Secret',
    example: 'random_base64_string_here',
  },
  'NEXTAUTH_URL': {
    description: 'NextAuth URL',
    example: 'http://localhost:3000',
  },
  'GOOGLE_CLIENT_ID': {
    description: 'Google OAuth Client ID',
    example: '123456789-xxxxxxxx.apps.googleusercontent.com',
  },
  'GOOGLE_CLIENT_SECRET': {
    description: 'Google OAuth Client Secret',
    example: 'GOCSPX-xxxxxxxxxxxxxxxx',
  },
};

let allConfigured = true;
let configuredCount = 0;

console.log('\n📋 Checking Environment Variables:\n');

for (const [varName, info] of Object.entries(requiredVars)) {
  const value = process.env[varName];
  
  if (!value || value === '' || value.includes('your_') || value.includes('_here')) {
    console.log(`❌ ${varName}`);
    console.log(`   Missing or not configured`);
    console.log(`   Description: ${info.description}`);
    console.log(`   Example: ${info.example}\n`);
    allConfigured = false;
  } else {
    console.log(`✅ ${varName}`);
    // Show first 20 chars for verification (hide sensitive parts)
    const preview = value.length > 20 ? value.substring(0, 20) + '...' : value;
    console.log(`   ${preview}\n`);
    configuredCount++;
  }
}

console.log('=' .repeat(50));
console.log(`\n📊 Configuration Status: ${configuredCount}/${Object.keys(requiredVars).length} variables configured\n`);

if (allConfigured) {
  console.log('✅ SUCCESS! All environment variables are configured.\n');
  console.log('📝 Next Steps:');
  console.log('   1. Make sure you\'ve run the database schema in Supabase');
  console.log('   2. Run: npm run dev');
  console.log('   3. Open: http://localhost:3000');
  console.log('   4. Test Google Sign-in\n');
  process.exit(0);
} else {
  console.log('❌ INCOMPLETE: Some environment variables are missing.\n');
  console.log('📝 What to do:');
  console.log('   1. Open .env.local in your editor');
  console.log('   2. Fill in the missing values');
  console.log('   3. See LOCAL_SETUP_GUIDE.md for detailed instructions');
  console.log('   4. Run this script again to verify: node check-setup.js\n');
  process.exit(1);
}

