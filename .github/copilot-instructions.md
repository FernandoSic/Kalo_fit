# Kal'O Fit - Instrucciones para Asistente de Codificación IA

## Resumen del Proyecto
Kal'O Fit es una aplicación de seguimiento de nutrición y actividad física con backend Node.js/Express y frontend React/Vite. Se integra con la API USDA FoodData Central para datos nutricionales y utiliza PostgreSQL con Sequelize ORM.

## Arquitectura y Stack Tecnológico

### Backend (Node.js/Express)
- **Framework**: Express.js con stack de middleware
- **Base de datos**: PostgreSQL con Sequelize ORM
- **Autenticación**: JWT con patrón de tokens de acceso/refresh
- **Logging**: Winston con rotación diaria (formato JSON)
- **APIs Externas**: Integración con USDA FoodData Central
- **Email**: Nodemailer para notificaciones

### Frontend (React/Vite)
- **Framework**: React 19 con Vite
- **UI**: Componentes Material-UI (MUI)
- **Enrutamiento**: React Router v7
- **Estilos**: Emotion (solución de estilos de MUI)
- **Cliente HTTP**: ApiClient personalizado con refresh automático de tokens

### Infraestructura
- **Contenedorización**: Docker Compose (backend, frontend, PostgreSQL)
- **Migraciones de BD**: Sequelize CLI
- **Entorno**: Archivos .env separados por servicio
- **Manejo de Fechas**: Luxon en backend (zonas horarias), dayjs en frontend (formateo)

## Patrones Arquitectónicos Clave

### 1. Flujo de Autenticación
```javascript
// Tokens de acceso en header Authorization: "Bearer <token>"
// Tokens de refresh en cookies HttpOnly
// Refresh automático manejado por ApiClient/TokenRefresher
app.use("/api/*", requireAuth); // Proteger rutas con middleware
```

### 2. Patrón de Controladores
```javascript
// Los controladores incluyen validación, lógica de negocio y manejo de errores
// Usar funciones helper para validaciones comunes
function validateNumber(value, fieldName, min = 0) {
  const num = Number(value);
  if (isNaN(num) || num < min) {
    return `${fieldName} debe ser un número >= ${min}`;
  }
  return null;
}
```

### 3. Asociaciones de Modelos
```javascript
// Modelos Sequelize con asociaciones explícitas
FoodLog.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
FoodLog.belongsTo(models.Food, { foreignKey: 'foodId', as: 'food' });
FoodLog.belongsToMany(models.Tag, {
  through: models.FoodLogTag,
  foreignKey: 'foodLogId',
  otherKey: 'tagId',
  as: 'tags'
});
```

### 4. Eliminaciones Suaves
```javascript
// Usar campo deletedAt en lugar de eliminaciones duras
where: { userId, deletedAt: null }
```

### 6. Cliente API con Refresh Automático
```javascript
// Frontend: ApiClient personalizado maneja refresh automático de tokens
const backendClient = new ApiClient(baseUrlApi, {}, tokenRefresher);
// Uso: await backendClient.get('/api/foodlogs');
```

### 7. Logging Estructurado JSON
```javascript
// Winston con formato JSON y rotación diaria
const logger = createLogger({
  format: format.combine(
    format.timestamp(),
    format.printf(info => JSON.stringify({
      timestamp: info.timestamp,
      level: info.level,
      pid: process.pid,
      reqId: req.metadata.reqId,
      message: info.message
    }))
  )
});
```

### Flujo de Desarrollo

### Configuración de Desarrollo Local
```bash
# 1. Clonar y configurar entorno
cp backend/.env-example backend/.env
cp frontend/.env-example frontend/.env

# 2. Instalar dependencias via Docker
docker compose run --rm backend npm install
docker compose run --rm frontend npm install

# 3. Iniciar servicios
docker compose up

# 4. Ejecutar migraciones de base de datos
docker compose exec backend npx sequelize db:migrate
```

### Operaciones de Base de Datos
```bash
# Crear migración
docker compose exec backend npx sequelize model:generate --name ModelName --attributes field:type

# Ejecutar migraciones
docker compose exec backend npx sequelize db:migrate

# Revertir última migración
docker compose exec backend npx sequelize db:migrate:undo

# Resetear base de datos
docker compose exec backend npx sequelize db:migrate:undo:all
```

### Manejo de Zona Horaria
```javascript
// Backend: Todas las fechas usan zona horaria America/Guatemala con Luxon
const date = DateTime.fromISO(value, { zone: 'America/Guatemala' });
const consumedAt = DateTime.now().setZone('America/Guatemala').toJSDate();

// Frontend: Formateo de fechas con dayjs
import dayjs from 'dayjs';
const formatted = dayjs(date).format('YYYY-MM-DD');
```

