import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import type { UserSession } from '../types/auth';
import type { MesaItem, FiltroEstadoMesa } from '../types/mesa';
import {
  getMesasService,
  crearMesaService,
  actualizarMesaService,
  cambiarEstadoMesaService
} from '../services/mesaService';
import { naturalCompare } from '../utils/naturalSort';

interface UseMesasManagementProps {
  session: UserSession;
  onLogout?: (banner?: {
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
  }) => void;
}

function extraerUsuarioIdDesdeToken(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[1]) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as Record<string, unknown>;
    const sub =
      payload.sub ??
      payload.nameid ??
      payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
    return typeof sub === 'string' && sub.trim() ? sub.trim() : null;
  } catch {
    return null;
  }
}

export function useMesasManagement({ session, onLogout }: UseMesasManagementProps) {
  // Lista de mesas cargadas
  const [mesas, setMesas] = useState<MesaItem[]>([]);

  // Filtros
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstadoMesa>('todas');
  const [mostrarInactivas, setMostrarInactivas] = useState<boolean>(false);
  const [busqueda, setBusqueda] = useState<string>('');
  const [soloMisMesas, setSoloMisMesas] = useState<boolean>(false);
  const [filtroZona, setFiltroZona] = useState<string>('todas');

  // Estados de carga y error
  const [cargando, setCargando] = useState<boolean>(true);
  const [refrescando, setRefrescando] = useState<boolean>(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  // RNF-17: Contador de segundos transcurridos desde la última actualización
  const [ultimaActualizacion, setUltimaActualizacion] = useState<Date>(new Date());
  const [segundosTranscurridos, setSegundosTranscurridos] = useState<number>(0);

  // Avisos y retroalimentación (Shneiderman 3 / 4 segundos)
  const [avisoExito, setAvisoExito] = useState<string | null>(null);
  const [avisoError, setAvisoError] = useState<string | null>(null);
  const [mesaResaltadaId, setMesaResaltadaId] = useState<string | null>(null);

  // Modales
  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [formModo, setFormModo] = useState<'crear' | 'editar'>('crear');
  const [mesaAEditar, setMesaAEditar] = useState<MesaItem | null>(null);

  const [confirmModalOpen, setConfirmModalOpen] = useState<boolean>(false);
  const [confirmAccion, setConfirmAccion] = useState<'activar' | 'desactivar'>('desactivar');
  const [mesaAConfirmar, setMesaAConfirmar] = useState<MesaItem | null>(null);
  const [procesandoConfirm, setProcesandoConfirm] = useState<boolean>(false);

  // Referencia para retorno de foco accesible (RV-57)
  const botonOrigenRef = useRef<HTMLElement | null>(null);

  const esAdmin = session.rol === 'Administrador';
  const esMozo = session.rol === 'Mozo';
  const esCajero = session.rol === 'Cajero';

  // Temporizador para auto-ocultar avisos (4s)
  useEffect(() => {
    if (avisoExito) {
      const timer = setTimeout(() => setAvisoExito(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [avisoExito]);

  useEffect(() => {
    if (avisoError) {
      const timer = setTimeout(() => setAvisoError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [avisoError]);

  useEffect(() => {
    if (mesaResaltadaId) {
      const timer = setTimeout(() => setMesaResaltadaId(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [mesaResaltadaId]);

  // Contador de segundos transcurridos (Actualizado hace X s)
  useEffect(() => {
    const timer = setInterval(() => {
      const diff = Math.floor((Date.now() - ultimaActualizacion.getTime()) / 1000);
      setSegundosTranscurridos(diff >= 0 ? diff : 0);
    }, 1000);
    return () => clearInterval(timer);
  }, [ultimaActualizacion]);

  // Carga de mesas
  const cargarMesas = useCallback(
    async (silencioso = false) => {
      if (!silencioso) {
        if (mesas.length === 0) setCargando(true);
        else setRefrescando(true);
      }
      setErrorCarga(null);

      try {
        const data = await getMesasService(
          {
            incluirInactivas: esAdmin ? mostrarInactivas : false
          },
          session.token
        );

        // Orden natural garantizado en frontend (CUS06.2)
        const ordenadas = [...data].sort((a, b) => naturalCompare(a.nombre, b.nombre));
        setMesas(ordenadas);
        setUltimaActualizacion(new Date());
        setSegundosTranscurridos(0);
      } catch (err: any) {
        if (err?.status === 401) {
          onLogout?.({
            type: 'warning',
            message: 'Su sesión expiró. Ingrese nuevamente.'
          });
          return;
        }

        // Si ya hay mesas cargadas, se mantienen visibles con aviso de antigüedad (MSG-94)
        setErrorCarga('No se pudieron cargar las mesas. Intente nuevamente.');
      } finally {
        setCargando(false);
        setRefrescando(false);
      }
    },
    [esAdmin, mostrarInactivas, session.token, onLogout, mesas.length]
  );

  // Carga inicial y al cambiar mostrarInactivas
  useEffect(() => {
    cargarMesas();
  }, [mostrarInactivas]);

  // RNF-17: Refresco automático cada 15 segundos y al volver el foco a la ventana
  useEffect(() => {
    const interval = setInterval(() => {
      cargarMesas(true);
    }, 15000);

    const handleFocus = () => {
      cargarMesas(true);
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [cargarMesas]);

  // Cálculo del resumen en tiempo real (Libres X · Ocupadas Y)
  const resumen = useMemo(() => {
    const activas = mesas.filter((m) => m.activa);
    const libres = activas.filter((m) => m.ocupacion === 'Libre').length;
    const ocupadas = activas.filter((m) => m.ocupacion === 'Ocupada').length;
    const inactivas = mesas.filter((m) => !m.activa).length;
    return {
      total: mesas.length,
      libres,
      ocupadas,
      inactivas
    };
  }, [mesas]);

  const usuarioActualId = useMemo(
    () => extraerUsuarioIdDesdeToken(session.token),
    [session.token]
  );

  // P30: Detectar si las mesas traen mozoId (P29) para habilitar "Mis mesas" en rol Mozo
  const hayDatosMozo = useMemo(
    () => mesas.some((m) => Boolean(m.mozoId && String(m.mozoId).trim())),
    [mesas]
  );

  const esMesaDelMozoActual = useCallback(
    (m: MesaItem): boolean => {
      if (!m.mozoId) return false;
      if (usuarioActualId) {
        return String(m.mozoId).toLowerCase() === usuarioActualId.toLowerCase();
      }
      if (m.mozoNombre && session.nombre) {
        return m.mozoNombre.trim().toLowerCase() === session.nombre.trim().toLowerCase();
      }
      return false;
    },
    [usuarioActualId, session.nombre]
  );

  const cantidadMisMesas = useMemo(
    () => (esMozo && hayDatosMozo ? mesas.filter((m) => esMesaDelMozoActual(m)).length : 0),
    [esMozo, hayDatosMozo, mesas, esMesaDelMozoActual]
  );

  // P32: Lista única de zonas disponibles (si ninguna mesa tiene zona, queda vacía)
  const zonasDisponibles = useMemo(() => {
    const set = new Set<string>();
    mesas.forEach((m) => {
      const z = m.zona?.trim();
      if (z) set.add(z);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [mesas]);

  // RV-59 + P30 + P32: Filtrado por estado, búsqueda por nombre, zona y "Mis mesas" en memoria
  const mesasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return mesas.filter((m) => {
      if (filtroEstado === 'libre' && m.ocupacion !== 'Libre') return false;
      if (filtroEstado === 'ocupada' && m.ocupacion !== 'Ocupada') return false;
      if (termino && !m.nombre.toLowerCase().includes(termino)) return false;
      if (esMozo && hayDatosMozo && soloMisMesas && !esMesaDelMozoActual(m)) return false;
      if (zonasDisponibles.length > 0 && filtroZona !== 'todas') {
        const z = m.zona?.trim() || 'Sin zona';
        if (z !== filtroZona) return false;
      }
      return true;
    });
  }, [
    mesas,
    filtroEstado,
    busqueda,
    esMozo,
    hayDatosMozo,
    soloMisMesas,
    esMesaDelMozoActual,
    zonasDisponibles.length,
    filtroZona,
  ]);

  const limpiarFiltros = useCallback(() => {
    setFiltroEstado('todas');
    setBusqueda('');
    setSoloMisMesas(false);
    setFiltroZona('todas');
  }, []);

  // Manejadores de modales de formulario
  const handleAbrirCrear = (e?: React.MouseEvent) => {
    botonOrigenRef.current = (e?.currentTarget as HTMLElement) || null;
    setFormModo('crear');
    setMesaAEditar(null);
    setFormModalOpen(true);
  };

  const handleAbrirEditar = (mesa: MesaItem, e?: React.MouseEvent) => {
    botonOrigenRef.current = (e?.currentTarget as HTMLElement) || null;
    setFormModo('editar');
    setMesaAEditar(mesa);
    setFormModalOpen(true);
  };

  const handleCerrarForm = () => {
    setFormModalOpen(false);
    setMesaAEditar(null);
    botonOrigenRef.current?.focus?.();
  };

  const handleGuardarMesa = async (datos: {
    nombre: string;
    capacidad: number | null;
    zona: string | null;
  }) => {
    try {
      const payload = {
        nombre: datos.nombre,
        capacidad: datos.capacidad,
        zona: datos.zona,
      };
      if (formModo === 'crear') {
        const resp = await crearMesaService(payload, session.token);
        setAvisoExito('Mesa registrada correctamente.'); // MSG-84
        setMesaResaltadaId(resp.id);
      } else if (mesaAEditar) {
        const resp = await actualizarMesaService(mesaAEditar.id, payload, session.token);
        setAvisoExito('Mesa actualizada correctamente.'); // MSG-85
        setMesaResaltadaId(resp.id);
      }
      handleCerrarForm();
      await cargarMesas(true);
    } catch (err: any) {
      if (err?.status === 401) {
        onLogout?.({
          type: 'warning',
          message: 'Su sesión expiró. Ingrese nuevamente.'
        });
        return;
      }
      throw err;
    }
  };

  // Manejadores de modal de activación / desactivación
  const handleAbrirConfirmacionEstado = (
    mesa: MesaItem,
    accion: 'activar' | 'desactivar',
    e?: React.MouseEvent
  ) => {
    botonOrigenRef.current = (e?.currentTarget as HTMLElement) || null;
    setMesaAConfirmar(mesa);
    setConfirmAccion(accion);
    setConfirmModalOpen(true);
  };

  const handleCerrarConfirm = () => {
    setConfirmModalOpen(false);
    setMesaAConfirmar(null);
    botonOrigenRef.current?.focus?.();
  };

  const handleConfirmarCambioEstado = async () => {
    if (!mesaAConfirmar) return;

    setProcesandoConfirm(true);
    try {
      const nuevoEstadoActiva = confirmAccion === 'activar';
      await cambiarEstadoMesaService(mesaAConfirmar.id, nuevoEstadoActiva, session.token);

      const msg = nuevoEstadoActiva ? 'Mesa activada.' : 'Mesa desactivada.'; // MSG-90 / MSG-89
      setAvisoExito(msg);
      setMesaResaltadaId(mesaAConfirmar.id);
      handleCerrarConfirm();
      await cargarMesas(true);
    } catch (err: any) {
      if (err?.status === 401) {
        onLogout?.({
          type: 'warning',
          message: 'Su sesión expiró. Ingrese nuevamente.'
        });
        return;
      }
      setAvisoError(err.message || 'No se pudo completar la operación. Intente nuevamente.');
    } finally {
      setProcesandoConfirm(false);
    }
  };

  return {
    mesas: mesasFiltradas,
    todasLasMesas: mesas,
    resumen,
    filtroEstado,
    setFiltroEstado,
    busqueda,
    setBusqueda,
    soloMisMesas,
    setSoloMisMesas,
    hayDatosMozo,
    cantidadMisMesas,
    esMesaDelMozoActual,
    zonasDisponibles,
    filtroZona,
    setFiltroZona,
    limpiarFiltros,
    mostrarInactivas,
    setMostrarInactivas,
    cargando,
    refrescando,
    errorCarga,
    segundosTranscurridos,
    avisoExito,
    avisoError,
    mesaResaltadaId,
    setAvisoError,
    cargarMesas,
    // Permisos
    esAdmin,
    esMozo,
    esCajero,
    // Form Modal
    formModalOpen,
    formModo,
    mesaAEditar,
    handleAbrirCrear,
    handleAbrirEditar,
    handleCerrarForm,
    handleGuardarMesa,
    // Confirm Modal
    confirmModalOpen,
    confirmAccion,
    mesaAConfirmar,
    procesandoConfirm,
    handleAbrirConfirmacionEstado,
    handleCerrarConfirm,
    handleConfirmarCambioEstado
  };
}
