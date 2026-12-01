import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import {
  Utensils,
  Search,
  X,
  RotateCcw,
  AlertCircle,
  WifiOff,
  Check,
  CheckCircle2,
  Ban,
  Info,
} from 'lucide-react';
import type { ProductoCartaPublica } from '../../services/landingService';
import { resolveApiUrl } from '../../services/apiClient';
import type { MenuDiaResponse } from '../../types/menuDia';
import { formatCategoriaLabel } from '../../utils/formatCategory';
import { obtenerIconoCategoria } from '../../config/categoriaIconos';
import { obtenerConfigEtiqueta } from '../../config/productoEtiquetas';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const CATEGORIAS_FILTRO = [
  { id: 'Todas', label: 'Todos los platos' },
  { id: 'Desayuno', label: 'Desayunos' },
  { id: 'Almuerzo', label: 'Almuerzos & Extras' },
  { id: 'PlatosExtras', label: 'Platos a la Carta' },
  { id: 'Combinados', label: 'Combinados' },
  { id: 'Bebidas', label: 'Bebidas & Jarras' },
];

export interface LandingCartaSectionProps {
  productos: ProductoCartaPublica[];
  productosFiltrados: ProductoCartaPublica[];
  productosAgotadosSet: Set<string>;
  categoriaSeleccionada: string;
  setCategoriaSeleccionada: (cat: string) => void;
  busqueda: string;
  setBusqueda: (q: string) => void;
  cargando: boolean;
  errorBackend: boolean;
  menuDia: MenuDiaResponse | null;
  onCargarDatos: () => void;
}

function resolverCategoriaIdItem(item: ProductoCartaPublica): string {
  const cat = (item.categoria || '').trim().toLowerCase();
  const rol = (item.rol || '').trim().toLowerCase();
  if (cat === 'desayuno' || rol.includes('desayuno')) return 'Desayuno';
  if (cat === 'almuerzo' || rol === 'entrada' || rol === 'segundo' || rol === 'sopa') return 'Almuerzo';
  if (cat === 'platosextras' || cat === 'platos extras') return 'PlatosExtras';
  if (cat === 'combinados') return 'Combinados';
  if (cat === 'bebidas') return 'Bebidas';
  return 'PlatosExtras';
}

