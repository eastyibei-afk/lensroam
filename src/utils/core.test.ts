import { afterEach, describe, expect, it, vi } from 'vitest'
import { seedSpots, southeastAsiaDeep } from '../data/countries/southeastAsiaDeep'
import { seedPhrases } from '../data/phrasebooks'
import type { History } from '../types'
import { parseAiObject, parseAiTranslation, testAi } from './ai'
import { decryptConfigBundle, encryptConfigBundle } from './configTransfer'
import { convert, totals } from './currency'
import { formatSolar, sunTimes, utcOffsetAt } from './sunTimes'
import { findOfflineMatch, noOfflineMatch, offlineMatch, translateOnline } from './translate'

afterEach(() => vi.unstubAllGlobals())

describe('跨设备加密迁移配置', () => {
  const ai = { baseUrl: 'https://example.test/v1', apiKey: crypto.randomUUID(), model: '旅行模型📷' }
  const sync = { projectUrl: 'https://sync.example.test', anonKey: crypto.randomUUID(), spaceId: 'ab'.repeat(32) }
  const password = '迁移测试' + crypto.randomUUID()

  it.each([{ ai }, { sync }, { ai, sync }])('单独或同时迁移配置可完整还原 %#', async bundle => {
    const encoded = await encryptConfigBundle(bundle, password)
    expect(encoded).toMatch(/^LENSROAM1:[A-Za-z0-9+/]+=*$/)
    expect(await decryptConfigBundle(encoded, password)).toStrictEqual(bundle)
  })

  it('重复导出会更新盐和初始向量', async () => {
    const encode = async () => atob((await encryptConfigBundle({ ai }, password)).split(':')[1])
    const first = await encode()
    const second = await encode()
    expect(first.slice(0, 16)).not.toBe(second.slice(0, 16))
    expect(first.slice(16, 28)).not.toBe(second.slice(16, 28))
  })

  it('拒绝错误口令、被篡改的密文和错误前缀', async () => {
    const encoded = await encryptConfigBundle({ ai }, password)
    const damaged = encoded.slice(0, 60) + (encoded[60] === 'A' ? 'B' : 'A') + encoded.slice(61)
    const message = '口令不正确或加密串已损坏。'
    await expect(decryptConfigBundle(encoded, password + '错')).rejects.toThrow(message)
    await expect(decryptConfigBundle(damaged, password)).rejects.toThrow(message)
    await expect(decryptConfigBundle('LENSROAM1:***', password)).rejects.toThrow(message)
    await expect(decryptConfigBundle('x' + encoded, password)).rejects.toThrow('LENSROAM1:')
  })

  it.each(['', '    ', '短口令'])('拒绝空白或不足四位的口令 %#', async value => {
    await expect(encryptConfigBundle({ ai }, value)).rejects.toThrow('至少需要 4 位')
  })

  it('拒绝空配置或部分无效的组合', async () => {
    await expect(encryptConfigBundle({}, password)).rejects.toThrow('至少选择')
    await expect(encryptConfigBundle({ ai: { ...ai, model: ' ' }, sync }, password)).rejects.toThrow('AI')
    await expect(encryptConfigBundle({ ai, sync: { ...sync, spaceId: '' } }, password)).rejects.toThrow('Supabase')
  })

  it('缺少 Web Crypto 时提示安全环境要求', async () => {
    vi.stubGlobal('crypto', {})
    await expect(encryptConfigBundle({ ai }, password)).rejects.toThrow('HTTPS 或 localhost')
    await expect(decryptConfigBundle('LENSROAM1:', password)).rejects.toThrow('HTTPS 或 localhost')
  })
})

