'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { INITIAL_PERSONAS, type Persona } from '@/types/social';

const STORAGE_KEY = 'social-media-prop:personas:v1';
const STORAGE_EVENT = 'social-media-prop:personas-updated';

let cachedRaw: string | null = null;
let cachedParsed: Persona[] = INITIAL_PERSONAS;

function getSnapshot(): Persona[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as Persona[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedParsed = parsed;
        return cachedParsed;
      }
    }
  } catch {
    // Ignore malformed localStorage
  }
  cachedParsed = INITIAL_PERSONAS;
  return cachedParsed;
}

function getServerSnapshot(): Persona[] {
  return INITIAL_PERSONAS;
}

function subscribe(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(STORAGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(STORAGE_EVENT, handler);
  };
}

export function usePersonas() {
  const personas = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setPersonas = useCallback((next: Persona[]) => {
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedParsed = next;
      window.dispatchEvent(new Event(STORAGE_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const resetPersonas = useCallback(() => {
    setPersonas(INITIAL_PERSONAS);
  }, [setPersonas]);

  return { personas, setPersonas, resetPersonas };
}
