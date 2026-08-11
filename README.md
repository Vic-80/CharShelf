# 📚 PaperShelf

**PaperShelf** es una biblioteca personal minimalista para películas, series, anime, juegos y libros con portadas en ASCII art a color.

> **Live:** [https://papershelf-bd5.pages.dev/](https://papershelf-bd5.pages.dev/)

## 🚀 Stack Tecnológico

- **Frontend:** SvelteKit + TypeScript
- **Backend:** Supabase (Auth + PostgreSQL)
- **Despliegue:** Cloudflare Pages

## 🛠️ Desarrollo

```bash
# Instalar dependencias
pnpm install

# Iniciar servidor de desarrollo
pnpm dev

# Compilar para producción
pnpm build
```

## ⚙️ Configuración

### Variables de Entorno

1. Copia el archivo de ejemplo y completa con tus credenciales de Supabase:

```bash
cp .env.example .env
```

2. Luego, edita `.env` con los siguientes valores:

```
# URL de tu proyecto Supabase (Settings → API Keys)
PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co

# Clave pública anónima (Settings → API Keys)
PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

## 🗄️ Esquema de Base de Datos

El esquema SQL se encuentra en [`supabase/migrations/`](./supabase/).

### Tablas

| Tabla      | Descripción                                                       |
| ---------- | ----------------------------------------------------------------- |
| `profiles` | Perfiles públicos de usuario (vinculado a Supabase Auth)          |
| `works`    | Obras de la biblioteca (películas, series, anime, juegos, libros) |

### Tipos de contenido

| Tipo        | Valor en BD |
| ----------- | ----------- |
| Película    | `movie`     |
| Serie       | `series`    |
| Anime       | `anime`     |
| Juego       | `game`      |
| Libro/Manga | `book`      |

Para más detalles, consulta [supabase/README.md](./supabase/README.md).

## 🔐 Seguridad

PaperShelf utiliza **Row Level Security (RLS)** de Supabase:

- Las bibliotecas son **públicas** (cualquiera puede verlas en `/@username`)
- Solo el **propietario** puede agregar, editar o eliminar sus obras
- Las políticas RLS se aplican automáticamente en cada consulta
- Más detalles en [supabase/README.md](./supabase/README.md)

## 🚀 Deploy

PaperShelf se despliega automáticamente en [Cloudflare Pages](https://pages.cloudflare.com/).

- **Cada push a `main`** → Deploy a producción
- **Cada push a otra rama** → Preview deployment temporal
- **URL de producción:** https://papershelf-bd5.pages.dev/

### Configuración de Build

| Setting          | Value                    |
| ---------------- | ------------------------ |
| Framework        | SvelteKit                |
| Build command    | `pnpm run build`         |
| Output directory | `.svelte-kit/cloudflare` |
| Node version     | 20                       |

### Variables de Entorno en Cloudflare

Las siguientes variables deben estar configuradas en Cloudflare Pages → Settings → Environment variables:

- `PUBLIC_SUPABASE_URL` — URL del proyecto Supabase
- `PUBLIC_SUPABASE_ANON_KEY` — Clave pública de Supabase

> ⚠️ Estas variables deben coincidir con las del archivo `.env` local.

## 🔐 Autenticación

PaperShelf usa Supabase Auth con email y contraseña.

### Flujo de registro:

1. Usuario llena el formulario en `/auth/signup`
2. Supabase crea el usuario y envía email de confirmación
3. Usuario confirma su email haciendo clic en el link
4. Supabase redirige a `/auth/callback` → `/auth/login`
5. Usuario inicia sesión

### Rutas de la aplicación:

| Ruta               | Descripción     | Acceso            |
| ------------------ | --------------- | ----------------- |
| `/`                | Landing page    | Público           |
| `/auth/signup`     | Crear cuenta    | Público           |
| `/auth/login`      | Iniciar sesión  | Público           |
| `/auth/username`   | Elegir username | Solo autenticados |
| `/add`             | Agregar obra    | Solo autenticados |
| `/works/[id]`      | Detalle de obra | Público           |
| `/works/[id]/edit` | Editar obra     | Solo el dueño     |

## 🔄 Ciclo CRUD Completo

PaperShelf implementa operaciones completas sobre obras:

| Operación  | Ruta               | Acceso            | Descripción                         |
| ---------- | ------------------ | ----------------- | ----------------------------------- |
| **Create** | `/add`             | Solo autenticados | Formulario para agregar nueva obra  |
| **Read**   | `/works/[id]`      | Público           | Página de detalle (lectura pública) |
| **Update** | `/works/[id]/edit` | Solo el dueño     | Formulario prellenado para editar   |
| **Delete** | `/works/[id]/edit` | Solo el dueño     | Botón con modal de confirmación     |

### Seguridad

- **RLS (Row Level Security):** Políticas a nivel de base de datos aseguran que solo el propietario puede modificar/eliminar sus obras
- **Ownership checks:** Guards en el servidor previenen acceso no autorizado
- **Confirmación de delete:** Modal inline previene borrados accidentales
- **404 vs 403:** No-dueños reciben 404 (no revela existencia de la obra)

## 🎨 Motor ASCII Art

PaperShelf convierte imágenes de portada en ASCII art a color, **100% en el navegador**.

### Principios:

- **Privacidad:** Las imágenes nunca se suben al servidor; solo se guarda el texto ASCII
- **Procesamiento local:** Canvas API lee los píxeles en el cliente
- **Ligereza:** El ASCII se guarda como texto (HTML con colores)

### Pipeline (Issues #15-#22):

1. **Subida** (`ImageUploader`): input HTML5 con validación de tipo/tamaño
2. **Canvas**: dibujar imagen y leer píxeles RGB
3. **Mapeo**: luminosidad → carácter ASCII
4. **Color**: preservar RGB en `<span style="color:rgb()">`
5. **Controles**: columnas, contraste, charset, invertir
6. **Preview**: vista previa en tiempo real
7. **Serialización**: guardar HTML en `works.ascii_art`

### Formatos soportados:

JPG, PNG, WEBP, GIF · Máximo 5MB
