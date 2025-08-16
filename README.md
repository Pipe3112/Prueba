# CbaPoint 1.0 - Sistema de Check-In Académico

Sistema web integral para la gestión de asistencia académica del Centro de Biotecnología Agropecuaria (CBA) - SENA.

## 🎯 Descripción

CbaPoint es una aplicación web moderna desarrollada con Vue.js 3 que digitaliza y optimiza los procesos de control de asistencia en actividades académicas, incluyendo la semana de inducción, clases regulares y eventos especiales.

## ✨ Características Principales

### 🏠 Página de Inicio Institucional
- Información completa sobre el CBA
- Misión, visión y valores institucionales
- Información de contacto organizada
- Navegación pública con acceso al sistema

### 🔐 Sistema de Autenticación
- Login con cédula, ficha y rol de usuario
- Roles: Aprendiz, Docente, Administrativo
- Autenticación JWT simulada
- Guards de navegación para seguridad

### 📊 Dashboard Inteligente
- Estadísticas en tiempo real por rol
- Acciones rápidas contextuales
- Actividad reciente personalizada
- Interfaz adaptativa y responsive

### 📱 Escáner QR Avanzado
- Activación de cámara para escaneo
- Entrada manual de códigos
- Historial de escaneos
- Validación en tiempo real

### 🗺️ Recorrido Virtual del Campus
- Mapa interactivo con ubicaciones clave
- Información detallada de cada punto
- Sistema de navegación integrado
- Check-in por ubicación con GPS

### ✅ Gestión Completa de Asistencia
- Registro múltiple (QR, GPS, manual)
- Filtros avanzados de historial
- Gestión de eventos (admin/docentes)
- Estadísticas detalladas de asistencia

### 🎓 Módulo de Inducción
- Actividades programadas por jornada
- Seguimiento de progreso personalizado
- Recursos descargables
- Consejos para nuevos estudiantes

### 📈 Reportes y Analytics
- Análisis avanzado de asistencia
- Gráficos interactivos
- Exportación CSV/PDF
- Tendencias y estadísticas

## 🛠️ Tecnologías

- **Frontend:** Vue.js 3 + TypeScript
- **Routing:** Vue Router con guards de autenticación
- **Estado:** Pinia para manejo de estado global
- **Estilos:** CSS modular con diseño responsive
- **Build:** Vite para desarrollo y construcción
- **Testing:** Vitest + Cypress
- **Linting:** ESLint + Prettier

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 20.19.0 o superior
- npm o yarn

### Instalación

```bash
# Clonar el repositorio
git clone [URL_DEL_REPOSITORIO]
cd PruebaCBAPoint

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev
```

### Scripts Disponibles

```bash
# Desarrollo con hot-reload
npm run dev

# Construcción para producción
npm run build

# Vista previa de la construcción
npm run preview

# Ejecutar tests unitarios
npm run test:unit

# Tests E2E en modo desarrollo
npm run test:e2e:dev

# Tests E2E headless
npm run test:e2e

# Linting y formateo
### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
