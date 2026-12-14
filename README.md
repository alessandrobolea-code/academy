# Academy aziendale

Piattaforma interna per i percorsi formativi dei dipendenti: i **referenti Academy** gestiscono
il catalogo dei corsi, li assegnano ai dipendenti e guardano le statistiche; i **dipendenti**
vedono i propri corsi, le scadenze e segnano i corsi come completati.

La traccia è in `traccia.pdf`.

## Stack

| Livello | Tecnologia |
|---|---|
| Database | PostgreSQL 17 (in Docker) + pgAdmin |
| Backend | Node.js 24, Express 5, `pg`, `bcryptjs`, `jsonwebtoken`, `swagger-ui-express` |
| Frontend | Vue 3 + Vite (CSR), `vue-router`, Bootstrap 5 + Bootstrap Icons |

## Avvio

Servono Docker Desktop e Node.js 20 o superiore.

1. **Database**: copia `.env.example` in `.env` e compila le password, poi
   ```
   docker compose up -d
   ```
   Al primo avvio Docker crea le tabelle (`db/schema.sql`) e inserisce i dati di prova (`db/seed.sql`).
   Per ripartire da zero: `docker compose down -v && docker compose up -d`.
2. **API**: copia `api/.env.example` in `api/.env` (la password in `DATABASE_URL` è la stessa di
   `POSTGRES_PASSWORD`, la porta quella di `POSTGRES_PORT`), poi
   ```
   cd api
   npm install
   npm run dev
   ```
3. **Frontend**, in un altro terminale:
   ```
   cd client
   npm install
   npm run dev
   ```

| Cosa | Indirizzo |
|---|---|
| Applicazione | http://localhost:5173 |
| Swagger (test delle API) | http://localhost:3000/api/docs |
| pgAdmin | http://localhost:5050 (oppure la porta di `PGADMIN_PORT`, se l'hai impostata nel `.env`) |

Le API si possono provare anche con `api/mock/mock.http` (estensione REST Client di VS Code).

## Credenziali di test

Password per tutti: `Password123!`

| Ruolo | Email | Cosa c'è nei dati |
|---|---|---|
| Referente Academy | `laura.bianchi@academy.example` | vede tutto |
| Dipendente | `mario.rossi@academy.example` | 4 corsi in corso da completare, 5 completati |
| Dipendente | `giulia.verdi@academy.example` | 2 corsi scaduti |
| Dipendente | `luca.esposito@academy.example` | 1 corso scaduto |
| Dipendente | `sara.colombo@academy.example` | |
| Dipendente | `paolo.ricci@academy.example` | |
| Dipendente | `elena.marino@academy.example` | |
| Dipendente | `francesco.greco@academy.example` | |
| Dipendente | `chiara.bruno@academy.example` | |
| Dipendente | `davide.gallo@academy.example` | |
| Dipendente | `martina.conti@academy.example` | |
| Dipendente | `alessandro.costa@academy.example` | |
| Dipendente | `federica.fontana@academy.example` | |
| Dipendente | `matteo.caruso@academy.example` | |
| Dipendente | `valentina.mancini@academy.example` | |
| Dipendente | `andrea.rizzo@academy.example` | |
| Dipendente | `silvia.lombardi@academy.example` | |
| Dipendente | `simone.moretti@academy.example` | |
| Dipendente | `laura.barbieri@academy.example` | |
| Dipendente | `stefano.galli@academy.example` | |
| Dipendente | `giorgia.ferrara@academy.example` | |

Nuovi account si creano dalla pagina **Registrati**, scegliendo il ruolo (Dipendente o Referente Academy).

Dati: 5 categorie (Sicurezza, Competenze IT, Soft skill, Privacy e GDPR, Onboarding), 12 corsi
(il 6 "Gestione del tempo" non attivo, l'8 "Dati personali: casi pratici" senza assegnazioni e quindi
eliminabile), 180 assegnazioni da luglio a dicembre 2026 in tutti gli stati.

## Scelte principali

