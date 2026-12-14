-- Academy aziendale: schema del database (PostgreSQL 17).
-- Docker lo esegue da solo quando il volume è vuoto.
-- Per ripartire da zero: docker compose down -v && docker compose up -d

BEGIN;

DROP VIEW IF EXISTS vista_assegnazioni;
DROP TABLE IF EXISTS assegnazioni;
DROP TABLE IF EXISTS corsi;
DROP TABLE IF EXISTS categorie;
DROP TABLE IF EXISTS utenti;

-- La password non si salva mai in chiaro: solo l'hash bcrypt.
CREATE TABLE utenti (
    utente_id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome           VARCHAR(50)  NOT NULL CHECK (btrim(nome) <> ''),
    cognome        VARCHAR(50)  NOT NULL CHECK (btrim(cognome) <> ''),
    email          VARCHAR(100) NOT NULL UNIQUE CHECK (position('@' IN email) > 1),
    password_hash  VARCHAR(255) NOT NULL,
    ruolo          VARCHAR(20)  NOT NULL DEFAULT 'Dipendente'
                   CHECK (ruolo IN ('Dipendente', 'Referente')),
    data_creazione TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE categorie (
    categoria_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome         VARCHAR(50) NOT NULL UNIQUE CHECK (btrim(nome) <> '')
);

CREATE TABLE corsi (
    corso_id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titolo       VARCHAR(150) NOT NULL CHECK (btrim(titolo) <> ''),
    descrizione  TEXT,
    categoria_id INTEGER      NOT NULL REFERENCES categorie (categoria_id),
    durata_ore   INTEGER      NOT NULL CHECK (durata_ore > 0),
    obbligatorio BOOLEAN      NOT NULL DEFAULT false,
    attivo       BOOLEAN      NOT NULL DEFAULT true
);

-- Nel database si salvano solo In corso, Completato e Annullato.
-- "Scaduto" si calcola quando si legge: In corso con la scadenza passata.
-- ON DELETE RESTRICT: un corso con assegnazioni non si può eliminare.
CREATE TABLE assegnazioni (
    assegnazione_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    corso_id           INTEGER     NOT NULL REFERENCES corsi (corso_id) ON DELETE RESTRICT,
    dipendente_id      INTEGER     NOT NULL REFERENCES utenti (utente_id) ON DELETE CASCADE,
    data_assegnazione  DATE        NOT NULL DEFAULT CURRENT_DATE,
    data_scadenza      DATE        NOT NULL,
    stato              VARCHAR(20) NOT NULL DEFAULT 'In corso'
                       CHECK (stato IN ('In corso', 'Completato', 'Annullato')),
    data_completamento DATE,

    CONSTRAINT assegnazioni_scadenza_ck CHECK (data_scadenza >= data_assegnazione),
    CONSTRAINT assegnazioni_completamento_ck
        CHECK (data_completamento IS NULL OR data_completamento >= data_assegnazione),
    -- La data di completamento c'è se e solo se lo stato è Completato.
    CONSTRAINT assegnazioni_stato_completamento_ck
        CHECK ((stato = 'Completato') = (data_completamento IS NOT NULL))
);

-- Vista: le assegnazioni con lo stato calcolato.
-- Un'assegnazione ancora "In corso" con la scadenza passata viene mostrata come "Scaduto".
-- Le letture usano la vista, le scritture (INSERT, UPDATE, DELETE) la tabella.
CREATE VIEW vista_assegnazioni AS
SELECT assegnazione_id,
       corso_id,
       dipendente_id,
       data_assegnazione,
       data_scadenza,
       data_completamento,
       CASE
           WHEN stato = 'In corso' AND data_scadenza < CURRENT_DATE THEN 'Scaduto'
           ELSE stato
       END AS stato
  FROM assegnazioni;

COMMIT;
