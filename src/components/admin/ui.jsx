import { useCallback, useEffect, useRef, useState } from 'react'

// Carrega dados com estado de erro e nova tentativa
export function useLoad(loader) {
  const [state, setState] = useState({ data: null, error: '' })
  const reload = useCallback(async () => {
    try { setState({ data: await loader(), error: '' }) }
    catch (e) { setState((s) => ({ ...s, error: e.message })) }
  }, [loader])
  useEffect(() => { reload() }, [reload])
  return { ...state, reload }
}

// Executa uma ação por vez e mostra sucesso ou erro
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const lock = useRef(false)
  const run = async (fn, success) => {
    if (lock.current) return false
    lock.current = true; setBusy(true); setMessage(null)
    try { await fn(); setMessage({ ok: true, text: success }); return true }
    catch (e) { setMessage({ ok: false, text: e.message }); return false }
    finally { lock.current = false; setBusy(false) }
  }
  return { busy, message, run }
}

export function Message({ value }) {
  if (!value?.text) return null
  return <p role={value.ok ? 'status' : 'alert'} className={`my-3 rounded-xl p-3 ${value.ok ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'}`}>{value.text}</p>
}

export function Loading({ data, error, reload, children }) {
  if (data) return <>{error && <Message value={{ text: error }} />}{children(data)}</>
  if (error) return <div><Message value={{ text: error }} /><button onClick={reload} className="btn btn-torra">Tentar novamente</button></div>
  return <p role="status">Carregando…</p>
}
