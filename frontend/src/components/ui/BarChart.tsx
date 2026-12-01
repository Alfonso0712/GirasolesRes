import React, { useId, useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';

export interface BarChartDatum {
  label: string;
  value: number;
  formattedValue?: string;
  secondaryLabel?: string;
}

export interface BarChartProps {
  title: string;
  subtitle?: string;
  data: BarChartDatum[];
  categoryHeader?: string;
  valueHeader?: string;
  secondaryHeader?: string;
  ariaSummary?: string;
  maxBars?: number;
  formatValue?: (val: number) => string;
  emptyMessage?: string;
}

export const BarChart: React.FC<BarChartProps> = ({
  title,
  subtitle,
  data,
  categoryHeader = 'Elemento',
  valueHeader = 'Valor',
  secondaryHeader,
  ariaSummary,
  maxBars = 8,
  formatValue = (v) => String(v),
  emptyMessage = 'No hay datos disponibles para graficar.',
}) => {
  const [mostrarTabla, setMostrarTabla] = useState(false);
  const patternId = useId().replace(/:/g, '');
  const titleId = useId();

  const items = data.slice(0, maxBars);
  const maxVal = items.reduce((acc, item) => (item.value > acc ? item.value : acc), 0);
  const safeMax = maxVal > 0 ? maxVal : 1;

  const resumenCalculado =
    ariaSummary ||
    (items.length === 0
      ? `${title}. ${emptyMessage}`
      : `${title}. ${items.length} elementos mostrados. Mayor valor: ${items[0].label} con ${
          items[0].formattedValue ?? formatValue(items[0].value)
        }.`);

  const rowHeight = 42;
  const topPad = 12;
  const bottomPad = 14;
  const labelWidth = 175;
  const valueAreaWidth = 135;
  const viewWidth = 640;
  const barAreaWidth = viewWidth - labelWidth - valueAreaWidth - 20;
  const viewHeight = Math.max(80, topPad + items.length * rowHeight + bottomPad);

  return (
    <section
      aria-labelledby={titleId}
      className="bg-surface p-4 sm:p-5 rounded-2xl border border-neutral-200/80 shadow-2xs space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 id={titleId} className="text-sm font-bold text-ink flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
            <span>{title}</span>
          </h3>
          {subtitle && <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setMostrarTabla((prev) => !prev)}
            aria-pressed={mostrarTabla}
            className="px-3 py-2 rounded-xl border border-neutral-200 bg-canvas hover:bg-neutral-100 text-xs font-semibold text-ink inline-flex items-center gap-1.5 transition-colors cursor-pointer min-h-[44px]"
          >
            {mostrarTabla ? (
              <>
                <BarChart3 className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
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

      {items.length === 0 ? (
        <p className="text-xs text-ink-muted py-6 text-center">{emptyMessage}</p>
      ) : mostrarTabla ? (
        <div className="overflow-x-auto rounded-xl border border-neutral-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-canvas border-b border-line">
                <th scope="col" className="py-2.5 px-3 text-xs font-bold uppercase text-ink-muted">
                  {categoryHeader}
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
              {items.map((item, idx) => (
                <tr key={`${item.label}-${idx}`} className="border-b border-line-soft last:border-b-0">
                  <td className="py-2.5 px-3 text-xs sm:text-sm font-semibold text-ink">
                    {item.label}
                  </td>
                  <td className="py-2.5 px-3 text-xs sm:text-sm font-bold text-accent text-right tabular-nums">
                    {item.formattedValue ?? formatValue(item.value)}
                  </td>
                  {secondaryHeader && (
                    <td className="py-2.5 px-3 text-xs text-ink-muted text-right tabular-nums">
                      {item.secondaryLabel ?? '—'}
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
              <pattern
                id={`bar-pattern-${patternId}`}
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="8" height="8" fill="var(--color-primary)" />
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="8"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="2.5"
                />
              </pattern>
            </defs>

            {items.map((item, idx) => {
              const y = topPad + idx * rowHeight;
              const widthPx = Math.max(4, Math.round((item.value / safeMax) * barAreaWidth));
              const etiquetaCorta =
                item.label.length > 24 ? `${item.label.slice(0, 23)}…` : item.label;
              const valorTexto = item.formattedValue ?? formatValue(item.value);
              const textoFinal = item.secondaryLabel
                ? `${valorTexto} (${item.secondaryLabel})`
                : valorTexto;

              return (
                <g key={`${item.label}-${idx}`} transform={`translate(0, ${y})`}>
                  <text
                    x={labelWidth - 10}
                    y={21}
                    textAnchor="end"
                    fontSize="12"
                    fontWeight={idx === 0 ? '700' : '600'}
                    fill="var(--color-ink)"
                  >
                    {etiquetaCorta}
                  </text>

                  {/* Fondo de pista */}
                  <rect
                    x={labelWidth}
                    y={6}
                    width={barAreaWidth}
                    height={22}
                    rx={6}
                    fill="var(--color-line-soft)"
                  />

                  {/* Barra de valor (patrón rayado en el #1 + color sólido en resto para no depender solo del color) */}
                  <rect
                    x={labelWidth}
                    y={6}
                    width={widthPx}
                    height={22}
                    rx={6}
                    fill={
                      idx === 0
                        ? `url(#bar-pattern-${patternId})`
                        : 'var(--color-accent)'
                    }
                    fillOpacity={idx === 0 ? 1 : 0.82}
                  />

                  {/* Etiqueta directa del valor */}
                  <text
                    x={labelWidth + barAreaWidth + 10}
                    y={21}
                    textAnchor="start"
                    fontSize="12"
                    fontWeight="700"
                    fill="var(--color-ink)"
                  >
                    {textoFinal}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
};

export default BarChart;
