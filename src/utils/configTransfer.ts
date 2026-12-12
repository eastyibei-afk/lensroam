import type { AiSettings } from './ai'
import type { SyncSettings } from './supabaseSync'
import { endpoint } from './settings'

export interface ConfigBundle { ai?: AiSettings; sync?: SyncSettings }

const prefix = 'LENSROAM1:'
const saltSize = 16
const ivSize = 12
const encoder = new TextEncoder()

function requireCrypto() {
  if (!globalThis.crypto?.subtle) {
    throw new Error('当前环境不支持 Web Crypto 加密，请在 HTTPS 或 localhost 页面中使用。')
  }
  return globalThis.crypto
}

function validUrl(value: unknown) {
  if (typeof value !== 'string') return false
  try { endpoint(value); return true } catch { return false }
}

// 导入和导出共用校验，只迁移已知字段。
function validateBundle(value: unknown): ConfigBundle {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('配置格式无效。')
  const { ai, sync } = value as ConfigBundle
  const bundle: ConfigBundle = {}
  if (ai !== undefined) {
    if (!ai || !validUrl(ai.baseUrl) || typeof ai.apiKey !== 'string' ||
        typeof ai.model !== 'string' || !ai.model.trim()) {
      throw new Error('请检查 AI 服务地址、密钥和模型。')
    }
    bundle.ai = { baseUrl: ai.baseUrl, apiKey: ai.apiKey, model: ai.model }
  }
  if (sync !== undefined) {
    if (!sync || !validUrl(sync.projectUrl) || typeof sync.anonKey !== 'string' || !sync.anonKey.trim() ||
        typeof sync.spaceId !== 'string' || !/^[a-f0-9]{64}$/.test(sync.spaceId.trim())) {
      throw new Error('请检查 Supabase 项目地址、公开密钥和 64 位同步空间 ID。')
    }
    bundle.sync = { projectUrl: sync.projectUrl, anonKey: sync.anonKey, spaceId: sync.spaceId }
  }
  if (!bundle.ai && !bundle.sync) throw new Error('请至少选择一项配置。')
  return bundle
}

async function deriveKey(subtle: SubtleCrypto, passphrase: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await subtle.importKey('raw', encoder.encode(passphrase), 'PBKDF2', false, ['deriveKey'])
  return subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 100000, salt }, material,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  )
}

export async function encryptConfigBundle(bundle: ConfigBundle, passphrase: string): Promise<string> {
  const crypto = requireCrypto()
  if (Array.from(passphrase.trim()).length < 4) throw new Error('迁移口令至少需要 4 位。')
  const payload = encoder.encode(JSON.stringify(validateBundle(bundle)))
  const salt = crypto.getRandomValues(new Uint8Array(saltSize))
  const iv = crypto.getRandomValues(new Uint8Array(ivSize))
  const key = await deriveKey(crypto.subtle, passphrase, salt)
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, payload)
  // 第一版按顺序拼接盐、初始向量、带认证标签的密文。
  const bytes = new Uint8Array(saltSize + ivSize + encrypted.byteLength)
  bytes.set(salt)
  bytes.set(iv, saltSize)
  bytes.set(new Uint8Array(encrypted), saltSize + ivSize)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return prefix + btoa(binary)
}

export async function decryptConfigBundle(encoded: string, passphrase: string): Promise<ConfigBundle> {
  const { subtle } = requireCrypto()
  const input = encoded.replace(/\s+/g, '')
  if (input.slice(0, prefix.length).toUpperCase() !== prefix) throw new Error('加密串须以 LENSROAM1: 开头。')
  try {
    const base64 = input.slice(prefix.length)
    const binary = atob(base64)
    if (binary.length <= saltSize + ivSize + 16 || btoa(binary) !== base64) throw new Error()
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0))
    const key = await deriveKey(subtle, passphrase, bytes.subarray(0, saltSize))
    const iv = bytes.subarray(saltSize, saltSize + ivSize)
    const payload = await subtle.decrypt({ name: 'AES-GCM', iv }, key, bytes.subarray(saltSize + ivSize))
    return validateBundle(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(payload)))
  } catch {
    throw new Error('口令不正确或加密串已损坏。')
  }
}
