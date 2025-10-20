// Client-side environment utilities
export function isProduction(): boolean {
  return typeof window !== 'undefined' && window.location.hostname !== 'localhost'
}

export function isDevelopment(): boolean {
  return typeof window !== 'undefined' && window.location.hostname === 'localhost'
}

export function getBaseUrl(): string {
  if (typeof window === 'undefined') return ''
  return window.location.origin
}
