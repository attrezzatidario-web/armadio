import { useEffect, useState } from 'react'
import { server } from '../server.js'
import { caricaFoto, togliFoto } from '../foto.js'
import { Finestra } from './Base.jsx'
import { Foto } from './Foto.jsx'

const CAMPI = [['nome', 'Nome'], ['colore', 'Colore'], ['fantasia', 'Fantasia'], ['materiale', 'Materiale'], ['marca', 'Marca'], ['note', 'Note']]

export default function Scheda({ capo, chiudi, salvato }) {
  const [file, setFile] = useState(null)
  const [anteprima, setAnteprima] = useState(null)
  const [lavora, setLavora] = useState(false)
  const [sicuro, setSicuro] = useState(false)
  const [errore, setErrore] = useState('')

  useEffect(() => {
    if (!file) return
    const u = URL.createObjectURL(file)
    setAnteprima(u)
    return () => URL.revokeObjectURL(u)
  }, [file])

  async function salva(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const dati = Object.fromEntries(CAMPI.map(([k]) => [k, f.get(k).trim()]))
    // prima lettera maiuscola, così "blu" e "Blu" sono lo stesso filtro
    for (const k of ['colore', 'fantasia']) dati[k] = dati[k].charAt(0).toUpperCase() + dati[k].slice(1).toLowerCase()
    setLavora(true); setErrore('')
    let nuova
    try {
      if (file) dati.foto = nuova = await caricaFoto(file)
      const q = capo ? server.from('capi').update(dati).eq('id', capo.id) : server.from('capi').insert(dati)
      const { error } = await q.select('id').single()
      if (error) throw error
      if (nuova && capo?.foto) await togliFoto(capo.foto).catch(() => {})
      await salvato(); chiudi()
    } catch {
      if (nuova) togliFoto(nuova).catch(() => {})
      setErrore('Non salvato. Controlla la connessione e riprova.'); setLavora(false)
    }
  }

  async function elimina() {
    if (!sicuro) return setSicuro(true)
    setLavora(true)
    const { error } = await server.from('capi').delete().eq('id', capo.id)
    if (error) { setLavora(false); return setErrore('Non eliminata. Riprova.') }
    await togliFoto(capo.foto).catch(() => {})
    await salvato(); chiudi()
  }

  return (
    <Finestra titolo={capo ? capo.nome : 'Nuova cravatta'} chiudi={chiudi} larga>
      <form onSubmit={salva} className="scheda">
        <label className="grande-foto">
          {anteprima ? <img src={anteprima} alt="" /> : <Foto percorso={capo?.foto} alt={capo?.nome} />}
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] ?? null)} />
          {(anteprima || capo?.foto) && <em>Cambia foto</em>}
        </label>
        <div className="pila">
          {CAMPI.map(([k, nome]) => (
            <label className="campo" key={k}><small>{nome}</small>
              {k === 'note' ? <textarea name={k} rows="3" defaultValue={capo?.[k] ?? ''} /> : <input name={k} defaultValue={capo?.[k] ?? ''} required={k === 'nome'} autoComplete="off" />}
            </label>
          ))}
          <p className="errore" role="alert">{errore}</p>
          <button className="btn pieno" disabled={lavora}>{lavora ? 'Salvo…' : 'Salva'}</button>
          {capo && <button type="button" className="btn rosso" disabled={lavora} onClick={elimina}>{sicuro ? 'Tocca ancora per eliminare' : 'Elimina'}</button>}
        </div>
      </form>
    </Finestra>
  )
}
