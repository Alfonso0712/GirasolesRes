import React from 'react';
import {
  AlertCircle,
  MessageSquare,
  Copy,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import type { LineaBorrador } from '../../../types/pedido';

export interface PedidoLineaCardProps {
  linea: LineaBorrador;
  index: number;
  esMovil: boolean;
  errorLinea?: string;
  onAbrirNota: (linea: LineaBorrador) => void;
  onRepetirLinea: (index: number) => void;
  onDisminuirLinea: (index: number) => void;
  onQuitarLinea: (index: number) => void;
}

export const PedidoLineaCard: React.FC<PedidoLineaCardProps> = ({
  linea,
  index,
  errorLinea,
  onAbrirNota,
  onRepetirLinea,
  onDisminuirLinea,
  onQuitarLinea,
}) => {
  const tieneError = Boolean(errorLinea || linea.agotado);
  const btnSizeClass = 'min-h-[44px] min-w-[44px] w-11 h-11';

  return (
    <div
      key={`${linea.productoId || linea.menuCompletoId}-${linea.observacion}-${index}`}
      className={`py-3 transition-colors ${
        tieneError
          ? 'px-3 my-1.5 rounded-xl border bg-rose-50/70 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
          : ''
      }`}
    >
      {/* Fila 1: Cantidad × Nombre del plato a la izquierda y Subtotal a la derecha */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <span
            className="font-semibold text-sm text-ink block leading-snug"
            title={linea.nombre}
          >
            <span className="font-bold text-accent tabular-nums">{linea.cantidad} ×</span>{' '}
            <span>{linea.nombre}</span>
          </span>
          {linea.elecciones && linea.elecciones.length > 0 && (
            <span className="text-xs text-ink-muted italic block mt-0.5 font-sans line-clamp-2">
              {linea.elecciones.map((e) => e.productoNombre).join(' + ')}
              {linea.incluye ? ` (incluye ${linea.incluye})` : ''}
            </span>
          )}
          <span className="text-xs text-ink-muted tabular-nums whitespace-nowrap block mt-0.5">
            S/ {linea.precioUnitario.toFixed(2)} c/u
          </span>
        </div>
        <span className="font-semibold text-sm text-ink tabular-nums whitespace-nowrap shrink-0">
          S/ {linea.subtotal.toFixed(2)}
        </span>
      </div>

      {/* Alerta de plato agotado en vivo */}
      {tieneError && (
        <div className="mt-2 p-2 rounded-lg bg-rose-100/80 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-danger" aria-hidden="true" />
          <span>
            {errorLinea || 'Plato marcado como agotado.'}
          </span>
        </div>
      )}

      {/* Observación / Nota del plato */}
      {linea.observacion && (
        <div className="mt-2 text-xs text-notice-text bg-notice-bg px-2.5 py-1.5 rounded-lg border border-notice-border flex items-center justify-between gap-2">
          <div className="flex items-start gap-1.5 min-w-0">
            <MessageSquare className="w-3.5 h-3.5 shrink-0 mt-0.5 text-notice-text" aria-hidden="true" />
            <span className="font-medium break-words min-w-0">Nota: "{linea.observacion}"</span>
          </div>
          <button
            type="button"
            onClick={() => onAbrirNota(linea)}
            className="text-accent font-bold text-xs hover:underline shrink-0 cursor-pointer min-h-[44px] px-2 -my-1.5 inline-flex items-center"
            title="Editar nota del plato"
          >
            Editar
          </button>
        </div>
      )}

      {/* Controles de línea (objetivos táctiles >= 44 px) */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAbrirNota(linea)}
            title={
              linea.observacion
                ? `Editar observación: "${linea.observacion}"`
                : 'Agregar nota de preparación (máx 100 caracteres)'
            }
            className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border shadow-2xs ${
              linea.observacion
                ? 'bg-notice-bg border-notice-border text-notice-text hover:bg-amber-100'
                : 'bg-surface border-amber-300/80 text-accent hover:bg-amber-50 hover:border-accent'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{linea.observacion ? 'Editar Nota' : '+ Nota'}</span>
          </button>

          {linea.menuCompletoId && (
            <button
              type="button"
              onClick={() => onRepetirLinea(index)}
              disabled={linea.cantidad >= 20}
              title="Repetir esta misma combinación de menú completo"
              className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-accent border border-amber-200 flex items-center gap-1 transition-colors cursor-pointer shadow-2xs font-sans disabled:opacity-40"
            >
              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Repetir</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-surface border border-neutral-200 rounded-xl shadow-2xs overflow-hidden">
            <button
              type="button"
              onClick={() => onDisminuirLinea(index)}
              className={`${btnSizeClass} flex items-center justify-center text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer active:scale-95 motion-reduce:active:scale-100`}
              aria-label="Restar una unidad"
              title="Restar una unidad"
            >
              <Minus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            </button>
            <span className="min-w-7 px-1 text-center text-xs font-bold text-ink tabular-nums select-none">
              {linea.cantidad}
            </span>
            <button
              type="button"
              onClick={() => onRepetirLinea(index)}
              disabled={linea.cantidad >= 20}
              className={`${btnSizeClass} flex items-center justify-center text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-30 transition-colors cursor-pointer active:scale-95 motion-reduce:active:scale-100`}
              aria-label="Sumar una unidad"
              title="Sumar una unidad"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onQuitarLinea(index)}
            className={`${btnSizeClass} rounded-xl border border-neutral-200 bg-surface text-neutral-500 hover:text-danger hover:bg-rose-50 hover:border-rose-200 flex items-center justify-center transition-colors cursor-pointer shadow-2xs`}
            title="Quitar línea del pedido"
            aria-label="Quitar línea"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
