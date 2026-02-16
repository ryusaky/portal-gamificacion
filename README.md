# Sistema de Capacitación con Backend MySQL

Aplicación web completa de capacitación con backend Node.js/Express, base de datos MySQL, verificación de cuenta por email, sistema de roles (RBAC) y panel de administración.

## 📖 Documentación

- [Estructura de Base de Datos](docs/DATABASE.md): Diagrama Entidad-Relación y diccionario de datos.

## 📋 Requisitos Previos

- Node.js (v14 o superior)
- MySQL Server (v5.7 o superior)
- Cuenta de email para envío (Gmail o Mailtrap)

## 🚀 Instalación y Configuración

### 1. Configurar Base de Datos MySQL

```bash
# Asegúrate de que MySQL esté corriendo y las credenciales en backend/.env sean correctas

# Ejecutar migraciones (creación de tablas)
cd backend
node database/migrate.js

# Poblar datos iniciales (cursos, lecciones, cuestionarios)
node database/seed.js
```

### 2. Configurar Variables de Entorno del Backend

Editar el archivo `backend/.env` y configurar las credenciales de email:

**Opción A: Usar Gmail**
```env
EMAIL_SERVICE=gmail
EMAIL_USER=tu-email@gmail.com
EMAIL_PASSWORD=tu-contraseña-de-aplicacion
```

> **Nota**: Para Gmail, necesitas generar una "contraseña de aplicación".

**Opción B: Usar Mailtrap (Recomendado para desarrollo)**
```env
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=tu-usuario-mailtrap
EMAIL_PASSWORD=tu-contraseña-mailtrap
```

### 3. Instalar Dependencias

```bash
cd backend
npm install
```

### 4. Iniciar Backend

```bash
cd backend
npm start
```

Deberías ver:
```
✅ Conexión exitosa a MySQL
🚀 Servidor backend iniciado en puerto 3001
📡 API disponible en: http://localhost:3001/api
```

### 5. Iniciar Frontend

En otra terminal:

```bash
# Desde la raíz del proyecto
npm run dev
```

El frontend estará disponible en: http://localhost:5173/

## 📝 Flujo de Uso

### Gamificación y Progreso

1. **Dashboard**: Visualiza tu rango, promedio de notas y módulos completados.
2. **Cursos**: Explora el catálogo dinámico cargado desde la base de datos.
3. **Quizzes**: Completa evaluaciones para ganar puntos y desbloquear logros.
4. **Ranking**: Compite con otros usuarios en el ranking global de campeones.

## 🗄️ Estructura de la Base de Datos

### Tablas Principales
- `users`: Gestión de cuentas, roles y verificación.
- `courses`: Catálogo de capacitaciones.
- `modules`: Secciones de cada curso.
- `lessons`: Contenido educativo.
- `quizzes`: Preguntas y respuestas de los cuestionarios.
- `user_progress`: Seguimiento de completitud por módulo.
- `scores`: Historial de calificaciones en cuestionarios.
- `achievements`: Logros definidos en el sistema.
- `user_achievements`: Logros desbloqueados por cada usuario.

## 👥 Roles y Permisos

| Rol | Descripción | Permisos Clave |
| :--- | :--- | :--- |
| **Administrador** (`admin`) | Gestión total del sistema | Crear/Editar/Eliminar usuarios, gestionar cursos y contenidos. |
| **Auditor** (`auditor`) | Acceso de consulta profesional | Listar usuarios, ver perfiles y reportes globales. |
| **Usuario** (`user`) | Usuario final | Realizar capacitaciones, ganar puntos y subir en el ranking. |

## 🔌 API Endpoints (Gamificación)

### Usuario y Progreso
- **GET** `/api/user/stats`: Estadísticas globales del usuario.
- **GET** `/api/user/leaderboard`: Ranking global Top 10.
- **GET** `/api/user/courses`: Lista de cursos disponibles.
- **GET** `/api/user/progress`: Progreso actual del usuario.
- **POST** `/api/user/scores`: Guardar resultado de un cuestionario.

### Administración
- **GET** `/api/admin/users`: Lista todos los usuarios.
- **PUT** `/api/admin/users/:id`: Actualizar rol o verificación.

## 📁 Estructura del Proyecto

```
├── backend/
│   ├── config/db.js              # Pool de conexiones MySQL
│   ├── controllers/
│   │   ├── auth.controller.js     # Auth y login
│   │   ├── user.controller.js     # Lógica de gamificación y perfil
│   │   └── admin.controller.js    # Gestión administrativa
│   ├── database/
│   │   ├── migrate.js             # Script de creación de tablas
│   │   ├── seed.js                # Script de población de datos
│   │   └── migrations.sql         # Definición del esquema SQL
│   ├── routes/                    # Definición de endpoints
│   └── server.js                  # Punto de entrada del backend
├── src/
│   ├── components/                # Componentes React (Quiz, Dashboard, etc)
│   ├── utils/api.js               # Cliente API centralizado
│   └── App.jsx                    # Gestión de estado y rutas
└── README.md
```

## 🔐 Seguridad
- ✅ Contraseñas hasheadas con bcrypt.
- ✅ Autenticación basada en JWT.
- ✅ RBAC (Control de Acceso Basado en Roles).
- ✅ Verificación de email obligatoria para acceso.
