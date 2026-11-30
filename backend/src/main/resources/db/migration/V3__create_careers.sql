-- =============================================================
-- V3__create_careers.sql
-- Crea el catálogo de carreras académicas e inserta un conjunto
-- genérico de carreras de ejemplo. Cada institución ajusta el
-- catálogo desde el módulo de administración (M8).
-- Debe existir antes de crear la tabla patients (FK careers.id).
-- =============================================================

CREATE TABLE careers (
    id          BIGSERIAL       PRIMARY KEY,
    name        VARCHAR(150)    NOT NULL UNIQUE,
    is_active   BOOLEAN         NOT NULL DEFAULT true
);

-- Seed: carreras de ejemplo para el primer despliegue.

INSERT INTO careers (name, is_active) VALUES
    ('Desarrollo de Software', true),
    ('Administración de Empresas', true),
    ('Contabilidad', true),
    ('Enfermería', true),
    ('Educación Inicial', true),
    ('Electricidad', true),
    ('Mecánica Industrial', true),
    ('Diseño Gráfico', true);
