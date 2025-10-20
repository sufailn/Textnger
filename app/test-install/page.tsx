"use client"

import { BrowserInstallButton } from "@/components/browser-install-button"
import { SmartInstallButton } from "@/components/smart-install-button"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function TestInstallPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Install Options Test Page
          </h1>
          <p className="text-lg text-gray-600">
            This page demonstrates all the different install methods available in Textenger
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Browser Install Button - Inline */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Browser Install Button - Inline
            </h2>
            <p className="text-gray-600 mb-4">
              Simple button that triggers browser's native install prompt
            </p>
            <div className="flex gap-2">
              <BrowserInstallButton variant="inline" showText={true} />
            </div>
            <div className="mt-4 p-3 bg-gray-100 rounded text-sm">
              <strong>Location:</strong> Can be placed anywhere<br />
              <strong>Behavior:</strong> Triggers native install dialog<br />
              <strong>Support:</strong> Chrome, Edge, Android
            </div>
          </Card>

          {/* Smart Install Button */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Smart Install Button
            </h2>
            <p className="text-gray-600 mb-4">
              Intelligent button that adapts to device and browser
            </p>
            <div className="flex gap-2">
              <SmartInstallButton />
            </div>
            <div className="mt-4 p-3 bg-gray-100 rounded text-sm">
              <strong>Location:</strong> Header navigation<br />
              <strong>Behavior:</strong> Native prompt or redirect to instructions<br />
              <strong>Support:</strong> All devices/browsers
            </div>
          </Card>

          {/* Browser Install Button - Banner */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Browser Install Banner (Top)
            </h2>
            <p className="text-gray-600 mb-4">
              Full-width banner at top of page (not shown here to avoid clutter)
            </p>
            <div className="border-2 border-dashed border-gray-300 p-4 rounded bg-white">
              <p className="text-sm text-gray-500 text-center">
                Banner variant appears at top of viewport
              </p>
            </div>
            <div className="mt-4 p-3 bg-gray-100 rounded text-sm">
              <strong>Location:</strong> Fixed at top of page<br />
              <strong>Behavior:</strong> Dismissable with 7-day timeout<br />
              <strong>Best for:</strong> High visibility campaigns
            </div>
          </Card>

          {/* Browser Install Button - Floating */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Browser Install Card (Floating)
            </h2>
            <p className="text-gray-600 mb-4">
              Floating card at bottom-right (currently active on this page)
            </p>
            <div className="border-2 border-dashed border-gray-300 p-4 rounded bg-white">
              <p className="text-sm text-gray-500 text-center">
                Look at bottom-right corner →
              </p>
            </div>
            <div className="mt-4 p-3 bg-gray-100 rounded text-sm">
              <strong>Location:</strong> Fixed bottom-right<br />
              <strong>Behavior:</strong> Non-intrusive, dismissable<br />
              <strong>Best for:</strong> Default install prompts
            </div>
          </Card>
        </div>

        {/* Browser Compatibility */}
        <Card className="p-6 mb-8 bg-gradient-to-r from-purple-50 to-pink-50">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Browser Compatibility
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4">Browser</th>
                  <th className="text-center py-2 px-4">Native Prompt</th>
                  <th className="text-center py-2 px-4">Manual Install</th>
                  <th className="text-left py-2 px-4">Notes</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-2 px-4 font-medium">Chrome Android</td>
                  <td className="text-center py-2 px-4">✅</td>
                  <td className="text-center py-2 px-4">✅</td>
                  <td className="py-2 px-4 text-gray-600">Full support</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 px-4 font-medium">Chrome Desktop</td>
                  <td className="text-center py-2 px-4">✅</td>
                  <td className="text-center py-2 px-4">✅</td>
                  <td className="py-2 px-4 text-gray-600">Full support</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 px-4 font-medium">Edge Desktop</td>
                  <td className="text-center py-2 px-4">✅</td>
                  <td className="text-center py-2 px-4">✅</td>
                  <td className="py-2 px-4 text-gray-600">Full support</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 px-4 font-medium">Safari iOS</td>
                  <td className="text-center py-2 px-4">❌</td>
                  <td className="text-center py-2 px-4">✅</td>
                  <td className="py-2 px-4 text-gray-600">Manual Add to Home Screen</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 px-4 font-medium">Safari Mac</td>
                  <td className="text-center py-2 px-4">❌</td>
                  <td className="text-center py-2 px-4">⚠️</td>
                  <td className="py-2 px-4 text-gray-600">Limited support</td>
                </tr>
                <tr>
                  <td className="py-2 px-4 font-medium">Firefox</td>
                  <td className="text-center py-2 px-4">⚠️</td>
                  <td className="text-center py-2 px-4">✅</td>
                  <td className="py-2 px-4 text-gray-600">Varies by platform</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>

        {/* Testing Instructions */}
        <Card className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            How to Test Install Features
          </h2>
          <div className="space-y-4">
            <div className="p-4 border-l-4 border-blue-500 bg-blue-50">
              <h3 className="font-semibold text-gray-900 mb-2">
                1. Chrome/Edge Desktop
              </h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                <li>Open this page in Chrome or Edge</li>
                <li>Wait 30-60 seconds for PWA criteria check</li>
                <li>Look for install icon (⊕) in address bar</li>
                <li>Click any install button on this page</li>
                <li>Browser shows native install dialog</li>
                <li>Click "Install" - app opens in standalone window</li>
              </ol>
            </div>

            <div className="p-4 border-l-4 border-green-500 bg-green-50">
              <h3 className="font-semibold text-gray-900 mb-2">
                2. Chrome Android
              </h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                <li>Open app URL in Chrome on Android</li>
                <li>Browser may show automatic install banner</li>
                <li>Or tap install button on page</li>
                <li>Confirm installation</li>
                <li>App appears on home screen and app drawer</li>
              </ol>
            </div>

            <div className="p-4 border-l-4 border-purple-500 bg-purple-50">
              <h3 className="font-semibold text-gray-900 mb-2">
                3. Safari iOS
              </h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                <li>Open app URL in Safari on iPhone/iPad</li>
                <li>Tap Share button (bottom center)</li>
                <li>Scroll down and tap "Add to Home Screen"</li>
                <li>Tap "Add" in top right</li>
                <li>App icon appears on home screen</li>
              </ol>
            </div>
          </div>
        </Card>

        {/* Navigation Links */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Related Pages
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/install">
              <Button variant="outline" className="w-full">
                Universal Install Page
              </Button>
            </Link>
            <Link href="/install-ios">
              <Button variant="outline" className="w-full">
                iOS Install Guide
              </Button>
            </Link>
            <Link href="/install-android">
              <Button variant="outline" className="w-full">
                Android Install Guide
              </Button>
            </Link>
            <Link href="/pwa-status">
              <Button variant="outline" className="w-full">
                PWA Status Check
              </Button>
            </Link>
            <Link href="/chat">
              <Button variant="outline" className="w-full">
                Go to Chat
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="w-full">
                Home
              </Button>
            </Link>
          </div>
        </Card>

        {/* Developer Info */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            <strong>Note:</strong> The floating install card is currently active on this page.
            Look for it at the bottom-right corner if your browser supports PWA installation.
          </p>
          <p className="mt-2">
            For detailed documentation, see <code className="bg-gray-200 px-2 py-1 rounded">INSTALL_FEATURES.md</code>
          </p>
        </div>
      </div>
    </div>
  )
}

