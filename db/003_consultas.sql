-- Lista las materias de cada malla y sus prerrequisitos obligatorios.
SELECT c.nombre AS carrera, m.codigo_plan AS plan, mo.nombre AS modalidad,
       mm.periodo, ma.codigo, ma.nombre AS materia,
       coalesce(string_agg(p.codigo, ', ' ORDER BY p.codigo), 'Sin prerrequisitos') AS prerrequisitos
FROM malla_materia mm
JOIN malla m ON m.id=mm.malla_id
JOIN carrera c ON c.id=m.carrera_id
JOIN modalidad mo ON mo.id=m.modalidad_id
JOIN materia ma ON ma.id=mm.materia_id
LEFT JOIN correlatividad co ON co.malla_id=mm.malla_id AND co.malla_materia_id=mm.id
LEFT JOIN malla_materia pm ON pm.id=co.prerrequisito_id
LEFT JOIN materia p ON p.id=pm.materia_id
GROUP BY c.nombre,m.codigo_plan,mo.nombre,mm.periodo,ma.codigo,ma.nombre
ORDER BY c.nombre,m.codigo_plan,mm.periodo,ma.codigo;