describe('光线时刻', () => {
  it('在春分附近计算赤道的晨昏与黄金、蓝调时段', () => {
    const result = sunTimes('2026-03-20', 0, 0)
    expect(result?.state).toBe('正常')
    if (result?.state !== '正常') throw Error('应有日出日落')
    expect(result.daylight).toBeGreaterThan(720)
    expect(result.daylight).toBeLessThan(735)
    expect(result.rise).toBeGreaterThan(350)
    expect(result.rise).toBeLessThan(375)
    expect(result.blue?.[0][1]).toBeLessThan(result.rise)
    expect(result.golden?.[1][1]).toBeGreaterThan(result.set)
  })

  it('在相同坐标按指定时区改变时刻，支持半小时时区', () => {
    const utc = sunTimes('2026-03-20', 13.7563, 100.5018)
    const plus7 = sunTimes('2026-03-20', 13.7563, 100.5018, 7)
    const plus55 = sunTimes('2026-03-20', 13.7563, 100.5018, 5.5)
    if (utc?.state !== '正常' || plus7?.state !== '正常' || plus55?.state !== '正常') throw Error('应有日出')
    expect(plus7.rise - utc.rise).toBeCloseTo(420)
    expect(plus7.rise - plus55.rise).toBeCloseTo(90)
    expect(formatSolar(plus7.rise)).toMatch(/^06:/)
  })

  it('按对应日期查询 IANA 夏令时，保留非整小时偏移', () => {
    expect(utcOffsetAt('2026-01-11', 'America/New_York')).toBe(-5)
    expect(utcOffsetAt('2026-07-11', 'America/New_York')).toBe(-4)
    expect(utcOffsetAt('2026-07-11', 'Asia/Kathmandu')).toBe(5.75)
    expect(utcOffsetAt('2026-07-11', 'Asia/Jakarta')).toBe(7)
    expect(utcOffsetAt('2026-07-11', 'Asia/Makassar')).toBe(8)
    expect(sunTimes('2026-07-11', 40.71, -74.01, -5, 'America/New_York')).toEqual(sunTimes('2026-07-11', 40.71, -74.01, -4))
  })

  it.each([
    ['2026-06-21', 89, '极昼', 1440], ['2026-12-21', 89, '极夜', 0],
    ['2026-06-21', -89, '极夜', 0], ['2026-12-21', -89, '极昼', 1440],
  ] as const)('识别 %s 纬度 %s 的 %s', (date, lat, state, daylight) => {
    expect(sunTimes(date, lat, 0)).toEqual({ state, daylight })
  })

  it('拒绝无效日期或坐标并标注跨日时间', () => {
    expect(sunTimes('2026-02-30', 0, 0)).toBeNull()
    expect(sunTimes('2026-02-01', NaN, 0)).toBeNull()
    expect(sunTimes('2026-02-01', 0, 181)).toBeNull()
    expect(formatSolar(-20)).toBe('23:40（前一日）')
    expect(formatSolar(1441)).toBe('00:01（次日）')
  })
})

describe('币种换算与账单统计', () => {
  it('通过人民币基准换算美元、泰铢和印尼盾', () => {
    expect(convert(100, 7.2, 0.2)).toBeCloseTo(3600)
    expect(convert(100000, 0.00045, 7.2)).toBeCloseTo(6.25)
    expect(convert(45, 1, 0.00045)).toBeCloseTo(100000)
  })
  it('拒绝非法金额及汇率', () => {
    expect(convert(5, NaN, 1)).toBe(0)
    expect(convert(5, 1, Infinity)).toBe(0)
    expect(convert(5, 1, 0)).toBe(0)
    expect(convert(Infinity, 1, 1)).toBe(0)
  })
  it('跨币种按入账时的人民币金额分类汇总', () => {
    expect(totals([
      { category: '食', cny: convert(100, 0.2, 1) }, { category: '食', cny: convert(5, 7.2, 1) },
      { category: '行', cny: convert(100000, 0.00045, 1) }, { category: '食', cny: NaN },
    ])).toEqual({ 食: 56, 行: 45 })
    expect(totals([{ category: '__proto__', cny: 1 }]).__proto__).toBe(1)
  })
})

