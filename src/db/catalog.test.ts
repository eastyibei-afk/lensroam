import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { afterEach, describe, expect, it } from 'vitest'
import { globalCountries } from '../data/countries/globalCountries'
import { majorSpots } from '../data/countries/majorSpots'
import { seedSpots } from '../data/countries/southeastAsiaDeep'
import { majorPhrases, seedPhrases } from '../data/phrasebooks'
import { inRegion, regions, splitGuide } from '../utils/countryGuide'
import { cityClock } from '../utils/settings'
import { utcOffsetAt } from '../utils/sunTimes'
import { catalog, Database, schema, seed, upgradeCatalog } from './index'
import { createSnapshot, replaceSnapshot } from './snapshot'

const deep = catalog.filter(row => row.level === 'deep')
const spots = [...seedSpots, ...majorSpots]
describe('离线目的地手册', () => {
  it('国家、机位及卡片标识唯一，地区不重不漏', () => {
    expect(deep.map(c => c.code).sort()).toEqual(['CH','FR','GB','ID','IS','IT','JP','KH','KR','TH','US'])
    expect(catalog.length - deep.length).toBeGreaterThanOrEqual(30)
    expect(new Set(catalog.map(c => c.code)).size).toBe(catalog.length)
    for (const rows of [spots, seedPhrases]) expect(new Set(rows.map(r => r.syncId)).size).toBe(rows.length)
    for (const country of catalog) expect(regions.slice(2).filter(r => inRegion(country, r))).toHaveLength(1)
    expect(catalog.filter(c => inRegion(c, '东亚日韩')).map(c => c.code)).toEqual(['JP', 'KR'])
    expect(catalog.filter(c => inRegion(c, '深度精校'))).toEqual(deep)
  })
  it.each(deep)('$name 含完整指南、时区、机位及双语卡片', country => {
    const { code } = country
    expect(splitGuide(country.guide)).toBeDefined()
    expect(country.visa.length).toBeGreaterThan(30)
    expect(country.rules.length).toBeGreaterThan(70)
    expect(country.emergency).toMatch(/\d{3}/)
    expect(country.sources!.length).toBeGreaterThanOrEqual(2)
    expect(country.cities.length).toBeGreaterThanOrEqual(3)
    for (const city of country.cities) {
      expect(city.timeZone).toBeTruthy()
      for (const day of ['2026-01-10', '2026-07-10']) expect(utcOffsetAt(day, city.timeZone!)).toBeTypeOf('number')
    }
    const points = spots.filter(p => p.country === code)
    expect(points.length).toBeGreaterThanOrEqual(['US','JP'].includes(code) ? 5 : 4)
    for (const p of points) {
      expect(country.cities.some(c => c.name === p.city)).toBe(true)
      expect(Math.abs(p.lat)).toBeLessThanOrEqual(90)
      expect(Math.abs(p.lon)).toBeLessThanOrEqual(180)
      expect(p.light && p.ticket && p.notes).toBeTruthy()
    }
    const cards = seedPhrases.filter(c => c.country === code)
    expect(new Set(cards.map(c => c.zh)).size).toBeGreaterThanOrEqual(['JP','KR'].includes(code) ? 10 : code === 'CH' ? 6 : 8)
    expect(cards.every(c => c.language === country.language && c.pronunciation && c.text)).toBe(true)
  })
  it('跨日时按旅程城市取日期，兼容半小时时区和夏令时', () => {
    const now = new Date('2026-07-02T03:30:00Z')
    const ny = catalog.find(c => c.code === 'US')!.cities[0]
    expect(cityClock(ny, now)).toEqual({ date: '2026-07-01', minutes: 23 * 60 + 30 })
    expect(cityClock({ name: '自定义', lat: 0, lon: 0, utcOffset: 5.5 }, now)).toEqual({ date: '2026-07-02', minutes: 540 })
  })
  it('兼容旧版分号格式，非标准文本留给原文展示', () => {
    expect(splitGuide(globalCountries[0].guide)?.衣).toBe('按季节准备')
    for (const text of ['自由文本', '衣｜外套\n行｜打车', '前言\n衣｜衣\n食｜食\n住｜住\n行｜行']) expect(splitGuide(text)).toBeUndefined()
  })
})

