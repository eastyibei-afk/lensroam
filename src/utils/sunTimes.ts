const rad = Math.PI / 180

export function utcOffsetAt(date: string, timeZone: string, utcMinutes = 720) {
  const instant = new Date(Date.parse(date + 'T00:00:00Z') + utcMinutes * 60000)
  const parts = new Intl.DateTimeFormat('en', {
    timeZone, timeZoneName: 'longOffset',
  }).formatToParts(instant)
  const offset = parts.find(part => part.type === 'timeZoneName')?.value
  if (offset === 'GMT') return 0
  const match = offset?.match(/^GMT([+-])(\d{2}):(\d{2})$/)
  if (!match) throw new Error('无法解析城市时区')
  return (match[1] === '-' ? -1 : 1) * (Number(match[2]) + Number(match[3]) / 60)
}

export function sunTimes(date: string, lat: number, lon: number, utcOffset = 0, timeZone?: string) {
  const d = new Date(date + 'T12:00:00Z')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(d.getTime())
    || d.toISOString().slice(0, 10) !== date || ![lat, lon, utcOffset].every(Number.isFinite)
    || Math.abs(lat) > 90 || Math.abs(lon) > 180 || Math.abs(utcOffset) > 14) return null

  const day = Math.floor((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000)
  const leap = new Date(Date.UTC(d.getUTCFullYear(), 1, 29)).getUTCMonth() === 1
  const g = 2 * Math.PI * day / (leap ? 366 : 365)
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g)
    - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
    - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  const equation = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g)
    - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const noon = 720 - 4 * lon - equation
  const local = (utc: number) => utc + 60 * (timeZone ? utcOffsetAt(date, timeZone, utc) : utcOffset)
  const angleAt = (alt: number) => (Math.sin(alt * rad) - Math.sin(lat * rad) * Math.sin(decl))
    / (Math.cos(lat * rad) * Math.cos(decl))
  const horizon = angleAt(-0.833)
  if (horizon < -1) return { state: '极昼' as const, daylight: 1440 }
  if (horizon > 1) return { state: '极夜' as const, daylight: 0 }

  function crossings(alt: number): [number, number] | undefined {
    const cosine = angleAt(alt)
    if (Math.abs(cosine) > 1) return
    const span = 4 * Math.acos(cosine) / rad
    return [local(noon - span), local(noon + span)]
  }
  const [rise, set] = crossings(-0.833)!
  const blueStart = crossings(-6)
  const blueEnd = crossings(-4)
  const goldenEnd = crossings(6)
  return {
    state: '正常' as const, rise, set, daylight: 8 * Math.acos(horizon) / rad,
    blue: blueStart && blueEnd && [[blueStart[0], blueEnd[0]], [blueEnd[1], blueStart[1]]],
    golden: blueEnd && goldenEnd && [[blueEnd[0], goldenEnd[0]], [goldenEnd[1], blueEnd[1]]],
  }
}

export function formatSolar(minutes: number) {
  const rounded = Math.round(minutes)
  const dayOffset = Math.floor(rounded / 1440)
  const m = ((rounded % 1440) + 1440) % 1440
  const time = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
  return time + (dayOffset < 0 ? '（前一日）' : dayOffset > 0 ? '（次日）' : '')
}
