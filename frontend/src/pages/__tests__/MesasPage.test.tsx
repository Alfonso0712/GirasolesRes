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
        capacidad: 4,
        activa: true,
        ocupacion: 'Libre',
        totalVentaActual: 0,
        pedidosActivosCount: 0,
      } as any,
      {
        id: 'm-2',
        numero: 2,
        nombre: 'Mesa 2',
        capacidad: 6,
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
});
