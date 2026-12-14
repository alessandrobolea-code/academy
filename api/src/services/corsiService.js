import * as corsiRepository from '../repositories/corsiRepository.js';
import * as categorieRepository from '../repositories/categorieRepository.js';
import { ErroreHttp } from '../utils/ErroreHttp.js';
import { isIdValido, leggiFiltroId, leggiFiltroScelta } from '../utils/validazione.js';

function mappaCorso(riga) {
  return {
    id: riga.corso_id,
    titolo: riga.titolo,
    descrizione: riga.descrizione,
    categoria: { id: riga.categoria_id, nome: riga.categoria },
    durataOre: riga.durata_ore,
    obbligatorio: riga.obbligatorio,
    attivo: riga.attivo,
  };
}

async function trovaCorso(id) {
  const corso = await corsiRepository.trovaPerId(id);
  if (!corso) {
    throw new ErroreHttp(404, 'Corso non trovato');
  }
  return corso;
}

async function validaCorso(dati) {
  if (typeof dati.titolo !== 'string' || dati.titolo.trim() === '') {
    throw new ErroreHttp(400, 'Il titolo è obbligatorio');
  }
  if (dati.titolo.trim().length > 150) {
    throw new ErroreHttp(400, 'Il titolo può avere al massimo 150 caratteri');
  }
  if (dati.descrizione !== undefined && dati.descrizione !== null && typeof dati.descrizione !== 'string') {
    throw new ErroreHttp(400, 'La descrizione deve essere un testo');
  }
  if (!isIdValido(dati.categoriaId)) {
    throw new ErroreHttp(400, 'La categoria è obbligatoria');
  }
  if (!Number.isInteger(dati.durataOre) || dati.durataOre <= 0 || dati.durataOre > 1000) {
    throw new ErroreHttp(400, 'La durata deve essere un numero intero di ore maggiore di zero (massimo 1000)');
  }
  if (dati.obbligatorio !== undefined && typeof dati.obbligatorio !== 'boolean') {
    throw new ErroreHttp(400, 'Il campo obbligatorio deve essere true o false');
  }

  const categoriaEsiste = await categorieRepository.esiste(dati.categoriaId);
  if (!categoriaEsiste) {
    throw new ErroreHttp(400, 'Categoria non esistente');
  }

  let descrizione = null;
  if (typeof dati.descrizione === 'string' && dati.descrizione.trim() !== '') {
    descrizione = dati.descrizione.trim();
  }

  let obbligatorio = false;
  if (dati.obbligatorio === true) {
    obbligatorio = true;
  }

  return {
    titolo: dati.titolo.trim(),
    descrizione: descrizione,
    categoriaId: dati.categoriaId,
    durataOre: dati.durataOre,
    obbligatorio: obbligatorio,
  };
}

export async function elenco(query) {
  const filtroAttivo = leggiFiltroScelta(query.attivo, ['true', 'false'], 'attivo');

  let attivo = null;
  if (filtroAttivo === 'true') {
    attivo = true;
  }
  if (filtroAttivo === 'false') {
    attivo = false;
  }

  const righe = await corsiRepository.trovaTutti({
    categoriaId: leggiFiltroId(query.categoriaId, 'categoriaId'),
    attivo: attivo,
  });

  const risultato = [];
  for (const riga of righe) {
    risultato.push(mappaCorso(riga));
  }
  return risultato;
}

export async function dettaglio(id) {
  const corso = await trovaCorso(id);
  return mappaCorso(corso);
}

export async function crea(dati) {
  const corso = await validaCorso(dati);
  const nuovoId = await corsiRepository.inserisci(corso);
  return dettaglio(nuovoId);
}

export async function modifica(id, dati) {
  await trovaCorso(id);
  const corso = await validaCorso(dati);
  await corsiRepository.aggiorna(id, corso);
  return dettaglio(id);
}

export async function disattiva(id) {
  await trovaCorso(id);
  await corsiRepository.impostaAttivo(id, false);
  return dettaglio(id);
}

export async function attiva(id) {
  await trovaCorso(id);
  await corsiRepository.impostaAttivo(id, true);
  return dettaglio(id);
}

export async function elimina(id) {
  await trovaCorso(id);
  const numeroAssegnazioni = await corsiRepository.contaAssegnazioni(id);
  if (numeroAssegnazioni > 0) {
    throw new ErroreHttp(409, 'Il corso ha ' + numeroAssegnazioni + ' assegnazioni collegate: non si può eliminare, puoi solo disattivarlo');
  }

  try {
    await corsiRepository.elimina(id);
  } catch (err) {
    if (err.code === '23503') {
      throw new ErroreHttp(409, 'Il corso ha assegnazioni collegate: non si può eliminare, puoi solo disattivarlo');
    }
    throw err;
  }
}
