# 🛒 Sistema de Gestión para Minimarket

Sistema completo de gestión empresarial diseñado específicamente para minimarkets, con capacidad de expansión futura para servicios veterinarios.

## 📋 Características Principales

### 🏪 Módulo de Inventario
- Registro y actualización de productos
- Gestión de stock con alertas automáticas
- Búsqueda y filtrado avanzado
- Control de precios de compra y venta
- Categorización de productos

### 💰 Sistema de Ventas (POS)
- Interfaz rápida y optimizada para ventas
- Soporte para código de barras/SKU
- Cálculo automático de totales e impuestos
- Múltiples métodos de pago (efectivo, tarjeta, transferencia)
- Actualización automática del inventario
- Gestión de cambio y devoluciones

### 👥 Gestión de Proveedores
- Registro de información de proveedores
- Asociación de productos con proveedores
- Historial de compras

### 📊 Reportes y Dashboard
- Dashboard con KPIs en tiempo real
- Ranking de productos más vendidos
- Reportes de ventas diarias (cierre de caja)
- Historial completo de transacciones
- Análisis de ventas por período

### 🔒 Seguridad y Usuarios
- Sistema de autenticación con JWT
- Roles de usuario (Administrador, Cajero)
- Contraseñas encriptadas con bcrypt
- Control de acceso por módulos

## 🛠️ Stack Tecnológico

### Frontend
- **React 18** - Framework de UI
- **Tailwind CSS** - Estilos y diseño responsivo
- **React Router** - Navegación
- **Axios** - Peticiones HTTP
- **React Hook Form** - Gestión de formularios
- **Recharts** - Gráficas y visualizaciones

### Backend
- **Node.js** - Runtime de JavaScript
- **Express.js** - Framework web
- **Prisma** - ORM para PostgreSQL
- **JWT** - Autenticación y autorización
- **bcrypt** - Encriptación de contraseñas
- **express-validator** - Validación de datos

### Base de Datos
- **PostgreSQL** - Base de datos relacional

### DevOps
- **Docker** - Containerización
- **Docker Compose** - Orquestación de contenedores

## 📁 Estructura del Proyecto

```
minimarket-system/
├── backend/                 # API y lógica de negocio
│   ├── src/
│   │   ├── config/         # Configuración de la app
│   │   ├── controllers/    # Controladores de rutas
│   │   ├── middleware/     # Middlewares (auth, validation)
│   │   ├── models/         # Modelos de datos (Prisma)
│   │   ├── routes/         # Definición de rutas
│   │   ├── services/       # Lógica de negocio
│   │   ├── utils/          # Utilidades y helpers
│   │   └── index.js        # Punto de entrada
│   ├── prisma/             # Esquema y migraciones
│   ├── package.json
│   └── Dockerfile
│
├── frontend/               # Aplicación React
│   ├── public/            # Archivos estáticos
│   ├── src/
│   │   ├── components/    # Componentes reutilizables
│   │   ├── pages/         # Páginas principales
│   │   ├── services/      # Servicios API
│   │   ├── context/       # Context API (estado global)
│   │   ├── hooks/         # Custom hooks
│   │   ├── utils/         # Utilidades
│   │   ├── App.jsx        # Componente principal
│   │   └── main.jsx       # Punto de entrada
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml     # Orquestación de servicios
├── .env.example           # Variables de entorno ejemplo
├── .gitignore
└── README.md
```

## 🚀 Instalación y Configuración

### Prerequisitos
- Node.js 18+ 
- Docker y Docker Compose
- PostgreSQL (o usar el contenedor de Docker)

### 1. Clonar el Repositorio
```bash
git clone <repository-url>
cd minimarket-system
```

### 2. Configurar Variables de Entorno

#### Backend
Crea un archivo `.env` en la carpeta `backend/`:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/minimarket"
JWT_SECRET="tu_clave_secreta_muy_segura"
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

