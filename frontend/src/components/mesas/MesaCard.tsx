import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Power,
  PowerOff,
  Edit2,
  PlusCircle,
  ShoppingBag,
  User
} from 'lucide-react';
import { SolesIcon } from '../ui/SolesIcon';
import { UMBRAL_MESA_DEMORA_MIN } from '../../config/mesasConfig';
import { formatDecimal } from '../../utils/formatters';
import type { MesaItem } from '../../types/mesa';

export type EstadoVisualMesaKey = 'libre' | 'ocupada' | 'inactiva';

export interface EstadoVisualMesaConfig {
  key: EstadoVisualMesaKey;
  label: string;
  cardClass: string;
  badgeClass: string;
  indicadorClass: string;
  Icono: typeof CheckCircle2;
}

export const MESA_ESTADOS_VISUALES: readonly EstadoVisualMesaConfig[] = [
  {
    key: 'libre',
    label: 'Libre',
    cardClass:
      'bg-emerald-50/40 border-emerald-200/90 border-l-4 border-l-emerald-500 text-emerald-950 shadow-2xs hover:border-emerald-400 hover:shadow-md',
    badgeClass: 'bg-emerald-100/80 text-emerald-800 border-emerald-200',
    indicadorClass: 'bg-emerald-500',
    Icono: CheckCircle2,
  },
  {
    key: 'ocupada',
    label: 'Ocupada',
    cardClass:
      'bg-amber-50/40 border-amber-200/90 border-l-4 border-l-amber-500 text-amber-950 shadow-2xs hover:border-amber-400 hover:shadow-md',
    badgeClass: 'bg-amber-100/80 text-accent border-amber-200',
    indicadorClass: 'bg-amber-500',
    Icono: Clock,
  },
  {
    key: 'inactiva',
    label: 'Inactiva',
    cardClass:
      'bg-neutral-100/70 border-neutral-200/80 border-l-4 border-l-neutral-400 text-neutral-500 opacity-80',
    badgeClass: 'bg-neutral-200/60 text-neutral-500 border-neutral-300',
    indicadorClass: 'bg-neutral-400',
    Icono: PowerOff,
  },
] as const;

const MESA_ESTADOS_MAP: Record<EstadoVisualMesaKey, EstadoVisualMesaConfig> = {
  libre: MESA_ESTADOS_VISUALES[0],
  ocupada: MESA_ESTADOS_VISUALES[1],
  inactiva: MESA_ESTADOS_VISUALES[2],
};

interface MesaCardProps {
  mesa: MesaItem;
  esAdmin: boolean;
  esMozo: boolean;
  esCajero: boolean;
  segundosTranscurridos?: number;
  isHighlighted?: boolean;
  atenuadaPorOtroMozo?: boolean;
  onEditar?: (mesa: MesaItem, e?: React.MouseEvent) => void;
  onCambiarEstado?: (mesa: MesaItem, accion: 'activar' | 'desactivar', e?: React.MouseEvent) => void;
  onAccionRol?: (mesa: MesaItem, accion: string) => void;
}

function calcularMinutosOcupacion(ocupadaDesde?: string | null): number | null {
  if (!ocupadaDesde) return null;
  const ts = Date.parse(ocupadaDesde);
  if (Number.isNaN(ts)) return null;
  return Math.max(0, Math.floor((Date.now() - ts) / 60000));
}

function formatearTiempoOcupacion(ocupadaDesde?: string | null, compacto = false): string | null {
  const mins = calcularMinutosOcupacion(ocupadaDesde);
  if (mins === null) return null;
  if (compacto) {
    if (mins < 60) return `Hace ${mins} min`;
    const horas = Math.floor(mins / 60);
    const resto = mins % 60;
    return resto > 0 ? `Hace ${horas} h ${resto} min` : `Hace ${horas} h`;
  }
  if (mins === 1) return 'hace 1 minuto';
  if (mins < 60) return `hace ${mins} minutos`;
  const horas = Math.floor(mins / 60);
  const resto = mins % 60;
  return resto > 0 ? `hace ${horas} h ${resto} min` : `hace ${horas} h`;
}

