import type { Config } from '@netlify/functions'
import { handleWebhook, type ProductMap } from '../../server/impultienda'
import { blobsKV } from '../../server/blobs'
import { json, missingEnv, readEnv } from '../../server/env'
import productos from '../../server/productos.json'

/** POST /api/impultienda — avisos de Impultienda (pago confirmado, reembolso, contracargo). */
export default async (req: Request) => {
  if (req.method !== 'POST') return json(405, { ok: false })
  const env = readEnv()
  if (!env) return json(500, { ok: false, detalle: 'sin_configurar', faltan: missingEnv() })
  const raw = await req.text()
  const headers = Object.fromEntries(req.headers.entries())
  const r = await handleWebhook(headers, raw, env, blobsKV(), productos.productos as ProductMap, new Date())
  if (r.status === 401) console.warn('[webhook] firma inválida; headers recibidos:', Object.keys(headers).join(', '))
  else console.log('[webhook]', r.body.detalle)
  return json(r.status, r.body)
}

export const config: Config = { path: '/api/impultienda' }
