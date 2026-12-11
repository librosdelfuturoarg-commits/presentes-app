import type { Config, Context } from '@netlify/functions'
import { handleActivate } from '../../server/access'
import { blobsKV } from '../../server/blobs'
import { json, missingEnv, readEnv } from '../../server/env'

/** POST /api/activar — { email, pedido, dispositivo } → token de acceso. */
export default async (req: Request, context: Context) => {
  if (req.method !== 'POST') return json(405, { ok: false })
  const env = readEnv()
  if (!env) return json(500, { ok: false, error: 'sin_configurar', faltan: missingEnv() })
  let input: Record<string, unknown> = {}
  try {
    input = await req.json()
  } catch {
    return json(400, { ok: false, error: 'datos_invalidos' })
  }
  const r = await handleActivate(input, context.ip ?? 'desconocida', env, blobsKV(), new Date())
  return json(r.status, r.body)
}

export const config: Config = { path: '/api/activar' }
