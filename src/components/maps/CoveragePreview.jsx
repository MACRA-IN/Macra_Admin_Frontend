import React, { useEffect, useMemo } from 'react';
import { APIProvider, Map, useMap } from '@vis.gl/react-google-maps';
import { Info, Loader2, MapPin } from 'lucide-react';
import { formatRadius } from '../../utils/coverage';

const GOOGLE_MAPS_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

function formatDuration(seconds) {
  const s = Number(seconds);
  if (!Number.isFinite(s) || s <= 0) return null;
  const mins = Math.max(1, Math.round(s / 60));
  return `${mins} min`;
}

/**
 * Extracts Google Maps Polygon paths arrays from a GeoJSON FeatureCollection
 * containing Polygon or MultiPolygon geometries.
 */
function extractPolygonRings(geojson) {
  if (!geojson || geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) return [];
  const polygons = [];
  for (const feature of geojson.features) {
    const geom = feature?.geometry;
    if (!geom) continue;
    const toLatLngPath = (ring) =>
      ring
        .filter((pair) => Array.isArray(pair) && pair.length >= 2 && Number.isFinite(Number(pair[0])) && Number.isFinite(Number(pair[1])))
        .map(([lng, lat]) => ({ lat: Number(lat), lng: Number(lng) }));

    if (geom.type === 'Polygon' && Array.isArray(geom.coordinates)) {
      const paths = geom.coordinates.map(toLatLngPath).filter((p) => p.length >= 3);
      if (paths.length) polygons.push(paths);
    } else if (geom.type === 'MultiPolygon' && Array.isArray(geom.coordinates)) {
      for (const poly of geom.coordinates) {
        if (!Array.isArray(poly)) continue;
        const paths = poly.map(toLatLngPath).filter((p) => p.length >= 3);
        if (paths.length) polygons.push(paths);
      }
    }
  }
  return polygons;
}

function CoverageMapOverlays({ center, kitchenName, routes = [], geojson = null }) {
  const map = useMap();

  useEffect(() => {
    if (!map || typeof window === 'undefined' || !window.google?.maps) return undefined;
    const g = window.google.maps;
    const overlays = [];
    const bounds = new g.LatLngBounds();

    const kitchenPos = { lat: Number(center.latitude), lng: Number(center.longitude) };
    bounds.extend(kitchenPos);

    // 1. Render Valhalla/OSM road-distance GeoJSON Polygon / MultiPolygon (#FF2B85, 20% fill, 2px border)
    const polygonPathsList = extractPolygonRings(geojson);
    polygonPathsList.forEach((paths) => {
      paths.forEach((ring) => ring.forEach((pt) => bounds.extend(pt)));
      const polygon = new g.Polygon({
        paths,
        map,
        fillColor: '#FF2B85',
        fillOpacity: 0.2,
        strokeColor: '#FF2B85',
        strokeOpacity: 1,
        strokeWeight: 2,
        clickable: false,
        zIndex: 4,
      });
      overlays.push(polygon);
    });

    // 2. Kitchen marker (Macra Hot Pink)
    const kitchenMarker = new g.Marker({
      position: kitchenPos,
      map,
      title: kitchenName || 'Kitchen',
      zIndex: 20,
      icon: {
        path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z',
        fillColor: '#FF2B85',
        fillOpacity: 1,
        strokeColor: '#FFFFFF',
        strokeWeight: 2,
        scale: 1.75,
        anchor: new g.Point(12, 22),
      },
      label: {
        text: 'Kitchen',
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: '11px',
      },
    });
    overlays.push(kitchenMarker);

    // 3. Draw real two-wheeler route polylines + eligible/ineligible destination markers
    routes.forEach((r) => {
      const eligible = Boolean(r.eligible);
      const color = eligible ? '#16A34A' : '#DC2626';
      const distLabel = r.roadDistanceMeters != null ? formatRadius(r.roadDistanceMeters) : 'No route';
      const statusText = eligible ? 'Eligible' : (r.reason === 'NO_NAVIGABLE_ROUTE' ? 'No route' : 'Outside coverage');

      if (Array.isArray(r.polylinePoints) && r.polylinePoints.length > 1) {
        const path = r.polylinePoints.map((pt) => {
          const p = { lat: Number(pt.latitude), lng: Number(pt.longitude) };
          bounds.extend(p);
          return p;
        });

        const polyline = new g.Polyline({
          path,
          map,
          strokeColor: color,
          strokeOpacity: eligible ? 0.92 : 0.0,
          strokeWeight: eligible ? 4 : 3,
          icons: eligible
            ? undefined
            : [
                {
                  icon: {
                    path: 'M 0,-1 0,1',
                    strokeOpacity: 0.9,
                    strokeColor: color,
                    scale: 3,
                  },
                  offset: '0',
                  repeat: '12px',
                },
              ],
          zIndex: eligible ? 12 : 10,
        });
        overlays.push(polyline);
      }

      if (r.customerLocation?.latitude != null && r.customerLocation?.longitude != null) {
        const destPos = { lat: Number(r.customerLocation.latitude), lng: Number(r.customerLocation.longitude) };
        bounds.extend(destPos);

        const destMarker = new g.Marker({
          position: destPos,
          map,
          title: `${r.customerLocation.address || 'Test address'} — ${distLabel} · ${statusText}`,
          zIndex: eligible ? 18 : 16,
          icon: {
            path: g.SymbolPath.CIRCLE,
            fillColor: color,
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2.5,
            scale: 9,
          },
        });
        overlays.push(destMarker);

        const info = new g.InfoWindow({
          content: `<div style="font-family:Inter,system-ui,sans-serif;font-size:12px;line-height:1.35;color:#1F1F1F;padding:2px 4px;">
            <strong style="color:${color};">${distLabel} · ${statusText}</strong>
            ${r.durationSeconds ? `<div style="color:#4B5563;">Est. ${formatDuration(r.durationSeconds)} by two-wheeler</div>` : ''}
          </div>`,
          disableAutoPan: true,
        });
        info.open({ anchor: destMarker, map });
        overlays.push(info);
      }
    });

    if ((polygonPathsList.length > 0 || routes.length > 0) && !bounds.isEmpty()) {
      map.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
    } else {
      map.setCenter(kitchenPos);
      map.setZoom(14);
    }

    return () => {
      overlays.forEach((o) => {
        if (typeof o.close === 'function') o.close();
        if (typeof o.setMap === 'function') o.setMap(null);
      });
    };
  }, [map, center.latitude, center.longitude, kitchenName, routes, geojson]);

  return null;
}

