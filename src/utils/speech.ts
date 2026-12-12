const speechLocales: Record<string, string> = {
  zh: 'zh-CN', en: 'en-US', id: 'id-ID', km: 'km-KH', th: 'th-TH', ja: 'ja-JP', ko: 'ko-KR',
  fr: 'fr-FR', es: 'es-ES', vi: 'vi-VN', lo: 'lo-LA',
}
export const speechLocale = (language: string) => speechLocales[language] ?? language

export function speak(text: string, language: string) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return false
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = speechLocale(language)
  const voice = window.speechSynthesis.getVoices().find(row => row.lang.toLowerCase() === utterance.lang.toLowerCase())
  if (voice) utterance.voice = voice
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
  return true
}

export interface Recognition {
  lang: string
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  abort(): void
}
export function recognitionConstructor() {
  const browser = window as Window & {
    SpeechRecognition?: new () => Recognition
    webkitSpeechRecognition?: new () => Recognition
  }
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition
}
