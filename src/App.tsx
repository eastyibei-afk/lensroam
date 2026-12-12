import { useEffect, useState } from 'react'
import { liveQuery } from 'dexie'
import { Layout, type Page } from './components/Layout'
import { ReadCardDialog } from './components/ReadCardDialog'
import { readData, seed } from './db'
import DashboardPage from './pages/DashboardPage'
import CountriesPage from './pages/CountriesPage'
import PhotographyPage from './pages/PhotographyPage'
import TranslatePage from './pages/TranslatePage'
import ToolsPage from './pages/ToolsPage'
import type { ReadCard } from './types'
import { errorMessage, getSetting, setSetting } from './utils/settings'

export default function App() {
  const [page, setPage] = useState<Page>('今日')
  const [dark, setDark] = useState(() => getSetting('theme') === 'dark')
  const [data, setData] = useState<Awaited<ReturnType<typeof readData>>>()
  const [error, setError] = useState('')
  const [card, setCard] = useState<ReadCard>()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    setSetting('theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    let closed = false
    let unsubscribe: (() => void) | undefined
    const failed = (error: unknown) => {
      if (!closed) setError('无法读取本地数据库。' + errorMessage(error))
    }
    void seed().then(() => {
      if (closed) return
      const subscription = liveQuery(readData).subscribe({ next: setData, error: failed })
      unsubscribe = () => subscription.unsubscribe()
    }).catch(failed)
    return () => { closed = true; unsubscribe?.() }
  }, [])

  function navigate(next: Page) {
    setPage(next)
    window.scrollTo(0, 0)
  }

  const trip = data?.trips.find(row => row.active) ?? data?.trips[0]
  const tripCountries = data?.countries.filter(row => trip?.countries.includes(row.code)) ?? []
  const country = tripCountries.find(row => row.code === trip?.cityCountry && row.cities.some(city => city.name === trip?.city))
    ?? tripCountries.find(row => row.cities.some(city => city.name === trip?.city))
    ?? tripCountries[0]
    ?? data?.countries.find(row => row.cities.some(city => city.name === trip?.city))
  const city = country?.cities.find(row => row.name === trip?.city) ?? country?.cities[0]

  return <Layout page={page} navigate={navigate} dark={dark} toggleTheme={() => setDark(value => !value)}>
    {error && <p className="panel" role="alert">{error}</p>}
    {!data && !error && <p role="status">正在载入离线资料…</p>}
    {data && page === '今日' && <DashboardPage {...data} {...{ trip, country, city, navigate }} />}
    {data && page === '国家' && <CountriesPage {...data} openCard={setCard} />}
    {data && page === '拍摄' && <PhotographyPage {...data} trip={trip} city={city} />}
    {data && page === '翻译' && <TranslatePage {...data} country={country} openCard={setCard} />}
    {data && page === '工具' && <ToolsPage {...data} {...{ trip, country, city, dark, setDark }} />}
    {card && <ReadCardDialog card={card} close={() => setCard(undefined)} />}
  </Layout>
}
