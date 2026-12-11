import type { Config } from '@netlify/functions'
import { handleStatus } from '../../server/access'
import { blobsKV } from '../../server/blobs'
import { json, missingEnv, readEnv } from '../../server/env'

/** GET /api/estado — revalidación silenciosa del acceso. */
export default async (req: Request) => {
  const env = readEnv()
  if (!env) return json(500, { ok: false, error: 'sin_configurar', faltan: missingEnv() })
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  const r = await handleStatus(token, env, blobsKV())
  return json(r.status, r.body)
}

export const config: Config = { path: '/api/estado' }
