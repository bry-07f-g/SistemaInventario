-- =====================================================================
-- LIMPIAR HISTORIAL (versión 3)
-- Borra SOLO los movimientos (entradas, salidas y despachos pendientes)
-- de TODAS las empresas. Los objetos, sus precios, las empresas y los
-- usuarios se quedan como están.
--
-- Qué pasa después:
--  - La cantidad de cada objeto NO cambia: el historial nuevo ya no
--    explicará el stock que ya existe.
--  - El Dashboard queda en cero (sus gráficas salen del historial).
--  - Los precios de los objetos se conservan; solo se pierde la "foto"
--    del precio que guardaba cada movimiento.
-- NO se puede deshacer.
--
-- Funciona igual en MySQL Workbench y en TiDB: cada tabla lleva el
-- nombre de la base delante (inventario_db.tabla). En TiDB ejecuta cada
-- sentencia por separado.
-- =====================================================================

-- 1) Antes de borrar, mira cuántos hay (y cuántos pendientes)
SELECT
    COUNT(*) AS movimientos_a_borrar,
    SUM(estado = 'pendiente') AS pendientes_a_borrar
FROM inventario_db.movimientos;

-- 2) Borra todos los movimientos. "WHERE id > 0" es para que Workbench
--    (modo seguro, error 1175) lo permita: el id siempre es mayor que 0.
DELETE FROM inventario_db.movimientos WHERE id > 0;

-- 3) Reinicia el contador: el próximo movimiento tendrá id 1 otra vez.
--    (En TiDB el contador no siempre baja; no importa, no afecta nada.)
ALTER TABLE inventario_db.movimientos AUTO_INCREMENT = 1;

-- 4) Comprobación: debe decir 0
SELECT COUNT(*) AS movimientos_que_quedan
FROM inventario_db.movimientos;