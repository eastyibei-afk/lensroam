import { useState } from 'react'
import { ArrowLeft, ArrowUpRight, Plus, Search, Sparkles, Shirt, Utensils, Bed, Compass, Plug, MapPin, Camera, Phone, ShieldAlert, BookOpen, FileCheck, NotebookPen } from 'lucide-react'
import { Field, FormModal, TextField, numberOf, requiredValue, useAction, valueOf } from '../components/Forms'
import { PhraseCard } from '../components/ReadCardDialog'
import { SpotDetails } from '../components/SpotDetails'
import { db } from '../db'
import type { City, Country, Phrase, ReadCard, Spot } from '../types'
import { generateCountryGuide } from '../utils/ai'
import { continents, languages } from '../utils/settings'
import { dimensions, inRegion, regions, splitGuide, type Region } from '../utils/countryGuide'
import { Flag, cover, CoverCredit } from '../components/Destination'

const icons = { 衣: Shirt, 食: Utensils, 住: Bed, 行: Compass }
function Guide({ text }: { text: string }) {
  const sections = splitGuide(text)
  if (!sections) return <section className="panel stack"><h3>衣食住行</h3><p className="pre-line">{text || '暂无资料。'}</p></section>
  return <div className="guide-grid">{dimensions.map(label => {
    const Icon = icons[label]
    return <section className="panel guide" key={label}>
      <h3><Icon size={21} />{label}</h3>
      <p className="pre-line">{sections[label]}</p>
    </section>
  })}</div>
}

const tabs = ['衣食住行', '拍摄与无人机法规', '精选机位', '指读卡'] as const
const labels = { guide: '衣食住行', visa: '签证与入境', rules: '拍摄与无人机法规', emergency: '应急联络', notes: '个人笔记' } as const
const profileFields = ['guide', 'visa', 'rules', 'emergency', 'notes'] as const

function GuideFields({ country }: { country?: Country }) {
  return <>{profileFields.map(key => <TextField key={key} name={key} label={labels[key]} value={country?.[key]} multiline />)}</>
}

function guideFrom(form: FormData) {
  return { guide: valueOf(form, 'guide'), visa: valueOf(form, 'visa'), rules: valueOf(form, 'rules'),
    emergency: valueOf(form, 'emergency'), notes: valueOf(form, 'notes') }
}

