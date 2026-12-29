import { useEffect, useRef } from 'react';
import type L from 'leaflet';

export interface GymMapMarker {
  id: string;
  name: string;
  address?: string | null;
  lat: number;
  lng: number;
}

interface GymMapProps {
  markers: GymMapMarker[];
  center?: [number, number];
  zoom?: number;
  className?: string;
}

/**
 * Composant cartographie GPS basé sur Leaflet (chargé côté client uniquement pour compatibilité SSR Next.js).
 */
export default function GymMap({
  markers,
  center = [12.6392, -8.0029], // Bamako, Mali par défaut (Sahel)
  zoom = 12,
  className = 'w-full h-96 rounded-2xl overflow-hidden border border-white/10',
}: GymMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const leaflet = (await import('leaflet')).default;
      if (!isMounted || !containerRef.current) return;

      const map = leaflet.map(containerRef.current).setView(center, zoom);
      leaflet
        .tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
        })
        .addTo(map);

      markers.forEach((m) => {
        const icon = leaflet.divIcon({
          className: 'gym-map-pin',
          html: '<div style="width:14px;height:14px;border-radius:9999px;background:#6366f1;border:2px solid #fff;box-shadow:0 0 12px rgba(99,102,241,0.9);"></div>',
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });

        leaflet
          .marker([m.lat, m.lng], { icon })
          .addTo(map)
          .bindPopup(`<strong>${m.name}</strong>${m.address ? `<br/>${m.address}` : ''}`);
      });

      mapRef.current = map;
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [center, zoom, markers]);

  return <div ref={containerRef} className={className} />;
}
