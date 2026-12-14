import type { Config } from '@netlify/functions'
import { dailyBackup } from '../../server/backup'
import { blobsKV } from '../../server/blobs'

/** Copia diaria del registro de compras al depósito «presentes-respaldos» (últimos 30 días). */
export default async () => {
  const r = await dailyBackup(blobsKV(), blobsKV('presentes-respaldos'), new Date())
  console.log(`respaldo ${r.fecha}: ${r.compras} compras, ${r.borradas} copias viejas borradas`)
}

export const config: Config = { schedule: '@daily' }
