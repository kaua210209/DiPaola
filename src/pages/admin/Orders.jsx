import { Loading, Message, useAction, useLoad } from '../../components/admin/ui.jsx'
import { fetchOrders, updateOrderStatus } from '../../services/orders.js'
import { dateTime, money } from '../../utils/format.js'

const statuses = { novo: 'Novo', confirmado: 'Confirmado', em_preparo: 'Em preparo', concluido: 'Concluído', cancelado: 'Cancelado' }

export default function Orders() {
  const state = useLoad(fetchOrders)
  const action = useAction()
  const change = (id, status) => action.run(async () => { await updateOrderStatus(id, status); await state.reload() }, 'Situação atualizada.')

  return (
    <>
      <h1 className="title text-3xl">Pedidos</h1>
      <p className="mt-2 text-grao">Os pedidos chegam pelo WhatsApp e ainda não são registrados aqui. Esta tela está pronta para quando o registro no banco for ativado.</p>
      <Message value={action.message} />
      <Loading {...state}>
        {(orders) => orders.length === 0 ? <p className="mt-6">Nenhum pedido registrado.</p> : (
          <ul className="mt-4 space-y-3">
            {orders.map((o) => (
              <li key={o.id} className="rounded-2xl bg-white p-5">
                <div className="flex flex-wrap justify-between gap-3">
                  <p className="font-semibold">Pedido nº {o.number}, {dateTime(o.created_at)}</p>
                  <label>Situação{' '}
                    <select value={o.status} disabled={action.busy} onChange={(e) => change(o.id, e.target.value)} className="rounded-lg border border-torra/25 px-2 py-1">
                      {Object.entries(statuses).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </label>
                </div>
                <p>{o.customer_name}, {o.customer_phone}</p>
                <ul className="my-2 list-disc pl-5">{o.items.map((i) => <li key={i.id}>{i.product_name}: {i.quantity} x {money(Number(i.unit_price))}</li>)}</ul>
                <p>Total: <strong>{money(Number(o.total))}</strong></p>
                <p>Recebimento: {o.fulfillment === 'entrega' ? 'Entrega' : 'Retirada'}</p>
                {o.address && <p>Endereço: {o.address}</p>}
                {o.notes && <p>Observações: {o.notes}</p>}
              </li>
            ))}
          </ul>
        )}
      </Loading>
    </>
  )
}
