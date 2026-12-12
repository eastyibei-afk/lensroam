import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { Field, FormModal, TextField, numberOf, requiredValue, useAction, valueOf } from '../components/Forms'
import { SpotDetails } from '../components/SpotDetails'
import { db, deleteSpot } from '../db'
import type { City, Country, Spot, Trip } from '../types'
import { Flag } from '../components/Destination'
import { cityClock } from '../utils/settings'

function SpotEditor({ spot, countries, close }: { spot: Spot; countries: Country[]; close: () => void }) {
  const [code, setCode] = useState(spot.country)
  return <FormModal title={spot.id ? '编辑机位' : '新增机位'} close={close} save={async form => {
    const data = {
      country: code, name: requiredValue(form, 'name', '机位名称'), city: requiredValue(form, 'city', '城市'),
      lat: numberOf(form, 'lat', '纬度', -90, 90), lon: numberOf(form, 'lon', '经度', -180, 180),
      light: requiredValue(form, 'light', '拍摄时段'), ticket: valueOf(form, 'ticket'),
      notes: valueOf(form, 'notes'), done: form.has('done'),
    }
    if (!code) throw new Error('请选择国家')
    if (spot.id) await db.photoSpots.update(spot.id, data)
    else await db.photoSpots.add(data)
  }}>
    <TextField name="name" label="机位名称" value={spot.name} required />
    <div className="fields">
      <Field label="国家"><select value={code} required onChange={e => setCode(e.target.value)}>
        <option value="">请选择</option>
        {code && !countries.some(country => country.code === code) && <option value={code}>{code}</option>}
        {countries.map(country => <option key={country.code} value={country.code}>{country.name}</option>)}
      </select></Field>
      <Field label="城市"><input name="city" key={code} defaultValue={code === spot.country ? spot.city : ''} list="spot-cities" required />
        <datalist id="spot-cities">{countries.find(country => country.code === code)?.cities.map(city => <option key={city.name} value={city.name} />)}</datalist>
      </Field>
    </div>
    <div className="fields">
      <TextField name="lat" label="纬度" type="number" value={spot.id ? spot.lat : undefined} required />
      <TextField name="lon" label="经度" type="number" value={spot.id ? spot.lon : undefined} required />
    </div>
    <TextField name="light" label="最佳拍摄时段" value={spot.light} required />
    <TextField name="ticket" label="门票" value={spot.ticket} />
    <TextField name="notes" label="交通与构图提示" value={spot.notes} multiline />
    <label className="row"><input name="done" type="checkbox" defaultChecked={spot.done} />已拍摄</label>
  </FormModal>
}

export default function PhotographyPage({ countries, spots, trip, city }: { countries: Country[]; spots: Spot[]; trip?: Trip; city?: City }) {
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState<'机位库' | '法规速查'>('机位库')
  const [edit, setEdit] = useState<Spot>()
  const action = useAction()
  const byCode = new Map(countries.map(country => [country.code, country]))
  const [pending, setPending] = useState(false)
  const matches = (text: string) => text.toLowerCase().includes(query.trim().toLowerCase())
  const visible = spots.filter(spot => (!pending || !spot.done) && matches([spot.name, spot.city, spot.country, byCode.get(spot.country)?.name, spot.light].join(' ')))
  const rules = countries.filter(country => matches([country.name, country.code, country.english, ...country.cities.map(c => c.name)].join(' ')))

  return <div className="stack">
    <div className="row filters">
      <div className="row tabs">
      {(['机位库', '法规速查'] as const).map(name =>
        <button key={name} className={'btn ' + (mode === name ? '' : 'secondary')} aria-pressed={mode === name} onClick={() => setMode(name)}>{name}</button>)}</div>
      <label className="search"><Search size={18} /><input aria-label="搜索国家、城市或机位" placeholder="搜索国家、城市或机位" value={query} onChange={e => setQuery(e.target.value)} /></label>
      {mode === '机位库' && <button className="btn" onClick={() => setEdit({
        name: '', country: trip?.cityCountry ?? trip?.countries[0] ?? '', city: trip?.city ?? '', lat: 0, lon: 0, light: '', notes: '', done: false,
      })}><Plus size={17} />新增机位</button>}
    </div>
    {action.status && <p role="status">{action.status}</p>}
    {mode === '法规速查' ? <>
      {!rules.length && <p className="muted">没有符合条件的国家。</p>}
      {rules.map(country => <section className="panel stack" key={country.code}>
        <h2 className="row"><Flag country={country} />{country.name}</h2><p className="pre-line">{country.rules || '暂无资料。'}</p>
        {!!country.sources?.length && <div className="row">{country.sources.map(source =>
          <a className="link official" key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</div>}
      </section>)}
    </> : <>
      <div className="row justify-between muted"><span>{visible.length} 个机位 · 坐标供踩点参考</span>
        <label className="row"><input type="checkbox" checked={pending} onChange={e => setPending(e.target.checked)} />仅看待拍</label>
      </div>
      {!visible.length && <p className="muted">没有符合条件的机位。</p>}
      <div className="gridcards spots">{visible.map(spot => <article key={spot.id} className="panel stack">
        <p className="row muted">{byCode.has(spot.country) && <Flag country={byCode.get(spot.country)!} />}{byCode.get(spot.country)?.name ?? spot.country}</p><SpotDetails spot={spot} />
        <div className="row">
          <button className="btn ghost" onClick={() => setEdit(spot)}>编辑</button>
          <button className="btn secondary" disabled={action.busy} onClick={() => void action.run(() =>
            db.photoSpots.update(spot.id!, { done: !spot.done }))}>{spot.done ? '改为待拍' : '标记已拍'}</button>
          <button className="btn" disabled={!trip?.id || action.busy} onClick={() => void action.run(async () => {
            await db.transaction('rw', db.trips, db.photoSpots, db.itineraryItems, async () => {
              if (!await db.trips.get(trip!.id!) || !await db.photoSpots.get(spot.id!)) throw new Error('旅程或机位已移除')
              await db.itineraryItems.add({ tripId: trip!.id!, spotId: spot.id, date: cityClock(city).date, time: '09:00', title: spot.name, type: '拍摄', notes: '', done: false })
            })
          }, '已将「' + spot.name + '」加入今日日程。')}>加入日程</button>
          <button className="btn danger" disabled={action.busy} onClick={() => {
            if (confirm('删除机位「' + spot.name + '」？已关联的日程将保留。')) void action.run(() => deleteSpot(spot.id!), '已删除机位')
          }}>删除</button>
        </div>
      </article>)}</div>
    </>}
    {edit && <SpotEditor spot={edit} countries={countries} close={() => setEdit(undefined)} />}
  </div>
}
