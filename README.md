# Scheda Plus

Piani di allenamento in italiano per personal trainer. React e TypeScript, API Node con SQLite integrato. La [specifica](SPEC.md) include i due giorni del campione.

## Avvio locale

Usare Node 24 aggiornato e Bash nella radice del progetto. Il server serve la build statica. Ripetere la build dopo le modifiche al frontend e riavviare Node dopo quelle al server.

```bash
npm ci
npm run migrate
npm run build
read -rs -p "Password trainer (almeno 8 caratteri): " pass
printf '%s' "$pass" | node server.ts --trainer trainer
unset pass
npm start
```

Creare l'utente solo al primo utilizzo. Accedere come **trainer** su 127.0.0.1 porta 3000. Non esiste una password predefinita. Il comando legge dallo standard input e genera un salt casuale per scrypt. La sessione dura otto ore. Usare Esci su macchine condivise.

Configurare tramite ambiente del processo. HOST vale 127.0.0.1, PORT 3000 e DATA_DIR data per impostazione predefinita. Usare una directory protetta esterna al checkout per dati reali, identica per tutti i comandi. Tenere credenziali, configurazioni e backup fuori dal repository. In produzione impostare NODE_ENV=production e usare solo HTTPS tramite reverse proxy per il cookie Secure. Il database contiene dati personali in chiaro, proteggere disco e backup.

## Primo piano

1. Dalla schermata Allievi cercare o creare un allievo. Modifica apre l’anagrafica per correggere nome, data di nascita e giorni. In Profilo si registrano le misure datate, separate dalla stampa. Elimina chiede conferma e rimuove soltanto l’allievo selezionato con i suoi piani e le sue misure.
2. Scegliere Piano di esempio o Nuovo piano. Usare i pulsanti Giorno per aggiungere giorni, le frecce o il trascinamento per ordinare gli esercizi. Cercare anche per attrezzo o sinonimo. Per un esercizio libero scrivere il nome e scegliere Aggiungi a mano.
3. Salvare esplicitamente prima di attivare, duplicare o stampare. L'attivazione archivia il precedente piano attivo. I carichi restano modificabili sull'attivo. L'archivio permette stampa e duplicazione in bozza.
4. Con Stampa scheda scegliere A4 illustrata, Mini A5 o Mini doppia su A4 orizzontale. In Chromium scegliere Salva come PDF, scala 100%, margini nessuno e intestazioni del browser disattivate. Se un giorno richiede più pagine la doppia torna ad A5. Se un singolo riquadro supera il foglio, abbreviare il testo o cambiare formato.

L'editor e l'A4 illustrata includono le illustrazioni locali dei 16 esercizi principali e delle 14 voci accessorie con un movimento specifico. Le Mini restano testuali. Le voci generiche (es. mobilità, Tabata, stretching) e le varianti non riconosciute restano senza immagine; inserendo il nome esatto dal catalogo l'immagine compare automaticamente. I piani attivi e le bozze precedenti vengono completati, senza migrazioni o modifiche ai dati dell'allievo; al salvataggio/archiviazione viene conservata la versione del disegno. Le stampe storiche già archiviate restano immutate; una copia in bozza acquisisce i riferimenti mancanti. I [crediti delle illustrazioni](public/artwork/credits.html) sono consultabili anche dall'app e riportati nella stampa. Le fonti esterne (Everkinetic, Bryl Lim) e i relativi adattamenti grafici rimangono CC BY-SA 4.0; gli schemi originali sono CC0 1.0. Conservare file, fonti, licenze e attribuzione di ogni versione, e aggiungere un nuovo identificativo per le revisioni. Le immagini sono indicative e non sostituiscono le istruzioni del trainer. Nessuna risorsa remota è necessaria alla stampa.

## Verifiche

```bash
npm test
npm run build
python smoke.py
```

Il test API crea due trainer temporanei. Il test browser richiede Python con playwright e PyMuPDF e Chromium in /usr/bin/chromium. Usa le porte locali 31877 (browser) e 31876 (test API). I PDF sintetici finiscono in data/prove oppure in PDF_DIR. I database di prova sono temporanei.

## Migrazioni, backup e ripristino

Le migrazioni nella cartella migrations vengono applicate in transazione anche all'avvio, con versione in PRAGMA user_version. Prima di ogni aggiornamento creare una copia coerente con la CLI sqlite3 o con il modulo Python standard. Esempio con percorso assoluto nuovo, su supporto protetto.

```bash
umask 077
python3 - "${DATA_DIR:-data}/scheda.sqlite" /percorso/sicuro/copia.sqlite <<'PY'
import sqlite3, sys, pathlib
source, target = map(pathlib.Path, sys.argv[1:])
assert source.is_file() and not target.exists()
with sqlite3.connect(source) as src, sqlite3.connect(target) as dst:
    src.backup(dst)
    assert dst.execute("PRAGMA integrity_check").fetchall() == [("ok",)]
PY
```

Impostare DATA_DIR prima del comando (per il default usare `export DATA_DIR="$PWD/data"`). Per ripristinare, fermare il server, conservare l'intera vecchia directory inclusi WAL e SHM, copiare il backup come scheda.sqlite in una directory vuota e assegnarla all'utente del server. Impostare DATA_DIR sulla nuova directory, eseguire npm run migrate, cancellare le vecchie sessioni con `DELETE FROM sessions` tramite SQLite e riavviare. Controllare login e archivio prima di eliminare le copie precedenti.

## Container unico

```bash
docker build -t scheda-plus .
docker volume create scheda-dati
read -rs -p "Password trainer (almeno 8 caratteri): " pass
printf '%s' "$pass" | docker run --rm -i -v scheda-dati:/data scheda-plus node server.ts --trainer trainer
unset pass
docker run --rm -p 127.0.0.1:3000:3000 -v scheda-dati:/data scheda-plus
```

L'immagine usa cookie Secure e richiede HTTPS per l'uso normale. Per prove solo su loopback HTTP aggiungere `-e NODE_ENV=development` prima del nome immagine all'avvio. Se il proxy aziendale usa una CA aggiuntiva già attendibile sul sistema, passare a docker build l'opzione BuildKit `--secret id=ca,src=/etc/ssl/certs/ca-certificates.crt`. Il certificato viene montato solo durante npm ci.
