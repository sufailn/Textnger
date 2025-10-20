import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { ClientSessionProvider } from "@/components/client-session-provider"
import { PWAInstallPrompt } from "@/components/pwa-install-prompt"
import { BrowserInstallButton } from "@/components/browser-install-button"
import { PresenceProvider } from "@/components/presence-provider"
import { ServiceWorkerRegister } from "@/components/service-worker-register"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Textenger - Real-time Messaging",
  description: "Connect and chat in real-time with friends using Textenger",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Textenger",
  },
  icons: {
    icon: "/icons/textenger.png",
    apple: "/icons/textenger.png",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "Textenger",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#000000",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ClientSessionProvider>
          <PresenceProvider>
            <ServiceWorkerRegister />
            <div className="min-h-screen bg-gray-50">
              {children}
              <BrowserInstallButton variant="floating" />
            </div>
          </PresenceProvider>
        </ClientSessionProvider>
      </body>
    </html>
  )
}
