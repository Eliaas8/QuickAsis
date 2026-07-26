const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
require("dotenv").config();

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
  });

  try {
    const schema = fs.readFileSync(
      path.join(__dirname, "..", "database", "schema.sql"),
      "utf8"
    );
    await connection.query(schema);
    await connection.query(`USE \`${process.env.DB_NAME}\``);

    const profesorHash = await bcrypt.hash("Profesor123*", 12);
    const estudianteHash = await bcrypt.hash("Estudiante123*", 12);

    await connection.beginTransaction();

    await connection.query(
      `INSERT INTO usuarios (nombre, apellido, correo, contrasena, rol)
       VALUES ('Laura', 'Gómez', 'profesor@quickasis.test', ?, 'PROFESOR')
       ON DUPLICATE KEY UPDATE contrasena = VALUES(contrasena), estado = 'ACTIVO'`,
      [profesorHash]
    );

    await connection.query(
      `INSERT INTO usuarios (nombre, apellido, correo, contrasena, rol)
       VALUES ('Carlos', 'Pérez', 'estudiante@quickasis.test', ?, 'ESTUDIANTE')
       ON DUPLICATE KEY UPDATE contrasena = VALUES(contrasena), estado = 'ACTIVO'`,
      [estudianteHash]
    );

    const [[profUser]] = await connection.query(
      "SELECT id_usuario FROM usuarios WHERE correo = 'profesor@quickasis.test'"
    );
    const [[estUser]] = await connection.query(
      "SELECT id_usuario FROM usuarios WHERE correo = 'estudiante@quickasis.test'"
    );

    await connection.query(
      `INSERT INTO profesores (id_usuario, especialidad)
       VALUES (?, 'Bases de Datos')
       ON DUPLICATE KEY UPDATE especialidad = VALUES(especialidad), estado = 'ACTIVO'`,
      [profUser.id_usuario]
    );

    await connection.query(
      `INSERT INTO estudiantes (id_usuario, matricula, carrera)
       VALUES (?, 'UIP-2026-001', 'Ingeniería en Sistemas Computacionales')
       ON DUPLICATE KEY UPDATE carrera = VALUES(carrera), estado = 'ACTIVO'`,
      [estUser.id_usuario]
    );

    const [[prof]] = await connection.query(
      "SELECT id_profesor FROM profesores WHERE id_usuario = ?",
      [profUser.id_usuario]
    );
    const [[est]] = await connection.query(
      "SELECT id_estudiante FROM estudiantes WHERE id_usuario = ?",
      [estUser.id_usuario]
    );

    await connection.query(
      `INSERT INTO cursos (nombre_curso, codigo_curso, descripcion, id_profesor)
       VALUES ('Base de Datos', 'BDD-2026', 'Curso de demostración QuickAsis', ?)
       ON DUPLICATE KEY UPDATE id_profesor = VALUES(id_profesor), estado = 'ACTIVO'`,
      [prof.id_profesor]
    );

    const [[curso]] = await connection.query(
      "SELECT id_curso FROM cursos WHERE codigo_curso = 'BDD-2026'"
    );

    const [grupoRows] = await connection.query(
      `SELECT id_grupo FROM grupos
       WHERE id_curso = ? AND id_profesor = ? AND semestre = '2026-2'
       LIMIT 1`,
      [curso.id_curso, prof.id_profesor]
    );

    let idGrupo;
    if (grupoRows.length) {
      idGrupo = grupoRows[0].id_grupo;
    } else {
      const [result] = await connection.query(
        `INSERT INTO grupos
         (id_curso, id_profesor, semestre, horario, aula)
         VALUES (?, ?, '2026-2', 'Lunes 6:00 p.m.', 'Laboratorio 3')`,
        [curso.id_curso, prof.id_profesor]
      );
      idGrupo = result.insertId;
    }

    await connection.query(
      `INSERT INTO matriculas (id_estudiante, id_grupo, fecha_matricula, estado)
       VALUES (?, ?, CURDATE(), 'ACTIVA')
       ON DUPLICATE KEY UPDATE estado = 'ACTIVA'`,
      [est.id_estudiante, idGrupo]
    );

    const estados = [
      ["Presente", "PRE", "Registro dentro del tiempo establecido.", 1],
      ["Tardanza", "TAR", "Registro después del límite permitido.", 0.75],
      ["Falta justificada", "FJ", "Ausencia con justificación válida.", 0.5],
      ["Falta injustificada", "FI", "Ausencia sin justificación.", 0]
    ];

    for (const estado of estados) {
      await connection.query(
        `INSERT INTO estados_asistencia
         (nombre_estado, abreviatura, descripcion, puntuacion)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           nombre_estado = VALUES(nombre_estado),
           descripcion = VALUES(descripcion),
           puntuacion = VALUES(puntuacion)`,
        estado
      );
    }

    await connection.commit();

    console.log("Base de datos configurada correctamente.");
    console.log("Profesor: profesor@quickasis.test / Profesor123*");
    console.log("Estudiante: estudiante@quickasis.test / Estudiante123*");
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error("Error configurando la base de datos:", error.message);
  process.exit(1);
});
