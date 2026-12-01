import React from 'react';
import { Check } from 'lucide-react';
import type { TipoComprobante } from '../../../types/cobro';

export interface CobroTipoComprobanteSelectorProps {
  tipoComprobante: TipoComprobante;
  setTipoComprobante: (tipo: TipoComprobante) => void;
}

export const CobroTipoComprobanteSelector: React.FC<CobroTipoComprobanteSelectorProps> = ({
  tipoComprobante,
  setTipoComprobante,
}) => {
  return (
    <div>
      <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
        Tipo de Comprobante
      </label>
      <div className="p-1 rounded-xl bg-neutral-100/80 border border-neutral-200 grid grid-cols-3 gap-1">
        <button
          type="button"
          aria-pressed={tipoComprobante === 'Ticket'}
          onClick={() => setTipoComprobante('Ticket')}
          className={`min-h-[44px] px-2 py-1.5 rounded-lg text-center text-xs transition-all cursor-pointer flex flex-col items-center justify-center ${
            tipoComprobante === 'Ticket'
              ? 'bg-surface text-ink border-2 border-ink-fill font-bold shadow-2xs'
              : 'border border-transparent hover:bg-surface/70 text-neutral-700 font-medium'
          }`}
        >
          <div className="inline-flex items-center gap-1">
            {tipoComprobante === 'Ticket' && (
              <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
            )}
            <span>Ticket</span>
          </div>
          <div className="text-xs opacity-75 font-normal">Sin validez fiscal</div>
        </button>

        <button
          type="button"
          aria-pressed={tipoComprobante === 'Boleta'}
          onClick={() => setTipoComprobante('Boleta')}
          className={`min-h-[44px] px-2 py-1.5 rounded-lg text-center text-xs transition-all cursor-pointer flex flex-col items-center justify-center ${
            tipoComprobante === 'Boleta'
              ? 'bg-amber-50/80 text-ink border-2 border-accent font-bold shadow-2xs'
              : 'border border-transparent hover:bg-surface/70 text-neutral-700 font-medium'
          }`}
        >
          <div className="inline-flex items-center gap-1">
            {tipoComprobante === 'Boleta' && (
              <Check className="w-3.5 h-3.5 shrink-0 text-accent stroke-[2.5]" aria-hidden="true" />
            )}
            <span>Boleta</span>
          </div>
          <div className="text-xs opacity-75 font-normal">Persona Natural</div>
        </button>

        <button
          type="button"
          aria-pressed={tipoComprobante === 'Factura'}
          onClick={() => setTipoComprobante('Factura')}
          className={`min-h-[44px] px-2 py-1.5 rounded-lg text-center text-xs transition-all cursor-pointer flex flex-col items-center justify-center ${
            tipoComprobante === 'Factura'
              ? 'bg-info-bg text-[#1E3A8A] border-2 border-[#1E3A8A] font-bold shadow-2xs'
              : 'border border-transparent hover:bg-surface/70 text-neutral-700 font-medium'
          }`}
        >
          <div className="inline-flex items-center gap-1">
            {tipoComprobante === 'Factura' && (
              <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
            )}
            <span>Factura</span>
          </div>
          <div className="text-xs opacity-75 font-normal">Con RUC (Empresa)</div>
        </button>
      </div>
    </div>
  );
};
