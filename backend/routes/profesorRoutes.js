const router = require("express").Router();
const auth = require("../middleware/auth");
const {
  listarGrupos,
  crearSesion,
  listarRegistros
} = require("../controllers/profesorController");

router.get("/grupos", auth(["PROFESOR"]), listarGrupos);
router.post("/sesiones", auth(["PROFESOR"]), crearSesion);
router.get("/sesiones/:id_sesion/registros", auth(["PROFESOR"]), listarRegistros);

module.exports = router;