export const LandingCartaSection: React.FC<LandingCartaSectionProps> = ({
  productos,
  productosFiltrados,
  productosAgotadosSet,
  categoriaSeleccionada,
  setCategoriaSeleccionada,
  busqueda,
  setBusqueda,
  cargando,
  errorBackend,
  menuDia,
  onCargarDatos,
}) => {
  const { reducedMotion } = useReducedMotion();
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const cartaTopRef = useRef<HTMLDivElement>(null);
  const [categoriaEnVista, setCategoriaEnVista] = useState<string | null>(null);

  const categoriaResaltada =
    categoriaSeleccionada === 'Todas'
      ? (categoriaEnVista ?? 'Todas')
      : categoriaSeleccionada;

  const gruposPorCategoria = useMemo(() => {
    if (categoriaSeleccionada !== 'Todas') return [];
    const mapa = new Map<string, ProductoCartaPublica[]>();
    productosFiltrados.forEach((item) => {
      const catId = resolverCategoriaIdItem(item);
      const lista = mapa.get(catId) ?? [];
      lista.push(item);
      mapa.set(catId, lista);
    });
    return CATEGORIAS_FILTRO.filter((c) => c.id !== 'Todas' && mapa.has(c.id)).map((c) => ({
      ...c,
      items: mapa.get(c.id) ?? [],
    }));
  }, [categoriaSeleccionada, productosFiltrados]);

  const registrarSeccion = useCallback((catId: string, el: HTMLDivElement | null) => {
    if (el) {
      sectionRefs.current.set(catId, el);
    } else {
      sectionRefs.current.delete(catId);
    }
  }, []);

  const obtenerComportamientoScroll = useCallback((): ScrollBehavior => {
    const domReduce =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-reduce-motion') === 'true';
    return reducedMotion || domReduce ? 'auto' : 'smooth';
  }, [reducedMotion]);

  // P25: IntersectionObserver para resaltar la categoría visible al desplazar la carta
  useEffect(() => {
    if (categoriaSeleccionada !== 'Todas' || gruposPorCategoria.length === 0) {
      setCategoriaEnVista(null);
      return;
    }
    if (typeof IntersectionObserver === 'undefined') return;

    const nodos = Array.from(sectionRefs.current.values());
    if (nodos.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibles = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visibles.length > 0) {
          const catId = visibles[0].target.getAttribute('data-landing-categoria');
          if (catId) setCategoriaEnVista(catId);
        }
      },
      {
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0,
      }
    );

    nodos.forEach((nodo) => observer.observe(nodo));
    return () => observer.disconnect();
  }, [categoriaSeleccionada, gruposPorCategoria]);

  const handleSelectCategoria = (catId: string) => {
    const behavior = obtenerComportamientoScroll();
    const targetSection = sectionRefs.current.get(catId);

    if (catId === 'Todas') {
      setCategoriaSeleccionada('Todas');
      setCategoriaEnVista('Todas');
      if (cartaTopRef.current && typeof cartaTopRef.current.scrollIntoView === 'function') {
        cartaTopRef.current.scrollIntoView({ behavior, block: 'start' });
      }
      return;
    }

    if (
      categoriaSeleccionada === 'Todas' &&
      targetSection &&
      typeof targetSection.scrollIntoView === 'function'
    ) {
      setCategoriaEnVista(catId);
      targetSection.scrollIntoView({ behavior, block: 'start' });
      return;
    }

    setCategoriaSeleccionada(catId);
    setCategoriaEnVista(null);
  };

  const handleChipKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % CATEGORIAS_FILTRO.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + CATEGORIAS_FILTRO.length) % CATEGORIAS_FILTRO.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = CATEGORIAS_FILTRO.length - 1;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      chipRefs.current[nextIndex]?.focus();
    }
  };

  const renderTarjetaProducto = (item: ProductoCartaPublica) => {
    const estaAgotado = productosAgotadosSet.has(item.id);
    const precio = item.precio ?? 0;
    const categoriaLabel = formatCategoriaLabel(item.categoria || item.rol || 'Carta');
    const IconoCategoria = obtenerIconoCategoria(item.categoria || item.rol);

    return (
      <div
        key={item.id}
        className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
      >
        <div>
          <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-stone-200 mb-3.5 bg-surface-warm">
            {item.imagenUrl ? (
              <img
                src={resolveApiUrl(item.imagenUrl)}
                alt={item.nombre}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-full h-full flex items-center justify-center text-primary/70"
              >
                <IconoCategoria className="w-10 h-10" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 truncate">
              {categoriaLabel}
            </span>

            {estaAgotado ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full shrink-0">
                <Ban className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Agotado</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Disponible</span>
              </span>
            )}
          </div>

          <h4 className="font-bold text-stone-900 text-base group-hover:text-primary transition-colors line-clamp-2 leading-snug">
            {item.nombre}
          </h4>

          {item.descripcion && item.descripcion.trim() !== '' && (
            <p className="text-xs text-stone-600 line-clamp-2 mt-1.5 leading-relaxed" title={item.descripcion}>
              {item.descripcion}
            </p>
          )}

          {item.etiquetas && item.etiquetas.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {item.etiquetas
                .map((idEtq) => obtenerConfigEtiqueta(idEtq))
                .filter((cfg): cfg is NonNullable<typeof cfg> => Boolean(cfg))
                .map((etq) => {
                  const IconoEtq = etq.icon;
                  return (
                    <span
                      key={etq.id}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${
                        etq.esAdvertenciaAlergeno
                          ? 'bg-warning-bg text-warning-text border-warning-border'
                          : 'bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      <IconoEtq className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{etq.label}</span>
                    </span>
                  );
                })}
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
          <span className="text-xs text-stone-500 font-medium">Precio</span>
          <span className="text-lg font-extrabold text-primary tabular-nums">
            {precio > 0 ? `S/ ${precio.toFixed(2)}` : 'Incluido en menú'}
          </span>
        </div>
      </div>
    );
  };

  return (
    <section id="carta" className="py-16 lg:py-24 bg-white border-y border-stone-200">
      <div ref={cartaTopRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Título y Buscador */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold uppercase tracking-wider">
              <Utensils className="w-3.5 h-3.5 text-amber-700" /> Carta en Vivo
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-dark mt-2">
              Nuestra Carta del Día
            </h2>
            <p className="text-stone-600 mt-1 text-sm sm:text-base">
              Platos disponibles definidos para el menú de hoy. Si un plato se agota en cocina, se refleja
              aquí al instante.
            </p>
          </div>

          {/* Buscador */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre (ej. Lomo, Café)..."
              aria-label="Buscar plato en la carta del día"
              className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-canvas border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda('')}
                aria-label="Limpiar búsqueda"
                title="Limpiar búsqueda"
                className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-stone-400 hover:text-stone-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Filtros por Categoría (Barra Fija Sticky - P25) */}
        <nav
          aria-label="Categorías de la carta del día"
          className="sticky top-20 z-20 bg-white border-b border-stone-200/80 py-3 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 mb-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scroll-thin">
              {CATEGORIAS_FILTRO.map((cat, idx) => {
                const activo = categoriaResaltada === cat.id;
                const IconoCat = obtenerIconoCategoria(cat.id);
                return (
                  <button
                    key={cat.id}
                    ref={(el) => {
                      chipRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-current={activo ? 'true' : undefined}
                    onClick={() => handleSelectCategoria(cat.id)}
                    onKeyDown={(e) => handleChipKeyDown(e, idx)}
                    className={`px-4 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm whitespace-nowrap transition cursor-pointer inline-flex items-center gap-1.5 focus:outline-hidden focus:ring-2 focus:ring-primary/40 ${
                      activo
                        ? 'bg-brand-dark text-white font-bold border-2 border-brand-dark shadow-xs'
                        : 'bg-canvas hover:bg-stone-200 text-stone-700 font-medium border border-stone-200'
                    }`}
                  >
                    <IconoCat className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{cat.label}</span>
                    {activo && <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-semibold text-stone-500 tabular-nums shrink-0">
              {cargando
                ? 'Cargando carta...'
                : `Mostrando ${productosFiltrados.length} ${
                    productosFiltrados.length === 1 ? 'producto' : 'productos'
                  }`}
            </span>
          </div>
        </nav>

        {/* Grid de Platos */}
        {cargando && productos.length === 0 ? (
          <div className="py-20 text-center">
            <RotateCcw className="w-8 h-8 animate-spin mx-auto text-primary mb-3" />
            <p className="text-sm font-semibold text-stone-600">
              Cargando carta en tiempo real desde el restaurante...
            </p>
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="py-16 text-center bg-canvas rounded-2xl border border-stone-200 p-8">
            <AlertCircle className="w-10 h-10 text-stone-400 mx-auto mb-2" />
            <p className="font-bold text-base text-brand-dark">
              {menuDia && !menuDia.definido
                ? 'El menú del día aún no ha sido definido para hoy'
                : 'No se encontraron platos'}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              {menuDia && !menuDia.definido
                ? 'Nuestro equipo de cocina está definiendo la oferta del día. Consulta en unos minutos.'
                : 'Prueba con otro término de búsqueda o selecciona otra categoría.'}
            </p>
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda('')}
                className="mt-4 px-4 py-2 min-h-[44px] rounded-xl bg-primary text-white text-xs font-bold cursor-pointer hover:bg-accent"
              >
                Limpiar búsqueda
              </button>
            )}
          </div>
        ) : categoriaSeleccionada === 'Todas' && gruposPorCategoria.length > 1 ? (
          <div className="space-y-10">
            {gruposPorCategoria.map((grupo) => (
              <div
                key={grupo.id}
                ref={(el) => registrarSeccion(grupo.id, el)}
                data-landing-categoria={grupo.id}
                className="scroll-mt-36"
              >
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-brand-dark mb-4 flex items-center gap-2">
                  {React.createElement(obtenerIconoCategoria(grupo.id), {
                    className: 'w-4 h-4 text-primary shrink-0',
                    'aria-hidden': 'true',
                  })}
                  <span>{grupo.label}</span>
                  <div className="h-px bg-stone-200 flex-1" />
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {grupo.items.map(renderTarjetaProducto)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {productosFiltrados.map(renderTarjetaProducto)}
          </div>
        )}

        {/* Nota informativa de alergias y restricciones alimentarias */}
        <p className="mt-8 text-sm text-notice-text font-medium bg-notice-bg border border-notice-border rounded-xl px-4 py-3.5 flex items-start sm:items-center gap-2.5 leading-relaxed">
          <Info className="w-4 h-4 text-notice-text shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <span>
            Si tiene alergias o restricciones alimentarias, consulte al personal antes de ordenar.
          </span>
        </p>

        {/* Aviso si el servidor no responde */}
        {errorBackend && (
          <div className="mt-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                No fue posible sincronizar algunos datos en vivo. Puedes reintentar la conexión.
              </span>
            </div>
            <button
              type="button"
              onClick={onCargarDatos}
              className="px-3 py-1.5 min-h-[44px] rounded-lg bg-amber-600 text-white font-bold hover:bg-amber-700 transition shrink-0 cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
