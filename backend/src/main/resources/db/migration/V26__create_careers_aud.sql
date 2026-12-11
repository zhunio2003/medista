-- =============================================================================
-- V26__create_careers_aud.sql
-- Crea la tabla de auditoría histórica requerida por Hibernate Envers para
-- la tabla careers.
-- V24 omitió esta tabla aunque Career tiene @Audited; sin ella Hibernate no
-- arranca con ddl-auto: validate.
-- =============================================================================
CREATE TABLE careers_aud (
    id          BIGINT          NOT NULL,
    name        VARCHAR(150),
    is_active   BOOLEAN,
    rev         INTEGER         NOT NULL REFERENCES revinfo(rev),
    revtype     SMALLINT,
    CONSTRAINT pk_careers_aud PRIMARY KEY (id, rev)
);