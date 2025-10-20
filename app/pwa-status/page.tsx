"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { IoCheckmarkCircle, IoCloseCircle, IoWarning, IoRefresh } from "react-icons/io5"

export default function PWAStatusPage() {
  const [status, setStatus] = useState({
    isInstallable: false,
    isInstalled: false,
    serviceWorkerRegistered: false,
    manifestValid: false,
    offlineReady: false,
    deviceType: 'unknown',
    browser: 'unknown'
  })

  useEffect(() => {
    checkPWAStatus()
  }, [])

  const checkPWAStatus = async () => {
    // Check if installed
    const isInstalled = window.matchMedia('(display-mode: standalone)').matches ||
                       (window.navigator as any).standalone === true

    // Check device type
    const userAgent = navigator.userAgent
    const isIOS = /iPad|iPhone|iPod/.test(userAgent)
    const isAndroid = /Android/.test(userAgent)
    const deviceType = isIOS ? 'iOS' : isAndroid ? 'Android' : 'Desktop'

    // Check browser
    const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent)
    const isChrome = /Chrome/.test(userAgent)
    const isFirefox = /Firefox/.test(userAgent)
    const browser = isSafari ? 'Safari' : isChrome ? 'Chrome' : isFirefox ? 'Firefox' : 'Other'

    // Check Service Worker
    let serviceWorkerRegistered = false
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration()
        serviceWorkerRegistered = !!registration
      } catch (error) {
        console.error('Error checking service worker:', error)
      }
    }

    // Check Manifest
    let manifestValid = false
    try {
      const manifestLink = document.querySelector('link[rel="manifest"]')
      if (manifestLink) {
        const response = await fetch('/manifest.json')
        manifestValid = response.ok
      }
    } catch (error) {
      console.error('Error checking manifest:', error)
    }

    // Check if installable (beforeinstallprompt event)
    let isInstallable = false
    window.addEventListener('beforeinstallprompt', () => {
      isInstallable = true
    })

    setStatus({
      isInstallable,
      isInstalled,
      serviceWorkerRegistered,
      manifestValid,
      offlineReady: serviceWorkerRegistered,
      deviceType,
      browser
    })
  }

  const StatusItem = ({ title, value, description }: any) => (
    <div className="flex items-start gap-4 p-4 border rounded-lg">
      <div className="flex-shrink-0 mt-1">
        {value ? (
          <IoCheckmarkCircle className="w-6 h-6 text-green-600" />
        ) : (
          <IoCloseCircle className="w-6 h-6 text-red-600" />
        )}
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">PWA Status Check</h1>
          <p className="text-gray-600">Check if Textenger is ready to be installed as a web app</p>
        </div>

        {/* Device Info */}
        <Card className="p-6 mb-6 bg-gradient-to-r from-purple-50 to-pink-50">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Device Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Device Type</p>
              <p className="text-lg font-semibold text-gray-900">{status.deviceType}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Browser</p>
              <p className="text-lg font-semibold text-gray-900">{status.browser}</p>
            </div>
          </div>
        </Card>

        {/* PWA Status */}
        <Card className="p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">PWA Features</h2>
            <Button onClick={checkPWAStatus} size="sm" variant="outline">
              <IoRefresh className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>

          <div className="space-y-4">
            <StatusItem
              title="App Installed"
              value={status.isInstalled}
              description={status.isInstalled 
                ? "Textenger is installed as a web app on this device" 
                : "App is not yet installed. Visit /install to get installation instructions"
              }
            />

            <StatusItem
              title="Service Worker"
              value={status.serviceWorkerRegistered}
              description={status.serviceWorkerRegistered 
                ? "Service worker is active - offline support enabled" 
                : "Service worker not registered - offline support unavailable"
              }
            />

            <StatusItem
              title="Web App Manifest"
              value={status.manifestValid}
              description={status.manifestValid 
                ? "Manifest file is valid and accessible" 
                : "Manifest file not found or invalid"
              }
            />

            <StatusItem
              title="Offline Ready"
              value={status.offlineReady}
              description={status.offlineReady 
                ? "App can work offline with cached content" 
                : "Offline functionality not available"
              }
            />
          </div>
        </Card>

        {/* Installation Status */}
        {!status.isInstalled && (
          <Card className="p-6 mb-6 bg-yellow-50 border-yellow-200">
            <div className="flex items-start gap-4">
              <IoWarning className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">App Not Installed</h3>
                <p className="text-sm text-gray-600 mb-4">
                  To get the best experience, install Textenger as a web app on your device.
                </p>
                <div className="flex gap-2">
                  <Button onClick={() => window.location.href = '/install'}>
                    Install Textenger
                  </Button>
                  {status.deviceType === 'iOS' && (
                    <Button variant="outline" onClick={() => window.location.href = '/install-ios'}>
                      iOS Instructions
                    </Button>
                  )}
                  {status.deviceType === 'Android' && (
                    <Button variant="outline" onClick={() => window.location.href = '/install-android'}>
                      Android Instructions
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        )}

        {status.isInstalled && (
          <Card className="p-6 mb-6 bg-green-50 border-green-200">
            <div className="flex items-start gap-4">
              <IoCheckmarkCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">App Successfully Installed!</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Textenger is installed as a web app on your device. You can use it like a native app!
                </p>
                <Button onClick={() => window.location.href = '/chat'}>
                  Go to Chat
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Features */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">PWA Features Included</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <IoCheckmarkCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-gray-900">Offline Support</h4>
                <p className="text-sm text-gray-600">Works without internet connection</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <IoCheckmarkCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-gray-900">Home Screen Icon</h4>
                <p className="text-sm text-gray-600">Add to home screen like native apps</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <IoCheckmarkCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-gray-900">Push Notifications</h4>
                <p className="text-sm text-gray-600">Receive real-time message alerts</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <IoCheckmarkCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-gray-900">Fast Loading</h4>
                <p className="text-sm text-gray-600">Cached resources for instant access</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <IoCheckmarkCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-gray-900">Standalone Mode</h4>
                <p className="text-sm text-gray-600">Full-screen app experience</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <IoCheckmarkCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-gray-900">Auto Updates</h4>
                <p className="text-sm text-gray-600">Always get the latest version</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
