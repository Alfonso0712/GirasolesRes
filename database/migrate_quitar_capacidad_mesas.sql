-- =============================================================================
-- Migración D1: Eliminar columna num_capacidad de la tabla mesas
-- =============================================================================
-- Propósito:
--   Alinear el módulo de Mesas con la especificación técnica del salón
--   «sin capacidad ni plano», conservando la columna nom_zona (agrupación y
--   filtro por zona de servicio).
--
-- ADVERTENCIA IMPORTANTE:
--   Ejecute un respaldo completo con pg_dump ANTES de aplicar este script:
--     pg_dump -U <usuario> -h <host> -F c -f respaldo_antes_d1.dump <base_datos>
--
-- Script idempotente (puede ejecutarse más de una vez sin error).
-- =============================================================================

BEGIN;

ALTER TABLE mesas
    DROP COLUMN IF EXISTS num_capacidad;

COMMIT;
