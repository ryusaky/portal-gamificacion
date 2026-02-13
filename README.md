# Sistema de Capacitación con Backend MySQL

Aplicación web completa de capacitación con backend Node.js/Express, base de datos MySQL, y verificación de cuenta por email.

## 📋 Requisitos Previos

- Node.js (v14 o superior)
- MySQL Server (v5.7 o superior)
- Cuenta de email para envío (Gmail o Mailtrap)

## 🚀 Instalación y Configuración

### 1. Configurar Base de Datos MySQL

```bash
# Conectar a MySQL
mysql -u root -p

# Cuando pida contraseña, ingresar: 123456

# Ejecutar script de inicialización
source backend/database/init.sql

# Verificar que las tablas se crearon
USE training_db;
SHOW TABLES;
```

### 2. Configurar Variables de Entorno del Backend

Editar el archivo `backend/.env` y configurar las credenciales de email:

**Opción A: Usar Gmail**
```env
EMAIL_SERVICE=gmail
EMAIL_USER=tu-email@gmail.com
EMAIL_PASSWORD=tu-contraseña-de-aplicacion
```

> **Nota**: Para Gmail, necesitas generar una "contraseña de aplicación":
> 1. Ve a https://myaccount.google.com/security
> 2. Activa "Verificación en 2 pasos"
> 3. Ve a "Contraseñas de aplicaciones"
> 4. Genera una contraseña para "Correo"

**Opción B: Usar Mailtrap (Recomendado para desarrollo)**
```env
# Comentar las líneas de Gmail y descomentar:
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=tu-usuario-mailtrap
EMAIL_PASSWORD=tu-contraseña-mailtrap
```

> **Nota**: Crear cuenta gratuita en https://mailtrap.io

### 3. Instalar Dependencias

Las dependencias del backend ya están instaladas. Si necesitas reinstalar:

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

### Registro de Usuario

1. Abrir http://localhost:5173/
2. Click en "Crear Cuenta Nueva"
3. Completar formulario:
   - **Usuario**: Nombre de usuario único
   - **Nombres**: Tu(s) nombre(s)
   - **Apellidos**: Tus apellidos
   - **DNI**: Exactamente 8 dígitos numéricos
   - **Email**: Email válido (recibirás verificación)
   - **Contraseña**: Mínimo 6 caracteres
   - **Confirmar Contraseña**: Debe coincidir
4. Click en "Crear Cuenta 🎉"
5. Verás mensaje: "¡Registro exitoso! Por favor revisa tu email..."

### Verificación de Email

1. Revisar bandeja de entrada del email registrado
2. Abrir email "Verifica tu cuenta - Plataforma de Capacitación"
3. Click en botón "Verificar mi cuenta"
4. Serás redirigido a la app con mensaje de éxito
5. Automáticamente redirigido al login

### Iniciar Sesión

1. Ingresar usuario y contraseña
2. Click en "Iniciar Sesión 🚀"
3. Si la cuenta NO está verificada:
   - Verás mensaje de error
   - Opción para reenviar email de verificación
4. Si la cuenta SÍ está verificada:
   - Acceso exitoso al dashboard

## 🗄️ Estructura de la Base de Datos

### Tabla `users`
```sql
- id: INT (PK, AUTO_INCREMENT)
- username: VARCHAR(50) UNIQUE
- nombres: VARCHAR(100)
- apellidos: VARCHAR(100)
- dni: VARCHAR(8) UNIQUE
- email: VARCHAR(100) UNIQUE
- password_hash: VARCHAR(255)
- is_verified: BOOLEAN (default: FALSE)
- verification_token: VARCHAR(255)
- created_at: TIMESTAMP
- verified_at: TIMESTAMP
```

### Otras Tablas
- `user_progress`: Progreso de capacitaciones
- `scores`: Puntajes de cuestionarios
- `achievements`: Logros desbloqueados

## 🔌 API Endpoints

### Autenticación

**POST** `/api/auth/register`
```json
{
  "username": "juan_perez",
  "nombres": "Juan Carlos",
  "apellidos": "Pérez García",
  "dni": "12345678",
  "email": "juan@empresa.com",
  "password": "password123"
}
```

**POST** `/api/auth/login`
```json
{
  "username": "juan_perez",
  "password": "password123"
}
```

**GET** `/api/auth/verify/:token`

**POST** `/api/auth/resend-verification`
```json
{
  "email": "juan@empresa.com"
}
```

## 🧪 Pruebas

### Verificar Backend
```bash
curl http://localhost:3001/api/health
```

Respuesta esperada:
```json
{
  "success": true,
  "message": "Backend API funcionando correctamente",
  "timestamp": "2026-02-13T..."
}
```

### Probar Registro
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test_user",
    "nombres": "Test",
    "apellidos": "Usuario",
    "dni": "12345678",
    "email": "test@example.com",
    "password": "test123"
  }'
```

## ⚠️ Solución de Problemas

### Error: "Cannot connect to MySQL"
- Verificar que MySQL está corriendo
- Verificar credenciales en `backend/.env`
- Verificar que la base de datos `training_db` existe

### Error: "Email not sent"
- Verificar credenciales de email en `backend/.env`
- Si usas Gmail, verificar contraseña de aplicación
- Revisar logs del backend para más detalles

### Error: "Token inválido o expirado"
- El token de verificación puede haber expirado
- Usar la opción "Reenviar email de verificación"

## 📁 Estructura del Proyecto

```
Prueba 1/
├── backend/
│   ├── config/
│   │   └── db.js                 # Configuración MySQL
│   ├── controllers/
│   │   └── auth.controller.js    # Lógica de autenticación
│   ├── routes/
│   │   └── auth.routes.js        # Rutas de API
│   ├── services/
│   │   └── email.service.js      # Servicio de email
│   ├── database/
│   │   └── init.sql              # Script de inicialización
│   ├── .env                      # Variables de entorno
│   ├── package.json
│   └── server.js                 # Servidor Express
├── src/
│   ├── components/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── VerifyEmail.jsx       # Nuevo
│   │   └── ...
│   ├── utils/
│   │   └── api.js                # Cliente API
│   └── App.jsx
└── README.md                     # Este archivo
```

## 🔐 Seguridad

- ✅ Contraseñas hasheadas con bcrypt
- ✅ Tokens JWT para sesiones
- ✅ Validación de entrada en backend
- ✅ Verificación de email obligatoria
- ✅ CORS configurado

## 📧 Configuración de Email para Producción

Para producción, se recomienda:
1. Usar un servicio SMTP profesional (SendGrid, AWS SES, etc.)
2. Configurar SPF, DKIM y DMARC
3. Usar variables de entorno seguras
4. Implementar rate limiting para envío de emails

## 🚀 Despliegue

Para producción:
1. Cambiar credenciales de MySQL
2. Usar variables de entorno seguras
3. Configurar HTTPS
4. Usar un servicio de email profesional
5. Implementar rate limiting
6. Agregar logging y monitoreo
