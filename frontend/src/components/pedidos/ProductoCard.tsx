import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Plus, Minus } from 'lucide-react';
import { Tooltip } from '../ui';
import { formatCategoriaLabel } from '../../utils/formatCategory';
import { obtenerIconoCategoria } from '../../config/categoriaIconos';
import { obtenerConfigEtiqueta } from '../../config/productoEtiquetas';
import { resolveApiUrl } from '../../services/apiClient';

export interface ProductoCardProps {
  id: string;
  nombre: string;
  categoria?: string;
  mostrarCategoria?: boolean;
  precio: number;
  cantEnBorrador: number;
  esAgotado?: boolean;
  imagenUrl?: string | null;
  descripcion?: string | null;
  etiquetas?: string[] | null;
  onAgregar: () => void;
  onDisminuir?: () => void;
}

export const ProductoCard: React.FC<ProductoCardProps> = ({
  nombre,
  categoria,
  mostrarCategoria = false,
  precio,
  cantEnBorrador,
  esAgotado = false,
  imagenUrl,
  descripcion,
  etiquetas,
  onAgregar,
  onDisminuir,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [esTruncado, setEsTruncado] = useState(false);

  const verificarTruncado = useCallback(() => {
    const el = titleRef.current;
    if (!el) return;
    setEsTruncado(el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1);
  }, []);

  useEffect(() => {
    verificarTruncado();
    const el = titleRef.current;
    if (!el) return;
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => verificarTruncado())
        : null;
    observer?.observe(el);
    window.addEventListener('resize', verificarTruncado, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', verificarTruncado);
    };
  }, [nombre, verificarTruncado]);

  const IconoCategoriaRespaldo = obtenerIconoCategoria(categoria);
  const etiquetasValidas = (etiquetas ?? [])
    .map((idEtq) => obtenerConfigEtiqueta(idEtq))
    .filter((cfg): cfg is NonNullable<typeof cfg> => Boolean(cfg));

  const renderInfoOpcional = () => (
    <>
      {descripcion && descripcion.trim() !== '' && (
        <p
          className="text-xs text-ink-muted truncate mt-1"
          title={descripcion}
        >
          {descripcion}
        </p>
      )}
      {etiquetasValidas.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1.5">
          {etiquetasValidas.map((etq) => {
            const IconoEtq = etq.icon;
            return (
              <span
                key={etq.id}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${
                  etq.esAdvertenciaAlergeno
                    ? 'bg-warning-bg text-warning-text border-warning-border'
                    : 'bg-neutral-100 text-ink-muted border-neutral-200'
                }`}
              >
                <IconoEtq className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{etq.label}</span>
              </span>
            );
          })}
        </div>
      )}
    </>
  );

  return (
    <div
      className={`p-3.5 rounded-xl border transition-colors flex flex-col justify-between relative ${
        esAgotado
          ? 'bg-neutral-100/70 border-neutral-300/80 text-neutral-500 select-none opacity-65'
          : cantEnBorrador > 0
          ? 'bg-amber-50/40 border-accent ring-1 ring-inset ring-accent/30'
          : 'bg-surface border-neutral-200 hover:border-neutral-300'
      }`}
    >
      {cantEnBorrador > 0 && !esAgotado && (
        <span className="absolute top-2 right-2 bg-primary text-white text-xs font-bold min-w-6 h-6 px-1.5 rounded-full flex items-center justify-center z-10 tabular-nums pointer-events-none">
          {cantEnBorrador}
        </span>
      )}

      {imagenUrl ? (
        <div className="flex items-start gap-3">
          <img
            src={resolveApiUrl(imagenUrl)}
            alt={nombre}
            loading="lazy"
            decoding="async"
            className="w-16 h-16 rounded-lg object-cover border border-neutral-200 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className={`flex items-start justify-between gap-2 ${!esAgotado ? 'pr-7' : ''}`}>
              <Tooltip content={esTruncado ? nombre : null}>
                <h4
                  ref={titleRef}
                  tabIndex={esTruncado ? 0 : undefined}
                  className="font-sans text-base font-semibold text-ink leading-snug line-clamp-2 break-words min-w-0 flex-1"
                >
                  {nombre}
                </h4>
              </Tooltip>
              {esAgotado && (
                <span className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-300 shadow-2xs">
                  Agotado
                </span>
              )}
            </div>

            {mostrarCategoria && categoria && (
              <span className="block text-xs text-ink-muted mt-0.5">
                {formatCategoriaLabel(categoria)}
              </span>
            )}
            {renderInfoOpcional()}
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-2.5">
          <div
            aria-hidden="true"
            className="w-9 h-9 rounded-lg bg-amber-50/70 border border-amber-200/60 text-accent flex items-center justify-center shrink-0 mt-0.5"
          >
            <IconoCategoriaRespaldo className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className={`flex items-start justify-between gap-2 ${!esAgotado ? 'pr-7' : ''}`}>
              <Tooltip content={esTruncado ? nombre : null}>
                <h4
                  ref={titleRef}
                  tabIndex={esTruncado ? 0 : undefined}
                  className="font-sans text-base font-semibold text-ink leading-snug line-clamp-2 break-words min-w-0 flex-1"
                >
                  {nombre}
                </h4>
              </Tooltip>
              {esAgotado && (
                <span className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-300 shadow-2xs">
                  Agotado
                </span>
              )}
            </div>

            {mostrarCategoria && categoria && (
              <span className="block text-xs text-ink-muted mt-0.5">
                {formatCategoriaLabel(categoria)}
              </span>
            )}
            {renderInfoOpcional()}
          </div>
        </div>
      )}

      <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
        <span className="font-sans text-base font-bold text-accent tabular-nums whitespace-nowrap shrink-0">
          S/ {precio.toFixed(2)}
        </span>

        <div className="flex items-center gap-1.5 shrink-0 h-9">
          {cantEnBorrador > 0 && onDisminuir && (
            <button
              type="button"
              onClick={onDisminuir}
              className="w-9 h-9 rounded-lg border border-neutral-300 bg-surface hover:bg-neutral-50 text-neutral-700 flex items-center justify-center transition-colors cursor-pointer"
              aria-label={`Disminuir ${nombre}`}
              title="Disminuir cantidad"
            >
              <Minus className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}

          <button
            type="button"
            onClick={onAgregar}
            disabled={esAgotado}
            aria-disabled={esAgotado}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
              esAgotado
                ? 'bg-neutral-200 text-neutral-500 border border-neutral-300 cursor-not-allowed opacity-60'
                : 'bg-primary hover:bg-primary-hover text-white cursor-pointer'
            }`}
            aria-label={`Agregar ${nombre}`}
            title={esAgotado ? 'Plato agotado - No disponible' : 'Agregar plato al pedido'}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductoCard;
