-- ============================================================================
-- Migración no destructiva: regla de asignación de prioridad exclusiva de soporte
-- Base de datos: PostgreSQL (Help Desk FIF)
--
-- Efecto:
-- 1. Permite que incidencias nuevas se registren con prioridad NULL ("Sin asignar").
-- 2. Elimina cualquier valor por defecto automático en la columna prioridad.
-- 3. Conserva intactas las prioridades ('Baja', 'Media', 'Alta') de todas las
--    incidencias existentes y mantiene la validación CHECK sobre valores no nulos.
-- ============================================================================

BEGIN;

ALTER TABLE incidencias
    ALTER COLUMN prioridad DROP NOT NULL,
    ALTER COLUMN prioridad DROP DEFAULT;

COMMIT;
