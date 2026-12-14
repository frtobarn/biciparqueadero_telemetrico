import { useEffect, useState } from 'react';
import {
  fetchParkingLots,
  type AvailabilityMapView,
  type ParkingLotView,
} from '../api/parking.ts';
import { ParkingMap } from './ParkingMap.tsx';

function lotStatus(lot: ParkingLotView): string {
  switch (lot.availabilityStatus) {
    case 'AVAILABLE':
      return `Disponibles: ${lot.availableSpots}`;
    case 'FULL':
      return 'Lleno (100%)';
    case 'READ_ERROR':
      return 'Sincronización interrumpida / Estado por confirmar';
    case 'DISABLED':
      return 'Deshabilitado';
    default:
      return 'Estado desconocido';
  }
}

export function ParkingAvailabilityView() {
  const [availability, setAvailability] = useState<AvailabilityMapView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function refresh() {
      try {
        const result = await fetchParkingLots();
        if (!active) return;
        setAvailability(result);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Error desconocido al consultar cupos.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void refresh();
    const intervalId = window.setInterval(() => void refresh(), 3000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <section className="panel" aria-live="polite">
      <h1>Disponibilidad de cupos</h1>

      {loading && <p>Consultando disponibilidad…</p>}
      {error && <p className="error">No se pudo actualizar: {error}</p>}

      {availability && (
        <>
          <p>
            <strong>{availability.count}</strong> lote{availability.count === 1 ? '' : 's'} encontrado{availability.count === 1 ? '' : 's'}
          </p>

          <h2 className="parking-map-heading">Mapa</h2>
          <ParkingMap lots={availability.lots} />

          <div>
            {availability.lots.map((lot) => (
              <article
                key={lot.lotId}
                className="panel"
                style={{ marginBottom: '0.75rem', borderLeft: `6px solid ${lot.availabilityStatus === 'AVAILABLE' ? '#2e8b57' : lot.availabilityStatus === 'FULL' ? '#c0392b' : '#d68910'}` }}
              >
                <h2>{lot.name}</h2>
                <p>{lotStatus(lot)}</p>
                <p>Cupos: {lot.availableSpots} / {lot.maxCapacity}</p>
                {lot.availabilityStatus === 'READ_ERROR' && (
                  <p>Última actualización válida: {new Date(lot.lastUpdatedAt).toLocaleString('es-CO')}</p>
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
