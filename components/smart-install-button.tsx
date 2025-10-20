"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { IoPhonePortrait, IoPhonePortraitOutline, IoDownload } from "react-icons/io5"

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function SmartInstallButton() {
  const [deviceType, setDeviceType] = useState<'ios' | 'android' | 'desktop' | 'unknown'>('unknown')
  const [showInstall, setShowInstall] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const userAgent = navigator.userAgent
    const isIOS = /iPad|iPhone|iPod/.test(userAgent)
    const isAndroid = /Android/.test(userAgent)
    const isMobile = /Mobile|Android|iPhone|iPad/.test(userAgent)
    
    if (isIOS) {
      setDeviceType('ios')
    } else if (isAndroid) {
      setDeviceType('android')
    } else if (isMobile) {
      setDeviceType('android')
    } else {
      setDeviceType('desktop')
    }

    // Check if already installed
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
                     (window.navigator as any).standalone === true
    
    // Only show install button if not already installed
    if (!standalone) {
      setShowInstall(true)
    }

    // Capture the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault()
      // Stash the event so it can be triggered later
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowInstall(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // For Chrome/Edge/Android - trigger native install prompt
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      
      if (outcome === 'accepted') {
        console.log('User accepted the install prompt')
      } else {
        console.log('User dismissed the install prompt')
      }
      
      setDeferredPrompt(null)
      setShowInstall(false)
    } else {
      // For iOS or other browsers - redirect to install instructions
      const installInfo = getInstallInfo()
      window.location.href = installInfo.link
    }
  }

  if (!showInstall) {
    return null
  }

  const getInstallInfo = () => {
    switch (deviceType) {
      case 'ios':
        return {
          icon: <IoPhonePortrait className="w-4 h-4" />,
          text: 'Install',
          link: '/install-ios',
          title: 'Install on iPhone/iPad'
        }
      case 'android':
        return {
          icon: <IoDownload className="w-4 h-4" />,
          text: 'Install',
          link: '/install-android',
          title: 'Install on Android'
        }
      case 'desktop':
        return {
          icon: <IoDownload className="w-4 h-4" />,
          text: 'Install',
          link: '/install',
          title: 'Install Textenger'
        }
      default:
        return {
          icon: <IoDownload className="w-4 h-4" />,
          text: 'Install',
          link: '/install',
          title: 'Install Textenger'
        }
    }
  }

  const installInfo = getInstallInfo()

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleInstallClick}
      className="text-muted-foreground hover:text-foreground flex items-center gap-1"
      title={installInfo.title}
    >
      {installInfo.icon}
      <span className="hidden sm:inline text-xs">{installInfo.text}</span>
    </Button>
  )
}
