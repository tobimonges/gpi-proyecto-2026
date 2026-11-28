# Gestión de Mallas Curriculares · Grupo Alpha

El primer incremento implementa **Datos Base**. Desde el menú principal se pueden dar de alta, buscar, editar y eliminar facultades, modalidades, carreras y materias. Los cambios se guardan en PostgreSQL.

## Ponerlo en funcionamiento en Windows

Requisitos: Node.js 22 o posterior, npm y PostgreSQL 18 instalado. Para compartir el código, Git. Todos deben usar el `package-lock.json` incluido.

La aplicación utiliza la instancia PostgreSQL existente y la base **GPI**. Configurar `DATABASE_URL` en **`.env`**, en la raíz del repositorio; `.env.example` contiene el formato. En el equipo donde ya está configurado, conservar ese archivo.

Abrí **`Iniciar.cmd`** desde la raíz del repositorio. En la primera ejecución, instala las dependencias con el archivo de versiones del proyecto. Después verifica la estructura de GPI, compila la aplicación y la inicia. Abrí **http://127.0.0.1:3000** y mantené abierta la ventana del script mientras usás el sistema. Podés detenerlo con Ctrl+C. Solo hace falta configurar PostgreSQL y Node.js una vez por equipo.

Si preferís iniciarlo desde una terminal:

```powershell
npm ci
npm run iniciar
```

Si el puerto 3000 está ocupado, ejecutá `$env:PORT = '3001'` en la misma terminal antes de `npm run iniciar` y abrí el puerto elegido. Para desarrollar con recarga automática usá `npm run dev`.

`db:check` comprueba la conexión y muestra la base, el usuario y el puerto, sin modificar datos. PostgreSQL debe estar iniciado. La aplicación no inicia servicios ni crea instancias; se conecta al destino de `.env`.

La web reutiliza un único pool de hasta **tres conexiones**, abiertas según se necesitan. No abre una conexión nueva por cada consulta.

**No compartir `.env`, `.local`, `node_modules` ni `.next`.** Usá una sola configuración `DATABASE_URL` en `.env`. Reiniciá la aplicación después de cambiarla.

### Preparar una base vacía en otro equipo

Creá la base `GPI` en el PostgreSQL de ese equipo y configurá `.env`. El arranque aplica la estructura si aún no existen las tablas del proyecto. Si encuentra una instalación parcial, se detiene e indica qué tablas faltan para que puedan revisar la configuración. Los datos de demostración se cargan por separado con `npm run db:seed` y están identificados con códigos DEMO.

## Usar Datos Base

1. Entrá en **Datos Base** desde el menú principal y elegí un catálogo.
2. Para el **alta**, ingresá código y nombre. En **Carreras**, seleccioná una facultad existente.
3. Para la **consulta**, buscá por código o nombre. **Limpiar** restablece el listado.
4. Para la **modificación**, seleccioná **Editar** en la fila y guardá los cambios.
5. Para la **eliminación**, seleccioná **Eliminar** y confirmá. Si el registro está vinculado a otros datos, se conserva y aparece un aviso.

Presioná **F1** con la página enfocada o usá **Ayuda F1** para abrir el manual de la pantalla.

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

La prueba web recorre el menú, F1, las cuatro operaciones de cada catálogo, los duplicados y el rechazo de una baja con dependencias. Usa registros temporales que borra al finalizar. Por defecto usa el puerto 3000. Elegí otro con `PLAYWRIGHT_PORT` y usá `PLAYWRIGHT_PRODUCTION=1` para probar también el arranque de producción.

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

El siguiente incremento se centra en la edición de mallas y sus correlatividades. Esta versión se ejecuta localmente en la computadora que abre el script.

## Archivos del primer incremento

Carguen en e-campus el video de **Datos Base** y el informe PDF de actividades, inconvenientes y ajustes, y seguimiento de riesgos. Adjunten el Gantt actualizado en **PNG exportado desde GanttProject** y **GAN**, más el **JPG** de la reunión. La fecha límite indicada en el lineamiento es el **30/11/2026 a las 23:59**.

En el video, **Elías Mereles** se identifica al empezar como Accountable según la RACI del módulo. En un máximo de **2 minutos**, puede abrir Datos Base desde el menú, mostrar los cuatro catálogos y demostrar alta, búsqueda, edición, eliminación y F1 con un registro ficticio.
