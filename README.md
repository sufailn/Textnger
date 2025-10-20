# Textenger - Real-time Messaging App

A modern, real-time messaging application built with Next.js 15, featuring Google OAuth authentication, Supabase database integration, and PWA capabilities.

## 🚀 Features

- **Real-time Messaging**: Instant message delivery with live updates
- **Google OAuth Authentication**: Secure login with Google accounts
- **PWA Support**: Install as a mobile app with offline capabilities
- **Push Notifications**: Real-time notifications for new messages
- **Message Status**: Read receipts and delivery confirmations
- **User Presence**: See when users are online/offline
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Dark/Light Theme**: Automatic theme switching
- **File Uploads**: Share images and files in conversations
- **Chat Management**: Create, hide, and delete conversations

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Authentication**: NextAuth.js with Google OAuth
- **Database**: Supabase (PostgreSQL)
- **Real-time**: Supabase Realtime
- **PWA**: Service Worker, Web App Manifest
- **Notifications**: Web Push API
- **Deployment**: Vercel-ready

## 📋 Prerequisites

- Node.js 18+ 
- npm or pnpm
- Google Cloud Console account (for OAuth)
- Supabase account (for database)

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/sufailn/Textenger.git
   cd Textenger
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```bash
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

   # NextAuth Configuration
   NEXTAUTH_SECRET=your-nextauth-secret
   NEXTAUTH_URL=http://localhost:3000

   # Google OAuth Configuration
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```

4. **Set up Supabase Database**
   
   Run the SQL scripts in the `scripts/` directory:
   ```bash
   # Execute these in your Supabase SQL editor
   scripts/01-create-tables.sql
   scripts/02-optimize-indexes.sql
   scripts/03-add-push-notifications.sql
   scripts/04-add-presence-tracking.sql
   scripts/05-add-message-status.sql
   ```

5. **Configure Google OAuth**
   
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`

6. **Start the development server**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```

7. **Open your browser**
   
   Visit `http://localhost:3000` (or try `http://127.0.0.1:3000` if localhost doesn't work)

## 🗄️ Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `name` (String)
- `image` (String, Profile Picture URL)
- `username` (String, Unique)
- `created_at` (Timestamp)

### Chats Table
- `id` (UUID, Primary Key)
- `name` (String, Chat Name)
- `is_group` (Boolean)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### Messages Table
- `id` (UUID, Primary Key)
- `chat_id` (UUID, Foreign Key)
- `sender_id` (UUID, Foreign Key)
- `content` (Text)
- `message_type` (String: 'text', 'image', 'file')
- `created_at` (Timestamp)

### Chat Participants Table
- `chat_id` (UUID, Foreign Key)
- `user_id` (UUID, Foreign Key)
- `joined_at` (Timestamp)
- `is_hidden` (Boolean)

## 🚀 Deployment

### Vercel Deployment

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Connect your GitHub repository to Vercel
   - Add environment variables in Vercel dashboard
   - Deploy automatically

3. **Update OAuth Redirect URI**
   - Update Google OAuth redirect URI to: `https://your-app.vercel.app/api/auth/callback/google`

### Environment Variables for Production

```bash
# Production URLs
NEXTAUTH_URL=https://your-app.vercel.app
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
```

## 📱 PWA Features

- **Install Prompt**: Users can install the app on their devices
- **Offline Support**: Basic offline functionality with service worker
- **Push Notifications**: Real-time message notifications
- **App-like Experience**: Full-screen, native app feel

## 🔒 Security Features

- **CSRF Protection**: Built-in CSRF protection with NextAuth
- **Secure Headers**: Security headers configured in Next.js
- **Input Validation**: Server-side validation for all inputs
- **Rate Limiting**: API rate limiting for security

## 🎨 Customization

### Themes
- Automatic dark/light theme detection
- Customizable color schemes in `tailwind.config.ts`

### Styling
- Tailwind CSS for styling
- Responsive design with mobile-first approach
- Custom components in `components/ui/`

## 🐛 Troubleshooting

### Common Issues

1. **"This site can't be reached"**
   - Try `http://127.0.0.1:3000` instead of `localhost:3000`
   - Check Windows Firewall settings
   - Run PowerShell as Administrator and add firewall rule:
     ```powershell
     netsh advfirewall firewall add rule name="Node.js Development Server" dir=in action=allow protocol=TCP localport=3000
     ```

2. **OAuth Callback Errors**
   - Verify redirect URI in Google Cloud Console
   - Check `NEXTAUTH_URL` environment variable
   - Ensure `NEXTAUTH_SECRET` is set

3. **Database Connection Issues**
   - Verify Supabase credentials in `.env.local`
   - Check if database tables are created
   - Ensure RLS policies are configured

4. **Build Errors**
   - Clear `.next` folder: `rm -rf .next`
   - Reinstall dependencies: `rm -rf node_modules && npm install`
   - Check TypeScript errors: `npm run build`

## 📊 Performance

- **First Load JS**: ~110kB
- **Optimized Images**: Next.js Image optimization
- **Code Splitting**: Automatic code splitting
- **Caching**: Service worker caching for PWA

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m "Add feature"`
4. Push to branch: `git push origin feature-name`
5. Submit a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Sufail Ahammed**
- GitHub: [@sufailn](https://github.com/sufailn)
- Email: sufailahammed316@gmail.com

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Supabase for the backend-as-a-service platform
- Vercel for seamless deployment
- Google for OAuth integration
- All contributors and testers

---

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/sufailn/Textenger/issues) page
2. Create a new issue with detailed description
3. Contact: sufailahammed316@gmail.com

**Happy Messaging! 💬**