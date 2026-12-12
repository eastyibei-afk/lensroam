import type { City } from '../types'

export function cityClock(city?: City, now = new Date()) {
  const fixed = !city?.timeZone && city?.utcOffset !== undefined
  const local = fixed ? new Date(now.getTime() + city.utcOffset! * 3600000) : now
  const timeZone = fixed ? 'UTC' : city?.timeZone
  try {
    const [hour, minute] = local.toLocaleTimeString('sv-SE', { timeZone, hour: '2-digit', minute: '2-digit' }).split(':')
    return { date: local.toLocaleDateString('sv-SE', { timeZone }), minutes: Number(hour) * 60 + Number(minute) }
  } catch {
    // 旧库时区无法识别时仍可打开页面修订城市。
    return { date: now.toLocaleDateString('sv-SE'), minutes: now.getHours() * 60 + now.getMinutes() }
  }
}
export const getSetting = (key: string, fallback = '') => localStorage.getItem('lens-' + key) ?? fallback
export const setSetting = (key: string, value: string) => localStorage.setItem('lens-' + key, value)

export function loadSettings<T extends object>(key: string, defaults: T): T {
  try {
    return { ...defaults, ...JSON.parse(getSetting(key, '{}')) }
  } catch {
    return defaults
  }
}

export const continents = ['亚洲', '欧洲', '美洲', '大洋洲', '中东', '非洲']
export const languages: Record<string, string> = {
  zh: '中文', id: '印尼语', km: '高棉语', th: '泰语', en: '英语', ja: '日语', ko: '韩语',
  fr: '法语', es: '西班牙语', de: '德语', it: '意大利语', vi: '越南语', ms: '马来语',
  ar: '阿拉伯语', ru: '俄语', tr: '土耳其语', el: '希腊语', pt: '葡萄牙语', lo: '老挝语',
}

export async function request(url: string, init: RequestInit = {}, timeout = 8000) {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeout) })
  if (!response.ok) throw new Error('请求失败（HTTP ' + response.status + '）')
  return response
}

export function endpoint(value: string) {
  const url = new URL(value.trim())
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('请输入不含认证信息、参数或片段的 HTTP(S) 服务地址')
  }
  return url.href.replace(/\/+$/, '')
}

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : '操作失败，请重试'
