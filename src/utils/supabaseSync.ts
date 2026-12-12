import { createSnapshot, mergeSnapshot } from '../db/snapshot'
import { endpoint, loadSettings, request, setSetting } from './settings'

export interface SyncSettings { projectUrl: string; anonKey: string; spaceId: string }
export const readSyncSettings = () => loadSettings<SyncSettings>('sync', { projectUrl: '', anonKey: '', spaceId: '' })
export const saveSyncSettings = (settings: SyncSettings) => setSetting('sync', JSON.stringify(settings))

export const syncSql = `begin;
create table if not exists public.lensroam_snapshots (
  space_hash bytea primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.lensroam_snapshots enable row level security;
revoke all on public.lensroam_snapshots from public, anon, authenticated;

create or replace function public.lensroam_pull(p_space text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select payload from public.lensroam_snapshots
  where p_space ~ '^[a-f0-9]{64}$'
    and space_hash = pg_catalog.sha256(pg_catalog.convert_to(p_space, 'UTF8'));
$$;

create or replace function public.lensroam_push(p_space text, p_payload jsonb)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if p_space is null or p_space !~ '^[a-f0-9]{64}$'
    or p_payload is null or jsonb_typeof(p_payload) <> 'object'
    or p_payload->>'version' is distinct from '2'
    or pg_column_size(p_payload) > 5242880 then
    raise exception 'Invalid LensRoam snapshot or space';
  end if;
  insert into public.lensroam_snapshots (space_hash, payload)
  values (pg_catalog.sha256(pg_catalog.convert_to(p_space, 'UTF8')), p_payload)
  on conflict (space_hash) do update set payload = excluded.payload, updated_at = now();
end;
$$;

revoke all on function public.lensroam_pull(text) from public, anon, authenticated;
revoke all on function public.lensroam_push(text, jsonb) from public, anon, authenticated;
grant execute on function public.lensroam_pull(text) to anon;
grant execute on function public.lensroam_push(text, jsonb) to anon;
commit;`

async function rpc(settings: SyncSettings, action: 'push' | 'pull', payload?: unknown) {
  const space = settings.spaceId.trim()
  const key = settings.anonKey.trim()
  if (!settings.projectUrl.trim() || !key || !/^[a-f0-9]{64}$/.test(space)) {
    throw new Error('请填写项目地址、公开密钥和生成的 64 位同步空间 ID')
  }
  if (key.startsWith('sb_secret_')) throw new Error('请选择 Anon Key 或 Publishable Key')
  if (key.startsWith('eyJ')) {
    try {
      const claims = JSON.parse(atob(key.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')))
      if (claims.role !== 'anon') throw new Error()
    } catch { throw new Error('请选择 Anon Key 或 Publishable Key') }
  }
  const base = endpoint(settings.projectUrl)
  if (!base.startsWith('https://') && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) {
    throw new Error('云同步地址须使用 HTTPS')
  }
  return request(base + '/rest/v1/rpc/lensroam_' + action, {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json', ...(key.startsWith('eyJ') && { Authorization: 'Bearer ' + key }) },
    body: JSON.stringify({ p_space: space, ...(payload === undefined ? {} : { p_payload: payload }) }),
  }, 20000)
}

export function newSpaceId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)),
    value => value.toString(16).padStart(2, '0')).join('')
}

export async function uploadSnapshot(settings: SyncSettings) {
  await rpc(settings, 'push', await createSnapshot())
}

export async function downloadSnapshot(settings: SyncSettings) {
  const response = await rpc(settings, 'pull')
  const snapshot = response.status === 204 ? null : await response.json()
  if (!snapshot) throw new Error('这个同步空间还没有快照')
  return mergeSnapshot(snapshot)
}
