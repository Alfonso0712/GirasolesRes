import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { PedidoMesaPage } from '../PedidoMesaPage';
import { pedidoService } from '../../services/pedidoService';
import * as mesaService from '../../services/mesaService';
import { menuDiaService } from '../../services/menuDiaService';
import * as menuCompletoService from '../../services/menuCompletoService';
import {
  guardarBorradorMesa,
  leerBorradorMesa,
  BORRADOR_TTL_MS,
} from '../../utils/pedidoBorradorStorage';
import type { UserSession } from '../../types/auth';

describe('PedidoMesaPage - Pruebas de Caracterización y Toma de Pedidos', () => {
  const mockSession: UserSession = {
    token: 'jwt-pedido-mesa',
    usuario: 'mozo01',
    nombre: 'Mario Mozo',
    rol: 'Mozo',
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    vi.spyOn(mesaService, 'getMesasService').mockResolvedValue([
      {
        id: 'm-1',
        numero: 1,
        nombre: 'Mesa 1',
        capacidad: 4,
        activa: true,
        ocupacion: 'Libre',
      } as any,
    ]);

    vi.spyOn(pedidoService, 'obtenerCatalogoPedido').mockResolvedValue([
      {
        id: 'prod-1',
        nombre: 'Ceviche Clásico',
        precio: 32.0,
        categoria: 'Entradas',
        agotado: false,
      } as any,
    ]);

    vi.spyOn(menuDiaService, 'obtenerMenuHoy').mockResolvedValue({
      menusCompletos: [],
    } as any);

    vi.spyOn(menuCompletoService, 'getMenusCompletosService').mockResolvedValue([]);
  });

  it('debe renderizar la toma de pedido con mesa seleccionada y coincidir con snapshot', async () => {
    const { container } = render(
      <PedidoMesaPage
        session={mockSession}
        mesaIdInicial="m-1"
        onLogout={vi.fn()}
        onVolverAMesas={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Pedido de Mesa' })).toBeInTheDocument();
    });

    expect(screen.getAllByText('Mesa 1').length).toBeGreaterThan(0);
    expect(screen.getByText('Ceviche Clásico')).toBeInTheDocument();
    expect(container).toMatchSnapshot();
  });

  it('P07: recupera un borrador guardado al volver a abrir la mesa y permite Continuar o Descartar', async () => {
    guardarBorradorMesa(
      mockSession.usuario,
      'm-1',
      [
        {
          id: 'prod-line-1',
          productoId: 'prod-1',
          nombre: 'Ceviche Clásico',
          precioUnitario: 32.0,
          cantidad: 2,
          observacion: 'Sin ají',
          subtotal: 64.0,
          agotado: false,
        },
      ],
      'Para compartir'
    );

    render(
      <PedidoMesaPage
        session={mockSession}
        mesaIdInicial="m-1"
        onLogout={vi.fn()}
        onVolverAMesas={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Se recuperó un pedido sin enviar\. ¿Desea continuar\?/i)
      ).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument();
    const btnDescartar = screen.getByRole('button', { name: 'Descartar' });
    fireEvent.click(btnDescartar);

    await waitFor(() => {
      expect(
        screen.queryByText(/Se recuperó un pedido sin enviar\. ¿Desea continuar\?/i)
      ).not.toBeInTheDocument();
    });
    expect(leerBorradorMesa(mockSession.usuario, 'm-1')).toBeNull();
  });

  it('P07: ignora borradores con más de 12 horas y tolera fallos de sessionStorage', () => {
    const haceMasDe12Horas = Date.now() - BORRADOR_TTL_MS - 60_000;
    guardarBorradorMesa(
      mockSession.usuario,
      'm-1',
      [
        {
          id: 'prod-old',
          productoId: 'prod-1',
          nombre: 'Ceviche Clásico',
          precioUnitario: 32.0,
          cantidad: 1,
          observacion: '',
          subtotal: 32.0,
          agotado: false,
        },
      ],
      '',
      haceMasDe12Horas
    );
    expect(leerBorradorMesa(mockSession.usuario, 'm-1')).toBeNull();

    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() =>
      guardarBorradorMesa(mockSession.usuario, 'm-1', [], 'Nota')
    ).not.toThrow();
    setItemSpy.mockRestore();
  });
});
