"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { IoDownload, IoShare, IoAdd, IoCheckmark } from "react-icons/io5"

export default function InstallIOSPage() {
  const [isIOS, setIsIOS] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    const isSafari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent)
    setIsIOS(iOS && isSafari)

    // Check if already installed
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
                     (window.navigator as any).standalone === true
    setIsInstalled(standalone)
  }, [])

  const steps = [
    {
      icon: <IoShare className="w-8 h-8 text-blue-600" />,
      title: "Tap the Share Button",
      description: "Look for the share icon at the bottom of your Safari browser",
      tip: "It's usually in the center of the bottom toolbar"
    },
    {
      icon: <IoAdd className="w-8 h-8 text-green-600" />,
      title: "Scroll Down to 'Add to Home Screen'",
      description: "In the share menu, scroll down to find the 'Add to Home Screen' option",
      tip: "You might need to scroll past other sharing options"
    },
    {
      icon: <IoCheckmark className="w-8 h-8 text-purple-600" />,
      title: "Tap 'Add' to Confirm",
      description: "Tap the 'Add' button in the top right corner to install the app",
      tip: "You can customize the app name if you want"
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
            Textenger is now installed on your home screen. You can find it among your other apps.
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

  if (!isIOS) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <IoDownload className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Install Textenger</h1>
          <p className="text-gray-600 mb-6">
            This page is optimized for iOS Safari. Please open this page on your iPhone or iPad to install the app.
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Install Textenger on iPhone</h1>
          <p className="text-gray-600">
            Get the full app experience with push notifications and offline access
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-6 mb-8">
          {steps.map((step, index) => (
            <Card key={index} className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                    {step.icon}
                  </div>
                  <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold mt-2 mx-auto">
                    {index + 1}
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-600 mb-2">{step.description}</p>
                  <p className="text-sm text-blue-600 font-medium">💡 {step.tip}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Benefits */}
        <Card className="p-6 mb-8 bg-gradient-to-r from-blue-50 to-purple-50">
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
              <span className="text-gray-700">Home screen icon</span>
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
