const jwt = require("jsonwebtoken");

function auth(requiredRoles = []) {
  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ mensaje: "Token requerido" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (requiredRoles.length && !requiredRoles.includes(decoded.rol)) {
        return res.status(403).json({ mensaje: "No tienes permiso para esta acción" });
      }
      req.usuario = decoded;
      next();
    } catch {
      return res.status(401).json({ mensaje: "Token inválido o vencido" });
    }
  };
}

module.exports = auth;
