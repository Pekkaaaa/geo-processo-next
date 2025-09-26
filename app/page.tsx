'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';

type LatLng = { lat: number; lng: number };
type Bounds = { north: number; south: number; east: number; west: number };
type ProcessResponse = { centroid: LatLng; bounds: Bounds };

const MapView = dynamic(() => import('./components/MapView'), { ssr: false });

function parseInput(text: string): { points: LatLng[] } {
  const trimmed = text.trim();
  if (!trimmed) return { points: [] };

  // Si el usuario pega JSON completo (con o sin { "points": [...] })
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const obj = JSON.parse(trimmed);
      if (Array.isArray(obj)) return { points: obj };
      if (obj && Array.isArray(obj.points)) return { points: obj.points };
    } catch {}
  }

  // CSV/lineas: "lat,lng" por línea
  const points: LatLng[] = [];
  for (const line of trimmed.split(/\r?\n/)) {
    const [a, b] = line.split(',').map(s => s.trim());
    const lat = Number(a), lng = Number(b);
    if (Number.isFinite(lat) && Number.isFinite(lng)) points.push({ lat, lng });
  }
  return { points };
}

export default function Home() {
  const [raw, setRaw] = useState<string>(`40.7128,-74.0060
34.0522,-118.2437
41.8781,-87.6298`);
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState<string>('—');
  const [result, setResult] = useState<ProcessResponse | null>(null);
  const points = useMemo(() => parseInput(raw).points, [raw]);

  useEffect(() => {
    fetch('/api/health', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => setHealth(d?.status ?? 'unknown'))
      .catch(() => setHealth('down'));
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = { points };
    if (!points.length) {
      alert('Debes ingresar al menos 1 punto (lat,lng) o JSON válido.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/process', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data?.error ?? 'Error');
        setResult(null);
      } else {
        setResult(data);
      }
    } catch (err: any) {
      alert(err?.message ?? 'Error de red');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <h1>Geo Processor UI</h1>
      <p className="small">Gateway: {process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'via proxy /api/*'} • Python: detrás del gateway</p>

      <div className="row">
        <div className="card">
          <h3>Entrada</h3>
          <p className="small">Pega <b>líneas "lat,lng"</b> o JSON ({"{ points: [...] }"} o solo <code>[...]</code>).</p>
          <form onSubmit={onSubmit}>
            <textarea rows={10} value={raw} onChange={e => setRaw(e.target.value)} placeholder="lat,lng por línea o JSON..." />
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <button type="submit" disabled={loading}>Procesar</button>
              <span className="small">Status gateway/py: <b>{health}</b></span>
            </div>
          </form>
        </div>

        <div className="card">
          <h3>Resultado</h3>
          {!result && <p className="small">Aún sin datos. Envía puntos para ver centroid y bounds.</p>}

          {result && (
            <>
              <div className="kv">
                <div>Centroid.lat</div><div>{result.centroid.lat.toFixed(6)}</div>
                <div>Centroid.lng</div><div>{result.centroid.lng.toFixed(6)}</div>
                <div>North</div><div>{result.bounds.north}</div>
                <div>South</div><div>{result.bounds.south}</div>
                <div>East</div><div>{result.bounds.east}</div>
                <div>West</div><div>{result.bounds.west}</div>
              </div>
              <div className="mapWrap">
                <MapView centroid={result.centroid} bounds={result.bounds} />
              </div>
            </>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>Payload (debug)</h3>
        <pre>{JSON.stringify({ points }, null, 2)}</pre>
      </div>
    </div>
  );
}
