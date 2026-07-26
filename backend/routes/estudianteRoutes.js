const router = require("express").Router();
const auth = require("../middleware/auth");
const { registrarAsistencia } = require("../controllers/estudianteController");

router.post("/asistencia", auth(["ESTUDIANTE"]), registrarAsistencia);

module.exports = router;
