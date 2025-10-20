"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { IoDownload, IoShare, IoAdd, IoCheckmark, IoPhonePortrait } from "react-icons/io5"

export default function InstallAndroidPage() {
  const [isAndroid, setIsAndroid] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)

  useEffect(() => {
    const android = /Android/.test(navigator.userAgent)
    setIsAndroid(android)

    // Check if already installed
    const standalone = window.matchMedia('(display-mode: standalone)').matches
    setIsInstalled(standalone)

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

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
      console.log('User accepted the install prompt')
      setDeferredPrompt(null)
    }
  }

  const steps = [
    {
      icon: <IoDownload className="w-8 h-8 text-green-600" />,
      title: "Tap Install Button",
      description: "Look for the 'Install' or 'Add to Home Screen' button in your browser",
      tip: "It usually appears in the address bar or as a popup"
    },
    {
      icon: <IoAdd className="w-8 h-8 text-blue-600" />,
      title: "Confirm Installation",
      description: "Tap 'Install' or 'Add' when prompted to confirm the installation",
      tip: "You can customize the app name if you want"
    },
    {
      icon: <IoCheckmark className="w-8 h-8 text-purple-600" />,
      title: "App Installed Successfully",
      description: "The app will be added to your home screen and app drawer",
      tip: "You can now open it like any other app"
    }
  ]

  if (isInstalled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <IoCheckmark className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">App Installed!</h1>
          <p className="text-gray-600 mb-6">
            Textenger is now installed on your Android device. You can find it in your app drawer or home screen.
          </p>
          <Button 
            onClick={() => window.location.href = '/chat'}
            className="w-full"
          >
            Open Textenger
          </Button>
        </Card>
      </div>
    )
  }

  if (!isAndroid) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <IoPhonePortrait className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Install Textenger</h1>
          <p className="text-gray-600 mb-6">
            This page is optimized for Android devices. Please open this page on your Android phone or tablet to install the app.
          </p>
          <Button 
            onClick={() => window.location.href = '/chat'}
            className="w-full"
          >
            Go to Chat
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Install Textenger on Android</h1>
          <p className="text-gray-600">
            Get the full app experience with push notifications and offline access
          </p>
        </div>

        {/* Install Button */}
        {deferredPrompt && (
          <Card className="p-6 mb-8 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to Install!</h3>
              <p className="text-gray-600 mb-4">
                Your browser supports app installation. Click the button below to install Textenger.
              </p>
              <Button 
                onClick={handleInstallClick}
                className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700"
                size="lg"
              >
                <IoDownload className="w-5 h-5 mr-2" />
                Install Textenger
              </Button>
            </div>
          </Card>
        )}

        {/* Steps */}
        <div className="space-y-6 mb-8">
          {steps.map((step, index) => (
            <Card key={index} className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                    {step.icon}
                  </div>
                  <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold mt-2 mx-auto">
                    {index + 1}
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-600 mb-2">{step.description}</p>
                  <p className="text-sm text-green-600 font-medium">💡 {step.tip}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Manual Installation Steps */}
        {!deferredPrompt && (
          <Card className="p-6 mb-8 bg-yellow-50 border-yellow-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Manual Installation Steps</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-yellow-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">1</div>
                <p>Open the menu (three dots) in your browser</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-yellow-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">2</div>
                <p>Look for "Add to Home screen" or "Install app"</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-yellow-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">3</div>
                <p>Tap "Add" or "Install" to confirm</p>
              </div>
            </div>
          </Card>
        )}

        {/* Benefits */}
        <Card className="p-6 mb-8 bg-gradient-to-r from-green-50 to-blue-50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Why Install the App?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <IoCheckmark className="w-4 h-4 text-green-600" />
              </div>
              <span className="text-gray-700">Push notifications</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <IoCheckmark className="w-4 h-4 text-green-600" />
              </div>
              <span className="text-gray-700">Offline access</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <IoCheckmark className="w-4 h-4 text-green-600" />
              </div>
              <span className="text-gray-700">Faster loading</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <IoCheckmark className="w-4 h-4 text-green-600" />
              </div>
              <span className="text-gray-700">App drawer icon</span>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="text-center space-y-4">
          <Button 
            onClick={() => window.location.href = '/chat'}
            variant="outline"
            className="w-full"
          >
            Continue in Browser
          </Button>
          <p className="text-sm text-gray-500">
            Follow the steps above to install the app for the best experience
          </p>
        </div>
      </div>
    </div>
  )
}
