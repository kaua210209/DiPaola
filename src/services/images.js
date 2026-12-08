import { client, unwrap } from '../lib/supabase.js'
import { validateImage } from '../utils/validation.js'

const BUCKET = 'site'

export async function uploadImage(file, folder) {
  const problem = validateImage(file)
  if (problem) throw new Error(problem)
  const ext = file.type.split('/')[1].replace('jpeg', 'jpg')
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  unwrap(await client().storage.from(BUCKET).upload(path, file, { cacheControl: '31536000', contentType: file.type }))
  return client().storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

// Apaga do Storage imagens que deixaram de ser usadas. Falha aqui não impede o salvamento.
export async function removeImages(urls) {
  const paths = urls.filter(Boolean).map((u) => u.split(`/object/public/${BUCKET}/`)[1]).filter(Boolean)
  if (paths.length) await client().storage.from(BUCKET).remove(paths)
}
