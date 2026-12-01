import React from 'react';
import { ETIQUETAS_PRODUCTO, MAX_DESCRIPCION_PRODUCTO } from '../../../config/productoEtiquetas';

interface ProductDescripcionEtiquetasFieldProps {
  descripcion: string;
  onDescripcionChange: (valor: string) => void;
  etiquetas: string[];
  onToggleEtiqueta: (etiquetaId: string) => void;
  guardando: boolean;
  errorDescripcion?: string;
}

export const ProductDescripcionEtiquetasField: React.FC<ProductDescripcionEtiquetasFieldProps> = ({
  descripcion,
  onDescripcionChange,
  etiquetas,
  onToggleEtiqueta,
  guardando,
  errorDescripcion,
}) => {
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="campo-descripcion-producto" className="form-label-standard !mb-0">
            Descripción breve <span className="text-ink-muted font-normal">(opcional)</span>
          </label>
          <span className="text-xs text-ink-muted tabular-nums">
            {descripcion.length}/{MAX_DESCRIPCION_PRODUCTO}
          </span>
        </div>
        <textarea
          id="campo-descripcion-producto"
          rows={2}
          maxLength={MAX_DESCRIPCION_PRODUCTO}
          disabled={guardando}
          value={descripcion}
          onChange={(e) => onDescripcionChange(e.target.value)}
          placeholder="Ej. Lomo salteado al wok con cebolla morada, tomate y papas fritas."
          aria-invalid={Boolean(errorDescripcion)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 focus:border-accent focus:ring-2 focus:ring-amber-200 text-sm font-sans text-ink transition-all outline-none resize-none disabled:bg-neutral-100 disabled:text-neutral-500"
        />
        {errorDescripcion && (
          <p className="mt-1 text-xs text-danger-text font-medium">{errorDescripcion}</p>
        )}
      </div>

      <fieldset disabled={guardando} className="space-y-2">
        <legend className="form-label-standard">
          Etiquetas alimentarias <span className="text-ink-muted font-normal">(opcional)</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ETIQUETAS_PRODUCTO.map((etq) => {
            const Icono = etq.icon;
            const marcada = etiquetas.includes(etq.id);
            return (
              <label
                key={etq.id}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                  marcada
                    ? 'bg-amber-50/70 border-accent text-ink'
                    : 'bg-surface border-neutral-200 text-ink-muted hover:border-neutral-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={marcada}
                  onChange={() => onToggleEtiqueta(etq.id)}
                  className="w-4 h-4 rounded accent-primary cursor-pointer shrink-0"
                />
                <Icono className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                <span>{etq.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
};
