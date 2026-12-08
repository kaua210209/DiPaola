import { client, supabase } from '../lib/supabase.js'

export async function signIn(email, password) {
  const { error } = await client().auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw new Error(error.status === 400 ? 'E-mail ou senha incorretos.' : 'Não foi possível entrar. Verifique sua conexão.')
}
export const signOut = () => supabase?.auth.signOut()

export async function checkIsAdmin() {
  const { data, error } = await client().rpc('is_admin')
  if (error) throw new Error('Não foi possível verificar sua permissão.')
  return data === true
}
