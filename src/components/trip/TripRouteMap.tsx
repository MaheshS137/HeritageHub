import { useEffect, useRef } from 'react';
import L from 'leaflet';

export interface RouteStopPoint {
  id: string;
  dayNumber: number;
  destinationName: string;
  districtName: string;
  lat: number | null;
  lng: number | null;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function TripRouteMap({ stops }: { stops: RouteStopPoint[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [14.6, 75.8],
      zoom: 7,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const mapped = stops.filter(
      (s): s is RouteStopPoint & { lat: number; lng: number } =>
        typeof s.lat === 'number' &&
        typeof s.lng === 'number' &&
        Number.isFinite(s.lat) &&
        Number.isFinite(s.lng),
    );

    if (mapped.length === 0) {
      map.setView([14.6, 75.8], 7);
      return;
    }

    const latLngs: [number, number][] = [];

    mapped.forEach((stop, index) => {
      const point: [number, number] = [stop.lat, stop.lng];
      latLngs.push(point);

      const icon = L.divIcon({
        className: 'hh-trip-pin-wrap',
        html: `<div style="width:28px;height:28px;border-radius:9999px;background:#C92332;color:#FFFDF7;border:2.5px solid #F8C928;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-shadow:0 4px 12px rgba(32,28,27,0.35);">${index + 1}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker(point, { icon });
      const tooltipEl = document.createElement('span');
      tooltipEl.textContent = `Day ${stop.dayNumber} · #${index + 1} ${stop.destinationName}${
        stop.districtName ? ` (${stop.districtName})` : ''
      }`;
      marker.bindTooltip(tooltipEl, {
        direction: 'top',
        offset: [0, -14],
        className: 'hh-district-tooltip',
      });
      marker.addTo(group);
    });

    if (latLngs.length >= 2) {
      L.polyline(latLngs, {
        color: '#C92332',
        weight: 3,
        opacity: 0.85,
        dashArray: '7 6',
      }).addTo(group);
    }

    const bounds = L.latLngBounds(latLngs);
    if (latLngs.length === 1) {
      map.setView(latLngs[0], 10);
    } else {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 11 });
    }
  }, [stops]);

  return (
    <div
      ref={containerRef}
      className="hh-map-canvas w-full h-[340px] rounded-xl border border-[#EADEC8] overflow-hidden"
      aria-label="Interactive Karnataka heritage trip route map"
    />
  );
}
