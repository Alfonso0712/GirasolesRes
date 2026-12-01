import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { SolesIcon } from '../../ui/SolesIcon';

export interface CobroEfectivoSectionProps {
  total: number;
  montoRecibidoStr: string;
  setMontoRecibidoStr: (val: string) => void;
  loading: boolean;
  onQuickAmount: (val: number) => void;
  montoRecibido: number;
  vuelto: number;
  faltante: number;
}

export const CobroEfectivoSection: React.FC<CobroEfectivoSectionProps> = ({
  total,
  montoRecibidoStr,
  setMontoRecibidoStr,
  loading,
  onQuickAmount,
  montoRecibido,
  vuelto,
  faltante,
}) => {
  return (
    <div className="space-y-3 pt-0.5 animate-in fade-in duration-150 motion-reduce:animate-none">
      <div>
        <label
          htmlFor="monto-recibido-input"
          className="block text-xs font-semibold text-ink mb-1"
        >
          Monto Recibido del Cliente (S/) <span className="text-accent">*</span>
        </label>
        <div className="relative">
          <span
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-neutral-500 pointer-events-none"
          >
            S/
          </span>
          <input
            id="monto-recibido-input"
            type="number"
            inputMode="decimal"
            enterKeyHint="done"
            step="0.10"
            min="0"
            max="9999.99"
            value={montoRecibidoStr}
            onChange={(e) => setMontoRecibidoStr(e.target.value)}
            onFocus={(e) => e.target.select()}
            autoFocus
            disabled={loading}
            className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 focus:outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20 text-ink text-xl sm:text-2xl font-bold font-sans tabular-nums"
            placeholder="0.00"
          />
        </div>
      </div>

      {/* Botones de sugerencia rápida (44 px mínimo) */}
      <div className="space-y-1.5">
        <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider block">
          Acceso rápido:
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onQuickAmount(total)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-neutral-200 bg-surface hover:bg-neutral-50 text-xs font-semibold font-sans tabular-nums text-neutral-700 shadow-2xs transition-colors cursor-pointer"
          >
            Exacto (S/ {total.toFixed(2)})
          </button>
          {[20, 50, 100].map((b) => (
            <button
              key={b}
              type="button"
              disabled={b < total}
              onClick={() => onQuickAmount(b)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold font-sans tabular-nums transition-colors cursor-pointer ${
                b < total
                  ? 'border-neutral-100 bg-neutral-100/50 text-neutral-500 cursor-not-allowed'
                  : 'border-neutral-200 bg-surface hover:bg-neutral-50 text-neutral-700 shadow-2xs'
              }`}
            >
              S/ {b}
            </button>
          ))}
        </div>
      </div>

      {/* Resumen de Vuelto */}
      <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
            <SolesIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Vuelto a entregar</span>
          </span>
          <div
            className={`text-3xl font-bold font-sans tabular-nums tracking-tight leading-none mt-1 ${
              montoRecibido < total ? 'text-danger' : 'text-emerald-700'
            }`}
          >
            S/ {vuelto.toFixed(2)}
          </div>
        </div>
        {montoRecibido < total && (
          <span className="text-xs text-danger font-semibold inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 shrink-0 tabular-nums">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Faltan S/ {faltante.toFixed(2)}</span>
          </span>
        )}
        {montoRecibido >= total && (
          <span className="text-xs text-emerald-700 font-semibold inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 shrink-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Pago cubierto</span>
          </span>
        )}
      </div>
    </div>
  );
};
