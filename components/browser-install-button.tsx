"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { IoDownload, IoClose } from "react-icons/io5"
import { Card } from "@/components/ui/card"

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface BrowserInstallButtonProps {
  variant?: 'floating' | 'inline' | 'banner'
  showText?: boolean
}

export function BrowserInstallButton({ 
  variant = 'inline',
  showText = true 
}: BrowserInstallButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showButton, setShowButton] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    // Check if already installed
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
                     (window.navigator as any).standalone === true
    
    if (standalone) {
      setIsInstalled(true)
      return
    }

    // Check if user previously dismissed
    const wasDismissed = localStorage.getItem('install-prompt-dismissed')
    if (wasDismissed) {
      setDismissed(true)
      // Allow showing again after 7 days
      const dismissedTime = parseInt(wasDismissed)
      const sevenDays = 7 * 24 * 60 * 60 * 1000
      if (Date.now() - dismissedTime < sevenDays) {
        return
      } else {
        localStorage.removeItem('install-prompt-dismissed')
        setDismissed(false)
      }
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowButton(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt')
      setShowButton(false)
    } else {
      console.log('User dismissed the install prompt')
    }
    
    setDeferredPrompt(null)
  }

  const handleDismiss = () => {
    setShowButton(false)
    setDismissed(true)
    localStorage.setItem('install-prompt-dismissed', Date.now().toString())
  }

  if (!showButton || isInstalled || dismissed) {
    return null
  }

  // Inline variant - simple button
  if (variant === 'inline') {
    return (
      <Button
        onClick={handleInstall}
        size="sm"
        className="gap-2"
        variant="outline"
      >
        <IoDownload className="w-4 h-4" />
        {showText && <span>Install App</span>}
      </Button>
    )
  }

  // Banner variant - top banner
  if (variant === 'banner') {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-blue-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <IoDownload className="w-5 h-5" />
            <div>
              <p className="font-medium">Install Textenger</p>
              <p className="text-xs text-blue-100">Get the app for a better experience</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleInstall}
              size="sm"
              variant="secondary"
              className="bg-white text-blue-600 hover:bg-blue-50"
            >
              Install
            </Button>
            <Button
              onClick={handleDismiss}
              size="sm"
              variant="ghost"
              className="text-white hover:bg-blue-700"
            >
              <IoClose className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Floating variant - card at bottom right
  return (
    <Card className="fixed bottom-4 right-4 z-50 p-4 shadow-2xl max-w-sm bg-white border-2">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <IoDownload className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">Install Textenger</h3>
          <p className="text-sm text-gray-600 mb-3">
            Install the app for quick access, offline support, and push notifications
          </p>
          <div className="flex gap-2">
            <Button
              onClick={handleInstall}
              size="sm"
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600"
            >
              <IoDownload className="w-4 h-4 mr-2" />
              Install Now
            </Button>
            <Button
              onClick={handleDismiss}
              size="sm"
              variant="ghost"
              className="text-gray-500"
            >
              Later
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}

