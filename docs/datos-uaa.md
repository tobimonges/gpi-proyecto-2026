# Datos publicados por la UAA

## Oferta presencial

Sobre el esquema preparado, ejecutá `npm run db:seed:uaa:presenciales`. El comando lee `db/005_uaa_presenciales.json` y carga 21 planes de 18 carreras y cinco facultades. Los énfasis de Ingeniería en Informática y de Licenciatura en Ciencias Informáticas se guardan como planes de su carrera. [Oferta presencial de la UAA](https://www.uaa.edu.py/carreras/presenciales)

Cada plan conserva la página de la carrera y el PDF de origen. Se cargaron 1.049 asignaciones por período, que comparten un catálogo de 669 materias, y 600 correlatividades válidas. El esquema conserva sus reglas de unicidad y de prerrequisitos dentro de una malla.

- Las 58 plazas de electivas sin materia identificada quedaron documentadas por plan. Las electivas con materia y período identificables sí están en las mallas.
- Las 39 referencias que no se pudieron vincular están en `referenciasNoVinculadas`. Incluyen códigos sin período en la malla, nombres sin correspondencia inequívoca y autorreferencias o ciclos.
- En Relaciones Internacionales, las tres materias de suficiencia aparecen sin semestre en la fuente. Quedaron fuera de la asignación por período.
- Los códigos `UAA-PSP-N-*` identifican filas de Psicopedagogía sin código publicado o marcadas «NUEVO». `UAA-FIS-GUA` identifica Lengua Guaraní de Fisioterapia, cuyo código figura incompleto.

## Malla de Sistemas Informáticos para la demostración

La carga toma los códigos, nombres, semestres y vínculos de la [malla propuesta de la UAA para Ingeniería en Informática, énfasis Sistemas Informáticos](https://api.uaa.edu.py/cdn/files/f2ff97d7c1e621bcf2ea46700375.pdf), promoción 20, inicio 2026. La [página de la carrera](https://www.uaa.edu.py/carreras/ingenieria-informatica-sistemas-informaticos) indica modalidad presencial.

En la base configurada, ejecutá `npm run db:seed:uaa` después de preparar la estructura. La carga es transaccional. Si el plan ya existe, conserva el trabajo previo. El código interno de la malla es `UAA-SI-2026-P20`.

Se incluyen 49 materias en 11 períodos. El documento fuente menciona cinco prerrequisitos que carecen de período asignado dentro de esta malla propuesta. Se conservan aquí como referencias del documento de origen.

| Materia | Prerrequisito externo a la malla |
|---|---|
| INFO-189 | MAT-153 |
| MAT-251 | MAT-211 |
| MAT-321 | MAT-161 |
| MAT-280 | MAT-150 |
| MAT-250 | MAT-104 |
