# 🚀 Guía de Inicio Rápido

## Instalación Rápida con Docker (Recomendado)

1. **Clonar y configurar**
```bash
cd "G:\General File Folder\Project Folder\New folder (3)"
cp .env.example .env
```

2. **Iniciar con Docker**
```bash
docker-compose up -d
```

3. **Acceder al sistema**
- Frontend: http://localhost
- Backend API: http://localhost:3000

---

## Instalación Manual (Desarrollo)

### 1. Base de Datos
```bash
# Instalar PostgreSQL o usar Docker
docker run --name minimarket-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=minimarket -p 5432:5432 -d postgres:15-alpine
```

### 2. Backend
```bash
cd backend
npm install

# Configurar .env
cp .env.example .env

# Ejecutar migraciones
npx prisma migrate dev

# Poblar base de datos
npm run seed

# Iniciar servidor
npm run dev
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 🔐 Usuarios por Defecto

**Administrador:**
- Usuario: `admin`
- Contraseña: `admin123`

**Cajero:**
- Usuario: `cajero`
- Contraseña: `cajero123`

---

## 📚 Comandos Útiles

### Backend
```bash
npm run dev          # Desarrollo con hot-reload
npm start            # Producción
npm run migrate      # Ejecutar migraciones
npm run seed         # Poblar BD con datos de prueba
npx prisma studio    # Interfaz gráfica para la BD
```

### Frontend
```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build de producción
npm run preview      # Preview del build
```

### Docker
```bash
docker-compose up -d              # Iniciar servicios
docker-compose down               # Detener servicios
docker-compose logs -f            # Ver logs
docker-compose exec backend sh   # Acceder al contenedor backend
```

---

## 🔧 Solución de Problemas

**Error de conexión a BD:**
- Verificar que PostgreSQL esté corriendo
- Revisar DATABASE_URL en .env

**Error de Prisma:**
```bash
npx prisma generate
npx prisma migrate dev
```

**Puerto ocupado:**
- Cambiar PORT en .env
- O liberar el puerto: `netstat -ano | findstr :3000`

---

## 📖 Documentación Completa

Ver [README.md](README.md) para documentación completa del proyecto.
