import { useSyncExternalStore } from 'react'

/*
 * Remembers on this device that someone has registered, so coming back shows "You're already
 * signed up" instead of a blank form. The sign-up sheet is what really stops repeats (it doesn't
 * save a second one with the same email or Discord username); this just saves people from filling the form in again.
 */

const STORAGE_KEY = 'cwp-hackathon-registered'
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/** The stored name, '' if registered without one, or null if this device hasn't registered. */
export function rememberedRegistration(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage can be blocked (private browsing, strict settings). Then we just don't remember.
    return null
  }
}

export function rememberRegistration(name: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, name.trim())
  } catch {
    // Blocked storage: see rememberedRegistration.
  }
  notify()
}

export function forgetRegistration(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Blocked storage: see rememberedRegistration.
  }
  notify()
}

/** Who registered on this device, kept in sync across tabs. Null during the static build. */
export function useRememberedRegistration(): string | null {
  return useSyncExternalStore(subscribe, rememberedRegistration, () => null)
}
