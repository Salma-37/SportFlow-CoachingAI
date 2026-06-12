-- DATABASE : AI_COACHING

CREATE TABLE users (
    id_user SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(254) UNIQUE NOT NULL,
    mot_de_passe TEXT NOT NULL,
    age INTEGER,
    poids FLOAT,
    taille FLOAT,
    niveau VARCHAR(50),
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorie (
    id BIGSERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description TEXT
);

CREATE TABLE partie_corps (
    id BIGSERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description TEXT
);

CREATE TABLE exercice (
    id BIGSERIAL PRIMARY KEY,
    nom VARCHAR(150) NOT NULL,
    description TEXT,
    niveau_difficulte VARCHAR(50),
    duree_estimee INTEGER,
    type VARCHAR(50),
    video VARCHAR(255),
    categorie_id BIGINT NOT NULL,

    CONSTRAINT fk_exercice_categorie
        FOREIGN KEY (categorie_id)
        REFERENCES categorie(id)
        ON DELETE CASCADE
);

CREATE TABLE exercice_partie_corps (
    id BIGSERIAL PRIMARY KEY,
    exercice_id BIGINT,
    partie_id BIGINT,

    CONSTRAINT fk_epc_exercice
        FOREIGN KEY (exercice_id)
        REFERENCES exercice(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_epc_partie
        FOREIGN KEY (partie_id)
        REFERENCES partie_corps(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_exercice_partie
        UNIQUE (exercice_id, partie_id)
);

CREATE TABLE posture_reference (
    id BIGSERIAL PRIMARY KEY,
    exercice_id BIGINT UNIQUE NOT NULL,
    description TEXT,
    angles_attendus JSONB,
    points_corporels JSONB,

    CONSTRAINT fk_posture_exercice
        FOREIGN KEY (exercice_id)
        REFERENCES exercice(id)
        ON DELETE CASCADE
);

CREATE TABLE seance (
    id BIGSERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    duree_estimee INTEGER,
    avec_equipement BOOLEAN DEFAULT FALSE,
    statut VARCHAR(50),

    CONSTRAINT fk_seance_user
        FOREIGN KEY (user_id)
        REFERENCES users(id_user)
        ON DELETE CASCADE
);

CREATE TABLE seance_exercice (
    id BIGSERIAL PRIMARY KEY,
    seance_id BIGINT NOT NULL,
    exercice_id BIGINT NOT NULL,
    ordre INTEGER,
    repos INTEGER,

    CONSTRAINT fk_seanceex_seance
        FOREIGN KEY (seance_id)
        REFERENCES seance(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_seanceex_exercice
        FOREIGN KEY (exercice_id)
        REFERENCES exercice(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_seance_exercice
        UNIQUE (seance_id, exercice_id)
);

CREATE TABLE historique_seance (
    id BIGSERIAL PRIMARY KEY,
    seance_id BIGINT,
    user_id INTEGER NOT NULL,
    date_realisation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    duree_reelle INTEGER,
    statut VARCHAR(50),

    CONSTRAINT fk_hist_seance
        FOREIGN KEY (seance_id)
        REFERENCES seance(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_hist_user
        FOREIGN KEY (user_id)
        REFERENCES users(id_user)
        ON DELETE CASCADE
);

CREATE TABLE performance (
    id BIGSERIAL PRIMARY KEY,
    historique_id BIGINT NOT NULL,
    exercice_id BIGINT NOT NULL,
    repetitions_effectuees INTEGER,
    temps_effectue INTEGER,

    CONSTRAINT fk_perf_historique
        FOREIGN KEY (historique_id)
        REFERENCES historique_seance(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_perf_exercice
        FOREIGN KEY (exercice_id)
        REFERENCES exercice(id)
        ON DELETE CASCADE
);

CREATE TABLE performance_ai (
    id BIGSERIAL PRIMARY KEY,
    historique_id BIGINT NOT NULL,
    exercice_id BIGINT NOT NULL,
    repetition INTEGER NOT NULL,
    score FLOAT NOT NULL,
    feedback TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_perfai_historique
        FOREIGN KEY (historique_id)
        REFERENCES historique_seance(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_perfai_exercice
        FOREIGN KEY (exercice_id)
        REFERENCES exercice(id)
        ON DELETE CASCADE
);

CREATE TABLE equipement (
    id BIGSERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    label_yolo VARCHAR(100) UNIQUE NOT NULL
);


CREATE TABLE user_equipement (
    id BIGSERIAL PRIMARY KEY,
    id_user_id INTEGER NOT NULL,
    id_equipement_id BIGINT NOT NULL,
    image VARCHAR(255),
    detecte_par_ai BOOLEAN DEFAULT FALSE,

    CONSTRAINT fk_userequip_user
        FOREIGN KEY (id_user_id)
        REFERENCES users(id_user)
        ON DELETE CASCADE,

    CONSTRAINT fk_userequip_equipement
        FOREIGN KEY (id_equipement_id)
        REFERENCES equipement(id)
        ON DELETE CASCADE
);

CREATE TABLE image_detection (
    id BIGSERIAL PRIMARY KEY,
    image VARCHAR(255) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    detected_equipements JSONB
);

CREATE TABLE exercice_equipement (
    id BIGSERIAL PRIMARY KEY,
    exercice_id BIGINT NOT NULL,
    equipement_id BIGINT NOT NULL,

    CONSTRAINT fk_exequip_exercice
        FOREIGN KEY (exercice_id)
        REFERENCES exercice(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_exequip_equipement
        FOREIGN KEY (equipement_id)
        REFERENCES equipement(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_exercice_equipement
        UNIQUE (exercice_id, equipement_id)
);