import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MesasPage } from '../MesasPage';
import * as mesaService from '../../services/mesaService';
import { menuDiaService } from '../../services/menuDiaService';
import type { UserSession } from '../../types/auth';

describe('MesasPage - Pruebas de Caracterización y Salón de Mesas', () => {
  const mockSession: UserSession = {
    token: 'jwt-mesas',
    usuario: 'admin01',
    nombre: 'Carlos Admin',
    rol: 'Administrador',
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(mesaService, 'getMesasService').mockResolvedValue([
      {
        id: 'm-1',
        numero: 1,
        nombre: 'Mesa 1',
        activa: true,
        ocupacion: 'Libre',
        totalVentaActual: 0,
        pedidosActivosCount: 0,
      } as any,
      {
        id: 'm-2',
        numero: 2,
        nombre: 'Mesa 2',
        activa: true,
        ocupacion: 'Ocupada',
        totalVentaActual: 58.0,
        pedidosActivosCount: 1,
      } as any,
    ]);

    vi.spyOn(menuDiaService, 'obtenerMenuHoy').mockResolvedValue({
      definido: true,
      fecha: '2026-10-30',
      desayuno: null,
      platos: [],
      opciones: [],
      menusCompletos: [],
    });
  });

  it('debe renderizar la grilla de mesas con estado libres/ocupadas y coincidir con snapshot', async () => {
    const { container } = render(
      <MesasPage session={mockSession} onLogout={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Mesas y Salón' })).toBeInTheDocument();
    });

    expect(screen.getByText('Mesa 1')).toBeInTheDocument();
    expect(screen.getByText('Mesa 2')).toBeInTheDocument();
    expect(screen.getAllByText(/Libres 1/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/Ocupadas 1/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('button', { name: /Todas 2/i })).toBeInTheDocument();
    expect(screen.getByText('Nueva mesa')).toBeInTheDocument();
    expect(container).toMatchSnapshot();
  });

  it('P30: filtra mesas por nombre sin recargar y limpia con Escape', async () => {
    render(<MesasPage session={mockSession} onLogout={vi.fn()} />);

    await screen.findByText('Mesa 1');
    const searchInput = screen.getByLabelText(/Buscar mesa por nombre/i);
    expect(searchInput.closest('[role="search"]')).not.toBeNull();

    fireEvent.change(searchInput, { target: { value: 'Mesa 2' } });
    expect(screen.queryByText('Mesa 1')).not.toBeInTheDocument();
    expect(screen.getByText('Mesa 2')).toBeInTheDocument();

    fireEvent.keyDown(searchInput, { key: 'Escape' });
    expect(screen.getByText('Mesa 1')).toBeInTheDocument();
    expect(screen.getByText('Mesa 2')).toBeInTheDocument();
  });

  it('P30: muestra «Mis mesas» solo al Mozo cuando existe mozoId y lo oculta si no existe', async () => {
    const mozoToken = `${btoa(JSON.stringify({ alg: 'HS256' }))}.${btoa(
      JSON.stringify({ sub: 'mozo-uuid-1' })
    )}.sig`;
    const mozoSession: UserSession = {
      token: mozoToken,
      usuario: 'mozo01',
      nombre: 'Mario Mozo',
      rol: 'Mozo',
    };

    // Caso 1: sin mozoId -> no aparece "Mis mesas"
    const { unmount } = render(<MesasPage session={mozoSession} onLogout={vi.fn()} />);
    await screen.findByText('Mesa 1');
    expect(screen.queryByRole('button', { name: /Mis mesas/i })).not.toBeInTheDocument();
    unmount();

    // Caso 2: con mozoId -> aparece "Mis mesas" y filtra
    vi.spyOn(mesaService, 'getMesasService').mockResolvedValue([
      {
        id: 'm-1',
        nombre: 'Mesa 1',
        activa: true,
        ocupacion: 'Ocupada',
        mozoId: 'mozo-uuid-1',
        mozoNombre: 'Mario Mozo',
      },
      {
        id: 'm-2',
        nombre: 'Mesa 2',
        activa: true,
        ocupacion: 'Ocupada',
        mozoId: 'mozo-uuid-2',
        mozoNombre: 'Lucía Mozo',
      },
    ]);

    render(<MesasPage session={mozoSession} onLogout={vi.fn()} />);
    const btnMisMesas = await screen.findByRole('button', { name: /Mis mesas 1/i });
    fireEvent.click(btnMisMesas);

    expect(screen.getByText('Mesa 1')).toBeInTheDocument();
    expect(screen.queryByText('Mesa 2')).not.toBeInTheDocument();
  });

  it('P31: tarjetas usan role="group" con aria-label descriptivo y botones admin de 44px', async () => {
    const hace25Min = new Date(Date.now() - 25 * 60 * 1000).toISOString();
    vi.spyOn(mesaService, 'getMesasService').mockResolvedValue([
      {
        id: 'm-1',
        nombre: 'Mesa 1',
        activa: true,
        ocupacion: 'Libre',
      },
      {
        id: 'm-2',
        nombre: 'Mesa 2',
        activa: true,
        ocupacion: 'Ocupada',
        ocupadaDesde: hace25Min,
      },
    ]);

    render(<MesasPage session={mockSession} onLogout={vi.fn()} />);

    const grupoLibre = await screen.findByRole('group', { name: 'Mesa 1, Libre' });
    expect(grupoLibre).toBeInTheDocument();

    const grupoOcupada = screen.getByRole('group', { name: /Mesa 2, Ocupada, hace 2[45] minutos/i });
    expect(grupoOcupada).toBeInTheDocument();

    const btnEditar = screen.getByRole('button', { name: 'Editar Mesa 1' });
    expect(btnEditar.className).toContain('min-h-[44px]');
    expect(btnEditar.className).toContain('min-w-[44px]');

    const btnDesactivarOcupada = screen.getByRole('button', {
      name: 'No se puede desactivar una mesa ocupada',
    });
    expect(btnDesactivarOcupada).toBeDisabled();
    expect(btnDesactivarOcupada.className).toContain('min-h-[44px]');
  });

  it('D1: agrupa y filtra por zona sin mostrar ni solicitar capacidad en el formulario', async () => {
    vi.spyOn(mesaService, 'getMesasService').mockResolvedValue([
      {
        id: 'm-1',
        nombre: 'Mesa 1',
        activa: true,
        ocupacion: 'Libre',
        zona: 'Salón',
      },
      {
        id: 'm-2',
        nombre: 'Mesa T1',
        activa: true,
        ocupacion: 'Libre',
        zona: 'Terraza',
      },
    ]);

    render(<MesasPage session={mockSession} onLogout={vi.fn()} />);

    expect(await screen.findByRole('heading', { name: 'Salón' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Terraza' })).toBeInTheDocument();
    expect(screen.queryByText(/personas/i)).not.toBeInTheDocument();

    // Filtrar por zona Terraza
    const selectZona = screen.getByLabelText(/Zona:/i);
    fireEvent.change(selectZona, { target: { value: 'Terraza' } });
    expect(screen.queryByText('Mesa 1')).not.toBeInTheDocument();
    expect(screen.getByText('Mesa T1')).toBeInTheDocument();

    // Abrir modal Nueva mesa y comprobar que no existe campo Capacidad pero sí Zona
    fireEvent.click(screen.getByRole('button', { name: /Nueva mesa/i }));
    await screen.findByLabelText(/Número o nombre de la mesa/i);
    expect(screen.queryByLabelText(/Capacidad/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Zona \(opcional\)/i)).toBeInTheDocument();
  });

  it('D4: muestra tiempo, mozo, consumo (solo si no es nulo) y alerta de demora > 60 min en MesaCard', async () => {
    const hace25Min = new Date(Date.now() - 25 * 60 * 1000).toISOString();
    const hace75Min = new Date(Date.now() - 75 * 60 * 1000).toISOString();

    vi.spyOn(mesaService, 'getMesasService').mockResolvedValue([
      {
        id: 'm-sin-datos',
        nombre: 'Mesa 1',
        activa: true,
        ocupacion: 'Ocupada',
      },
      {
        id: 'm-con-datos',
        nombre: 'Mesa 2',
        activa: true,
        ocupacion: 'Ocupada',
        ocupadaDesde: hace25Min,
        mozoNombre: 'Mario Mozo',
        totalConsumo: 84.5,
      },
      {
        id: 'm-demora-sin-total',
        nombre: 'Mesa 3',
        activa: true,
        ocupacion: 'Ocupada',
        ocupadaDesde: hace75Min,
        mozoNombre: 'Lucía Mozo',
        totalConsumo: null,
      },
    ]);

    render(<MesasPage session={mockSession} onLogout={vi.fn()} />);

    expect(await screen.findByText('Con pedido en curso')).toBeInTheDocument();
    expect(screen.getByText(/Hace 2[45] min/i)).toBeInTheDocument();
    expect(screen.getByText('Mario Mozo')).toBeInTheDocument();
    expect(screen.getByText('84.50')).toBeInTheDocument();
    expect(screen.getByText('Lucía Mozo')).toBeInTheDocument();
    expect(screen.getByText('Más de 60 min')).toBeInTheDocument();
  });
});
