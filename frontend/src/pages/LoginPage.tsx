import React, { useState, useRef, useEffect } from 'react';
import { AlertTriangle, Lock, User } from 'lucide-react';
import { InputField, Button, FormMessage } from '../components/ui';
import { LoginDemoProfiles } from '../components/usuarios';
import { AuthLayout } from '../layouts/AuthLayout';
import { loginService } from '../services/authService';
import { normalizeText } from '../utils/normalizeText';
import type { UserSession } from '../types/auth';

interface LoginPageProps {
  onSuccess: (session: UserSession) => void;
  onForgotPasswordClick: () => void;
  initialBanner?: { type: 'success' | 'error' | 'info' | 'warning'; message: string } | null;
  onBackToLanding?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onSuccess,
  onForgotPasswordClick,
  initialBanner,
  onBackToLanding,
}) => {
  const [formData, setFormData] = useState({
    usuario: '',
    contrasena: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState(initialBanner?.message || '');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | 'warning' | ''>(
    initialBanner?.type || ''
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [capsLockActivo, setCapsLockActivo] = useState(false);

  const usuarioRef = useRef<HTMLInputElement>(null);
  const contrasenaRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    usuarioRef.current?.focus();
  }, []);

  useEffect(() => {
    if (initialBanner) {
      setMessage(initialBanner.message);
      setMessageType(initialBanner.type);
    }
  }, [initialBanner]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleBlurUsuario = () => {
    const normalized = normalizeText(formData.usuario);
    setFormData((prev) => ({ ...prev, usuario: normalized }));
    validateField('usuario', normalized);
  };

  const validateField = (field: string, val: string): boolean => {
    const newErrors = { ...errors };

    if (field === 'usuario') {
      if (!val) {
        newErrors.usuario = 'Campo obligatorio';
      } else if (!/^[a-zA-Z0-9._-]{3,30}$/.test(val)) {
        newErrors.usuario = 'El usuario debe tener entre 3 y 30 caracteres, sin espacios.';
      } else {
        delete newErrors.usuario;
      }
    }

    if (field === 'contrasena') {
      if (!val) {
        newErrors.contrasena = 'Campo obligatorio';
      } else {
        delete newErrors.contrasena;
      }
    }

    setErrors(newErrors);
    return !newErrors[field as keyof typeof newErrors];
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    const usuarioLimpio = normalizeText(formData.usuario);

    if (!usuarioLimpio) {
      newErrors.usuario = 'Campo obligatorio';
    } else if (!/^[a-zA-Z0-9._-]{3,30}$/.test(usuarioLimpio)) {
      newErrors.usuario = 'El usuario debe tener entre 3 y 30 caracteres, sin espacios.';
    }

    if (!formData.contrasena) {
      newErrors.contrasena = 'Campo obligatorio';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setMessageType('');

    const usuarioLimpio = normalizeText(formData.usuario);
    setFormData((prev) => ({ ...prev, usuario: usuarioLimpio }));

    if (!validateForm()) {
      if (!usuarioLimpio) {
        usuarioRef.current?.focus();
      } else {
        contrasenaRef.current?.focus();
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const session = await loginService(usuarioLimpio, formData.contrasena);

      setMessage('Ingreso correcto. Redirigiendo…');
      setMessageType('success');

      setTimeout(() => {
        onSuccess(session);
      }, 700);
    } catch (err: any) {
      setFormData((prev) => ({ ...prev, contrasena: '' }));
      contrasenaRef.current?.focus();

      setMessageType('error');
      setMessage(err.message || 'Usuario o contraseña incorrectos.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDownContrasena = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockActivo(e.getModifierState('CapsLock'));
  };

  const cargarDemo = (user: string, pass: string) => {
    setFormData({ usuario: user, contrasena: pass });
    setErrors({});
    setMessage('');
    setMessageType('');
  };

  return (
    <AuthLayout onLogoClick={onBackToLanding}>
      {/* Posición reservada para alinear exactamente con el enlace Volver de ForgotPasswordPage */}
      <div className="h-[clamp(0.5rem,1.5vh,1.5rem)] mb-[clamp(0.25rem,1vh,0.75rem)] pointer-events-none" aria-hidden="true" />

      {/* Encabezado del Formulario */}
      <div className="mb-[clamp(0.5rem,1.5vh,1rem)] text-left">
        <span className="text-accent text-xs font-bold tracking-widest uppercase block mb-1">
          BIENVENIDO
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-1">
          Iniciar sesión
        </h2>
        <p className="text-ink-muted text-xs sm:text-sm">
          Ingrese su usuario y contraseña para acceder al sistema.
        </p>
      </div>

      {/* Slot reservado para mensajes para prevenir layout shift (salto de scroll vertical) */}
      <div className="min-h-[clamp(2rem,3.5vh,2.75rem)] mb-[clamp(0.25rem,1vh,0.5rem)] flex items-center">
        {message ? (
          <FormMessage type={messageType} message={message} className="p-2 w-full rounded-xl" />
        ) : (
          <div className="w-full h-full opacity-0 pointer-events-none select-none" aria-hidden="true" />
        )}
      </div>

      {/* Formulario Principal */}
      <form onSubmit={handleSubmit} noValidate className="space-y-[clamp(0.25rem,0.8vh,0.5rem)]">
        {/* Input Usuario */}
        <InputField
          id="usuario"
          ref={usuarioRef}
          name="usuario"
          label="Usuario"
          autoComplete="username"
          enterKeyHint="next"
          value={formData.usuario}
          onChange={handleChange}
          onBlur={handleBlurUsuario}
          disabled={isSubmitting}
          placeholder="Ingrese su usuario"
          helperText="Ingrese el usuario asignado por el administrador. Ej.: Rosa"
          required
          error={errors.usuario}
          leftIcon={<User className="w-4 h-4" />}
        />

        {/* Input Contraseña */}
        <InputField
          id="contrasena"
          ref={contrasenaRef}
          name="contrasena"
          label="Contraseña"
          type={mostrarContrasena ? 'text' : 'password'}
          autoComplete="current-password"
          enterKeyHint="go"
          value={formData.contrasena}
          onChange={handleChange}
          onKeyDown={handleKeyDownContrasena}
          onKeyUp={handleKeyDownContrasena}
          disabled={isSubmitting}
          placeholder="Ingrese su contraseña"
          required
          error={errors.contrasena}
          leftIcon={<Lock className="w-4 h-4" />}
          rightElement={
            <button
              type="button"
              tabIndex={0}
              onClick={() => setMostrarContrasena(!mostrarContrasena)}
              aria-pressed={mostrarContrasena}
              aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="text-xs font-bold text-accent hover:text-accent px-2.5 min-h-[44px] inline-flex items-center rounded transition-colors cursor-pointer"
            >
              {mostrarContrasena ? 'Ocultar' : 'Mostrar'}
            </button>
          }
        />

        {capsLockActivo && (
          <p
            role="status"
            className="text-xs text-warning-text bg-warning-bg border border-warning-border px-3 py-1.5 rounded-xl font-medium inline-flex items-center gap-2 w-full"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mayúsculas activadas.</span>
          </p>
        )}

        {/* Botón INGRESAR (Altura mínima 48px para ergonomía táctil) */}
        <div className="pt-1">
          <Button
            type="submit"
            isSubmitting={isSubmitting}
            variant="primary"
            size="lg"
            className="h-12 min-h-[48px] text-sm font-bold tracking-wider uppercase rounded-xl w-full"
          >
            INGRESAR
          </Button>
        </div>

        {/* Enlace Recuperar Contraseña */}
        <div className="text-center pt-1">
          <button
            type="button"
            onClick={onForgotPasswordClick}
            className="text-accent text-xs sm:text-sm font-semibold hover:underline focus:outline-none focus:ring-2 focus:ring-accent rounded py-1 px-2 cursor-pointer"
          >
            ¿Olvidó su contraseña?
          </button>
        </div>
      </form>

      {/* Tarjeta de Acceso de Demostración Limpia */}
      <LoginDemoProfiles onSelectDemo={cargarDemo} />


    </AuthLayout>
  );
};

export default LoginPage;
