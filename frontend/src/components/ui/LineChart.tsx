import React, { useId, useState } from 'react';
import { LineChart as LineChartIcon, Table2 } from 'lucide-react';

export interface LineChartDatum {
  label: string;
  value: number;
  formattedValue?: string;
  secondaryText?: string;
}

export interface LineChartProps {
  title: string;
  subtitle?: string;
  data: LineChartDatum[];
  labelHeader?: string;
  valueHeader?: string;
  secondaryHeader?: string;
  ariaSummary?: string;
  formatValue?: (val: number) => string;
  emptyMessage?: string;
}

export const LineChart: React.FC<LineChartProps> = ({
  title,
  subtitle,
  data,
  labelHeader = 'Fecha',
  valueHeader = 'Total',
  secondaryHeader,
  ariaSummary,
  formatValue = (v) => String(v),
  emptyMessage = 'No hay datos disponibles para graficar.',
}) => {
  const [mostrarTabla, setMostrarTabla] = useState(false);
  const titleId = useId();
  const gradId = useId().replace(/:/g, '');

  const maxVal = data.reduce((acc, d) => (d.value > acc ? d.value : acc), 0);
  const safeMax = maxVal > 0 ? maxVal : 1;

  const pico = data.reduce<LineChartDatum | null>(
    (best, curr) => (!best || curr.value > best.value ? curr : best),
    null
  );

  const resumenCalculado =
    ariaSummary ||
    (data.length === 0
      ? `${title}. ${emptyMessage}`
      : `${title}. ${data.length} puntos registrados. Valor más alto: ${pico?.label ?? ''} con ${
          pico ? pico.formattedValue ?? formatValue(pico.value) : ''
        }.`);

  const viewWidth = 640;
  const viewHeight = 250;
  const padLeft = 72;
  const padRight = 28;
  const padTop = 30;
  const padBottom = 42;
  const plotW = viewWidth - padLeft - padRight;
  const plotH = viewHeight - padTop - padBottom;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (data.length - 1)) * plotW;
    const y = padTop + plotH - (d.value / safeMax) * plotH;
    return { ...d, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    points.length > 1
      ? `M ${points[0].x} ${padTop + plotH} L ${points
          .map((p) => `${p.x} ${p.y}`)
          .join(' L ')} L ${points[points.length - 1].x} ${padTop + plotH} Z`
      : '';

  const gridSteps = [0, 0.5, 1];
  const labelStep = points.length > 8 ? Math.ceil(points.length / 6) : 1;

  return (
    <section
      aria-labelledby={titleId}
      className="bg-surface p-4 sm:p-5 rounded-2xl border border-neutral-200/80 shadow-2xs space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 id={titleId} className="text-sm font-bold text-ink flex items-center gap-2">
            <LineChartIcon className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
            <span>{title}</span>
          </h3>
          {subtitle && <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>}
        </div>

        {data.length > 0 && (
          <button
            type="button"
            onClick={() => setMostrarTabla((prev) => !prev)}
            aria-pressed={mostrarTabla}
            className="px-3 py-2 rounded-xl border border-neutral-200 bg-canvas hover:bg-neutral-100 text-xs font-semibold text-ink inline-flex items-center gap-1.5 transition-colors cursor-pointer min-h-[44px]"
          >
            {mostrarTabla ? (
              <>
                <LineChartIcon className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                <span>Ver como gráfico</span>
              </>
            ) : (
              <>
                <Table2 className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                <span>Ver como tabla</span>
              </>
            )}
          </button>
        )}
      </div>

      {data.length === 0 ? (
        <p className="text-xs text-ink-muted py-6 text-center">{emptyMessage}</p>
      ) : mostrarTabla ? (
        <div className="overflow-x-auto rounded-xl border border-neutral-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-canvas border-b border-line">
                <th scope="col" className="py-2.5 px-3 text-xs font-bold uppercase text-ink-muted">
                  {labelHeader}
                </th>
                <th
                  scope="col"
                  className="py-2.5 px-3 text-xs font-bold uppercase text-ink-muted text-right"
                >
                  {valueHeader}
                </th>
                {secondaryHeader && (
                  <th
                    scope="col"
                    className="py-2.5 px-3 text-xs font-bold uppercase text-ink-muted text-right"
                  >
                    {secondaryHeader}
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {data.map((d, idx) => (
                <tr key={`${d.label}-${idx}`} className="border-b border-line-soft last:border-b-0">
                  <td className="py-2.5 px-3 text-xs sm:text-sm font-semibold text-ink">
                    {d.label}
                  </td>
                  <td className="py-2.5 px-3 text-xs sm:text-sm font-bold text-accent text-right tabular-nums">
                    {d.formattedValue ?? formatValue(d.value)}
                  </td>
                  {secondaryHeader && (
                    <td className="py-2.5 px-3 text-xs text-ink-muted text-right tabular-nums">
                      {d.secondaryText ?? '—'}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${viewWidth} ${viewHeight}`}
            role="img"
            aria-label={resumenCalculado}
            className="w-full h-auto min-w-[320px]"
          >
            <title>{title}</title>
            <defs>
              <linearGradient id={`line-area-${gradId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Líneas de cuadrícula y eje Y */}
            {gridSteps.map((ratio) => {
              const y = padTop + plotH - ratio * plotH;
              const val = safeMax * ratio;
              return (
                <g key={ratio}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={viewWidth - padRight}
                    y2={y}
                    stroke="var(--color-line)"
                    strokeDasharray={ratio === 0 ? undefined : '4 4'}
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="var(--color-ink-muted)"
                  >
                    {formatValue(val)}
                  </text>
                </g>
              );
            })}

            {/* Área sombreada y línea principal */}
            {areaPath && <path d={areaPath} fill={`url(#line-area-${gradId})`} />}
            {points.length > 1 && (
              <polyline
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={polylinePoints}
              />
            )}

            {/* Marcadores con etiqueta directa de valor y eje X */}
            {points.map((p, idx) => {
              const mostrarEtiquetaValor = points.length <= 7 || idx % labelStep === 0 || idx === points.length - 1;
              const mostrarEtiquetaEje = idx % labelStep === 0 || idx === points.length - 1;
              const textoValor = p.formattedValue ?? formatValue(p.value);
              const etiquetaCorta = p.label.length > 10 ? p.label.slice(5) : p.label;

              return (
                <g key={`${p.label}-${idx}`}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="5"
                    fill="var(--color-primary)"
                    stroke="var(--color-surface)"
                    strokeWidth="2"
                  />
                  {mostrarEtiquetaValor && (
                    <text
                      x={p.x}
                      y={Math.max(14, p.y - 10)}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="var(--color-ink)"
                    >
                      {textoValor}
                    </text>
                  )}
                  {mostrarEtiquetaEje && (
                    <text
                      x={p.x}
                      y={padTop + plotH + 20}
                      textAnchor="middle"
                      fontSize="11"
                      fill="var(--color-ink-muted)"
                    >
                      {etiquetaCorta}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
};

export default LineChart;
