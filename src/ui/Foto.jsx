import { useEffect, useState } from 'react'
import { Camera } from 'lucide-react'
import { leggiFoto } from '../foto.js'

export function Foto({ percorso, alt = '' }) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let vivo = true
    setUrl(null)
    if (percorso) leggiFoto(percorso).then((u) => vivo && setUrl(u)).catch(() => {})
    return () => { vivo = false }
  }, [percorso])
  if (!percorso) return <span className="senza"><Camera className="ico" aria-hidden />Aggiungi foto</span>
  return url ? <img src={url} alt={alt} draggable="false" /> : <span className="attesa" />
}
