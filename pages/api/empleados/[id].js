import pool from '../../../lib/db';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { emp_cedula, emp_nombre, emp_apellido, emp_direccion, emp_telefono, emp_tipo_sangre, emp_sueldo } = req.body;

    if (!emp_cedula || !emp_nombre || !emp_apellido) {
      return res.status(400).json({ error: 'Cédula, nombre y apellido son requeridos.' });
    }

    try {
      const result = await pool.query(
        `UPDATE empleado SET emp_cedula=$1, emp_nombre=$2, emp_apellido=$3,
         emp_direccion=$4, emp_telefono=$5, emp_tipo_sangre=$6, emp_sueldo=$7
         WHERE emp_id=$8 RETURNING *`,
        [emp_cedula, emp_nombre, emp_apellido, emp_direccion, emp_telefono, emp_tipo_sangre, emp_sueldo, id]
      );
      if (result.rows.length === 0) return res.status(404).json({ error: 'Empleado no encontrado.' });
      return res.status(200).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Error al actualizar empleado.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      await pool.query('DELETE FROM empleado WHERE emp_id = $1', [id]);
      return res.status(200).json({ success: true });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Error al eliminar empleado.' });
    }
  }

  res.status(405).end();
}