function CountryEditor({ country, close, added }: {
  country?: Country; close: () => void; added: (code: string) => void
}) {
  return <FormModal title={country ? '编辑国家资料' : '新增自定义国家'} close={close} save={async form => {
    const guide = guideFrom(form)
    if (country) return db.countries.update(country.code, guide)
    const code = requiredValue(form, 'code', '国家代码').toUpperCase()
    const currency = requiredValue(form, 'currency', '币种').toUpperCase()
    if (!/^[A-Z]{2,8}$/.test(code) || !/^[A-Z]{3}$/.test(currency)) throw new Error('国家代码须为 2–8 位字母，币种须为 3 位字母')
    if (await db.countries.get(code)) throw new Error('这个国家代码已使用')
    const flag = valueOf(form, 'flag') || (/^[A-Z]{2}$/.test(code) ? String.fromCodePoint(
      127397 + code.charCodeAt(0), 127397 + code.charCodeAt(1)) : '🌐')
    await db.countries.add({
      ...guide, code, flag, name: requiredValue(form, 'name', '国家名称'), english: valueOf(form, 'english'),
      continent: valueOf(form, 'continent'), language: valueOf(form, 'language'), currency,
      rate: numberOf(form, 'rate', '参考汇率', Number.MIN_VALUE, 1e8), plug: valueOf(form, 'plug'),
      cities: [], level: 'basic',
    })
    added(code)
  }}>
    {!country && <>
      <div className="fields"><TextField name="name" label="国家名称" required /><TextField name="english" label="英文名称" /></div>
      <div className="fields"><TextField name="code" label="国家代码" required /><TextField name="flag" label="旗帜表情（可选）" /></div>
      <div className="fields">
        <Field label="大洲"><select name="continent">{continents.map(name => <option key={name}>{name}</option>)}</select></Field>
        <Field label="常用语言"><select name="language" defaultValue="en">{Object.entries(languages).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></Field>
      </div>
      <div className="fields"><TextField name="currency" label="币种代码（如 USD）" required />
        <TextField name="rate" label="每 1 本币折合人民币" type="number" required /></div>
      <TextField name="plug" label="插头类型" />
    </>}
    <GuideFields country={country} />
  </FormModal>
}

function CityEditor({ country, city, close }: { country: Country; city?: City; close: () => void }) {
  return <FormModal title={city ? '编辑城市与时区' : '新增城市'} close={close} save={async form => {
    const name = city?.name ?? requiredValue(form, 'name', '城市名称')
    const timeZone = valueOf(form, 'timeZone')
    const offset = valueOf(form, 'offset')
    if (!timeZone && !offset) throw new Error('请填写 IANA 时区或 UTC 偏移')
    if (timeZone) {
      try { new Intl.DateTimeFormat('zh-CN', { timeZone }) }
      catch { throw new Error('IANA 时区无效，请参考 Asia/Bangkok') }
    }
    const updated: City = {
      name, lat: numberOf(form, 'lat', '纬度', -90, 90), lon: numberOf(form, 'lon', '经度', -180, 180),
      timeZone: timeZone || undefined, utcOffset: offset ? numberOf(form, 'offset', 'UTC 偏移', -12, 14) : undefined,
    }
    await db.transaction('rw', db.countries, async () => {
      const current = await db.countries.get(country.code)
      if (!current) throw new Error('国家资料已移除')
      const existing = current.cities.find(row => row.name === name)
      if (!city && existing) throw new Error('已存在同名城市')
      const cities = existing ? current.cities.map(row => row.name === name ? updated : row) : [...current.cities, updated]
      await db.countries.update(country.code, { cities })
    })
  }}>
    {city ? <p><strong>{city.name}</strong></p> : <TextField name="name" label="城市名称" required />}
    <div className="fields">
      <TextField name="lat" label="纬度" type="number" value={city?.lat} required />
      <TextField name="lon" label="经度" type="number" value={city?.lon} required />
    </div>
    <TextField name="timeZone" label="IANA 时区（如 Asia/Bangkok，含夏令时规则）" value={city?.timeZone} />
    <TextField name="offset" label="固定 UTC 偏移小时（如 5.5，可替代 IANA 时区）" type="number" value={city?.utcOffset} />
  </FormModal>
}

export default function CountriesPage({ countries, spots, phrases, openCard }: {
  countries: Country[]; spots: Spot[]; phrases: Phrase[]; openCard: (card: ReadCard) => void
}) {
  const [query, setQuery] = useState('')
  const [continent, setContinent] = useState<Region>('全部')
  const [selected, setSelected] = useState('')
  const [tab, setTab] = useState<typeof tabs[number]>('衣食住行')
  const [edit, setEdit] = useState(false)
  const [cityForm, setCityForm] = useState<City | null>()
  const action = useAction()
  const country = countries.find(row => row.code === selected)
  const filtered = countries.filter(row => inRegion(row, continent)
    && (row.name + ' ' + row.english + ' ' + row.code + row.cities.map(city => ' ' + city.name).join(''))
      .toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => Number(b.level === 'deep') - Number(a.level === 'deep') || a.name.localeCompare(b.name, 'zh-CN'))

  if (!country) return <div className="stack">
    <div className="row filters">
      <label className="search"><Search size={18} /><input placeholder="搜索国家、城市或代码" aria-label="搜索国家、城市或代码" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <button className="btn" onClick={() => setEdit(true)}><Plus size={17} />新增国家</button>
    </div>
    <div className="row justify-between">
      <div className="row tabs" role="group" aria-label="按区域筛选">{regions.map(name =>
        <button className="btn" key={name} aria-pressed={name === continent} onClick={() => setContinent(name)}>{name}</button>)}</div>
      <span className="muted">{filtered.length} 个目的地</span>
    </div>
    <div className="gridcards destinations">{filtered.map(entry => {
      const image = cover(entry.code)
      return <article className="panel destination" key={entry.code}>
        {image && <div className="destination-photo"><img src={image} alt="" loading="lazy" /><CoverCredit code={entry.code} /></div>}
        <button onClick={() => {
          setSelected(entry.code); setTab('衣食住行'); action.setStatus(''); window.scrollTo(0, 0)
        }}>
          <span className="row"><Flag country={entry} /><strong>{entry.name}</strong>
            {entry.level === 'deep' && <span className="tag amber">深度精校</span>}<ArrowUpRight className="ml-auto" size={18} /></span>
          <span className="muted english">{entry.english} · {entry.code}</span>
          <span className="row metrics"><MapPin size={16} />{entry.cities.length} 城市 <Camera size={16} />{spots.filter(spot => spot.country === entry.code).length} 机位</span>
          <span className="row justify-between rates" title="内置参考汇率"><span>1 {entry.currency} ≈ ¥{entry.rate}</span><span className="row"><Plug size={15} />{entry.plug || '待补充'}</span></span>
        </button>
      </article>
    })}</div>
    {!filtered.length && <p className="muted">没有符合条件的目的地。</p>}
    {edit && <CountryEditor close={() => setEdit(false)} added={code => {
      setSelected(code); setTab('衣食住行'); setContinent('全部'); setQuery('')
    }} />}
  </div>

  const entry = country
  const selectedSpots = spots.filter(spot => spot.country === entry.code)
  const selectedPhrases = phrases.filter(phrase => phrase.country === entry.code)
  return <div className="stack">
    <button className="btn ghost w-fit" onClick={() => { setSelected(''); window.scrollTo(0, 0) }}><ArrowLeft size={17} />返回国家列表</button>
    <section className="panel stack">
      <div className="row justify-between">
        <div><h2 className="row"><Flag country={entry} />{entry.name}{entry.level === 'deep' && <span className="tag amber">深度精校</span>}</h2><p className="muted">{entry.english} · {entry.currency}{entry.plug && ' · 插头 ' + entry.plug}</p></div>
        <div className="row">
          <button className="btn secondary" onClick={() => setEdit(true)}>编辑资料</button>
          <button className="btn" disabled={action.busy} onClick={() => void action.run(async () => {
            const aiGuide = await generateCountryGuide(entry)
            await db.countries.update(entry.code, { aiGuide, aiUpdatedAt: Date.now() })
          }, 'AI 攻略已保存到本地。')}><Sparkles size={17} />{action.busy ? '正在生成…' : 'AI 补全／更新攻略'}</button>
        </div>
      </div>
      <div className="row tabs guide-tabs" aria-label="国家手册栏目">
        {tabs.map(name => <button key={name} className={'btn ' + (tab === name ? '' : 'secondary')} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>)}
      </div>
      {action.status && <p role="status">{action.status}</p>}
    </section>
    {tab === '衣食住行' && <>
      <Guide text={entry.guide} />
      <div className="guide-grid">
        <section className="panel info"><h3><FileCheck size={20} />签证与入境</h3><p className="pre-line">{entry.visa || '暂无资料。'}</p></section>
        <section className="panel emergency"><h3><Phone size={20} />应急联络</h3><p className="pre-line">{entry.emergency || '暂无资料。'}</p></section>
      </div>
      <section className="panel"><h3><NotebookPen size={19} />个人笔记</h3><p className="pre-line">{entry.notes || '点击「编辑资料」添加个人笔记。'}</p></section>
      <section className="panel stack"><div className="row justify-between"><h3>城市与时区</h3>
        <button className="btn secondary" onClick={() => setCityForm(null)}><Plus size={17} />新增城市</button>
      </div>
        {!entry.cities.length && <p className="muted">添加城市后，可在旅程中选择并计算当地光线。</p>}
        {entry.cities.map(city => <div className="row justify-between list-row" key={city.name}>
          <span><strong>{city.name}</strong>　{city.timeZone ?? (city.utcOffset === undefined ? '请补填时区' : 'UTC ' + city.utcOffset)}</span>
          <button className="btn secondary" onClick={() => setCityForm(city)}>编辑城市</button>
        </div>)}
      </section>
    </>}
    {tab === '拍摄与无人机法规' && <section className="panel stack warning">
      <h3><ShieldAlert size={21} />携带、飞行与现场拍摄</h3><p className="pre-line">{entry.rules || '暂无资料。'}</p>
      <p className="muted">出发及起飞前，以主管部门公告、园区规定和现场许可为准。</p>
    </section>}
    {entry.aiGuide && (tab === '拍摄与无人机法规' || tab === '衣食住行') &&
      <section className="panel stack"><h3>AI 补充攻略</h3>
        <p className="muted">生成于 {new Date(entry.aiUpdatedAt ?? 0).toLocaleString('zh-CN')} · 入境或飞行安排请以官方来源为准。</p>
        {(tab === '拍摄与无人机法规' ? ['rules'] as const : ['guide', 'visa', 'emergency'] as const).map(key =>
          <div key={key}><strong>{labels[key]}</strong><p className="pre-line">{entry.aiGuide![key]}</p></div>)}
      </section>}
    {(tab === '拍摄与无人机法规' || tab === '衣食住行') && !!entry.sources?.length && <section className="panel stack">
      <h3><BookOpen size={20} />官方查询入口</h3><div className="row">{entry.sources.map(source =>
        <a className="link official" key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</div>
    </section>}
    {tab === '精选机位' && (selectedSpots.length ? <div className="gridcards">{selectedSpots.map(spot =>
      <section className="panel stack" key={spot.id}><SpotDetails spot={spot} /></section>)}</div> : <p className="muted">可在拍摄页面为此国家添加机位。</p>)}
    {tab === '指读卡' && (selectedPhrases.length ? <div className="gridcards">{selectedPhrases.map(phrase =>
      <PhraseCard key={phrase.id} phrase={phrase} open={openCard} />)}</div> : <p className="muted">可从翻译结果收藏离线指读卡。</p>)}
    {edit && <CountryEditor country={entry} close={() => setEdit(false)} added={setSelected} />}
    {cityForm !== undefined && <CityEditor country={entry} city={cityForm ?? undefined} close={() => setCityForm(undefined)} />}
  </div>
}
