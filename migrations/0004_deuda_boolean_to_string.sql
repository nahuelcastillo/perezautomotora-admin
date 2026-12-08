-- Migración: Convertir columna 'deuda' de BOOLEAN a TEXT
-- Cambiar de valores 1/0 a 'con deuda'/'sin deuda'

-- Crear tabla temporal con la estructura correcta
CREATE TABLE autos_new AS
SELECT 
    id,
    marca,
    modelo,
    año,
    precio,
    moneda,
    descripcion,
    kilometraje,
    cilindrada,
    color,
    estado,
    version,
    CASE 
        WHEN deuda = 1 THEN 'con deuda'
        WHEN deuda = 0 THEN 'sin deuda'
        ELSE 'sin deuda'
    END as deuda,
    fotos,
    createdAt
FROM autos;

-- Eliminar tabla original
DROP TABLE autos;

-- Renombrar tabla nueva
ALTER TABLE autos_new RENAME TO autos;

-- Recrear índices
CREATE INDEX IF NOT EXISTS idx_autos_estado ON autos(estado);