#### Frontend
Crea un archivo `.env` en la carpeta `frontend/`:
```env
VITE_API_URL=http://localhost:3000/api
```

**Nota:** Puedes copiar los archivos de ejemplo:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 3. Opción A: Instalación con Docker (Recomendado)
```bash
# Iniciar todos los servicios (esto incluye migraciones y seed automático)
docker-compose up -d

# Verificar que todo esté corriendo
docker-compose ps

# Ver logs en tiempo real (opcional)
docker-compose logs -f
```

**Nota:** El docker-compose está configurado para ejecutar automáticamente:
- ✅ Migraciones de base de datos
- ✅ Creación de usuarios iniciales (admin y cajero)
- ✅ Inicio de todos los servicios

### 3. Opción B: Instalación Manual

#### Backend
```bash
cd backend
npm install
npx prisma migrate dev
npx prisma generate
npm run seed  # Crear datos iniciales
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev

#### Con Docker:
- **Frontend**: http://localhost o http://localhost:80
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

#### Sin Docker (desarrollo):
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Prisma Studio**: http://localhost:5555 (ejecuta `npm run studio` en backend)

### Usuarios Iniciales
```
Administrador:
- Usuario: admin
- Contraseña: admin123
- Permisos: Acceso completo a todos los módulos

Cajero:
- Usuario: cajero
- Contraseña: cajero123
- Permisos: Punto de venta y consulta de productos
```

**⚠️ IMPORTANTE:** Cambia estas contraseñas antes de usar en producción.ontraseña: admin123

Cajero:
- Usuario: cajero
- Contraseña: cajero123
```

### API Endpoints Principales

#### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario (Admin)

#### Productos
- `GET /api/products` - Listar productos
- `POST /api/products` - Crear producto
- `PUT /api/products/:id` - Actualizar producto
- `DELETE /api/products/:id` - Eliminar producto
- `GET /api/products/low-stock` - Productos con stock bajo

#### Ventas
- `POST /api/sales` - Registrar venta
- `GET /api/sales` - Listar ventas
- `GET /api/sales/:id` - Detalle de venta
- `GET /api/sales/daily-report` - Reporte diario

#### Proveedores
- `GET /api/providers` - Listar proveedores
- `POST /api/providers` - Crear proveedor
- `PUT /api/providers/:id` - Actualizar proveedor

#### Dashboard
- `GET /api/dashboard/kpis` - Indicadores clave
- `GET /api/dashboard/top-products` - Productos más vendidos

## 📊 Modelo de Base de Datos

### Entidades Principales
- **User**: Usuarios del sistema
- **Product**: Productos del inventario
- **Category**: Categorías de productos
- **Provider**: Proveedores
- **Sale**: Ventas realizadas
- **SaleItem**: Ítems de cada venta
- **StockMovement**: Movimientos de inventario

## 🔧 Scripts Disponibles

### Backend
```bash
npm run dev          # Modo desarrollo con nodemon
npm start            # Producción
npm run migrate      # Ejecutar migraciones
npm run seed         # Poblar base de datos
npm test             # Ejecutar tests
```

### Frontend
```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build de producción
npm run preview      # Preview del build
npm run lint         # Linter
```

## 🏗️ Arquitectura y Escalabilidad

El sistema está diseñado con una arquitectura modular que permite:
- ✅ Separación clara de responsabilidades
- ✅ Fácil mantenimiento y testing
- ✅ Escalabilidad horizontal
- ✅ Integración futura del módulo veterinario sin reestructuración

### Próximas Características
- 📱 Aplicación móvil para inventario
- 🏥 Módulo de servicios veterinarios
- 📧 Notificaciones por email
- 📊 Reportes avanzados con BI
- 🔄 Sincronización offline

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT.

## 👨‍💻 Soporte

Para problemas o preguntas, por favor abre un issue en el repositorio.

---

**Desarrollado con ❤️ para la gestión eficiente de minimarkets**
