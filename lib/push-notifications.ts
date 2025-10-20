import { playPermissionGrantedSound } from './notification-sound'

// Push notification utilities for iOS PWA
export class PushNotificationManager {
  private static instance: PushNotificationManager
  private registration: ServiceWorkerRegistration | null = null

  static getInstance(): PushNotificationManager {
    if (!PushNotificationManager.instance) {
      PushNotificationManager.instance = new PushNotificationManager()
    }
    return PushNotificationManager.instance
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications')
      return 'denied'
    }

    if (Notification.permission === 'granted') {
      return 'granted'
    }

    if (Notification.permission === 'denied') {
      return 'denied'
    }

    const permission = await Notification.requestPermission()
    
    // Play sound when permission is granted
    if (permission === 'granted') {
      await playPermissionGrantedSound()
    }
    
    return permission
  }

  async registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Worker not supported')
      return null
    }

    try {
      this.registration = await navigator.serviceWorker.register('/sw.js')
      console.log('Service Worker registered successfully')
      return this.registration
    } catch (error) {
      console.error('Service Worker registration failed:', error)
      return null
    }
  }

  async subscribeToPush(): Promise<PushSubscription | null> {
    if (!this.registration) {
      console.warn('Service Worker not registered')
      return null
    }

    try {
      // For now, skip VAPID key to avoid process access
      const subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true
      })
      
      console.log('Push subscription successful')
      return subscription
    } catch (error) {
      console.error('Push subscription failed:', error)
      return null
    }
  }

  async sendSubscriptionToServer(subscription: PushSubscription): Promise<boolean> {
    try {
      const response = await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subscription),
      })

      return response.ok
    } catch (error) {
      console.error('Failed to send subscription to server:', error)
      return false
    }
  }

  async showNotification(title: string, options: NotificationOptions = {}): Promise<void> {
    if (Notification.permission !== 'granted') {
      console.warn('Notification permission not granted')
      return
    }

    const defaultOptions: NotificationOptions = {
      icon: '/icons/textenger.png',
      badge: '/icons/textenger.png',
      tag: 'textenger-message',
      requireInteraction: false,
      ...options
    }

    const notification = new Notification(title, defaultOptions)

    // Auto-close after 5 seconds
    setTimeout(() => {
      notification.close()
    }, 5000)

    return new Promise((resolve) => {
      notification.onclose = () => resolve()
    })
  }

  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4)
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }
}

// Initialize push notifications
export async function initializePushNotifications(): Promise<boolean> {
  // Check if we're in browser environment
  if (typeof window === 'undefined') {
    return false
  }

  // Check if required APIs are available
  if (!('serviceWorker' in navigator) || !('Notification' in window)) {
    console.warn('Push notifications not supported in this browser')
    return false
  }

  const pushManager = PushNotificationManager.getInstance()
  
  try {
    // Request permission (will play sound if granted)
    const permission = await pushManager.requestPermission()
    if (permission !== 'granted') {
      console.warn('Notification permission denied')
      return false
    }

    // Register service worker
    const registration = await pushManager.registerServiceWorker()
    if (!registration) {
      console.warn('Service Worker registration failed')
      return false
    }

    // Subscribe to push notifications
    const subscription = await pushManager.subscribeToPush()
    if (!subscription) {
      console.warn('Push subscription failed')
      return false
    }

    // Send subscription to server
    const success = await pushManager.sendSubscriptionToServer(subscription)
    if (!success) {
      console.warn('Failed to send subscription to server')
      return false
    }

    console.log('Push notifications initialized successfully')
    return true
  } catch (error) {
    console.error('Error initializing push notifications:', error)
    return false
  }
}
