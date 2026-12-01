import { describe, it, expect } from 'vitest';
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
} from 'lucide-react';
import { obtenerIconoCategoria } from '../categoriaIconos';

describe('categoriaIconos (D6)', () => {
  it('devuelve los íconos esperados para las categorías reales normalizadas sin tildes ni mayúsculas', () => {
    expect(obtenerIconoCategoria('Todas')).toBe(LayoutGrid);
    expect(obtenerIconoCategoria('Más pedidos')).toBe(Flame);
    expect(obtenerIconoCategoria('Menús Completos')).toBe(UtensilsCrossed);
    expect(obtenerIconoCategoria('Desayuno')).toBe(Coffee);
    expect(obtenerIconoCategoria('Almuerzo')).toBe(Soup);
    expect(obtenerIconoCategoria('Sopas y Caldos')).toBe(Soup);
    expect(obtenerIconoCategoria('PlatosExtras')).toBe(Beef);
    expect(obtenerIconoCategoria('Carnes a la parrilla')).toBe(Beef);
    expect(obtenerIconoCategoria('Pollo a la brasa')).toBe(Drumstick);
    expect(obtenerIconoCategoria('Pescados y Mariscos')).toBe(Fish);
    expect(obtenerIconoCategoria('Combinados')).toBe(Layers);
    expect(obtenerIconoCategoria('Bebidas')).toBe(GlassWater);
    expect(obtenerIconoCategoria('Postres')).toBe(IceCream);
    expect(obtenerIconoCategoria('Entradas')).toBe(UtensilsCrossed);
  });

  it('usa Utensils como respaldo para categorías desconocidas o vacías', () => {
    expect(obtenerIconoCategoria('Especialidad desconocida')).toBe(Utensils);
    expect(obtenerIconoCategoria('')).toBe(Utensils);
    expect(obtenerIconoCategoria(null)).toBe(Utensils);
  });
});
