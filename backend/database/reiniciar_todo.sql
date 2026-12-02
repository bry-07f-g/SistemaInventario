-- =====================================================================
-- REINICIAR TODO (versión 3)
-- Deja el sistema como recién instalado, para entregarlo sin datos de
-- prueba. Tiene DOS partes:
--
--  PARTE 1 (siempre): borra los movimientos y los objetos (con sus
--  precios) de todas las empresas. Las empresas y los usuarios quedan.
--
--  PARTE 2 (opcional): borra también las empresas, los usuarios y sus
--  permisos. El super administrador NUNCA se borra.
--
-- NO se puede deshacer. Después borra también las imágenes:
--  - Publicado: Cloudinary > Media Library > carpeta "inventario".
--  - En tu computador: la carpeta backend/uploads (deja el .gitkeep).
--
-- Funciona en MySQL Workbench y en TiDB (cada tabla lleva el nombre de la
-- base delante). En TiDB ejecuta cada sentencia por separado y EN ORDEN:
-- el orden respeta las llaves foráneas (primero lo que depende de otros).
-- =====================================================================

-- 0) Antes de borrar, mira cuánto hay
SELECT (
        SELECT COUNT(*)
        FROM inventario_db.movimientos
    ) AS movimientos,
    (
        SELECT COUNT(*)
        FROM inventario_db.productos
    ) AS objetos,
    (
        SELECT COUNT(*)
        FROM inventario_db.inventarios
    ) AS empresas,
    (
        SELECT COUNT(*)
        FROM inventario_db.usuarios
        WHERE
            es_super_admin = FALSE
    ) AS usuarios,
    (
        SELECT COUNT(*)
        FROM inventario_db.permisos
    ) AS permisos;

-- ===================== PARTE 1: historial y objetos ==================

-- 1) Primero los movimientos: apuntan a los objetos y a las empresas.
--    "WHERE id > 0" es por el modo seguro de Workbench (error 1175).
DELETE FROM inventario_db.movimientos WHERE id > 0;

-- 2) Luego los objetos (con su precio y su moneda)
DELETE FROM inventario_db.productos WHERE id > 0;

-- 3) Contadores de id otra vez en 1 (en TiDB a veces no bajan; no importa)
ALTER TABLE inventario_db.movimientos AUTO_INCREMENT = 1;

ALTER TABLE inventario_db.productos AUTO_INCREMENT = 1;

-- ============ PARTE 2 (OPCIONAL): empresas y usuarios ================
-- Si también quieres borrar las empresas y los usuarios de prueba,
-- ejecuta estas sentencias DESPUÉS de la parte 1. Si no, sáltatelas.

-- 4) Los permisos (unen usuarios con empresas)
DELETE FROM inventario_db.permisos WHERE usuario_id > 0;

-- 5) Los usuarios, MENOS el super administrador
DELETE FROM inventario_db.usuarios
WHERE
    id > 0
    AND es_super_admin = FALSE;

-- 6) Las empresas (ya no tienen objetos ni movimientos, así que se dejan)
DELETE FROM inventario_db.inventarios WHERE id > 0;

ALTER TABLE inventario_db.inventarios AUTO_INCREMENT = 1;

-- ========================= COMPROBACIÓN ==============================
-- Movimientos y objetos deben decir 0. Si hiciste la parte 2, también
-- empresas, usuarios y permisos; y super_admin debe decir 1.
SELECT (
        SELECT COUNT(*)
        FROM inventario_db.movimientos
    ) AS movimientos,
    (
        SELECT COUNT(*)
        FROM inventario_db.productos
    ) AS objetos,
    (
        SELECT COUNT(*)
        FROM inventario_db.inventarios
    ) AS empresas,
    (
        SELECT COUNT(*)
        FROM inventario_db.usuarios
        WHERE
            es_super_admin = FALSE
    ) AS usuarios,
    (
        SELECT COUNT(*)
        FROM inventario_db.permisos
    ) AS permisos,
    (
        SELECT COUNT(*)
        FROM inventario_db.usuarios
        WHERE
            es_super_admin = TRUE
    ) AS super_admin;