-- P32: Agregar columnas opcionales de capacidad y zona en public.mesas
-- Migración estrictamente aditiva (no modifica ni elimina columnas existentes).

ALTER TABLE public.mesas
    ADD COLUMN IF NOT EXISTS num_capacidad INTEGER NULL,
    ADD COLUMN IF NOT EXISTS nom_zona VARCHAR(40) NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'chk_mesas_num_capacidad'
    ) THEN
        ALTER TABLE public.mesas
            ADD CONSTRAINT chk_mesas_num_capacidad
            CHECK (num_capacidad IS NULL OR (num_capacidad >= 1 AND num_capacidad <= 50));
    END IF;
END $$;
