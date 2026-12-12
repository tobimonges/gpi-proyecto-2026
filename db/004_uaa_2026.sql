-- Datos académicos para la demostración. UAA, malla propuesta, promoción 20.
-- https://api.uaa.edu.py/cdn/files/f2ff97d7c1e621bcf2ea46700375.pdf (páginas 1 y 2)
-- Cinco prerrequisitos sin período publicado se detallan en docs/datos-uaa.md.
SELECT pg_advisory_xact_lock(326, 20);

CREATE TEMP TABLE uaa_2026 (
  codigo text PRIMARY KEY,
  nombre text NOT NULL,
  periodo int NOT NULL,
  requisitos text[] NOT NULL DEFAULT '{}'
) ON COMMIT DROP;

INSERT INTO uaa_2026 VALUES
  ('INFO-110', 'Introducción a las Tecnologías de Información y la Comunicación', 1, '{}'),
  ('INFO-120', 'Introducción a la Informática', 1, '{}'),
  ('INFO-181', 'Introducción al Diseño y Construcción de Páginas Web', 1, '{}'),
  ('LMO-106', 'Comunicación: Oral y Escrita', 1, '{}'),
  ('INFO-150', 'Lógica de Programación de Computadoras I', 2, '{INFO-120}'),
  ('INFO-180', 'Introducción a los Sistemas de Gestión de Bases de Datos', 2, '{}'),
  ('LMO-110', 'Inglés para Informática I', 2, '{}'),
  ('MAT-100', 'Álgebra', 2, '{}'),
  ('INFO-162', 'Introducción a la Programación Orientada por Objetos - Java', 3, '{INFO-150}'),
  ('INFO-200', 'Lógica de Programación de Computadoras II', 3, '{INFO-150}'),
  ('LMO-210', 'Inglés para Informática II', 3, '{LMO-110}'),
  ('MAT-154', 'Estructuras Discretas I', 3, '{}'),
  ('INFO-270', 'Estructuras de Datos y Archivos', 4, '{INFO-200}'),
  ('INFO-173', 'Introducción a la Programación Orientada por Objetos - C#', 4, '{INFO-150}'),
  ('INFO-242', 'Programación Orientada por Objetos Avanzada - Java', 4, '{INFO-200,INFO-162}'),
  ('INFO-155', 'Introducción a la Comunicación de Datos', 4, '{INFO-120}'),
  ('INFO-175', 'Introducción a la Programación en C', 5, '{}'),
  ('INFO-189', 'Fundamentos de las Ciencias de Computación', 5, '{INFO-200}'),
  ('INFO-325', 'Análisis y Diseño de Sistemas Informáticos I', 5, '{INFO-120}'),
  ('MAT-162', 'Estructuras Discretas II', 5, '{}'),
  ('MAT-251', 'Física I', 5, '{}'),
  ('INFO-300', 'Gestión de Proyectos Informáticos', 6, '{INFO-120}'),
  ('INFO-335', 'Análisis y Diseño de Sistemas Informáticos II', 6, '{INFO-325}'),
  ('INFO-351', 'Diseño de Bases de Datos Relacionales', 6, '{INFO-270}'),
  ('MAT-311', 'Física II', 6, '{MAT-251}'),
  ('INFO-176', 'Introducción a la Programación para Dispositivos Móviles', 6, '{INFO-150}'),
  ('INFO-178', 'Taller de Sistemas Operativos Multiusuario - Linux', 7, '{}'),
  ('INFO-345', 'Análisis y Diseño de Sistemas Informáticos III', 7, '{INFO-335}'),
  ('INFO-530', 'Sistemas Operativos para Computadoras', 7, '{INFO-155}'),
  ('INFO-540', 'Arquitectura de Computadoras', 7, '{INFO-270,MAT-251}'),
  ('MAT-321', 'Investigación Operativa', 7, '{}'),
  ('INFO-411', 'Programación SQL', 8, '{INFO-351}'),
  ('INFO-510', 'Calidad de Software', 8, '{INFO-300}'),
  ('MAT-280', 'Matemática Financiera', 8, '{}'),
  ('LMO-211', 'Guaraní para Informáticos', 8, '{}'),
  ('INFO-256', 'Programación Avanzada para Dispositivos Móviles', 8, '{INFO-176}'),
  ('MAT-250', 'Estadística Descriptiva e Inferencial', 9, '{}'),
  ('MAT-324', 'Cálculo Diferencial e Integral', 9, '{}'),
  ('INFO-386', 'Interacción Humano-Computadora', 9, '{}'),
  ('INFO-253', 'Programación Orientada por Objetos Avanzada - C#', 9, '{INFO-200,INFO-173}'),
  ('ECON-100', 'Fundamentos de Economía', 9, '{}'),
  ('ADM-100', 'Fundamentos de Organización Empresarial', 9, '{}'),
  ('INFO-231', 'Sistemas de Gestión de Bases de Datos Avanzados', 10, '{INFO-180}'),
  ('INFO-431', 'Gestión de Riesgos y Auditoría de las TICs', 10, '{}'),
  ('INFO-515', 'Computación y Sociedad', 10, '{}'),
  ('INFO-525', 'Práctica Profesional de la Computación', 10, '{}'),
  ('SOC-164', 'Metodología de la Investigación Tecnológica', 10, '{}'),
  ('MAT-325', 'Álgebra Lineal', 10, '{}'),
  ('INFO-585', 'Trabajo de Grado para Ingeniería en Informática Énfasis Sistemas Informáticos', 11, '{}');

