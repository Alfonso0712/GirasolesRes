import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle } from 'lucide-react';
import { DiscardChangesModal } from '../ui/DiscardChangesModal';
import type {
  ProductoItem,
  TipoProducto,
  RolComponente,
  CategoriaProducto,
  CrearProductoData,
  ActualizarProductoData,
} from '../../types/producto';
import { normalizeText } from '../../utils/normalizeText';
import { resolveApiUrl, type ApiClientError } from '../../services/apiClient';
import {
  ProductFormHeader,
  ProductTipoSelector,
  ProductNombreField,
  ProductCartaFields,
  ProductComponenteFields,
  ProductImagenField,
  ProductDescripcionEtiquetasField,
  ProductFormFooter,
  validarProductoForm,
} from './product-form';

export interface ProductFormImagenOpciones {
  archivo?: File | null;
  quitarImagen?: boolean;
}

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    data: CrearProductoData | ActualizarProductoData,
    opcionesImagen?: ProductFormImagenOpciones
  ) => Promise<void>;
  producto?: ProductoItem | null;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  producto,
}) => {
  const isEditing = !!producto;
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState<TipoProducto>('Carta');
  const [rol, setRol] = useState<RolComponente>('Segundo');
  const [categoria, setCategoria] = useState<CategoriaProducto>('Almuerzo');
  const [precioStr, setPrecioStr] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [etiquetas, setEtiquetas] = useState<string[]>([]);
  const [archivoImagen, setArchivoImagen] = useState<File | null>(null);
  const [previewImagenUrl, setPreviewImagenUrl] = useState<string | null>(null);
  const [quitarImagen, setQuitarImagen] = useState(false);
  const [errorImagen, setErrorImagen] = useState<string | null>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [guardando, setGuardando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [discardModalOpen, setDiscardModalOpen] = useState(false);

  // Detección de cambios sin guardar para prevención de pérdida de datos (Nielsen #5 / Shneiderman #6)
  const isDirty = isEditing
    ? producto
      ? nombre !== producto.nombre ||
        tipo !== (producto.tipo || 'Carta') ||
        rol !== (producto.rol || 'Segundo') ||
        categoria !== (producto.categoria || 'Almuerzo') ||
        precioStr !== (producto.precio != null ? producto.precio.toFixed(2) : '') ||
        descripcion !== (producto.descripcion || '') ||
        JSON.stringify([...etiquetas].sort()) !== JSON.stringify([...(producto.etiquetas || [])].sort()) ||
        archivoImagen !== null ||
        quitarImagen
      : false
    : nombre.trim() !== '' ||
      precioStr.trim() !== '' ||
      descripcion.trim() !== '' ||
      etiquetas.length > 0 ||
      tipo !== 'Carta' ||
      rol !== 'Segundo' ||
      categoria !== 'Almuerzo' ||
      archivoImagen !== null;

  const handleAttemptClose = () => {
    if (isDirty) {
      setDiscardModalOpen(true);
    } else {
      onClose();
    }
  };

  // Referencias para accesibilidad y foco (RV-38 / RNF-13)
  const modalRef = useRef<HTMLDivElement | null>(null);
  const nombreInputRef = useRef<HTMLInputElement | null>(null);
  const rolSelectRef = useRef<HTMLSelectElement | null>(null);
  const categoriaSelectRef = useRef<HTMLSelectElement | null>(null);
  const precioInputRef = useRef<HTMLInputElement | null>(null);

  // Inicializar campos cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      if (producto) {
        setNombre(producto.nombre);
        setTipo(producto.tipo || 'Carta');
        setRol(producto.rol || 'Segundo');
        setCategoria(producto.categoria || 'Almuerzo');
        setPrecioStr(producto.precio != null ? producto.precio.toFixed(2) : '');
        setDescripcion(producto.descripcion || '');
        setEtiquetas(producto.etiquetas ? [...producto.etiquetas] : []);
        setPreviewImagenUrl(producto.imagenUrl ? resolveApiUrl(producto.imagenUrl) : null);
      } else {
        setNombre('');
        setTipo('Carta');
        setRol('Segundo');
        setCategoria('Almuerzo');
        setPrecioStr('');
        setDescripcion('');
        setEtiquetas([]);
        setPreviewImagenUrl(null);
      }
      setArchivoImagen(null);
      setQuitarImagen(false);
      setErrorImagen(null);
      setErrores({});
      setErrorServidor(null);
      setGuardando(false);

      // Foco automático en el campo Nombre (RV-38)
      setTimeout(() => {
        nombreInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, producto]);

  // Trampa de foco (Focus Trap) y cierre con Escape (Shneiderman / WCAG)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!guardando) {
          e.preventDefault();
          handleAttemptClose();
          return;
        }
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first?.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, guardando]);

  if (!isOpen) return null;

  // RV-42: Detectar si el precio cambió en edición para mostrar MSG-59
  const precioNumericoActual = parseFloat(precioStr.replace(',', '.')) || 0;
  const precioCambioEnEdicion =
    isEditing &&
    tipo === 'Carta' &&
    producto &&
    producto.precio != null &&
    !isNaN(precioNumericoActual) &&
    precioNumericoActual > 0 &&
    precioNumericoActual !== producto.precio;

  // Validación local antes de enviar (RV-33 a RV-38, RV-155, RV-156)
  const validarFormulario = (): boolean => {
    const nuevosErrores = validarProductoForm({
      nombre,
      tipo,
      categoria,
      rol,
      precioStr,
    });

    setErrores(nuevosErrores);

    // RV-38: El foco va al primer campo con error
    if (nuevosErrores.nombre) {
      nombreInputRef.current?.focus();
    } else if (nuevosErrores.categoria) {
      categoriaSelectRef.current?.focus();
    } else if (nuevosErrores.rol) {
      rolSelectRef.current?.focus();
    } else if (nuevosErrores.precio) {
      precioInputRef.current?.focus();
    }

    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;

    if (!validarFormulario()) return;

    setGuardando(true);
    setErrorServidor(null);

    const precioFinal =
      tipo === 'Carta' ? parseFloat(precioStr.trim().replace(',', '.')) : null;

    const payload = {
      nombre: normalizeText(nombre),
      tipo,
      categoria: tipo === 'Carta' ? categoria : null,
      rol: tipo === 'Componente' ? rol : null,
      precio: precioFinal,
      descripcion: descripcion.trim() ? descripcion.trim() : null,
      etiquetas: etiquetas.length > 0 ? etiquetas : null,
    };

    try {
      const hayCambioImagen = Boolean(archivoImagen || quitarImagen);
      if (hayCambioImagen) {
        await onSubmit(payload, {
          archivo: archivoImagen,
          quitarImagen: quitarImagen && !archivoImagen,
        });
      } else {
        await onSubmit(payload);
      }
    } catch (err: unknown) {
      const apiErr = err as ApiClientError;
      if (apiErr?.errors && typeof apiErr.errors === 'object') {
        const normalizedErrors: Record<string, string> = {};
        for (const [key, val] of Object.entries(apiErr.errors)) {
          normalizedErrors[key] = Array.isArray(val) ? String(val[0]) : String(val);
        }
        setErrores(normalizedErrors);
        if (normalizedErrors.nombre) nombreInputRef.current?.focus();
        else if (normalizedErrors.tipo) modalRef.current?.focus();
        else if (normalizedErrors.rol) rolSelectRef.current?.focus();
        else if (normalizedErrors.categoria) categoriaSelectRef.current?.focus();
        else if (normalizedErrors.precio) precioInputRef.current?.focus();
      } else {
        // MSG-53, MSG-216 u otros mensajes devueltos por el backend
        setErrorServidor(apiErr?.message || 'No se pudo completar la operación. Intente nuevamente.');
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-fill-strong/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={modalRef}
        className="bg-surface rounded-2xl max-w-lg w-full max-h-[calc(100vh-2rem)] flex flex-col overflow-hidden shadow-2xl border border-neutral-200 animate-in zoom-in-95 duration-200"
      >
        {/* Encabezado fijo con marca visual */}
        <ProductFormHeader
          isEditing={isEditing}
          onClose={handleAttemptClose}
          guardando={guardando}
        />

        {/* Formulario con scroll independiente */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0 scroll-thin">
            {/* Banner de error general del servidor (ej. MSG-53, MSG-216) */}
            {errorServidor && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-700 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-danger" />
                <span>{errorServidor}</span>
              </div>
            )}

            {/* Selector de Tipo de Producto (Carta vs Componente) */}
            <ProductTipoSelector
              tipo={tipo}
              onTipoChange={(t) => setTipo(t)}
              isEditing={isEditing}
              guardando={guardando}
            />

            {/* Campo 1: Nombre del producto (RV-33, RV-37) */}
            <ProductNombreField
              nombre={nombre}
              onNombreChange={(val) => {
                setNombre(val);
                if (errores.nombre) {
                  setErrores((prev) => ({ ...prev, nombre: '' }));
                }
              }}
              nombreInputRef={nombreInputRef}
              tipo={tipo}
              error={errores.nombre}
              guardando={guardando}
            />

            {/* CASO A: Producto de Carta (Categoría + Precio) */}
            {tipo === 'Carta' && (
              <ProductCartaFields
                categoria={categoria}
                onCategoriaChange={(cat) => {
                  setCategoria(cat);
                  if (errores.categoria) {
                    setErrores((prev) => ({ ...prev, categoria: '' }));
                  }
                }}
                categoriaSelectRef={categoriaSelectRef}
                precioStr={precioStr}
                onPrecioChange={(p) => {
                  setPrecioStr(p);
                  if (errores.precio) {
                    setErrores((prev) => ({ ...prev, precio: '' }));
                  }
                }}
                precioInputRef={precioInputRef}
                errores={errores}
                guardando={guardando}
                precioCambioEnEdicion={precioCambioEnEdicion}
              />
            )}

            {/* CASO B: Componente de Menú (Rol + Aviso sin precio) */}
            {tipo === 'Componente' && (
              <ProductComponenteFields
                rol={rol}
                onRolChange={(r) => {
                  setRol(r);
                  if (errores.rol) {
                    setErrores((prev) => ({ ...prev, rol: '' }));
                  }
                }}
                rolSelectRef={rolSelectRef}
                errores={errores}
                guardando={guardando}
              />
            )}

            {/* Descripción breve y etiquetas alimentarias opcionales */}
            <ProductDescripcionEtiquetasField
              descripcion={descripcion}
              onDescripcionChange={setDescripcion}
              etiquetas={etiquetas}
              onToggleEtiqueta={(etiquetaId) => {
                setEtiquetas((prev) =>
                  prev.includes(etiquetaId)
                    ? prev.filter((item) => item !== etiquetaId)
                    : [...prev, etiquetaId]
                );
              }}
              guardando={guardando}
              errorDescripcion={errores.descripcion}
            />

            {/* Foto opcional del producto */}
            <ProductImagenField
              previewUrl={previewImagenUrl}
              nombreProducto={nombre}
              errorImagen={errorImagen}
              guardando={guardando}
              onSeleccionarArchivo={(archivo) => {
                setArchivoImagen(archivo);
                setQuitarImagen(false);
                if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
                  setPreviewImagenUrl(URL.createObjectURL(archivo));
                }
              }}
              onQuitarImagen={() => {
                setArchivoImagen(null);
                setPreviewImagenUrl(null);
                setQuitarImagen(Boolean(producto?.imagenUrl));
              }}
              onErrorImagen={setErrorImagen}
            />
          </div>

          {/* Pie de modal fijo con botones de acción */}
          <ProductFormFooter
            onClose={handleAttemptClose}
            guardando={guardando}
            isEditing={isEditing}
            tipo={tipo}
          />
        </form>
      </div>

      {/* Modal de confirmación de descarte de cambios (Nielsen #5 / Shneiderman #6) */}
      <DiscardChangesModal
        isOpen={discardModalOpen}
        onClose={() => setDiscardModalOpen(false)}
        onConfirm={() => {
          setDiscardModalOpen(false);
          onClose();
        }}
        title="Tiene cambios sin guardar en el producto"
        description="¿Desea descartarlos? Se perderán los datos ingresados en el formulario."
      />
    </div>
  );
};

