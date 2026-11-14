-- Modelo inicial del prototipo. Reglas académicas pendientes de relevamiento.
CREATE TABLE facultad (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo varchar(30) NOT NULL UNIQUE CHECK (codigo = upper(btrim(codigo)) AND codigo <> ''),
  nombre varchar(150) NOT NULL CHECK (btrim(nombre) <> '')
);
CREATE TABLE modalidad (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo varchar(30) NOT NULL UNIQUE CHECK (codigo = upper(btrim(codigo)) AND codigo <> ''),
  nombre varchar(150) NOT NULL CHECK (btrim(nombre) <> '')
);
CREATE TABLE carrera (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo varchar(30) NOT NULL UNIQUE CHECK (codigo = upper(btrim(codigo)) AND codigo <> ''),
  nombre varchar(150) NOT NULL CHECK (btrim(nombre) <> ''),
  facultad_id integer NOT NULL REFERENCES facultad(id) ON DELETE RESTRICT
);
CREATE INDEX carrera_facultad_idx ON carrera(facultad_id);
CREATE TABLE materia (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo varchar(30) NOT NULL CONSTRAINT uq_materia_codigo UNIQUE
    CHECK (codigo = upper(btrim(codigo)) AND codigo <> ''),
  nombre varchar(150) NOT NULL CHECK (btrim(nombre) <> '')
);
CREATE TABLE malla (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  carrera_id integer NOT NULL REFERENCES carrera(id) ON DELETE RESTRICT,
  modalidad_id integer NOT NULL REFERENCES modalidad(id) ON DELETE RESTRICT,
  codigo_plan varchar(30) NOT NULL CHECK (codigo_plan = upper(btrim(codigo_plan)) AND codigo_plan <> ''),
  nombre varchar(150) NOT NULL CHECK (btrim(nombre) <> ''),
  UNIQUE(carrera_id, modalidad_id, codigo_plan)
);
CREATE INDEX malla_modalidad_idx ON malla(modalidad_id);
CREATE TABLE malla_materia (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  malla_id integer NOT NULL REFERENCES malla(id) ON DELETE RESTRICT,
  materia_id integer NOT NULL REFERENCES materia(id) ON DELETE RESTRICT,
  periodo integer NOT NULL CHECK (periodo > 0),
  UNIQUE(malla_id, materia_id),
  UNIQUE(malla_id, id)
);
CREATE INDEX malla_materia_materia_idx ON malla_materia(materia_id);
CREATE TABLE correlatividad (
  malla_id integer NOT NULL,
  malla_materia_id integer NOT NULL,
  prerrequisito_id integer NOT NULL,
  PRIMARY KEY(malla_id, malla_materia_id, prerrequisito_id),
  CHECK (malla_materia_id <> prerrequisito_id),
  FOREIGN KEY(malla_id, malla_materia_id) REFERENCES malla_materia(malla_id, id) ON DELETE RESTRICT,
  FOREIGN KEY(malla_id, prerrequisito_id) REFERENCES malla_materia(malla_id, id) ON DELETE RESTRICT
);
CREATE INDEX correlatividad_prerrequisito_idx ON correlatividad(malla_id, prerrequisito_id);

-- Serializa las modificaciones del grafo de una misma malla. NO KEY UPDATE
-- permite las comprobaciones de claves foráneas sin bloquearlas innecesariamente.
CREATE FUNCTION bloquear_malla_correlatividad() RETURNS trigger
LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    PERFORM id FROM malla WHERE id IN (OLD.malla_id, NEW.malla_id)
      ORDER BY id FOR NO KEY UPDATE;
  ELSE
    PERFORM id FROM malla WHERE id = NEW.malla_id FOR NO KEY UPDATE;
  END IF;
  -- Crea una versión de fila: una transacción con una instantánea anterior
  -- (REPEATABLE READ/SERIALIZABLE) deberá reintentarse, no aprobar un ciclo.
  UPDATE malla SET nombre = nombre WHERE id = NEW.malla_id;
  RETURN NEW;
END;
$$;
CREATE TRIGGER correlatividad_bloquear
  BEFORE INSERT OR UPDATE ON correlatividad
  FOR EACH ROW EXECUTE FUNCTION bloquear_malla_correlatividad();

CREATE FUNCTION validar_ciclo_correlatividad() RETURNS trigger
LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF EXISTS (
    WITH RECURSIVE alcanzables(id) AS (
      SELECT NEW.prerrequisito_id
      UNION
      SELECT c.prerrequisito_id FROM correlatividad c
        JOIN alcanzables a ON c.malla_materia_id = a.id
        WHERE c.malla_id = NEW.malla_id
    )
    SELECT 1 FROM alcanzables WHERE id = NEW.malla_materia_id
  ) THEN
    RAISE EXCEPTION 'La correlatividad genera un ciclo de prerrequisitos.'
      USING ERRCODE = '23514', CONSTRAINT = 'correlatividad_sin_ciclos';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER correlatividad_validar_ciclo
  AFTER INSERT OR UPDATE ON correlatividad
  FOR EACH ROW EXECUTE FUNCTION validar_ciclo_correlatividad();

COMMENT ON TABLE malla_materia IS 'El período corresponde a la materia dentro de esta malla, no al catálogo global.';
COMMENT ON TABLE correlatividad IS 'Cada fila representa un prerrequisito obligatorio (AND). No admite ciclos.';
