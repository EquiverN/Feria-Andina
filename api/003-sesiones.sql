BEGIN;
CREATE TABLE sesion (
    token_hash text PRIMARY KEY,
    usuario_id uuid NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    vence_en timestamptz NOT NULL
);
CREATE INDEX sesion_vencimiento_idx ON sesion (vence_en);
COMMIT;
