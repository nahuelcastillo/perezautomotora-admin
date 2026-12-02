-- SCRIPT COMPLETO DE MIGRACIÓN
-- Copia TODO esto en la consola SQL de Cloudflare D1 de una sola vez

ALTER TABLE autos ADD COLUMN cilindrada INTEGER;
ALTER TABLE autos ADD COLUMN color TEXT;
ALTER TABLE autos ADD COLUMN estado TEXT DEFAULT 'nuevo';
ALTER TABLE autos ADD COLUMN version TEXT;
ALTER TABLE autos ADD COLUMN deuda INTEGER DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_autos_estado ON autos(estado);