DO $$
DECLARE
  plan_id int;
  conflicto text;
BEGIN
  IF EXISTS (SELECT FROM malla WHERE codigo_plan = 'UAA-SI-2026-P20') THEN
    RAISE NOTICE 'La malla UAA-SI-2026-P20 ya existe. Se conservaron sus datos.';
    RETURN;
  END IF;

  SELECT u.codigo INTO conflicto
    FROM uaa_2026 u JOIN materia m USING (codigo)
    WHERE lower(m.nombre) <> lower(u.nombre)
    LIMIT 1;
  IF conflicto IS NOT NULL THEN
    RAISE EXCEPTION 'El código % ya pertenece a una materia con otro nombre.', conflicto;
  END IF;

  INSERT INTO facultad(codigo, nombre) VALUES ('UAA-FACYT', 'Facultad de Ciencias y Tecnologías')
    ON CONFLICT (codigo) DO NOTHING;
  INSERT INTO modalidad(codigo, nombre) VALUES ('UAA-PRES', 'Presencial')
    ON CONFLICT (codigo) DO NOTHING;
  INSERT INTO carrera(codigo, nombre, facultad_id)
    SELECT 'UAA-ING-INF', 'Ingeniería en Informática', id FROM facultad WHERE codigo = 'UAA-FACYT'
    ON CONFLICT (codigo) DO NOTHING;
  INSERT INTO materia(codigo, nombre)
    SELECT codigo, nombre FROM uaa_2026 ON CONFLICT (codigo) DO NOTHING;

  INSERT INTO malla(carrera_id, modalidad_id, codigo_plan, nombre)
    SELECT c.id, mo.id, 'UAA-SI-2026-P20', 'Sistemas Informáticos · Promoción 20 (2026)'
    FROM carrera c CROSS JOIN modalidad mo
    WHERE c.codigo = 'UAA-ING-INF' AND mo.codigo = 'UAA-PRES'
    RETURNING id INTO plan_id;

  INSERT INTO malla_materia(malla_id, materia_id, periodo)
    SELECT plan_id, m.id, u.periodo FROM uaa_2026 u JOIN materia m USING (codigo);

  INSERT INTO correlatividad(malla_id, malla_materia_id, prerrequisito_id)
    SELECT plan_id, origen.id, requisito.id
    FROM uaa_2026 u
    JOIN materia m ON m.codigo = u.codigo
    JOIN malla_materia origen ON origen.malla_id = plan_id AND origen.materia_id = m.id
    CROSS JOIN LATERAL unnest(u.requisitos) p(codigo)
    JOIN materia mp ON mp.codigo = p.codigo
    JOIN malla_materia requisito ON requisito.malla_id = plan_id AND requisito.materia_id = mp.id;
END $$;
