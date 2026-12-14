import * as categorieRepository from '../repositories/categorieRepository.js';

export async function elenco() {
  const righe = await categorieRepository.trovaTutte();
  const risultato = [];
  for (const riga of righe) {
    risultato.push({ id: riga.categoria_id, nome: riga.nome });
  }
  return risultato;
}
