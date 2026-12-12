import { MapPin } from 'lucide-react'
import type { Spot } from '../types'

export function SpotDetails({ spot }: { spot: Spot }) {
  return <>
    <div className="row"><span className="tag amber">{spot.light}</span>{spot.done && <span className="tag">已拍</span>}</div>
    <h3>{spot.name}</h3>
    <p className="muted row"><MapPin size={15} />{spot.city} · {spot.lat.toFixed(5)}, {spot.lon.toFixed(5)}</p>
    {spot.ticket && <p><strong>门票</strong>　{spot.ticket}</p>}
    <p className="pre-line">{spot.notes}</p>
    <a className="link" href={'https://www.openstreetmap.org/?mlat=' + spot.lat + '&mlon=' + spot.lon + '#map=16/' + spot.lat + '/' + spot.lon}
      target="_blank" rel="noreferrer">查看地图 ↗</a>
  </>
}
