import { pool } from '../config/db.js';

export async function riepilogoPerMeseECategoria(filtri) {
  const risultato = await pool.query(
    `SELECT to_char(a.data_assegnazione, 'YYYY-MM') AS mese,
            c.nome AS categoria,
            count(*)::int AS numero_assegnazioni,
            sum(CASE WHEN a.stato = 'Completato' THEN 1 ELSE 0 END)::int AS numero_completamenti
       FROM assegnazioni a
       JOIN corsi co ON co.corso_id = a.corso_id
       JOIN categorie c ON c.categoria_id = co.categoria_id
      WHERE a.stato <> 'Annullato'
        AND ($1::text IS NULL OR to_char(a.data_assegnazione, 'YYYY-MM') >= $1)
        AND ($2::text IS NULL OR to_char(a.data_assegnazione, 'YYYY-MM') <= $2)
        AND ($3::text IS NULL OR c.nome = $3)
        AND ($4::int IS NULL OR a.dipendente_id = $4)
      GROUP BY to_char(a.data_assegnazione, 'YYYY-MM'), c.nome
      ORDER BY mese, categoria`,
    [filtri.da, filtri.a, filtri.categoria, filtri.dipendenteId]
  );
  return risultato.rows;
}
