import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProductoCard } from '../ProductoCard';

describe('ProductoCard - Foto opcional de producto (D5)', () => {
  it('renderiza miniatura lazy con alt cuando el producto tiene imagenUrl', () => {
    render(
      <ProductoCard
        id="p-1"
        nombre="Lomo Saltado"
        categoria="PlatosExtras"
        precio={28}
        cantEnBorrador={0}
        imagenUrl="/api/uploads/productos/lomo.webp"
        onAgregar={vi.fn()}
      />
    );

    const img = screen.getByRole('img', { name: 'Lomo Saltado' });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img.className).toContain('object-cover');
    expect(img.getAttribute('src')).toContain('/api/uploads/productos/lomo.webp');
  });

  it('no renderiza etiqueta img cuando el producto no tiene imagenUrl', () => {
    render(
      <ProductoCard
        id="p-2"
        nombre="Arroz con Pollo"
        categoria="Almuerzo"
        precio={18}
        cantEnBorrador={0}
        onAgregar={vi.fn()}
      />
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
