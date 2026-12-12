import { useState } from 'react'
import { Clipboard, CloudDownload, CloudUpload, KeyRound } from 'lucide-react'
import { createSnapshot, replaceSnapshot, validateSnapshot } from '../db/snapshot'
import { readAiSettings, saveAiSettings, testAi } from '../utils/ai'
import { decryptConfigBundle, encryptConfigBundle } from '../utils/configTransfer'
import { downloadSnapshot, newSpaceId, readSyncSettings, saveSyncSettings, syncSql, uploadSnapshot } from '../utils/supabaseSync'
import { Field, useAction } from './Forms'

export function SettingsPanel({ dark, setDark }: { dark: boolean; setDark: (value: boolean) => void }) {
  const [ai, setAi] = useState(readAiSettings)
  const [sync, setSync] = useState(readSyncSettings)
  const aiAction = useAction()
  const syncAction = useAction()
  const backup = useAction()
  const copy = useAction()
  const [showSql, setShowSql] = useState(false)
  const [includeAi, setIncludeAi] = useState(true)
  const [includeSync, setIncludeSync] = useState(false)
  const [exportPassword, setExportPassword] = useState('')
  const [importPassword, setImportPassword] = useState('')
  const [output, setOutput] = useState('')
  const [input, setInput] = useState('')
  const transfer = useAction()

  async function exportConfig() {
    setOutput('')
    const encoded = await encryptConfigBundle({
      ai: includeAi ? ai : undefined,
      sync: includeSync ? sync : undefined,
    }, exportPassword)
    setOutput(encoded)
    setExportPassword('')
    try {
      await navigator.clipboard.writeText(encoded)
      transfer.setStatus('加密串已复制，请在另一台设备上粘贴。')
    } catch {
      transfer.setStatus('无法自动复制，请手动复制上方加密串。')
    }
  }

  async function importConfig() {
    const bundle = await decryptConfigBundle(input, importPassword)
    const saved = []
    if (bundle.ai) {
      saveAiSettings(bundle.ai)
      setAi(bundle.ai)
      aiAction.setStatus('')
      saved.push('AI')
    }
    if (bundle.sync) {
      saveSyncSettings(bundle.sync)
      setSync(bundle.sync)
      syncAction.setStatus('')
      saved.push('Supabase 同步')
    }
    setInput('')
    setImportPassword('')
    setExportPassword('')
    setOutput('')
    transfer.setStatus('已解密并保存 ' + saved.join(' 和 ') + ' 配置。' + (bundle.ai ? '可点击上方“测试 AI 连接”。' : ''))
  }

  return <div className="stack" id="settings">
    <section className="panel stack">
      <h2>设置与本地备份</h2>
      <div className="row">
        <button className="btn secondary" onClick={() => setDark(!dark)}>切换{dark ? '日间' : '夜间'}主题</button>
        <button className="btn" disabled={backup.busy} onClick={() => void backup.run(async () => {
          const snapshot = await createSnapshot()
          const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }))
          const anchor = document.createElement('a')
          anchor.href = url
          anchor.download = '光影行囊备份.json'
          anchor.click()
          setTimeout(() => URL.revokeObjectURL(url), 2000)
        }, '已发起备份下载。')}>导出 JSON 备份</button>
        <label className="btn secondary file-button">导入 JSON 备份<input type="file" accept=".json,application/json" disabled={backup.busy} onChange={event => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          void backup.run(async () => {
            const snapshot = validateSnapshot(JSON.parse(await file.text()))
            if (!confirm('用这份备份替换当前设备的本地数据？')) return
            await replaceSnapshot(snapshot)
            backup.setStatus('备份已导入。')
          }, '')
        }} /></label>
      </div>
      <p className="muted">JSON 备份与云端快照包含旅程、账本、指读卡和翻译历史。接口配置及密钥保存在当前浏览器。</p>
      {backup.status && <p role="status">{backup.status}</p>}
    </section>
    <form className="panel stack" onSubmit={event => {
      event.preventDefault()
      saveAiSettings(ai)
      aiAction.setStatus('AI 配置已保存。')
    }}>
      <h2>OpenAI 兼容接口</h2>
      <p className="muted">AI 语境翻译与攻略生成会向所填服务发送请求，服务需要允许浏览器跨域访问。</p>
      <Field label="Base URL"><input type="url" value={ai.baseUrl} placeholder="https://服务域名/v1" onChange={e => setAi({ ...ai, baseUrl: e.target.value })} /></Field>
      <div className="fields">
        <Field label="API Key"><input type="password" value={ai.apiKey} autoComplete="off" onChange={e => setAi({ ...ai, apiKey: e.target.value })} /></Field>
        <Field label="Model"><input value={ai.model} onChange={e => setAi({ ...ai, model: e.target.value })} /></Field>
      </div>
      <div className="row"><button className="btn">保存 AI 配置</button>
        <button type="button" className="btn secondary" disabled={aiAction.busy}
          onClick={() => void aiAction.run(() => testAi(ai), 'AI 连接成功，模型已返回文本。')}>
          {aiAction.busy ? '正在测试…' : '测试 AI 连接'}
        </button></div>
      {aiAction.status && <p role="status">{aiAction.status}</p>}
    </form>
    <form className="panel stack" onSubmit={event => {
      event.preventDefault()
      saveSyncSettings(sync)
      syncAction.setStatus('云同步配置已保存。')
    }}>
      <h2>Supabase 云同步</h2>
      <p className="muted">在自己的 Supabase 项目 SQL Editor 中执行下方 SQL。各设备填写同一个空间 ID，请像保护口令一样保存它。</p>
      <Field label="Project URL"><input type="url" value={sync.projectUrl} placeholder="https://项目标识.supabase.co" onChange={e => setSync({ ...sync, projectUrl: e.target.value })} /></Field>
      <div className="fields">
        <Field label="Anon Key 或 Publishable Key"><input type="password" value={sync.anonKey} autoComplete="off" onChange={e => setSync({ ...sync, anonKey: e.target.value })} /></Field>
        <Field label="同步空间 ID"><input type="password" value={sync.spaceId} autoComplete="off" onChange={e => setSync({ ...sync, spaceId: e.target.value })} /></Field>
      </div>
      <div className="row">
        <button className="btn">保存云同步配置</button>
        <button className="btn secondary" type="button" onClick={() => {
          if (!sync.spaceId || confirm('生成新的空间 ID？现有设备仍需原 ID 才能访问原快照。')) {
            setSync({ ...sync, spaceId: newSpaceId() })
            syncAction.setStatus('已生成新空间 ID，请保存配置。')
          }
        }}><KeyRound size={17} />生成空间 ID</button>
        <button type="button" className="btn secondary" disabled={!sync.spaceId || copy.busy} onClick={() =>
          void copy.run(() => navigator.clipboard.writeText(sync.spaceId.trim()), '已复制空间 ID。')}>复制空间 ID</button>
      </div>
      <p className="muted">上传会覆盖此空间的上一次快照。拉取按更新时间合并同一条记录，保留本地独有记录。删除只作用于当前设备。</p>
      <div className="row">
        <button type="button" className="btn" disabled={syncAction.busy} onClick={() => {
          if (confirm('上传全量本地快照并覆盖此空间的旧快照？')) void syncAction.run(() => uploadSnapshot(sync), '全量快照已上传。')
        }}><CloudUpload size={18} />上传快照</button>
        <button type="button" className="btn secondary" disabled={syncAction.busy} onClick={() =>
          void syncAction.run(async () => {
            const count = await downloadSnapshot(sync)
            syncAction.setStatus('已合并 ' + count + ' 条新记录或更新。')
          })}><CloudDownload size={18} />从云端拉取并合并</button>
      </div>
      {syncAction.busy && <p role="status">正在同步…</p>}
      {syncAction.status && <p role="status">{syncAction.status}</p>}
      <div className="row">
        <button type="button" className="btn secondary" onClick={() => setShowSql(!showSql)}>{showSql ? '收起建表 SQL' : '查看建表 SQL'}</button>
        <button type="button" className="btn secondary" disabled={copy.busy} onClick={() => {
          setShowSql(true)
          void copy.run(() => navigator.clipboard.writeText(syncSql), '建表 SQL 已复制。')
        }}><Clipboard size={17} />复制建表 SQL</button>
      </div>
      {showSql && <textarea aria-label="Supabase 建表 SQL" className="sql" readOnly value={syncSql} />}
      {copy.status && <p role="status">{copy.status}</p>}
    </form>
    <section className="panel stack">
      <h2>跨设备加密迁移配置</h2>
      <p className="muted">迁移时，密钥仅在本地用你的口令加密，不会上传到 GitHub 或任何服务器。建议使用长口令，并与加密串分开发送。</p>
      <fieldset className="stack" disabled={transfer.busy}>
        <h3>导出上方配置</h3>
        <div className="row" onChange={() => { setOutput(''); transfer.setStatus('') }}>
          <label className="row"><input type="checkbox" checked={includeAi} onChange={e => setIncludeAi(e.target.checked)} />包含 AI 接口配置</label>
          <label className="row"><input type="checkbox" checked={includeSync} onChange={e => setIncludeSync(e.target.checked)} />包含 Supabase 同步配置</label>
        </div>
        <Field label="导出口令"><input type="password" autoComplete="off" placeholder="设置至少 4 位临时迁移口令"
          value={exportPassword} onChange={e => setExportPassword(e.target.value)} /></Field>
        <button type="button" className="btn" onClick={() => void transfer.run(exportConfig)}>生成并复制加密串</button>
        {output && <Field label="已生成的加密串"><textarea readOnly value={output} onFocus={e => e.target.select()} /></Field>}
        <h3>导入配置</h3>
        <Field label="另一台设备生成的加密串"><textarea placeholder="LENSROAM1:..." spellCheck={false}
          autoCapitalize="none" autoCorrect="off" value={input} onChange={e => setInput(e.target.value)} /></Field>
        <Field label="导入口令"><input type="password" autoComplete="off" autoCapitalize="none" autoCorrect="off" placeholder="输入导出时设置的口令"
          value={importPassword} onChange={e => setImportPassword(e.target.value)} /></Field>
        <button type="button" className="btn" onClick={() => void transfer.run(importConfig)}>解密并自动填入保存</button>
      </fieldset>
      {transfer.status && <p role="status">{transfer.status}</p>}
    </section>
  </div>
}
