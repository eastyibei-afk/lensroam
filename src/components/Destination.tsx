import type { Country } from '../types'

// 本地打包国旗，Windows 不依赖系统的旗帜表情支持。
const flags = import.meta.glob<string>('/node_modules/country-flag-icons/3x2/{JP,KR,SG,MY,VN,LA,PH,LK,NP,IN,AE,TR,JO,EG,MA,KE,ZA,FR,IT,CH,DE,GB,ES,PT,IS,NO,GR,AT,CZ,NL,HR,US,CA,MX,PE,CL,BR,AR,AU,NZ,RU,ID,KH,TH}.svg', {
  eager: true, query: '?url', import: 'default',
})

export function Flag({ country }: { country: Country }) {
  const src = flags['/node_modules/country-flag-icons/3x2/' + country.code + '.svg']
  return src ? <img className="flag" src={src} alt={country.name + '国旗'} /> : <span>{country.flag}</span>
}

const covers = new Set(['ID', 'TH', 'JP', 'KR', 'FR', 'IT', 'GB', 'IS', 'CH', 'US'])
export function cover(code?: string) {
  if (code === 'KH') return import.meta.env.BASE_URL + 'angkor-sunrise.jpg'
  if (code && covers.has(code)) return import.meta.env.BASE_URL + 'covers/' + code + '.jpg'
}

export function CoverCredit({ code }: { code?: string }) {
  if (code !== 'KH') return null
  return <small className="credit">吴哥窟 · <a href="https://commons.wikimedia.org/wiki/File:Angkor_Wat_at_sunrise.jpg" target="_blank" rel="noreferrer">Jackerhack</a> / <a href="https://creativecommons.org/licenses/by-sa/2.5/" target="_blank" rel="noreferrer">CC BY-SA 2.5</a></small>
}
