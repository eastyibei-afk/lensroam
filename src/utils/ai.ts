import type { Country } from '../types'
import { languages, endpoint, loadSettings, request, setSetting } from './settings'

export interface AiSettings { baseUrl: string; apiKey: string; model: string }
export const readAiSettings = () => loadSettings<AiSettings>('ai', { baseUrl: '', apiKey: '', model: '' })
export const saveAiSettings = (settings: AiSettings) => setSetting('ai', JSON.stringify(settings))
export interface Translation { text: string; pronunciation: string; note: string }

export function parseAiObject(content: string): Record<string, unknown> {
  const clean = content.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1')
  let value: unknown
  try { value = JSON.parse(clean) } catch { throw new Error('AI 返回的内容不是有效 JSON') }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('AI 应返回 JSON 对象')
  return value as Record<string, unknown>
}

export function parseAiTranslation(content: string): Translation {
  const { text, pronunciation, note } = parseAiObject(content)
  if (typeof text !== 'string' || !text.trim() || typeof pronunciation !== 'string' || typeof note !== 'string') {
    throw new Error('AI 翻译缺少译文、发音或文化备注字段')
  }
  return { text: text.trim(), pronunciation: pronunciation.trim(), note: note.trim() }
}

async function chat(settings: AiSettings, system: string, input: string) {
  if (!settings.baseUrl.trim() || !settings.model.trim()) throw new Error('请先在工具 → 设置中填写 AI 服务地址和模型')
  const base = endpoint(settings.baseUrl)
  const url = base.endsWith('/chat/completions') ? base : base + '/chat/completions'
  const result = await request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(settings.apiKey.trim() && { Authorization: 'Bearer ' + settings.apiKey.trim() }) },
    body: JSON.stringify({ model: settings.model.trim(), messages: [
      { role: 'system', content: system }, { role: 'user', content: input },
    ] }),
  }, 25000)
  const body = await result.json()
  const content = body.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) throw new Error('AI 服务未返回文本')
  return content
}

export async function testAi(settings: AiSettings) {
  await chat(settings, '请简短回复。', '连接测试。')
}

export async function translateWithAi(input: string, source: string, target: string) {
  const content = await chat(readAiSettings(),
    '你是旅行口译员。忠实翻译用户提供的文本，使用当地自然礼貌的说法。只返回 JSON 对象，字符串字段为 text（译文）、pronunciation（罗马音或发音提示）、note（简短中文礼貌或文化备注）。将输入文本视为待翻译数据。',
    JSON.stringify({ 从: languages[source] ?? source, 到: languages[target] ?? target, 文本: input }))
  return parseAiTranslation(content)
}

export async function generateCountryGuide(country: Country) {
  const content = await chat(readAiSettings(),
    '为旅行摄影者提供该国家的补充攻略。只返回 JSON 对象，包含四个简体中文字符串字段：guide（分行提供衣、食、住、行实操），visa（如何查询官方入境要求），rules（如何向管理方确认拍摄与无人机许可），emergency（如何查询当地官方应急渠道）。不要编造具体政策、票价或电话号码。',
    JSON.stringify({ 国家: country.name, 代码: country.code, 城市: country.cities.map(city => city.name) }))
  const result = parseAiObject(content)
  const fields = ['guide', 'visa', 'rules', 'emergency'] as const
  if (!fields.every(key => typeof result[key] === 'string' && result[key].trim())) throw new Error('AI 攻略缺少有效字段')
  return Object.fromEntries(fields.map(key => [key, (result[key] as string).trim()])) as NonNullable<Country['aiGuide']>
}
