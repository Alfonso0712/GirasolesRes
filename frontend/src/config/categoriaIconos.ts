import {
  Beef,
  Coffee,
  Drumstick,
  Fish,
  Flame,
  GlassWater,
  IceCream,
  Layers,
  LayoutGrid,
  Soup,
  Utensils,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';

function normalizarNombreCategoria(nombre?: string | null): string {
  if (!nombre) return '';
  return nombre
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Devuelve un ícono de lucide-react acorde al nombre de categoría normalizado
 * (sin tildes, minúsculas). Si la categoría es desconocida devuelve Utensils.
 */
export function obtenerIconoCategoria(nombre?: string | null): LucideIcon {
  const clave = normalizarNombreCategoria(nombre);
  if (!clave) return Utensils;

  if (clave === 'todas' || clave.includes('todos los platos')) return LayoutGrid;
  if (clave.includes('mas pedido')) return Flame;
  if (clave.includes('menu')) return UtensilsCrossed;
  if (clave.includes('desayuno') || clave.includes('cafe')) return Coffee;
  if (clave.includes('sopa') || clave.includes('caldo') || clave.includes('almuerzo')) return Soup;
  if (clave.includes('pollo')) return Drumstick;
  if (clave.includes('pescado') || clave.includes('marisco') || clave.includes('ceviche')) return Fish;
  if (clave.includes('carne') || clave.includes('platosextras') || clave.includes('platos extras') || clave.includes('carta')) return Beef;
  if (clave.includes('combinado')) return Layers;
  if (clave.includes('bebida') || clave.includes('refresco') || clave.includes('jugo') || clave.includes('jarra')) return GlassWater;
  if (clave.includes('postre') || clave.includes('helado')) return IceCream;
  if (clave.includes('entrada')) return UtensilsCrossed;

  return Utensils;
}
