import Dexie, { type Table, type Transaction } from 'dexie'
import { defaultChecklist } from '../data/checklists'
import { globalCountries } from '../data/countries/globalCountries'
import { legacySoutheastAsia } from '../data/countries/legacySoutheastAsia'
import { southeastAsiaDeep, seedSpots } from '../data/countries/southeastAsiaDeep'
import { majorRegionsDeep } from '../data/countries/majorRegionsDeep'
import { majorSpots } from '../data/countries/majorSpots'
import { majorPhrases, seedPhrases, southeastPhrases } from '../data/phrasebooks'
import type { Checklist, Country, Expense, History, Item, Phrase, Spot, SyncRecord, Trip } from '../types'

const previousCatalog = [...southeastAsiaDeep, ...globalCountries]
const upgrades = new Map(majorRegionsDeep.map(country => [country.code, country]))
export const catalogVersion = 4
const addedInV4 = new Set(['TR', 'GR'])
export const catalog = previousCatalog.map(country => upgrades.get(country.code) ?? country)
const sample = {
  name: '2026 东南亚三国拍摄之旅（印尼·柬埔寨·泰国）', start: '2026-01-01', end: '2026-12-31',
  countries: ['ID', 'KH', 'TH'], city: '巴厘岛', cityCountry: 'ID', active: true,
  syncId: 'trip-seed', updatedAt: 0,
}
export const schema = {
  countries: 'code,continent,name', trips: '++id,active', itineraryItems: '++id,tripId,date',
  photoSpots: '++id,country,city', expenses: '++id,tripId', checklistItems: '++id,tripId',
  phraseCards: '++id,country,language,category', translationHistory: '++id,timestamp',
}
export const createSyncId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)),
  value => value.toString(16).padStart(2, '0')).join('')

// Dexie 会从差异中省略未变的 updatedAt。迁移和导入不应被记作用户手动编辑。
const catalogWrites = new WeakSet<Transaction>()
export class Database extends Dexie {
  countries!: Table<Country, string>
  trips!: Table<Trip, number>
  itineraryItems!: Table<Item, number>
  photoSpots!: Table<Spot, number>
  expenses!: Table<Expense, number>
  checklistItems!: Table<Checklist, number>
  phraseCards!: Table<Phrase, number>
  translationHistory!: Table<History, number>
  constructor(name = 'LensRoam') {
    super(name)
    this.version(1).stores(schema)
    this.version(2).stores(schema).upgrade(transaction => upgradeLegacyCatalog(transaction))
    this.version(3).stores(schema).upgrade(transaction => upgradeCatalog(transaction, 2, 3))
    this.version(4).stores(schema).upgrade(transaction => upgradeCatalog(transaction, 3, 4))
    for (const table of this.tables as Table<SyncRecord>[]) {
      table.hook('creating', (_, row) => {
        if (table.name !== 'countries') row.syncId ??= createSyncId()
        row.updatedAt ??= Date.now()
      })
      table.hook('updating', (changes, _key, _row, transaction) => {
        if (transaction.idbtrans.mode === 'versionchange' || catalogWrites.has(transaction)) return
        if (!Object.hasOwn(changes, 'updatedAt')) return { updatedAt: Date.now() }
      })
    }
  }
}

type Tables = { table(name: string): Table }
// 只替换旧版的原始占位资料。个人笔记、AI 补充和同步时间戳均沿用本地值。
export function upgradePlaceholder(current: Country): Country {
  const next = upgrades.get(current.code)
  const base = globalCountries.find(row => row.code === current.code)
  if (!next || !base || current.level !== 'basic') return current
  const unchanged = (['name', 'english', 'continent', 'flag', 'language', 'currency', 'rate', 'plug',
    'guide', 'visa', 'rules', 'emergency'] as const).every(field => current[field] === base[field])
  const original = base.cities[0]
  const city = current.cities[0]
  if (!unchanged || current.sources?.length || current.cities.length !== 1 ||
    city.name !== original.name || city.lat !== original.lat || city.lon !== original.lon ||
    (city.timeZone && city.timeZone !== original.timeZone) || city.utcOffset !== undefined) return current
  return { ...current, level: 'deep', language: next.language, guide: next.guide, visa: next.visa, rules: next.rules,
    emergency: next.emergency, sources: next.sources, cities: next.cities, updatedAt: current.updatedAt ?? 0 }
}

