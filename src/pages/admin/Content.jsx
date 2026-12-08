import { useState } from 'react'
import Field from '../../components/Field.jsx'
import { Loading, Message, useAction, useLoad } from '../../components/admin/ui.jsx'
import { fetchSettings, saveSettings } from '../../services/settings.js'
import { removeImages, uploadImage } from '../../services/images.js'
import { clean, digits } from '../../utils/validation.js'

const groups = [
  ['Contato e informações comerciais', [['whatsapp', 'WhatsApp dos pedidos (com 55 e DDD)'], ['instagram', 'Instagram (sem @)'], ['email', 'E-mail'], ['address', 'Endereço'], ['commercialInfo', 'Informações comerciais (prazos, áreas de entrega, horários)', true]]],
  ['Carrossel', [['heroOriginTitle', 'Origem: título'], ['heroOriginText', 'Origem: texto', true], ['heroMomentsTitle', 'Hora do dia: título'], ['heroMomentsText', 'Hora do dia: texto', true], ['heroCompareTitle', 'Café especial: título'], ['heroCompareText', 'Café especial: texto', true], ['heroBrewTitle', 'Preparo: título'], ['heroBrewText', 'Preparo: texto', true]]],
  ['Catálogo e história', [['catalogTitle', 'Título do catálogo'], ['catalogText', 'Texto do catálogo', true], ['storyTitle', 'Título da história'], ['storyText', 'Texto da história', true]]],
]
const images = [['logoImage', 'Logo'], ['storyImage', 'Foto da seção de história'], ['grindFineImage', 'Moagem fina (vazio = foto padrão)'], ['grindMediumImage', 'Moagem média (vazio = foto padrão)'], ['grindCoarseImage', 'Moagem grossa (vazio = foto padrão)']]

function Editor({ initial }) {
  const [saved, setSaved] = useState(initial)
  const [form, setForm] = useState(initial)
  const action = useAction()
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const upload = (key) => (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (file) action.run(async () => set(key, await uploadImage(file, 'site')), 'Imagem enviada. Salve para publicar.')
  }

  const submit = (e) => {
    e.preventDefault()
    action.run(async () => {
      const data = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, clean(v, 2000)]))
      data.whatsapp = digits(data.whatsapp)
      if (!/^55\d{10,11}$/.test(data.whatsapp)) throw new Error('WhatsApp inválido. Exemplo: 55 32 99999-9999')
      if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new Error('E-mail inválido.')
      await saveSettings(data)
      await removeImages(images.map(([k]) => saved[k] !== data[k] && saved[k]))
      setSaved(data); setForm(data)
    }, 'Conteúdo salvo. O site já está atualizado.')
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-6">
      {groups.map(([title, fields]) => (
        <fieldset key={title} className="space-y-3 rounded-3xl bg-white p-5">
          <legend className="title float-left mb-3 w-full text-xl">{title}</legend>
          {fields.map(([k, label, long]) => <Field key={k} className="clear-both" label={label} {...(long ? { as: 'textarea', rows: 3 } : {})} maxLength={2000} value={form[k] ?? ''} onChange={(e) => set(k, e.target.value)} />)}
        </fieldset>
      ))}
      <fieldset className="rounded-3xl bg-white p-5">
        <legend className="title float-left mb-4 w-full text-xl">Imagens do site</legend>
        <div className="clear-both grid gap-4 sm:grid-cols-2">
          {images.map(([k, label]) => (
            <div key={k} className="flex flex-col items-start gap-3 rounded-2xl border border-torra/15 p-4">
              <p className="font-medium">{label}</p>
              {form[k] && <img src={form[k]} alt={label} className="h-28 object-contain" />}
              <div className="mt-auto flex flex-wrap gap-2">
                <label className={`btn btn-torra gap-2 px-5 py-2.5 focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-ouro ${action.busy ? 'pointer-events-none opacity-50' : ''}`}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg>
                  {form[k] ? 'Trocar imagem' : 'Escolher imagem'}
                  <span className="sr-only">: {label}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" disabled={action.busy} onChange={upload(k)} className="sr-only" />
                </label>
                {form[k] && (
                  <button type="button" disabled={action.busy} onClick={() => set(k, '')} className="btn gap-2 border-2 border-red-800 px-5 py-2 text-red-800 hover:bg-red-50">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
                    Remover<span className="sr-only">: {label}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </fieldset>
      <div className="sticky bottom-0 bg-leite py-3">
        <Message value={action.message} />
        <button disabled={action.busy} className="btn btn-torra">{action.busy ? 'Aguarde…' : 'Salvar conteúdo'}</button>
      </div>
    </form>
  )
}

export default function Content() {
  const state = useLoad(fetchSettings)
  return (
    <>
      <h1 className="title text-3xl">Conteúdo do site</h1>
      <Loading {...state}>{(data) => <Editor initial={data} />}</Loading>
    </>
  )
}
