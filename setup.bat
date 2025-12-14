@echo off
REM Script de configuración inicial del proyecto (Windows)
REM Ejecuta este script después de clonar el repositorio

echo.
echo ========================================
echo   Sistema de Gestion Minimarket
echo   Script de Configuracion Inicial
echo ========================================
echo.

REM Verificar si Docker está instalado
docker --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker no esta instalado
    echo Por favor instala Docker Desktop desde: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker Compose no esta instalado
    pause
    exit /b 1
)

echo [OK] Docker y Docker Compose detectados
echo.

REM Crear archivos .env si no existen
echo Configurando archivos de entorno...
echo.

if not exist "backend\.env" (
    echo Creando backend\.env...
    copy "backend\.env.example" "backend\.env" >nul
    echo [OK] backend\.env creado
) else (
    echo [INFO] backend\.env ya existe, omitiendo...
)

if not exist "frontend\.env" (
    echo Creando frontend\.env...
    copy "frontend\.env.example" "frontend\.env" >nul
    echo [OK] frontend\.env creado
) else (
    echo [INFO] frontend\.env ya existe, omitiendo...
)

echo.
echo Iniciando servicios con Docker...
docker-compose up -d

echo.
echo Esperando a que los servicios inicien (esto puede tomar unos minutos)...
timeout /t 10 /nobreak >nul

echo.
echo Estado de los servicios:
docker-compose ps

echo.
echo ========================================
echo   Configuracion completada!
echo ========================================
echo.
echo Accede al sistema en:
echo   Frontend: http://localhost
echo   Backend API: http://localhost:3000
echo.
echo Credenciales de acceso:
echo   Usuario: admin
echo   Contrasena: admin123
echo.
echo Para ver los logs: docker-compose logs -f
echo Para detener: docker-compose down
echo.
pause
