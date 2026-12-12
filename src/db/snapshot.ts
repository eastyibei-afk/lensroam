import type { Table } from 'dexie'
import type { Country, SyncRecord } from '../types'
import { catalogVersion, createSyncId, db, upgradeCatalog, upgradeLegacyCatalog, upgradePlaceholder, type Database } from './index'

const fields = {
  countries: { text: ['code', 'name', 'english', 'continent', 'flag', 'language', 'currency', 'plug', 'level', 'guide', 'visa', 'rules', 'emergency', 'notes'], number: ['rate'] },
  trips: { text: ['name', 'start', 'end', 'city'], flag: ['active'] },
  photoSpots: { text: ['country', 'city', 'name', 'light', 'notes'], number: ['lat', 'lon'], flag: ['done'] },
  itineraryItems: { text: ['date', 'time', 'title', 'type', 'notes'], number: ['tripId'], flag: ['done'] },
  expenses: { text: ['date', 'category', 'currency', 'notes'], number: ['tripId', 'amount', 'cny'] },
  checklistItems: { text: ['category', 'title'], number: ['tripId'], flag: ['done'] },
  phraseCards: { text: ['country', 'language', 'category', 'zh', 'text', 'pronunciation'], flag: ['favorite'] },
  translationHistory: { text: ['source', 'target', 'input', 'output', 'pronunciation', 'engine'], number: ['timestamp'] },
} satisfies Record<string, { text: string[]; number?: string[]; flag?: string[] }>
type TableName = keyof typeof fields
const names = Object.keys(fields) as TableName[]
type Row = Record<string, unknown> & SyncRecord & { id?: number; tripId?: number; spotId?: number }
type Snapshot = { version: 1 | 2; catalogVersion?: number } & Record<TableName, Row[]>

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value)
const positiveId = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value > 0
const isString = (value: unknown) => typeof value === 'string'
const isNumber = (value: unknown) => typeof value === 'number' && Number.isFinite(value)
const optional = (value: unknown, check: (value: unknown) => boolean) => value === undefined || check(value)

function validCity(value: unknown) {
  if (!isObject(value) || typeof value.name !== 'string' || !value.name.trim()
    || typeof value.lat !== 'number' || Math.abs(value.lat) > 90 || !Number.isFinite(value.lat)
    || typeof value.lon !== 'number' || Math.abs(value.lon) > 180 || !Number.isFinite(value.lon)
    || !optional(value.utcOffset, offset => typeof offset === 'number' && Number.isFinite(offset) && Math.abs(offset) <= 14)) return false
  if (value.timeZone === undefined) return true
  if (typeof value.timeZone !== 'string' || !value.timeZone) return false
  try {
    new Intl.DateTimeFormat('en', { timeZone: value.timeZone })
    return true
  } catch { return false }
}

