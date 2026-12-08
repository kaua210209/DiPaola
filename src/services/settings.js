import { client, unwrap } from '../lib/supabase.js'

export const fetchSettings = async () => unwrap(await client().from('site_settings').select('data').eq('id', 1).single()).data
export const saveSettings = async (data) => unwrap(await client().from('site_settings').upsert({ id: 1, data }).select().single())