export async function upgradeCatalog(tables: Tables, from = 2, to = catalogVersion) {
  // 只补跨版本新增的内容，避免恢复用户在旧目录中主动删除的机位或卡片。
  const included = (code: string) => {
    const version = addedInV4.has(code) ? 4 : 3
    return from < version && version <= to
  }
  const countries: Table<Country, string> = tables.table('countries')
  if (!await countries.count()) return
  for (const country of majorRegionsDeep) {
    if (!included(country.code)) continue
    const current = await countries.get(country.code)
    if (!current) await countries.add({ ...country, updatedAt: 0 })
    else {
      const updated = upgradePlaceholder(current)
      if (updated !== current) {
        const transaction = Dexie.currentTransaction
        if (transaction) catalogWrites.add(transaction)
        try { await countries.put(updated) }
        finally { if (transaction) catalogWrites.delete(transaction) }
      }
    }
  }
  // 不用名称匹配，允许同名的自建机位和指读卡与内置内容并存。
  for (const [name, rows] of [['photoSpots', majorSpots], ['phraseCards', majorPhrases]] as const) {
    const table = tables.table(name)
    const existing = new Set((await table.toArray()).map(row => row.syncId))
    const missing = rows.filter(row => included(row.country) && !existing.has(row.syncId))
    if (missing.length) await table.bulkAdd(missing)
  }
}

export async function upgradeLegacyCatalog(tables: Tables) {
  const countries: Table<Country, string> = tables.table('countries')
  for (const updated of previousCatalog) {
    const current = await countries.get(updated.code)
    if (!current) {
      await countries.add({ ...updated, updatedAt: 0 })
      continue
    }
    // 新增深度国家留到对应目录版本判断，避免先给自定义城市强行补入默认值。
    if (upgrades.has(updated.code)) continue
    const old = legacySoutheastAsia.find(entry => entry.code === updated.code)
    const fields = ['guide', 'visa', 'rules', 'emergency'] as const
    const patch: Partial<Country> = { sources: current.sources ?? updated.sources }
    for (const field of fields) {
      if (old && current[field] === old[field]) patch[field] = updated[field]
    }
    patch.cities = current.cities.map(city => {
      const replacement = updated.cities.find(next => next.name === city.name)
      const original = old?.cities.find(previous => previous.name === city.name)
      if (replacement && original?.lat === city.lat && original.lon === city.lon) return replacement
      return replacement && !city.timeZone && city.utcOffset === undefined
        ? { ...city, timeZone: replacement.timeZone, utcOffset: replacement.utcOffset } : city
    })
    for (const city of updated.cities) {
      if (!patch.cities.some(existing => existing.name === city.name)) patch.cities.push(city)
    }
    patch.updatedAt = current.updatedAt ?? (current.notes || fields.some(field => old && current[field] !== old[field]) ? Date.now() : 0)
    await countries.update(updated.code, patch)
  }
  const spots: Table<Spot, number> = tables.table('photoSpots')
  for (const spot of seedSpots) {
    const name = spot.name === '帕达尔岛南观景台' ? '科莫多岛' : spot.name
    const current = await spots.where('country').equals(spot.country).and(row =>
      row.syncId === spot.syncId || row.name === name && row.notes.startsWith('坐标为所属城市近似位置')).first()
    if (!current) await spots.add(spot)
    else if (!current.syncId) await spots.put({ ...spot, id: current.id, done: current.done, updatedAt: current.done ? Date.now() : 0 })
  }
  const phrases: Table<Phrase, number> = tables.table('phraseCards')
  for (const phrase of southeastPhrases) {
    const current = await phrases.where('country').equals(phrase.country).and(row =>
      row.syncId === phrase.syncId || row.zh === phrase.zh && !row.pronunciation && row.category !== '自定义').first()
    if (!current) await phrases.add(phrase)
    else if (!current.syncId) await phrases.put({ ...phrase, id: current.id, favorite: current.favorite })
  }
  const trips: Table<Trip, number> = tables.table('trips')
  const defaultTrip = await trips.get(1)
  if (defaultTrip && !defaultTrip.syncId && (defaultTrip.name === sample.name || defaultTrip.start === sample.start && defaultTrip.end === sample.end)) {
    await trips.update(1, { syncId: sample.syncId, updatedAt: Date.now() })
    const checks: Table<Checklist, number> = tables.table('checklistItems')
    for (const [index, checklist] of defaultChecklist(1).entries()) {
      const row = await checks.where('tripId').equals(1).and(item => item.title === checklist.title && !item.syncId).first()
      if (row) await checks.update(row.id!, { syncId: 'check-seed-' + index, updatedAt: row.done ? Date.now() : 0 })
    }
  }
  for (const name of Object.keys(schema).filter(key => key !== 'countries')) {
    await tables.table(name).toCollection().modify((row: SyncRecord) => {
      if (!row.syncId) {
        row.syncId = createSyncId()
        row.updatedAt = Date.now()
      }
    })
  }
}

