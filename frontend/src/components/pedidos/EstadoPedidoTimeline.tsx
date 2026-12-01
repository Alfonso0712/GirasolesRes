import React from 'react';
import { Clock, Flame, CheckCircle2, Receipt, Ban, Check, type LucideIcon } from 'lucide-react';
import { StatusBadge } from '../ui';

export interface EstadoPedidoTimelineProps {
  estado: string;
  horaRegistro?: string | null;
  compact?: boolean;
  mostrarBadge?: boolean;
  className?: string;
}

interface PasoEstado {
  clave: 'pendiente' | 'en_preparacion' | 'listo' | 'pagado' | 'anulado';
  etiqueta: string;
  icono: LucideIcon;
}

const PASOS_FLUJO_NORMAL: PasoEstado[] = [
  { clave: 'pendiente', etiqueta: 'Pendiente', icono: Clock },
  { clave: 'en_preparacion', etiqueta: 'En preparación', icono: Flame },
  { clave: 'listo', etiqueta: 'Listo', icono: CheckCircle2 },
  { clave: 'pagado', etiqueta: 'Pagado', icono: Receipt },
];

const PASOS_ANULADO: PasoEstado[] = [
  { clave: 'pendiente', etiqueta: 'Pendiente', icono: Clock },
  { clave: 'anulado', etiqueta: 'Anulado', icono: Ban },
];

function normalizarClaveEstado(estado: string): PasoEstado['clave'] {
  const limpio = (estado || '').trim().toLowerCase();
  if (limpio.includes('anulado')) return 'anulado';
  if (limpio.includes('pagado')) return 'pagado';
  if (limpio.includes('listo')) return 'listo';
  if (limpio.includes('preparacion') || limpio.includes('preparación')) return 'en_preparacion';
  return 'pendiente';
}

function etiquetaCanonica(clave: PasoEstado['clave']): string {
  switch (clave) {
    case 'en_preparacion':
      return 'En preparación';
    case 'listo':
      return 'Listo';
    case 'pagado':
      return 'Pagado';
    case 'anulado':
      return 'Anulado';
    default:
      return 'Pendiente';
  }
}

export const EstadoPedidoTimeline: React.FC<EstadoPedidoTimelineProps> = ({
  estado,
  horaRegistro,
  compact = false,
  mostrarBadge = true,
  className = '',
}) => {
  const claveActual = normalizarClaveEstado(estado);
  const esAnulado = claveActual === 'anulado';
  const pasos = esAnulado ? PASOS_ANULADO : PASOS_FLUJO_NORMAL;
  const indiceActual = pasos.findIndex((p) => p.clave === claveActual);

  if (compact) {
    return (
      <div className={`space-y-1.5 ${className}`}>
        {mostrarBadge && <StatusBadge status={etiquetaCanonica(claveActual)} />}
        <ol
          aria-label="Seguimiento del estado del pedido"
          className="flex items-center gap-1 flex-wrap"
        >
          {pasos.map((paso, idx) => {
            const completado = idx < indiceActual;
            const actual = idx === indiceActual;
            const Icono = completado ? Check : paso.icono;

            return (
              <li
                key={paso.clave}
                aria-current={actual ? 'step' : undefined}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs border ${
                  actual
                    ? esAnulado
                      ? 'bg-rose-50 text-rose-900 border-rose-400 font-bold ring-1 ring-rose-300'
                      : 'bg-amber-50 text-ink border-accent font-bold ring-1 ring-accent/30'
                    : completado
                    ? 'bg-emerald-50/70 text-emerald-800 border-emerald-300 font-medium'
                    : 'bg-neutral-50 text-neutral-500 border-dashed border-neutral-300 font-normal'
                }`}
              >
                <Icono className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{paso.etiqueta}</span>
                {actual && <span className="sr-only">(estado actual)</span>}
                {completado && <span className="sr-only">(completado)</span>}
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  return (
    <section
      aria-label="Avance del pedido"
      className={`rounded-xl border border-neutral-200 bg-canvas/60 p-4 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
          Estado del pedido
        </h4>
        {mostrarBadge && <StatusBadge status={etiquetaCanonica(claveActual)} />}
      </div>

      <ol
        aria-label="Seguimiento del estado del pedido"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
      >
        {pasos.map((paso, idx) => {
          const completado = idx < indiceActual;
          const actual = idx === indiceActual;
          const Icono = completado ? Check : paso.icono;
          const mostrarHora = paso.clave === 'pendiente' && Boolean(horaRegistro);

          return (
            <li
              key={paso.clave}
              aria-current={actual ? 'step' : undefined}
              className={`rounded-xl p-2.5 border flex flex-col justify-between gap-1.5 transition-colors ${
                actual
                  ? esAnulado
                    ? 'bg-rose-50 border-2 border-rose-500 text-rose-950 shadow-2xs'
                    : 'bg-surface border-2 border-accent text-ink shadow-2xs'
                  : completado
                  ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950'
                  : 'bg-surface/60 border-dashed border-neutral-300 text-neutral-500'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 ${
                    actual
                      ? esAnulado
                        ? 'bg-rose-600 text-white'
                        : 'bg-accent text-white'
                      : completado
                      ? 'bg-emerald-600 text-white'
                      : 'bg-neutral-200 text-neutral-600'
                  }`}
                  aria-hidden="true"
                >
                  <Icono className="w-3.5 h-3.5" />
                </span>

                {actual && (
                  <span
                    className={`text-xs font-bold px-1.5 py-0.5 rounded-md border ${
                      esAnulado
                        ? 'bg-rose-100 text-rose-900 border-rose-300'
                        : 'bg-amber-100 text-amber-950 border-amber-300'
                    }`}
                  >
                    Actual
                  </span>
                )}
                {completado && (
                  <span className="text-xs font-semibold text-emerald-800">
                    Listo
                  </span>
                )}
              </div>

              <div>
                <p className={`text-xs leading-snug ${actual ? 'font-bold' : 'font-semibold'}`}>
                  {paso.etiqueta}
                </p>
                {mostrarHora && (
                  <p className="text-xs text-ink-muted tabular-nums mt-0.5">
                    {horaRegistro}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default EstadoPedidoTimeline;
