import type { Config } from '@netlify/functions'
import { handleDeck } from '../../server/access'
import { blobsKV } from '../../server/blobs'
import { PAID_DECKS } from '../../server/decks'
import { json, missingEnv, readEnv } from '../../server/env'

/** GET /api/mazo?id=parejas-soft — contenido del mazo pago, con token. */
export default async (req: Request) => {
  const env = readEnv()
  if (!env) return json(500, { ok: false, error: 'sin_configurar', faltan: missingEnv() })
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  const id = new URL(req.url).searchParams.get('id') ?? ''
  const r = await handleDeck(token, id, env, blobsKV(), PAID_DECKS)
  return json(r.status, r.body)
}

export const config: Config = { path: '/api/mazo' }
