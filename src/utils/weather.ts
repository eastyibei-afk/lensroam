import { request } from './settings'

interface Forecast {
  current: { temperature_2m: number; cloud_cover?: number; wind_speed_10m?: number }
  daily: { temperature_2m_min: number[]; temperature_2m_max: number[] }
}

export async function weather(lat: number, lon: number): Promise<Forecast> {
  const query = new URLSearchParams({
    latitude: String(lat), longitude: String(lon), current: 'temperature_2m,cloud_cover,wind_speed_10m', wind_speed_unit: 'kmh',
    daily: 'temperature_2m_max,temperature_2m_min', forecast_days: '3', timezone: 'auto',
  })
  const response = await request('https://api.open-meteo.com/v1/forecast?' + query, {}, 7000)
  const data = await response.json()
  if (!Number.isFinite(data.current?.temperature_2m)
    || !Array.isArray(data.daily?.temperature_2m_min) || !Array.isArray(data.daily?.temperature_2m_max)
    || data.daily.temperature_2m_min.length !== data.daily.temperature_2m_max.length) throw new Error('天气数据格式异常')
  return data
}
