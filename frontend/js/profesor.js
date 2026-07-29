const tokenAuth = localStorage.getItem("quickasis_token");
const usuario = JSON.parse(localStorage.getItem("quickasis_usuario") || "null");
let idSesionActual = null;

if (!tokenAuth || !usuario || usuario.rol !== "PROFESOR") {
  location.href = "/";
}

document.getElementById("bienvenida").textContent =
  `${usuario.nombre} ${usuario.apellido}`;

document.getElementById("salir").onclick = () => {
  localStorage.clear();
  location.href = "/";
};

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenAuth}`,
      ...(options.headers || {})
    }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.mensaje || "Error");
  return data;
}

async function cargarGrupos() {
  const grupos = await api("/api/profesor/grupos");
  const select = document.getElementById("grupo");
  select.innerHTML = grupos.map(g =>
    `<option value="${g.id_grupo}">${g.codigo_curso} - ${g.nombre_curso} (${g.semestre})</option>`
  ).join("");
}

document.getElementById("crearSesion").onclick = async () => {
  const mensaje = document.getElementById("mensaje");
  mensaje.textContent = "Generando...";
  try {
    const data = await api("/api/profesor/sesiones", {
      method: "POST",
      body: JSON.stringify({ id_grupo: Number(document.getElementById("grupo").value) })
    });
    idSesionActual = data.id_sesion;
    document.getElementById("qr").src = data.qr;
    document.getElementById("qr").hidden = false;
    document.getElementById("token").textContent = `Token: ${data.token}`;
    document.getElementById("sesionActual").textContent =
      `Sesión #${data.id_sesion} válida durante ${data.duracion_minutos} minutos.`;
    mensaje.textContent = "Sesión creada correctamente.";
    await cargarRegistros();
  } catch (error) {
    mensaje.textContent = error.message;
  }
};

async function cargarRegistros() {
  if (!idSesionActual) return;
  const rows = await api(`/api/profesor/sesiones/${idSesionActual}/registros`);
  document.getElementById("registros").innerHTML = rows.map(r => `
    <tr>
      <td>${r.nombre} ${r.apellido}</td>
      <td>${r.matricula}</td>
      <td>${r.nombre_estado}</td>
      <td>${new Date(r.fecha_hora_registro).toLocaleString("es-PA", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    })}</td>
  </tr>
`).join("");
}

document.getElementById("actualizar").onclick = cargarRegistros;

cargarGrupos().catch(error => {
  document.getElementById("mensaje").textContent = error.message;
});
