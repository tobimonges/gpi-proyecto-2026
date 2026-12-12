# Manual de usuario

Gestión de Mallas Curriculares · Grupo Alpha · Universidad Autónoma de Asunción

## Abrir el sistema

Iniciá PostgreSQL y abrí `Iniciar.cmd` en la carpeta del proyecto. Cuando la aplicación esté lista, entrá a `http://127.0.0.1:3000` en el navegador. Mantené abierta la ventana de inicio mientras usás el sistema.

En la **barra lateral**, desplegá **Datos Base** o **Mallas Curriculares** para ver sus accesos. En pantallas chicas, abrí **Menú**. La ruta superior indica dónde estás y permite volver al nivel anterior.

En **Apariencia**, elegí **Sistema**, **Claro** u **Oscuro**. Podés iniciar el recorrido guiado desde el menú principal o retomarlo con **Ayuda F1**.

## 1. Administrar los catálogos

Abrí **Facultades**, **Modalidades**, **Carreras** o **Materias** desde la barra lateral o desde **Datos Base**.

1. Para registrar un elemento, completá el código y el nombre. Al registrar una carrera, seleccioná su facultad. Guardá el registro.
2. Para consultarlo, usá **Buscar** con su código o nombre. **Limpiar** vuelve al listado general. Usá **Anterior** y **Siguiente** para recorrer las páginas.
3. En la fila del elemento, seleccioná **Editar**, cambiá los campos y guardá.
4. Para darlo de baja, seleccioná **Eliminar** y confirmá. Si otro registro lo usa, el sistema indica la dependencia y conserva los datos.

Prepará la facultad y la modalidad, cargá la carrera y verificá que las materias estén en el catálogo antes de armar el plan.

## 2. Crear y editar una malla

Entrá en **Mallas Curriculares**. El buscador permite localizar planes por código, nombre, carrera o modalidad.

1. Elegí **Nueva malla**. Completá el código del plan, el nombre, la carrera y la modalidad. **Crear malla** abre su ficha.
2. En **Incorporar materia**, buscá por código o nombre. Seleccioná la materia, indicá un período entero mayor que cero y elegí **Agregar materia**.
3. Abrí una materia para cambiarla de período. Guardá con **Guardar período**.
4. En **Correlatividades**, marcá las materias que deben aprobarse antes y elegí **Guardar correlatividades**. Desmarcá y guardá para retirarlas. El sistema comprueba que los vínculos pertenezcan al plan y que formen una secuencia válida.

Para retirar una materia vinculada, quitá primero las correlatividades en las que participa. **Quitar de la malla** conserva la materia en Datos Base. Desde **Editar ficha** podés cambiar los datos generales o eliminar una malla vacía.

## 3. Consultar y descargar el plan

Desde **Consulta y Reportes**, buscá y abrí el plan por nombre, carrera, modalidad o código. Podés escribir el nombre sin tildes. También podés entrar con **Ver reporte** desde una malla. El índice **Períodos** lleva a cada grupo de materias. Debajo de una materia aparecen los códigos de sus correlatividades registradas.

Seleccioná **Descargar PDF** para obtener el plan completo, con sus períodos y páginas numeradas. **Editar malla** vuelve a la ficha de gestión. Si modificás el plan, descargá nuevamente el archivo para obtener la versión actual.

## Recorrido de demostración

Buscá `UAA-SI-2026-P20` para consultar **Sistemas Informáticos, Promoción 20 (2026)**. En el período 4, **INFO-242** muestra como requisitos **INFO-162** e **INFO-200**. Podés descargar el plan y comprobar que el PDF refleje los mismos datos.

## Mensajes habituales

- **Código en uso.** Buscá el registro existente o elegí otro código para el alta.
- **Correlatividad cíclica.** Revisá si una de las materias seleccionadas depende de la que estás editando.
- **Eliminación con dependencias.** Retirá primero los vínculos indicados por la pantalla.
- **Conexión a PostgreSQL.** Verificá que el servicio esté iniciado y pedí al responsable técnico que revise la configuración de GPI.
