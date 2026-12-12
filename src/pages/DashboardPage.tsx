import { useEffect, useState } from 'react'
import { ArrowUpRight, CalendarDays, Camera, Clock3, CloudSun, Globe2, Languages, Pencil, Plus, Sunrise, Sunset, Sun, SunDim, MoonStar, Wallet, Trash2, CalendarPlus } from 'lucide-react'
import { Field, FormModal, TextField, requiredValue, useAction, valueOf } from '../components/Forms'
import type { Page } from '../components/Layout'
import { db, deleteTrip, saveTrip } from '../db'
import type { City, Country, Item, Spot, Trip } from '../types'
import { cover, Flag, CoverCredit } from '../components/Destination'
import { cityClock } from '../utils/settings'
import { formatSolar, sunTimes, utcOffsetAt } from '../utils/sunTimes'
import { weather } from '../utils/weather'

const cityKey = (code: string, name: string) => JSON.stringify([code, name])
function TripEditor({ entry, countries, close }: { entry: Trip; countries: Country[]; close: () => void }) {
  const [selected, setSelected] = useState(entry.countries)
  const destinations = countries.filter(country => selected.includes(country.code))
  const options = destinations.flatMap(country => country.cities.map(city => ({
    key: cityKey(country.code, city.name), city, country,
  })))
  const [location, setLocation] = useState(options.find(item =>
    item.city.name === entry.city && (!entry.cityCountry || item.country.code === entry.cityCountry))?.key ?? '')
  return <FormModal title={entry.id ? '编辑旅程' : '新建旅程'} close={close} save={async form => {
    const start = requiredValue(form, 'start', '出发日期')
    const end = requiredValue(form, 'end', '返回日期')
    if (start > end) throw new Error('返回日期须在出发日期当天或之后')
    const current = options.find(option => option.key === location)
    await saveTrip({
      id: entry.id, name: requiredValue(form, 'name', '旅程名称'), start, end, countries: selected,
      city: current?.city.name ?? '', cityCountry: current?.country.code, active: entry.active,
    })
  }}>
    <TextField name="name" label="旅程名称" value={entry.name} required />
    <div className="fields"><TextField name="start" type="date" label="出发日期" value={entry.start} required />
      <TextField name="end" type="date" label="返回日期" value={entry.end} required /></div>
    <fieldset><legend>旅程国家</legend>
      <div className="country-options">{countries.map(country => <label className="row" key={country.code}>
        <input type="checkbox" checked={selected.includes(country.code)} onChange={event => {
          setSelected(event.target.checked ? [...selected, country.code] : selected.filter(code => code !== country.code))
        }} /><Flag country={country} /> {country.name}
      </label>)}</div>
    </fieldset>
    <Field label="当前城市"><select value={options.some(item => item.key === location) ? location : ''} onChange={e => setLocation(e.target.value)}>
      <option value="">随旅程国家选择</option>
      {options.map(({ key, city, country }) => <option key={key} value={key}>{country.name} · {city.name}</option>)}
    </select></Field>
  </FormModal>
}

const itemTypes = ['拍摄', '交通', '住宿', '活动', '其他']
function ItemEditor({ entry, spots, close }: { entry: Item; spots: Spot[]; close: () => void }) {
  return <FormModal title={entry.id ? '编辑日程' : '添加日程'} close={close} save={async form => {
    const spotId = Number(valueOf(form, 'spotId')) || undefined
    await db.transaction('rw', db.itineraryItems, db.trips, db.photoSpots, async () => {
      if (!await db.trips.get(entry.tripId)) throw new Error('该旅程已删除')
      if (spotId && !await db.photoSpots.get(spotId)) throw new Error('该机位已删除，请重新选择')
      const item = {
        tripId: entry.tripId, title: requiredValue(form, 'title', '日程标题'), date: requiredValue(form, 'date', '日期'),
        time: requiredValue(form, 'time', '时间'), type: valueOf(form, 'type'), notes: valueOf(form, 'notes'), spotId, done: entry.done,
      }
      if (entry.id) await db.itineraryItems.update(entry.id, item)
      else await db.itineraryItems.add(item)
    })
  }}>
    <TextField name="title" label="日程标题" value={entry.title} required />
    <div className="fields">
      <TextField name="date" type="date" label="日期" value={entry.date} required />
      <TextField name="time" type="time" label="时间" value={entry.time} required />
    </div>
    <Field label="类型"><select name="type" defaultValue={entry.type}>
      {[...new Set([...itemTypes, entry.type])].map(type => <option key={type}>{type}</option>)}
    </select></Field>
    <Field label="关联机位"><select name="spotId" defaultValue={entry.spotId ?? ''}>
      <option value="">无</option>{spots.map(spot => <option key={spot.id} value={spot.id}>{spot.name} · {spot.city}</option>)}
    </select></Field>
    <TextField name="notes" label="备注" value={entry.notes} multiline />
  </FormModal>
}

