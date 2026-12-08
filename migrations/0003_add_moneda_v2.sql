-- Migración: Agregar columna moneda y otros campos faltantes


ALTER TABLE autos ADD COLUMN moneda TEXT DEFAULT 'USD';
CREATE INDEX IF NOT EXISTS idx_autos_estado ON autos(estado);

