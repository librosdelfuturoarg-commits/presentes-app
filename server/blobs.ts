/** Adaptador de Netlify Blobs con lectura consistente (strong). */
import { getStore } from '@netlify/blobs'
import type { KV } from './core'

export function blobsKV(name = 'presentes-acceso'): KV {
  const store = getStore({ name, consistency: 'strong' })
  return {
    async get<T>(key: string) {
      return ((await store.get(key, { type: 'json' })) as T | null) ?? null
    },
    async set<T>(key: string, value: T) {
      await store.setJSON(key, value)
    },
  }
}