const history: History[] = [
  { source: 'zh', target: 'en', input: '你好', output: 'Hello', pronunciation: '', engine: '在线翻译', timestamp: 1 },
  { source: 'zh', target: 'en', input: '你好', output: 'Hi', pronunciation: '', engine: 'AI 语境翻译', timestamp: 2 },
]
describe('离线翻译', () => {
  it('优先使用最近的同方向历史，忽略大小写、标点和空白差异', () => {
    expect(offlineMatch(' 你好！ ', 'zh', 'en', history, seedPhrases)).toBe('Hi')
    expect(offlineMatch('TERIMA KASIH', 'id', 'zh', history, seedPhrases)).toBe('谢谢')
  })
  it('用包含关系找到短语并带回发音', () => {
    const result = findOfflineMatch('麻烦请带我去这里，可以吗？', 'zh', 'th', [], seedPhrases)
    expect(result).toMatchObject({ exact: false, matchedInput: '请带我去这里' })
    expect(result?.pronunciation).toBeTruthy()
  })
  it('用反向分词匹配顺序不同的关键词', () => {
    expect(findOfflineMatch('dokter perlu', 'id', 'zh', [], seedPhrases)).toMatchObject({
      exact: false, text: '我需要医生',
    })
  })
  it('无匹配返回空结果并提供离线提示', () => {
    expect(findOfflineMatch('蓝色火车正在检修', 'zh', 'th', [], seedPhrases)).toBeUndefined()
    expect(offlineMatch('!!!', 'zh', 'th', [], seedPhrases)).toBe('')
    expect(noOfflineMatch).toContain('没有找到离线匹配')
  })
  it('在线失败时由调用方走离线降级', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('网络不可达')))
    await expect(translateOnline('谢谢', 'zh', 'th')).rejects.toThrow()
    expect(offlineMatch('谢谢', 'zh', 'th', [], seedPhrases)).toBe('ขอบคุณ')
  })
})

describe('AI 兼容接口', () => {
  it('解析纯 JSON 和带围栏的 JSON', () => {
    const payload = { text: 'สวัสดี', pronunciation: 'sa-wat-dii', note: '可加礼貌语尾。' }
    expect(parseAiTranslation(JSON.stringify(payload))).toEqual(payload)
    expect(parseAiTranslation('```json\n' + JSON.stringify(payload) + '\n```')).toEqual(payload)
  })
  it.each(['无效', '[]', 'null', '{"text":""}', '{"text":"x","pronunciation":123,"note":""}'])('拒绝异常 AI 响应 %s', content => {
    expect(() => parseAiTranslation(content)).toThrow()
  })
  it('解析结构化攻略并兼容用户填写的完整端点', async () => {
    expect(parseAiObject('{"guide":"衣食住行","visa":"入境","rules":"法规","emergency":"应急"}').guide).toBe('衣食住行')
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: '可以' } }] })))
    vi.stubGlobal('fetch', fetchMock)
    await testAi({ baseUrl: 'https://example.test/api/v1/chat/completions/', apiKey: '', model: '测试模型' })
    expect(fetchMock).toHaveBeenCalledWith('https://example.test/api/v1/chat/completions', expect.objectContaining({ method: 'POST' }))
  })
})

describe('深度国家资料', () => {
  it.each(southeastAsiaDeep)('$name 有可计算的城市、机位和指读卡', country => {
    expect(country.cities.length).toBeGreaterThanOrEqual(4)
    for (const city of country.cities) expect(utcOffsetAt('2026-01-01', city.timeZone!)).toBe(city.utcOffset)
    const spots = seedSpots.filter(spot => spot.country === country.code)
    expect(spots).toHaveLength(6)
    expect(spots.every(spot => spot.ticket && spot.light && spot.notes && country.cities.some(city => city.name === spot.city))).toBe(true)
    const cards = seedPhrases.filter(phrase => phrase.country === country.code)
    expect(cards.length).toBeGreaterThanOrEqual(12)
    expect(cards.every(phrase => phrase.pronunciation)).toBe(true)
    expect(new Set(cards.map(phrase => phrase.category)).size).toBe(4)
  })
})
