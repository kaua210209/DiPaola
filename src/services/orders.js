import { client, unwrap } from '../lib/supabase.js'

export const fetchOrders = async () => unwrap(await client().from('orders').select('*, items:order_items(*)').order('created_at', { ascending: false }).limit(200))
export const updateOrderStatus = async (id, status) => unwrap(await client().from('orders').update({ status }).eq('id', id).select().single())

// Registro futuro de pedidos: crie no banco uma função (RPC) que receba apenas
// ids e quantidades e calcule os preços no servidor. Não libere insert direto para visitantes.
