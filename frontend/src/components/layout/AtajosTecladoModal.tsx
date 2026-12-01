import React, { useRef } from 'react';
import { Keyboard } from 'lucide-react';
import { ModalWrapper } from '../ui/ModalWrapper';
import { Button } from '../ui/Button';
import { useAccesibilidadDialogo } from '../../hooks/useAccesibilidadDialogo';
import { ATAJOS_TECLADO_POR_PANTALLA } from '../../config/atajosTeclado';

export interface AtajosTecladoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AtajosTecladoModal: React.FC<AtajosTecladoModalProps> = ({ isOpen, onClose }) => {
  const anclaRef = useRef<HTMLDivElement>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);

  useAccesibilidadDialogo({ isOpen, onClose, anclaRef, focoInicialRef: cerrarRef });

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="Atajos de teclado"
      subtitle="Navegue más rápido sin interferir mientras escribe en campos de texto."
      icon={Keyboard}
      iconClassName="bg-brand-tint text-accent"
      maxWidth="2xl"
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <span className="text-xs text-ink-muted">
            Los atajos se desactivan automáticamente dentro de cuadros de texto.
          </span>
          <Button ref={cerrarRef} variant="primary" fullWidth={false} onClick={onClose}>
            Cerrar
          </Button>
        </div>
      }
    >
      <div ref={anclaRef} className="space-y-5">
        {ATAJOS_TECLADO_POR_PANTALLA.map((grupo) => (
          <section key={grupo.pantalla} aria-label={grupo.pantalla}>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
              {grupo.pantalla}
            </h3>
            <ul className="divide-y divide-line-soft rounded-xl border border-line bg-surface overflow-hidden">
              {grupo.atajos.map((atajo) => (
                <li
                  key={`${grupo.pantalla}-${atajo.teclas}`}
                  className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-xs sm:text-sm"
                >
                  <span className="text-ink">{atajo.descripcion}</span>
                  <kbd className="shrink-0 px-2 py-1 rounded-lg bg-canvas border border-line text-xs font-mono font-bold text-ink shadow-2xs">
                    {atajo.teclas}
                  </kbd>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </ModalWrapper>
  );
};

export default AtajosTecladoModal;
