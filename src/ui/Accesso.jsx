import { useState } from 'react'
import { server } from '../server.js'

export default function Accesso({ attesa }) {
  const [errore, setErrore] = useState('')
  const [entrando, setEntrando] = useState(false)
  async function entra(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setEntrando(true); setErrore('')
    const { error } = await server.auth.signInWithPassword({ email: f.get('email').trim(), password: f.get('password') })
    setEntrando(false)
    if (error) setErrore(error.code === 'invalid_credentials' ? 'Email o password non corretta.' : 'Accesso non riuscito. Controlla la connessione e riprova.')
  }
  return (
    <div className="accesso">
      <main>
        <img src="./icona-192.png" alt="" width="72" height="72" />
        <h1>Armadio</h1>
        {attesa ? <div className="vuoto" role="status">Apro l’armadio…</div> : (
          <form className="pila" onSubmit={entra}>
            <label className="campo"><small>Email</small><input name="email" type="email" autoComplete="username" required /></label>
            <label className="campo"><small>Password</small><input name="password" type="password" autoComplete="current-password" required /></label>
            <p className="errore" role="alert">{errore}</p>
            <button className="btn pieno" disabled={entrando}>{entrando ? 'Entro…' : 'Entra'}</button>
          </form>
        )}
      </main>
    </div>
  )
}
