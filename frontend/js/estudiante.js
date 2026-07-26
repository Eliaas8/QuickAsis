const tokenAuth = localStorage.getItem("quickasis_token");
const usuario = JSON.parse(localStorage.getItem("quickasis_usuario") || "null");

if (!tokenAuth || !usuario || usuario.rol !== "ESTUDIANTE") {
  location.href = "/";
}

document.getElementById("bienvenida").textContent =
  `${usuario.nombre} ${usuario.apellido}`;

document.getElementById("salir").onclick = () => {
  localStorage.clear();
  location.href = "/";
};

const tokenUrl = new URLSearchParams(location.search).get("token");
if (tokenUrl) document.getElementById("tokenSesion").value = tokenUrl;

document.getElementById("registrar").onclick = async () => {
  const mensaje = document.getElementById("mensaje");
  mensaje.textContent = "Registrando...";

  try {
    const response = await fetch("/api/estudiante/asistencia", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenAuth}`
      },
      body: JSON.stringify({
        token: document.getElementById("tokenSesion").value.trim()
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.mensaje || "No se pudo registrar");

    mensaje.textContent = data.mensaje;
  } catch (error) {
    mensaje.textContent = error.message;
  }
};
