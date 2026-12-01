import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MainLayout } from '../../../layouts/MainLayout';
import { LandingPage } from '../../../pages/LandingPage';
import { landingService } from '../../../services/landingService';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

describe('SkipToContentLink — Enlace saltar al contenido principal (D8)', () => {
  it('es el primer elemento tabulable en MainLayout y mueve el foco a #contenido-principal', () => {
    const { container } = render(
      <MainLayout
        session={{ token: 't', usuario: 'admin', nombre: 'Admin', rol: 'Administrador' }}
        paginaActiva="inicio"
      >
        <div>Contenido de prueba</div>
      </MainLayout>
    );

    const focusables = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
    expect(focusables.length).toBeGreaterThan(0);

    const skipLink = screen.getByRole('link', { name: 'Saltar al contenido principal' });
    expect(focusables[0]).toBe(skipLink);
    expect(skipLink.className).toContain('sr-only');
    expect(skipLink.className).toContain('focus:not-sr-only');

    const main = container.querySelector('main#contenido-principal');
    expect(main).not.toBeNull();
    expect(main).toHaveAttribute('tabindex', '-1');

    fireEvent.click(skipLink);
    expect(document.activeElement).toBe(main);
  });

  it('es el primer elemento tabulable en LandingPage y mueve el foco a #contenido-principal', () => {
    vi.spyOn(landingService, 'obtenerCartaPublica').mockResolvedValue([]);
    vi.spyOn(landingService, 'obtenerMenuPublico').mockResolvedValue({
      fecha: '2026-12-01',
      definido: false,
      desayuno: null,
      platos: [],
      opciones: [],
      menusCompletos: [],
    });

    const { container } = render(<LandingPage onGoToLogin={vi.fn()} />);

    const focusables = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
    const skipLink = screen.getByRole('link', { name: 'Saltar al contenido principal' });
    expect(focusables[0]).toBe(skipLink);

    const main = container.querySelector('main#contenido-principal');
    expect(main).not.toBeNull();
    expect(main).toHaveAttribute('tabindex', '-1');

    fireEvent.click(skipLink);
    expect(document.activeElement).toBe(main);
  });
});
