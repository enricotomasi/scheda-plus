# Scheda Plus — Prompt per Codex

Specifiche MVP, versione 0.1

## OBIETTIVO

Realizza Scheda Plus, un’app web in italiano per un personal trainer che oggi prepara e stampa le schede in Word. Il primo successo non è avere tante funzioni: è duplicare un piano reale, cambiare due esercizi, riordinarli e ottenere una stampa più leggibile con meno passaggi che in Word. Non rifare Hevy: i carichi prescritti dal trainer fanno parte del piano; il diario dei carichi effettivamente svolti è fuori da questa versione.

## ARCHITETTURA

React e TypeScript per l’interfaccia, Node.js e TypeScript per API e sessioni, SQLite con migrazioni versionate e vincoli di integrità. Un solo container per app e API, database su volume persistente, eventuale reverse proxy Caddy. Sviluppo e test nel repository, non sul VPS. Prepara README con avvio, configurazione, stampa, migrazioni, backup e ripristino SQLite. Nessun servizio esterno necessario per visualizzare o stampare un piano già creato. Configurazioni e segreti fuori dal repository. Non serve multi-trainer nell’interfaccia iniziale: prevedi l’appartenenza dei dati al trainer, senza aggiungere una gestione di ruoli o account superflua. Non riusare database o account di Ferie Plus.

## ACCESSI E ANAGRAFICA

Login privato del trainer, niente registrazione pubblica e niente password demo fissa nella configurazione di produzione. Il server filtra ogni accesso ai dati per trainer, anche se qualcuno chiama direttamente l’API. Nome o pseudonimo dell’allievo e giorni indicativi di allenamento; data di nascita facoltativa. Peso, percentuali di massa grassa e magra e circonferenze sono facoltativi: registrali come rilevazioni datate, con unità, non come valori che sovrascrivono lo storico. Il trainer può aggiungere e correggere una rilevazione; una nuova misura non cancella le precedenti. Non inventare percentuali o derivazioni. Mostra le misure solo nel profilo, mai nella stampa standard. Per l’allievo, nella prima versione basta il PDF consegnato dal trainer: niente accesso allievo o link pubblici. In un secondo passo l’allievo vedrà solo il proprio piano e potrà aggiornare le proprie misure; il trainer continuerà a poterle correggere. Usa solo dati fittizi in demo, test e repository; le foto di riferimento non vanno caricate nel codice.

## PIANI: BOZZA, ATTIVO, ARCHIVIATO

Il piano, non il singolo giorno, è l’unità da creare, duplicare, attivare e archiviare. Un allievo ha al massimo un piano attivo. Un piano comprende titolo, date di validità/attivazione, note e una lista ordinata di giorni. Il trainer sceglie quanti giorni, anche quattro o più; nomi facoltativi come «Lunedì», altrimenti «Giorno 1», «Giorno 2» e così via.

La pagina dell’allievo apre sul piano attivo e mostra le bozze a parte; i piani precedenti sono in una vista separata, ordinati per periodo. «Duplica piano» crea sempre una nuova bozza, copiando giorni, ordine, blocchi, prescrizioni, note e carichi, ma non le date di attivazione del vecchio piano. La copia non tocca l’originale. Quando il trainer attiva la bozza, archivia il piano precedente e attiva il nuovo in un’unica transazione; l’archiviazione senza sostituzione è ammessa. L’archivio è in sola lettura, ma consente consultazione, stampa e duplicazione. Una correzione al catalogo non deve cambiare la ristampa storica: conserva nel piano i dati e i riferimenti immutabili ai materiali usati. L’attivo è modificabile per completare, ad esempio, i carichi dopo la prima lezione; una volta archiviato, per modificarlo si duplica.

## EDITOR DEL GIORNO

Quattro blocchi di partenza: Riscaldamento, Attivazione, Esercizi, Addome/finale. Ogni blocco permette di selezionare e riordinare esercizi dal catalogo, con voci suggerite per la fase e prescrizioni libere. Le note testuali restano facoltative e i testi dei piani precedenti sono conservati. L’elenco esercizi deve potersi riordinare anche con pulsanti su/giù, non soltanto trascinando. Ricerca per nome e sinonimi (italiano e, se presente, nome inglese); filtri opzionali per gruppo muscolare, attrezzatura e movimento (spinta, tirata ecc.). Se l’esercizio non esiste, inseriscilo a mano e prosegui; l’immagine non è obbligatoria.

Per riga: nome o variante esatta, prescrizione libera di serie/ripetizioni, carico prescritto facoltativo, recupero, tempo di esecuzione/TUT, istruzione breve e note. Non obbligare a inserire ogni serie in un campo separato. Mantieni intatti schemi come «10-8-6-4», «4×6/8», «3×21 (7-14-21)», tempo «3-0-3» e «3 secondi di isometria su ogni ripetizione». Carico non ancora provato = vuoto, non zero; si può completare dopo. Note generali anche a livello di giorno e piano. Le azioni comuni devono essere immediate su desktop e funzionali da telefono.