/**
 * Interactive street map for road-based delivery coverage.
 * Renders real GeoJSON Polygon / MultiPolygon geometry from Valhalla (OSM) when available.
 * Never renders concentric circles or artificial polygons.
 */
export function CoveragePreview({
  center,
  kitchenName,
  routes = [],
  isochroneGeoJson = null,
  isochroneLoading = false,
  isochroneError = null,
  maxDistanceMeters,
  enabled = true,
  height = 360,
}) {
  const hasLocation = center && Number.isFinite(Number(center.latitude)) && Number.isFinite(Number(center.longitude));
  const mapCenter = useMemo(
    () => (hasLocation ? { lat: Number(center.latitude), lng: Number(center.longitude) } : null),
    [hasLocation, center?.latitude, center?.longitude]
  );
  const hasPolygon = useMemo(() => extractPolygonRings(isochroneGeoJson).length > 0, [isochroneGeoJson]);

  return (
    <figure style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div
        style={{
          width: '100%',
          height,
          borderRadius: 14,
          overflow: 'hidden',
          border: '1px solid var(--border)',
          background: 'var(--surface-alt)',
          position: 'relative',
          opacity: enabled ? 1 : 0.72,
        }}
        role="region"
        aria-label={`Interactive road-distance delivery coverage map for ${kitchenName || 'selected kitchen'}`}
      >
        {!hasLocation ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
            <MapPin size={28} />
            <strong style={{ color: 'var(--text-strong)', fontSize: 14 }}>No kitchen coordinates set</strong>
            <span style={{ fontSize: 13 }}>Add latitude and longitude for this kitchen to view the street map and test two-wheeler routes.</span>
          </div>
        ) : !GOOGLE_MAPS_KEY ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
            <MapPin size={28} color="#FF2B85" />
            <strong style={{ color: 'var(--text-strong)', fontSize: 14 }}>Interactive map key not configured</strong>
            <span style={{ fontSize: 13 }}>
              Set <code>EXPO_PUBLIC_GOOGLE_MAPS_API_KEY</code> to display the street map. You can still use <strong>Test an address</strong> below for authoritative backend route checks.
            </span>
          </div>
        ) : (
          <APIProvider apiKey={GOOGLE_MAPS_KEY}>
            <Map
              defaultCenter={mapCenter}
              defaultZoom={14}
              gestureHandling="greedy"
              disableDefaultUI={false}
              streetViewControl={false}
              mapTypeControl={false}
              style={{ width: '100%', height: '100%' }}
            >
              <CoverageMapOverlays
                center={center}
                kitchenName={kitchenName}
                routes={routes}
                geojson={isochroneGeoJson}
              />
            </Map>
          </APIProvider>
        )}

        {/* Status chip */}
        {hasLocation && (
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              background: 'rgba(255, 255, 255, 0.94)',
              backdropFilter: 'blur(6px)',
              border: '1px solid rgba(31, 31, 31, 0.1)',
              borderRadius: 999,
              padding: '5px 10px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11.5,
              fontWeight: 600,
              color: '#1F1F1F',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              pointerEvents: 'none',
            }}
          >
            {isochroneLoading ? (
              <Loader2 size={12} color="#FF2B85" className="spin" />
            ) : (
              <span style={{ width: 8, height: 8, borderRadius: 4, background: hasPolygon ? '#FF2B85' : '#94A3B8' }} />
            )}
            <span>
              {maxDistanceMeters ? `Max road limit: ${formatRadius(maxDistanceMeters)}` : 'Coverage limit not set'}
              {' · '}Two-wheeler
              {hasPolygon ? ' · OSM road polygon' : ''}
            </span>
          </div>
        )}
      </div>

      <figcaption style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: 12.5, color: 'var(--text-muted)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Info size={14} />
          {hasPolygon
            ? 'Approximate road-distance coverage (© OpenStreetMap contributors via Valhalla) — Google Maps TWO_WHEELER route check is authoritative.'
            : isochroneLoading
              ? 'Loading road-network coverage polygon from Valhalla...'
              : isochroneError
                ? `Approximate coverage polygon unavailable (${isochroneError}) — verify each address by road.`
                : 'Approximate coverage polygon unavailable (Valhalla isochrone service not deployed/configured) — verify each address by road.'}
        </span>
        {hasLocation && (
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${center.latitude},${center.longitude}`}
            target="_blank"
            rel="noreferrer"
            style={{ fontSize: 12.5, color: 'var(--pink-700, #C2005E)', fontWeight: 600 }}
          >
            Open in Google Maps
          </a>
        )}
      </figcaption>
    </figure>
  );
}
