import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PageLoader } from './components/ui/PageLoader';
import { setTheme } from './hooks/useTheme';
import { setHandedness, applyUserHandedness } from './hooks/useHandedness';
import { obtenerTemaActual, obtenerOrientacionActual } from './services/perfilService';
import {
  SESSION_STORAGE_KEY,
  SESSION_EXPIRED_MESSAGE,
  validateJwtToken,
  clearStoredSession,
  registerUnauthorizedHandler,
  resetUnauthorizedGuard,
} from './services/apiClient';
import type { UserSession } from './types/auth';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const HomePage = lazy(() => import('./pages/HomePage'));

type BannerState = {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
} | null;

type AppPage = 'landing' | 'login' | 'forgot-password' | 'home' | 'not-found';

function resolverRutaPublica(pathname: string): Exclude<AppPage, 'home'> {
  if (pathname === '/' || pathname === '' || pathname === '/index.html') {
    return 'landing';
  }
  if (pathname === '/login') {
    return 'login';
  }
  if (pathname === '/forgot-password') {
    return 'forgot-password';
  }
  return 'not-found';
}

export function App() {
  const [verificandoSesion, setVerificandoSesion] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<AppPage>(() => {
    if (typeof window !== 'undefined') {
      return resolverRutaPublica(window.location.pathname);
    }
    return 'landing';
  });
  const [session, setSession] = useState<UserSession | null>(null);
  const [logoutBanner, setLogoutBanner] = useState<BannerState>(null);

  const navigateToLogin = useCallback(() => {
    setCurrentPage('login');
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      window.history.pushState(null, '', '/login');
    }
  }, []);

  const navigateToLanding = useCallback(() => {
    setCurrentPage('landing');
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
  }, []);

  const navigateToForgotPassword = useCallback(() => {
    setLogoutBanner(null);
    setCurrentPage('forgot-password');
    if (typeof window !== 'undefined' && window.location.pathname !== '/forgot-password') {
      window.history.pushState(null, '', '/forgot-password');
    }
  }, []);

  const handleLogout = useCallback((banner?: BannerState) => {
    const esExpiracion =
      banner?.type === 'warning' &&
      banner.message.toLowerCase().includes('sesión');
    clearStoredSession({ preservarBorradores: esExpiracion });
    setSession(null);
    setLogoutBanner(banner || null);
    setCurrentPage('login');
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      window.history.replaceState(null, '', '/login');
    }
  }, []);

  const navigateToInicioDesdeNotFound = useCallback(() => {
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
    setCurrentPage(session ? 'home' : 'landing');
  }, [session]);

  // Escuchar retroceso/avance del navegador (back/forward)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const rutaPublica = resolverRutaPublica(path);
      if (rutaPublica === 'not-found') {
        setCurrentPage('not-found');
      } else if (session) {
        setCurrentPage('home');
      } else {
        setCurrentPage(rutaPublica);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [session]);

  useEffect(() => {
    registerUnauthorizedHandler((banner) => {
      handleLogout(banner);
    });
    return () => {
      registerUnauthorizedHandler(null);
    };
  }, [handleLogout]);

  // Aislar la landing page del modo oscuro interno del POS
  useEffect(() => {
    if (currentPage === 'landing') {
      document.documentElement.classList.remove('dark');
    } else {
      const savedTheme = localStorage.getItem('girasoles_theme');
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
  }, [currentPage]);

  useEffect(() => {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    const rutaPublica = resolverRutaPublica(pathname);
    const isLoginPath = rutaPublica === 'login';
    const isForgotPath = rutaPublica === 'forgot-password';
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);

    if (!saved) {
      setSession(null);
      setCurrentPage(rutaPublica);
      setVerificandoSesion(false);
      return;
    }

    try {
      const parsed: UserSession = JSON.parse(saved);
      const validation = validateJwtToken(parsed?.token, 10);

      if (!parsed || !parsed.usuario || !parsed.rol || !validation.valid) {
        clearStoredSession({ preservarBorradores: validation.reason === 'expired' });
        setSession(null);

        // Si el usuario estaba explícitamente en /login, mostramos el banner de sesión expirada
        if (isLoginPath) {
          setLogoutBanner({
            type: 'warning',
            message: SESSION_EXPIRED_MESSAGE,
          });
          setCurrentPage('login');
        } else {
          setCurrentPage(rutaPublica);
        }
        setVerificandoSesion(false);
        return;
      }

      resetUnauthorizedGuard();
      setSession(parsed);
      applyUserHandedness(parsed.usuario);
      if (rutaPublica === 'not-found') {
        setCurrentPage('not-found');
      } else {
        setCurrentPage('home');
        if (typeof window !== 'undefined' && (isLoginPath || isForgotPath)) {
          window.history.replaceState(null, '', `/${window.location.hash || ''}`);
        }
      }
      setVerificandoSesion(false);

      // Sincronizar tema y orientación del servidor en segundo plano sin bloquear el render
      obtenerTemaActual(parsed.token)
        .then((serverTheme) => {
          if (serverTheme === 'light' || serverTheme === 'dark') {
            setTheme(serverTheme);
          }
        })
        .catch(() => {
          // Silenciosamente ignorar fallos de red; 401 ya es gestionado por apiClient
        });

      obtenerOrientacionActual(parsed.token)
        .then((serverHandedness) => {
          if (serverHandedness === 'right' || serverHandedness === 'left') {
            setHandedness(serverHandedness, parsed.usuario);
          }
        })
        .catch(() => {
          // Silenciosamente ignorar cualquier fallo de red/auth
        });
    } catch {
      clearStoredSession();
      setSession(null);
      if (isLoginPath) {
        setLogoutBanner({
          type: 'warning',
          message: SESSION_EXPIRED_MESSAGE,
        });
        setCurrentPage('login');
      } else {
        setCurrentPage(rutaPublica);
      }
      setVerificandoSesion(false);
    }
  }, []);

  const handleLoginSuccess = (userSession: UserSession) => {
    if (userSession.tema === 'light' || userSession.tema === 'dark') {
      setTheme(userSession.tema);
    }
    if (userSession.orientacion === 'right' || userSession.orientacion === 'left') {
      setHandedness(userSession.orientacion, userSession.usuario);
    } else {
      applyUserHandedness(userSession.usuario);
    }
    const { tema: _, orientacion: __, ...sessionToStore } = userSession;
    resetUnauthorizedGuard();
    setSession(sessionToStore);
    setLogoutBanner(null);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionToStore));
    setCurrentPage('home');
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      window.history.replaceState(null, '', '/');
    }
  };

  const handleUpdateSession = (newSession: UserSession) => {
    const { tema: _, orientacion: __, ...sessionToStore } = newSession;
    resetUnauthorizedGuard();
    setSession(sessionToStore);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionToStore));
  };

  if (verificandoSesion) {
    return <PageLoader fullScreen mensaje="Verificando sesión…" />;
  }

  if (currentPage === 'home' && session) {
    return (
      <Suspense fallback={<PageLoader fullScreen />}>
        <HomePage
          session={session}
          onLogout={handleLogout}
          onUpdateSession={handleUpdateSession}
        />
      </Suspense>
    );
  }

  if (currentPage === 'not-found') {
    const rutaActual = typeof window !== 'undefined' ? window.location.pathname : undefined;
    return (
      <NotFoundPage
        ruta={rutaActual}
        onVolverAlInicio={navigateToInicioDesdeNotFound}
      />
    );
  }

  if (currentPage === 'landing') {
    return <LandingPage onGoToLogin={navigateToLogin} />;
  }

  if (currentPage === 'login') {
    return (
      <Suspense fallback={<PageLoader fullScreen />}>
        <LoginPage
          onSuccess={handleLoginSuccess}
          onForgotPasswordClick={navigateToForgotPassword}
          initialBanner={logoutBanner}
          onBackToLanding={navigateToLanding}
        />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<PageLoader fullScreen />}>
      <ForgotPasswordPage onBackToLogin={navigateToLogin} onBackToLanding={navigateToLanding} />
    </Suspense>
  );
}

export default App;
