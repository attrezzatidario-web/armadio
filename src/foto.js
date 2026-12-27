import { server } from './server.js'

const secchio = () => server.storage.from('armadio')
const CACHE = 'armadio-foto'
const aperte = new Map() // percorso -> indirizzo locale

// Ogni foto ha un nome nuovo, quindi quella salvata sul telefono non invecchia mai.
export function leggiFoto(percorso) {
  if (!aperte.has(percorso)) {
    const p = (async () => {
      const chiave = new URL('foto/' + percorso, location.href).href
      const cache = await caches?.open(CACHE).catch(() => null)
      let blob = await (await cache?.match(chiave))?.blob()
      if (!blob) {
        const { data, error } = await secchio().download(percorso)
        if (error) throw error
        blob = data
        await cache?.put(chiave, new Response(blob)).catch(() => {})
      }
      return URL.createObjectURL(blob)
    })()
    p.catch(() => aperte.delete(percorso))
    aperte.set(percorso, p)
  }
  return aperte.get(percorso)
}

// Rimpicciolisce prima di caricare; i PNG restano PNG per non perdere lo sfondo trasparente.
async function riduci(file, lato = 1600) {
  const img = await createImageBitmap(file)
  const k = Math.min(1, lato / Math.max(img.width, img.height))
  const tela = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) })
  tela.getContext('2d').drawImage(img, 0, 0, tela.width, tela.height)
  img.close()
  const tipo = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
  return new Promise((si, no) => tela.toBlob((b) => (b ? si(b) : no(new Error('foto'))), tipo, 0.88))
}

export async function caricaFoto(file) {
  const blob = await riduci(file)
  const percorso = `${crypto.randomUUID()}.${blob.type === 'image/png' ? 'png' : 'jpg'}`
  const { error } = await secchio().upload(percorso, blob, { contentType: blob.type })
  if (error) throw error
  return percorso
}

export async function togliFoto(percorso) {
  if (!percorso) return
  await secchio().remove([percorso])
  const cache = await caches?.open(CACHE).catch(() => null)
  await cache?.delete(new URL('foto/' + percorso, location.href).href)
}
