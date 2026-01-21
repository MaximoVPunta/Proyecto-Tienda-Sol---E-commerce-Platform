# 🛍️ Tienda Sol - E-commerce Platform

Este repositorio contiene el Trabajo Práctico de la materia **Desarrollo de Software (DDS)** de la carrera **Ingeniería en Sistemas de Información** de la **UTN FRBA**. 

**Tienda Sol** es una plataforma de e-commerce completa que permite a los vendedores publicar productos y a los compradores buscar, filtrar y adquirirlos.

---

## 🎯 Entrega 3 - Funcionalidad de Productos

Esta entrega implementa la funcionalidad completa de productos con integración frontend-backend:

### ✅ Funcionalidades Implementadas

- **Para Vendedores**:
  - ➕ Crear productos con formulario completo
  - 📋 Ver lista de productos propios con estadísticas
  - ✏️ Editar productos existentes
  - 🔴/🟢 Activar/Desactivar productos
  - 🗑️ Eliminar productos (soft delete)

- **Para Compradores**:
  - 🔍 Buscar productos por término
  - 🏷️ Filtrar por categoría
  - 💰 Filtrar por rango de precios
  - 📊 Ordenar por precio o nombre
  - 📄 Navegación con paginación (12 por página)
  - 🛒 Agregar productos al carrito
  - 👁️ Ver detalle completo de productos

### 📚 Documentación Completa



## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js v16 o superior
- MongoDB (local o Atlas)
- npm o yarn

### Instalación y Ejecución

```powershell
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd 2025-2c-backend-grupo-11

# 2. Configurar backend
cd packages\backend
copy .env.example .env
# Editar .env con tus configuraciones

# 3. Instalar dependencias backend
npm install

# 4. Iniciar backend
npm start
# Backend disponible en http://localhost:3000

# 5. En otra terminal, configurar frontend
cd ..\frontend1
npm install

# 6. Iniciar frontend
npm run dev
# Frontend disponible en http://localhost:3000 (Next.js)
```

> **Nota**: Si hay conflicto de puertos, cambia `SERVER_PORT` en el `.env` del backend.

Para instrucciones detalladas, consulta la **[GUÍA DE EJECUCIÓN](./GUIA_EJECUCION.md)**.

---

## 📦 Estructura del Proyecto

El monorepo está organizado de la siguiente manera:

```
.
├── packages/
│   ├── backend/        # Servidor Express.js
│   └── frontend/       # Aplicación React (Create React App)
├── package.json        # Configuración del monorepo (root)
├── README.md           # Este archivo
└── .env.example        # Ejemplo de configuración de variables de entorno
```

## ⚙️ Paquetes

Este monorepo utiliza **`npm workspaces`** para gestionar los diferentes paquetes.

### Backend (`packages/backend`)

El backend está construido con Express.js y utiliza las siguientes dependencias:

- **`express`**: El framework web para Node.js, utilizado para construir la API.
- **`cors`**: Middleware para Express que habilita Cross-Origin Resource Sharing (CORS), necesario para permitir que el frontend acceda al backend desde un origen diferente.
- **`dotenv`**: Carga variables de entorno desde un archivo `.env` en `process.env`. Es crucial para configurar el puerto del servidor y los orígenes permitidos.

La idea es dar lo mínimo para levantar el servidor, y que durante el desarrollo del TP se vayan agregando las dependencias necesarias.

### Frontend (`packages/frontend`)

El frontend es una aplicación de React generada con Create React App.

## 🚀 Inicio Rápido

Seguí estos pasos para poner en marcha el proyecto:

### 1\. Instalación de Dependencias

Desde la raíz del monorepo, ejecutá:

```bash
npm install
```

Esto instalará todas las dependencias para la raíz y para los paquetes `frontend` y `backend`.

### 2\. Configuración de Variables de Entorno

Crea un archivo `.env` en el directorio `packages/backend`. Puedes usar el archivo `.env.example` como plantilla.

```
# packages/backend/.env
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
SERVER_PORT=3001
```

- **`ALLOWED_ORIGINS`**: Define los orígenes permitidos para las solicitudes CORS. Asegurate de incluir la URL donde se ejecuta tu frontend (por defecto, `http://localhost:3000` para Create React App). Cuando se haga el despliegue en nube acá se deberá incluir la URL donde se desplegó el frontend.
- **`SERVER_PORT`**: El puerto en el que se ejecutará el servidor backend (ej. `8000`).

### 3\. Ejecución de la Aplicación

Podés iniciar el frontend y el backend por separado o ambos a la vez:

#### Ejecutar el Backend

```bash
npm run start:backend
```

Para el desarrollo con reinicio automático:

```bash
npm run dev:backend
```

#### Ejecutar el Frontend

```bash
npm run start:frontend
```

#### Ejecutar Ambos (Desarrollo)

Para iniciar el backend en modo `dev` y el frontend simultáneamente, usá:

```bash
npm run start:dev
```

# 🚀 Guía de Despliegue con Docker - Tienda Sol

Este proyecto está completamente "dockerizado". Esto significa que puedes levantar la aplicación completa (Backend, Frontend y Base de Datos) ejecutando un solo comando, sin necesidad de instalar Node.js ni MongoDB en la máquina local.

# 📋 Requisitos Previos

Lo único que necesitas tener instalado en tu computadora es:

Docker Desktop (asegúrate de que esté corriendo).
Git (para clonar el repositorio).

# 🛠️ Pasos para el Despliegue (Paso a Paso)

1. Levantar la Aplicación 🐳

Vuelve a la carpeta raíz del proyecto (donde está el archivo docker-compose.yml) y ejecuta:

```bash
docker-compose up --build
docker compose up
```

Qué hace este comando:
Descarga la imagen de MongoDB.
Construye la imagen del Backend (instala dependencias).
Construye la imagen del Frontend (compila Next.js para producción).

Inicia los 3 contenedores conectados entre sí.

# Frontend (Tests E2E con Cypress)

Para correr los tests de interfaz (requiere que el frontend esté corriendo):
En una nueva terminal, desde la raíz:

```bash
cd packages/frontend1
npx cypress open
```

## 🛑 Detener la Aplicación

Para apagar los servidores, presiona Ctrl + C en la terminal.
Para borrar todo (detener contenedores y borrar la base de datos para empezar de cero):

```bash
docker-compose down -v
```