export const db = new Database()

export async function seed(database = db) {
  await database.transaction('rw', database.tables, async () => {
    if (await database.countries.count()) return
    await database.countries.bulkAdd(catalog.map(row => ({ ...row, updatedAt: 0 })))
    await database.photoSpots.bulkAdd([...seedSpots, ...majorSpots])
    await database.phraseCards.bulkAdd(seedPhrases)
    const tripId = await database.trips.add(sample)
    await database.checklistItems.bulkAdd(defaultChecklist(tripId).map((row, index) =>
      ({ ...row, syncId: 'check-seed-' + index, updatedAt: 0 })))
  })
}

export async function readData() {
  return db.transaction('r', db.tables, async () => {
    const [countries, trips, items, spots, expenses, checks, phrases, history] = await Promise.all([
      db.countries.toArray(), db.trips.toArray(), db.itineraryItems.toArray(), db.photoSpots.toArray(),
      db.expenses.toArray(), db.checklistItems.toArray(), db.phraseCards.toArray(), db.translationHistory.toArray(),
    ])
    return { countries, trips, items, spots, expenses, checks, phrases, history }
  })
}

export async function saveTrip(trip: Trip) {
  await db.transaction('rw', db.trips, db.checklistItems, async () => {
    if (trip.active) await db.trips.filter(row => row.active && row.id !== trip.id).modify({ active: false })
    if (trip.id) await db.trips.update(trip.id, { ...trip })
    else {
      const tripId = await db.trips.add(trip)
      await db.checklistItems.bulkAdd(defaultChecklist(tripId))
    }
  })
}

export async function deleteTrip(id: number) {
  await db.transaction('rw', db.trips, db.itineraryItems, db.expenses, db.checklistItems, async () => {
    await db.itineraryItems.where('tripId').equals(id).delete()
    await db.expenses.where('tripId').equals(id).delete()
    await db.checklistItems.where('tripId').equals(id).delete()
    await db.trips.delete(id)
    const remaining = await db.trips.toArray()
    if (remaining.length && !remaining.some(trip => trip.active)) await db.trips.update(remaining[0].id!, { active: true })
  })
}

export async function deleteSpot(id: number) {
  await db.transaction('rw', db.photoSpots, db.itineraryItems, async () => {
    await db.itineraryItems.filter(item => item.spotId === id).modify({ spotId: undefined })
    await db.photoSpots.delete(id)
  })
}
