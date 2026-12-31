import React, { useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { OpenStreetMapViewProps } from './OpenStreetMapView.types';
import { COLOMBO_CENTER, resolveSriLankaCoordinates } from '../utils/geo';
import { COLORS } from '../theme/theme';

interface PinDTO {
  id: string;
  title: string;
  location: string;
  dateLabel: string;
  lat: number;
  lng: number;
  color: string;
}

function buildLeafletHtml(initialPins: PinDTO[], selectedId?: string): string {
  const safePins = JSON.stringify(initialPins).replace(/</g, '\\u003c');
  const safeSelected = JSON.stringify(selectedId || '').replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #E2E8F0; }
    .vh-popup-btn { background: #0D9488; color: #fff; border: none; border-radius: 999px; padding: 5px 10px; font-size: 11px; font-weight: 700; margin-top: 6px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var map = L.map('map', { zoomControl: false }).setView([${COLOMBO_CENTER.latitude}, ${COLOMBO_CENTER.longitude}], 11);
    L.control.zoom({ position: 'bottomleft' }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    var layer = L.layerGroup().addTo(map);
    var markers = {};
    var markerColors = {};
    var fittedKey = '';

    function esc(s) {
      return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function post(payload) {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(JSON.stringify(payload));
      }
    }

    function makeIcon(color, isSel) {
      var sz = isSel ? 26 : 20;
      return L.divIcon({
        className: 'vh-pin',
        html: '<div style="width:'+sz+'px;height:'+sz+'px;border-radius:50%;background:'+esc(color)+';border:3px solid #fff;box-shadow:0 2px 8px rgba(15,23,42,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:7px;height:7px;border-radius:50%;background:#fff;"></div></div>',
        iconSize: [sz, sz],
        iconAnchor: [sz/2, sz/2]
      });
    }

    window.renderPins = function(pins, selId) {
      layer.clearLayers();
      markers = {};
      markerColors = {};
      var bounds = [];
      pins.forEach(function(p) {
        var isSel = p.id === selId;
        var m = L.marker([p.lat, p.lng], { icon: makeIcon(p.color, isSel), zIndexOffset: isSel ? 1000 : 0 });
        var html = '<div style="font-family:-apple-system,sans-serif;min-width:150px;">' +
          '<div style="font-weight:700;font-size:13px;color:#0F172A;">' + esc(p.title) + '</div>' +
          '<div style="font-size:11px;color:#64748B;">' + esc(p.location) + ' • ' + esc(p.dateLabel) + '</div>' +
          '<button class="vh-popup-btn" onclick="window.openPin(\\'' + esc(p.id) + '\\')">View Opportunity →</button>' +
          '</div>';
        m.bindPopup(html, { maxWidth: 220, autoPanPaddingTopLeft: [16, 16], autoPanPaddingBottomRight: [16, 44] });
        m.on('click', function() { post({ type: 'select', id: p.id }); });
        m.addTo(layer);
        markers[p.id] = m;
        markerColors[p.id] = p.color;
        bounds.push([p.lat, p.lng]);
      });
      var key = pins.map(function(p) { return p.id; }).join('|');
      if (key !== fittedKey) {
        fittedKey = key;
        if (bounds.length > 1) {
          map.fitBounds(L.latLngBounds(bounds), { padding: [28, 28], maxZoom: 13 });
        } else if (bounds.length === 1) {
          map.setView(bounds[0], 14);
        }
      }
    };

    window.selectPin = function(selId) {
      Object.keys(markers).forEach(function(id) {
        var isSel = id === selId;
        markers[id].setIcon(makeIcon(markerColors[id], isSel));
        markers[id].setZIndexOffset(isSel ? 1000 : 0);
      });
    };

    window.openPin = function(id) {
      post({ type: 'open', id: id });
    };

    window.renderPins(${safePins}, ${safeSelected});
  </script>
</body>
</html>`;
}

export const OpenStreetMapView: React.FC<OpenStreetMapViewProps> = ({
  opportunities,
  selectedOpportunityId,
  height = 240,
  onSelectOpportunity,
  onOpenOpportunity,
}) => {
  const webViewRef = useRef<WebView<object> | null>(null);

  const pins: PinDTO[] = useMemo(
    () =>
      opportunities.map((opp) => {
        const coords =
          opp.coordinates ?? resolveSriLankaCoordinates(opp.location);
        return {
          id: opp.id,
          title: opp.title,
          location: opp.location,
          dateLabel: opp.dateLabel,
          lat: coords.latitude,
          lng: coords.longitude,
          color:
            opp.coordinates?.color ??
            (opp.isUrgent ? COLORS.urgent : COLORS.brand),
        };
      }),
    [opportunities]
  );

  // Build HTML once on mount; update markers & selection independently so popups stay open
  const initialHtml = useRef(buildLeafletHtml(pins, selectedOpportunityId)).current;
  const selectedIdRef = useRef(selectedOpportunityId);
  selectedIdRef.current = selectedOpportunityId;

  useEffect(() => {
    const safePins = JSON.stringify(pins).replace(/</g, '\\u003c');
    const safeSel = JSON.stringify(selectedIdRef.current || '').replace(
      /</g,
      '\\u003c'
    );
    webViewRef.current?.injectJavaScript(
      `if (window.renderPins) { window.renderPins(${safePins}, ${safeSel}); } true;`
    );
  }, [pins]);

  useEffect(() => {
    const safeSel = JSON.stringify(selectedOpportunityId || '').replace(
      /</g,
      '\\u003c'
    );
    webViewRef.current?.injectJavaScript(
      `if (window.selectPin) { window.selectPin(${safeSel}); } true;`
    );
  }, [selectedOpportunityId]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        type?: string;
        id?: string;
      };
      if (data.type === 'select' && data.id) {
        onSelectOpportunity(data.id);
      } else if (data.type === 'open' && data.id) {
        onOpenOpportunity(data.id);
      }
    } catch {
      // Ignore malformed WebView messages
    }
  };

  return (
    <View style={[styles.container, { height }]}>
      <WebView<object>
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: initialHtml, baseUrl: 'https://www.openstreetmap.org' }}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        style={styles.webview}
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
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
