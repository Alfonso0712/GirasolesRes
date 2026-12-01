import { useState, useEffect, useCallback, useRef } from 'react';
import { usePedidoCart } from './usePedidoCart';
import { pedidoService } from '../services/pedidoService';
import { getMesasService } from '../services/mesaService';
import { menuDiaService } from '../services/menuDiaService';
import {
  guardarBorradorMesa,
  leerBorradorMesa,
  eliminarBorradorMesa,
} from '../utils/pedidoBorradorStorage';
import type { MesaItem } from '../types/mesa';
import type { MenuCompletoDia } from '../types/menuDia';
import type {
  ProductoMenuPedido,
  PedidoResponseDto,
  RegistrarPedidoResultDto,
  AgregarLineasResultDto
} from '../types/pedido';

import { getMenusCompletosService } from '../services/menuCompletoService';

interface UsePedidoMesaManagementProps {
  token: string;
  usuario?: string;
  mesaIdInicial?: string | null;
  modoInicial?: 'nuevo' | 'ampliacion';
  pedidoIdInicial?: string | null;
  onLogout: (banner?: { type: 'success' | 'error' | 'info' | 'warning'; message: string }) => void;
}

export function usePedidoMesaManagement({
  token,
  usuario,
  mesaIdInicial,
  modoInicial,
  pedidoIdInicial,
  onLogout,
}: UsePedidoMesaManagementProps) {
  const [cargando, setCargando] = useState(true);
  const [registrando, setRegistrando] = useState(false);
  const [menuDefinido, setMenuDefinido] = useState(true);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [erroresLineas, setErroresLineas] = useState<Record<string, string>>({});

  // Catálogo, Menús Completos y Mesas
  const [catalogo, setCatalogo] = useState<ProductoMenuPedido[]>([]);
  const [menusCompletos, setMenusCompletos] = useState<MenuCompletoDia[]>([]);
  const [mesasLibres, setMesasLibres] = useState<MesaItem[]>([]);
  const [mesaSeleccionada, setMesaSeleccionada] = useState<MesaItem | null>(null);
  const [mesaInvalida, setMesaInvalida] = useState<boolean>(
    () => !mesaIdInicial || !String(mesaIdInicial).trim()
  );

  // Modo de operación: nuevo pedido (CUS07.1) o ampliación (CUS07.2)
  const [modo, setModo] = useState<'nuevo' | 'ampliacion'>('nuevo');
  const [pedidoExistente, setPedidoExistente] = useState<PedidoResponseDto | null>(null);
  const [ultimaRondaPedido, setUltimaRondaPedido] = useState<PedidoResponseDto | null>(null);
  const [avisoRepetirRonda, setAvisoRepetirRonda] = useState<{
    tipo: 'info' | 'warning';
    mensaje: string;
  } | null>(null);

  // Filtros de UI
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');

  // Modales
  const [modalExitoOpen, setModalExitoOpen] = useState(false);
  const [exitoData, setExitoData] = useState<{
    numeroPedido: number;
    mesaNombre: string;
    total: number;
  } | null>(null);

  // Motor común de carrito de pedidos (Fase 5)
  const {
    lineasBorrador,
    setLineasBorrador,
    notas,
    setNotas,
    modalDescartarOpen,
    setModalDescartarOpen,
    modalNotaOpen,
    setModalNotaOpen,
    lineaParaNota,
    solicitudIdRef,
    agregarProducto,
    agregarMenuCompleto,
    repetirLinea,
    disminuirLinea,
    actualizarCantidadByIndex,
    quitarLineaByIndex,
    disminuirProducto,
    actualizarCantidad,
    quitarLinea,
    abrirModalNota,
    abrirModalNotaByIndex,
    guardarNota,
    guardarNotaByIndex,
    solicitarDescarte,
    confirmarDescarte: confirmarDescarteCart,
    limpiarCarrito,
    totalCalculado,
    cantidadTotalProductos,
  } = usePedidoCart({
    onClearErrors: () => setErrorGeneral(null),
    onRemoveErrorLinea: (id) => {
      setErroresLineas((prev) => {
        if (!prev[id]) return prev;
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    },
  });

  const [borradorRecuperadoPendiente, setBorradorRecuperadoPendiente] = useState(false);
  const borradorHidratadoKeyRef = useRef<string | null>(null);
  const mesaIdActivo = mesaSeleccionada?.id ? String(mesaSeleccionada.id) : mesaIdInicial ? String(mesaIdInicial).trim() : '';

  // P07: Recuperar borrador de sessionStorage al abrir la mesa
  useEffect(() => {
    if (!usuario || !mesaIdActivo) return;
    const key = `${usuario}:${mesaIdActivo}`;
    if (borradorHidratadoKeyRef.current === key) return;
    borradorHidratadoKeyRef.current = key;

    const guardado = leerBorradorMesa(usuario, mesaIdActivo);
    if (guardado && (guardado.lineas.length > 0 || guardado.notas.trim().length > 0)) {
      setLineasBorrador(guardado.lineas);
      setNotas(guardado.notas);
      setBorradorRecuperadoPendiente(true);
    } else {
      setBorradorRecuperadoPendiente(false);
    }
  }, [usuario, mesaIdActivo, setLineasBorrador, setNotas]);

  // P07: Persistir cambios del borrador en sessionStorage por mesa y usuario
  useEffect(() => {
    if (!usuario || !mesaIdActivo) return;
    const key = `${usuario}:${mesaIdActivo}`;
    if (borradorHidratadoKeyRef.current !== key) return;
    guardarBorradorMesa(usuario, mesaIdActivo, lineasBorrador, notas);
  }, [usuario, mesaIdActivo, lineasBorrador, notas]);

  const continuarBorradorRecuperado = () => {
    setBorradorRecuperadoPendiente(false);
  };

  const descartarBorradorRecuperado = () => {
    confirmarDescarteCart();
    if (usuario && mesaIdActivo) {
      eliminarBorradorMesa(usuario, mesaIdActivo);
    }
    setBorradorRecuperadoPendiente(false);
    setErrorGeneral(null);
    setErroresLineas({});
  };

  const confirmarDescarte = () => {
    confirmarDescarteCart();
    if (usuario && mesaIdActivo) {
      eliminarBorradorMesa(usuario, mesaIdActivo);
    }
    setBorradorRecuperadoPendiente(false);
    setAvisoRepetirRonda(null);
    setErrorGeneral(null);
    setErroresLineas({});
  };

  // P28: Cargar en el borrador los ítems y cantidades de la última ronda (nunca envía a cocina)
  const repetirUltimaRonda = useCallback(() => {
    const origen = ultimaRondaPedido ?? pedidoExistente;
    if (!origen || !origen.lineas || origen.lineas.length === 0) return;

    const mapaCatalogo = new Map<string, ProductoMenuPedido>();
    catalogo.forEach((p) => mapaCatalogo.set(p.id, p));

    const mapaMenus = new Map<number, MenuCompletoDia>();
    menusCompletos.forEach((m) => mapaMenus.set(m.id, m));

    const nuevasLineas: import('../types/pedido').LineaBorrador[] = [];
    const omitidos: string[] = [];

    origen.lineas.forEach((linea) => {
      if (linea.productoId) {
        const prod = mapaCatalogo.get(linea.productoId);
        if (!prod) {
          omitidos.push(`${linea.productoNombre} (inactivo o fuera de carta)`);
          return;
        }
        if (prod.agotado || prod.disponible === false) {
          omitidos.push(`${linea.productoNombre} (agotado)`);
          return;
        }
        const cantidad = Math.max(1, linea.cantidad || 1);
        nuevasLineas.push({
          productoId: prod.id,
          nombre: prod.nombre,
          precioUnitario: prod.precio,
          cantidad,
          observacion: linea.observacion || '',
          subtotal: prod.precio * cantidad,
          agotado: false,
        });
        return;
      }

      if (linea.menuCompletoId) {
        const menu = mapaMenus.get(linea.menuCompletoId);
        if (!menu || !menu.disponible) {
          omitidos.push(`${linea.productoNombre} (no disponible)`);
          return;
        }
        const eleccionAgotada = (linea.elecciones ?? []).some((el) => {
          const prodEl = mapaCatalogo.get(el.productoId);
          return prodEl ? prodEl.agotado || prodEl.disponible === false : false;
        });
        if (eleccionAgotada) {
          omitidos.push(`${linea.productoNombre} (con opción agotada)`);
          return;
        }
        const cantidad = Math.max(1, linea.cantidad || 1);
        nuevasLineas.push({
          menuCompletoId: menu.id,
          nombre: menu.nombre,
          incluye: menu.incluye ?? linea.incluye ?? null,
          precioUnitario: menu.precio,
          cantidad,
          observacion: linea.observacion || '',
          subtotal: menu.precio * cantidad,
          agotado: false,
          elecciones: linea.elecciones?.map((e) => ({
            parte: e.parte,
            productoId: e.productoId,
            productoNombre: e.productoNombre,
          })),
        });
      }
    });

    if (nuevasLineas.length > 0) {
      setLineasBorrador((prev) => {
        const copia = [...prev];
        nuevasLineas.forEach((nueva) => {
          const idx = copia.findIndex(
            (existente) =>
              !nueva.menuCompletoId &&
              existente.productoId &&
              existente.productoId === nueva.productoId &&
              existente.observacion === nueva.observacion
          );
          if (idx >= 0) {
            const cantidadTotal = copia[idx].cantidad + nueva.cantidad;
            copia[idx] = {
              ...copia[idx],
              cantidad: cantidadTotal,
              subtotal: cantidadTotal * copia[idx].precioUnitario,
            };
          } else {
            copia.push(nueva);
          }
        });
        return copia;
      });
    }

    if (nuevasLineas.length === 0 && omitidos.length > 0) {
      setAvisoRepetirRonda({
        tipo: 'warning',
        mensaje: `No se agregaron productos porque los ítems de la última ronda están agotados o inactivos: ${omitidos.join(', ')}.`,
      });
    } else if (omitidos.length > 0) {
      setAvisoRepetirRonda({
        tipo: 'warning',
        mensaje: `Se cargó la última ronda en el borrador. Se omitieron por estar agotados o inactivos: ${omitidos.join(', ')}. Revise el resumen antes de confirmar.`,
      });
    } else if (nuevasLineas.length > 0) {
      setAvisoRepetirRonda({
        tipo: 'info',
        mensaje:
          'Se cargó la última ronda en el borrador. Revise el resumen y confirme para enviar a cocina.',
      });
    }
  }, [ultimaRondaPedido, pedidoExistente, catalogo, menusCompletos, setLineasBorrador]);

  const esErrorSesionVencida = (err: any): boolean => {
    return err?.status === 401 || err?.message?.toLowerCase().includes('sesión expiró');
  };

  // Carga inicial de datos
  const cargarDatos = useCallback(async () => {
    const mesaIdLimpio = mesaIdInicial ? String(mesaIdInicial).trim() : '';
    if (!mesaIdLimpio) {
      setMesaSeleccionada(null);
      setMesaInvalida(true);
      setCargando(false);
      return;
    }

    setCargando(true);
    setErrorGeneral(null);
    setMesaInvalida(false);

    try {
      const [prods, mesas, menuHoy, menusCompletosActivos] = await Promise.all([
        pedidoService.obtenerCatalogoPedido(token),
        getMesasService({ estado: 'libre' }, token),
        menuDiaService.obtenerMenuHoy(token).catch(() => null),
        getMenusCompletosService(true, token).catch(() => [])
      ]);

      setMenuDefinido(true); // RN-142: Sin menú del día definido no se bloquean ventas
      setCatalogo(prods);
      setMesasLibres(mesas);

      if (menuHoy?.menusCompletos && menuHoy.menusCompletos.length > 0) {
        setMenusCompletos(menuHoy.menusCompletos);
      } else if (menusCompletosActivos && menusCompletosActivos.length > 0) {
        setMenusCompletos(menusCompletosActivos.map(m => ({
          id: m.id,
          nombre: m.nombre,
          precio: m.precio,
          incluye: m.incluye ?? null,
          disponible: true,
          motivoNoDisponible: null,
          partes: m.partes.map(p => ({
            id: p.id,
            nombre: p.nombre,
            orden: p.orden,
            rolesPermitidos: p.rolesPermitidos,
            opciones: prods
              .filter(prod => p.rolesPermitidos.some(r =>
                (prod.categoria && prod.categoria.toLowerCase().includes(r.toLowerCase())) ||
                (prod.rol && prod.rol.toLowerCase().includes(r.toLowerCase()))
              ))
              .map(prod => ({
                productoId: prod.id,
                nombre: prod.nombre,
                agotado: prod.agotado
              }))
          }))
        })));
      }

      let m = mesas.find((item) => String(item.id).toLowerCase() === mesaIdLimpio.toLowerCase());
      if (!m) {
        const todas = await getMesasService({}, token);
        m = todas.find((item) => String(item.id).toLowerCase() === mesaIdLimpio.toLowerCase());
      }

      if (!m || !m.activa) {
        setMesaSeleccionada(null);
        setMesaInvalida(true);
        return;
      }

      if (modoInicial !== 'ampliacion') {
        setModo('nuevo');
        setMesaSeleccionada(m);
        setMesaInvalida(false);
        setUltimaRondaPedido(null);
        if (!mesas.some((item) => String(item.id).toLowerCase() === String(m!.id).toLowerCase())) {
          setMesasLibres((prev) => [m!, ...prev]);
        }
        // P28: Consultar si la mesa tiene pedidos anteriores recientes para habilitar «Repetir última ronda»
        if (
          typeof pedidoService.listarPedidos === 'function' &&
          typeof pedidoService.obtenerPedidoPorId === 'function'
        ) {
          pedidoService
            .listarPedidos({ mesaId: m.id, pagina: 1, tamano: 5 }, token)
            .then((res) => {
              const ultimo = (res?.items ?? []).find(
                (item) => !item.estado.toLowerCase().includes('anulado')
              );
              if (!ultimo) return null;
              return pedidoService.obtenerPedidoPorId(ultimo.id, token);
            })
            .then((detallePrevio) => {
              if (detallePrevio && Array.isArray(detallePrevio.lineas) && detallePrevio.lineas.length > 0) {
                setUltimaRondaPedido(detallePrevio);
              }
            })
            .catch(() => {
              // No bloquear la toma de pedido si no hay historial disponible
            });
        }
      } else {
        if (m.ocupacion !== 'Ocupada') {
          setMesaSeleccionada(null);
          setMesaInvalida(true);
          return;
        }
        try {
          if (pedidoIdInicial) {
            const detalle = await pedidoService.obtenerPedidoPorId(pedidoIdInicial, token);
            if (!detalle || detalle.estado === 'Pagado' || detalle.estado === 'Anulado') {
              setMesaSeleccionada(null);
              setMesaInvalida(true);
              return;
            }
            setModo('ampliacion');
            setPedidoExistente(detalle);
            setUltimaRondaPedido(detalle);
            setMesaSeleccionada({
              id: m.id,
              nombre: detalle.mesaNombre || m.nombre,
              ocupacion: 'Ocupada',
              activa: true
            });
            setMesaInvalida(false);
          } else {
            const pedidos = await pedidoService.obtenerPedidosActivosPorMesa(mesaIdLimpio, token);
            if (!pedidos || pedidos.length === 0) {
              setMesaSeleccionada(null);
              setMesaInvalida(true);
              return;
            }
            const targetId = pedidos[0].id;
            const detalle = await pedidoService.obtenerPedidoPorId(targetId, token);
            if (!detalle || detalle.estado === 'Pagado' || detalle.estado === 'Anulado') {
              setMesaSeleccionada(null);
              setMesaInvalida(true);
              return;
            }
            setModo('ampliacion');
            setPedidoExistente(detalle);
            setUltimaRondaPedido(detalle);
            setMesaSeleccionada({
              id: m.id,
              nombre: detalle.mesaNombre || m.nombre,
              ocupacion: 'Ocupada',
              activa: true
            });
            setMesaInvalida(false);
          }
        } catch (innerErr: any) {
          if (esErrorSesionVencida(innerErr)) {
            throw innerErr;
          }
          setMesaSeleccionada(null);
          setMesaInvalida(true);
          return;
        }
      }
    } catch (err: any) {
      if (esErrorSesionVencida(err)) {
        onLogout({ type: 'warning', message: 'Su sesión expiró. Ingrese nuevamente.' });
        return;
      }
      setErrorGeneral('No se pudo cargar la información del menú o mesas. Intente nuevamente.');
    } finally {
      setCargando(false);
    }
  }, [token, mesaIdInicial, modoInicial, pedidoIdInicial, onLogout]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Polling de 30 segundos para refresco de catálogo (RNF-23)
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const [prods, menuHoy, menusCompletosActivos] = await Promise.all([
          pedidoService.obtenerCatalogoPedido(token),
          menuDiaService.obtenerMenuHoy(token).catch(() => null),
          getMenusCompletosService(true, token).catch(() => [])
        ]);

        setCatalogo(prods);
        if (menuHoy?.menusCompletos && menuHoy.menusCompletos.length > 0) {
          setMenusCompletos(menuHoy.menusCompletos);
        } else if (menusCompletosActivos && menusCompletosActivos.length > 0) {
          setMenusCompletos(menusCompletosActivos.map(m => ({
            id: m.id,
            nombre: m.nombre,
            precio: m.precio,
            incluye: m.incluye ?? null,
            disponible: true,
            motivoNoDisponible: null,
            partes: m.partes.map(p => ({
              id: p.id,
              nombre: p.nombre,
              orden: p.orden,
              rolesPermitidos: p.rolesPermitidos,
              opciones: prods
                .filter(prod => p.rolesPermitidos.some(r =>
                  (prod.categoria && prod.categoria.toLowerCase().includes(r.toLowerCase())) ||
                  (prod.rol && prod.rol.toLowerCase().includes(r.toLowerCase()))
                ))
                .map(prod => ({
                  productoId: prod.id,
                  nombre: prod.nombre,
                  agotado: prod.agotado
                }))
            }))
          })));
        }

        // Validar si algún producto en el borrador pasó a estar agotado
        const agotadosIds = new Set(prods.filter((p) => p.agotado || !p.disponible).map((p) => p.id));
        if (agotadosIds.size > 0) {
          setLineasBorrador((prev) =>
            prev.map((linea) => {
              if (linea.productoId && agotadosIds.has(linea.productoId)) {
                return { ...linea, agotado: true };
              }
              return linea;
            })
          );

          setErroresLineas((prev) => {
            const next = { ...prev };
            lineasBorrador.forEach((l) => {
              if (l.productoId && agotadosIds.has(l.productoId)) {
                next[l.productoId] = `${l.nombre} se agotó. Elija otro plato.`;
              }
            });
            return next;
          });
        }
      } catch (err: any) {
        if (esErrorSesionVencida(err)) {
          onLogout({ type: 'warning', message: 'Su sesión expiró. Ingrese nuevamente.' });
        }
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [token, lineasBorrador, onLogout]);

  const reiniciarParaNuevoPedido = () => {
    if (usuario && mesaIdActivo) {
      eliminarBorradorMesa(usuario, mesaIdActivo);
    }
    limpiarCarrito();
    setBorradorRecuperadoPendiente(false);
    setMesaSeleccionada(null);
    setModo('nuevo');
    setPedidoExistente(null);
    setErrorGeneral(null);
    setErroresLineas({});
    setModalExitoOpen(false);
    setExitoData(null);
    cargarDatos();
  };

  const totalGeneralConExistente = totalCalculado + (pedidoExistente?.total || 0);

  // Registro en el servidor (soporta productos de carta y menús completos con elecciones)
  const registrarPedido = async (_onSuccess?: () => void) => {
    setErrorGeneral(null);

    // Validación RV-60: Mesa obligatoria
    if (!mesaSeleccionada) {
      setErrorGeneral('Seleccione una mesa libre.');
      return;
    }

    // Validación RV-61: Al menos una línea
    if (lineasBorrador.length === 0) {
      setErrorGeneral('Agregue al menos un producto al pedido.');
      return;
    }

    // Validación de platos agotados marcados
    const platosAgotados = lineasBorrador.filter((l) => l.agotado);
    if (platosAgotados.length > 0) {
      setErrorGeneral('Hay platos agotados en su pedido. Quite o cambie las líneas marcadas.');
      return;
    }

    setRegistrando(true);

    try {
      const lineasPayload = lineasBorrador.map((l) => ({
        productoId: l.productoId ?? undefined,
        menuCompletoId: l.menuCompletoId ?? undefined,
        elecciones: l.elecciones?.map((e) => ({
          parte: e.parte,
          productoId: e.productoId
        })),
        cantidad: l.cantidad,
        observacion: l.observacion?.trim() || undefined
      }));

      if (modo === 'nuevo') {
        const payload = {
          solicitudId: solicitudIdRef.current,
          mesaId: mesaSeleccionada.id,
          lineas: lineasPayload,
          notas: notas.trim() || undefined
        };

        const res: RegistrarPedidoResultDto = await pedidoService.registrarPedidoMesa(payload, token);

        if (usuario && mesaIdActivo) {
          eliminarBorradorMesa(usuario, mesaIdActivo);
        }
        setBorradorRecuperadoPendiente(false);
        setExitoData({
          numeroPedido: res.numero,
          mesaNombre: res.mesaNombre,
          total: res.total
        });
        setModalExitoOpen(true);
      } else if (modo === 'ampliacion' && pedidoExistente) {
        const payload = {
          solicitudId: solicitudIdRef.current,
          lineas: lineasPayload
        };

        const res: AgregarLineasResultDto = await pedidoService.agregarLineas(
          pedidoExistente.id,
          payload,
          token
        );

        if (usuario && mesaIdActivo) {
          eliminarBorradorMesa(usuario, mesaIdActivo);
        }
        setBorradorRecuperadoPendiente(false);
        setExitoData({
          numeroPedido: res.numeroPedido,
          mesaNombre: mesaSeleccionada.nombre,
          total: res.total
        });
        setModalExitoOpen(true);
      }
    } catch (err: any) {
      if (esErrorSesionVencida(err)) {
        onLogout({ type: 'warning', message: 'Su sesión expiró. Ingrese nuevamente.' });
        return;
      }

      if (err.status === 409) {
        if (err.codigo === 'mesa_ocupada') {
          setErrorGeneral(err.message || 'La mesa ya tiene un pedido abierto. Agregue productos a ese pedido.');
        } else if (err.codigo === 'platos_agotados' || err.codigo === 'opcion_agotada') {
          setErrorGeneral(err.message || 'Hay platos u opciones agotadas en su pedido. Revise las líneas marcadas.');
          if (Array.isArray(err.productosAgotados)) {
            const nuevosErrores: Record<string, string> = {};
            setLineasBorrador((prev) =>
              prev.map((l) => {
                if (l.productoId && err.productosAgotados.includes(l.productoId)) {
                  nuevosErrores[l.productoId] = `${l.nombre} se agotó. Elija otro plato.`;
                  return { ...l, agotado: true };
                }
                return l;
              })
            );
            setErroresLineas(nuevosErrores);
          }
        } else {
          setErrorGeneral(err.message || 'Conflicto al procesar el pedido. Intente nuevamente.');
        }
        return;
      }

      setErrorGeneral(err.message || 'No se pudo registrar el pedido. Su pedido sigue en pantalla; intente nuevamente.');
    } finally {
      setRegistrando(false);
    }
  };

  return {
    cargando,
    registrando,
    errorGeneral,
    setErrorGeneral,
    erroresLineas,
    catalogo,
    menusCompletos,
    mesasLibres,
    mesaSeleccionada,
    setMesaSeleccionada,
    mesaInvalida,
    modo,
    pedidoExistente,
    lineasBorrador,
    notas,
    setNotas,
    categoriaActiva,
    setCategoriaActiva,
    busqueda,
    setBusqueda,
    modalDescartarOpen,
    setModalDescartarOpen,
    modalExitoOpen,
    setModalExitoOpen,
    exitoData,
    modalNotaOpen,
    setModalNotaOpen,
    lineaParaNota,
    agregarProducto,
    agregarMenuCompleto,
    repetirLinea,
    disminuirProducto,
    disminuirLinea,
    actualizarCantidad,
    actualizarCantidadByIndex,
    quitarLinea,
    quitarLineaByIndex,
    abrirModalNota,
    abrirModalNotaByIndex,
    guardarNota,
    guardarNotaByIndex,
    solicitarDescarte,
    confirmarDescarte,
    reiniciarParaNuevoPedido,
    totalCalculado,
    totalGeneralConExistente,
    cantidadTotalProductos,
    registrarPedido,
    menuDefinido,
    cargarDatos,
    borradorRecuperadoPendiente,
    continuarBorradorRecuperado,
    descartarBorradorRecuperado,
    ultimaRondaPedido,
    repetirUltimaRonda,
    avisoRepetirRonda,
    setAvisoRepetirRonda,
  };
}
