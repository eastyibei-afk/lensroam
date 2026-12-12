import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { errorMessage } from '../utils/settings'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>
}

export function TextField({ name, label, value, required = false, type = 'text', multiline = false }: {
  name: string; label: string; value?: string | number; required?: boolean; type?: string; multiline?: boolean
}) {
  return <Field label={label}>{multiline
    ? <textarea name={name} defaultValue={value} required={required} />
    : <input name={name} type={type} defaultValue={value} required={required} step={type === 'number' ? 'any' : undefined} />}
  </Field>
}

export function Modal({ title, close, children, className = '' }: {
  title: string; close: () => void; children: ReactNode; className?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => node?.close()
  }, [])
  return <dialog ref={dialog} className={'dialog ' + className} aria-label={title}
    onCancel={event => { event.preventDefault(); close() }}>
    <div className="dialog-header">
      <h2>{title}</h2>
      <button type="button" onClick={close} className="btn secondary icon" aria-label="关闭"><X size={20} /></button>
    </div>
    {children}
  </dialog>
}

export function FormModal({ title, close, save, children }: {
  title: string; close: () => void; save: (data: FormData) => Promise<unknown>; children: ReactNode
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try { await save(data); close() }
    catch (error) { setError(errorMessage(error)) }
    finally { setBusy(false) }
  }
  return <Modal title={title} close={close}>
    <form className="stack" onSubmit={submit}>
      <fieldset className="stack" disabled={busy}>{children}</fieldset>
      {error && <p role="alert">{error}</p>}
      <div className="row justify-end">
        <button type="button" className="btn secondary" onClick={close}>取消</button>
        <button className="btn" disabled={busy}>{busy ? '保存中…' : '保存'}</button>
      </div>
    </form>
  </Modal>
}

export function useAction() {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  async function run(action: () => Promise<unknown>, message = '') {
    setBusy(true)
    setStatus('')
    try { await action(); if (message) setStatus(message) }
    catch (error) { setStatus(errorMessage(error)) }
    finally { setBusy(false) }
  }
  return { status, busy, run, setStatus }
}

export const valueOf = (data: FormData, key: string) => String(data.get(key) ?? '').trim()
export function requiredValue(data: FormData, key: string, label: string) {
  const value = valueOf(data, key)
  if (!value) throw new Error('请填写' + label)
  return value
}
export function numberOf(data: FormData, key: string, label: string, min: number, max: number) {
  const value = Number(requiredValue(data, key, label))
  if (!Number.isFinite(value) || value < min || value > max) throw new Error(label + '须在 ' + min + ' 到 ' + max + ' 之间')
  return value
}
