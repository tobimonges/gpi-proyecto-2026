# Documentación técnica

Gestión de Mallas Curriculares · Grupo Alpha · Universidad Autónoma de Asunción

## Arquitectura y operación

Aplicación web local en **Next.js y TypeScript**. El servidor lee y modifica **PostgreSQL** mediante consultas parametrizadas y reutiliza un pool de hasta tres conexiones. **pdf-lib** genera el PDF en el servidor a partir del mismo conjunto de datos que utiliza la vista de consulta.

- En `/datos-base` se mantienen facultades, modalidades, carreras y materias.
- En `/mallas` se gestionan planes, materias por período y correlatividades.
- En `/consulta` se consultan los planes guardados. `/consulta/{id}/pdf` descarga el reporte.

El navegador se conecta a la aplicación local. La conexión a PostgreSQL, las acciones de escritura y la generación del reporte se ejecutan del lado del servidor.

## Instalación y arranque

1. Prepará Windows con **Node.js 22 o posterior**, npm y una instancia PostgreSQL accesible. La instalación del proyecto se verificó con PostgreSQL 18.
2. Creá la base **GPI** en esa instancia si hace falta. Copiá `.env.example` como `.env` y configurá `DATABASE_URL` con las credenciales de ese equipo.
3. Abrí `Iniciar.cmd` desde la raíz del repositorio. Con una base vacía, el comando prepara el esquema. En una base ya preparada, comprueba su estructura. Después compila e inicia el servidor local.
4. Abrí `http://127.0.0.1:3000`. Para comprobar la conexión en forma independiente, ejecutá `npm run db:check`.

El arranque usa la instancia configurada. Mantené `.env` en el equipo que ejecuta el sistema y compartí `.env.example` para nuevas instalaciones.

## Modelo de datos

- **Catálogos.** Facultad, modalidad, carrera y materia. La carrera referencia a su facultad.
- **Plan.** La malla referencia a una carrera y a una modalidad. El código del plan es único dentro de esa combinación.
- **Períodos.** La relación malla-materia asigna una materia del catálogo a un período del plan. Un plan admite cada materia una sola vez.
- **Correlatividades.** El vínculo relaciona dos materias de la misma malla. La base rechaza autorreferencias, duplicados, vínculos externos y ciclos. Las eliminaciones con dependencias se bloquean.

`db/001_schema.sql` contiene el esquema base. `db/003_consultas.sql` permite inspeccionar las materias y prerrequisitos. Los datos de demostración se cargan de forma independiente.

## Datos UAA y validación

Sobre el esquema preparado, ejecutá `npm run db:seed:uaa:presenciales`. La carga transaccional incorpora **21 mallas de 18 carreras**, con **669 materias de catálogo, 1.049 asignaciones por período y 600 correlatividades**. Los planes existentes se conservan. La distribución por período y los enlaces a cada PDF están en `db/005_uaa_presenciales.json`. [Oferta presencial de la UAA](https://www.uaa.edu.py/carreras/presenciales)

Para cargar solo la malla de demostración **UAA-SI-2026-P20**, usá `npm run db:seed:uaa`. Tiene **49 materias, 11 períodos y 26 correlatividades internas**.

- `npm run typecheck` y `npm test` comprueban tipos y validación de entradas.
- `npm run test:db` usa una base temporal para verificar restricciones, idempotencia de la carga de prueba y concurrencia.
- `npm run test:web` verifica el flujo funcional en el navegador con registros temporales. `PLAYWRIGHT_PRODUCTION=1` activa el arranque de producción para la prueba.

La versión para la entrega final está identificada en el historial por el commit **Mejora navegación y carga mallas presenciales para la entrega final**. [Repositorio del Grupo Alpha](https://github.com/tobimonges/gpi-proyecto-2026)