export const MesaCard: React.FC<MesaCardProps> = ({
  mesa,
  esAdmin,
  esMozo,
  esCajero,
  segundosTranscurridos: _segundosTranscurridos,
  isHighlighted = false,
  atenuadaPorOtroMozo = false,
  onEditar,
  onCambiarEstado,
  onAccionRol
}) => {
  const esLibre = mesa.ocupacion === 'Libre';
  const esOcupada = mesa.ocupacion === 'Ocupada';
  const esInactiva = !mesa.activa;

  // RV-58: Colorimetría semántica e icono diferenciado según Design System
  const estadoVisual = esInactiva
    ? MESA_ESTADOS_MAP.inactiva
    : esLibre
    ? MESA_ESTADOS_MAP.libre
    : esOcupada
    ? MESA_ESTADOS_MAP.ocupada
    : null;

  const estiloCard =
    estadoVisual?.cardClass ??
    'bg-surface border-neutral-200/90 border-l-4 border-l-neutral-400 text-neutral-800 shadow-2xs hover:shadow-md';
  const badgeColor =
    estadoVisual?.badgeClass ?? 'bg-neutral-100 text-neutral-600 border-neutral-200';
  const IconoEstado = estadoVisual?.Icono ?? CheckCircle2;

  // Resaltado temporal post-mutación (Shneiderman 3)
  const claseResaltado = isHighlighted
    ? 'ring-2 ring-accent ring-offset-2 scale-[1.02] motion-reduce:scale-100 transition-transform duration-300 motion-reduce:transition-none'
    : 'transition-all duration-200';

  const handleClickCard = () => {
    if (esInactiva) return;

    if (esMozo || esAdmin) {
      if (esLibre) onAccionRol?.(mesa, 'REGISTRAR PEDIDO');
      else if (esOcupada) onAccionRol?.(mesa, 'OPCIONES_MESA_OCUPADA');
    } else if (esCajero && esOcupada) {
      onAccionRol?.(mesa, 'COBRAR');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClickCard();
    }
  };

  const estadoLabel = esInactiva ? 'Inactiva' : mesa.ocupacion;
  const minutosOcupacion =
    !esInactiva && esOcupada ? calcularMinutosOcupacion(mesa.ocupadaDesde) : null;
  const tiempoOcupacionTexto =
    !esInactiva && esOcupada ? formatearTiempoOcupacion(mesa.ocupadaDesde) : null;
  const tiempoOcupacionVisible =
    !esInactiva && esOcupada ? formatearTiempoOcupacion(mesa.ocupadaDesde, true) : null;
  const superaDemora =
    minutosOcupacion !== null && minutosOcupacion > UMBRAL_MESA_DEMORA_MIN;
  const tieneTotalConsumo =
    mesa.totalConsumo !== null && mesa.totalConsumo !== undefined;
  const tieneMozoNombre = Boolean(mesa.mozoNombre && mesa.mozoNombre.trim() !== '');
  const tieneDatosOcupacion =
    !esInactiva &&
    esOcupada &&
    (Boolean(tiempoOcupacionVisible) || tieneMozoNombre || tieneTotalConsumo);
  const ariaLabelTarjeta = tiempoOcupacionTexto
    ? `${mesa.nombre}, ${estadoLabel}, ${tiempoOcupacionTexto}`
    : `${mesa.nombre}, ${estadoLabel}`;

  return (
    <div
      role="group"
      aria-label={ariaLabelTarjeta}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`rounded-2xl border p-3.5 sm:p-4 flex flex-col justify-between min-h-[140px] h-auto relative select-none ${estiloCard} ${claseResaltado} ${
        atenuadaPorOtroMozo ? 'opacity-70' : ''
      }`}
    >
      {/* Encabezado de la Tarjeta con Flexbox Limpio (Título + Badge a la izquierda, Acciones Admin a la derecha) */}
      <div className="flex justify-between items-start gap-2 mb-2">
        <div className="flex flex-col gap-1.5 min-w-0">
          <h3
            className="font-sans font-bold text-lg sm:text-xl text-ink tabular-nums break-words leading-tight line-clamp-2"
            title={mesa.nombre}
          >
            {mesa.nombre}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border shadow-2xs inline-flex items-center gap-1 w-fit ${badgeColor}`}
            >
              <IconoEstado className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{esInactiva ? 'Inactiva' : mesa.ocupacion}</span>
            </span>
          </div>
        </div>

        {/* Acciones Administrativas en la cabecera (Editar y Desactivar/Activar) */}
        {esAdmin && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEditar?.(mesa, e);
              }}
              title={`Editar ${mesa.nombre}`}
              aria-label={`Editar ${mesa.nombre}`}
              className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-lg border border-neutral-200 bg-surface hover:bg-neutral-100 text-neutral-600 shadow-2xs inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5 text-neutral-600" aria-hidden="true" />
            </button>

            <button
              type="button"
              disabled={mesa.activa && esOcupada}
              onClick={(e) => {
                e.stopPropagation();
                if (mesa.activa && esOcupada) return;
                onCambiarEstado?.(mesa, mesa.activa ? 'desactivar' : 'activar', e);
              }}
              title={
                !mesa.activa
                  ? `Activar ${mesa.nombre}`
                  : esOcupada
                  ? 'No se puede desactivar una mesa ocupada'
                  : `Desactivar ${mesa.nombre}`
              }
              aria-label={
                !mesa.activa
                  ? `Activar ${mesa.nombre}`
                  : esOcupada
                  ? 'No se puede desactivar una mesa ocupada'
                  : `Desactivar ${mesa.nombre}`
              }
              className={`min-w-[44px] min-h-[44px] w-11 h-11 rounded-lg border shadow-2xs inline-flex items-center justify-center transition-colors ${
                !mesa.activa
                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200 cursor-pointer'
                  : esOcupada
                  ? 'bg-neutral-100 border-neutral-200 text-neutral-500 cursor-not-allowed opacity-60'
                  : 'bg-amber-50 hover:bg-amber-100 text-accent border-amber-200 cursor-pointer'
              }`}
            >
              {mesa.activa ? <PowerOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Power className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
          </div>
        )}
      </div>

      {/* Descripción o detalle de ocupación */}
      {tieneDatosOcupacion ? (
        <div className="text-xs text-ink-muted font-sans space-y-1.5 mb-2.5 w-full">
          {tiempoOcupacionVisible && (
            <div className="flex items-center gap-1.5 font-medium text-ink tabular-nums">
              <Clock className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
              <span>{tiempoOcupacionVisible}</span>
            </div>
          )}
          {superaDemora && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-warning-bg text-warning-text border border-warning-border w-fit">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Más de {UMBRAL_MESA_DEMORA_MIN} min</span>
            </div>
          )}
          {tieneMozoNombre && (
            <div className="flex items-center gap-1.5 min-w-0" title={`Atiende: ${mesa.mozoNombre}`}>
              <User className="w-3.5 h-3.5 text-ink-muted shrink-0" aria-hidden="true" />
              <p className="truncate">
                Atiende: <span className="font-medium text-ink">{mesa.mozoNombre}</span>
              </p>
            </div>
          )}
          {tieneTotalConsumo && (
            <div className="flex items-center gap-1.5 font-semibold text-ink tabular-nums">
              <SolesIcon className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
              <span>{formatDecimal(mesa.totalConsumo)}</span>
            </div>
          )}
        </div>
      ) : (
        <p
          className="text-xs sm:text-sm text-ink-muted font-sans break-words line-clamp-2 mb-2 w-full"
          title={esInactiva ? 'No disponible en salón' : esLibre ? 'Lista para comensales' : 'Con pedido en curso'}
        >
          {esInactiva ? 'No disponible en salón' : esLibre ? 'Lista para comensales' : 'Con pedido en curso'}
        </p>
      )}

      {/* Contenido / Botones de Acción según Rol */}
      <div className="pt-2 border-t border-neutral-200/50 flex items-center justify-between gap-2 mt-auto">
        {/* Acciones de Mozo y Administrador */}
        {(esMozo || esAdmin) && (
          <div className="w-full">
            {esInactiva ? (
              <div className="w-full h-8 flex items-center justify-center text-xs text-neutral-500 font-medium">
                Mesa inactiva
              </div>
            ) : esLibre ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAccionRol?.(mesa, 'REGISTRAR PEDIDO');
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold bg-primary hover:bg-primary-hover text-white flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Registrar pedido</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAccionRol?.(mesa, 'AGREGAR PRODUCTOS');
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Agregar productos</span>
              </button>
            )}
          </div>
        )}

        {/* Acciones de Cajero */}
        {esCajero && !esInactiva && (
          <div className="w-full">
            {esOcupada ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAccionRol?.(mesa, 'COBRAR');
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold bg-ink-fill hover:bg-sidebar text-white flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <SolesIcon className="w-4 h-4" />
                <span>Cobrar mesa</span>
              </button>
            ) : (
              <div className="w-full py-2 text-center text-xs text-neutral-500 font-medium">
                Sin consumo activo
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

