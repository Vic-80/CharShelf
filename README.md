# 📚 PaperShelf

**PaperShelf** es una biblioteca personal para gestionar películas, series, anime, juegos y libros.  
Con una interfaz limpia y portadas en ASCII art a color, te permite llevar el control de tu consumo de entretenimiento de forma minimalista.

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

``` bash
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

| Tabla | Descripción |
|-------|-------------|
| `profiles` | Perfiles públicos de usuario (vinculado a Supabase Auth) |
| `works` | Obras de la biblioteca (películas, series, anime, juegos, libros) |

### Tipos de contenido

| Tipo | Valor en BD |
|------|-------------|
| Película | `movie` |
| Serie | `series` |
| Anime | `anime` |
| Juego | `game` |
| Libro/Manga | `book` |

Para más detalles, consulta [supabase/README.md](./supabase/README.md).

## 🔐 Seguridad

PaperShelf utiliza **Row Level Security (RLS)** de Supabase:
- Las bibliotecas son **públicas** (cualquiera puede verlas en `/@username`)
- Solo el **propietario** puede agregar, editar o eliminar sus obras
- Las políticas RLS se aplican automáticamente en cada consulta
- Más detalles en [supabase/README.md](./supabase/README.md)