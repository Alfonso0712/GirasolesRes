-- =============================================================================
-- Migración D5: Agregar columna opcional url_imagen a la tabla productos
-- =============================================================================
-- Propósito:
--   Permitir almacenar de forma opcional la ruta pública de la foto de cada
--   producto para mostrarla en la toma de pedidos y en la carta pública.
--
-- ADVERTENCIA IMPORTANTE:
--   Ejecute un respaldo completo con pg_dump ANTES de aplicar este script:
--     pg_dump -U <usuario> -h <host> -F c -f respaldo_antes_d5.dump <base_datos>
--
-- Script idempotente (puede ejecutarse más de una vez sin error).
-- =============================================================================

BEGIN;

ALTER TABLE productos
    ADD COLUMN IF NOT EXISTS url_imagen VARCHAR(300) NULL;

COMMIT;
