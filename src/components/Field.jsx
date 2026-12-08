import { useId } from 'react'

export default function Field({ label, error, as: Tag = 'input', className = '', children, ...props }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="block font-medium">{label}</label>
      <Tag id={id} className="field" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-erro` : undefined} {...props}>{children}</Tag>
      {error && <p id={`${id}-erro`} role="alert" className="mt-1 text-sm text-red-800">{error}</p>}
    </div>
  )
}
