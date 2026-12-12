import { useEffect, useRef, useState } from 'react'
import { ArrowLeftRight, Bookmark, Maximize, Mic, Volume2 } from 'lucide-react'
import { Field, useAction } from '../components/Forms'
import { PhraseCard } from '../components/ReadCardDialog'
import { phraseCategories } from '../data/phrasebooks'
import { db } from '../db'
import type { Country, History, Phrase, ReadCard } from '../types'
import { translateWithAi, type Translation } from '../utils/ai'
import { errorMessage, languages } from '../utils/settings'
import { recognitionConstructor, speak, speechLocale, type Recognition } from '../utils/speech'
import { findOfflineMatch, noOfflineMatch, translateOnline } from '../utils/translate'

interface Result extends Translation {
  engine: string; source: string; target: string; original: string; matchedInput?: string
}
const modes = ['在线翻译', 'AI 语境翻译', '离线匹配'] as const

export default function TranslatePage({ country, phrases, history, openCard }: {
  country?: Country; phrases: Phrase[]; history: History[]; openCard: (card: ReadCard) => void
}) {
  const [source, setSource] = useState('zh')
  const [target, setTarget] = useState(country?.language ?? 'en')
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<typeof modes[number]>('在线翻译')
  const [result, setResult] = useState<Result>()
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [category, setCategory] = useState('全部')
  const [favorites, setFavorites] = useState(false)
  const recognition = useRef<Recognition | null>(null)
  const RecognitionApi = recognitionConstructor()
  const action = useAction()

  useEffect(() => () => {
    const current = recognition.current
    if (current) {
      current.onend = current.onerror = current.onresult = null
      current.abort()
    }
  }, [])

  function listen() {
    if (listening) {
      recognition.current?.abort()
      return
    }
    if (!RecognitionApi) return
    setStatus('')
    const current = new RecognitionApi()
    recognition.current = current
    current.lang = speechLocale(source)
    current.onresult = event => {
      const transcript = Array.from(event.results).map(group => group[0].transcript).join(' ')
      setInput(previous => (previous + ' ' + transcript).trim())
      setResult(undefined)
    }
    current.onerror = event => {
      if (event.error !== 'aborted') setStatus(event.error === 'not-allowed' ? '麦克风权限未开启。' : '语音输入不可用，可继续键入文字。')
      setListening(false)
    }
    current.onend = () => { setListening(false); recognition.current = null }
    try { current.start(); setListening(true) }
    catch { setStatus('无法启动麦克风，请使用键入。'); recognition.current = null }
  }

  async function run() {
    const original = input.trim()
    if (!original || busy) return
    setStatus('')
    setResult(undefined)
    action.setStatus('')
    setBusy(true)
    try {
      const base = { source, target, original }
      let translated: Result | undefined
      if (source === target) {
        setStatus('请选择不同的源语言和目标语言。')
        return
      }
      if (mode !== '离线匹配' && navigator.onLine) {
        try {
          const online = mode === 'AI 语境翻译' ? await translateWithAi(original, source, target)
            : { text: await translateOnline(original, source, target), pronunciation: '', note: '' }
          translated = { ...base, ...online, engine: mode }
        } catch (error) {
          setStatus('在线服务未完成，已尝试离线匹配。' + errorMessage(error))
        }
      }
      if (!translated) {
        const match = findOfflineMatch(original, source, target, history, phrases)
        if (!match) {
          setStatus(previous => [previous, noOfflineMatch].filter(Boolean).join(' '))
          return
        }
        translated = {
          ...base, ...match, engine: match.exact ? '离线精确匹配' : '离线相近短语',
          matchedInput: match.exact ? undefined : match.matchedInput,
        }
      }
      setResult(translated)
      if (!translated.matchedInput) await db.translationHistory.add({
        source, target, input: original, output: translated.text, pronunciation: translated.pronunciation,
        engine: translated.engine, note: translated.note, timestamp: Date.now(),
      })
    } catch (error) { setStatus('翻译历史保存失败。' + errorMessage(error)) }
    finally { setBusy(false) }
  }

  function view(row: Result): ReadCard {
    return { text: row.text, language: row.target, label: row.matchedInput ?? row.original, pronunciation: row.pronunciation }
  }

  async function favorite(row: Result) {
    const card = view(row)
    const label = card.label ?? row.original
    const origin = row.source
    const countryCode = country?.language === row.target || (row.target === 'zh' && country?.language === origin)
      ? country.code : ({ id: 'ID', km: 'KH', th: 'TH', ja: 'JP', ko: 'KR', en: 'US', fr: 'FR', it: 'IT', de: 'CH' } as Record<string, string>)[row.target] ?? ''
    await db.transaction('rw', db.phraseCards, async () => {
      const existing = await db.phraseCards.where('language').equals(row.target).and(phrase =>
        (!countryCode || phrase.country === countryCode) && (phrase.source ?? 'zh') === origin && phrase.zh === label && phrase.text === row.text).first()
      if (existing) await db.phraseCards.update(existing.id!, { favorite: true })
      else await db.phraseCards.add({
        category: '自定义', source: origin, language: row.target, zh: label, text: row.text,
        pronunciation: row.pronunciation, country: countryCode, favorite: true,
      })
    })
  }

  const language = target === 'zh' ? source : target
  const shortlist = phrases.filter(phrase => {
    if (category !== '全部' && phrase.category !== category) return false
    if (favorites) return phrase.favorite
    if (phrase.language !== language) return false
    if (language !== 'en' || phrase.category === '自定义') return true
    // 共享的英语卡优先展示当前国家，避免相同内容重复三次。
    return phrase.country === (['US', 'GB', 'IS'].includes(country?.code ?? '') ? country?.code : 'US')
  })
  return <div className="stack">
    <section className="panel stack">
      <div className="languages">
        <Field label="源语言"><select disabled={busy || listening} value={source} onChange={event => { setSource(event.target.value); setResult(undefined) }}>
          {Object.entries(languages).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select></Field>
        <button className="btn swap self-end" aria-label="交换语言" disabled={busy || listening} onClick={() => {
          setSource(target); setTarget(source); if (result) setInput(result.text); setResult(undefined)
        }}><ArrowLeftRight size={19} /></button>
        <Field label="目标语言"><select disabled={busy} value={target} onChange={event => { setTarget(event.target.value); setResult(undefined) }}>
          {Object.entries(languages).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select></Field>
        <Field label="翻译模式"><select value={mode} disabled={busy} onChange={event => setMode(event.target.value as typeof mode)}>
          {modes.map(name => <option key={name}>{name}</option>)}
        </select></Field>
      </div>
      <Field label="原文"><textarea disabled={busy} value={input} onChange={event => { setInput(event.target.value); setResult(undefined) }} placeholder="输入要翻译的文字" /></Field>
      <div className="row">
        <button className="btn" disabled={busy || listening || !input.trim()} onClick={() => void run()}>{busy ? '翻译中…' : '翻译'}</button>
        {RecognitionApi ? <button className="btn secondary" disabled={busy} onClick={listen}><Mic size={17} />{listening ? '停止收音' : '语音输入'}</button>
          : <span className="muted text-sm">当前浏览器不支持语音输入。</span>}
      </div>
      {status && <p role="status">{status}</p>}
      {result && <div className="translation-output stack">
        <span className="tag w-fit">{languages[result.target]} · {result.engine}</span>
        {result.matchedInput && <p className="muted">匹配短语：{result.matchedInput}</p>}
        <p className="translation-text" lang={result.target}>{result.text}</p>
        {result.pronunciation && <p>发音　{result.pronunciation}</p>}
        {result.note && <p className="muted">{result.note}</p>}
        <div className="row">
          <button className="btn" onClick={() => openCard(view(result))}><Maximize size={17} />全屏指读</button>
          <button className="btn secondary" onClick={() => { if (!speak(result.text, result.target)) setStatus('当前浏览器不支持朗读。') }}><Volume2 size={17} />朗读</button>
          <button className="btn secondary" disabled={action.busy} onClick={() => void action.run(() => favorite(result), '已收藏到离线指读卡。')}><Bookmark size={17} />收藏译文</button>
        </div>
        {action.status && <p role="status">{action.status}</p>}
      </div>}
    </section>
    <section className="panel stack">
      <div className="row justify-between"><h2>离线指读卡 <span className="tag">{shortlist.length}</span></h2><div className="row">
        <label className="row"><input type="checkbox" checked={favorites} onChange={event => setFavorites(event.target.checked)} />仅收藏</label>
        <select aria-label="指读卡分类" value={category} onChange={event => setCategory(event.target.value)}>
          {['全部', ...phraseCategories].map(name => <option key={name}>{name}</option>)}
        </select>
      </div></div>
      {shortlist.length ? <div className="gridcards">{shortlist.map(phrase => <PhraseCard key={phrase.id} phrase={phrase} open={openCard} />)}</div>
        : <p className="muted">暂无符合条件的指读卡。</p>}
    </section>
    <section className="panel stack"><h2>最近译文</h2>
      {history.length ? [...history].sort((a, b) => b.timestamp - a.timestamp).slice(0, 10).map(row => <div className="list-row row justify-between" key={row.id}>
        <span>{row.input} → {row.output}</span><span className="tag">{row.engine}</span>
      </div>) : <p className="muted">暂无翻译历史。</p>}
    </section>
  </div>
}
