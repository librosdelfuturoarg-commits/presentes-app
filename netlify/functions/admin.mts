import type { Config, Context } from '@netlify/functions'
import { handleAdmin } from '../../server/admin'
import { blobsKV } from '../../server/blobs'
import { json, missingEnv, readAdminSecret, readEnv } from '../../server/env'

/** POST /api/admin — { accion: 'ver' | 'liberar' | 'reintentos', pedido, email? } con «Authorization: Bearer <ADMIN_SECRET>». */
export default async (req: Request, context: Context) => {
  if (req.method !== 'POST') return json(405, { ok: false })
  const env = readEnv()
  if (!env) return json(500, { ok: false, error: 'sin_configurar', faltan: missingEnv() })
  const admin = readAdminSecret()
  if (!admin) return json(500, { ok: false, error: 'sin_configurar', faltan: ['ADMIN_SECRET'] })
  let input: Record<string, unknown> = {}
  try {
    input = await req.json()
  } catch {
    return json(400, { ok: false, error: 'datos_invalidos' })
  }
  const r = await handleAdmin(input, req.headers.get('authorization') ?? '', context.ip ?? 'desconocida', admin, env, blobsKV(), new Date(), blobsKV('presentes-respaldos'))
  return json(r.status, r.body)
}

export const config: Config = { path: '/api/admin' }
