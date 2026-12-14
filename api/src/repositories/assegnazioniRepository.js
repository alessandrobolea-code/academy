import { pool } from '../config/db.js';

export async function trovaTutte(filtri) {
  const risultato = await pool.query(
    `SELECT a.assegnazione_id, a.stato,
            to_char(a.data_assegnazione, 'YYYY-MM-DD') AS data_assegnazione,
            to_char(a.data_scadenza, 'YYYY-MM-DD') AS data_scadenza,
            to_char(a.data_completamento, 'YYYY-MM-DD') AS data_completamento,
            co.corso_id, co.titolo, co.descrizione, co.durata_ore, co.obbligatorio,
            c.categoria_id, c.nome AS categoria,
            u.utente_id AS dipendente_id, u.nome, u.cognome
       FROM vista_assegnazioni a
       JOIN corsi co ON co.corso_id = a.corso_id
       JOIN categorie c ON c.categoria_id = co.categoria_id
       JOIN utenti u ON u.utente_id = a.dipendente_id
      WHERE ($1::int IS NULL OR a.dipendente_id = $1)
        AND ($2::text IS NULL OR a.stato = $2)
        AND ($3::int IS NULL OR c.categoria_id = $3)
        AND ($4::int IS NULL OR co.corso_id = $4)
        AND ($5::date IS NULL OR a.data_scadenza <= $5)
      ORDER BY a.data_scadenza, a.assegnazione_id`,
    [filtri.dipendenteId, filtri.stato, filtri.categoriaId, filtri.corsoId, filtri.scadenzaEntro]
  );
  return risultato.rows;
}

export async function trovaPerId(id) {
  const risultato = await pool.query(
    `SELECT a.assegnazione_id, a.stato,
            to_char(a.data_assegnazione, 'YYYY-MM-DD') AS data_assegnazione,
            to_char(a.data_scadenza, 'YYYY-MM-DD') AS data_scadenza,
            to_char(a.data_completamento, 'YYYY-MM-DD') AS data_completamento,
            co.corso_id, co.titolo, co.descrizione, co.durata_ore, co.obbligatorio,
            c.categoria_id, c.nome AS categoria,
            u.utente_id AS dipendente_id, u.nome, u.cognome
       FROM vista_assegnazioni a
       JOIN corsi co ON co.corso_id = a.corso_id
       JOIN categorie c ON c.categoria_id = co.categoria_id
       JOIN utenti u ON u.utente_id = a.dipendente_id
      WHERE a.assegnazione_id = $1`,
    [id]
  );
  return risultato.rows[0];
}

export async function inserisci(assegnazione) {
  const risultato = await pool.query(
    `INSERT INTO assegnazioni (corso_id, dipendente_id, data_assegnazione, data_scadenza)
     VALUES ($1, $2, $3, $4)
     RETURNING assegnazione_id`,
    [assegnazione.corsoId, assegnazione.dipendenteId, assegnazione.dataAssegnazione, assegnazione.dataScadenza]
  );
  return risultato.rows[0].assegnazione_id;
}

export async function aggiornaSeAperta(id, assegnazione) {
  const risultato = await pool.query(
    `UPDATE assegnazioni
        SET corso_id = $2, dipendente_id = $3, data_assegnazione = $4, data_scadenza = $5
      WHERE assegnazione_id = $1 AND stato = 'In corso'`,
    [id, assegnazione.corsoId, assegnazione.dipendenteId, assegnazione.dataAssegnazione, assegnazione.dataScadenza]
  );
  return risultato.rowCount > 0;
}

export async function annullaSeAperta(id) {
  const risultato = await pool.query(
    `UPDATE assegnazioni
        SET stato = 'Annullato'
      WHERE assegnazione_id = $1 AND stato = 'In corso'`,
    [id]
  );
  return risultato.rowCount > 0;
}

export async function completaSeAperta(id, dipendenteId) {
  const risultato = await pool.query(
    `UPDATE assegnazioni
        SET stato = 'Completato', data_completamento = CURRENT_DATE
      WHERE assegnazione_id = $1
        AND dipendente_id = $2
        AND stato = 'In corso'
        AND data_assegnazione <= CURRENT_DATE`,
    [id, dipendenteId]
  );
  return risultato.rowCount > 0;
}

export async function elimina(id) {
  await pool.query('DELETE FROM assegnazioni WHERE assegnazione_id = $1', [id]);
}
