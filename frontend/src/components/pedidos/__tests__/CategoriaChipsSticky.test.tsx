import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { CategoriaChips } from '../CategoriaChips';
import { CatalogoPedido } from '../CatalogoPedido';
import type { ProductoMenuPedido } from '../../../types/pedido';

const productosMock: ProductoMenuPedido[] = [
  { id: 'p1', nombre: 'Lomo Saltado', categoria: 'PlatosExtras', precio: 32, agotado: false, disponible: true },
  { id: 'p2', nombre: 'Chicha Morada', categoria: 'Bebidas', precio: 8, agotado: false, disponible: true },
];

describe('P25: Barra de categorías fija con scroll-spy y navegación por teclado', () => {
  beforeEach(() => {
    document.documentElement.setAttribute('data-reduce-motion', 'false');
  });

  it('CategoriaChips aplica position sticky con fondo sólido, aria-current y flechas de teclado', () => {
    const onSelect = vi.fn();
    render(
      <CategoriaChips
        categorias={['Todas', 'PlatosExtras', 'Bebidas']}
        categoriaActiva="PlatosExtras"
        onSelectCategoria={onSelect}
      />
    );

    const nav = screen.getByRole('navigation', { name: /Categorías del catálogo/i });
    expect(nav.className).toContain('sticky');
    expect(nav.className).toContain('bg-surface');
    expect(nav.className).toContain('z-20');

    const btnTodas = screen.getByRole('button', { name: 'Todas' });
    const btnPlatos = screen.getByRole('button', { name: /Platos/i });
    const btnBebidas = screen.getByRole('button', { name: 'Bebidas' });

    expect(btnPlatos).toHaveAttribute('aria-current', 'true');
    expect(btnTodas).not.toHaveAttribute('aria-current');

    btnTodas.focus();
    fireEvent.keyDown(btnTodas, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(btnPlatos);

    fireEvent.keyDown(btnPlatos, { key: 'End' });
    expect(document.activeElement).toBe(btnBebidas);

    fireEvent.keyDown(btnBebidas, { key: 'Home' });
    expect(document.activeElement).toBe(btnTodas);
  });

  it('CatalogoPedido desplaza suavemente (y respeta data-reduce-motion) y resalta con IntersectionObserver', () => {
    let observerCallback: IntersectionObserverCallback | null = null;
    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '';
      readonly scrollMargin = '';
      readonly thresholds = [];
      constructor(cb: IntersectionObserverCallback) {
        observerCallback = cb;
      }
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      takeRecords = vi.fn(() => []);
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

    const scrollIntoViewMock = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    render(
      <CatalogoPedido
        busqueda=""
        onBusquedaChange={vi.fn()}
        campoContextual={<div>Mesa 1</div>}
        cargando={false}
        menuDefinido
        categorias={['Todas', 'PlatosExtras', 'Bebidas']}
        categoriaActiva="Todas"
        onCategoriaActivaChange={vi.fn()}
        menusCompletos={[]}
        onArmarMenuCompleto={vi.fn()}
        catalogoFiltrado={productosMock}
        lineasBorrador={[]}
        onAgregarProducto={vi.fn()}
        onDisminuirProducto={vi.fn()}
      />
    );

    // Clic en Bebidas con movimiento normal -> smooth
    const btnBebidas = screen.getByRole('button', { name: 'Bebidas' });
    fireEvent.click(btnBebidas);
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });

    // Con data-reduce-motion="true" -> auto
    document.documentElement.setAttribute('data-reduce-motion', 'true');
    fireEvent.click(btnBebidas);
    expect(scrollIntoViewMock).toHaveBeenLastCalledWith({ behavior: 'auto', block: 'start' });

    // IntersectionObserver actualiza categoría activa al hacer scroll
    const seccionPlatos = document.querySelector('[data-categoria-seccion="PlatosExtras"]') as Element;
    act(() => {
      observerCallback?.(
        [
          {
            isIntersecting: true,
            target: seccionPlatos,
            boundingClientRect: { top: 20 } as DOMRectReadOnly,
          } as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver
      );
    });

    expect(screen.getByRole('button', { name: /Platos/i })).toHaveAttribute('aria-current', 'true');
    vi.unstubAllGlobals();
  });
});
