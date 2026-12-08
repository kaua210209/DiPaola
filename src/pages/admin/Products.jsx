import { useState } from 'react'
import { Loading, Message, useAction, useLoad } from '../../components/admin/ui.jsx'
import ProductForm from '../../components/admin/ProductForm.jsx'
import { deleteProduct, fetchAllProducts, fetchCategories, updateProductFlags } from '../../services/products.js'
import { removeImages } from '../../services/images.js'
import { dateTime, money } from '../../utils/format.js'

const loader = async () => {
  const [products, categories] = await Promise.all([fetchAllProducts(), fetchCategories()])
  return { products, categories }
}
const small = 'btn border border-torra/25 px-4 py-1.5 text-sm hover:bg-juta'

export default function Products() {
  const state = useLoad(loader)
  const action = useAction()
  const [editing, setEditing] = useState(null) // null, 'new' ou produto
  const [saved, setSaved] = useState(false)

  const change = (fn, text) => action.run(async () => { await fn(); await state.reload() }, text)
  const remove = (p) => {
    if (!window.confirm(`Excluir "${p.name}"? Esta ação não pode ser desfeita.`)) return
    change(async () => { await deleteProduct(p.id); await removeImages([p.main_image, ...p.extra_images]) }, 'Produto excluído.')
  }

  return (
    <Loading {...state}>
      {({ products, categories }) => editing ? (
        <ProductForm product={editing === 'new' ? null : editing} categories={categories}
          onCancel={() => setEditing(null)}
          onSaved={async () => { setEditing(null); setSaved(true); await state.reload() }} />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h1 className="title text-3xl">Produtos</h1>
            <button onClick={() => { setSaved(false); setEditing('new') }} className="btn btn-torra">Novo produto</button>
          </div>
          {saved && !action.message && <Message value={{ ok: true, text: 'Produto salvo.' }} />}
          <Message value={action.message} />
          {products.length === 0 && <p className="mt-6">Nenhum produto cadastrado. Use "Novo produto" para começar.</p>}
          <ul className="mt-4 space-y-3">
            {products.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4">
                {p.main_image && <img src={p.main_image} alt="" className="h-20 w-14 object-contain" />}
                <div className="min-w-48 flex-1">
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-sm">{money(p.price)} {p.weight && `| ${p.weight}`}</p>
                  <p className="text-sm text-grao">{p.active ? 'Ativo' : 'Inativo'}, {p.available ? 'disponível' : 'indisponível'}. Atualizado em {dateTime(p.updated_at)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button className={small} onClick={() => { setSaved(false); setEditing(p) }}>Editar</button>
                  <button className={small} disabled={action.busy} onClick={() => change(() => updateProductFlags(p.id, { active: !p.active }), p.active ? 'Produto desativado.' : 'Produto ativado.')}>{p.active ? 'Desativar' : 'Ativar'}</button>
                  <button className={small} disabled={action.busy} onClick={() => change(() => updateProductFlags(p.id, { available: !p.available }), 'Disponibilidade atualizada.')}>{p.available ? 'Marcar indisponível' : 'Marcar disponível'}</button>
                  <button className={`${small} text-red-800`} disabled={action.busy} onClick={() => remove(p)}>Excluir</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Loading>
  )
}
