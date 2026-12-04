BEGIN;

CREATE TABLE usuario (
    id uuid PRIMARY KEY,
    email text NOT NULL UNIQUE CHECK (email <> '' AND email = lower(btrim(email))),
    clave_hash text NOT NULL CHECK (btrim(clave_hash) <> ''),
    rol text NOT NULL,
    cooperativa_id uuid REFERENCES cooperativa (id) ON DELETE RESTRICT,
    CHECK (
        (rol = 'comprador' AND cooperativa_id IS NULL)
        OR (rol = 'cooperativa' AND cooperativa_id IS NOT NULL)
    )
);

CREATE TABLE pedido (
    id uuid PRIMARY KEY,
    cooperativa_id uuid NOT NULL,
    comprador_id uuid NOT NULL,
    clave_confirmacion uuid NOT NULL,
    estado text NOT NULL DEFAULT 'recibido',
    confirmado_en timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    preparado_en timestamptz,
    entregado_en timestamptz,
    UNIQUE (cooperativa_id, id),
    UNIQUE (comprador_id, clave_confirmacion),
    CONSTRAINT pedido_cooperativa_fk FOREIGN KEY (cooperativa_id)
        REFERENCES cooperativa (id) ON DELETE RESTRICT,
    FOREIGN KEY (comprador_id) REFERENCES usuario (id) ON DELETE RESTRICT,
    CHECK (
        (estado = 'recibido' AND preparado_en IS NULL AND entregado_en IS NULL)
        OR (estado = 'preparado' AND preparado_en IS NOT NULL
            AND preparado_en >= confirmado_en AND entregado_en IS NULL)
        OR (estado = 'entregado' AND preparado_en IS NOT NULL AND entregado_en IS NOT NULL
            AND preparado_en >= confirmado_en AND entregado_en >= preparado_en)
    )
);

CREATE TABLE pedido_detalle (
    pedido_id uuid NOT NULL,
    producto_id uuid NOT NULL,
    cooperativa_id uuid NOT NULL,
    cantidad integer NOT NULL CHECK (cantidad > 0),
    nombre_producto text NOT NULL CHECK (btrim(nombre_producto) <> ''),
    precio_unitario numeric(12,2) NOT NULL
        CHECK (precio_unitario >= 0 AND precio_unitario <> 'NaN'::numeric),
    PRIMARY KEY (pedido_id, producto_id),
    FOREIGN KEY (cooperativa_id, pedido_id)
        REFERENCES pedido (cooperativa_id, id) ON DELETE RESTRICT,
    FOREIGN KEY (cooperativa_id, producto_id)
        REFERENCES producto (cooperativa_id, id) ON DELETE RESTRICT
);

CREATE INDEX pedido_comprador_confirmado_idx
    ON pedido (comprador_id, confirmado_en);
CREATE INDEX pedido_cooperativa_estado_confirmado_idx
    ON pedido (cooperativa_id, estado, confirmado_en);
CREATE INDEX pedido_cooperativa_entregado_idx
    ON pedido (cooperativa_id, entregado_en) WHERE estado = 'entregado';

COMMIT;
