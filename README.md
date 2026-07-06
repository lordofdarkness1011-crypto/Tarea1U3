# Proyecto Final: E-Commerce Seguro con Flujo Distribuido

**Nombre del estudiante:** [Tu Nombre Completo Aquí]  
**Asignatura:** Aplicaciones Distribuidas / Arquitectura de Software  

---

## 1. Descripción de la Solución
Este proyecto implementa una aplicación distribuida completa orientada al comercio electrónico. Su arquitectura se basa en un cliente web interactivo y un servidor RESTful altamente protegido. El sistema gestiona flujos transaccionales seguros (compras múltiples simultáneas), autenticación dual (Google OAuth 2.0 y validación manual cifrada mediante bcrypt), gestión de estado por JWT (con revocación real), control de errores centralizado y un registro minucioso de eventos del sistema (Logs en UTC) aplicando el patrón de diseño **Observer**.

## 2. Stack Tecnológico
- **Backend:** Node.js, Express.js
- **Frontend:** React.js, Vite
- **Seguridad & Autenticación:** Google OAuth 2.0 (google-auth-library), JSON Web Tokens (JWT), bcryptjs
- **Estilos:** Vanilla CSS (Light E-Commerce Premium Theme)
- **Patrón de Diseño Utilizado:** Observer (para el sistema de Logs centralizados)

## 3. Base de Datos Seleccionada
- **Motor:** PostgreSQL (v15+)
- **Esquema utilizado:** **Northwind** (Enfocado en las tablas de `products`, `orders` y `order_details`).

## 4. Requisitos Previos
- Node.js (v18 o superior)
- NPM o Yarn
- Servidor local o contenedor Docker corriendo PostgreSQL con la base de datos Northwind precargada.
- Navegador web moderno.

---

## 5. Estructura General del Proyecto

```text
examenAP/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Lógica de manejo de peticiones HTTP
│   │   ├── middlewares/      # Interceptores (Seguridad, Errores, JWT)
│   │   ├── repositories/     # Consultas puras a PostgreSQL (Data Access Layer)
│   │   ├── services/         # Lógica de Negocio estricta
│   │   ├── utils/            # JWT, LoggerObserver y helpers
│   │   └── index.js          # Punto de entrada y ruteo
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Login, Dashboard, Orders, Navbar
│   │   ├── index.css         # Estilos globales
│   │   ├── App.jsx           # Enrutamiento React (React Router)
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── db-init/                  # Scripts de inicialización SQL
├── README.md                 # Este documento
└── guia_informe.md           # Guía teórica para el estudiante
```

---

## 6. Variables de Entorno

El proyecto requiere variables de entorno estrictas tanto en el frontend como en el backend. Copia el archivo `.env.example` respectivo hacia un archivo `.env` nuevo y rellena los datos.

### Para el Backend (`backend/.env`)
```env
# Configuración del servidor y DB
PORT=3000
DATABASE_URL=postgresql://postgres:mysecretpassword@localhost:5432/northwind

# Google OAuth
GOOGLE_CLIENT_ID=TU_CLIENT_ID_DE_GOOGLE
GOOGLE_CLIENT_SECRET=TU_SECRET_DE_GOOGLE

# JSON Web Tokens
JWT_SECRET=una_llave_secreta_muy_segura_para_el_examen
JWT_EXPIRATION=1h
```

### Para el Frontend (`frontend/.env`)
```env
VITE_GOOGLE_CLIENT_ID=TU_CLIENT_ID_DE_GOOGLE
```

---

## 7. Instrucciones de Instalación y Configuración

### 7.1 Configuración de la Base de Datos
1. Inicia tu servidor PostgreSQL o el contenedor Docker.
2. Restaura o asegúrate de tener la base de datos **Northwind** operativa.
3. Ejecuta el script provisto en la carpeta `db-init/01_app_users.sql` para crear la tabla de control de usuarios. Este script inyectará automáticamente un administrador (`admin@test.com`) y un cliente (`customer@test.com`) con la contraseña `admin123` y `customer123` respectivamente.

### 7.2 Configuración de Google OAuth
1. Accede a **Google Cloud Console**.
2. Crea un nuevo proyecto y dirígete a "API y Servicios" > "Credenciales".
3. Crea credenciales de tipo **ID de cliente de OAuth web**.
4. Añade `http://localhost:5173` (tu cliente) a los orígenes autorizados de JavaScript.
5. Copia el Client ID y el Secret y pégalos en tus archivos `.env`.

### 7.3 Comandos de Ejecución

Abre dos terminales por separado:

**Terminal 1 (Backend):**
```bash
cd backend
npm install
npm run dev
```
*(El backend arrancará en el puerto 3000).*

**Terminal 2 (Frontend):**
```bash
cd frontend
npm install
npm run dev
```
*(El cliente de Vite arrancará en el puerto 5173).*

---

## 8. Entorno de Red
- **Dirección del Backend (API REST):** `http://localhost:3000/api`
- **Dirección del Cliente Web:** `http://localhost:5173`

---

## 9. Roles Implementados

El sistema es dinámico y blinda las rutas dependiendo del nivel de acceso:
1. **Admin:** 
   - Puede acceder a todo el inventario, editar precios, modificar stock y desactivar productos (Soft delete).
   - Accede a la pantalla "Mis Órdenes" en modo auditoría para ver las transacciones globales de toda la empresa.
2. **Customer (Cliente):** 
   - Posee un Carrito de Compras.
   - Puede seleccionar múltiples productos al mismo tiempo e iniciar la transacción de compra.
   - Accede a la pantalla "Mis Órdenes" de forma privada, visualizando únicamente el historial de sus propias operaciones.

---

## 10. Instrucciones para probar el flujo

1. Ingresa a `http://localhost:5173`.
2. Para probar la vista de Administrador, inicia sesión con `admin@test.com` (Contraseña: `admin123`). Desactiva algún producto y edita el stock de otro.
3. Cierra sesión y entra como Cliente usando `customer@test.com` (Contraseña: `customer123`) o haz clic en "Iniciar Sesión con Google".
4. Verás la opción de "Añadir al carrito". Selecciona dos productos distintos.
5. Abre el Carrito de compras, valida los subtotales y confirma la transacción.
6. Revisa la consola de tu servidor Node.js (backend) para ver los registros del **Patrón Observer** imprimiendo `PURCHASE_SUCCESS` y demás trazabilidad en formato **UTC**.

---

## 11. Colección de Postman
[Enlace a tu colección de Postman, si aplica]
