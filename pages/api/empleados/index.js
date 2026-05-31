import pool from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { buscar } = req.query;
    try {
      let query = 'SELECT * FROM empleado ORDER BY emp_id DESC';
      let params = [];

      if (buscar) {
        query = `SELECT * FROM empleado 
          WHERE emp_cedula ILIKE $1 OR emp_nombre ILIKE $1 OR emp_apellido ILIKE $1
          ORDER BY emp_id DESC`;
        params = [`%${buscar}%`];
      }

      const result = await pool.query(query, params);
      return res.status(200).json(result.rows);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Error al obtener empleados.' });
    }
  }

  if (req.method === 'POST') {
    const { emp_cedula, emp_nombre, emp_apellido, emp_direccion, emp_telefono, emp_tipo_sangre, emp_sueldo } = req.body;

    if (!emp_cedula || !emp_nombre || !emp_apellido) {
      return res.status(400).json({ error: 'Cédula, nombre y apellido son requeridos.' });
    }

    try {
      const result = await pool.query(
        `INSERT INTO empleado (emp_cedula, emp_nombre, emp_apellido, emp_direccion, emp_telefono, emp_tipo_sangre, emp_sueldo)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [emp_cedula, emp_nombre, emp_apellido, emp_direccion, emp_telefono, emp_tipo_sangre, emp_sueldo]
      );
      return res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Error al crear empleado.' });
    }
  }

  res.status(405).end();
}
