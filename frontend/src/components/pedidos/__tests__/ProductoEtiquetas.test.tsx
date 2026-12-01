import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProductoCard } from '../ProductoCard';
import { LandingCartaSection } from '../../landing/LandingCartaSection';

describe('Descripción y etiquetas opcionales por producto (D7)', () => {
  it('muestra descripción en una línea y chips con ícono y texto en ProductoCard', () => {
    render(
      <ProductoCard
        id="p-1"
        nombre="Ceviche Clásico"
        categoria="PlatosExtras"
        precio={32}
        cantEnBorrador={0}
        descripcion="Pescado fresco marinado con ají limo y camote."
        etiquetas={['picante', 'contiene mariscos']}
        onAgregar={vi.fn()}
      />
    );

    const desc = screen.getByText('Pescado fresco marinado con ají limo y camote.');
    expect(desc).toBeInTheDocument();
    expect(desc.className).toContain('truncate');
    expect(screen.getByText('Picante')).toBeInTheDocument();
    expect(screen.getByText('Contiene mariscos')).toBeInTheDocument();
  });

  it('muestra la nota obligatoria sobre alergias y etiquetas en LandingCartaSection sin afirmar libre de', () => {
    const productos = [
      {
        id: 'p-1',
        nombre: 'Causa Rellena',
        tipo: 'Carta' as const,
        categoria: 'PlatosExtras',
        precio: 16,
        activo: true,
        descripcion: 'Papa amarilla prensada con limón y ají amarillo.',
        etiquetas: ['vegetariano'],
      },
    ];

    render(
      <LandingCartaSection
        productos={productos}
        productosFiltrados={productos}
        productosAgotadosSet={new Set()}
        categoriaSeleccionada="Todas"
        setCategoriaSeleccionada={vi.fn()}
        busqueda=""
        setBusqueda={vi.fn()}
        cargando={false}
        errorBackend={false}
        menuDia={null}
        onCargarDatos={vi.fn()}
      />
    );

    expect(
      screen.getByText(
        'Si tiene alergias o restricciones alimentarias, consulte al personal antes de ordenar.'
      )
    ).toBeInTheDocument();
    expect(screen.getByText('Vegetariano')).toBeInTheDocument();
    expect(screen.queryByText(/libre de/i)).not.toBeInTheDocument();
  });
});
