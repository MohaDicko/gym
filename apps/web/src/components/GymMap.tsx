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
  className = 'w-full h-96 rounded-2xl overflow-hidden border border-[#E4E9EC]',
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
          html: '<div style="width:14px;height:14px;border-radius:9999px;background:#E91E78;border:2px solid #fff;box-shadow:0 4px 10px rgba(233,30,120,0.55);"></div>',
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });

        const popupEl = document.createElement('div');
        const titleEl = document.createElement('strong');
        titleEl.textContent = m.name;
        popupEl.appendChild(titleEl);
        if (m.address) {
          popupEl.appendChild(document.createElement('br'));
          const addrEl = document.createElement('span');
          addrEl.textContent = m.address;
          popupEl.appendChild(addrEl);
        }

        leaflet
          .marker([m.lat, m.lng], { icon })
          .addTo(map)
          .bindPopup(popupEl);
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
