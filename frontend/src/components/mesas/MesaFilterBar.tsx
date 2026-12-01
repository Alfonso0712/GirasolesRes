import React, { useEffect, useRef } from 'react';
import { Check, Filter, Eye, EyeOff, Search, UserCheck, X } from 'lucide-react';
import type { FiltroEstadoMesa, ResumenMesas } from '../../types/mesa';
import { esElementoEditable } from '../../utils/keyboardShortcuts';

interface MesaFilterBarProps {
  filtroEstado: FiltroEstadoMesa;
  onFiltroEstadoChange: (estado: FiltroEstadoMesa) => void;
  resumen?: ResumenMesas;
  busqueda?: string;
  onBusquedaChange?: (valor: string) => void;
  esMozo?: boolean;
  mostrarMisMesas?: boolean;
  soloMisMesas?: boolean;
  onSoloMisMesasChange?: (soloMias: boolean) => void;
  cantidadMisMesas?: number;
  zonasDisponibles?: string[];
  filtroZona?: string;
  onFiltroZonaChange?: (zona: string) => void;
  esAdmin: boolean;
  mostrarInactivas: boolean;
  onMostrarInactivasChange: (mostrar: boolean) => void;
}

export const MesaFilterBar: React.FC<MesaFilterBarProps> = ({
  filtroEstado,
  onFiltroEstadoChange,
  resumen,
  busqueda = '',
  onBusquedaChange,
  esMozo = false,
  mostrarMisMesas = false,
  soloMisMesas = false,
  onSoloMisMesasChange,
  cantidadMisMesas = 0,
  zonasDisponibles = [],
  filtroZona = 'todas',
  onFiltroZonaChange,
  esAdmin,
  mostrarInactivas,
  onMostrarInactivasChange
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!onBusquedaChange) return;
    const handleSlashFocus = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
      if (esElementoEditable(event.target)) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    };

    window.addEventListener('keydown', handleSlashFocus);
    return () => window.removeEventListener('keydown', handleSlashFocus);
  }, [onBusquedaChange]);

  const estados: FiltroEstadoMesa[] = ['todas', 'libre', 'ocupada'];
  const labels: Record<FiltroEstadoMesa, string> = {
    todas: 'Todas',
    libre: 'Libres',
    ocupada: 'Ocupadas'
  };

  const conteos: Record<FiltroEstadoMesa, number | undefined> = {
    todas: resumen?.total,
    libre: resumen?.libres,
    ocupada: resumen?.ocupadas
  };

  return (
    <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 bg-surface p-3.5 sm:p-4 rounded-2xl border border-neutral-200/80 shadow-2xs">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-ink-muted flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5" aria-hidden="true" />
          Estado:
        </span>

        {estados.map((estado) => {
          const activo = filtroEstado === estado;
          const conteo = conteos[estado];
          return (
            <button
              key={estado}
              type="button"
              aria-pressed={activo}
              onClick={() => onFiltroEstadoChange(estado)}
              className={`px-3.5 py-2 rounded-full text-xs transition-colors cursor-pointer min-h-[44px] inline-flex items-center gap-1.5 tabular-nums ${
                activo
                  ? 'bg-ink-fill text-white font-bold border-2 border-ink-fill shadow-2xs'
                  : 'bg-surface text-ink-muted font-medium border border-neutral-200 hover:bg-neutral-100 hover:text-ink'
              }`}
            >
              {activo && <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />}
              <span>{conteo !== undefined ? `${labels[estado]} ${conteo}` : labels[estado]}</span>
            </button>
          );
        })}

        {/* P30: Filtro "Mis mesas" solo para rol Mozo y cuando las mesas traen mozoId (P29) */}
        {esMozo && mostrarMisMesas && onSoloMisMesasChange && (
          <button
            type="button"
            aria-pressed={soloMisMesas}
            onClick={() => onSoloMisMesasChange(!soloMisMesas)}
            className={`ml-1 px-3.5 py-2 rounded-full text-xs transition-colors cursor-pointer min-h-[44px] inline-flex items-center gap-1.5 tabular-nums ${
              soloMisMesas
                ? 'bg-primary text-white border-2 border-primary font-bold shadow-2xs'
                : 'bg-surface text-ink-muted border border-neutral-200 font-medium hover:bg-neutral-100 hover:text-ink'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Mis mesas {cantidadMisMesas}</span>
            {soloMisMesas && <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto sm:justify-end">
        {/* P30: Campo de búsqueda por nombre de mesa con role="search" y limpieza con Escape */}
        {onBusquedaChange && (
          <div role="search" className="relative flex-1 sm:flex-none sm:w-56">
            <label htmlFor="buscar-mesa-nombre" className="sr-only">
              Buscar mesa por nombre
            </label>
            <Search
              className="w-4 h-4 text-ink-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="buscar-mesa-nombre"
              type="search"
              value={busqueda}
              onChange={(e) => onBusquedaChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && busqueda) {
                  e.preventDefault();
                  onBusquedaChange('');
                }
              }}
              placeholder="Buscar mesa…"
              className="w-full pl-9 pr-11 py-2 min-h-[44px] rounded-xl border border-neutral-200 bg-canvas text-xs text-ink placeholder:text-ink-muted focus:outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
            />
            {!busqueda && (
              <kbd
                aria-hidden="true"
                className="hidden sm:inline-block pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-surface border border-line text-xs font-mono text-ink-muted"
              >
                /
              </kbd>
            )}
            {busqueda && (
              <button
                type="button"
                onClick={() => onBusquedaChange('')}
                aria-label="Limpiar búsqueda de mesa"
                title="Limpiar búsqueda (Esc)"
                className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-neutral-200/70 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* P32: Filtro por zona (solo visible cuando existen mesas con zona definida) */}
        {zonasDisponibles.length > 0 && onFiltroZonaChange && (
          <div className="flex items-center gap-1.5">
            <label htmlFor="filtro-zona-mesas" className="text-xs font-semibold text-ink-muted">
              Zona:
            </label>
            <select
              id="filtro-zona-mesas"
              value={filtroZona}
              onChange={(e) => onFiltroZonaChange(e.target.value)}
              className="px-3 py-2 min-h-[44px] rounded-xl border border-neutral-200 bg-canvas text-xs text-ink font-medium focus:outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20 cursor-pointer"
            >
              <option value="todas">Todas las zonas</option>
              {zonasDisponibles.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Interruptor "Mostrar inactivas" (Solo Administrador, RF-18) */}
        {esAdmin && (
          <label className="flex items-center gap-2 min-h-[44px] cursor-pointer select-none text-xs text-ink font-medium shrink-0">
            <input
              type="checkbox"
              checked={mostrarInactivas}
              onChange={(e) => onMostrarInactivasChange(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                mostrarInactivas ? 'bg-primary' : 'bg-neutral-200'
              }`}
            >
              <span
                className={`bg-surface w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  mostrarInactivas ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>
            <span className="flex items-center gap-1 text-ink-muted">
              {mostrarInactivas ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-neutral-500" />}
              Mostrar inactivas
            </span>
          </label>
        )}
      </div>
    </div>
  );
};
