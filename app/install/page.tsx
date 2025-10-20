"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { IoDownload, IoPhonePortrait, IoPhonePortraitOutline, IoCheckmark } from "react-icons/io5"
import Link from "next/link"

export default function InstallPage() {
  const [deviceType, setDeviceType] = useState<'ios' | 'android' | 'desktop' | 'unknown'>('unknown')
  const [isInstalled, setIsInstalled] = useState(false)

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
      setDeviceType('android') // Default mobile to Android
    } else {
      setDeviceType('desktop')
    }

    // Check if already installed
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
                     (window.navigator as any).standalone === true
    setIsInstalled(standalone)
  }, [])

  if (isInstalled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <IoCheckmark className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">App Installed!</h1>
          <p className="text-gray-600 mb-6">
            Textenger is already installed on your device. You can find it in your app drawer or home screen.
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

  const installOptions = [
    {
      platform: 'iOS',
      icon: <IoPhonePortrait className="w-12 h-12 text-blue-600" />,
      description: 'Install on iPhone or iPad',
      link: '/install-ios',
      color: 'from-blue-500 to-blue-600',
      hoverColor: 'hover:from-blue-600 hover:to-blue-700'
    },
    {
      platform: 'Android',
      icon: <IoPhonePortraitOutline className="w-12 h-12 text-green-600" />,
      description: 'Install on Android phone or tablet',
      link: '/install-android',
      color: 'from-green-500 to-green-600',
      hoverColor: 'hover:from-green-600 hover:to-green-700'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Install Textenger</h1>
          <p className="text-xl text-gray-600 mb-2">Get the full app experience on your mobile device</p>
          <p className="text-gray-500">Choose your platform below for installation instructions</p>
        </div>

        {/* Device Detection */}
        {deviceType !== 'unknown' && (
          <Card className="p-4 mb-8 bg-blue-50 border-blue-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <IoDownload className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  Detected: {deviceType === 'ios' ? 'iOS Device' : deviceType === 'android' ? 'Android Device' : 'Desktop'}
                </p>
                <p className="text-sm text-gray-600">
                  {deviceType === 'ios' || deviceType === 'android' 
                    ? 'We recommend installing the app for the best experience'
                    : 'Open this page on your mobile device to install the app'
                  }
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Platform Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {installOptions.map((option, index) => (
            <Link key={index} href={option.link}>
              <Card className="p-8 text-center hover:shadow-lg transition-all duration-200 cursor-pointer group">
                <div className={`w-20 h-20 bg-gradient-to-br ${option.color} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform duration-200`}>
                  {option.icon}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{option.platform}</h3>
                <p className="text-gray-600 mb-6">{option.description}</p>
                <Button 
                  className={`w-full bg-gradient-to-r ${option.color} ${option.hoverColor} text-white`}
                  size="lg"
                >
                  <IoDownload className="w-5 h-5 mr-2" />
                  Install for {option.platform}
                </Button>
              </Card>
            </Link>
          ))}
        </div>

        {/* Benefits */}
        <Card className="p-8 mb-8 bg-gradient-to-r from-purple-50 to-pink-50">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Why Install the App?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <IoCheckmark className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Push Notifications</h4>
              <p className="text-sm text-gray-600">Get instant alerts for new messages</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <IoCheckmark className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Offline Access</h4>
              <p className="text-sm text-gray-600">Read messages even without internet</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <IoCheckmark className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Faster Loading</h4>
              <p className="text-sm text-gray-600">Optimized performance and speed</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <IoCheckmark className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Home Screen Icon</h4>
              <p className="text-sm text-gray-600">Easy access from your device</p>
            </div>
          </div>
        </Card>

        {/* Continue in Browser */}
        <div className="text-center">
          <Button 
            onClick={() => window.location.href = '/chat'}
            variant="outline"
            size="lg"
            className="mr-4"
          >
            Continue in Browser
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            You can always install the app later for the best experience
          </p>
        </div>
      </div>
    </div>
  )
}
