import { client, unwrap } from '../lib/supabase.js'

const FIELDS = '*, category:categories(name)'
const normalize = (p) => ({ ...p, price: p.price == null ? null : Number(p.price) })
const list = async (query) => unwrap(await query).map(normalize)

export const fetchPublicProducts = () => list(client().from('products').select(FIELDS).eq('active', true).order('created_at'))
export const fetchAllProducts = () => list(client().from('products').select(FIELDS).order('created_at'))

export async function saveProduct(id, values) {
  const table = client().from('products')
  const query = id ? table.update(values).eq('id', id) : table.insert(values)
  return unwrap(await query.select().single())
}
// .select().single() falha se o RLS não permitir, em vez de "dar certo" sem alterar nada
export const updateProductFlags = async (id, flags) => unwrap(await client().from('products').update(flags).eq('id', id).select().single())
export const deleteProduct = async (id) => unwrap(await client().from('products').delete().eq('id', id).select().single())

export const fetchCategories = async () => unwrap(await client().from('categories').select('*').order('name'))
export const createCategory = async (name) => unwrap(await client().from('categories').insert({ name }).select().single())
export const deleteCategory = async (id) => unwrap(await client().from('categories').delete().eq('id', id).select().single())