function LightPanel({ date, city, country, clock, changeDate }: {
  date: string; city?: City; country?: Country; clock: ReturnType<typeof cityClock>; changeDate: (day: string) => void
}) {
  const [forecast, setForecast] = useState<{ key: string; text: string; daily?: string }>()
  const key = city ? city.lat + ',' + city.lon : ''
  useEffect(() => {
    let current = true
    if (!city) return
    let sequence = 0
    const refresh = () => {
      const id = ++sequence
      if (!navigator.onLine) {
        setForecast({ key, text: '离线 · 暂无实时天气' })
        return
      }
      weather(city.lat, city.lon).then(data => {
        if (!current || id !== sequence) return
        const daily = data.daily.temperature_2m_min.map((low, index) =>
          low + '～' + data.daily.temperature_2m_max[index] + '°').join(' / ')
        const { temperature_2m, cloud_cover, wind_speed_10m } = data.current
        const text = ['当前 ' + temperature_2m + '°C']
        if (Number.isFinite(cloud_cover)) text.push('云量 ' + cloud_cover + '%')
        if (Number.isFinite(wind_speed_10m)) text.push('风速 ' + wind_speed_10m + ' km/h')
        setForecast({ key, text: text.join(' · '), daily })
      }).catch(() => { if (current && id === sequence) setForecast({ key, text: '实时天气暂不可用' }) })
    }
    refresh()
    const timer = window.setInterval(refresh, 15 * 60 * 1000)
    window.addEventListener('online', refresh)
    window.addEventListener('offline', refresh)
    return () => {
      current = false
      clearInterval(timer)
      window.removeEventListener('online', refresh)
      window.removeEventListener('offline', refresh)
    }
  }, [key, city?.lat, city?.lon])

  let sun: ReturnType<typeof sunTimes> = null
  let zone = ''
  try {
    if (city && (city.timeZone || city.utcOffset !== undefined)) {
      sun = sunTimes(date, city.lat, city.lon, city.utcOffset, city.timeZone)
      if (sun) {
        const offset = city.timeZone ? utcOffsetAt(clock.date, city.timeZone) : city.utcOffset!
        const minutes = Math.round(Math.abs(offset) * 60)
        zone = 'UTC' + (offset < 0 ? '−' : '+') + Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0')
      }
    }
  } catch { /* 城市时区无效时保留可编辑入口 */ }
  // 按当地实际晨昏着色，兼容日落跨到次日的高纬度城市。
  const percent = (minute: number) => Math.min(100, Math.max(0, minute / 14.4))
  const gradient = sun?.state === '正常' ? [
    ['#435387', sun.rise - 120], ['#a1bce8', sun.rise - 40], ['#ffc479', sun.rise],
    ['#ffe7ae', (sun.rise + sun.set) / 2], ['#ffbd66', sun.set], ['#808acd', sun.set + 40], ['#364267', sun.set + 120],
  ] as const : []
  const photo = cover(country?.code)
  const range = (values?: number[]) => values ? values.map(formatSolar).join('–') : '无此时段'
  const isToday = date === clock.date
  const minutes = clock.minutes
  const forecastNow = forecast?.key === key ? forecast : undefined
  return <section className="light-panel panel">
    <div className="hero">
      {photo && <img className="cover" src={photo} alt={country?.name + '风光'} />}
      <div className="hero-copy">
        {country && <div className="row location"><Flag country={country} />{country.name}</div>}
        <h2>{city?.name || '选择目的地'}</h2>
        {city && <div className="row local-time"><Clock3 size={17} />{zone ? '当地' : '设备时间'} {formatSolar(minutes)} <span>{zone}</span></div>}
        {city && <div className="weather"><CloudSun size={21} />{forecastNow?.text ?? '正在获取天气…'}
          {forecastNow?.daily && <span>三天预报　{forecastNow.daily}</span>}
        </div>}
      </div>
      <div className="hero-day">
        <label><CalendarDays size={17} />{new Date(date + 'T00:00:00').toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' })}
          <input aria-label="查看日期" type="date" value={date} onChange={e => { if (e.target.value) changeDate(e.target.value) }} />
        </label>
        {!isToday && <button onClick={() => changeDate(clock.date)}>回到今天</button>}
      </div>
      <CoverCredit code={country?.code} />
    </div>
    <div className="solar">
      {sun?.state === '正常' ? <>
        <div className="solar-title row justify-between">
          <h3>光线时刻</h3>
          <span className="muted">{date} · 当地时间{sun.blue && '　晨间蓝调 ' + range(sun.blue[0])}</span>
        </div>
        <div className="solar-line" aria-hidden="true" style={{
          background: 'linear-gradient(90deg,' + gradient.map(([color, minute]) => color + ' ' + minute / 14.4 + '%').join(',') + ')',
        }}>
          {sun.golden?.map(([start, end]) => <i key={start} style={{ left: percent(start) + '%', width: percent(end) - percent(start) + '%' }} />)}
          {isToday && <b style={{ left: minutes / 14.4 + '%' }} />}
        </div>
        <div className="times">
          {([
            ['日出', Sunrise, formatSolar(sun.rise)],
            ['晨间黄金', SunDim, range(sun.golden?.[0])],
            ['日照时长', Sun, Math.floor(Math.round(sun.daylight) / 60) + '时' + Math.round(sun.daylight) % 60 + '分'],
            ['傍晚黄金', SunDim, range(sun.golden?.[1])],
            ['日落', Sunset, formatSolar(sun.set)],
            ['蓝调时刻', MoonStar, range(sun.blue?.[1])],
          ] as const).map(([title, Icon, value]) => <div key={title}>
            <span><Icon size={18} />{title}</span><strong>{value}</strong>
          </div>)}
        </div>
      </> : <p className="muted">{sun ? sun.state + ' · 日照 ' + sun.daylight / 60 + ' 小时'
        : city ? '请检查日期，或在国家手册为城市补填时区。' : '选择旅程城市后查看当地光线时刻。'}</p>}
    </div>
  </section>
}

const shortcuts = [
  ['拍摄', Camera, '拍摄机位'], ['国家', Globe2, '国家手册'],
  ['翻译', Languages, '翻译与指读'], ['工具', Wallet, '汇率与记账'],
] as const

export default function DashboardPage({ trip, trips, countries, country, city, items, spots, navigate }: {
  trip?: Trip; trips: Trip[]; countries: Country[]; country?: Country; city?: City; items: Item[]; spots: Spot[]
  navigate: (page: Page) => void
}) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(timer)
  }, [])
  const clock = cityClock(city, now)
  const [selectedDay, setDay] = useState('')
  const date = selectedDay || clock.date
  const [allDates, setAllDates] = useState(false)
  const [tripForm, setTripForm] = useState<Trip>()
  const [itemForm, setItemForm] = useState<Item>()
  const action = useAction()
  const list = items.filter(item => item.tripId === trip?.id && (allDates || item.date === date))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

  return <div className="stack home">
    <header className="page-header row justify-between">
      <h1>今日行程</h1>
      <div className="trip-actions row">
        {!!trips.length && <select aria-label="当前旅程" value={trip?.id ?? ''} onChange={event => {
            const next = trips.find(row => row.id === Number(event.target.value))
            if (next) void action.run(() => db.transaction('rw', db.trips, async () => {
              await db.trips.filter(row => row.active && row.id !== next.id).modify({ active: false })
              await db.trips.update(next.id!, { active: true })
              setDay('')
            }))
          }}>{trips.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select>}
        {trip && <button className="btn secondary icon" title="编辑旅程" aria-label="编辑旅程" onClick={() => setTripForm(trip)}><Pencil size={17} /></button>}
        <button className="btn" onClick={() => setTripForm({ name: '', start: clock.date, end: clock.date, countries: [], city: '', active: true })}><Plus size={17} />新建旅程</button>
      </div>
    </header>
    <LightPanel {...{ date, city, country, clock }} changeDate={day => { setDay(day === clock.date ? '' : day); setAllDates(false) }} />
    <div className="dashboard-grid agenda">
      <section className="panel stack">
        <div className="row justify-between">
          <div className="row"><h2>拍摄日程</h2><span className="tag">{list.filter(item => item.done).length} / {list.length} 完成</span></div>
          <button className="btn" disabled={!trip?.id} onClick={() => setItemForm({
            tripId: trip!.id!, date, time: '09:00', title: '', type: '拍摄', notes: '', done: false,
          })}><Plus size={17} />添加日程</button>
        </div>
        <div className="row tabs">
          <button className="btn" aria-pressed={!allDates} onClick={() => setAllDates(false)}>{date === clock.date ? '今天' : date}</button>
          <button className="btn" aria-pressed={allDates} onClick={() => setAllDates(true)}>全部日期</button>
        </div>
        {!list.length && <div className="empty"><CalendarPlus size={28} /><p>{trip ? '暂无日程，添加一次拍摄计划吧' : '新建旅程后可添加日程。'}</p></div>}
        {list.map(item => <div className={'list-row schedule' + (item.done ? ' complete' : '')} key={item.id}>
          <label className="row"><input type="checkbox" checked={item.done} onChange={() => void action.run(() => db.itineraryItems.update(item.id!, { done: !item.done }))} />
            <time>{allDates && item.date + ' · '}{item.time}</time><strong>{item.title}</strong><span className="tag">{item.done ? '已完成' : item.type}</span>
          </label>
          {item.spotId && <p className="muted">{spots.find(spot => spot.id === item.spotId)?.name ?? '机位已移除'}</p>}
          {item.notes && <p className="pre-line">{item.notes}</p>}
          <div className="row"><button className="btn ghost" onClick={() => setItemForm(item)}>编辑</button>
            <button className="btn danger" onClick={() => {
              if (confirm('删除日程「' + item.title + '」？')) void action.run(() => db.itineraryItems.delete(item.id!), '已删除日程')
            }}>删除</button></div>
        </div>)}
      </section>

      <aside className="panel stack">
        <h2>快捷入口</h2>
        <div className="shortcuts">
          {shortcuts.map(([page, Icon, label]) => <button key={page} onClick={() => navigate(page)}>
            <Icon size={21} /><span>{label}</span><ArrowUpRight size={16} />
          </button>)}
        </div>
      </aside>
    </div>
    {trip?.id && <div className="row justify-between muted trip-meta">
      <span>{trip.name}　{trip.start} 至 {trip.end}</span>
      <button className="btn danger" disabled={action.busy} onClick={() => {
        if (confirm('删除此旅程及其日程、账单和清单？')) void action.run(() => deleteTrip(trip.id!), '已删除旅程')
      }}><Trash2 size={15} />删除旅程</button>
    </div>}
    {action.status && <p role="status">{action.status}</p>}
    {tripForm && <TripEditor entry={tripForm} countries={countries} close={() => setTripForm(undefined)} />}
    {itemForm && <ItemEditor entry={itemForm} spots={spots} close={() => setItemForm(undefined)} />}
  </div>
}
