import type { LineaBorrador } from '../types/pedido';

export const BORRADOR_STORAGE_PREFIX = 'girasoles_borrador_mesa_v1';
export const BORRADOR_VERSION = 1;
export const BORRADOR_TTL_MS = 12 * 60 * 60 * 1000; // 12 horas

export interface BorradorPedidoGuardado {
  version: number;
  savedAt: number;
  lineas: LineaBorrador[];
  notas: string;
}

export function buildBorradorMesaKey(usuario: string, mesaId: string): string {
  const userNorm = usuario.trim().toLowerCase();
  const mesaNorm = String(mesaId).trim().toLowerCase();
  return `${BORRADOR_STORAGE_PREFIX}:${userNorm}:${mesaNorm}`;
}

export function guardarBorradorMesa(
  usuario: string,
  mesaId: string,
  lineas: LineaBorrador[],
  notas: string,
  now = Date.now()
): void {
  if (!usuario || !mesaId) return;
  const key = buildBorradorMesaKey(usuario, mesaId);
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (lineas.length === 0 && !notas.trim()) {
      sessionStorage.removeItem(key);
      return;
    }
    const payload: BorradorPedidoGuardado = {
      version: BORRADOR_VERSION,
      savedAt: now,
      lineas,
      notas,
    };
    sessionStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Si sessionStorage falla o no está disponible, el pedido sigue funcionando en memoria
  }
}

export function leerBorradorMesa(
  usuario: string,
  mesaId: string,
  now = Date.now()
): BorradorPedidoGuardado | null {
  if (!usuario || !mesaId) return null;
  const key = buildBorradorMesaKey(usuario, mesaId);
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<BorradorPedidoGuardado>;
    if (
      !parsed ||
      parsed.version !== BORRADOR_VERSION ||
      typeof parsed.savedAt !== 'number' ||
      !Array.isArray(parsed.lineas)
    ) {
      sessionStorage.removeItem(key);
      return null;
    }

    if (now - parsed.savedAt > BORRADOR_TTL_MS) {
      sessionStorage.removeItem(key);
      return null;
    }

    const notas = typeof parsed.notas === 'string' ? parsed.notas : '';
    if (parsed.lineas.length === 0 && !notas.trim()) {
      sessionStorage.removeItem(key);
      return null;
    }

    return {
      version: BORRADOR_VERSION,
      savedAt: parsed.savedAt,
      lineas: parsed.lineas,
      notas,
    };
  } catch {
    return null;
  }
}

export function eliminarBorradorMesa(usuario: string, mesaId: string): void {
  if (!usuario || !mesaId) return;
  const key = buildBorradorMesaKey(usuario, mesaId);
  try {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

export function limpiarTodosBorradoresMesa(): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    const keysToRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(`${BORRADOR_STORAGE_PREFIX}:`)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }
}
