import { useState } from 'react'
import Field from '../../components/Field.jsx'
import { Loading, Message, useAction, useLoad } from '../../components/admin/ui.jsx'
import { createCategory, deleteCategory, fetchCategories } from '../../services/products.js'
import { clean } from '../../utils/validation.js'

export default function Categories() {
  const state = useLoad(fetchCategories)
  const action = useAction()
  const [name, setName] = useState('')

  const add = async (e) => {
    e.preventDefault()
    const ok = await action.run(async () => {
      if (clean(name).length < 2) throw new Error('Informe o nome da categoria.')
      await createCategory(clean(name, 60)); await state.reload()
    }, 'Categoria criada.')
    if (ok) setName('')
  }
  const remove = (c) => window.confirm(`Excluir a categoria "${c.name}"? Os produtos ficam sem categoria.`)
    && action.run(async () => { await deleteCategory(c.id); await state.reload() }, 'Categoria excluída.')

  return (
    <>
      <h1 className="title text-3xl">Categorias</h1>
      <form onSubmit={add} className="mt-4 flex items-end gap-3">
        <Field className="flex-1" label="Nova categoria" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        <button disabled={action.busy} className="btn btn-torra">Adicionar</button>
      </form>
      <Message value={action.message} />
      <Loading {...state}>
        {(categories) => (
          <ul className="mt-4 space-y-2">
            {categories.map((c) => (
              <li key={c.id} className="flex justify-between rounded-xl bg-white p-4">
                {c.name}
                <button disabled={action.busy} onClick={() => remove(c)} className="cursor-pointer text-red-800 underline">Excluir</button>
              </li>
            ))}
          </ul>
        )}
      </Loading>
    </>
  )
}
