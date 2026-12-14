import { useEffect, useState } from 'react';
import {
  fetchParkingLots,
  type AvailabilityMapView,
  type ParkingLotView,
} from '../api/parking.ts';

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

          <div aria-label="Mapa de disponibilidad" style={{ border: '1px solid #d9deea', borderRadius: '10px', padding: '1rem', marginBottom: '1rem' }}>
            <strong>Mapa</strong>
            {availability.lots.map((lot) => (
              <span
                key={`map-${lot.lotId}`}
                title={`${lot.name}: ${lotStatus(lot)} (${lot.location.latitude}, ${lot.location.longitude})`}
                style={{ display: 'inline-block', margin: '0.5rem', padding: '0.5rem', border: '1px solid #cdd3e0', borderRadius: '8px' }}
              >
                {lot.name} · {lot.location.latitude.toFixed(5)}, {lot.location.longitude.toFixed(5)}
              </span>
            ))}
          </div>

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
                  <p>Última actualización válida: {new Date(lot.lastUpdatedAt).toLocaleString()}</p>
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
