import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';

interface PedidosToastProps {
  mensaje: string | null;
  tipo?: 'success' | 'error';
  onClose: () => void;
}

export const PedidosToast: React.FC<PedidosToastProps> = ({
  mensaje,
  tipo = 'success',
  onClose,
}) => {
  if (!mensaje) return null;

  const esError = tipo === 'error';

  return (
    <div
      role={esError ? 'alert' : 'status'}
      aria-live={esError ? 'assertive' : 'polite'}
      className={
        esError
          ? 'fixed bottom-6 right-6 z-50 bg-alert-error-bg text-alert-error-text px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-alert-error-border animate-in slide-in-from-bottom-4 fade-in duration-200 max-w-md'
          : 'fixed bottom-6 right-6 z-50 bg-[#1B4332] text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-500/40 animate-in slide-in-from-bottom-4 fade-in duration-200'
      }
    >
      {esError ? (
        <div className="w-6 h-6 rounded-full bg-rose-200/70 flex items-center justify-center text-alert-error-icon shrink-0">
          <AlertTriangle className="w-4 h-4 stroke-[2.5]" />
        </div>
      ) : (
        <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-300 shrink-0">
          <Check className="w-4 h-4 stroke-[3]" />
        </div>
      )}
      <span className="text-xs font-semibold tracking-wide">{mensaje}</span>
      <button
        type="button"
        onClick={onClose}
        className={
          esError
            ? 'ml-2 text-alert-error-text hover:opacity-75 text-base leading-none min-h-[44px] min-w-[44px] inline-flex items-center justify-center cursor-pointer shrink-0'
            : 'ml-3 text-neutral-300 hover:text-white text-base leading-none min-h-[44px] min-w-[44px] inline-flex items-center justify-center cursor-pointer shrink-0'
        }
        aria-label="Cerrar notificación"
        title="Cerrar notificación"
      >
        ×
      </button>
    </div>
  );
};
