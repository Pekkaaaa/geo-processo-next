'use client';

import { MapContainer, TileLayer, Marker, Popup, Rectangle, FeatureGroup } from 'react-leaflet';
import type { LatLngBoundsExpression } from 'leaflet';
import L from 'leaflet';
import { useEffect, useRef } from 'react';

type LatLng = { lat: number; lng: number };
type Bounds = { north: number; south: number; east: number; west: number };

export default function MapView({ centroid, bounds }: { centroid?: LatLng; bounds?: Bounds }) {
  const center: [number, number] = centroid ? [centroid.lat, centroid.lng] : [0, 0];
  const fgRef = useRef<L.FeatureGroup>(null);

  const rectBounds: LatLngBoundsExpression | undefined = bounds
    ? [[bounds.south, bounds.west], [bounds.north, bounds.east]]
    : undefined;

  useEffect(() => {
    const fg = fgRef.current;
    // @ts-expect-error leaflet private access to map
    const map: L.Map | undefined = fg && (fg as any)?._map;
    if (map && rectBounds) {
      map.fitBounds(rectBounds, { padding: [20, 20] });
    }
  }, [rectBounds]);

  return (
    <MapContainer center={center} zoom={3} style={{ height: 420, width: '100%', borderRadius: 12 }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <FeatureGroup ref={fgRef}>
        {rectBounds && <Rectangle bounds={rectBounds} />}
        {centroid && <Marker position={center}><Popup>Centroid</Popup></Marker>}
      </FeatureGroup>
    </MapContainer>
  );
}
