import {
  Flame,
  Leaf,
  Milk,
  Nut,
  Shell,
  Sprout,
  Wheat,
  WheatOff,
  type LucideIcon,
} from 'lucide-react';

export const MAX_DESCRIPCION_PRODUCTO = 160;

export interface EtiquetaProductoConfig {
  id: string;
  label: string;
  icon: LucideIcon;
  esAdvertenciaAlergeno: boolean;
}

export const ETIQUETAS_PRODUCTO: readonly EtiquetaProductoConfig[] = [
  { id: 'picante', label: 'Picante', icon: Flame, esAdvertenciaAlergeno: false },
  { id: 'vegetariano', label: 'Vegetariano', icon: Leaf, esAdvertenciaAlergeno: false },
  { id: 'vegano', label: 'Vegano', icon: Sprout, esAdvertenciaAlergeno: false },
  { id: 'sin gluten', label: 'Sin gluten', icon: WheatOff, esAdvertenciaAlergeno: false },
  { id: 'contiene gluten', label: 'Contiene gluten', icon: Wheat, esAdvertenciaAlergeno: true },
  { id: 'contiene frutos secos', label: 'Contiene frutos secos', icon: Nut, esAdvertenciaAlergeno: true },
  { id: 'contiene lácteos', label: 'Contiene lácteos', icon: Milk, esAdvertenciaAlergeno: true },
  { id: 'contiene mariscos', label: 'Contiene mariscos', icon: Shell, esAdvertenciaAlergeno: true },
] as const;

const MAPA_ETIQUETAS = new Map<string, EtiquetaProductoConfig>(
  ETIQUETAS_PRODUCTO.map((etq) => [etq.id.toLowerCase(), etq])
);

export function obtenerConfigEtiqueta(id: string): EtiquetaProductoConfig | undefined {
  return MAPA_ETIQUETAS.get(id.trim().toLowerCase());
}
