const path = require("path");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const profesorRoutes = require("./routes/profesorRoutes");
const estudianteRoutes = require("./routes/estudianteRoutes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.get("/api/salud", async (req, res) => {
  const [rows] = await pool.query("SELECT NOW() AS fecha_servidor");
  res.json({
    estado: "ok",
    aplicacion: "QuickAsis",
    base_de_datos: "conectada",
    fecha_servidor: rows[0].fecha_servidor
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/profesor", profesorRoutes);
app.use("/api/estudiante", estudianteRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    mensaje: "Ocurrió un error interno",
    detalle: process.env.NODE_ENV === "development" ? err.message : undefined
  });
});

const PORT = Number(process.env.PORT || 3000);

async function iniciar() {
  try {
    await pool.query("SELECT 1");
    app.listen(PORT, () => {
      console.log(`QuickAsis disponible en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("No se pudo conectar con MySQL:", error.message);
    process.exit(1);
  }
}

iniciar();
