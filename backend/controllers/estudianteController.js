const pool = require("../config/db");

async function obtenerEstudiante(usuarioId) {
  const [rows] = await pool.query(
    "SELECT id_estudiante FROM estudiantes WHERE id_usuario = ? LIMIT 1",
    [usuarioId]
  );
  return rows[0];
}

async function registrarAsistencia(req, res) {
  const { token } = req.body;
  if (!token) return res.status(400).json({ mensaje: "Token requerido" });

  const estudiante = await obtenerEstudiante(req.usuario.id_usuario);
  if (!estudiante) return res.status(404).json({ mensaje: "Estudiante no encontrado" });

  const [sesiones] = await pool.query(
    `SELECT id_sesion, id_grupo, hora_inicio, hora_limite, estado
     FROM sesiones_asistencia
     WHERE codigo_token = ? LIMIT 1`,
    [token]
  );

  const sesion = sesiones[0];
  if (!sesion) return res.status(404).json({ mensaje: "QR o token inválido" });

  if (sesion.estado !== "ACTIVA") {
    return res.status(400).json({ mensaje: "La sesión no está activa" });
  }

  const [vigencia] = await pool.query(
    "SELECT NOW() <= ? AS vigente",
    [sesion.hora_limite]
  );
  if (!vigencia[0].vigente) {
    await pool.query(
      "UPDATE sesiones_asistencia SET estado = 'EXPIRADA' WHERE id_sesion = ?",
      [sesion.id_sesion]
    );
    return res.status(400).json({ mensaje: "El código QR ha expirado" });
  }

  const [matriculas] = await pool.query(
    `SELECT id_matricula FROM matriculas
     WHERE id_estudiante = ? AND id_grupo = ? AND estado = 'ACTIVA'`,
    [estudiante.id_estudiante, sesion.id_grupo]
  );
  if (!matriculas.length) {
    return res.status(403).json({ mensaje: "No estás matriculado en este grupo" });
  }

  const [estadoRows] = await pool.query(
    "SELECT id_estado FROM estados_asistencia WHERE abreviatura = 'PRE' LIMIT 1"
  );

  try {
    await pool.query(
      `INSERT INTO registros_asistencia
       (id_sesion, id_estudiante, id_estado, direccion_ip, dispositivo)
       VALUES (?, ?, ?, ?, ?)`,
      [
        sesion.id_sesion,
        estudiante.id_estudiante,
        estadoRows[0].id_estado,
        req.ip,
        req.headers["user-agent"] || null
      ]
    );
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ mensaje: "Ya registraste tu asistencia en esta sesión" });
    }
    throw error;
  }

  res.status(201).json({ mensaje: "Asistencia registrada correctamente" });
}

module.exports = { registrarAsistencia };
