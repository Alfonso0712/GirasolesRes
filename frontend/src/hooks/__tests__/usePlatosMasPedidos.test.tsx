import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { usePlatosMasPedidos } from '../usePlatosMasPedidos';
import { reporteService } from '../../services/reporteService';
import { pedidoService } from '../../services/pedidoService';
import { CatalogoPedido } from '../../components/pedidos/CatalogoPedido';
import type { ProductoMenuPedido } from '../../types/pedido';

const catalogoMock: ProductoMenuPedido[] = Array.from({ length: 10 }, (_, idx) => ({
  id: `p-${idx + 1}`,
  nombre: `Plato ${idx + 1}`,
  categoria: idx < 5 ? 'PlatosExtras' : 'Bebidas',
  precio: 20 + idx,
  agotado: false,
  disponible: true,
}));

function TestCatalogoConMasPedidos({ rol }: { rol: string }) {
  const { platosMasPedidos } = usePlatosMasPedidos({
    token: 'tok',
    rol,
    catalogo: catalogoMock,
    enabled: true,
  });

  const categorias = [
    ...(platosMasPedidos.length > 0 ? ['Más pedidos'] : []),
    'Todas',
    'PlatosExtras',
    'Bebidas',
  ];

  return (
    <CatalogoPedido
      busqueda=""
      onBusquedaChange={vi.fn()}
      campoContextual={<div>Mesa 1</div>}
      cargando={false}
      menuDefinido
      categorias={categorias}
      categoriaActiva="Todas"
      onCategoriaActivaChange={vi.fn()}
      menusCompletos={[]}
      onArmarMenuCompleto={vi.fn()}
      catalogoFiltrado={catalogoMock}
      platosMasPedidos={platosMasPedidos}
      lineasBorrador={[]}
      onAgregarProducto={vi.fn()}
      onDisminuirProducto={vi.fn()}
    />
  );
}

describe('P26: Chip «Más pedidos» al inicio del catálogo', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra «Más pedidos» como primera categoría con máximo 8 platos usando reporte de platos para Administrador', async () => {
    vi.spyOn(reporteService, 'obtenerReportePlatos').mockResolvedValue({
      desde: '2026-11-24',
      hasta: '2026-11-30',
      totalUnidades: 100,
      montoTotal: 2000,
      porCategoria: [],
      platos: catalogoMock.map((p, idx) => ({
        productoId: p.id,
        producto: p.nombre,
        categoria: p.categoria,
        activo: true,
        cantidad: 20 - idx,
        monto: (20 - idx) * p.precio,
      })),
    });

    render(<TestCatalogoConMasPedidos rol="Administrador" />);

    await waitFor(() => {
      const nav = screen.getByRole('navigation', { name: /Categorías del catálogo/i });
      const botones = Array.from(nav.querySelectorAll('button')).map((b) => b.textContent);
      expect(botones[0]).toBe('Más pedidos');
      expect(botones[1]).toBe('Todas');
      expect(botones[2]).toBe('Platos extras');
      expect(botones[3]).toBe('Bebidas');
    });

    const seccionMasPedidos = document.querySelector('[data-categoria-seccion="Más pedidos"]');
    expect(seccionMasPedidos).toBeTruthy();
    expect(seccionMasPedidos?.querySelectorAll('h4').length).toBe(8);
  });

  it('para Mozo calcula los platos más pedidos desde pedidos recientes sin llamar a reportes', async () => {
    const spyReportes = vi.spyOn(reporteService, 'obtenerReportePlatos');
    vi.spyOn(pedidoService, 'listarPedidos').mockResolvedValue({
      total: 1,
      resumen: { pendiente: 1, enPreparacion: 0, listo: 0, pagado: 0, anulado: 0 },
      items: [
        {
          id: 'ped-1',
          numero: 1,
          tipo: 'Mesa',
          mesa: 'Mesa 1',
          referencia: null,
          hora: '12:00',
          total: 60,
          estado: 'Listo',
          registradoPor: 'Mozo',
          usuarioId: 'u1',
          esMio: true,
          puedeModificar: false,
          puedeAnular: false,
          motivoDeshabilitado: null,
        },
      ],
    });
    vi.spyOn(pedidoService, 'obtenerDetalleCompleto').mockResolvedValue({
      id: 'ped-1',
      numero: 1,
      tipo: 'Mesa',
      mesa: 'Mesa 1',
      referencia: null,
      hora: '12:00',
      total: 60,
      estado: 'Listo',
      registradoPor: 'Mozo',
      usuarioId: 'u1',
      motivoAnulacion: null,
      comandas: [],
      lineas: [
        { detalleId: 'd1', productoId: 'p-3', nombre: 'Plato 3', cantidad: 4, precioUnitario: 22, subtotal: 88 },
      ],
    });

    render(<TestCatalogoConMasPedidos rol="Mozo" />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Más pedidos' })).toBeInTheDocument();
    });
    expect(spyReportes).not.toHaveBeenCalled();
  });

  it('no muestra el chip «Más pedidos» cuando no hay datos de pedidos recientes y mantiene el orden de categorías', async () => {
    vi.spyOn(pedidoService, 'listarPedidos').mockResolvedValue({
      total: 0,
      resumen: { pendiente: 0, enPreparacion: 0, listo: 0, pagado: 0, anulado: 0 },
      items: [],
    });

    render(<TestCatalogoConMasPedidos rol="Mozo" />);

    await waitFor(() => {
      const nav = screen.getByRole('navigation', { name: /Categorías del catálogo/i });
      const botones = Array.from(nav.querySelectorAll('button')).map((b) => b.textContent);
      expect(botones).toEqual(['Todas', 'Platos extras', 'Bebidas']);
    });
  });
});
