import React from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';
import { PlatosAgotadosModal } from '../components/menu-dia';
import {
  CocinaResumenBar,
  AvisoNuevoPedidoCocinaModal,
  CocinaDesconexionBanner,
  CocinaAvisoDeshacer,
  CocinaZonasBoard,
  CocinaHeaderActions,
  useCocinaKds,
} from '../components/cocina';
import { PageHeader, PageContainer } from '../components/layout';
import type { UserSession } from '../types/auth';

interface CocinaPageProps {
  session: UserSession;
  onLogout: () => void;
  onUpdateSession?: (session: UserSession) => void;
}

export const CocinaPage: React.FC<CocinaPageProps> = ({ session, onLogout, onUpdateSession }) => {
  const {
    comandas,
    resumen,
    cargando,
    errorCarga,
    sinConexion,
    segundosSinConexion,
    sonidoActivado,
    toggleSonido,
    abrirModalPlatosAgotados,
    setAbrirModalPlatosAgotados,
    comandasNuevas,
    avisoDeshacer,
    errorAccion,
    limpiarErrorAccion,
    notificacionNueva,
    setNotificacionNueva,
    procesandoIds,
    segundosDesdeActualizacion,
    tocandoTarjetaRef,
    cargarComandas,
    handleIniciarPreparacion,
    handleMarcarComoLista,
    handleDeshacer,
    comandasPendientes,
    comandasEnPreparacion,
  } = useCocinaKds({ session, onLogout, onUpdateSession });

  return (
    <div className="flex-1 overflow-y-auto w-full scroll-thin">
      <PageContainer maxWidth="max-w-[1600px]" className="lg:px-8 2xl:px-10 bg-canvas text-neutral-900 select-none">
        {/* Franja superior de desconexión (MSG-132) */}
        <CocinaDesconexionBanner
          sinConexion={sinConexion}
          segundosSinConexion={segundosSinConexion}
          onReintentar={() => cargarComandas(false)}
        />

        {/* 1. Encabezado Unificado */}
        <PageHeader
          title="Cocina (KDS)"
          subtitle="Gestión operativa de comandas de cocina y despacho de pedidos en tiempo real."
          count={resumen.reduce((acc, r) => acc + r.cantidad, 0)}
          countLabel="porciones por preparar"
          actions={
            <CocinaHeaderActions
              onAbrirPlatosAgotados={() => setAbrirModalPlatosAgotados(true)}
              sonidoActivado={sonidoActivado}
              onToggleSonido={toggleSonido}
              segundosDesdeActualizacion={segundosDesdeActualizacion}
              cargando={cargando}
              onActualizar={() => cargarComandas(false)}
            />
          }
        />

        {/* Aviso de error de acción con botón Reintentar (P05) */}
        {errorAccion && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-2xl bg-alert-error-bg border border-alert-error-border text-alert-error-text flex flex-wrap items-center justify-between gap-3 shadow-xs animate-in fade-in duration-150"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <AlertTriangle className="w-5 h-5 text-alert-error-icon shrink-0" />
              <span className="text-xs sm:text-sm font-semibold leading-snug">
                {errorAccion.mensaje}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={errorAccion.onReintentar}
                className="px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer min-h-[44px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reintentar</span>
              </button>
              <button
                type="button"
                onClick={limpiarErrorAccion}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-rose-200/50 text-alert-error-text transition-colors cursor-pointer"
                aria-label="Cerrar aviso de error"
                title="Cerrar aviso"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Banda Superior "Por preparar" (RV-86, Nielsen 8) */}
        <CocinaResumenBar resumen={resumen} />

        {/* Contenido Principal: Zonas "Pendientes" y "En preparación" (RV-85) */}
        <CocinaZonasBoard
          cargando={cargando}
          comandas={comandas}
          errorCarga={errorCarga}
          onReintentar={() => cargarComandas(false)}
          comandasPendientes={comandasPendientes}
          comandasEnPreparacion={comandasEnPreparacion}
          comandasNuevas={comandasNuevas}
          procesandoIds={procesandoIds}
          onIniciarPreparacion={handleIniciarPreparacion}
          onMarcarComoLista={handleMarcarComoLista}
          tocandoTarjetaRef={tocandoTarjetaRef}
        />

        {/* Aviso Inferior Flotante con Botón DESHACER (RV-88, RN-78, RN-79 - 10s) */}
        <CocinaAvisoDeshacer aviso={avisoDeshacer} onDeshacer={handleDeshacer} />

        {/* Modal emergente de NUEVA COMANDA (CUS10 / RV-92) */}
        <AvisoNuevoPedidoCocinaModal
          aviso={notificacionNueva}
          onCerrar={() => setNotificacionNueva(null)}
        />

        {/* Modal PLATOS AGOTADOS (CUS05.2 / RN-83) */}
        <PlatosAgotadosModal
          isOpen={abrirModalPlatosAgotados}
          onClose={() => setAbrirModalPlatosAgotados(false)}
          token={session.token}
        />
      </PageContainer>
    </div>
  );
};

export default CocinaPage;