## CATALOGO E ILLUSTRAZIONI

Inizia con gli esercizi delle due schede di prova, non con centinaia di voci. Distingui la variante e l’attrezzatura: Hack Squat alla macchina non è Hack Squat al Multipower. Non copiare immagini o testi da siti senza licenza verificata. Per ogni immagine conserva fonte, autore, licenza, attribuzione ed eventuali modifiche; riportali anche nella versione stampabile, secondo le condizioni della licenza. Esempi verificabili su Wikimedia Commons: Hack Squat alla macchina e panca inclinata al Multipower (vedi i link sotto). Descrizioni brevi in italiano, validate dal trainer quando necessario; se non c’è un’illustrazione della variante esatta, lasciala assente. Copie/versioni autorizzate disponibili anche quando la fonte remota non risponde.

## STAMPA E PDF

Stesso piano, due impaginazioni selezionabili in anteprima e nel comando «Stampa / Salva PDF».

1. A4 illustrata: testo prioritario, disegno piccolo accanto all’esercizio; un giorno per pagina quando ci sta, continuazione su più pagine senza spezzare un riquadro a metà. Conserva orientamento e leggibilità anche in bianco e nero.

2. Mini classica: A5 testuale e compatta, con i quattro blocchi originali; opzione due giorni affiancati o imposti sullo stesso A4 da piegare, quando entrambi ci stanno. È una vera impaginazione compatta, non l’A4 rimpicciolita. Se un giorno trabocca, usa pagine aggiuntive invece di ridurre il testo finché diventa illeggibile.

Intestazione con nome o pseudonimo, nome del piano e giorno; nessuna misura corporea. Nascondi i campi facoltativi non compilati in entrambi i formati. Non usare servizi PDF esterni per i dati del trainer. Come primo passo va bene la stampa del browser, con foglio di stile dedicato e prova di «Salva come PDF».

## CAMPIONE ANONIMO PER LE PROVE

Giorno 1 e Giorno 2 condividono: Riscaldamento «Mobilità + core stability»; Attivazione «Adductor + Abductor + Lower back 3×15»; finale «Addome: Tabata 4′». Carico e recupero non indicati nei campioni: lasciali vuoti.

Giorno 1: Hack Squat Machine, 10-8-6-4 (TUT 3-0-3); Panca inclinata 30° Multipower, 10-8-6-4 (TUT 3-0-3); Leg Curl seduto, 4×6/8; Croci cavi DAP machine (seduto), 4×6/8; Pulley presa inversa, 3×8/10; Alzate laterali, 3×6/8 con 3 secondi di isometria su ogni ripetizione; Peck Fly Machine inversa, 3×6/8; Push Down sbarra, 3×21 (7-14-21).

Giorno 2: Leg Press 45°, 10-8-6-4 (TUT 3-0-3); Vertical Traction inversa, 10-8-6-4 (TUT 3-0-3); Leg Extension, 4×6/8; Rematore manubri su curva, 4×6/8; Parallele guidate, 3×8/10 con 3 secondi di isometria su ogni ripetizione; Shoulder Press stretta, 3×6/8; Scrollate con manubri, 3×8/10; Curl cavo basso, 3×21 (7-14-21).

Fonti delle illustrazioni di esempio: https://commons.wikimedia.org/wiki/File:Hack_squat_machine_1.svg e https://commons.wikimedia.org/wiki/File:Smith_machine_incline_bench_press_1.svg. Verifica e conserva i metadati di licenza prima di includere i file.

## COLLAUDO E CONSEGNA

Prima crea un flusso completo e dimostrabile: login trainer; allievo di prova; piano a due giorni; duplica; cambia due righe e l’ordine; attiva; ristampa il vecchio dall’archivio; stampa entrambi i formati. Prova anche un piano a quattro giorni, un esercizio senza immagine, carichi aggiunti dopo l’attivazione e una riga lunga che va alla pagina seguente. Verifica che il catalogo aggiornato non alteri l’archivio, che la copia non modifichi l’originale, che una seconda attivazione non lasci due piani attivi e che un utente anonimo o di un altro trainer non acceda a piani o misure. Prova l’editor a 375 px e in desktop; genera PDF o anteprime con dati sintetici per A4, Mini e Mini doppia, controllandone i salti di pagina.

Esegui migrazioni, build e test; riporta cosa funziona, cosa hai verificato e le eventuali limitazioni. Lavora su un branch e apri una proposta di modifica se il repository è già collegato. Non fare merge o deploy, non accedere al VPS e non usare dati, accessi o file privati. Se il repository è vuoto, prepara uno scheletro avviabile e il primo flusso completo, non un catalogo enorme o funzioni fuori scopo.
