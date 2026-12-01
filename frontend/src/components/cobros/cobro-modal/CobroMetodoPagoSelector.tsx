import React from 'react';
import { Check, Smartphone } from 'lucide-react';
import { SolesIcon } from '../../ui/SolesIcon';

export interface CobroMetodoPagoSelectorProps {
  metodo: 'efectivo' | 'yape';
  setMetodo: (metodo: 'efectivo' | 'yape') => void;
}

export const CobroMetodoPagoSelector: React.FC<CobroMetodoPagoSelectorProps> = ({
  metodo,
  setMetodo,
}) => {
  return (
    <div>
      <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
        Seleccione Medio de Pago
      </label>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          aria-pressed={metodo === 'efectivo'}
          onClick={() => setMetodo('efectivo')}
          className={`min-h-[56px] px-3.5 py-3 rounded-xl flex items-center justify-center gap-2.5 text-sm transition-all cursor-pointer ${
            metodo === 'efectivo'
              ? 'border-2 border-accent bg-amber-50/70 text-ink font-bold shadow-xs'
              : 'border border-neutral-200 bg-surface hover:bg-neutral-50 text-neutral-700 font-semibold'
          }`}
          title="Seleccionar pago en Efectivo (F2)"
        >
          <SolesIcon
            className={`w-6 h-6 shrink-0 ${metodo === 'efectivo' ? 'text-accent' : ''}`}
            aria-hidden="true"
          />
          <span>Efectivo</span>
          {metodo === 'efectivo' && (
            <Check className="w-4 h-4 shrink-0 text-accent stroke-[2.5]" aria-hidden="true" />
          )}
          <kbd
            className={`hidden sm:inline-block ml-0.5 px-1.5 py-0.5 text-xs font-mono rounded border ${
              metodo === 'efectivo'
                ? 'bg-surface text-accent border-amber-300'
                : 'bg-neutral-100 text-neutral-600 border-neutral-300'
            }`}
          >
            F2
          </kbd>
        </button>

        <button
          type="button"
          aria-pressed={metodo === 'yape'}
          onClick={() => setMetodo('yape')}
          className={`min-h-[56px] px-3.5 py-3 rounded-xl flex items-center justify-center gap-2.5 text-sm transition-all cursor-pointer ${
            metodo === 'yape'
              ? 'border-2 border-[#732282] bg-role-cocinero-bg text-[#732282] font-bold shadow-xs'
              : 'border border-neutral-200 bg-surface hover:bg-neutral-50 text-neutral-700 font-semibold'
          }`}
          title="Seleccionar pago con Yape / QR (F4)"
        >
          <Smartphone className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>Yape / QR</span>
          {metodo === 'yape' && (
            <Check className="w-4 h-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
          )}
          <kbd
            className={`hidden sm:inline-block ml-0.5 px-1.5 py-0.5 text-xs font-mono rounded border ${
              metodo === 'yape'
                ? 'bg-surface text-[#732282] border-role-cocinero-border'
                : 'bg-neutral-100 text-neutral-600 border-neutral-300'
            }`}
          >
            F4
          </kbd>
        </button>
      </div>
    </div>
  );
};
