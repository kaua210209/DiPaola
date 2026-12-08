import { useState } from 'react'
import { Link } from 'react-router-dom'
import Field from '../../components/Field.jsx'
import { Message, useAction } from '../../components/admin/ui.jsx'
import { signIn } from '../../services/auth.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const action = useAction()
  const submit = (e) => { e.preventDefault(); action.run(() => signIn(email, password)) }
  return (
    <main className="grid min-h-svh place-items-center bg-torra px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-leite p-7">
        <h1 className="title text-3xl">Área administrativa</h1>
        <Field label="E-mail" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Senha" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Message value={action.message} />
        <button disabled={action.busy} className="btn btn-torra w-full">{action.busy ? 'Entrando…' : 'Entrar'}</button>
        <Link to="/" className="block text-center underline">Voltar ao site</Link>
      </form>
    </main>
  )
}
