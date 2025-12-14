# Contribuir al Sistema de Gestión Minimarket

¡Gracias por tu interés en contribuir! 🎉

## 🤝 Cómo Contribuir

### 1. Fork del Repositorio
Haz fork del proyecto desde GitHub y clónalo localmente.

```bash
git clone https://github.com/tu-usuario/minimarket-gestion.git
cd minimarket-gestion
```

### 2. Crear una Rama
Crea una rama para tu feature o bugfix.

```bash
git checkout -b feature/nombre-descriptivo
# o
git checkout -b fix/descripcion-del-bug
```

**Convención de nombres de ramas:**
- `feature/` - Para nuevas características
- `fix/` - Para corrección de bugs
- `docs/` - Para cambios en documentación
- `refactor/` - Para refactorización de código
- `test/` - Para agregar o modificar tests

### 3. Hacer Cambios
- Escribe código limpio y mantenible
- Sigue las convenciones de código del proyecto
- Agrega comentarios donde sea necesario
- Actualiza la documentación si es necesario

### 4. Commits
Usa mensajes de commit descriptivos siguiendo [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git commit -m "feat: agregar exportación de reportes a PDF"
git commit -m "fix: corregir cálculo de cambio en POS"
git commit -m "docs: actualizar guía de instalación"
```

**Tipos de commits:**
- `feat:` - Nueva característica
- `fix:` - Corrección de bug
- `docs:` - Cambios en documentación
- `style:` - Cambios de formato (no afectan el código)
- `refactor:` - Refactorización de código
- `test:` - Agregar o modificar tests
- `chore:` - Tareas de mantenimiento

### 5. Push y Pull Request
```bash
git push origin feature/nombre-descriptivo
```

Luego crea un Pull Request en GitHub con:
- Título descriptivo
- Descripción detallada de los cambios
- Screenshots si aplica
- Referencia a issues relacionados

## 📋 Checklist para Pull Requests

Antes de enviar tu PR, verifica:

- [ ] El código compila sin errores
- [ ] Los tests existentes pasan
- [ ] Has agregado tests para nuevas funcionalidades
- [ ] La documentación está actualizada
- [ ] El código sigue las convenciones del proyecto
- [ ] Los commits siguen el formato establecido
- [ ] Has probado los cambios localmente

## 🎨 Guía de Estilo

### JavaScript/React
- Usa ES6+ features
- Prefer `const` sobre `let`, evita `var`
- Usa arrow functions donde sea apropiado
- Componentes funcionales con hooks
- PropTypes o TypeScript para tipado

### CSS/Tailwind
- Usa clases de Tailwind cuando sea posible
- CSS custom solo cuando sea necesario
- Mantén consistencia en spacing y colores
- Responsivo mobile-first

### Nombres de Variables
```javascript
// ✅ Bien
const userEmail = 'user@example.com';
const isProductActive = true;
const getTotalPrice = (items) => { };

// ❌ Evitar
const e = 'user@example.com';
const flag = true;
const calc = (x) => { };
```

## 🐛 Reportar Bugs

Para reportar un bug, crea un issue con:

**Título:** Descripción breve del problema

**Descripción:**
- Qué esperabas que pasara
- Qué pasó en realidad
- Pasos para reproducir
- Screenshots si aplica
- Información del entorno (OS, navegador, versión)

**Ejemplo:**
```markdown
## Descripción
El cálculo de cambio en el POS muestra valores incorrectos cuando el pago es exacto.

## Pasos para Reproducir
1. Ir al POS
2. Agregar producto de $10
3. Seleccionar pago en efectivo
4. Ingresar exactamente $10
5. El sistema muestra cambio de $0.01

## Comportamiento Esperado
Debería mostrar cambio de $0.00

## Ambiente
- OS: Windows 11
- Navegador: Chrome 120
- Versión: 1.0.0
```

## 💡 Sugerir Mejoras

Para sugerir una mejora, crea un issue con:

**Título:** [FEATURE] Nombre de la característica

**Descripción:**
- Descripción de la funcionalidad
- Por qué sería útil
- Cómo debería funcionar
- Mockups o ejemplos si es posible

## 🧪 Tests

### Ejecutar Tests
```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

### Escribir Tests
- Cubre casos de éxito y error
- Usa nombres descriptivos
- Mock de dependencias externas
- Tests unitarios y de integración

**Ejemplo:**
```javascript
describe('Sale Controller', () => {
  it('should create a sale successfully', async () => {
    // Arrange
    const saleData = { /* ... */ };
    
    // Act
    const result = await createSale(saleData);
    
    // Assert
    expect(result.status).toBe(200);
    expect(result.data.total).toBe(100);
  });
});
```

## 📝 Documentación

Si agregas una nueva funcionalidad:
- Actualiza el README.md
- Agrega comentarios JSDoc
- Actualiza la API documentation
- Agrega ejemplos de uso

## 🏗️ Arquitectura

Familiarízate con la arquitectura del proyecto:

```
backend/
├── src/
│   ├── controllers/    # Lógica de controladores
│   ├── routes/         # Definición de rutas
│   ├── middleware/     # Middlewares (auth, validation)
│   └── index.js        # Entry point

frontend/
├── src/
│   ├── components/     # Componentes reutilizables
│   ├── pages/          # Páginas principales
│   ├── context/        # Context API
│   ├── services/       # API calls
│   └── App.jsx         # Root component
```

## 🔍 Code Review

Tu PR será revisado considerando:
- Funcionalidad correcta
- Calidad del código
- Tests adecuados
- Documentación
- Performance
- Seguridad

## ❓ Preguntas

Si tienes dudas:
1. Revisa la documentación existente
2. Busca en issues cerrados
3. Abre un nuevo issue con tu pregunta

## 📜 Código de Conducta

### Nuestros Estándares

- Usa lenguaje acogedor e inclusivo
- Respeta puntos de vista diferentes
- Acepta críticas constructivas
- Enfócate en lo mejor para la comunidad
- Muestra empatía hacia otros miembros

### Comportamiento Inaceptable

- Lenguaje o imágenes sexualizadas
- Trolling, comentarios insultantes
- Acoso público o privado
- Publicar información privada de otros
- Conducta no profesional

## 🎉 Reconocimientos

Todos los contribuidores serán mencionados en el README.md.

---

**¡Gracias por hacer de este proyecto algo mejor!** 💙
