import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Plus, Minus, Ban } from 'lucide-react';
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
      className={`p-3.5 rounded-xl border transition-colors flex items-start gap-3 relative ${
        esAgotado
          ? 'bg-neutral-100/70 border-neutral-300/80 select-none'
          : cantEnBorrador > 0
          ? 'bg-amber-50/40 border-accent ring-1 ring-inset ring-accent/30'
          : 'bg-surface border-neutral-200 hover:border-neutral-300'
      }`}
    >
      {/* Bloque izquierdo: miniatura de 80 px (foto o ícono de categoría en surface-warm) */}
      {imagenUrl ? (
        <img
          src={resolveApiUrl(imagenUrl)}
          alt={nombre}
          loading="lazy"
          decoding="async"
          className="w-20 h-20 rounded-xl object-cover border border-neutral-200 shrink-0"
        />
      ) : (
        <div
          aria-hidden="true"
          className="w-20 h-20 rounded-xl bg-surface-warm border border-neutral-200/80 text-accent flex items-center justify-center shrink-0"
        >
          <IconoCategoriaRespaldo className="w-7 h-7" aria-hidden="true" />
        </div>
      )}

      {/* Bloque central: nombre, categoría opcional, descripción y etiquetas */}
      <div className="min-w-0 flex-1 flex flex-col justify-center">
        <Tooltip content={esTruncado ? nombre : null}>
          <h4
            ref={titleRef}
            tabIndex={esTruncado ? 0 : undefined}
            className="font-sans text-base font-semibold text-ink leading-snug line-clamp-2 break-words min-w-0"
          >
            {nombre}
          </h4>
        </Tooltip>

        {mostrarCategoria && categoria && (
          <span className="block text-xs text-ink-muted mt-0.5">
            {formatCategoriaLabel(categoria)}
          </span>
        )}
        {renderInfoOpcional()}
      </div>

      {/* Bloque derecho: precio alineado con el nombre y controles/estado */}
      <div className="flex flex-col items-end justify-between gap-2.5 shrink-0 self-stretch">
        <span
          className={`font-sans text-base font-semibold tabular-nums whitespace-nowrap leading-snug ${
            esAgotado ? 'text-ink-muted' : 'text-accent'
          }`}
        >
          S/ {precio.toFixed(2)}
        </span>

        {esAgotado ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300 shrink-0">
            <Ban className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Agotado</span>
          </span>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0">
            {cantEnBorrador > 0 && onDisminuir && (
              <button
                type="button"
                onClick={onDisminuir}
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-neutral-300 bg-surface hover:bg-neutral-50 text-neutral-700 flex items-center justify-center transition-colors cursor-pointer"
                aria-label={`Disminuir ${nombre}`}
                title="Disminuir cantidad"
              >
                <Minus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              </button>
            )}

            {cantEnBorrador > 0 && (
              <span
                aria-label={`${cantEnBorrador} en el pedido`}
                className="min-w-7 px-1.5 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center tabular-nums"
              >
                {cantEnBorrador}
              </span>
            )}

            <button
              type="button"
              onClick={onAgregar}
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition-colors bg-primary hover:bg-primary-hover text-white cursor-pointer"
              aria-label={`Agregar ${nombre}`}
              title="Agregar plato al pedido"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductoCard;
