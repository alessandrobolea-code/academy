import { pool } from '../config/db.js';

export async function trovaTutte() {
  const risultato = await pool.query(
    `SELECT categoria_id, nome
       FROM categorie
      ORDER BY nome`
  );
  return risultato.rows;
}

export async function esiste(id) {
  const risultato = await pool.query(
    'SELECT categoria_id FROM categorie WHERE categoria_id = $1',
    [id]
  );
  return risultato.rows.length > 0;
}
