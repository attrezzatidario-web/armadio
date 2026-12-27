import { useCallback, useEffect, useState } from 'react'
import { LogOut, Plus } from 'lucide-react'
import { server } from './server.js'
import Accesso from './ui/Accesso.jsx'
import { Foto } from './ui/Foto.jsx'
import Scheda from './ui/Scheda.jsx'
import { sistema } from './arrivi.js'

export default function App() {
  const [utente, setUtente] = useState(undefined)
  const [capi, setCapi] = useState(null)
  const [errore, setErrore] = useState('')
  const [colore, setColore] = useState('')
  const [aperto, setAperto] = useState(null) // id, 'nuovo' o null

  useEffect(() => {
    const { data } = server.auth.onAuthStateChange((_, s) => { setUtente(s?.user.id ?? null); if (!s) setCapi(null) })
    return () => data.subscription.unsubscribe()
  }, [])

  const leggi = useCallback(async () => {
    const { data, error } = await server.from('capi').select('*').eq('sezione', 'cravatte').order('creato')
    if (error) return setErrore('Non riesco a leggere l’armadio. Controlla la connessione.')
    setErrore(''); setCapi(data)
    if (await sistema(data)) leggi()
  }, [])

  useEffect(() => {
    if (!utente) return
    leggi()
    const torna = () => { if (!document.hidden) leggi() }
    document.addEventListener('visibilitychange', torna)
    return () => document.removeEventListener('visibilitychange', torna)
  }, [utente, leggi])

  if (!utente) return <Accesso attesa={utente === undefined} />

  const colori = [...new Set((capi ?? []).map((c) => c.colore).filter(Boolean))].sort()
  const scelto = colori.includes(colore) ? colore : ''
  const visti = (capi ?? []).filter((c) => !scelto || c.colore === scelto)
  const capo = capi?.find((c) => c.id === aperto)

  return (
    <div className="app">
      <header className="testata">
        <div>
          <h1>Cravatte</h1>
          <p>{capi ? `${capi.length} nell’armadio` : ' '}</p>
        </div>
        <button className="tondo" aria-label="Esci" onClick={() => confirm('Vuoi uscire?') && server.auth.signOut({ scope: 'local' })}><LogOut className="ico" aria-hidden /></button>
        <button className="tondo blu" aria-label="Aggiungi" onClick={() => setAperto('nuovo')}><Plus className="ico" aria-hidden /></button>
      </header>

      {colori.length > 1 && (
        <nav className="filtri" aria-label="Colore">
          {['', ...colori].map((c) => <button key={c} aria-pressed={c === scelto} onClick={() => setColore(c)}>{c || 'Tutte'}</button>)}
        </nav>
      )}

      {errore && <p className="errore centro" role="alert">{errore} <button onClick={leggi}>Riprova</button></p>}
      {capi && !capi.length && <p className="vuoto centro">L’armadio è vuoto. Tocca + per la prima cravatta.</p>}

      <main className="griglia" key={scelto}>
        {visti.map((c, i) => (
          <button key={c.id} className="capo" style={{ '--i': Math.min(i, 14) }} onClick={() => setAperto(c.id)}>
            <span className="vetrina"><Foto percorso={c.foto?.startsWith('arrivo:') ? null : c.foto} /></span>
            <b>{c.nome}</b>
          </button>
        ))}
      </main>

      {(capo || aperto === 'nuovo') && <Scheda key={aperto} capo={capo} chiudi={() => setAperto(null)} salvato={leggi} />}
    </div>
  )
}
