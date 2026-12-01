-- =====================================================================
-- MIGRACIÓN A LA VERSIÓN 3: precios, tasa de cambio y permiso Dashboard
--
-- Se ejecuta UNA sola vez sobre una base que ya está en la versión 2.1.
-- En TiDB: ejecuta cada sentencia por separado (una a la vez) y en el
-- orden en que están. Si alguna dice "Duplicate column", esa parte ya
-- estaba hecha: sigue con la siguiente.
-- =====================================================================

-- 1) Precio por unidad de cada objeto y la moneda en que se escribió
ALTER TABLE inventario_db.productos
ADD COLUMN precio DECIMAL(14, 2) NULL AFTER cantidad_minima;

ALTER TABLE inventario_db.productos
ADD COLUMN moneda CHAR(3) NULL AFTER precio;

-- 2) Cada movimiento guarda el precio, la moneda y la tasa de ese día
ALTER TABLE inventario_db.movimientos
ADD COLUMN precio DECIMAL(14, 2) NULL AFTER cantidad;

ALTER TABLE inventario_db.movimientos
ADD COLUMN moneda CHAR(3) NULL AFTER precio;

ALTER TABLE inventario_db.movimientos
ADD COLUMN tasa DECIMAL(12, 4) NULL AFTER moneda;

-- 3) Permiso nuevo: ver el dashboard
ALTER TABLE inventario_db.permisos
ADD COLUMN puede_dashboard BOOLEAN NOT NULL DEFAULT FALSE AFTER puede_despachar;

-- 4) Tabla con la tasa de cambio (una sola fila)
CREATE TABLE IF NOT EXISTS inventario_db.tasa_cambio (
    id TINYINT PRIMARY KEY,
    cop_por_usd DECIMAL(12, 4) NOT NULL,
    fuente VARCHAR(100) NOT NULL,
    actualizada_en DATETIME NOT NULL
);