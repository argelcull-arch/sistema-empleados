import pool from '../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { correo, clave } = req.body;

  if (!correo || !clave) {
    return res.status(400).json({ error: 'Todos los campos son requeridos.' });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM usuario WHERE usu_correo = $1 AND usu_clave = $2 AND usu_estado = 'A'",
      [correo, clave]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
    }

    return res.status(200).json({ success: true, correo: result.rows[0].usu_correo });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error del servidor.' });
  }
}
