# Modelo inicial de datos

**Estado:** propuesta implementada para revisión del equipo. Fecha: 14/11/2026. Las reglas son decisiones del prototipo; no se presentan como reglamento académico de la UAA.

## Relaciones

```mermaid
erDiagram
    facultad ||--o{ carrera : ofrece
    carrera ||--o{ malla : tiene
    modalidad ||--o{ malla : caracteriza
    malla ||--o{ malla_materia : contiene
    materia ||--o{ malla_materia : se_incluye
    malla_materia ||--o{ correlatividad : requiere
    malla_materia ||--o{ correlatividad : es_prerrequisito
```

| Tabla | Campos | Regla principal |
|---|---|---|
| facultad | id, codigo, nombre | Código único |
| modalidad | id, codigo, nombre | Código único |
| carrera | id, codigo, nombre, facultad_id | Pertenece a una facultad; código único |
| materia | id, codigo, nombre | Catálogo compartido; código único |
| malla | id, carrera_id, modalidad_id, codigo_plan, nombre | Combinación carrera + modalidad + código de plan única |
| malla_materia | id, malla_id, materia_id, periodo | Una materia aparece una vez por malla; período mayor que cero |
| correlatividad | malla_id, malla_materia_id, prerrequisito_id | Los dos extremos pertenecen a la misma malla |

`id` es una clave interna generada automáticamente. Los códigos son identificadores internos del prototipo: no se supone que todos sean códigos oficiales. Se guardan en mayúsculas, sin espacios al inicio o al final, con hasta 30 caracteres. Los nombres admiten hasta 150 caracteres y no pueden estar vacíos.

**Ejemplo:** Programación II puede estar en el período 2 de la malla A y en el período 3 de la malla B. La materia es la misma; su ubicación está en `malla_materia`.

## Correlatividades

Una fila significa: «la materia de `malla_materia_id` requiere la materia de `prerrequisito_id`». Ambos identificadores apuntan a **`malla_materia`**, no al catálogo `materia`.

- Varios prerrequisitos significan que **todos** son obligatorios (AND).
- No se repite el mismo enlace ni se admite que una materia se requiera a sí misma.
- No se permiten ciclos: A requiere B, B requiere C y C requiere A.
- No se exige por ahora que el prerrequisito esté en un período de número menor. Esa regla debe confirmarse en el relevamiento.
- La base comprueba las relaciones y los ciclos también cuando se utiliza SQL directamente.
- Las modificaciones simultáneas se serializan por malla. Si PostgreSQL informa conflicto de serialización, la operación debe reintentarse completa.

Las relaciones utilizan `RESTRICT`: primero se deben quitar las dependencias antes de eliminar un registro utilizado.

## Ejemplo ficticio incluido

Una facultad y una carrera de ejemplo; dos modalidades y dos mallas:

| Código | Materia de ejemplo | Período en DEMO-A | Prerrequisito en DEMO-A |
|---|---|---|---|
| DEMO-MAT1 | Matemática I | 1 | Ninguno |
| DEMO-PRO1 | Programación I | 1 | Ninguno |
| DEMO-MAT2 | Matemática II | 2 | DEMO-MAT1 |
| DEMO-PRO2 | Programación II | 2 | DEMO-PRO1 |
| DEMO-BD1 | Bases de datos | 3 | DEMO-PRO2 |
| DEMO-GPI | Gestión de proyectos | 3 | DEMO-PRO2 |

DEMO-B reutiliza DEMO-PRO1 en el período 1 y DEMO-PRO2 en el período 3, con DEMO-PRO1 como prerrequisito de DEMO-PRO2.

## Confirmar antes de ampliar el software

- Qué carrera y malla real se utilizarán como referencia y quién valida la información.
- Si existen variantes de plan por modalidad o año y cómo las identifica la universidad.
- Si los códigos de materia son únicos y compartidos entre carreras.
- Si hay prerrequisitos alternativos (OR), correquisitos o reglas por créditos.
- Si se requieren horas, créditos u otros atributos para la presentación de la malla.

Registrar cada respuesta en el plan del proyecto y estimar su impacto antes de cambiar las tablas. Los registros de estudiantes, notas, inscripciones y progreso individual no forman parte del prototipo acordado.