- **Stato "Scaduto" calcolato**: nel database si salvano solo `In corso`, `Completato`,
  `Annullato`. La vista `vista_assegnazioni` mostra come `Scaduto` un'assegnazione ancora
  `In corso` con la scadenza passata. Così non serve un programma che aggiorni gli stati ogni notte.
- **Un corso scaduto si può ancora completare** (completamento in ritardo); la data di
  completamento la mette il server (oggi), non il client.
- **Un corso con assegnazioni non si elimina** (409, e in più `ON DELETE RESTRICT`): si disattiva.
  Un corso non attivo non si può usare per nuove assegnazioni.
- **Statistiche per mese e categoria** (conta il mese della data di assegnazione), con filtri
  da mese / a mese, categoria e dipendente. Ogni riga ha la forma dell'esempio della traccia
  (`mese`, `categoria`, `numeroAssegnazioni`, `numeroCompletamenti`, `percentualeCompletamento`).
  La pagina mostra 3 riquadri con i totali, la tabella raggruppata per mese con i subtotali e
  l'export CSV (extra). Le assegnazioni annullate non sono contate.
- **Registrazione con scelta del ruolo** (Dipendente o Referente): se il ruolo manca il server
  crea un dipendente, un valore diverso dà 400.
- **Sicurezza nel backend**, non solo nel frontend: ogni rotta controlla token e ruolo; un
  dipendente che chiede l'assegnazione di un altro riceve 404, e il filtro `dipendenteId` per
  lui viene ignorato.

## API

| Metodo e percorso | Chi |
|---|---|
| `POST /api/utenti/register`, `POST /api/utenti/login` | pubbliche (solo queste) |
| `GET /api/utenti/me` | autenticati |
| `GET /api/utenti/dipendenti` | referenti |
| `GET /api/categorie` | autenticati |
| `GET/POST /api/corsi`, `GET/PUT/DELETE /api/corsi/:id`, `PUT /api/corsi/:id/disattiva`, `PUT /api/corsi/:id/attiva` | referenti |
| `GET /api/assegnazioni`, `GET /api/assegnazioni/:id` | dipendenti (solo le proprie) e referenti |
| `POST /api/assegnazioni`, `PUT/DELETE /api/assegnazioni/:id`, `PUT /api/assegnazioni/:id/annulla` | referenti |
| `PUT /api/assegnazioni/:id/completa` | dipendenti (solo le proprie) |
| `GET /api/statistiche/academy` | referenti |

Filtri: corsi `?categoriaId=&attivo=`; assegnazioni `?stato=&categoriaId=&corsoId=&dipendenteId=&scadenzaEntro=`;
statistiche `?da=AAAA-MM&a=AAAA-MM&categoria=Sicurezza&dipendenteId=` (oppure `?mese=AAAA-MM` come nell'esempio della traccia). 400 se `mese` è insieme a da/a, o se `a` è prima di `da`.

## Struttura

```
academy/
├── docker-compose.yml   PostgreSQL + pgAdmin
├── db/                  schema.sql (tabelle, vincoli, vista), seed.sql (dati di prova)
├── api/                 backend
│   ├── server.js        avvio, middleware, Swagger, rotte
│   ├── openapi.json     descrizione delle API per Swagger
│   ├── mock/mock.http   richieste di prova
│   └── src/
│       ├── routes/        percorsi e permessi (autentica, soloReferenti, soloDipendenti)
│       ├── controllers/   leggono la richiesta, chiamano il service, scrivono la risposta
│       ├── services/      validazioni e regole (chi può fare cosa, stati)
│       ├── repositories/  query SQL parametrizzate
│       ├── middlewares/   log, autenticazione JWT, gestione errori
│       ├── utils/         ErroreHttp, password, token, validazione
│       └── config/        variabili d'ambiente, connessione al database
└── client/              frontend Vue
    └── src/
        ├── api.js         apiGet / apiPost / apiPut / apiDelete con il token
        ├── sessione.js    token e utente collegato (salvati in localStorage)
        ├── router.js      pagine e blocco per ruolo
        ├── App.vue        menu in base al ruolo, messaggi
        └── views/         una pagina per file
```
