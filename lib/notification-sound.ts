/**
 * Notification Sound Manager
 * Handles playing notification sounds for messages and permission grants
 */

export class NotificationSound {
  private static instance: NotificationSound
  private audioContext: AudioContext | null = null
  private enabled: boolean = true
  private permissionGrantSound: HTMLAudioElement | null = null
  private messageSound: HTMLAudioElement | null = null

  private constructor() {
    if (typeof window !== 'undefined') {
      // Initialize audio context
      try {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      } catch (e) {
        console.warn('Web Audio API not supported')
      }

      // Create audio elements with notification sounds
      this.initializeSounds()
    }
  }

  static getInstance(): NotificationSound {
    if (!NotificationSound.instance) {
      NotificationSound.instance = new NotificationSound()
    }
    return NotificationSound.instance
  }

  private initializeSounds() {
    // Permission granted sound (success chime)
    this.permissionGrantSound = new Audio()
    this.permissionGrantSound.volume = 0.5
    
    // Message notification sound (gentle ping)
    this.messageSound = new Audio()
    this.messageSound.volume = 0.4

    // Use data URIs for sounds (embedded audio)
    // Permission sound - Success chime (higher frequency)
    this.permissionGrantSound.src = this.createPermissionSound()
    
    // Message sound - Notification ping (gentle)
    this.messageSound.src = this.createMessageSound()
  }

  /**
   * Create permission granted sound using Web Audio API
   * Returns a data URI with synthesized audio
   */
  private createPermissionSound(): string {
    // Create a pleasant "success" chime sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const duration = 0.3
    const sampleRate = audioContext.sampleRate
    const numSamples = duration * sampleRate
    const buffer = audioContext.createBuffer(1, numSamples, sampleRate)
    const channel = buffer.getChannelData(0)

    // Generate a pleasant chime (C5 -> E5 -> G5)
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate
      const envelope = Math.exp(-5 * t) // Decay envelope
      
      // Three notes: C5 (523Hz), E5 (659Hz), G5 (784Hz)
      const freq1 = 523 * (t < 0.1 ? 1 : 0)
      const freq2 = 659 * (t >= 0.1 && t < 0.2 ? 1 : 0)
      const freq3 = 784 * (t >= 0.2 ? 1 : 0)
      
      channel[i] = envelope * 0.3 * (
        Math.sin(2 * Math.PI * freq1 * t) +
        Math.sin(2 * Math.PI * freq2 * t) +
        Math.sin(2 * Math.PI * freq3 * t)
      )
    }

    return this.bufferToWaveDataURI(buffer)
  }

  /**
   * Create message notification sound using Web Audio API
   * Returns a data URI with synthesized audio
   */
  private createMessageSound(): string {
    // Create a gentle notification ping
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const duration = 0.2
    const sampleRate = audioContext.sampleRate
    const numSamples = duration * sampleRate
    const buffer = audioContext.createBuffer(1, numSamples, sampleRate)
    const channel = buffer.getChannelData(0)

    // Generate a gentle ping (A5 note at 880Hz)
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate
      const envelope = Math.exp(-10 * t) // Fast decay for ping effect
      channel[i] = envelope * 0.25 * Math.sin(2 * Math.PI * 880 * t)
    }

    return this.bufferToWaveDataURI(buffer)
  }

  /**
   * Convert AudioBuffer to Wave file data URI
   */
  private bufferToWaveDataURI(buffer: AudioBuffer): string {
    const length = buffer.length * 2 // 16-bit samples
    const arrayBuffer = new ArrayBuffer(44 + length)
    const view = new DataView(arrayBuffer)
    const channels = 1
    const sampleRate = buffer.sampleRate

    // Write WAV header
    this.writeString(view, 0, 'RIFF')
    view.setUint32(4, 36 + length, true)
    this.writeString(view, 8, 'WAVE')
    this.writeString(view, 12, 'fmt ')
    view.setUint32(16, 16, true) // fmt chunk size
    view.setUint16(20, 1, true) // PCM format
    view.setUint16(22, channels, true)
    view.setUint32(24, sampleRate, true)
    view.setUint32(28, sampleRate * 2, true) // byte rate
    view.setUint16(32, channels * 2, true) // block align
    view.setUint16(34, 16, true) // bits per sample
    this.writeString(view, 36, 'data')
    view.setUint32(40, length, true)

    // Write audio data
    const channelData = buffer.getChannelData(0)
    let offset = 44
    for (let i = 0; i < channelData.length; i++) {
      const sample = Math.max(-1, Math.min(1, channelData[i]))
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true)
      offset += 2
    }

    // Convert to base64
    const bytes = new Uint8Array(arrayBuffer)
    let binary = ''
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    
    return 'data:audio/wav;base64,' + btoa(binary)
  }

  private writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i))
    }
  }

  /**
   * Play sound when notification permission is granted
   */
  async playPermissionGranted(): Promise<void> {
    if (!this.enabled || !this.permissionGrantSound) return

    try {
      // Reset audio if it was playing
      this.permissionGrantSound.currentTime = 0
      await this.permissionGrantSound.play()
      console.log('🔔 Permission granted sound played')
    } catch (error) {
      console.warn('Could not play permission sound:', error)
    }
  }

  /**
   * Play sound when a new message notification arrives
   */
  async playMessageNotification(): Promise<void> {
    if (!this.enabled || !this.messageSound) return

    try {
      // Reset audio if it was playing
      this.messageSound.currentTime = 0
      await this.messageSound.play()
      console.log('🔔 Message notification sound played')
    } catch (error) {
      console.warn('Could not play message sound:', error)
    }
  }

  /**
   * Enable notification sounds
   */
  enable(): void {
    this.enabled = true
    localStorage.setItem('notification-sound-enabled', 'true')
  }

  /**
   * Disable notification sounds
   */
  disable(): void {
    this.enabled = false
    localStorage.setItem('notification-sound-enabled', 'false')
  }

  /**
   * Check if sounds are enabled
   */
  isEnabled(): boolean {
    if (typeof window === 'undefined') return false
    
    const stored = localStorage.getItem('notification-sound-enabled')
    if (stored === null) return true // Default to enabled
    return stored === 'true'
  }

  /**
   * Initialize sound settings from localStorage
   */
  loadSettings(): void {
    if (typeof window === 'undefined') return
    this.enabled = this.isEnabled()
  }
}

// Export singleton instance
export const notificationSound = NotificationSound.getInstance()

// Convenience functions
export const playPermissionGrantedSound = () => notificationSound.playPermissionGranted()
export const playMessageNotificationSound = () => notificationSound.playMessageNotification()
export const enableNotificationSounds = () => notificationSound.enable()
export const disableNotificationSounds = () => notificationSound.disable()
export const areNotificationSoundsEnabled = () => notificationSound.isEnabled()

