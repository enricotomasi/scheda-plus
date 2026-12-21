CREATE UNIQUE INDEX trainers_login_nocase ON trainers(login COLLATE NOCASE);
PRAGMA user_version=2;
