import { pool } from '../config/db.js';

export async function trovaTutti(filtri) {
  const risultato = await pool.query(
    `SELECT co.corso_id, co.titolo, co.descrizione, co.durata_ore, co.obbligatorio, co.attivo,
            c.categoria_id, c.nome AS categoria
       FROM corsi co
       JOIN categorie c ON c.categoria_id = co.categoria_id
      WHERE ($1::int IS NULL OR co.categoria_id = $1)
        AND ($2::boolean IS NULL OR co.attivo = $2)
      ORDER BY co.titolo`,
    [filtri.categoriaId, filtri.attivo]
  );
  return risultato.rows;
}

export async function trovaPerId(id) {
  const risultato = await pool.query(
    `SELECT co.corso_id, co.titolo, co.descrizione, co.durata_ore, co.obbligatorio, co.attivo,
            c.categoria_id, c.nome AS categoria
       FROM corsi co
       JOIN categorie c ON c.categoria_id = co.categoria_id
      WHERE co.corso_id = $1`,
    [id]
  );
  return risultato.rows[0];
}

export async function inserisci(corso) {
  const risultato = await pool.query(
    `INSERT INTO corsi (titolo, descrizione, categoria_id, durata_ore, obbligatorio)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING corso_id`,
    [corso.titolo, corso.descrizione, corso.categoriaId, corso.durataOre, corso.obbligatorio]
  );
  return risultato.rows[0].corso_id;
}

export async function aggiorna(id, corso) {
  await pool.query(
    `UPDATE corsi
        SET titolo = $2, descrizione = $3, categoria_id = $4, durata_ore = $5, obbligatorio = $6
      WHERE corso_id = $1`,
    [id, corso.titolo, corso.descrizione, corso.categoriaId, corso.durataOre, corso.obbligatorio]
  );
}

export async function impostaAttivo(id, attivo) {
  await pool.query(
    'UPDATE corsi SET attivo = $2 WHERE corso_id = $1',
    [id, attivo]
  );
}

export async function contaAssegnazioni(id) {
  const risultato = await pool.query(
    'SELECT count(*)::int AS numero FROM assegnazioni WHERE corso_id = $1',
    [id]
  );
  return risultato.rows[0].numero;
}

export async function elimina(id) {
  await pool.query('DELETE FROM corsi WHERE corso_id = $1', [id]);
}
