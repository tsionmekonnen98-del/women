'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { DirectoryService } from '@/lib/directory-data';

export default function DirectoryMap({
  services,
}: {
  services: DirectoryService[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current).setView([9.02, 38.75], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const layer = L.layerGroup().addTo(map);
    for (const s of services) {
      L.circleMarker([s.lat, s.lng], {
        radius: 8,
        color: s.isFree ? '#22615c' : '#68438d',
        fillOpacity: 0.75,
      })
        .bindPopup(`<strong>${s.name}</strong><br/>${s.costLabel}`)
        .addTo(layer);
    }
    return () => {
      layer.remove();
    };
  }, [services]);

  return (
    <div
      ref={containerRef}
      className="h-56 w-full rounded-xl border border-warm-200"
      aria-label="Service locations map"
    />
  );
}
