import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { OpenStreetMapViewProps } from './OpenStreetMapView.types';
import { COLOMBO_CENTER, resolveSriLankaCoordinates } from '../utils/geo';
import { COLORS } from '../theme/theme';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const OpenStreetMapView: React.FC<OpenStreetMapViewProps> = ({
  opportunities,
  selectedOpportunityId,
  height = 240,
  onSelectOpportunity,
  onOpenOpportunity,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});
  const onSelectRef = useRef(onSelectOpportunity);
  const onOpenRef = useRef(onOpenOpportunity);

  onSelectRef.current = onSelectOpportunity;
  onOpenRef.current = onOpenOpportunity;

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [COLOMBO_CENTER.latitude, COLOMBO_CENTER.longitude],
      zoom: 11,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    const timer = setTimeout(() => map.invalidateSize(), 120);
    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      markersRef.current = {};
    };
  }, []);

  // Re-invalidate map size when height changes (List <-> Map toggle)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const timer = setTimeout(() => map.invalidateSize(), 150);
    return () => clearTimeout(timer);
  }, [height]);

  const markerMetaRef = useRef<Record<string, { color: string }>>({});
  const fittedKeysRef = useRef<string>('');

  function buildPinIcon(color: string, isSelected: boolean): L.DivIcon {
    const size = isSelected ? 26 : 20;
    return L.divIcon({
      className: 'vh-osm-pin-wrapper',
      html: `<div style="
        width:${size}px;
        height:${size}px;
        border-radius:50%;
        background:${escapeHtml(color)};
        border:${isSelected ? 3 : 2.5}px solid #FFFFFF;
        box-shadow:0 2px 8px rgba(15,23,42,${isSelected ? '0.45' : '0.28'});
        display:flex;
        align-items:center;
        justify-content:center;
        transform:${isSelected ? 'scale(1.08)' : 'scale(1)'};
      "><div style="width:${isSelected ? 8 : 6}px;height:${isSelected ? 8 : 6}px;border-radius:50%;background:#FFFFFF;"></div></div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    });
  }

  // Create markers and fit bounds only when the filtered opportunity set changes
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    markersRef.current = {};
    markerMetaRef.current = {};

    const bounds: L.LatLngExpression[] = [];

    opportunities.forEach((opp) => {
      const coords =
        opp.coordinates ?? resolveSriLankaCoordinates(opp.location);
      const pinColor =
        opp.coordinates?.color ??
        (opp.isUrgent ? COLORS.urgent : COLORS.brand);
      const isSelected = opp.id === selectedOpportunityId;

      const marker = L.marker([coords.latitude, coords.longitude], {
        icon: buildPinIcon(pinColor, isSelected),
        zIndexOffset: isSelected ? 1000 : 0,
      });

      const popupEl = document.createElement('div');
      popupEl.style.fontFamily = 'system-ui, -apple-system, sans-serif';
      popupEl.style.minWidth = '170px';
      popupEl.innerHTML = `
        <div style="font-weight:700;font-size:13px;color:#0F172A;margin-bottom:2px;">${escapeHtml(opp.title)}</div>
        <div style="font-size:11px;color:#64748B;margin-bottom:6px;">${escapeHtml(opp.location)} • ${escapeHtml(opp.dateLabel)}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'View Opportunity →';
      btn.style.cssText =
        'background:#0D9488;color:#FFFFFF;border:none;border-radius:999px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;';
      btn.onclick = (e) => {
        e.stopPropagation();
        onOpenRef.current(opp.id);
      };
      popupEl.appendChild(btn);

      marker.bindPopup(popupEl, {
        maxWidth: 220,
        autoPanPaddingTopLeft: [16, 16],
        autoPanPaddingBottomRight: [16, 44],
      });
      marker.on('click', () => {
        onSelectRef.current(opp.id);
      });

      marker.addTo(group);
      markersRef.current[opp.id] = marker;
      markerMetaRef.current[opp.id] = { color: pinColor };
      bounds.push([coords.latitude, coords.longitude]);
    });

    const idsKey = opportunities.map((o) => o.id).join('|');
    if (idsKey !== fittedKeysRef.current) {
      fittedKeysRef.current = idsKey;
      if (bounds.length > 1) {
        map.fitBounds(L.latLngBounds(bounds), { padding: [32, 32], maxZoom: 13 });
      } else if (bounds.length === 1) {
        map.setView(bounds[0], 14);
      }
    }
  }, [opportunities]);

  // Update active pin styling without tearing down markers or closing popups
  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      const meta = markerMetaRef.current[id];
      if (!meta) return;
      const isSelected = id === selectedOpportunityId;
      marker.setIcon(buildPinIcon(meta.color, isSelected));
      marker.setZIndexOffset(isSelected ? 1000 : 0);
    });
  }, [selectedOpportunityId]);

  return (
    <View style={[styles.container, { height }]}>
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 12,
          zIndex: 1,
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
  },
});
