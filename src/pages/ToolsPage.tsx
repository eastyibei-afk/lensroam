import { lazy, Suspense, useState } from 'react'
import { Plus, RefreshCw, Settings2, Coins, Wallet, ListChecks } from 'lucide-react'
import { Field, FormModal, TextField, numberOf, requiredValue, useAction, valueOf } from '../components/Forms'
import { db } from '../db'
import type { Checklist, City, Country, Expense, Trip } from '../types'
import { convert, totals } from '../utils/currency'
import { getSetting, request, setSetting, cityClock } from '../utils/settings'

const SettingsPanel = lazy(() => import('../components/SettingsPanel').then(module => ({ default: module.SettingsPanel })))

const categories = ['衣', '食', '住', '行', '拍摄', '其他']
const formatCny = (amount: number) => '¥ ' + amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
function storedRates(): Record<string, number> {
  try { return JSON.parse(getSetting('rates', '{}')) ?? {} }
  catch { return {} }
}

function ExpenseEditor({ expense, codes, rate, close }: {
  expense: Expense; codes: string[]; rate: (code: string) => number; close: () => void
}) {
  const options = [...new Set([...codes, expense.currency])]
  return <FormModal title={expense.id ? '编辑账单' : '记一笔'} close={close} save={async form => {
    const currency = valueOf(form, 'currency')
    const amount = numberOf(form, 'amount', '金额', Number.MIN_VALUE, Number.MAX_SAFE_INTEGER)
    const exchange = expense.id && currency === expense.currency && expense.amount > 0 ? expense.cny / expense.amount : rate(currency)
    if (!exchange) throw new Error('该币种暂无参考汇率')
    const data = {
      tripId: expense.tripId, date: requiredValue(form, 'date', '日期'), category: valueOf(form, 'category'),
      amount, currency, cny: convert(amount, exchange, 1), notes: valueOf(form, 'notes'),
    }
    await db.transaction('rw', db.trips, db.expenses, async () => {
      if (!await db.trips.get(expense.tripId)) throw new Error('该旅程已删除')
      if (expense.id) await db.expenses.update(expense.id, data)
      else await db.expenses.add(data)
    })
  }}>
    <div className="fields">
      <TextField name="date" label="账单日期" type="date" value={expense.date} required />
      <Field label="账单分类"><select name="category" defaultValue={expense.category}>
        {[...new Set([...categories, expense.category])].map(category => <option key={category}>{category}</option>)}
      </select></Field>
      <TextField name="amount" label="金额" type="number" value={expense.amount || undefined} required />
      <Field label="币种"><select name="currency" defaultValue={expense.currency}>
        {options.map(code => <option key={code}>{code}</option>)}
      </select></Field>
    </div>
    <TextField name="notes" label="备注" value={expense.notes} multiline />
    {expense.id && <p className="muted text-sm">保留原币种时沿用账单记入时的换算比例。</p>}
  </FormModal>
}

