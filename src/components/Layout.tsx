import { useEffect, useState, type ReactNode } from 'react'
import { Aperture, CalendarDays, Camera, Globe2, Languages, Moon, BriefcaseBusiness, Sun, WifiOff } from 'lucide-react'

const nav = [
  ['今日', CalendarDays, '今日行程'], ['国家', Globe2, '国家手册'], ['拍摄', Camera, '拍摄工作台'],
  ['翻译', Languages, '翻译与指读'], ['工具', BriefcaseBusiness, '随行工具箱'],
] as const
export type Page = typeof nav[number][0]

export function Layout({ page, navigate, dark, toggleTheme, children }: {
  page: Page; navigate: (page: Page) => void; dark: boolean; toggleTheme: () => void; children: ReactNode
}) {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update) }
  }, [])
  useEffect(() => {
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#14191b' : '#faf9f6')
  }, [dark])
  const title = nav.find(([name]) => name === page)![2]
  return <div className="shell">
    <header className="masthead">
      <div className="bar">
        <button className="brand" onClick={() => navigate('今日')} aria-label="光影行囊首页">
          <span className="brand-mark"><Aperture size={26} strokeWidth={1.8} /></span>
          <span><strong>光影行囊</strong><small>LensRoam</small></span>
        </button>
        <nav aria-label="主导航">
          {nav.map(([name, Icon]) => <button key={name} className="navbtn" aria-current={page === name ? 'page' : undefined} onClick={() => navigate(name)}>
            <Icon size={19} aria-hidden="true" /><span>{name}</span>
          </button>)}
        </nav>
        <div className="row">
          <span className="connection">{online ? <i /> : <WifiOff size={15} />}{online ? '在线' : '离线'}</span>
          <button className="btn secondary icon" onClick={toggleTheme} aria-label={dark ? '切换日间主题' : '切换夜间主题'} title={dark ? '切换日间主题' : '切换夜间主题'}>
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
    </header>
    <main className="workspace">
      {page !== '今日' && <header className="page-header"><h1>{title}</h1></header>}
      {children}
    </main>
  </div>
}
