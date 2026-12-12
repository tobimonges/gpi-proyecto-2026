# Gestión de Mallas Curriculares · Grupo Alpha

La barra lateral agrupa los catálogos en **Datos Base** y las acciones **Ver mallas** y **Nueva malla** en **Mallas Curriculares**. **Consulta y Reportes** tiene acceso directo. En pantallas chicas la barra se abre con **Menú**. Los catálogos alimentan los planes de estudio y el módulo de consulta lee los planes guardados en PostgreSQL.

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

## Apariencia y recorrido inicial

En **Apariencia** elegí **Sistema**, **Claro** u **Oscuro**. La preferencia queda guardada en el navegador.

El recorrido de inicio acompaña el alta de una materia, la creación de una malla, su asignación por período, las correlatividades y la consulta del reporte. Usá **Ayuda F1** para empezarlo o retomarlo. El recorrido trabaja con los datos que guardes desde los formularios.

## Usar Datos Base

1. Abrí el catálogo desde la barra lateral o desde **Datos Base**. El listado está paginado y el buscador recorre todos los registros.
2. Para el **alta**, ingresá código y nombre. En **Carreras**, seleccioná una facultad existente.
3. Para la **consulta**, buscá por código o nombre. **Limpiar** restablece el listado.
4. Para la **modificación**, seleccioná **Editar** en la fila y guardá los cambios.
5. Para la **eliminación**, seleccioná **Eliminar** y confirmá. Si el registro está vinculado a otros datos, se conserva y aparece un aviso.

Presioná **F1** con la página enfocada o usá **Ayuda F1** para abrir el manual de la pantalla.

## Usar Mallas Curriculares

1. Entrá en **Mallas Curriculares** desde el menú. Buscá por código, nombre, carrera o modalidad, o usá **Nueva malla** para crear un plan.
2. Abrí la malla y buscá por código o nombre en **Buscar materia**. Elegí la materia encontrada, indicá el período y guardá la asignación.
3. Seleccioná una materia para moverla de período o marcar sus prerrequisitos. Todas las correlatividades seleccionadas son obligatorias.
4. Usá **Editar ficha** para cambiar los datos del plan. Para eliminarlo, quitá primero sus materias. Si una materia participa en correlatividades, retiralas antes de quitarla.

La ayuda por **F1** está disponible en el listado, el alta y el detalle del plan.

## Qué incluye la base

| Archivo | Uso |
|---|---|
| `db/001_schema.sql` | Siete tablas del dominio, relaciones y protección contra ciclos |
| `db/002_demo.sql` | Dos mallas y seis materias **ficticias** |
| `db/003_consultas.sql` | Materias por período, con sus prerrequisitos |
| `db/004_uaa_2026.sql` | Malla de Sistemas Informáticos usada en la demostración |
| `db/005_uaa_presenciales.json` | 21 mallas publicadas por la UAA, con sus fuentes y referencias pendientes |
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

Las pruebas web recorren Datos Base y Mallas Curriculares. Verifican F1, alta, consulta, edición, eliminación, períodos, persistencia y rechazo de bajas con dependencias y correlatividades cíclicas. Usan registros temporales que borran al finalizar. Por defecto usan el puerto 3000. Elegí otro con `PLAYWRIGHT_PORT` y usá `PLAYWRIGHT_PRODUCTION=1` para probar también el arranque de producción.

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

## Consultar y exportar una malla

1. Abrí **Consulta y Reportes** desde el menú. Buscá por carrera, modalidad, código o nombre del plan.
2. Seleccioná el plan. El índice lleva a cada período y las materias muestran sus correlatividades registradas.
3. Seleccioná **Descargar PDF** para obtener el plan completo. **Editar malla** abre el módulo de gestión.

La tecla **F1** abre la ayuda del listado y del detalle. Con el esquema preparado, ejecutá `npm run db:seed:uaa:presenciales` para cargar las 21 mallas de la UAA. Buscá `UAA-SI-2026-P20` para seguir la demostración. Si necesitás solo esa malla, ejecutá `npm run db:seed:uaa`. Ambas cargas conservan los planes que ya existan. [Fuente y alcance de los datos](docs/datos-uaa.md).

## Documentación de la entrega final

- [Manual de usuario](docs/manual-usuario.md)
- [Documentación técnica](docs/documentacion-tecnica.md)

## Archivos del primer incremento

Carguen en e-campus el video de **Datos Base** y el informe PDF de actividades, inconvenientes y ajustes, y seguimiento de riesgos. Adjunten el Gantt actualizado en **PNG exportado desde GanttProject** y **GAN**, más el **JPG** de la reunión. La fecha límite indicada en el lineamiento es el **30/11/2026 a las 23:59**.

En el video, **Elías Mereles** se identifica al empezar como Accountable según la RACI del módulo. En un máximo de **2 minutos**, puede abrir Datos Base desde el menú, mostrar los cuatro catálogos y demostrar alta, búsqueda, edición, eliminación y F1 con un registro ficticio.