function validRow(row: unknown, name: TableName) {
  if (!isObject(row)) return false
  const schema: { text: string[]; number?: string[]; flag?: string[] } = fields[name]
  if (!schema.text.every(key => isString(row[key])) || !schema.number?.every(key => isNumber(row[key])) && schema.number
    || !schema.flag?.every(key => typeof row[key] === 'boolean') && schema.flag
    || !optional(row.updatedAt, isNumber) || !optional(row.syncId, isString)) return false
  if (name !== 'countries' && !positiveId(row.id)) return false
  switch (name) {
    case 'countries':
      return (row.level === 'basic' || row.level === 'deep') && typeof row.code === 'string' && !!row.code.trim()
        && Array.isArray(row.cities) && row.cities.every(validCity)
        && optional(row.aiUpdatedAt, isNumber)
        && optional(row.aiGuide, guide => isObject(guide) && ['guide', 'visa', 'rules', 'emergency'].every(key => isString(guide[key])))
        && optional(row.sources, sources => Array.isArray(sources) && sources.every(source =>
          isObject(source) && isString(source.label) && typeof source.url === 'string' && /^https:\/\//i.test(source.url)))
    case 'trips': return Array.isArray(row.countries) && row.countries.every(isString) && optional(row.cityCountry, isString)
    case 'itineraryItems': return positiveId(row.tripId) && optional(row.spotId, positiveId)
    case 'expenses':
    case 'checklistItems': return positiveId(row.tripId)
    case 'photoSpots': return Math.abs(Number(row.lat)) <= 90 && Math.abs(Number(row.lon)) <= 180 && optional(row.ticket, isString)
    case 'phraseCards': return optional(row.source, isString)
    case 'translationHistory': return optional(row.note, isString)
  }
}

export function validateSnapshot(value: unknown): Snapshot {
  if (!isObject(value) || (value.version !== 1 && value.version !== 2)) throw new Error('备份版本不受支持')
  for (const name of names) {
    const rows = value[name]
    if (!Array.isArray(rows) || !rows.every(row => validRow(row, name)
      && (value.version === 1 || name === 'countries' || !!row.syncId?.trim()))) {
      throw new Error('备份中的' + name + '数据格式有误')
    }
    const keys = rows.map(row => name === 'countries' ? row.code : row.id)
    const identities = rows.flatMap(row => row.syncId ? [row.syncId] : [])
    if (new Set(keys).size !== keys.length || new Set(identities).size !== identities.length) throw new Error('备份中有重复记录')
  }
  return value as Snapshot
}

export async function createSnapshot(database = db): Promise<Snapshot> {
  return database.transaction('r', database.tables, async () => {
    const entries = await Promise.all(names.map(async name => [name, await database.table(name).toArray()]))
    return { version: 2, catalogVersion, ...Object.fromEntries(entries) } as Snapshot
  })
}

export async function replaceSnapshot(value: unknown, database = db) {
  const snapshot = validateSnapshot(value)
  await database.transaction('rw', database.tables, async () => {
    for (const name of names) {
      const table = database.table(name)
      await table.clear()
      await table.bulkPut(snapshot[name].map(row => snapshot.version === 1
        ? { ...row, updatedAt: row.updatedAt ?? 0, syncId: row.syncId ?? '' } : row))
    }
    if (snapshot.version === 1) await upgradeLegacyCatalog(database)
    if ((snapshot.catalogVersion ?? 2) < catalogVersion) await upgradeCatalog(database, snapshot.catalogVersion)
  })
}

function newer(incoming: SyncRecord, existing?: SyncRecord) {
  return !existing || (incoming.updatedAt ?? 0) > (existing.updatedAt ?? 0)
}

export async function mergeSnapshot(value: unknown, database: Database = db) {
  const snapshot = validateSnapshot(value)
  if (snapshot.version !== 2) throw new Error('云端快照版本不受支持')
  return database.transaction('rw', database.tables, async () => {
    let count = 0
    for (const incoming of snapshot.countries) {
      const existing = await database.countries.get(incoming.code as string)
      if (newer(incoming, existing)) {
        await database.countries.put(upgradePlaceholder(incoming as unknown as Country))
        count++
      }
    }
    const tripIds = new Map<number, number>()
    const spotIds = new Map<number, number>()
    for (const name of names) {
      if (name === 'countries') continue
      const table: Table<Row, number> = database.table(name)
      const local = new Map((await table.toArray()).map(row => [row.syncId, row]))
      for (const incoming of snapshot[name]) {
        const { id: remoteId, ...data } = incoming
        const existing = local.get(data.syncId)
        let id = existing?.id
        if (newer(data, existing)) {
          if (data.tripId !== undefined) {
            const tripId = tripIds.get(data.tripId)
            if (tripId === undefined) continue
            data.tripId = tripId
          }
          if (data.spotId !== undefined) data.spotId = spotIds.get(data.spotId)
          id = await table.put({ ...data, ...(id === undefined ? {} : { id }), syncId: data.syncId ?? createSyncId(), updatedAt: data.updatedAt ?? 0 })
          count++
        }
        if (id !== undefined && name === 'trips') tripIds.set(remoteId!, id)
        if (id !== undefined && name === 'photoSpots') spotIds.set(remoteId!, id)
      }
    }
    const active = (await database.trips.filter(row => row.active).toArray())
      .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
    for (const trip of active.slice(1)) await database.trips.update(trip.id!, { active: false, updatedAt: trip.updatedAt ?? 0 })
    return count
  })
}
