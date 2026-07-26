const form = document.getElementById("loginForm");
const mensaje = document.getElementById("mensaje");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  mensaje.textContent = "Validando...";

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        correo: document.getElementById("correo").value.trim(),
        contrasena: document.getElementById("contrasena").value
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.mensaje || "No se pudo iniciar sesión");

    localStorage.setItem("quickasis_token", data.token);
    localStorage.setItem("quickasis_usuario", JSON.stringify(data.usuario));

    if (data.usuario.rol === "PROFESOR") {
      location.href = "/profesor/";
    } else if (data.usuario.rol === "ESTUDIANTE") {
      location.href = "/estudiante/";
    } else {
      mensaje.textContent = "El panel de administrador todavía no está habilitado.";
    }
  } catch (error) {
    mensaje.textContent = error.message;
  }
});
