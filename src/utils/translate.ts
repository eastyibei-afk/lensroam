import type { History, Phrase } from '../types'
import type { Translation } from './ai'
import { request } from './settings'

export const noOfflineMatch = '没有找到离线匹配。可换个关键词或浏览离线指读卡。'
const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}]+/gu, ' ').trim().replace(/\s+/g, ' ')

function tokens(text: string, locale: string) {
  return Array.from(new Intl.Segmenter(locale, { granularity: 'word' }).segment(text))
    .filter(part => part.isWordLike).map(part => part.segment)
}

export function findOfflineMatch(input: string, source: string, target: string, history: History[], phrases: Phrase[]) {
  const query = normalize(input)
  if (!query) return
  const candidates = history.filter(row => row.source === source && row.target === target && !row.engine.startsWith('离线'))
    .sort((a, b) => b.timestamp - a.timestamp)
    .map(row => ({ input: row.input, text: row.output, pronunciation: row.pronunciation, note: row.note ?? '' }))
  for (const phrase of phrases) {
    const origin = phrase.source ?? 'zh'
    if (source === origin && target === phrase.language) candidates.push({
      input: phrase.zh, text: phrase.text, pronunciation: phrase.pronunciation, note: '',
    })
    if (source === phrase.language && target === origin) candidates.push({
      input: phrase.text, text: phrase.zh, pronunciation: '', note: '',
    })
  }

  const words = [...new Set(tokens(query, source))]
  let best: (Translation & { matchedInput: string; exact: boolean }) | undefined
  let bestScore = 0
  for (const row of candidates) {
    const key = normalize(row.input)
    if (!key) continue
    if (key === query) return { ...row, matchedInput: row.input, exact: true }
    const parts = tokens(key, source)
    const contained = key.length >= 2 && query.includes(key) || query.length >= 2 && key.includes(query)
    const allWords = words.length >= 2 && words.every(word => parts.includes(word))
    const score = contained ? 2 + Math.min(query.length, key.length) / Math.max(query.length, key.length)
      : allWords ? words.length / parts.length : 0
    if (score > bestScore) {
      best = { ...row, matchedInput: row.input, exact: false }
      bestScore = score
    }
  }
  return best
}

export function offlineMatch(input: string, source: string, target: string, history: History[], phrases: Phrase[]) {
  return findOfflineMatch(input, source, target, history, phrases)?.text ?? ''
}

export async function translateOnline(input: string, source: string, target: string) {
  const lang = (code: string) => code === 'zh' ? 'zh-CN' : code
  const query = new URLSearchParams({ q: input, langpair: lang(source) + '|' + lang(target) })
  const response = await request('https://api.mymemory.translated.net/get?' + query)
  const data = await response.json()
  if (data.responseStatus !== 200 || typeof data.responseData?.translatedText !== 'string') {
    throw new Error('翻译服务未返回结果')
  }
  return data.responseData.translatedText as string
}
