import React from 'react';
import { Compass, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui';

export interface NotFoundPageProps {
  ruta?: string;
  onVolverAlInicio: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  ruta,
  onVolverAlInicio,
}) => {
  return (
    <main
      aria-labelledby="not-found-heading"
      className="min-h-screen w-full bg-canvas text-ink flex items-center justify-center p-6"
    >
      <section className="max-w-md w-full bg-surface rounded-2xl border border-line shadow-sm p-8 text-center">
        <div
          className="w-16 h-16 rounded-2xl bg-chip-accent-bg border border-amber-200 text-accent flex items-center justify-center mx-auto mb-5"
          aria-hidden="true"
        >
          <Compass className="w-8 h-8 stroke-[1.75]" />
        </div>

        <p className="text-xs font-bold uppercase tracking-wider text-accent mb-2">
          Error 404
        </p>

        <h1
          id="not-found-heading"
          className="text-2xl font-sans font-bold text-ink tracking-tight"
        >
          No encontramos la página
        </h1>

        <p className="text-sm text-ink-muted mt-3 leading-relaxed">
          La dirección que ingresó no existe o ya no se encuentra disponible. Puede
          volver al inicio para continuar usando el sistema.
        </p>

        {ruta && (
          <p className="mt-4 inline-block max-w-full truncate px-3 py-1.5 rounded-lg bg-canvas border border-line text-xs font-mono text-ink-muted">
            {ruta}
          </p>
        )}

        <div className="mt-6">
          <Button
            type="button"
            variant="primary"
            onClick={onVolverAlInicio}
            className="min-h-[44px] w-full sm:w-auto px-6 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver al inicio</span>
          </Button>
        </div>
      </section>
    </main>
  );
};

export default NotFoundPage;
