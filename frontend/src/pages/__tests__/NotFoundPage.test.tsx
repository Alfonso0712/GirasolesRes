import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { NotFoundPage } from '../NotFoundPage';
import { App } from '../../App';

vi.mock('../LandingPage', () => ({
  LandingPage: ({ onGoToLogin }: { onGoToLogin: () => void }) => (
    <div>
      <h1>Landing Pública</h1>
      <button type="button" onClick={onGoToLogin}>
        Ingresar
      </button>
    </div>
  ),
}));

vi.mock('../LoginPage', () => ({
  default: () => <div>Pantalla de Login</div>,
}));

describe('P24: Página 404 amable y enrutamiento seguro', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('NotFoundPage muestra el título, ruta solicitada y ejecuta onVolverAlInicio', () => {
    const onVolver = vi.fn();
    render(<NotFoundPage ruta="/ruta-inexistente" onVolverAlInicio={onVolver} />);

    expect(screen.getByRole('heading', { name: 'No encontramos la página' })).toBeInTheDocument();
    expect(screen.getByText('/ruta-inexistente')).toBeInTheDocument();

    const btn = screen.getByRole('button', { name: /Volver al inicio/i });
    fireEvent.click(btn);
    expect(onVolver).toHaveBeenCalledTimes(1);
  });

  it('App muestra NotFoundPage para rutas inexistentes y vuelve a / al pulsar «Volver al inicio»', async () => {
    window.history.replaceState(null, '', '/no-existe-esta-pagina');
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'No encontramos la página' })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Volver al inicio/i }));

    await waitFor(() => {
      expect(window.location.pathname).toBe('/');
      expect(screen.getByText('Landing Pública')).toBeInTheDocument();
    });
  });

  it('App mantiene intacto el comportamiento de / y /login', async () => {
    window.history.replaceState(null, '', '/');
    const { unmount } = render(<App />);
    expect(await screen.findByText('Landing Pública')).toBeInTheDocument();
    unmount();

    window.history.replaceState(null, '', '/login');
    render(<App />);
    expect(await screen.findByText('Pantalla de Login')).toBeInTheDocument();
  });
});
