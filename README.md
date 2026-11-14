# Gestión de Mallas Curriculares · Grupo Alpha

Base del primer incremento: PostgreSQL y una pantalla Next.js para registrar y consultar materias. Los otros módulos están planificados; todavía no están implementados.

## Ponerlo en funcionamiento en Windows

Requisitos: Node.js 22 o posterior, npm y PostgreSQL 18 instalado. Para compartir el código, Git. Todos deben usar el `package-lock.json` incluido.

Abrir una terminal en **la raíz del repositorio** (la carpeta `software` en el proyecto original) y ejecutar, en este orden:

```powershell
npm ci
npm run db:local
npm run db:setup
npm run db:consultas
npm run dev
```

Abrir **http://127.0.0.1:3000**. Si el puerto está ocupado: `npm run dev -- --port 3001` y abrir el puerto elegido.

`db:local` crea una instancia PostgreSQL exclusiva de este proyecto en el puerto **55432**, vinculada a `127.0.0.1`. No utiliza el servicio ni otras bases instaladas. Genera credenciales aleatorias en `.env.local` y guarda los datos en `.local/postgres-data`. Ambos están excluidos de Git.

Si PostgreSQL está instalado en otra carpeta:

```powershell
$env:PG_BIN = 'C:\Program Files\PostgreSQL\18\bin'
npm run db:local
```

Para detener esta instancia, después de cerrar la aplicación: `npm run db:stop`. Los datos se conservan. En el próximo uso: `npm run db:local` y `npm run dev`.

**No compartir `.env.local`, `.local`, `node_modules` ni `.next`.** Cada integrante instala y crea su propia instancia.

### Usar un servidor PostgreSQL que ya tienen

Crear una base vacía llamada `malla_curricular`, copiar `.env.example` como `.env.local` y completar su conexión. Ejecutar `npm run db:setup` y `npm run dev`; en ese caso, omitir `db:local`. El usuario debe ser propietario de esa base. Las pruebas de base requieren además permiso `CREATEDB`.

## Qué incluye la base

| Archivo | Uso |
|---|---|
| `db/001_schema.sql` | Siete tablas del dominio, relaciones y protección contra ciclos |
| `db/002_demo.sql` | Dos mallas y seis materias **ficticias** |
| `db/003_consultas.sql` | Materias por período, con sus prerrequisitos |
| `docs/modelo.md` | Diagrama, significado de los datos y reglas a validar |

Los scripts se ejecutan desde los comandos `db:*`; no hace falta copiarlos manualmente en pgAdmin. Las siete tablas son `facultad`, `modalidad`, `carrera`, `materia`, `malla`, `malla_materia` y `correlatividad`. `__migraciones` es una tabla técnica adicional, no un módulo funcional.

`db:setup` puede repetirse: reconoce la estructura aplicada y carga los ejemplos sin duplicarlos. No elimina registros. Para modificar una estructura ya compartida se debe agregar una nueva migración; **no editar `001_schema.sql` después de aplicarlo en los equipos**. El ejecutor inicial comprueba su huella para detectar modificaciones; habrá que extenderlo para incorporar futuras migraciones.

## Comprobar el avance

```powershell
npm test
npm run typecheck
npm run test:db
npm run build
```

`test:db` crea una base temporal con nombre `malla_test_...`, prueba las reglas y elimina únicamente esa base. No modifica las materias de trabajo. Incluye pruebas con dos conexiones para evitar ciclos creados simultáneamente.

Las pruebas web utilizan el puerto 3000. Reutilizan la aplicación de este proyecto si está abierta; si no, inician y detienen su propio servidor. El puerto debe estar libre de otras aplicaciones. La prueba guarda una materia temporal, comprueba su persistencia y elimina solo ese registro:

```powershell
npx playwright install chromium
npm run test:web
```

Como alternativa, usar el navegador Edge ya instalado:

```powershell
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
npm run test:web
```

Las capturas quedan en `test-results`. La aplicación admite una base vacía y muestra un mensaje si PostgreSQL no está disponible; no reemplaza los datos reales por datos simulados.

## Compartir el trabajo

Repositorio del equipo: [gpi-proyecto-2026](https://github.com/tobimonges/gpi-proyecto-2026). Abarca el contenido de esta carpeta `software`: aplicación, SQL, pruebas y documentación del modelo.

Para obtenerlo por primera vez, con acceso al repositorio y SSH configurado en GitHub:

```powershell
git clone git@github.com:tobimonges/gpi-proyecto-2026.git
cd gpi-proyecto-2026
```

Después, seguir los pasos de instalación indicados arriba. El Gantt, los informes de seguimiento y el plan de Obsidian se comparten aparte.

Antes de comenzar una tarea, actualizar el código y crear una rama. Al terminar, compartir el cambio para revisión. No compartir una carpeta ZIP con las dependencias instaladas.

## Qué sigue

1. **Alicia y Elías:** confirmar reglas y datos de una malla real con los interesados.
2. **Guadalupe y Christopher:** revisar el modelo y explicar las relaciones al equipo.
3. **Elías y Christopher:** recrear la base, revisar SQL y adaptar las reglas que se confirmen.
4. **Tobías:** repetir las pruebas en su equipo y registrar los resultados.
5. **Álvaro:** revisar la copia del Gantt y actualizarla según el trabajo aceptado por el equipo.

Los catálogos restantes, edición de mallas, pantalla de correlatividades y exportación con pdf-lib son los próximos incrementos. La primera versión se ejecuta localmente, sin inicio de sesión.
