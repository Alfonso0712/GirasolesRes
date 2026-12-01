-- =============================================================================
-- Migración D7: Agregar columnas opcionales des_producto y etq_producto a productos
-- =============================================================================
-- Propósito:
--   Informar de forma opcional una breve descripción (máx. 160 caracteres) y
--   etiquetas alimentarias controladas (JSON array) por producto.
--
-- ADVERTENCIA IMPORTANTE:
--   Ejecute un respaldo completo con pg_dump ANTES de aplicar este script:
--     pg_dump -U <usuario> -h <host> -F c -f respaldo_antes_d7.dump <base_datos>
--
-- Script idempotente (puede ejecutarse más de una vez sin error).
-- =============================================================================

BEGIN;

ALTER TABLE productos
    ADD COLUMN IF NOT EXISTS des_producto VARCHAR(160) NULL;

ALTER TABLE productos
    ADD COLUMN IF NOT EXISTS etq_producto TEXT NULL;

COMMIT;