### Directorios y Archivos Clave
- `backend/models/` - Modelos Sequelize con asociaciones
- `backend/controllers/` - Lógica de negocio con validación
- `backend/routes/` - Definiciones de rutas con middleware `requireAuth`
- `backend/migrations/` - Evolución del esquema de base de datos
- `backend/config/` - Configuración de BD, logger, mailer
- `backend/middlewares/requireAuth.js` - Middleware de autenticación JWT
- `frontend/src/api/backendClient.js` - Cliente API con refresh automático
- `frontend/src/components/` - Componentes UI reutilizables con MUI

## Convenciones de Codificación

### Patrones Backend
- **Controladores**: Incluir validación de entrada, operaciones de BD, manejo de errores
- **Modelos**: Definir asociaciones en método `associate`
- **Rutas**: Aplicar middleware `requireAuth` a endpoints protegidos
- **Logging**: Usar logger Winston para logs JSON estructurados
- **Entorno**: Acceder via `process.env` con destructuring

### Patrones Frontend
- **Llamadas API**: Usar `backendClient` para todas las peticiones HTTP
- **Componentes**: Componentes Material-UI con estilos Emotion
- **Estado**: Estado local de componentes con hooks de React
- **Enrutamiento**: React Router con rutas protegidas
- **Manejo de Errores**: Try/catch con mensajes amigables para usuario

### Validación de Datos
```javascript
// Helpers de validación centralizados
function validateNumber(value, fieldName, min = 0) {
  if (value == null) return null;
  const num = Number(value);
  if (isNaN(num) || num < min) {
    return `${fieldName} must be a number greater than or equal to ${min}`;
  }
  return null;
}

function validateDate(value, fieldName) {
  if (!value) return null;
  const date = DateTime.fromISO(value, { zone: 'America/Guatemala' });
  if (!date.isValid) {
    return `${fieldName} must be a valid date`;
  }
  return null;
}
```

## Tareas y Patrones Comunes

### Agregar una Nueva Funcionalidad
1. **Base de datos**: Crear migración si se necesitan cambios de esquema
2. **Modelo**: Definir modelo Sequelize con asociaciones
3. **Controlador**: Implementar operaciones CRUD con validación
4. **Rutas**: Agregar rutas con middleware apropiado
5. **Frontend**: Crear componentes e integración API

### Integración API
```javascript
// Backend: Agregar ruta con middleware de auth
app.use("/api/new-feature", requireAuth, newRouter);

// Frontend: Usar backendClient
const data = await backendClient.get('/api/new-feature');
```

### Agregar Variables de Entorno
```javascript
// backend/.env
NEW_FEATURE_API_KEY=your_key_here

// backend/config/config.js
newFeature: {
  apiKey: process.env.NEW_FEATURE_API_KEY
}

// Uso
const { apiKey } = require('../config/config').newFeature;
```

## Dependencias Externas

### API FoodData Central (FDC)
- Usada para búsqueda de datos nutricionales
- Requiere clave API en `FDC_API_KEY`
- URL base: `https://api.nal.usda.gov/fdc/v1`

### Servicio de Email
- Usa Nodemailer para notificaciones
- Configurar en entorno: `EMAIL_SERVICE`, `EMAIL_USER`, `EMAIL_PASS`

## Testing y Validación

### Testing Manual
- Usar Postman/Insomnia para testing de API
- Revisar logs en directorio `backend/logs/`
- Verificar estado de BD con pgAdmin o psql

### Reglas de Validación
- Los registros de comida requieren `foodId` o `recipeId` (no ambos)
- Unidades requeridas al proporcionar `foodId`
- Calorías calculadas automáticamente desde datos de comida si no se proporcionan
- Validación de fechas usando librería Luxon con zona America/Guatemala en backend

## Solución de Problemas

### Problemas Comunes
- **Conexión BD**: Revisar contenedores Docker y variables .env
- **Errores CORS**: Verificar que `APP_ORIGIN` coincida con URL del frontend
- **Problemas de tokens**: Revisar secretos JWT y tiempos de expiración
- **Errores de migración**: Asegurar orden correcto de migraciones y dependencias

### Logs y Debugging
- **Logs de aplicación**: `backend/logs/combined-YYYY-MM-DD.json`
- **Logs de error**: `backend/logs/error-YYYY-MM-DD.json`
- **Logs de BD**: Revisar logs del contenedor PostgreSQL

## Consideraciones de Performance

### Consultas de Base de Datos
- Usar `include` para carga eager de asociaciones
- Implementar índices apropiados para campos consultados frecuentemente
- Usar consultas raw para agregaciones complejas

### Optimización API
- Implementar paginación para endpoints de listas
- Cachear respuestas de APIs externas cuando sea apropiado
- Usar transacciones de BD para operaciones multi-paso

Recuerda: Este código enfatiza integridad de datos, autenticación de usuario y diseño de API limpio. Siempre valida entradas, maneja errores con elegancia y mantiene los patrones establecidos para consistencia.
