import { useSyncExternalStore } from 'react'

// Consent to load content from YouTube. Nothing is requested from YouTube until the visitor accepts.
const KEY = 'xo-video-consent'
const listeners = new Set<() => void>()
// Used when the browser blocks storage: the choice then lasts until the page is closed.
let remembered = false

export function hasVideoConsent() {
  try {
    return localStorage.getItem(KEY) === 'yes'
  } catch {
    return remembered
  }
}

export function setVideoConsent(allowed: boolean) {
  remembered = allowed
  try {
    if (allowed) localStorage.setItem(KEY, 'yes')
    else localStorage.removeItem(KEY)
  } catch {
    // Storage is unavailable; the in-memory value above still applies.
  }
  listeners.forEach((notify) => notify())
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  window.addEventListener('storage', notify)
  return () => {
    listeners.delete(notify)
    window.removeEventListener('storage', notify)
  }
}

export const useVideoConsent = () => useSyncExternalStore(subscribe, hasVideoConsent)
