-- DATOS FICTICIOS: no representan una malla oficial de la UAA.
INSERT INTO facultad(codigo,nombre) VALUES ('DEMO-FAC','Facultad de ejemplo') ON CONFLICT DO NOTHING;
INSERT INTO modalidad(codigo,nombre) VALUES ('DEMO-PRES','Presencial (ejemplo)'),('DEMO-VIRT','Virtual (ejemplo)') ON CONFLICT DO NOTHING;
INSERT INTO carrera(codigo,nombre,facultad_id)
 SELECT 'DEMO-CAR','Carrera de ejemplo',id FROM facultad WHERE codigo='DEMO-FAC' ON CONFLICT DO NOTHING;
INSERT INTO materia(codigo,nombre) VALUES
 ('DEMO-MAT1','Matemática I (ejemplo)'),
 ('DEMO-PRO1','Programación I (ejemplo)'),
 ('DEMO-MAT2','Matemática II (ejemplo)'),
 ('DEMO-PRO2','Programación II (ejemplo)'),
 ('DEMO-BD1','Bases de datos (ejemplo)'),
 ('DEMO-GPI','Gestión de proyectos (ejemplo)') ON CONFLICT DO NOTHING;
INSERT INTO malla(carrera_id,modalidad_id,codigo_plan,nombre)
 SELECT c.id,mo.id,v.plan,v.nombre FROM carrera c
 CROSS JOIN (VALUES ('DEMO-PRES','DEMO-A','Plan de ejemplo A'),('DEMO-VIRT','DEMO-B','Plan de ejemplo B')) v(modalidad,plan,nombre)
 JOIN modalidad mo ON mo.codigo=v.modalidad WHERE c.codigo='DEMO-CAR' ON CONFLICT DO NOTHING;
INSERT INTO malla_materia(malla_id,materia_id,periodo)
 SELECT m.id,ma.id,v.periodo FROM
 (VALUES ('DEMO-A','DEMO-MAT1',1),('DEMO-A','DEMO-PRO1',1),
         ('DEMO-A','DEMO-MAT2',2),('DEMO-A','DEMO-PRO2',2),
         ('DEMO-A','DEMO-BD1',3),('DEMO-A','DEMO-GPI',3),
         ('DEMO-B','DEMO-PRO1',1),('DEMO-B','DEMO-PRO2',3)) v(plan,materia,periodo)
 JOIN malla m ON m.codigo_plan=v.plan
 JOIN carrera c ON c.id=m.carrera_id AND c.codigo='DEMO-CAR'
 JOIN modalidad mo ON mo.id=m.modalidad_id AND mo.codigo=CASE v.plan WHEN 'DEMO-A' THEN 'DEMO-PRES' ELSE 'DEMO-VIRT' END
 JOIN materia ma ON ma.codigo=v.materia ON CONFLICT DO NOTHING;
INSERT INTO correlatividad(malla_id,malla_materia_id,prerrequisito_id)
 SELECT m.id,mm.id,pre.id FROM
 (VALUES ('DEMO-A','DEMO-MAT2','DEMO-MAT1'),('DEMO-A','DEMO-PRO2','DEMO-PRO1'),
         ('DEMO-A','DEMO-BD1','DEMO-PRO2'),('DEMO-A','DEMO-GPI','DEMO-PRO2'),
         ('DEMO-B','DEMO-PRO2','DEMO-PRO1')) v(plan,materia,previa)
 JOIN malla m ON m.codigo_plan=v.plan
 JOIN carrera c ON c.id=m.carrera_id AND c.codigo='DEMO-CAR'
 JOIN modalidad mo ON mo.id=m.modalidad_id AND mo.codigo=CASE v.plan WHEN 'DEMO-A' THEN 'DEMO-PRES' ELSE 'DEMO-VIRT' END
 JOIN materia ma ON ma.codigo=v.materia
 JOIN materia p ON p.codigo=v.previa
 JOIN malla_materia mm ON mm.malla_id=m.id AND mm.materia_id=ma.id
 JOIN malla_materia pre ON pre.malla_id=m.id AND pre.materia_id=p.id
 ON CONFLICT DO NOTHING;
