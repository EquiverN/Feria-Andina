BEGIN;

CREATE TABLE cooperativa (
    id uuid PRIMARY KEY,
    nombre text NOT NULL CHECK (btrim(nombre) <> '')
);

CREATE TABLE producto (
    id uuid PRIMARY KEY,
    cooperativa_id uuid NOT NULL REFERENCES cooperativa (id) ON DELETE RESTRICT,
    nombre text NOT NULL CHECK (btrim(nombre) <> ''),
    descripcion text,
    precio numeric(12,2) NOT NULL CHECK (precio >= 0 AND precio <> 'NaN'::numeric),
    stock_disponible integer NOT NULL CHECK (stock_disponible >= 0),
    activo boolean NOT NULL DEFAULT true,
    UNIQUE (cooperativa_id, id)
);

COMMIT;
