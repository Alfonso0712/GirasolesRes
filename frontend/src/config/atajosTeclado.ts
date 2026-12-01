export interface AtajoTecladoItem {
  teclas: string;
  descripcion: string;
}

export interface GrupoAtajosTeclado {
  pantalla: string;
  atajos: AtajoTecladoItem[];
}

export const ATAJOS_TECLADO_POR_PANTALLA: readonly GrupoAtajosTeclado[] = [
  {
    pantalla: 'Navegación general',
    atajos: [
      { teclas: '?', descripcion: 'Abrir esta lista de atajos de teclado' },
      { teclas: 'Alt + H', descripcion: 'Abrir la guía rápida del sistema' },
      { teclas: 'Alt + M', descripcion: 'Ir al módulo de Mesas (según permisos de su rol)' },
      { teclas: 'Alt + P', descripcion: 'Ir al módulo de Pedidos (según permisos de su rol)' },
    ],
  },
  {
    pantalla: 'Mesas y toma de pedidos',
    atajos: [
      { teclas: '/', descripcion: 'Enfocar el buscador de mesas o el buscador del catálogo de platos' },
      { teclas: 'Esc', descripcion: 'Limpiar la búsqueda activa o cerrar el diálogo actual' },
    ],
  },
  {
    pantalla: 'Cobro de pedidos',
    atajos: [
      { teclas: 'F2', descripcion: 'Seleccionar comprobante Boleta' },
      { teclas: 'F4', descripcion: 'Seleccionar comprobante Factura' },
      { teclas: 'Alt + E', descripcion: 'Seleccionar método de pago Efectivo' },
      { teclas: 'Alt + Y', descripcion: 'Seleccionar método de pago Yape' },
    ],
  },
] as const;
