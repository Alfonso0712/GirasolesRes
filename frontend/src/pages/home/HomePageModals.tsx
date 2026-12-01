import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { LogoutModal, InactivityModal } from '../../components/layout';
import { ChangePasswordModal } from '../../components/usuarios';
import { ConfiguracionModal } from '../../components/configuracion';
import { useNotificationPrefs } from '../../hooks/useNotificationPrefs';
import {
  AvisoComandaModal,
  AvisoNuevoPedidoCocinaModal,
  type NuevoPedidoCocinaInfo,
} from '../../components/cocina';
import type { UserSession } from '../../types/auth';
import type { AvisoComandaDto } from '../../types/pedido';

export interface HomePageModalsProps {
  session: UserSession;
  mostrarModalLogout: boolean;
  setMostrarModalLogout: (open: boolean) => void;
  cerrandoLogout: boolean;
  handleConfirmLogout: () => Promise<void>;
  mostrarModalInactividad: boolean;
  handleContinuarSesion: () => Promise<void>;
  handleTimeoutInactividad: () => void;
  mostrarModalPassword: boolean;
  setMostrarModalPassword: (open: boolean) => void;
  handlePasswordSuccess: (nuevoToken: string, mensaje: string) => void;
  handleForceLogoutDueToFailedAttempts: () => void;
  mostrarModalConfiguracion: boolean;
  setMostrarModalConfiguracion: (open: boolean) => void;
  avisosPendientes: AvisoComandaDto[];
  handleCerrarAviso: (avisoId: string) => Promise<void>;
  cerrandoAviso: boolean;
  avisoNuevaComandaCocinero: NuevoPedidoCocinaInfo | null;
  setAvisoNuevaComandaCocinero: (aviso: NuevoPedidoCocinaInfo | null) => void;
  setPaginaActiva: (pagina: string) => void;
  toastMensaje: string | null;
  toastTipo?: 'success' | 'warning' | 'error';
  setToastMensaje: (msg: string | null) => void;
}

export const HomePageModals: React.FC<HomePageModalsProps> = ({
  session,
  mostrarModalLogout,
  setMostrarModalLogout,
  cerrandoLogout,
  handleConfirmLogout,
  mostrarModalInactividad,
  handleContinuarSesion,
  handleTimeoutInactividad,
  mostrarModalPassword,
  setMostrarModalPassword,
  handlePasswordSuccess,
  handleForceLogoutDueToFailedAttempts,
  mostrarModalConfiguracion,
  setMostrarModalConfiguracion,
  avisosPendientes,
  handleCerrarAviso,
  cerrandoAviso,
  avisoNuevaComandaCocinero,
  setAvisoNuevaComandaCocinero,
  setPaginaActiva,
  toastMensaje,
  toastTipo = 'success',
  setToastMensaje,
}) => {
  const { prefs } = useNotificationPrefs();
  const permitirModalVisual = prefs.modoAviso !== 'solo-sonoro';
  return (
    <>
      {/* Vista 3.1: Modal de confirmación para cerrar sesión (MSG-40 / RV-31) */}
      <LogoutModal
        isOpen={mostrarModalLogout}
        onClose={() => setMostrarModalLogout(false)}
        onConfirm={handleConfirmLogout}
        loading={cerrandoLogout}
      />

      {/* Vista 3.1b: Modal de aviso de inactividad (MSG-42 / RV-32 / RN-20) */}
      <InactivityModal
        isOpen={mostrarModalInactividad}
        onContinue={handleContinuarSesion}
        onTimeout={handleTimeoutInactividad}
      />

      {/* Vista 3.2: Modal de cambio de contraseña propia (HU-09 / RF-07) */}
      <ChangePasswordModal
        isOpen={mostrarModalPassword}
        onClose={() => setMostrarModalPassword(false)}
        token={session.token}
        onSuccess={handlePasswordSuccess}
        onForceLogoutDueToFailedAttempts={handleForceLogoutDueToFailedAttempts}
      />

      {/* Modal de Configuración y Ergonomía (Modo Zurdo / Diestro / Tema) */}
      <ConfiguracionModal
        isOpen={mostrarModalConfiguracion}
        onClose={() => setMostrarModalConfiguracion(false)}
        session={session}
        onCambiarPassword={() => setMostrarModalPassword(true)}
      />

      {/* CUS09.3: Modal emergente de aviso de comanda lista (HU27 / RF-27 / RN-71 / RV-83) */}
      <AvisoComandaModal
        aviso={permitirModalVisual && avisosPendientes.length > 0 ? avisosPendientes[0] : null}
        onCerrar={handleCerrarAviso}
        cargando={cerrandoAviso}
      />

      {/* Modal emergente de nueva comanda para cocinero */}
      <AvisoNuevoPedidoCocinaModal
        aviso={permitirModalVisual ? avisoNuevaComandaCocinero : null}
        onCerrar={() => setAvisoNuevaComandaCocinero(null)}
        onIrACocina={() => {
          setAvisoNuevaComandaCocinero(null);
          setPaginaActiva('cocina');
        }}
      />

      {/* Notificación flotante de confirmación o aviso (MSG-47 / RV-28 / P06) */}
      {toastMensaje && (
        <div
          role={toastTipo === 'success' ? 'status' : 'alert'}
          aria-live={toastTipo === 'success' ? 'polite' : 'assertive'}
          className={
            toastTipo === 'warning'
              ? 'fixed bottom-6 right-6 z-50 bg-amber-50 text-amber-950 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-amber-300 animate-in slide-in-from-bottom-4 fade-in duration-200 max-w-md'
              : toastTipo === 'error'
              ? 'fixed bottom-6 right-6 z-50 bg-alert-error-bg text-alert-error-text px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-alert-error-border animate-in slide-in-from-bottom-4 fade-in duration-200 max-w-md'
              : 'fixed bottom-6 right-6 z-50 bg-[#1B4332] text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-500/40 animate-in slide-in-from-bottom-4 fade-in duration-200'
          }
        >
          {toastTipo === 'success' ? (
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-300 shrink-0">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
          ) : (
            <div className="w-6 h-6 rounded-full bg-amber-200/80 flex items-center justify-center text-amber-800 shrink-0">
              <AlertTriangle className="w-4 h-4 stroke-[2.5]" />
            </div>
          )}
          <span className="text-xs font-semibold tracking-wide">{toastMensaje}</span>
          <button
            type="button"
            onClick={() => setToastMensaje(null)}
            className={
              toastTipo === 'success'
                ? 'ml-3 text-neutral-300 hover:text-white text-base leading-none min-h-[44px] min-w-[44px] inline-flex items-center justify-center cursor-pointer shrink-0'
                : 'ml-2 text-current hover:opacity-75 text-base leading-none min-h-[44px] min-w-[44px] inline-flex items-center justify-center cursor-pointer shrink-0'
            }
            aria-label="Cerrar notificación"
            title="Cerrar notificación"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
};
