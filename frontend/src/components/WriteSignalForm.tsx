interface WriteSignalFormProps {
  note: string;
  busy: boolean;
  onNoteChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClear: () => void;
}

// Formulario para escribir una señal manual y para borrar todas las señales
// (demuestra la escritura/borrado contra la API en el walking skeleton).
export function WriteSignalForm({
  note,
  busy,
  onNoteChange,
  onSubmit,
  onClear,
}: WriteSignalFormProps) {
  return (
    <section className="panel">
      <h2>Escribir en la base de datos</h2>
      <form className="write-form" onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="Nota / estado a guardar…"
          value={note}
          maxLength={120}
          onChange={(e) => onNoteChange(e.target.value)}
          disabled={busy}
        />
        <button type="submit" disabled={busy || !note.trim()}>
          Guardar
        </button>
        <button type="button" className="danger" onClick={onClear} disabled={busy}>
          Borrar señales
        </button>
      </form>
    </section>
  );
}
