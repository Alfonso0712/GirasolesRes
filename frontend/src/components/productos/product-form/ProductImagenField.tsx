import React, { useRef } from 'react';
import { ImagePlus, Trash2, AlertCircle } from 'lucide-react';

export const MAX_IMAGEN_BYTES = 2 * 1024 * 1024; // 2 MB
const TIPOS_IMAGEN_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'image/webp']);

interface ProductImagenFieldProps {
  previewUrl: string | null;
  nombreProducto: string;
  errorImagen: string | null;
  guardando: boolean;
  onSeleccionarArchivo: (archivo: File) => void;
  onQuitarImagen: () => void;
  onErrorImagen: (mensaje: string | null) => void;
}

export const ProductImagenField: React.FC<ProductImagenFieldProps> = ({
  previewUrl,
  nombreProducto,
  errorImagen,
  guardando,
  onSeleccionarArchivo,
  onQuitarImagen,
  onErrorImagen,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    if (!TIPOS_IMAGEN_PERMITIDOS.has(archivo.type)) {
      onErrorImagen('Formato no admitido. Seleccione una imagen JPEG, PNG o WebP.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    if (archivo.size > MAX_IMAGEN_BYTES) {
      onErrorImagen('La imagen supera el máximo permitido de 2 MB.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    onErrorImagen(null);
    onSeleccionarArchivo(archivo);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      <label htmlFor="campo-imagen-producto" className="form-label-standard">
        Foto del producto <span className="text-ink-muted font-normal">(opcional)</span>
      </label>

      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl border border-neutral-200 bg-neutral-50/50">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={nombreProducto.trim() || 'Vista previa del producto'}
            className="w-16 h-16 rounded-xl object-cover border border-neutral-200 shrink-0"
          />
        ) : (
          <div className="w-16 h-16 rounded-xl border border-dashed border-neutral-300 bg-surface flex items-center justify-center text-neutral-400 shrink-0">
            <ImagePlus className="w-6 h-6" aria-hidden="true" />
          </div>
        )}

        <div className="flex-1 min-w-[180px] space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              id="campo-imagen-producto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={guardando}
              onChange={handleChange}
              className="sr-only"
            />
            <button
              type="button"
              disabled={guardando}
              onClick={() => inputRef.current?.click()}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-neutral-200 bg-surface hover:bg-neutral-100 text-ink text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <ImagePlus className="w-4 h-4 text-accent" aria-hidden="true" />
              <span>{previewUrl ? 'Cambiar imagen' : 'Subir imagen'}</span>
            </button>

            {previewUrl && (
              <button
                type="button"
                disabled={guardando}
                onClick={() => {
                  onErrorImagen(null);
                  onQuitarImagen();
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-danger-text text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Quitar imagen</span>
              </button>
            )}
          </div>
          <p className="text-xs text-ink-muted">
            Formatos JPEG, PNG o WebP. Tamaño máximo 2 MB.
          </p>
        </div>
      </div>

      {errorImagen && (
        <p role="alert" className="text-xs text-danger-text font-medium flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{errorImagen}</span>
        </p>
      )}
    </div>
  );
};
