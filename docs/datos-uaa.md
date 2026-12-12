# Malla UAA para la demostración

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
