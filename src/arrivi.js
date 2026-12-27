import { server } from './server.js'

// Foto preparate fuori dall'app: stanno cifrate fra i file del sito (public/arrivi) e la chiave e' solo
// nella riga del capo (foto = 'arrivo:<file>:<chiave>'), che legge solo chi e' di casa. La prima volta
// che l'app si apre le porta nell'archivio privato.
let inCorso = null
const byte = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))

async function porta({ id, foto }) {
  const [, file, chiave] = foto.split(':')
  const r = await fetch(`arrivi/${file}`)
  if (!r.ok) throw new Error('arrivo')
  const dati = new Uint8Array(await r.arrayBuffer())
  const k = await crypto.subtle.importKey('raw', byte(chiave), 'AES-GCM', false, ['decrypt'])
  const chiaro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dati.slice(0, 12) }, k, dati.slice(12))
  const percorso = `${crypto.randomUUID()}.webp`
  const secchio = server.storage.from('armadio')
  const su = await secchio.upload(percorso, new Blob([chiaro], { type: 'image/webp' }), { contentType: 'image/webp' })
  if (su.error) throw su.error
  // solo se nel frattempo non e' stata caricata un'altra foto
  const { data, error } = await server.from('capi').update({ foto: percorso }).eq('id', id).eq('foto', foto).select('id')
  if (error || !data.length) await secchio.remove([percorso])
  if (error) throw error
}

export const inArrivo = (capi) => capi.filter((c) => c.foto?.startsWith('arrivo:'))

export function sistema(capi) {
  inCorso ??= (async () => {
    let fatte = 0
    for (const c of inArrivo(capi)) await porta(c).then(() => fatte++, () => {})
    return fatte
  })().finally(() => { inCorso = null })
  return inCorso
}
