import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CatalogoPedido } from '../CatalogoPedido';

describe('CatalogoPedido — Estado vacío con EmptyState (D12)', () => {
  it('muestra EmptyState con botón «Limpiar búsqueda» cuando la búsqueda no devuelve resultados', () => {
    const onBusquedaChange = vi.fn();
    render(
      <CatalogoPedido
        busqueda="plato-inexistente"
        onBusquedaChange={onBusquedaChange}
        campoContextual={null}
        cargando={false}
        menuDefinido={true}
        categorias={['Todas', 'Almuerzo']}
        categoriaActiva="Todas"
        onCategoriaActivaChange={vi.fn()}
        menusCompletos={[]}
        onArmarMenuCompleto={vi.fn()}
        catalogoFiltrado={[]}
        lineasBorrador={[]}
        onAgregarProducto={vi.fn()}
        onDisminuirProducto={vi.fn()}
      />
    );

    expect(screen.getByText('No se encontraron resultados')).toBeInTheDocument();
    const btnLimpiar = screen.getByText('Limpiar búsqueda');
    expect(btnLimpiar.className).toContain('min-h-[44px]');
    fireEvent.click(btnLimpiar);
    expect(onBusquedaChange).toHaveBeenCalledWith('');
  });

  it('muestra botón «Ver todas las categorías» cuando la categoría seleccionada está vacía', () => {
    const onCategoriaChange = vi.fn();
    render(
      <CatalogoPedido
        busqueda=""
        onBusquedaChange={vi.fn()}
        campoContextual={null}
        cargando={false}
        menuDefinido={true}
        categorias={['Todas', 'Bebidas']}
        categoriaActiva="Bebidas"
        onCategoriaActivaChange={onCategoriaChange}
        menusCompletos={[]}
        onArmarMenuCompleto={vi.fn()}
        catalogoFiltrado={[]}
        lineasBorrador={[]}
        onAgregarProducto={vi.fn()}
        onDisminuirProducto={vi.fn()}
      />
    );

    expect(screen.getByText('No hay productos en esta categoría')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ver todas las categorías' }));
    expect(onCategoriaChange).toHaveBeenCalledWith('Todas');
  });
});
