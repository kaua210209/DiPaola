import { createClient } from '@supabase/supabase-js'

export const isDemo = import.meta.env.MODE === 'previa'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = !isDemo && url && key ? createClient(url, key) : null

export function client() {
  if (!supabase) throw new Error('Supabase não configurado. Preencha o arquivo .env conforme o .env.example.')
  return supabase
}

export function unwrap({ data, error }) {
  if (!error) return data
  if (error.code === '42501') throw new Error('Você não tem permissão para esta ação.')
  if (error.code === '23505') throw new Error('Já existe um registro com esse nome.')
  if (error.code === '23514') throw new Error('Algum valor não foi aceito pelo banco. Revise os campos.')
  if (/fetch|network/i.test(error.message)) throw new Error('Sem conexão com o servidor. Verifique sua internet e tente novamente.')
  throw new Error(error.message)
}
