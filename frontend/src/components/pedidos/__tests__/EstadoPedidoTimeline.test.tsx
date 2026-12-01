import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { EstadoPedidoTimeline } from '../EstadoPedidoTimeline';
import { DetallePedidoModal } from '../DetallePedidoModal';
import { PedidosTable } from '../PedidosTable';
import type { DetallePedidoCompletoDto, PedidoItemDto } from '../../../types/pedido';

const pedidoDetalleMock: DetallePedidoCompletoDto = {
  id: 'ped-1',
  numero: 15,
  tipo: 'Mesa',
  mesa: 'Mesa 3',
  referencia: null,
  hora: '12:45',
  total: 54.0,
  estado: 'EnPreparacion',
  registradoPor: 'Mozo Carlos',
  usuarioId: 'u-1',
  motivoAnulacion: null,
  lineas: [
    { detalleId: 'l-1', productoId: 'p-1', nombre: 'Lomo Saltado', cantidad: 2, precioUnitario: 27, subtotal: 54 },
  ],
  comandas: [],
};

const pedidoItemMock: PedidoItemDto = {
  id: 'ped-1',
  numero: 15,
  tipo: 'Mesa',
  mesa: 'Mesa 3',
  referencia: null,
  hora: '12:45',
  total: 54.0,
  estado: 'Listo',
  registradoPor: 'Mozo Carlos',
  usuarioId: 'u-1',
  esMio: true,
  puedeModificar: false,
  puedeAnular: false,
  motivoDeshabilitado: null,
};

describe('P27: Línea de tiempo del estado del pedido (EstadoPedidoTimeline)', () => {
  it('muestra los pasos reales del backend en lista ordenada con aria-current="step" e indicador textual Actual', () => {
    render(<EstadoPedidoTimeline estado="EnPreparacion" horaRegistro="12:45" />);

    const lista = screen.getByRole('list', { name: /Seguimiento del estado del pedido/i });
    const items = within(lista).getAllByRole('listitem');
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent('Pendiente');
    expect(items[0]).toHaveTextContent('12:45');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[1]).toHaveTextContent('En preparación');
    expect(items[1]).toHaveTextContent('Actual');
    expect(items[2]).toHaveTextContent('Listo');
    expect(items[3]).toHaveTextContent('Pagado');
  });

  it('muestra correctamente el estado Anulado sin inventar estados', () => {
    render(<EstadoPedidoTimeline estado="Anulado" horaRegistro="13:00" />);

    const lista = screen.getByRole('list', { name: /Seguimiento del estado del pedido/i });
    const items = within(lista).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[1]).toHaveTextContent('Anulado');
  });

  it('se integra en DetallePedidoModal y en PedidosTable para la vista de Mozo', () => {
    const { unmount } = render(
      <DetallePedidoModal pedido={pedidoDetalleMock} isOpen onClose={vi.fn()} />
    );

    const listaModal = screen.getByRole('list', { name: /Seguimiento del estado del pedido/i });
    expect(within(listaModal).getByText('Actual')).toBeInTheDocument();
    unmount();

    render(
      <PedidosTable
        cargando={false}
        errorCarga={null}
        onRecargar={vi.fn()}
        pedidos={[pedidoItemMock]}
        hayFiltrosActivos={false}
        onLimpiarFiltros={vi.fn()}
        rolUsuario="Mozo"
        onVerDetalle={vi.fn()}
        onAbrirAnular={vi.fn()}
      />
    );

    const listaMozo = screen.getByRole('list', { name: /Seguimiento del estado del pedido/i });
    const pasoActual = within(listaMozo)
      .getAllByRole('listitem')
      .find((li) => li.getAttribute('aria-current') === 'step');
    expect(pasoActual).toHaveTextContent('Listo');
  });
});
