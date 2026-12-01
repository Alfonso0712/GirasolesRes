export type OcupacionMesa = 'Libre' | 'Ocupada';

export type FiltroEstadoMesa = 'todas' | 'libre' | 'ocupada';

export interface MesaItem {
  id: string;
  nombre: string;
  ocupacion: OcupacionMesa;
  activa: boolean;
  ocupadaDesde?: string | null;
  totalConsumo?: number | null;
  mozoId?: string | null;
  mozoNombre?: string | null;
}

export interface CrearMesaData {
  nombre: string;
}

export interface ActualizarMesaData {
  nombre: string;
}

export interface CambiarEstadoMesaData {
  activa: boolean;
}

export interface ResumenMesas {
  total: number;
  libres: number;
  ocupadas: number;
  inactivas: number;
}
