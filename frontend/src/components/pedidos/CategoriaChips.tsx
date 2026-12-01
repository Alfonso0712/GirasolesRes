import React, { useRef, useState, useEffect, useCallback } from 'react';
import { formatCategoriaLabel } from '../../utils/formatCategory';
import { obtenerIconoCategoria } from '../../config/categoriaIconos';

export interface CategoriaChipsProps {
  categorias: string[];
  categoriaActiva: string;
  categoriaVisible?: string;
  onSelectCategoria: (categoria: string) => void;
  sticky?: boolean;
}

export const CategoriaChips: React.FC<CategoriaChipsProps> = ({
  categorias,
  categoriaActiva,
  categoriaVisible,
  onSelectCategoria,
  sticky = true,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [hayMasDerecha, setHayMasDerecha] = useState(false);

  const categoriaResaltada = categoriaVisible ?? categoriaActiva;

  const actualizarEstadoScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const puedeDesplazarDerecha = el.scrollWidth - el.scrollLeft - el.clientWidth > 2;
    setHayMasDerecha(puedeDesplazarDerecha);
  }, []);

  useEffect(() => {
    actualizarEstadoScroll();
    const el = scrollRef.current;
    if (!el) return;

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => actualizarEstadoScroll())
        : null;
    observer?.observe(el);
    window.addEventListener('resize', actualizarEstadoScroll, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', actualizarEstadoScroll);
    };
  }, [categorias, actualizarEstadoScroll]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (categorias.length === 0) return;
    let nextIndex: number | null = null;

    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % categorias.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + categorias.length) % categorias.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = categorias.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      chipRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <nav
      aria-label="Categorías del catálogo"
      className={
        sticky
          ? 'sticky top-0 z-20 bg-surface pt-1 pb-1.5 mb-3 border-b border-line-soft/80 shrink-0'
          : 'relative shrink-0 mb-3'
      }
    >
      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={actualizarEstadoScroll}
          className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scroll-thin"
        >
          {categorias.map((cat, idx) => {
            const activa = categoriaResaltada === cat;
            const IconoCat = obtenerIconoCategoria(cat);
            return (
              <button
                key={cat}
                ref={(el) => {
                  chipRefs.current[idx] = el;
                }}
                type="button"
                aria-current={activa ? 'true' : undefined}
                onClick={() => onSelectCategoria(cat)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`px-3.5 py-2 min-h-[44px] rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-all cursor-pointer inline-flex items-center gap-1.5 focus:outline-hidden focus:ring-2 focus:ring-accent/40 ${
                  activa
                    ? 'bg-sidebar text-white shadow-xs'
                    : 'bg-neutral-100 hover:bg-neutral-200 text-ink-muted hover:text-ink'
                }`}
              >
                <IconoCat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{formatCategoriaLabel(cat)}</span>
              </button>
            );
          })}
        </div>

        {hayMasDerecha && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-1.5 right-0 w-10 bg-gradient-to-l from-surface via-surface/80 to-transparent"
          />
        )}
      </div>
    </nav>
  );
};

export default CategoriaChips;
