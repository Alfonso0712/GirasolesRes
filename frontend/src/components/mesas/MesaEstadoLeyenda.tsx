import React from 'react';
import { MESA_ESTADOS_VISUALES } from './MesaCard';

export const MesaEstadoLeyenda: React.FC = () => {
  return (
    <div
      role="region"
      aria-label="Leyenda de estados de mesa"
      className="flex flex-wrap items-center gap-2 mb-4 pb-3 border-b border-neutral-200/70"
    >
      <span className="text-xs font-semibold text-ink-muted mr-1">Estados:</span>
      <ul className="flex flex-wrap items-center gap-2">
        {MESA_ESTADOS_VISUALES.map(({ key, label, badgeClass, indicadorClass, Icono }) => (
          <li key={key}>
            <span
              className={`px-2.5 py-1 text-xs font-semibold rounded-full border inline-flex items-center gap-1.5 ${badgeClass}`}
            >
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full shrink-0 ${indicadorClass}`}
              />
              <Icono className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MesaEstadoLeyenda;
