import { useRef, useState } from 'react'
import Field from '../Field.jsx'
import { Message, useAction } from './ui.jsx'
import { saveProduct } from '../../services/products.js'
import { removeImages, uploadImage } from '../../services/images.js'
import { clean, parsePrice, validateImage, validateProduct } from '../../utils/validation.js'

const blank = { name: '', description: '', price: '', weight: '', category_id: '', main_image: '', extra_images: [], active: true, available: true, color: '#a8432f', highlight_time: '', highlight_label: '' }

export default function ProductForm({ product, categories, onSaved, onCancel }) {
  const [form, setForm] = useState(() => product
    ? { ...blank, ...Object.fromEntries(Object.keys(blank).map((k) => [k, product[k] ?? blank[k]])), price: product.price == null ? '' : String(product.price).replace('.', ',') }
    : blank)
  const [errors, setErrors] = useState({})
  const action = useAction()
  const uploaded = useRef([]) // enviadas nesta edição
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const bind = (k, max) => ({ value: form[k], error: errors[k], maxLength: max, onChange: (e) => set(k, e.target.value) })

  function upload(event, main) {
    const files = [...event.target.files]
    event.target.value = ''
    if (!files.length) return
    action.run(async () => {
      if (!main && form.extra_images.length + files.length > 6) throw new Error('São permitidas até 6 imagens adicionais.')
      const problem = files.map(validateImage).find(Boolean)
      if (problem) throw new Error(problem)
      for (const file of files) {
        const url = await uploadImage(file, 'produtos')
        uploaded.current.push(url)
        setForm((f) => (main ? { ...f, main_image: url } : { ...f, extra_images: [...f.extra_images, url] }))
      }
    }, 'Imagem enviada. Salve o produto para confirmar.')
  }

  async function submit(e) {
    e.preventDefault()
    const found = validateProduct(form)
    setErrors(found)
    if (Object.keys(found).length) return
    const values = {
      ...form,
      name: clean(form.name, 100), description: clean(form.description, 1000), weight: clean(form.weight, 40),
      highlight_label: clean(form.highlight_label, 60), price: parsePrice(form.price), category_id: form.category_id || null, main_image: form.main_image || null,
    }
    await action.run(async () => {
      await saveProduct(product?.id, values)
      const kept = [values.main_image, ...values.extra_images]
      const old = [product?.main_image, ...(product?.extra_images || []), ...uploaded.current]
      await removeImages([...new Set(old)].filter((u) => u && !kept.includes(u)))
      onSaved()
    })
  }

  async function cancel() {
    await removeImages(uploaded.current).catch(() => {})
    onCancel()
  }

  const file = 'mt-1 block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-juta file:px-4 file:py-2 file:font-semibold'
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-3xl bg-white p-5 sm:grid-cols-2">
      <h2 className="title text-2xl sm:col-span-2">{product ? 'Editar produto' : 'Novo produto'}</h2>
      <Field label="Nome" {...bind('name', 100)} />
      <Field label="Preço em reais (vazio = ainda sem preço)" inputMode="decimal" placeholder="0,00" {...bind('price', 12)} />
      <Field className="sm:col-span-2" as="textarea" rows={3} label="Descrição" {...bind('description', 1000)} />
      <Field label="Peso ou quantidade" placeholder="250 g" {...bind('weight', 40)} />
      <Field as="select" label="Categoria" value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
        <option value="">Sem categoria</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Field>
      <Field label="Horário em destaque (opcional)" placeholder="08:00" {...bind('highlight_time', 5)} />
      <Field label="Frase do horário (opcional)" {...bind('highlight_label', 60)} />
      <Field label="Cor do produto" type="color" value={form.color} onChange={(e) => set('color', e.target.value)} />
      <div className="flex flex-wrap items-center gap-6">
        {[['active', 'Ativo (aparece no site)'], ['available', 'Disponível para compra']].map(([k, label]) => (
          <label key={k} className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={form[k]} onChange={(e) => set(k, e.target.checked)} className="size-5 accent-torra" />{label}</label>
        ))}
      </div>

      <div>
        <label className="block font-medium">{form.main_image ? 'Substituir imagem principal' : 'Imagem principal'}
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={action.busy} onChange={(e) => upload(e, true)} className={file} />
        </label>
        {form.main_image && <img src={form.main_image} alt="Imagem principal atual" className="mt-3 h-40 object-contain" />}
      </div>
      <div>
        <label className="block font-medium">Imagens adicionais
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={action.busy} onChange={(e) => upload(e, false)} className={file} />
        </label>
        <ul className="mt-3 flex flex-wrap gap-3">
          {form.extra_images.map((url, i) => (
            <li key={url} className="text-center">
              <img src={url} alt={`Imagem adicional ${i + 1}`} className="h-24 w-20 object-contain" />
              <button type="button" onClick={() => set('extra_images', form.extra_images.filter((u) => u !== url))} className="cursor-pointer text-sm underline">Remover</button>
            </li>
          ))}
        </ul>
      </div>

      <div className="sm:col-span-2"><Message value={action.message} /></div>
      <div className="flex gap-3 sm:col-span-2">
        <button disabled={action.busy} className="btn btn-torra">{action.busy ? 'Aguarde…' : 'Salvar produto'}</button>
        <button type="button" disabled={action.busy} onClick={cancel} className="btn hover:bg-juta">Cancelar</button>
      </div>
    </form>
  )
}
