# 📦 Guía de Despliegue en Producción

Esta guía te ayudará a desplegar el sistema en un entorno de producción.

## 🌐 Opciones de Despliegue

### 1. Despliegue con Docker en VPS/Servidor

#### Prerrequisitos
- Servidor con Ubuntu 20.04+ (o similar)
- Docker y Docker Compose instalados
- Dominio configurado (opcional pero recomendado)

#### Pasos de Instalación

**1. Conectar al servidor**
```bash
ssh usuario@tu-servidor.com
```

**2. Instalar Docker y Docker Compose**
```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Instalar Docker Compose
sudo apt install docker-compose -y

# Agregar usuario al grupo docker
sudo usermod -aG docker $USER
```

**3. Clonar el repositorio**
```bash
git clone <repository-url>
cd minimarket-gestion
```

**4. Configurar variables de entorno**
```bash
# Backend
cd backend
cp .env.example .env
nano .env  # Editar con valores de producción
```

Configuración recomendada para producción:
```env
DATABASE_URL="postgresql://postgres:TU_PASSWORD_SEGURA@database:5432/minimarket"
JWT_SECRET="clave_muy_segura_de_al_menos_32_caracteres"
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://tu-dominio.com
```

**5. Configurar Docker Compose para producción**

Edita `docker-compose.yml`:
```yaml
services:
  database:
    # ... configuración existente ...
    environment:
      POSTGRES_PASSWORD: TU_PASSWORD_SEGURA  # Cambiar!
    restart: unless-stopped

  backend:
    # ... configuración existente ...
    environment:
      DATABASE_URL: postgresql://postgres:TU_PASSWORD_SEGURA@database:5432/minimarket
      JWT_SECRET: tu_clave_jwt_muy_segura
      NODE_ENV: production
      CORS_ORIGIN: https://tu-dominio.com
    restart: unless-stopped

  frontend:
    # ... configuración existente ...
    restart: unless-stopped
```

**6. Iniciar los servicios**
```bash
docker-compose up -d
```

**7. Configurar Nginx como reverse proxy (opcional pero recomendado)**
```bash
sudo apt install nginx -y
```

Crear configuración en `/etc/nginx/sites-available/minimarket`:
```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Activar la configuración:
```bash
sudo ln -s /etc/nginx/sites-available/minimarket /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

**8. Configurar SSL con Let's Encrypt (recomendado)**
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d tu-dominio.com
```

---

### 2. Despliegue en Railway

Railway es una plataforma que facilita el despliegue.

**1. Crear cuenta en [Railway.app](https://railway.app)**

**2. Nuevo Proyecto**
- Clic en "New Project"
- Selecciona "Deploy from GitHub repo"
- Conecta tu repositorio

**3. Configurar Servicios**

Agregar PostgreSQL:
- Clic en "+ New"
- Selecciona "Database" → "PostgreSQL"

Agregar Backend:
- Clic en "+ New"
- Selecciona "GitHub Repo"
- En Settings:
  - Root Directory: `/backend`
  - Build Command: `npm install && npx prisma generate`
  - Start Command: `npx prisma migrate deploy && npm start`
- Variables de entorno:
  ```
  DATABASE_URL=${{Postgres.DATABASE_URL}}
  JWT_SECRET=tu_clave_secreta
  NODE_ENV=production
  ```

Agregar Frontend:
- Clic en "+ New"
- Selecciona "GitHub Repo"  
- En Settings:
  - Root Directory: `/frontend`
  - Build Command: `npm install && npm run build`
  - Start Command: `npx serve -s dist -p $PORT`
- Variables de entorno:
  ```
  VITE_API_URL=https://tu-backend-url.railway.app/api
  ```

---

### 3. Despliegue en Heroku

**1. Instalar Heroku CLI**
```bash
curl https://cli-assets.heroku.com/install.sh | sh
```

**2. Login**
```bash
heroku login
```

**3. Crear aplicaciones**
```bash
# Backend
heroku create minimarket-backend

# Frontend
heroku create minimarket-frontend
```

**4. Agregar PostgreSQL**
```bash
heroku addons:create heroku-postgresql:mini -a minimarket-backend
```

**5. Configurar variables**
```bash
heroku config:set JWT_SECRET=tu_clave_secreta -a minimarket-backend
heroku config:set NODE_ENV=production -a minimarket-backend
```

**6. Desplegar**
```bash
# Backend
cd backend
git subtree push --prefix backend heroku-backend main

# Frontend
cd frontend
git subtree push --prefix frontend heroku-frontend main
```

---

### 4. Despliegue en AWS (EC2 + RDS)

**1. Crear instancia EC2**
- AMI: Ubuntu 22.04 LTS
- Tipo: t2.small o superior
- Configurar Security Groups (puertos 22, 80, 443, 3000)

**2. Crear base de datos RDS**
- Motor: PostgreSQL 15
- Clase: db.t3.micro (para empezar)
- Configurar VPC y Security Groups

**3. Conectar a EC2 y seguir los pasos de "Despliegue con Docker en VPS"**

---

## 🔒 Checklist de Seguridad para Producción

- [ ] Cambiar todas las contraseñas por defecto
- [ ] Usar contraseñas fuertes (mínimo 32 caracteres aleatorios)
- [ ] Configurar JWT_SECRET único y seguro
- [ ] Habilitar HTTPS/SSL
- [ ] Configurar firewall (UFW en Ubuntu)
- [ ] Configurar backups automáticos de la base de datos
- [ ] Limitar CORS solo a tu dominio
- [ ] Deshabilitar usuarios de prueba (admin/cajero)
- [ ] Configurar logs centralizados
- [ ] Actualizar dependencias regularmente

---

## 📊 Monitoreo y Mantenimiento

### Backups de Base de Datos

**Script de backup automático** (crear como `/usr/local/bin/backup-minimarket.sh`):
```bash
#!/bin/bash
BACKUP_DIR="/backups/minimarket"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

docker exec minimarket-db pg_dump -U postgres minimarket > \
  $BACKUP_DIR/backup_$TIMESTAMP.sql

# Mantener solo los últimos 7 días
find $BACKUP_DIR -type f -mtime +7 -delete
```

Agregar a crontab para ejecutar diariamente:
```bash
crontab -e
# Agregar:
0 2 * * * /usr/local/bin/backup-minimarket.sh
```

### Ver Logs
```bash
# Todos los logs
docker-compose logs -f

# Solo backend
docker-compose logs -f backend

# Solo frontend
docker-compose logs -f frontend
```

### Actualizar el Sistema
```bash
cd minimarket-gestion
git pull origin main
docker-compose down
docker-compose up -d --build
```

---

## 🚨 Solución de Problemas Comunes

### Error: Puerto ya en uso
```bash
# Ver qué está usando el puerto
sudo lsof -i :3000
sudo lsof -i :80

# Detener el proceso
sudo kill -9 <PID>
```

### Base de datos no responde
```bash
# Reiniciar solo la base de datos
docker-compose restart database

# Ver logs de la base de datos
docker-compose logs database
```

### Memoria insuficiente
```bash
# Verificar uso de memoria
docker stats

# Limpiar contenedores no usados
docker system prune -a
```

---

## 📈 Escalabilidad

Para manejar más tráfico:

1. **Escalar horizontalmente**: Usar múltiples instancias del backend detrás de un load balancer
2. **Usar Redis**: Para caché y sesiones
3. **CDN**: Para archivos estáticos del frontend
4. **Database replicas**: Para lectura/escritura separada

---

**¿Necesitas ayuda?** Abre un issue en el repositorio.
