-- ============================================
-- BASE DE DATOS: SISTEMA DE EMPLEADOS
-- ============================================

CREATE DATABASE empleado;

\c empleado

-- Tabla de usuarios del sistema
CREATE TABLE usuario (
    usu_correo VARCHAR(150) PRIMARY KEY,
    usu_clave  VARCHAR(80)  NOT NULL,
    usu_estado CHAR(1)
);

-- Usuario administrador inicial
INSERT INTO usuario VALUES ('admin@empresa.com', '123456', 'A');

-- Tabla de empleados
CREATE TABLE empleado (
    emp_id          SERIAL PRIMARY KEY,
    emp_cedula      VARCHAR(13),
    emp_nombre      VARCHAR(100),
    emp_apellido    VARCHAR(100),
    emp_direccion   VARCHAR(120),
    emp_telefono    VARCHAR(10),
    emp_tipo_sangre VARCHAR(5),
    emp_sueldo      NUMERIC(10,2)
);

-- Datos de ejemplo (opcional)
INSERT INTO empleado (emp_cedula, emp_nombre, emp_apellido, emp_direccion, emp_telefono, emp_tipo_sangre, emp_sueldo)
VALUES
  ('1712345678', 'Carlos',  'Guzmán',   'Av. Amazonas N24-01', '0991234567', 'O+', 850.00),
  ('1798765432', 'María',   'Torres',   'Calle Sucre 45',       '0987654321', 'A+', 920.50),
  ('1756432198', 'Luis',    'Morales',  'Av. Naciones Unidas',  '0993456789', 'B+', 760.00);
