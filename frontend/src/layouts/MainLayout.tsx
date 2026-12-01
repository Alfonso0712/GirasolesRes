import React, { useEffect } from 'react';
import { Sidebar, Header, SkipToContentLink } from '../components/layout';
import type { UserSession } from '../types/auth';
import { canRoleAccessPagina, resolveBreadcrumbs } from '../config/navigationConfig';
import { useHandedness } from '../hooks/useHandedness';
import { esElementoEditable } from '../utils/keyboardShortcuts';

interface MainLayoutProps {
  children: React.ReactNode;
  session?: UserSession | null;
  onLogout?: () => void;
  onCambiarPassword?: () => void;
  onAbrirConfiguracion?: () => void;
  paginaActiva?: string;
  onSelectPagina?: (pagina: string) => void;
  pedidosListosCount?: number;
  cajaEstado?: string;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  session,
  onLogout,
  onCambiarPassword,
  onAbrirConfiguracion,
  paginaActiva = 'usuarios',
  onSelectPagina,
  pedidosListosCount,
  cajaEstado,
}) => {
  const [sidebarAbierto, setSidebarAbierto] = React.useState(false);
  const breadcrumbs = resolveBreadcrumbs(paginaActiva);
  const { isLeftHanded } = useHandedness();

  // Atajos de navegación seguros: Alt+M (Mesas) y Alt+P (Pedidos), solo fuera de campos editables
  useEffect(() => {
    if (!onSelectPagina || !session?.rol) return;

    const handleNavShortcuts = (event: KeyboardEvent) => {
      if (esElementoEditable(event.target)) return;
      if (!event.altKey || event.ctrlKey || event.metaKey) return;

      const key = event.key.toLowerCase();
      if (key === 'm' && canRoleAccessPagina(session.rol, 'mesas').allowed) {
        event.preventDefault();
        onSelectPagina('mesas');
      } else if (key === 'p' && canRoleAccessPagina(session.rol, 'pedidos').allowed) {
        event.preventDefault();
        onSelectPagina('pedidos');
      }
    };

    window.addEventListener('keydown', handleNavShortcuts);
    return () => window.removeEventListener('keydown', handleNavShortcuts);
  }, [onSelectPagina, session?.rol]);

  return (
    <div
      className={`flex h-screen overflow-hidden bg-canvas ${
        isLeftHanded ? 'flex-row-reverse' : ''
      }`}
    >
      <SkipToContentLink />

      <Sidebar
        session={session}
        onLogout={onLogout}
        paginaActiva={paginaActiva}
        onSelectPagina={onSelectPagina}
        isOpenMobile={sidebarAbierto}
        onCloseMobile={() => setSidebarAbierto(false)}
        pedidosListosCount={pedidosListosCount}
        cajaEstado={cajaEstado}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Header
          session={session}
          onLogout={onLogout}
          onCambiarPassword={onCambiarPassword}
          onAbrirConfiguracion={onAbrirConfiguracion}
          breadcrumbSection={breadcrumbs.section}
          breadcrumbPage={breadcrumbs.page}
          onToggleSidebar={() => setSidebarAbierto((prev) => !prev)}
        />
        <main
          id="contenido-principal"
          tabIndex={-1}
          className="flex-1 flex flex-col h-full overflow-hidden relative focus:outline-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
