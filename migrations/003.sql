CREATE TABLE student_sequence(id INTEGER PRIMARY KEY CHECK(id=1), last INTEGER NOT NULL CHECK(last>=0)) STRICT;
INSERT INTO student_sequence(id,last) SELECT 1,COALESCE(MAX(id),0) FROM students;
PRAGMA user_version=3;
