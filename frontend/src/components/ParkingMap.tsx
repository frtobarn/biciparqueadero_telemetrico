import { useEffect, useRef, useState } from 'react';
import Map, { Marker, NavigationControl, Popup, type MapRef } from 'react-map-gl/maplibre';
import type { StyleSpecification } from 'maplibre-gl';
import type { ParkingLotView } from '../api/parking.ts';
import 'maplibre-gl/dist/maplibre-gl.css';

interface ParkingMapProps {
  lots: ParkingLotView[];
}

const cartoStyle = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';
const openStreetMapStyle: StyleSpecification = {
  version: 8,
  sources: {
    'openstreetmap': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; OpenStreetMap contributors',
      maxzoom: 19,
    },
  },
  layers: [
    {
      id: 'openstreetmap',
      type: 'raster',
      source: 'openstreetmap',
    },
  ],
};

function statusLabel(lot: ParkingLotView): string {
  switch (lot.availabilityStatus) {
    case 'AVAILABLE':
      return `Disponibles: ${lot.availableSpots}`;
    case 'FULL':
      return 'Lleno (100%)';
    case 'READ_ERROR':
      return 'Sincronización interrumpida / Estado por confirmar';
    case 'DISABLED':
      return 'Deshabilitado';
  }
}

function formatUpdatedAt(value: string): string {
  return new Date(value).toLocaleString('es-CO');
}

export function ParkingMap({ lots }: ParkingMapProps) {
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapStyle, setMapStyle] = useState<string | StyleSpecification>(cartoStyle);
  const mapRef = useRef<MapRef>(null);
  const selectedLot = lots.find((lot) => lot.lotId === selectedLotId);
  const locationKey = lots
    .map((lot) => `${lot.lotId}:${lot.location.latitude}:${lot.location.longitude}`)
    .join('|');
  const center = lots.length > 0
    ? {
      longitude: lots.reduce((sum, lot) => sum + lot.location.longitude, 0) / lots.length,
      latitude: lots.reduce((sum, lot) => sum + lot.location.latitude, 0) / lots.length,
    }
    : { longitude: -74.0835, latitude: 4.6376 };

  useEffect(() => {
    if (!mapLoaded || lots.length === 0) return;

    const longitudes = lots.map((lot) => lot.location.longitude);
    const latitudes = lots.map((lot) => lot.location.latitude);
    const bounds: [[number, number], [number, number]] = [
      [Math.min(...longitudes), Math.min(...latitudes)],
      [Math.max(...longitudes), Math.max(...latitudes)],
    ];
    mapRef.current?.fitBounds(bounds, { padding: 48, maxZoom: 16, duration: 0 });
  }, [locationKey, mapLoaded]);

  return (
    <div className="parking-map" aria-label="Mapa de disponibilidad">
      <Map
        ref={mapRef}
        onLoad={() => setMapLoaded(true)}
        onError={() => setMapStyle((currentStyle) =>
          currentStyle === cartoStyle ? openStreetMapStyle : currentStyle
        )}
        initialViewState={{ ...center, zoom: 16 }}
        mapStyle={mapStyle}
        reuseMaps
      >
        <NavigationControl position="top-right" />
        {lots.map((lot) => (
          <Marker
            key={lot.lotId}
            longitude={lot.location.longitude}
            latitude={lot.location.latitude}
            anchor="bottom"
          >
            <button
              type="button"
              className={`parking-map__marker parking-map__marker--${lot.availabilityStatus.toLowerCase()}`}
              aria-label={`${lot.name}: ${statusLabel(lot)}`}
              aria-pressed={selectedLotId === lot.lotId}
              onClick={() => setSelectedLotId(lot.lotId)}
            >
              <span>{lot.availableSpots}</span>
            </button>
          </Marker>
        ))}
        {selectedLot && (
          <Popup
            longitude={selectedLot.location.longitude}
            latitude={selectedLot.location.latitude}
            anchor="top"
            offset={12}
            closeOnClick={false}
            onClose={() => setSelectedLotId(null)}
          >
            <div className="parking-map__popup">
              <strong>{selectedLot.name}</strong>
              <span>{statusLabel(selectedLot)}</span>
              <span>Cupos: {selectedLot.availableSpots} / {selectedLot.maxCapacity}</span>
              <span>Última actualización: {formatUpdatedAt(selectedLot.lastUpdatedAt)}</span>
            </div>
          </Popup>
        )}
      </Map>
      {lots.length === 0 && (
        <p className="parking-map__empty">No hay biciparqueaderos para mostrar.</p>
      )}
    </div>
  );
}