export default function ToolsPage({ countries, country, city, trip, expenses, checks, dark, setDark }: {
  countries: Country[]; country?: Country; city?: City; trip?: Trip; expenses: Expense[]; checks: Checklist[]
  dark: boolean; setDark: (value: boolean) => void
}) {
  const [amount, setAmount] = useState('100')
  const [from, setFrom] = useState(country?.currency ?? 'USD')
  const [to, setTo] = useState('CNY')
  const [rates, setRates] = useState(storedRates)
  const [rateDate, setRateDate] = useState(() => getSetting('rates-date'))
  const [expense, setExpense] = useState<Expense>()
  const [task, setTask] = useState('')
  const rateAction = useAction()
  const dataAction = useAction()
  const references = new Map<string, number>([['CNY', 1]])
  for (const country of countries) if (!references.has(country.currency)) references.set(country.currency, country.rate)
  const codes = [...new Set([...references.keys(), from, to])].sort()
  function rate(code: string) {
    if (code === 'CNY') return 1
    return Number.isFinite(rates[code]) && rates[code] > 0 ? 1 / rates[code] : references.get(code) ?? 0
  }
  const mine = expenses.filter(item => item.tripId === trip?.id).sort((a, b) => b.date.localeCompare(a.date) || (b.id ?? 0) - (a.id ?? 0))
  const total = mine.reduce((sum, item) => sum + item.cny, 0)
  const myChecks = checks.filter(item => item.tripId === trip?.id)
  const checked = myChecks.filter(item => item.done).length

  return <div className="stack">
    <div className="row justify-between"><span className="muted">{trip?.name}</span><a className="btn secondary" href="#settings"><Settings2 size={18} />打开设置</a></div>
    <div className="dashboard-grid">
      <section className="panel stack">
        <div className="row justify-between"><h2 className="row"><Coins size={22} />离线汇率换算</h2><span className="tag">{rateDate ? '缓存汇率' : '内置参考'}</span></div>
        <div className="fields">
          <Field label="原币种"><select value={from} onChange={e => setFrom(e.target.value)}>{codes.map(code => <option key={code}>{code}</option>)}</select></Field>
          <Field label="目标币种"><select value={to} onChange={e => setTo(e.target.value)}>{codes.map(code => <option key={code}>{code}</option>)}</select></Field>
          <Field label="原金额"><input type="number" step="any" value={amount} onChange={e => setAmount(e.target.value)} /></Field>
          <div className="field"><span>换算金额</span><output className="exchange-value">{amount && rate(from) && rate(to)
            ? convert(Number(amount), rate(from), rate(to)).toLocaleString('zh-CN', { maximumFractionDigits: 4 }) + ' ' + to : '—'}</output></div>
        </div>
        <div className="row">{[10, 50, 100, 500].map(value => <button aria-pressed={amount === String(value)} className="btn secondary" key={value} onClick={() => setAmount(String(value))}>{value}</button>)}</div>
        <p className="muted">{rateDate ? '最新缓存来源日期 ' + rateDate + '。缺失币种使用内置参考值。' : '使用内置参考汇率，实际结算以付款渠道为准。'}</p>
        <button className="btn secondary w-fit" disabled={rateAction.busy} onClick={() => void rateAction.run(async () => {
          try {
            const response = await request('https://open.er-api.com/v6/latest/CNY')
            const data = await response.json()
            if (data.result !== 'success' || !data.rates || typeof data.rates !== 'object') throw new Error()
            const next = Object.fromEntries(Object.entries(data.rates).filter(([key, rate]) =>
              /^[A-Z]{3}$/.test(key) && typeof rate === 'number' && Number.isFinite(rate) && rate > 0)) as Record<string, number>
            if (next.CNY !== 1) throw new Error()
            const date = new Date(data.time_last_update_unix * 1000).toISOString().slice(0, 10)
            setSetting('rates', JSON.stringify(next))
            setSetting('rates-date', date)
            setRates(next); setRateDate(date)
          } catch { throw new Error('暂时无法更新，仍可使用本地参考汇率。') }
        }, '参考汇率已更新。')}><RefreshCw size={17} />{rateAction.busy ? '更新中…' : '更新汇率'}</button>
        {rateAction.status && <p role="status">{rateAction.status}</p>}
      </section>
      <section className="panel stack">
        <div className="row justify-between"><h2 className="row"><Wallet size={22} />旅程账本</h2>
          <button className="btn" disabled={!trip?.id} onClick={() => setExpense({
            tripId: trip!.id!, date: cityClock(city).date, amount: Number(amount) || 0, category: '食', currency: from, cny: 0, notes: '',
          })}><Plus size={17} />记一笔</button>
        </div>
        <p className="exchange-value ledger">{formatCny(total)}</p>
        <p className="muted">{trip?.name ?? '请先新建旅程。'}</p>
        {Object.entries(totals(mine)).map(([category, value]) => <div key={category}>
          <div className="row justify-between"><span>{category}</span><span>{formatCny(value)}</span></div>
          <progress value={Math.max(0, value)} max={Math.max(1, total)} aria-label={category + '支出占比'} />
        </div>)}
        {!mine.length && trip && <p className="muted">还没有记账记录。</p>}
        {mine.map(item => <div className="list-row stack" key={item.id}>
          <div className="row justify-between"><strong>{item.amount} {item.currency}</strong><span>{formatCny(item.cny)}</span></div>
          <p className="muted">{item.date} · {item.category}{item.notes && ' · ' + item.notes}</p>
          <div className="row"><button className="btn secondary" onClick={() => setExpense(item)}>编辑账单</button>
            <button className="btn danger" onClick={() => {
              if (confirm('删除这笔账单？')) void dataAction.run(() => db.expenses.delete(item.id!), '已删除账单。')
            }}>删除账单</button></div>
        </div>)}
      </section>
    </div>
    {dataAction.status && <p role="status">{dataAction.status}</p>}
    <section className="panel stack">
      <div className="row justify-between"><h2 className="row"><ListChecks size={22} />行前与装备清单</h2><span className="tag">{checked} / {myChecks.length}</span></div>
      <progress aria-label="装备清单完成进度" value={checked} max={myChecks.length || 1} />
      {myChecks.map(item => <label className="row check-item" key={item.id}>
        <input type="checkbox" checked={item.done} onChange={() => void dataAction.run(() => db.checklistItems.update(item.id!, { done: !item.done }))} />
        <span>{item.title}</span><small className="muted">{item.category}</small>
      </label>)}
      <form className="row" onSubmit={event => {
        event.preventDefault()
        if (!trip?.id || !task.trim()) return
        void dataAction.run(async () => {
          await db.transaction('rw', db.trips, db.checklistItems, async () => {
            if (!await db.trips.get(trip.id!)) throw new Error('该旅程已删除')
            await db.checklistItems.add({ tripId: trip.id!, title: task.trim(), category: '药品与杂项', done: false })
          })
          setTask('')
        })
      }}>
        <input aria-label="清单项目" placeholder="添加清单项目" value={task} onChange={e => setTask(e.target.value)} />
        <button className="btn" disabled={!trip?.id || !task.trim() || dataAction.busy}>添加项目</button>
        <button type="button" className="btn secondary" disabled={!trip?.id || !checked} onClick={() =>
          void dataAction.run(() => db.checklistItems.where('tripId').equals(trip!.id!).modify({ done: false }))}>重置勾选</button>
      </form>
    </section>
    <Suspense fallback={<p role="status">正在打开设置…</p>}><SettingsPanel {...{ dark, setDark }} /></Suspense>
    {expense && <ExpenseEditor expense={expense} codes={codes} rate={rate} close={() => setExpense(undefined)} />}
  </div>
}
