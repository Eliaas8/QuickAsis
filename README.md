# QuickAsis

Sistema web de control de asistencia mediante códigos QR.

## Tecnologías

- HTML, CSS y JavaScript
- Node.js + Express
- MySQL
- JWT para autenticación
- bcrypt para contraseñas
- qrcode para generar códigos QR

## Instalación rápida en Windows

1. Descomprime el ZIP.
2. Abre la carpeta `QuickAsis` en VS Code.
3. Abre la terminal en la raíz del proyecto.
4. Ejecuta:

```powershell
powershell -ExecutionPolicy Bypass -File setup.ps1
```

5. Escribe la contraseña de `root` de MySQL cuando se solicite.
6. Cuando termine, ejecuta:

```powershell
npm run dev
```

7. Abre:

```text
http://localhost:3000
```

## Cuentas de prueba

### Profesor
- Correo: `profesor@quickasis.test`
- Contraseña: `Profesor123*`

### Estudiante
- Correo: `estudiante@quickasis.test`
- Contraseña: `Estudiante123*`

## Flujo del demo

1. Inicia sesión como profesor.
2. Crea una sesión de asistencia.
3. El sistema genera un QR temporal.
4. Abre otra ventana privada del navegador.
5. Inicia sesión como estudiante.
6. Escanea o pega el token de la sesión.
7. El sistema valida matrícula, sesión activa y duplicados.
8. Regresa como profesor para consultar los registros.

## Estructura

```text
QuickAsis/
├── backend/
├── frontend/
├── database/
├── scripts/
├── setup.ps1
├── package.json
└── README.md
```

## Seguridad

El archivo `.env` no se incluye en Git. El configurador lo crea localmente y guarda allí la contraseña de MySQL.
