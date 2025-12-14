#!/bin/bash

# Script de configuración inicial del proyecto
# Ejecuta este script después de clonar el repositorio

echo "🚀 Configurando Sistema de Gestión Minimarket..."
echo ""

# Colores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar si Docker está instalado
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker no está instalado${NC}"
    echo "Por favor instala Docker Desktop desde: https://www.docker.com/products/docker-desktop"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose no está instalado${NC}"
    echo "Por favor instala Docker Compose"
    exit 1
fi

echo -e "${GREEN}✅ Docker y Docker Compose detectados${NC}"
echo ""

# Crear archivos .env si no existen
echo "📝 Configurando archivos de entorno..."

if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}Creando backend/.env...${NC}"
    cp backend/.env.example backend/.env
    echo -e "${GREEN}✅ backend/.env creado${NC}"
else
    echo -e "${YELLOW}⚠️  backend/.env ya existe, omitiendo...${NC}"
fi

if [ ! -f "frontend/.env" ]; then
    echo -e "${YELLOW}Creando frontend/.env...${NC}"
    cp frontend/.env.example frontend/.env
    echo -e "${GREEN}✅ frontend/.env creado${NC}"
else
    echo -e "${YELLOW}⚠️  frontend/.env ya existe, omitiendo...${NC}"
fi

echo ""
echo "🐳 Iniciando servicios con Docker..."
docker-compose up -d

echo ""
echo "⏳ Esperando a que los servicios inicien (esto puede tomar unos minutos)..."
sleep 10

echo ""
echo "📊 Estado de los servicios:"
docker-compose ps

echo ""
echo -e "${GREEN}✨ ¡Configuración completada!${NC}"
echo ""
echo "🌐 Accede al sistema en:"
echo "   Frontend: http://localhost"
echo "   Backend API: http://localhost:3000"
echo ""
echo "👤 Credenciales de acceso:"
echo "   Usuario: admin"
echo "   Contraseña: admin123"
echo ""
echo "📖 Para ver los logs: docker-compose logs -f"
echo "🛑 Para detener: docker-compose down"
echo ""
