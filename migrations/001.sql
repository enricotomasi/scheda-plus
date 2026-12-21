CREATE TABLE trainers(id INTEGER PRIMARY KEY, login TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash BLOB NOT NULL) STRICT;
CREATE TABLE sessions(token TEXT PRIMARY KEY, trainer INTEGER NOT NULL REFERENCES trainers, expires INTEGER NOT NULL) STRICT;
CREATE TABLE students(id INTEGER PRIMARY KEY, trainer INTEGER NOT NULL REFERENCES trainers, body TEXT NOT NULL CHECK(json_valid(body)), UNIQUE(id,trainer)) STRICT;
CREATE TABLE measures(id INTEGER PRIMARY KEY, student INTEGER NOT NULL, trainer INTEGER NOT NULL, body TEXT NOT NULL CHECK(json_valid(body)), FOREIGN KEY(student,trainer) REFERENCES students(id,trainer)) STRICT;
CREATE TABLE plans(id INTEGER PRIMARY KEY, student INTEGER NOT NULL, trainer INTEGER NOT NULL, body TEXT NOT NULL CHECK(json_valid(body)), status TEXT NOT NULL DEFAULT 'Bozza' CHECK(status IN ('Attivo','Archivio','Bozza')), activated TEXT, archived TEXT, version INTEGER NOT NULL DEFAULT 1, FOREIGN KEY(student,trainer) REFERENCES students(id,trainer)) STRICT;
CREATE UNIQUE INDEX one_active ON plans(student) WHERE status='Attivo';
CREATE TRIGGER immutable BEFORE UPDATE ON plans WHEN OLD.status='Archivio' BEGIN SELECT RAISE(ABORT,'Archivio'); END;
PRAGMA user_version=1;
