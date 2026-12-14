import { pool } from '../config/db.js';

export async function trovaPerId(id) {
  const risultato = await pool.query(
    `SELECT utente_id, nome, cognome, email, ruolo
       FROM utenti
      WHERE utente_id = $1`,
    [id]
  );
  return risultato.rows[0];
}

export async function trovaPerEmailConHash(email) {
  const risultato = await pool.query(
    `SELECT utente_id, email, ruolo, password_hash
       FROM utenti
      WHERE lower(email) = lower($1)`,
    [email]
  );
  return risultato.rows[0];
}

export async function inserisci(utente) {
  const risultato = await pool.query(
    `INSERT INTO utenti (nome, cognome, email, password_hash, ruolo)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING utente_id, nome, cognome, email, ruolo`,
    [utente.nome, utente.cognome, utente.email, utente.passwordHash, utente.ruolo]
  );
  return risultato.rows[0];
}

export async function trovaDipendenti() {
  const risultato = await pool.query(
    `SELECT utente_id, nome, cognome, email, ruolo
       FROM utenti
      WHERE ruolo = 'Dipendente'
      ORDER BY cognome, nome`
  );
  return risultato.rows;
}
