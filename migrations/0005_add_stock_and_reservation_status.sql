-- Migración: Agregar columna de stock
-- Agregar campo 'stock' (cantidad de unidades) - solo usado cuando estado es "nuevo"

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
    deuda,
    1 as stock,
    fotos,
    createdAt
FROM autos;

-- Eliminar tabla original
DROP TABLE autos;

-- Renombrar tabla nueva
ALTER TABLE autos_new RENAME TO autos;

-- Recrear índices
CREATE INDEX IF NOT EXISTS idx_autos_estado ON autos(estado);

