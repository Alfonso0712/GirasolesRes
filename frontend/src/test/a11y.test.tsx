import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { LoginPage } from '../pages/LoginPage';
import { InputField, ModalWrapper } from '../components/ui';
import { ProductoCard } from '../components/pedidos/ProductoCard';
import { CobroModal } from '../components/cobros/CobroModal';
import type { PedidoPendienteCobro } from '../types/cobro';

function assertSinViolaciones(results: Awaited<ReturnType<typeof axe>>): void {
  const resumen = results.violations
    .map(
      (v) =>
        `[${v.impact ?? 'sin-impacto'}] ${v.id}: ${v.help} (${v.nodes.length} nodo(s))`
    )
    .join('\n');
  expect(results.violations, resumen).toEqual([]);
}

// Desactivar únicamente reglas que requieren renderizado visual de canvas no soportado en jsdom
const AXE_OPTIONS = {
  rules: {
    'color-contrast': { enabled: false },
  },
};

const pedidoEjemploCobro: PedidoPendienteCobro = {
  pedidoId: 'ped-a11y-1',
  numero: 42,
  tipo: 'Mesa',
  mesa: 'Mesa 4',
  referencia: null,
  hora: '12:30',
  total: 68.5,
  estado: 'Listo',
  estaListo: true,
};

describe('P23: Pruebas automáticas de accesibilidad (vitest-axe)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('LoginPage no presenta violaciones de accesibilidad', async () => {
    const { container } = render(
      <LoginPage
        onSuccess={vi.fn()}
        onForgotPasswordClick={vi.fn()}
        onBackToLanding={vi.fn()}
      />
    );

    const results = await axe(container, AXE_OPTIONS);
    assertSinViolaciones(results);
  });

  it('InputField (sin error) no presenta violaciones de accesibilidad', async () => {
    const { container } = render(
      <InputField
        label="Nombre de usuario"
        name="usuario"
        value="mozo1"
        onChange={vi.fn()}
        placeholder="Ingrese su usuario"
        required
      />
    );

    const results = await axe(container, AXE_OPTIONS);
    assertSinViolaciones(results);
  });

  it('InputField (con error) no presenta violaciones de accesibilidad', async () => {
    const { container } = render(
      <InputField
        label="Contraseña"
        name="contrasena"
        value=""
        onChange={vi.fn()}
        isPassword
        required
        error="Ingrese su contraseña para continuar."
      />
    );

    const results = await axe(container, AXE_OPTIONS);
    assertSinViolaciones(results);
  });

  it('ProductoCard (disponible y agotado) no presenta violaciones de accesibilidad', async () => {
    const { container } = render(
      <div>
        <ProductoCard
          id="prod-1"
          nombre="Lomo Saltado"
          categoria="PlatosExtras"
          mostrarCategoria
          precio={32.0}
          cantEnBorrador={2}
          esAgotado={false}
          onAgregar={vi.fn()}
          onDisminuir={vi.fn()}
        />
        <ProductoCard
          id="prod-2"
          nombre="Arroz con Mariscos"
          categoria="PlatosExtras"
          mostrarCategoria
          precio={35.0}
          cantEnBorrador={0}
          esAgotado
          onAgregar={vi.fn()}
        />
      </div>
    );

    const results = await axe(container, AXE_OPTIONS);
    assertSinViolaciones(results);
  });

  it('ModalWrapper (modal base) no presenta violaciones de accesibilidad', async () => {
    const { container } = render(
      <ModalWrapper
        isOpen
        onClose={vi.fn()}
        title="Confirmar operación"
        subtitle="Revise los datos antes de continuar."
        footer={
          <button type="button" onClick={vi.fn()}>
            Aceptar
          </button>
        }
      >
        <p>Contenido principal del diálogo accesible.</p>
      </ModalWrapper>
    );

    const results = await axe(container, AXE_OPTIONS);
    assertSinViolaciones(results);
  });

  it('CobroModal no presenta violaciones de accesibilidad', async () => {
    const { container } = render(
      <CobroModal
        isOpen
        onClose={vi.fn()}
        pedido={pedidoEjemploCobro}
        onConfirmarCobro={vi.fn().mockResolvedValue(undefined)}
        loading={false}
        token="test-token"
      />
    );

    const results = await axe(container, AXE_OPTIONS);
    assertSinViolaciones(results);
  });
});
