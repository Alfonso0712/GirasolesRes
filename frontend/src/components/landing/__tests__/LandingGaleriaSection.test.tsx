import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import indexHtml from '../../../../index.html?raw';
import {
  LandingGaleriaSection,
  construirImagenesGaleria,
} from '../LandingGaleriaSection';

describe('LandingGaleriaSection y metadatos SEO/OG (D10)', () => {
  it('no renderiza nada cuando la carpeta de galería está vacía', () => {
    const { container } = render(<LandingGaleriaSection />);
    expect(container.firstChild).toBeNull();
  });

  it('renderiza rejilla responsiva con alt descriptivo y loading="lazy" cuando hay imágenes', () => {
    const imagenes = construirImagenesGaleria({
      '../../assets/galeria/lomo-saltado.webp': '/assets/lomo-saltado.webp',
      '../../assets/galeria/salon_principal.jpg': '/assets/salon_principal.jpg',
    });

    render(<LandingGaleriaSection imagenes={imagenes} />);

    const img1 = screen.getByRole('img', { name: 'Restaurante Girasoles — lomo saltado' });
    const img2 = screen.getByRole('img', { name: 'Restaurante Girasoles — salon principal' });
    expect(img1).toHaveAttribute('loading', 'lazy');
    expect(img2).toHaveAttribute('loading', 'lazy');
  });

  it('index.html incluye meta description, theme-color y etiquetas Open Graph (es_PE)', () => {
    expect(indexHtml).toContain('name="description"');
    expect(indexHtml).toContain('name="theme-color" content="#C74E00"');
    expect(indexHtml).toContain('property="og:title"');
    expect(indexHtml).toContain('property="og:description"');
    expect(indexHtml).toContain('property="og:type" content="website"');
    expect(indexHtml).toContain('property="og:locale" content="es_PE"');
  });
});
