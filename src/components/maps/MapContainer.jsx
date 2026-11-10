import React, { useState } from 'react';
import styles from './MapContainer.module.css';
import { MapPin, Navigation, Compass, Layers } from 'lucide-react';

/**
 * Standard Resilient Map Component with Simulated Visualization Fallback
 * @param {Object} props
 * @param {Array<{ id: string, lat: number, lng: number, title: string, color?: string, subtitle?: string }>} [props.markers=[]]
 * @param {Function} [props.onMarkerClick]
 * @param {string} [props.title='Simulated Telemetry Map']
 * @param {number} [props.height=480]
 * @param {Array<{ label: string, color: string }>} [props.legend=[]]
 */
export function MapContainer({
  markers = [],
  onMarkerClick,
  title = 'Simulated Telemetry Map',
  height = 480,
  legend = [],
}) {
  const [activeMarker, setActiveMarker] = useState(null);

  // Normalize markers to percentage coordinates inside the container
  const getCoordinates = (marker, index) => {
    // If marker has explicit simulated x/y percentage, use it
    if (marker.x !== undefined && marker.y !== undefined) {
      return { left: `${marker.x}%`, top: `${marker.y}%` };
    }

    // Otherwise spread deterministically based on index/id
    const offsets = [
      { left: '25%', top: '35%' },
      { left: '42%', top: '55%' },
      { left: '60%', top: '30%' },
      { left: '72%', top: '65%' },
      { left: '35%', top: '75%' },
      { left: '50%', top: '40%' },
      { left: '80%', top: '25%' },
      { left: '18%', top: '60%' },
    ];
    return offsets[index % offsets.length];
  };

  return (
    <div className={styles.mapWrapper} style={{ height }}>
      <div className={styles.simulatedCanvas}>
        <div className={styles.gridLines} />

        {/* Map Header Overlay */}
        <div className={styles.mapHeaderOverlay}>
          <Compass size={16} color="var(--pink-500, #FF2B85)" />
          <span>{title} (Simulated GPS)</span>
        </div>

        {/* Markers */}
        {markers.map((marker, index) => {
          const coords = getCoordinates(marker, index);
          const pinColor = marker.color || 'var(--pink-500, #FF2B85)';
          const isSelected = activeMarker?.id === marker.id;

          return (
            <div
              key={marker.id || index}
              className={styles.marker}
              style={{ ...coords, zIndex: isSelected ? 30 : 10 }}
              onClick={() => {
                setActiveMarker(marker);
                if (onMarkerClick) onMarkerClick(marker);
              }}
              title={`${marker.title}${marker.subtitle ? ` - ${marker.subtitle}` : ''}`}
            >
              <div
                className={styles.markerPin}
                style={{ backgroundColor: pinColor }}
              >
                <MapPin size={16} />
              </div>
              <div
                className={styles.markerPulse}
                style={{ backgroundColor: pinColor }}
              />
            </div>
          );
        })}

        {/* Map Legend */}
        {legend.length > 0 && (
          <div className={styles.legend}>
            <div style={{ fontWeight: 600, color: 'var(--text-strong, #1F1A1D)', marginBottom: 2 }}>
              Map Legend
            </div>
            {legend.map((item) => (
              <div key={item.label} className={styles.legendItem}>
                <div className={styles.legendColor} style={{ backgroundColor: item.color }} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

