-- Ejecuta este script en tu base de datos (local o Railway) para crear las tablas.
-- En Railway la base ya se llama "railway", así que NO uses CREATE DATABASE allí.

-- Tabla del CRUD de clientes
CREATE TABLE IF NOT EXISTS info (
  dni      VARCHAR(8)   NOT NULL PRIMARY KEY,
  nombres  VARCHAR(150) NOT NULL,
  correo   VARCHAR(150) NOT NULL,
  celular  VARCHAR(9)   NOT NULL
);

-- Tabla del login (antes login.php)
CREATE TABLE IF NOT EXISTS academia (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  usuario  VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL
);

-- Tabla del formulario de contacto (antes envio.php)
CREATE TABLE IF NOT EXISTS datos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombres     VARCHAR(150),
  direction   VARCHAR(200),
  correo      VARCHAR(150),
  comentarios TEXT
);

-- Usuario de prueba para poder iniciar sesión (cámbialo)
INSERT INTO academia (usuario, password) VALUES ('admin', 'admin123');
