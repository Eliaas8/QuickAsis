const crypto = require("crypto");
const QRCode = require("qrcode");
const pool = require("../config/db");

async function obtenerProfesor(usuarioId) {
  const [rows] = await pool.query(
    "SELECT id_profesor FROM profesores WHERE id_usuario = ? LIMIT 1",
    [usuarioId]
  );
  return rows[0];
}

async function listarGrupos(req, res) {
  const profesor = await obtenerProfesor(req.usuario.id_usuario);
  if (!profesor) return res.status(404).json({ mensaje: "Profesor no encontrado" });

  const [rows] = await pool.query(
    `SELECT g.id_grupo, c.nombre_curso, c.codigo_curso, g.semestre, g.horario, g.aula
     FROM grupos g
     JOIN cursos c ON c.id_curso = g.id_curso
     WHERE g.id_profesor = ? AND g.estado = 'ACTIVO'
     ORDER BY c.nombre_curso`,
    [profesor.id_profesor]
  );

  res.json(rows);
}

async function crearSesion(req, res) {
  const { id_grupo } = req.body;
  const profesor = await obtenerProfesor(req.usuario.id_usuario);
  if (!profesor) return res.status(404).json({ mensaje: "Profesor no encontrado" });

  const [grupos] = await pool.query(
    "SELECT id_grupo FROM grupos WHERE id_grupo = ? AND id_profesor = ? AND estado = 'ACTIVO'",
    [id_grupo, profesor.id_profesor]
  );
  if (!grupos.length) {
    return res.status(403).json({ mensaje: "El grupo no pertenece al profesor" });
  }

  const minutos = Number(process.env.QR_MINUTES || 10);
  const token = crypto.randomBytes(32).toString("hex");

  const [result] = await pool.query(
    `INSERT INTO sesiones_asistencia
      (id_grupo, fecha, hora_inicio, hora_limite, codigo_token, estado)
     VALUES (?, CURDATE(), NOW(), DATE_ADD(NOW(), INTERVAL ? MINUTE), ?, 'ACTIVA')`,
    [id_grupo, minutos, token]
  );

  const payload = `${req.protocol}://${req.get("host")}/estudiante/?token=${token}`;
  const qrDataUrl = await QRCode.toDataURL(payload);

  res.status(201).json({
    mensaje: "Sesión creada",
    id_sesion: result.insertId,
    token,
    url: payload,
    qr: qrDataUrl,
    duracion_minutos: minutos
  });
}

async function listarRegistros(req, res) {
  const { id_sesion } = req.params;
  const profesor = await obtenerProfesor(req.usuario.id_usuario);

  const [sesiones] = await pool.query(
    `SELECT sa.id_sesion
     FROM sesiones_asistencia sa
     JOIN grupos g ON g.id_grupo = sa.id_grupo
     WHERE sa.id_sesion = ? AND g.id_profesor = ?`,
    [id_sesion, profesor.id_profesor]
  );

  if (!sesiones.length) {
    return res.status(403).json({ mensaje: "No tienes acceso a esta sesión" });
  }

  const [rows] = await pool.query(
    `SELECT u.nombre, u.apellido, e.matricula,
            ea.nombre_estado, ea.abreviatura,
            ra.fecha_hora_registro, ra.observacion
     FROM registros_asistencia ra
     JOIN estudiantes e ON e.id_estudiante = ra.id_estudiante
     JOIN usuarios u ON u.id_usuario = e.id_usuario
     JOIN estados_asistencia ea ON ea.id_estado = ra.id_estado
     WHERE ra.id_sesion = ?
     ORDER BY ra.fecha_hora_registro`,
    [id_sesion]
  );

  res.json(rows);
}

module.exports = { listarGrupos, crearSesion, listarRegistros };
