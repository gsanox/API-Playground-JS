<p align="center">
  <img src="img/logo_dth.png" width=20% height=20%>
</p>

# API de Práctica para Estudiantes de DAW

Esta es una API RESTful creada con Node.js y Express. Sirve como backend de práctica para que los estudiantes de Desarrollo de Aplicaciones Web (DAW) puedan consumir una API real, gestionar la autenticación y realizar operaciones CRUD.

La base de datos utilizada es SQLite, que guarda todo en un archivo `api.db` en la raíz del proyecto.

## Ayúdame con tu donación

Ayúdame a crear más contenido gratuito con tu aportación, tu eliges la cantidad a donar.

[ <img src="img/paypal.svg" width="80px"> ](https://www.paypal.com/ncp/payment/BUYBC54T47M7L)

## 🚀 Puesta en Marcha

Sigue estos pasos para levantar el servidor en tu máquina local.

### 1. Requisitos
- [Node.js](https://nodejs.org/es/) (versión 14 o superior)

### 2. Instalación
Clona el repositorio y luego instala las dependencias del proyecto.
```bash
# Instalar todas las dependencias listadas en package.json
npm install
```

### 3. Sembrar la Base de Datos (Opcional, pero recomendado)
Si quieres poblar la base de datos con usuarios, categorías y artículos de ejemplo, puedes ejecutar el script `seed.js`.

**Importante:** Si has modificado la estructura de la base de datos (`database.js`), debes **borrar el archivo `api.db`** (si existe) antes de iniciar el servidor o ejecutar el script `seed.js`, para que se cree con la estructura más reciente.

```bash
# Detén el servidor si está corriendo (Ctrl + C)
node seed.js
```
Usuarios de ejemplo creados:
- **admin_user**: Contraseña `admin123` (Rol: `admin`)
- **student_user**: Contraseña `student123` (Rol: `user`)

### 4. Ejecutar el Servidor
Para iniciar el servidor en modo de desarrollo (se reinicia automáticamente al detectar cambios), ejecuta:
```bash
npm run dev
```
El servidor estará escuchando en `http://localhost:3000`.

Para producción, puedes usar `npm start`.

---

## 📚 Documentación de la API

**URL Base:** `http://localhost:3000/api`

### 💿 Esquema de la base de datos

Esquema de la base de datos

![esquema base de datos](img/api.db.png "Esquema BBDD")

### 📜 Swagger (Documentación Interactiva)

Además de la documentación estática, la API cuenta con una interfaz interactiva generada con Swagger UI que permite visualizar y probar todos los endpoints en tiempo real.

- **URL de Swagger:** [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

Desde esta interfaz podrás:
- Ver todos los endpoints disponibles, junto con sus parámetros, cuerpos de solicitud y respuestas de ejemplo.
- Probar los endpoints directamente desde el navegador.
- Para las rutas protegidas, haz clic en el botón **"Authorize"** en la esquina superior derecha e introduce tu token JWT en el formato `Bearer <token>` para autenticar tus solicitudes.

![Swagger](img/swagger.png "Swagger")

### 🔑 Autenticación (Auth)

Las rutas que requieren autenticación deben incluir el token JWT en la cabecera `Authorization` con el formato `Bearer <token>`.

#### `POST /auth/register`
Registra un nuevo usuario.
- **Body (raw/json):**
  ```json
  {
      "username": "nuevo_usuario",
      "password": "una_contraseña_segura"
  }
  ```
- **Respuesta Exitosa (201):**
  ```json
  {
      "message": "Usuario registrado con éxito.",
      "userId": 1
  }
  ```
- **Errores Comunes:**
  - `400`: Datos inválidos (ej. usuario/contraseña cortos).
  - `409`: El nombre de usuario ya existe.

#### `POST /auth/login`
Inicia sesión y obtiene un token JWT.
- **Body (raw/json):**
  ```json
  {
      "username": "usuario_existente",
      "password": "su_contraseña"
  }
  ```
- **Respuesta Exitosa (200):**
  ```json
  {
      "message": "Login exitoso.",
      "token": "ey..."
  }
  ```
- **Errores Comunes:**
  - `401`: Usuario no encontrado o contraseña incorrecta.

---

### 🗂️ Categorías (Categories)

#### `GET /categories`
Obtiene una lista de todas las categorías.
- **Protegido:** No
- **Respuesta Exitosa (200):**
  ```json
  {
      "message": "Categorías obtenidas con éxito.",
      "data": [
          { "id": 1, "name": "Tecnología" },
          { "id": 2, "name": "Deportes" }
      ]
  }
  ```

#### `POST /categories`
Crea una nueva categoría.
- **Protegido:** Sí
- **Body (raw/json):**
  ```json
  { "name": "Ciencia" }
  ```
- **Respuesta Exitosa (201):**
  ```json
  {
      "message": "Categoría creada con éxito.",
      "categoryId": 3
  }
  ```

#### `PUT /categories/:id`
Actualiza el nombre de una categoría existente.
- **Protegido:** Sí
- **Body (raw/json):**
  ```json
  { "name": "Ciencia y Futuro" }
  ```

#### `DELETE /categories/:id`
Elimina una categoría. Falla si la categoría tiene artículos asociados.
- **Protegido:** Sí

---

### 📝 Artículos (Articles)

#### `GET /articles`
Obtiene una lista de todos los artículos con información del autor y la categoría.
- **Protegido:** No
- **Respuesta Exitosa (200):**
  ```json
  {
    "message": "Artículos obtenidos con éxito.",
    "data": [
      {
        "id": 1,
        "title": "Mi Primer Artículo",
        "content": "Este es el contenido...",
        "votes": 0,
        "created_at": "2023-10-27 10:00:00",
        "username": "autor_uno",
        "category_name": "Tecnología"
      }
    ]
  }
  ```

#### `POST /articles`
Crea un nuevo artículo. El `user_id` se obtiene del token.
- **Protegido:** Sí
- **Body (raw/json):**
  ```json
  {
      "title": "Un Nuevo Artículo Sobre IA",
      "content": "El contenido detallado sobre la inteligencia artificial.",
      "category_id": 1
  }
  ```

#### `PUT /articles/:id`
Actualiza un artículo. Solo el autor del artículo puede hacerlo.
- **Protegido:** Sí
- **Body (raw/json):**
  ```json
  {
      "title": "Título actualizado",
      "content": "Contenido actualizado.",
      "category_id": 1
  }
  ```
- **Errores Comunes:**
  - `403`: No eres el autor del artículo.

#### `DELETE /articles/:id`
Elimina un artículo. Solo el autor del artículo puede hacerlo.
- **Protegido:** Sí

#### `POST /articles/:id/vote`
Incrementa en 1 el contador de votos de un artículo.
- **Protegido:** Sí
- **Respuesta Exitosa (200):**
  ```json
  { "message": "Voto registrado con éxito." }
  ```
