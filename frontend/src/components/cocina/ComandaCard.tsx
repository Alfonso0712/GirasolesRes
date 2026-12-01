import React from 'react';
import {
  Clock,
  Flame,
  RotateCw,
  Check,
  ChefHat,
  AlertTriangle,
  Utensils,
  ShoppingBag,
  MessageSquare,
} from 'lucide-react';
import type { ComandaKdsItem } from '../../types/comanda';
import { formatMinutosEspera, formatHoraLlegada } from '../../utils/formatters';

export interface ComandaCardProps {
  comanda: ComandaKdsItem;
  esNueva?: boolean;
  estaProcesando?: boolean;
  tipoZona: 'pendiente' | 'en_preparacion';
  onAccionPrincipal: (comanda: ComandaKdsItem) => void;
}

export const ComandaCard: React.FC<ComandaCardProps> = ({
  comanda: c,
  esNueva = false,
  estaProcesando = false,
  tipoZona,
  onAccionPrincipal,
}) => {
  const esMesa = c.tipo === 'Mesa';
  const IconoDestino = esMesa ? Utensils : ShoppingBag;
  const destino = esMesa
    ? c.mesa || 'Mesa'
    : `Para llevar${c.referencia ? ` (${c.referencia})` : ''}`;

  const esPendiente = tipoZona === 'pendiente';

  const claseTarjeta = esPendiente
    ? esNueva
      ? 'bg-surface border-emerald-500 ring-4 ring-emerald-300/40 animate-pulse motion-reduce:animate-none'
      : c.esDemora
      ? 'bg-surface border-rose-400 ring-2 ring-rose-200'
      : 'bg-surface border-neutral-200/90'
    : c.esDemora
    ? 'bg-blue-50/40 border-rose-400 ring-2 ring-rose-200'
    : 'bg-blue-50/40 border-blue-200';

  const claseFranjaCabecera = c.esDemora
    ? 'bg-rose-50 border-b border-rose-300'
    : esPendiente && esNueva
    ? 'bg-emerald-50 border-b border-emerald-200'
    : esPendiente
    ? 'bg-amber-50/70 border-b border-amber-200'
    : 'bg-blue-100/60 border-b border-blue-200';

  const claseTiempo = c.esDemora
    ? 'text-rose-700'
    : esPendiente && esNueva
    ? 'text-emerald-800'
    : esPendiente
    ? 'text-amber-950'
    : 'text-blue-950';

  return (
    <article
      key={c.id}
      className={`w-full rounded-3xl border shadow-sm transition-all flex flex-col justify-between overflow-hidden ${claseTarjeta}`}
    >
      <div>
        {/* Franja de cabecera según demora y estado */}
        <div className={`px-5 py-4 sm:px-6 flex items-start justify-between gap-3 ${claseFranjaCabecera}`}>
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-2xl sm:text-3xl font-bold font-sans tabular-nums leading-none ${
                  esPendiente ? 'text-neutral-900' : 'text-blue-950'
                }`}
              >
                N.º {c.pedidoNumero}
              </span>

              {esPendiente && esNueva && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white uppercase tracking-wider animate-pulse motion-reduce:animate-none">
                  NUEVA
                </span>
              )}

              {!esPendiente && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white uppercase inline-flex items-center gap-1">
                  <ChefHat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>En cocina</span>
                </span>
              )}

              {c.etiqueta && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-white uppercase">
                  {c.etiqueta}
                </span>
              )}
            </div>

            <div
              className={`inline-flex items-center gap-1.5 font-bold text-base ${
                esPendiente ? 'text-accent' : 'text-blue-900'
              }`}
            >
              <IconoDestino className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="break-words">{destino}</span>
            </div>
          </div>

          {/* Tiempo de espera grande + indicador escrito de Demora */}
          <div className="text-right shrink-0 flex flex-col items-end gap-1">
            <div
              className={`text-xl sm:text-2xl font-bold tabular-nums leading-none flex items-center justify-end gap-1.5 ${claseTiempo}`}
            >
              <Clock className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{formatMinutosEspera(c.minutosEspera)}</span>
            </div>

            {c.esDemora && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white uppercase tracking-wider inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Demora</span>
              </span>
            )}
          </div>
        </div>

        {/* Cuerpo de la comanda: platos y notas especiales */}
        <div className="px-5 pt-4 pb-3 sm:px-6 space-y-4">
          <ul className="space-y-3">
            {c.lineas.map((l, idx) => (
              <li
                key={`${c.id}-${l.producto}-${idx}`}
                className="flex items-start gap-3 text-neutral-900"
              >
                <span
                  className={`w-9 h-9 rounded-xl text-white font-bold text-base tabular-nums flex items-center justify-center shrink-0 shadow-2xs ${
                    esPendiente ? 'bg-fill-strong' : 'bg-[#1E3A8A]'
                  }`}
                >
                  {l.cantidad}
                </span>
                <div className="flex-1 min-w-0 pt-0.5">
                  <span className="font-bold text-lg leading-snug block break-words">
                    {l.producto}
                  </span>
                  {l.observacion && (
                    <div className="mt-1.5 px-3 py-2 rounded-xl bg-notice-bg border-2 border-notice-border text-notice-text font-bold text-sm sm:text-base flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="break-words">Obs: {l.observacion}</span>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {/* Metadatos secundarios discretos */}
          <div className="pt-2.5 border-t border-neutral-200/70 flex items-center justify-between gap-2 text-xs text-ink-muted">
            <span className="truncate">Por: {c.registradoPor}</span>
            <span className="tabular-nums shrink-0">{formatHoraLlegada(c.horaLlegada)}</span>
          </div>
        </div>
      </div>

      {/* Botón Grande de Acción Principal (RV-93: >= 56px de alto) */}
      <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1">
        {esPendiente ? (
          <button
            type="button"
            onClick={() => onAccionPrincipal(c)}
            disabled={estaProcesando}
            className="w-full min-h-[56px] h-14 rounded-2xl bg-primary hover:bg-primary-hover active:scale-[0.99] motion-reduce:active:scale-100 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
            title={`Iniciar preparación del pedido N.º ${c.pedidoNumero}`}
          >
            {estaProcesando ? (
              <>
                <RotateCw className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Actualizando…</span>
              </>
            ) : (
              <>
                <Flame className="w-5 h-5" aria-hidden="true" />
                <span>INICIAR PREPARACIÓN</span>
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onAccionPrincipal(c)}
            disabled={estaProcesando}
            className="w-full min-h-[56px] h-14 rounded-2xl bg-[#1B4332] hover:bg-[#143326] active:scale-[0.99] motion-reduce:active:scale-100 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
            title={`Marcar pedido N.º ${c.pedidoNumero} como listo`}
          >
            {estaProcesando ? (
              <>
                <RotateCw className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Actualizando…</span>
              </>
            ) : (
              <>
                <Check className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
                <span>MARCAR COMO LISTA</span>
              </>
            )}
          </button>
        )}
      </div>
    </article>
  );
};

export default ComandaCard;
