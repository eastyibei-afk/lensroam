export interface SyncRecord { syncId?: string; updatedAt?: number }
export interface City { name: string; lat: number; lon: number; timeZone?: string; utcOffset?: number }
export interface Country extends SyncRecord {
  code: string; name: string; english: string; continent: string; flag: string; language: string
  currency: string; rate: number; plug: string; level: 'deep' | 'basic'; cities: City[]
  guide: string; visa: string; rules: string; emergency: string; notes: string
  sources?: { label: string; url: string }[]
  aiUpdatedAt?: number
  aiGuide?: Pick<Country, 'guide' | 'visa' | 'rules' | 'emergency'>
}
export interface Trip extends SyncRecord { id?: number; name: string; start: string; end: string; countries: string[]; city: string; cityCountry?: string; active: boolean }
export interface Item extends SyncRecord { id?: number; tripId: number; date: string; time: string; title: string; type: string; spotId?: number; notes: string; done: boolean }
export interface Spot extends SyncRecord { id?: number; country: string; city: string; name: string; lat: number; lon: number; light: string; notes: string; done: boolean; ticket?: string }
export interface Expense extends SyncRecord { id?: number; tripId: number; date: string; category: string; amount: number; currency: string; cny: number; notes: string }
export interface Checklist extends SyncRecord { id?: number; tripId: number; category: string; title: string; done: boolean }
export interface Phrase extends SyncRecord { id?: number; country: string; language: string; category: string; zh: string; text: string; pronunciation: string; favorite: boolean; source?: string }
export interface History extends SyncRecord { id?: number; source: string; target: string; input: string; output: string; pronunciation: string; engine: string; timestamp: number; note?: string }
export interface ReadCard { text: string; language: string; label?: string; pronunciation?: string }
