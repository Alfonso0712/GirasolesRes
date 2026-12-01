import { useState, useEffect, useCallback, useMemo } from 'react';
import { reporteService } from '../services/reporteService';
import { pedidoService } from '../services/pedidoService';
import { esCategoriaDeCarta } from '../components/pedidos/CatalogoPedido';
import type { ProductoMenuPedido } from '../types/pedido';

const MAX_MAS_PEDIDOS = 8;
const INTERVALO_ACTUALIZACION_MS = 30000;

interface UsePlatosMasPedidosOptions {
  token: string;
  rol?: string;
  catalogo: ProductoMenuPedido[];
  enabled?: boolean;
}

function obtenerRangoUltimos7Dias(): { desde: string; hasta: string } {
  const hoy = new Date();
  const hace7 = new Date(hoy);
  hace7.setDate(hoy.getDate() - 6);
  const aIso = (d: Date) => d.toISOString().split('T')[0];
  return { desde: aIso(hace7), hasta: aIso(hoy) };
}

export function usePlatosMasPedidos({
  token,
  rol,
  catalogo,
  enabled = true,
}: UsePlatosMasPedidosOptions): {
  platosMasPedidos: ProductoMenuPedido[];
  recargarMasPedidos: () => Promise<void>;
} {
  const [rankingIds, setRankingIds] = useState<string[]>([]);

  const recargarMasPedidos = useCallback(async () => {
    if (!enabled || !token) {
      setRankingIds([]);
      return;
    }

    try {
      // 1. Si el usuario es Administrador, aprovechar el endpoint real de reportes de platos
      if (rol === 'Administrador' && typeof reporteService.obtenerReportePlatos === 'function') {
        const { desde, hasta } = obtenerRangoUltimos7Dias();
        const reporte = await reporteService.obtenerReportePlatos(token, desde, hasta);
        if (reporte && Array.isArray(reporte.platos) && reporte.platos.length > 0) {
          const ordenados = [...reporte.platos]
            .filter((p) => p.cantidad > 0 && p.activo)
            .sort((a, b) => b.cantidad - a.cantidad)
            .map((p) => p.productoId);
          setRankingIds(ordenados);
          return;
        }
      }

      // 2. Para Mozo/Cajero (o si reportes no devolvió datos), calcular desde pedidos recientes disponibles
      if (
        typeof pedidoService.listarPedidos !== 'function' ||
        typeof pedidoService.obtenerDetalleCompleto !== 'function'
      ) {
        setRankingIds([]);
        return;
      }

      const listado = await pedidoService.listarPedidos({ pagina: 1, tamano: 15 }, token);
      const pedidosValidos = (listado?.items ?? [])
        .filter((item) => !item.estado.toLowerCase().includes('anulado'))
        .slice(0, 12);

      if (pedidosValidos.length === 0) {
        setRankingIds([]);
        return;
      }

      const detalles = await Promise.allSettled(
        pedidosValidos.map((p) => pedidoService.obtenerDetalleCompleto(p.id, token))
      );

      const conteoPorProducto = new Map<string, number>();
      detalles.forEach((res) => {
        if (res.status !== 'fulfilled' || !res.value?.lineas) return;
        res.value.lineas.forEach((linea) => {
          if (!linea.productoId) return;
          conteoPorProducto.set(
            linea.productoId,
            (conteoPorProducto.get(linea.productoId) ?? 0) + (linea.cantidad || 1)
          );
        });
      });

      const ordenados = Array.from(conteoPorProducto.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([productoId]) => productoId);

      setRankingIds(ordenados);
    } catch {
      // No interrumpir la toma de pedidos si no hay datos de ventas recientes
    }
  }, [enabled, token, rol]);

  useEffect(() => {
    void recargarMasPedidos();
    if (!enabled || !token) return;

    const timer = setInterval(() => {
      void recargarMasPedidos();
    }, INTERVALO_ACTUALIZACION_MS);

    return () => clearInterval(timer);
  }, [enabled, token, recargarMasPedidos]);

  const platosMasPedidos = useMemo(() => {
    if (rankingIds.length === 0 || catalogo.length === 0) return [];
    const mapaCatalogo = new Map<string, ProductoMenuPedido>();
    catalogo.forEach((prod) => {
      if (esCategoriaDeCarta(prod.categoria, prod.rol)) {
        mapaCatalogo.set(prod.id, prod);
      }
    });

    const resultado: ProductoMenuPedido[] = [];
    for (const id of rankingIds) {
      const encontrado = mapaCatalogo.get(id);
      if (encontrado) {
        resultado.push(encontrado);
        if (resultado.length >= MAX_MAS_PEDIDOS) break;
      }
    }
    return resultado;
  }, [rankingIds, catalogo]);

  return {
    platosMasPedidos,
    recargarMasPedidos,
  };
}

export default usePlatosMasPedidos;