const name = 'LensRoam-test-' + crypto.randomUUID()
let database: Database
afterEach(async () => { if (database) { database.close(); await Dexie.delete(name) } })

describe('IndexedDB 版本升级', () => {
  it('首次初始化和重复执行均不重复写入，恢复新备份尊重主动删除', async () => {
    database = new Database(name)
    await seed(database)
    await seed(database)
    expect(await database.countries.count()).toBe(catalog.length)
    expect(await database.photoSpots.count()).toBe(spots.length)
    expect(await database.phraseCards.count()).toBe(seedPhrases.length)
    await database.photoSpots.where('country').equals('JP').delete()
    await replaceSnapshot(await createSnapshot(database), database)
    expect(await database.photoSpots.where('country').equals('JP').count()).toBe(0)
  })
  it.each([1, 2])('从 v%i 原库打开，保留编辑、主键、关联、收藏与用户数据', async version => {
    const old = new Dexie(name)
    old.version(version).stores(schema)
    const original = (code: string) => globalCountries.find(c => c.code === code)!
    const jp = { ...original('JP'), notes: '我的备注', aiUpdatedAt: 42, updatedAt: 42 }
    const kr = { ...original('KR'), guide: '手写指南', notes: '私有', updatedAt: 20 }
    const fr = { ...original('FR'), cities: [{ name: '巴黎', lat: 48, lon: 2, timeZone: 'Europe/Paris' }], updatedAt: 18 }
    await old.table('countries').bulkAdd([jp, kr, fr, original('GB')])
    const trip = { id: 9, name: '自建旅程', countries: ['JP'], city: '东京', start: '2026-01-01', end: '2026-01-02', active: true, syncId: 'trip', updatedAt: 3 }
    const spot = { ...majorSpots[0], id: 18, syncId: 'my-spot', notes: '自建同名机位', done: true }
    const item = { id: 2, tripId: 9, spotId: 18, title: '拍摄', type: '拍摄', notes: '', date: trip.start, time: '09:00', done: true, syncId: 'item' }
    const expense = { id: 3, tripId: 9, cny: 45, currency: 'JPY', amount: 900, notes: '餐费', date: trip.start, category: '食', syncId: 'expense' }
    const card = { ...majorPhrases[0], id: 17, favorite: true, text: '我的指读卡', syncId: 'my-card' }
    const favorite = { ...majorPhrases[1], id: 19, favorite: true }
    const rows = { trips: trip, photoSpots: spot, itineraryItems: item, expenses: expense, phraseCards: card }
    for (const [table, row] of Object.entries(rows)) await old.table(table).add(row)
    await old.table('phraseCards').add(favorite)
    old.close()
    database = new Database(name)
    await database.open()
    expect(database.verno).toBe(3)
    expect(await database.countries.get('JP')).toMatchObject({ level: 'deep', notes: jp.notes, updatedAt: 42, aiUpdatedAt: 42 })
    expect(await database.countries.get('KR')).toEqual(kr)
    expect(await database.countries.get('FR')).toEqual(fr)
    expect((await database.countries.get('GB'))?.level).toBe('deep')
    for (const [table, row] of Object.entries(rows)) expect(await database.table(table).get(row.id)).toEqual(row)
    expect(await database.phraseCards.get(19)).toEqual(favorite)
    const before = await createSnapshot(database)
    await database.transaction('rw', database.tables, () => upgradeCatalog(database))
    expect(await createSnapshot(database)).toEqual(before)
    expect(await database.photoSpots.where('country').equals('JP').count()).toBe(6)
    expect(await database.phraseCards.where('country').equals('JP').count()).toBe(12)
    if (version === 2) {
      await replaceSnapshot({ ...before, catalogVersion: undefined, countries: [jp], photoSpots: [spot], phraseCards: [card] }, database)
      expect(await database.countries.get('JP')).toMatchObject({ level: 'deep', notes: jp.notes, updatedAt: 42 })
      expect(await database.phraseCards.get(card.id)).toEqual(card)
    }
  })
})
