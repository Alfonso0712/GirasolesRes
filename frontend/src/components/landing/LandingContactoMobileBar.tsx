import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { HORARIO_RESTAURANTE } from '../../config/horarioRestaurante';

export const LandingContactoMobileBar: React.FC = () => {
  return (
    <nav
      aria-label="Contacto rápido"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-line shadow-lg px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto">
        <a
          href={HORARIO_RESTAURANTE.hrefTelefono}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
        >
          <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Llamar</span>
        </a>

        <a
          href={HORARIO_RESTAURANTE.hrefWhatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-success-text hover:bg-success text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>
    </nav>
  );
};
