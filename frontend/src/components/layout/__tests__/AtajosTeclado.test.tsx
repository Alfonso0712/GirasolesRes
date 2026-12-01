import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MainLayout } from '../../../layouts/MainLayout';
import { MesaFilterBar } from '../../mesas/MesaFilterBar';
import { CatalogoPedido } from '../../pedidos/CatalogoPedido';

describe('Atajos de teclado seguros y modal de ayuda (D9)', () => {
  it('abre el modal de atajos con ? fuera de campos de texto y lista todos los atajos', () => {
    render(
      <MainLayout
        session={{ token: 't', usuario: 'admin', nombre: 'Admin', rol: 'Administrador' }}
        paginaActiva="inicio"
        onSelectPagina={vi.fn()}
      >
        <input aria-label="Campo prueba" />
      </MainLayout>
    );

    // Dentro de un input, ? NO debe abrir el modal
    const input = screen.getByLabelText('Campo prueba');
    input.focus();
    fireEvent.keyDown(input, { key: '?' });
    expect(screen.queryByRole('heading', { name: 'Atajos de teclado' })).not.toBeInTheDocument();

    // Fuera de campos de texto, ? SÍ abre el modal y lista los atajos (incluidos los de cobro)
    fireEvent.keyDown(window, { key: '?' });
    expect(screen.getByRole('heading', { name: 'Atajos de teclado' })).toBeInTheDocument();
    expect(screen.getByText('F2')).toBeInTheDocument();
    expect(screen.getByText('F4')).toBeInTheDocument();
    expect(screen.getByText('Alt + E')).toBeInTheDocument();
    expect(screen.getByText('Alt + Y')).toBeInTheDocument();
  });

  it('enfoca el buscador de MesaFilterBar al presionar / solo fuera de campos editables', () => {
    render(
      <div>
        <textarea aria-label="Notas" />
        <MesaFilterBar
          filtroEstado="todas"
          onFiltroEstadoChange={vi.fn()}
          busqueda=""
          onBusquedaChange={vi.fn()}
          esAdmin={false}
          mostrarInactivas={false}
          onMostrarInactivasChange={vi.fn()}
        />
      </div>
    );

    const textarea = screen.getByLabelText('Notas');
    const searchInput = screen.getByLabelText('Buscar mesa por nombre');

    textarea.focus();
    fireEvent.keyDown(textarea, { key: '/' });
    expect(document.activeElement).toBe(textarea);

    textarea.blur();
    fireEvent.keyDown(window, { key: '/' });
    expect(document.activeElement).toBe(searchInput);
  });

  it('enfoca el buscador de CatalogoPedido al presionar / fuera de campos editables', () => {
    render(
      <CatalogoPedido
        busqueda=""
        onBusquedaChange={vi.fn()}
        campoContextual={null}
        cargando={false}
        menuDefinido={true}
        categorias={['Todas']}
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

    const searchInput = screen.getByLabelText('Buscar plato o bebida');
    fireEvent.keyDown(window, { key: '/' });
    expect(document.activeElement).toBe(searchInput);
  });
});
