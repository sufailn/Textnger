"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { IoDownload, IoClose } from "react-icons/io5"
import { ClientOnly } from "./client-only"

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  useEffect(() => {
    // Detect iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    const isSafari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent)
    setIsIOS(iOS)

    // Detect if already installed (standalone mode)
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
                     (window.navigator as any).standalone === true
    setIsStandalone(standalone)

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowInstallPrompt(true)
    }

    // Show install prompt for iOS Safari if not already installed
    if (iOS && isSafari && !standalone) {
      setShowInstallPrompt(true)
    }

    // Show install prompt for Android/Chrome
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    
    if (outcome === 'accepted') {
      console.log('PWA installed successfully')
    }
    
    setDeferredPrompt(null)
    setShowInstallPrompt(false)
  }

  const handleDismiss = () => {
    setShowInstallPrompt(false)
  }

  if (!showInstallPrompt || isStandalone) return null

  return (
    <ClientOnly>
      <div className="fixed bottom-4 left-4 right-4 z-50 bg-card border rounded-lg p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold">Install Textenger</h3>
              <p className="text-sm text-muted-foreground">
                {isIOS 
                  ? "Add to Home Screen for a better experience" 
                  : "Get the app for a better experience"
                }
              </p>
            </div>
          </div>
                 <div className="flex items-center gap-2">
                   {isIOS ? (
                     <div className="text-right">
                       <div className="flex items-center gap-2 mb-2">
                         <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
                           <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                             <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                           </svg>
                         </div>
                         <div className="text-left">
                           <p className="text-xs font-medium text-gray-700">Step 1: Tap Share</p>
                           <p className="text-xs text-muted-foreground">Bottom center of screen</p>
                         </div>
                       </div>
                       <div className="flex items-center gap-2">
                         <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">
                           <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                             <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                           </svg>
                         </div>
                         <div className="text-left">
                           <p className="text-xs font-medium text-gray-700">Step 2: Add to Home Screen</p>
                           <p className="text-xs text-muted-foreground">Scroll down to find it</p>
                         </div>
                       </div>
                     </div>
                   ) : (
                     <Button size="sm" onClick={handleInstallClick}>
                       <IoDownload className="h-4 w-4 mr-2" />
                       Install
                     </Button>
                   )}
                   <Button variant="ghost" size="sm" onClick={handleDismiss}>
                     <IoClose className="h-4 w-4" />
                   </Button>
                 </div>
        </div>
      </div>
    </ClientOnly>
  )
}
