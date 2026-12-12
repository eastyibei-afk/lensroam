import type { Country } from '../types'

export const regions = ['全部', '深度精校', '东南亚', '东亚日韩', '欧洲', '美洲', '其他'] as const
export type Region = typeof regions[number]
export function inRegion(country: Country, region: Region) {
  if (region === '全部') return true
  if (region === '深度精校') return country.level === 'deep'
  if (['ID', 'KH', 'TH', 'MY', 'SG', 'VN', 'LA', 'PH', 'MM', 'BN', 'TL'].includes(country.code)) return region === '东南亚'
  if (['JP', 'KR'].includes(country.code)) return region === '东亚日韩'
  return region === (['欧洲', '美洲'].includes(country.continent) ? country.continent : '其他')
}

export const dimensions = ['衣', '食', '住', '行'] as const
// 四个标题齐全且无重复才拆分，避免吞掉用户自写的段落。
export function splitGuide(text: string) {
  const parts = Array.from(text.matchAll(/(?:^|[\n；;。])\s*([衣食住行])\s*[｜|：:]\s*/g))
  if (parts.length !== 4 || parts[0].index !== 0 || new Set(parts.map(p => p[1])).size !== 4) return
  const entries = parts.map((part, i) => {
    const next = parts[i + 1]
    const end = next ? next.index! + Number(next[0].startsWith('。')) : text.length
    return [part[1], text.slice(part.index! + part[0].length, end).trim()]
  })
  if (entries.some(([, value]) => !value)) return
  return Object.fromEntries(entries) as Record<typeof dimensions[number], string>
}
