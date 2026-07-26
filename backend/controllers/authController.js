const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

async function login(req, res) {
  const { correo, contrasena } = req.body;

  if (!correo || !contrasena) {
    return res.status(400).json({ mensaje: "Correo y contraseña son obligatorios" });
  }

  const [rows] = await pool.query(
    `SELECT id_usuario, nombre, apellido, correo, contrasena, rol, estado
     FROM usuarios WHERE correo = ? LIMIT 1`,
    [correo]
  );

  const usuario = rows[0];
  if (!usuario || usuario.estado !== "ACTIVO") {
    return res.status(401).json({ mensaje: "Credenciales incorrectas" });
  }

  const coincide = await bcrypt.compare(contrasena, usuario.contrasena);
  if (!coincide) {
    return res.status(401).json({ mensaje: "Credenciales incorrectas" });
  }

  const token = jwt.sign(
    {
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo: usuario.correo,
      rol: usuario.rol
    },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

  res.json({
    mensaje: "Inicio de sesión correcto",
    token,
    usuario: {
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo: usuario.correo,
      rol: usuario.rol
    }
  });
}

module.exports = { login };
