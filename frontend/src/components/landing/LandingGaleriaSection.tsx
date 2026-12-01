import React from 'react';
import { Camera } from 'lucide-react';

export interface GaleriaImagen {
  src: string;
  alt: string;
}

const galeriaModules = import.meta.glob<string>(
  '../../assets/galeria/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, import: 'default' }
);

export function construirImagenesGaleria(modulos: Record<string, string>): GaleriaImagen[] {
  return Object.entries(modulos)
    .sort(([rutaA], [rutaB]) => rutaA.localeCompare(rutaB, 'es'))
    .map(([ruta, src]) => {
      const archivo = ruta.split('/').pop() ?? '';
      const base = archivo.replace(/\.[^.]+$/, '');
      const legible = base
        .replace(/[-_]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      return {
        src,
        alt: legible
          ? `Restaurante Girasoles — ${legible}`
          : 'Fotografía de Restaurante Girasoles',
      };
    });
}

const IMAGENES_GALERIA_DEFECTO = construirImagenesGaleria(galeriaModules);

export interface LandingGaleriaSectionProps {
  imagenes?: GaleriaImagen[];
}

export const LandingGaleriaSection: React.FC<LandingGaleriaSectionProps> = ({
  imagenes = IMAGENES_GALERIA_DEFECTO,
}) => {
  if (imagenes.length === 0) {
    return null;
  }

  return (
    <section
      id="galeria"
      aria-labelledby="galeria-titulo"
      className="py-16 lg:py-24 bg-surface border-b border-line"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-chip-accent-bg border border-chip-accent-border text-primary text-xs font-bold uppercase tracking-wider">
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Galería</span>
          </span>
          <h2
            id="galeria-titulo"
            className="text-3xl sm:text-4xl font-extrabold text-brand-dark mt-2"
          >
            Nuestros platos y ambiente
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {imagenes.map((imagen) => (
            <figure
              key={imagen.src}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-canvas shadow-xs"
            >
              <img
                src={imagen.src}
                alt={imagen.alt}
                loading="lazy"
                decoding="async"
                className="w-full aspect-[16/10] object-cover"
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};
