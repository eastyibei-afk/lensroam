import { useEffect, useState } from 'react'
import { Contrast, Volume2 } from 'lucide-react'
import { Modal } from './Forms'
import type { Phrase, ReadCard } from '../types'
import { speak } from '../utils/speech'
import { getSetting, setSetting } from '../utils/settings'

export function PhraseCard({ phrase, open }: { phrase: Phrase; open: (card: ReadCard) => void }) {
  return <button className="phrase-card" onClick={() => open({
    text: phrase.text, language: phrase.language, label: phrase.zh, pronunciation: phrase.pronunciation,
  })}>
    <span className="tag">{phrase.category}{phrase.favorite ? ' · 已收藏' : ''}</span>
    <strong>{phrase.zh}</strong><span lang={phrase.language}>{phrase.text}</span>
    {phrase.pronunciation && <small className="muted">{phrase.pronunciation}</small>}
  </button>
}

export function ReadCardDialog({ card, close }: { card: ReadCard; close: () => void }) {
  const [dark, setDark] = useState(() => getSetting('card-theme') === 'dark')
  const [status, setStatus] = useState('')
  useEffect(() => {
    let closed = false
    let lock: WakeLockSentinel | undefined
    let pending = false
    async function keepAwake() {
      if (!navigator.wakeLock || pending || (lock && !lock.released) || document.visibilityState !== 'visible') return
      pending = true
      try {
        const next = await navigator.wakeLock.request('screen')
        if (closed) await next.release()
        else lock = next
      } catch { /* 读卡仍可在浏览器默认亮屏时长内使用 */ }
      finally { pending = false }
    }
    void keepAwake()
    document.addEventListener('visibilitychange', keepAwake)
    return () => {
      closed = true
      document.removeEventListener('visibilitychange', keepAwake)
      void lock?.release().catch(() => undefined)
    }
  }, [])
  return <Modal title="指读卡" close={close} className={'read-card ' + (dark ? 'read-dark' : 'read-light')}>
    <div className="read-content">
      {card.label && <p>{card.label}</p>}
      <p className="read-text" lang={card.language}>{card.text}</p>
      {card.pronunciation && <p>{card.pronunciation}</p>}
      <div className="row justify-center">
        <button className="btn" onClick={() => { if (!speak(card.text, card.language)) setStatus('浏览器不支持朗读') }}><Volume2 size={18} />朗读</button>
        <button className="btn secondary" onClick={() => { setSetting('card-theme', dark ? 'light' : 'dark'); setDark(!dark) }}>
          <Contrast size={18} />{dark ? '浅色底' : '深色底'}
        </button>
      </div>
      {status && <p role="status">{status}</p>}
    </div>
  </Modal>
}
