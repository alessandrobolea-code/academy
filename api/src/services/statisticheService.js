import * as statisticheRepository from '../repositories/statisticheRepository.js';
import { ErroreHttp } from '../utils/ErroreHttp.js';
import { leggiFiltroId, leggiFiltroTesto } from '../utils/validazione.js';

function leggiFiltroMese(valore, nomeFiltro) {
  if (valore === undefined || valore === '') {
    return null;
  }
  if (typeof valore !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(valore)) {
    throw new ErroreHttp(400, 'Il filtro ' + nomeFiltro + ' deve essere un mese nel formato AAAA-MM');
  }
  return valore;
}

function calcolaPercentuale(completamenti, assegnazioni) {
  if (assegnazioni === 0) {
    return 0;
  }
  const percentuale = (completamenti / assegnazioni) * 100;
  return Math.round(percentuale * 100) / 100;
}

export async function riepilogo(query) {
  const mese = leggiFiltroMese(query.mese, 'mese');
  let da = leggiFiltroMese(query.da, 'da');
  let a = leggiFiltroMese(query.a, 'a');

  if (mese !== null) {
    if (da !== null || a !== null) {
      throw new ErroreHttp(400, 'Usa il filtro mese oppure da/a, non entrambi');
    }
    da = mese;
    a = mese;
  }
  if (da !== null && a !== null && a < da) {
    throw new ErroreHttp(400, 'Il mese "a" non può precedere il mese "da"');
  }

  const righe = await statisticheRepository.riepilogoPerMeseECategoria({
    da: da,
    a: a,
    categoria: leggiFiltroTesto(query.categoria),
    dipendenteId: leggiFiltroId(query.dipendenteId, 'dipendenteId'),
  });

  const risultato = [];
  for (const riga of righe) {
    risultato.push({
      mese: riga.mese,
      categoria: riga.categoria,
      numeroAssegnazioni: riga.numero_assegnazioni,
      numeroCompletamenti: riga.numero_completamenti,
      percentualeCompletamento: calcolaPercentuale(riga.numero_completamenti, riga.numero_assegnazioni),
    });
  }
  return risultato;
}
