# ❓ Preguntas Frecuentes (FAQ)

## 📋 Índice
- [Instalación y Configuración](#instalación-y-configuración)
- [Uso del Sistema](#uso-del-sistema)
- [Problemas Técnicos](#problemas-técnicos)
- [Base de Datos](#base-de-datos)
- [Seguridad](#seguridad)
- [Producción](#producción)

---

## Instalación y Configuración

### ¿Puedo usar el sistema sin Docker?
**Sí**, puedes instalar manualmente. Necesitarás:
- Node.js 18+
- PostgreSQL 15+

Sigue las instrucciones de "Instalación Manual" en el [README.md](README.md).

### ¿Qué hago si el puerto 3000 o 80 ya está en uso?
**Solución:**
1. Cambiar el puerto en `docker-compose.yml`:
```yaml
backend:
  ports:
    - "3001:3000"  # Puerto externo:interno
```

2. O detener el servicio que usa ese puerto:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <numero_pid> /F

# Linux/Mac
sudo lsof -i :3000
sudo kill -9 <PID>
```

### ¿Cómo cambio las credenciales de la base de datos?
**Edita estos archivos:**

`docker-compose.yml`:
```yaml
database:
  environment:
    POSTGRES_PASSWORD: tu_nueva_password
```

`backend/.env`:
```env
DATABASE_URL="postgresql://postgres:tu_nueva_password@localhost:5432/minimarket"
```

### El comando `docker-compose` no funciona
**Prueba con:** `docker compose` (sin guión)

Docker Desktop nuevo usa `docker compose` en lugar de `docker-compose`.

---

## Uso del Sistema

### ¿Cómo agrego un nuevo usuario?
**Opción 1: Desde la interfaz (requiere ser Admin)**
1. Login como admin
2. Ve a "Usuarios"
3. Clic en "Agregar Usuario"
4. Completa el formulario

**Opción 2: Directamente en la base de datos**
```bash
docker-compose exec backend npx prisma studio
```

### ¿Cómo elimino un producto?
Los productos se eliminan con "soft delete". El producto queda inactivo pero no se borra de la base de datos. Esto preserva el historial de ventas.

### ¿Puedo cambiar los precios masivamente?
Actualmente no hay una función de cambio masivo en la UI. Puedes:
1. Usar Prisma Studio: `docker-compose exec backend npx prisma studio`
2. Hacer un script SQL
3. Modificar directamente en PostgreSQL

### ¿Cómo exporto los reportes?
La funcionalidad de exportación a PDF/Excel está planeada para la versión 1.1. Actualmente puedes:
- Copiar los datos de la tabla
- Hacer consultas SQL directamente
- Usar Prisma Studio

---

## Problemas Técnicos

### El frontend muestra "Cannot connect to backend"
**Verificar:**

1. Backend está corriendo:
```bash
docker-compose ps
curl http://localhost:3000/health
```

2. Variable de entorno correcta en `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000/api
```

3. Reiniciar el contenedor:
```bash
docker-compose restart frontend
```

### Error: "Prisma Client not generated"
**Solución:**
```bash
cd backend
npm install
npx prisma generate
```

O con Docker:
```bash
docker-compose exec backend npx prisma generate
docker-compose restart backend
```

### El login no funciona / Token inválido
**Posibles causas:**

1. JWT_SECRET diferente entre reinicios:
   - Verifica que `backend/.env` tenga JWT_SECRET definido
   
2. Token expirado:
   - Logout y volver a hacer login
   
3. Problemas de CORS:
   - Verifica CORS_ORIGIN en `backend/.env`

### La base de datos no guarda cambios
**Verificar:**

1. Migraciones aplicadas:
```bash
docker-compose exec backend npx prisma migrate status
```

2. Si hay migraciones pendientes:
```bash
docker-compose exec backend npx prisma migrate deploy
```

### Los contenedores se reinician constantemente
**Ver logs para identificar el error:**
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f database
```

Errores comunes:
- Base de datos no lista → Esperar más tiempo
- Error en el código → Revisar logs
- Puerto ocupado → Cambiar puerto

---

## Base de Datos

### ¿Cómo hago backup de la base de datos?
**Con Docker:**
```bash
docker exec minimarket-db pg_dump -U postgres minimarket > backup.sql
```

**Restaurar backup:**
```bash
cat backup.sql | docker exec -i minimarket-db psql -U postgres minimarket
```

### ¿Cómo reseteo la base de datos?
**⚠️ ESTO BORRARÁ TODOS LOS DATOS:**

```bash
docker-compose down -v
docker-compose up -d
```

O manualmente:
```bash
cd backend
npx prisma migrate reset
npm run seed
```

### ¿Puedo usar MySQL en lugar de PostgreSQL?
Sí, pero requiere cambios:

1. Cambiar el provider en `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}
```

2. Actualizar DATABASE_URL:
```env
DATABASE_URL="mysql://user:password@localhost:3306/minimarket"
```

3. Ejecutar migraciones:
```bash
npx prisma migrate dev
```

### ¿Cómo veo los datos de la base de datos?
**Opción 1: Prisma Studio (recomendado)**
```bash
cd backend
npm run studio
```
Abre: http://localhost:5555

**Opción 2: Conectar con cliente PostgreSQL**
- Host: localhost
- Puerto: 5432
- Usuario: postgres
- Password: (ver docker-compose.yml)
- Database: minimarket

---

## Seguridad

### ¿Es seguro usar las contraseñas por defecto?
**NO.** Las contraseñas por defecto (admin/admin123) son solo para desarrollo.

**En producción DEBES:**
1. Cambiar contraseñas de usuarios
2. Cambiar JWT_SECRET
3. Cambiar password de PostgreSQL
4. Deshabilitar usuarios de prueba

### ¿Cómo cambio el JWT_SECRET?
**Edita `backend/.env`:**
```env
JWT_SECRET="clave_aleatoria_muy_larga_y_segura_de_al_menos_32_caracteres"
```

**Genera una clave segura:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### ¿Las contraseñas están encriptadas?
**Sí**, todas las contraseñas se encriptan con bcrypt antes de guardarse en la base de datos.

### ¿Cómo habilito HTTPS?
Ver la guía completa en [DEPLOYMENT.md](DEPLOYMENT.md), sección "Configurar SSL con Let's Encrypt".

---

## Producción

### ¿Está listo para producción?
**Sí**, pero debes:
- ✅ Cambiar todas las contraseñas por defecto
- ✅ Configurar JWT_SECRET seguro
- ✅ Habilitar HTTPS
- ✅ Configurar backups automáticos
- ✅ Configurar monitoreo
- ✅ Usar variables de entorno apropiadas
- ✅ Implementar rate limiting (próximamente)

### ¿Dónde puedo desplegar el sistema?
Opciones recomendadas:
- **VPS** (DigitalOcean, Linode, Vultr) - Más control
- **Railway** - Fácil y rápido
- **Heroku** - Simple
- **AWS** (EC2 + RDS) - Escalable
- **Azure** - Empresarial
- **Google Cloud** - Flexible

Ver guía completa: [DEPLOYMENT.md](DEPLOYMENT.md)

### ¿Cuántos usuarios puede soportar?
Depende del hardware, pero con configuración básica (2GB RAM):
- **10-50 usuarios concurrentes**: Sin problemas
- **50-100 usuarios**: Considerar más RAM
- **100+ usuarios**: Escalar horizontalmente

### ¿Cómo actualizo a una nueva versión?
```bash
git pull origin main
docker-compose down
docker-compose up -d --build
docker-compose exec backend npx prisma migrate deploy
```

### ¿Hay costo de licencia?
**No**, el sistema es completamente gratuito bajo licencia MIT. Puedes:
- Usarlo comercialmente
- Modificarlo
- Distribuirlo
- Venderlo

---

## Otras Preguntas

### ¿Funciona offline?
Actualmente no. El sistema requiere conexión a internet para:
- Acceder al backend
- Sincronizar datos

Una versión offline está planeada para el futuro.

### ¿Hay aplicación móvil?
No por ahora. El frontend es responsivo y funciona en navegadores móviles. Una app nativa está en el roadmap.

### ¿Puedo personalizar el diseño?
**Sí**, el código es open source. Puedes:
- Modificar colores en `tailwind.config.js`
- Cambiar componentes en `frontend/src/components/`
- Personalizar layouts

### ¿Soporta múltiples sucursales?
No en esta versión. Está planeado para versiones futuras.

### ¿Hay soporte técnico?
El proyecto es open source sin soporte oficial pagado. Puedes:
- Abrir issues en GitHub
- Contribuir con pull requests
- Consultar la documentación

Para soporte comercial, contacta a los maintainers.

### ¿Cómo contribuyo al proyecto?
Ver [CONTRIBUTING.md](CONTRIBUTING.md) para guía completa.

---

## 🆘 ¿No encuentras tu pregunta?

1. Revisa la documentación completa en [README.md](README.md)
2. Busca en [GitHub Issues](https://github.com/tu-usuario/minimarket-gestion/issues)
3. Abre un nuevo issue con tu pregunta

---

**Última actualización:** Enero 2024
