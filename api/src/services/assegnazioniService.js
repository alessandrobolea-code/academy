import * as assegnazioniRepository from '../repositories/assegnazioniRepository.js';
import * as corsiRepository from '../repositories/corsiRepository.js';
import * as utentiRepository from '../repositories/utentiRepository.js';
import { ErroreHttp } from '../utils/ErroreHttp.js';
import {
  isDataValida,
  isIdValido,
  leggiFiltroData,
  leggiFiltroId,
  leggiFiltroScelta,
} from '../utils/validazione.js';

const STATI = ['In corso', 'Completato', 'Scaduto', 'Annullato'];

function mappaAssegnazione(riga) {
  return {
    id: riga.assegnazione_id,
    stato: riga.stato,
    dataAssegnazione: riga.data_assegnazione,
    dataScadenza: riga.data_scadenza,
    dataCompletamento: riga.data_completamento,
    corso: {
      id: riga.corso_id,
      titolo: riga.titolo,
      descrizione: riga.descrizione,
      durataOre: riga.durata_ore,
      obbligatorio: riga.obbligatorio,
      categoria: { id: riga.categoria_id, nome: riga.categoria },
    },
    dipendente: {
      id: riga.dipendente_id,
      nome: riga.nome,
      cognome: riga.cognome,
    },
  };
}

function descriviStatoChiuso(stato) {
  if (stato === 'Completato') {
    return 'è già completata';
  }
  return 'è stata annullata';
}

function isAperta(assegnazione) {
  return assegnazione.stato === 'In corso' || assegnazione.stato === 'Scaduto';
}

async function trovaAssegnazione(id) {
  const assegnazione = await assegnazioniRepository.trovaPerId(id);
  if (!assegnazione) {
    throw new ErroreHttp(404, 'Assegnazione non trovata');
  }
  return assegnazione;
}

async function
  trovaAssegnazioneVisibile(id, utente) {
  const assegnazione = await trovaAssegnazione(id);
  if (utente.ruolo === 'Dipendente' && assegnazione.dipendente_id !== utente.id) {
    throw new ErroreHttp(404, 'Assegnazione non trovata');
  }
  return assegnazione;
}

async function validaAssegnazione(dati, corsoAttualeId) {
  if (!isIdValido(dati.corsoId)) {
    throw new ErroreHttp(400, 'Il corso è obbligatorio');
  }
  if (!isIdValido(dati.dipendenteId)) {
    throw new ErroreHttp(400, 'Il dipendente è obbligatorio');
  }
  if (!isDataValida(dati.dataAssegnazione)) {
    throw new ErroreHttp(400, 'La data di assegnazione è obbligatoria (formato AAAA-MM-GG)');
  }
  if (!isDataValida(dati.dataScadenza)) {
    throw new ErroreHttp(400, 'La data di scadenza è obbligatoria (formato AAAA-MM-GG)');
  }
  if (dati.dataScadenza < dati.dataAssegnazione) {
    throw new ErroreHttp(400, 'La data di scadenza non può precedere la data di assegnazione');
  }

  const corso = await corsiRepository.trovaPerId(dati.corsoId);
  if (!corso) {
    throw new ErroreHttp(400, 'Corso non esistente');
  }
  if (!corso.attivo && dati.corsoId !== corsoAttualeId) {
    throw new ErroreHttp(400, 'Il corso non è attivo: non si può usare per nuove assegnazioni');
  }

  const dipendente = await utentiRepository.trovaPerId(dati.dipendenteId);
  if (!dipendente || dipendente.ruolo !== 'Dipendente') {
    throw new ErroreHttp(400, 'Dipendente non esistente');
  }

  return {
    corsoId: dati.corsoId,
    dipendenteId: dati.dipendenteId,
    dataAssegnazione: dati.dataAssegnazione,
    dataScadenza: dati.dataScadenza,
  };
}

export async function elenco(query, utente) {
  let dipendenteId;
  if (utente.ruolo === 'Referente') {
    dipendenteId = leggiFiltroId(query.dipendenteId, 'dipendenteId');
  } else {
    dipendenteId = utente.id;
  }

  const righe = await assegnazioniRepository.trovaTutte({
    dipendenteId: dipendenteId,
    stato: leggiFiltroScelta(query.stato, STATI, 'stato'),
    categoriaId: leggiFiltroId(query.categoriaId, 'categoriaId'),
    corsoId: leggiFiltroId(query.corsoId, 'corsoId'),
    scadenzaEntro: leggiFiltroData(query.scadenzaEntro, 'scadenzaEntro'),
  });

  const risultato = [];
  for (const riga of righe) {
    risultato.push(mappaAssegnazione(riga));
  }
  return risultato;
}

export async function dettaglio(id, utente) {
  const assegnazione = await trovaAssegnazioneVisibile(id, utente);
  return mappaAssegnazione(assegnazione);
}

export async function crea(dati) {
  const assegnazione = await validaAssegnazione(dati, null);
  const nuovoId = await assegnazioniRepository.inserisci(assegnazione);
  const creata = await trovaAssegnazione(nuovoId);
  return mappaAssegnazione(creata);
}

export async function modifica(id, dati) {
  const attuale = await trovaAssegnazione(id);
  if (!isAperta(attuale)) {
    throw new ErroreHttp(409, 'L\'assegnazione ' + descriviStatoChiuso(attuale.stato) + ': non si può modificare');
  }

  const assegnazione = await validaAssegnazione(dati, attuale.corso_id);
  const aggiornata = await assegnazioniRepository.aggiornaSeAperta(id, assegnazione);
  if (!aggiornata) {
    throw new ErroreHttp(409, 'L\'assegnazione è stata chiusa nel frattempo: non si può modificare');
  }
  return mappaAssegnazione(await trovaAssegnazione(id));
}

export async function annulla(id) {
  const attuale = await trovaAssegnazione(id);
  if (!isAperta(attuale)) {
    throw new ErroreHttp(409, 'L\'assegnazione ' + descriviStatoChiuso(attuale.stato) + ': non si può annullare');
  }

  const annullata = await assegnazioniRepository.annullaSeAperta(id);
  if (!annullata) {
    throw new ErroreHttp(409, 'L\'assegnazione è stata chiusa nel frattempo: non si può annullare');
  }
  return mappaAssegnazione(await trovaAssegnazione(id));
}

export async function completa(id, utente) {
  const attuale = await trovaAssegnazioneVisibile(id, utente);
  if (!isAperta(attuale)) {
    throw new ErroreHttp(409, 'L\'assegnazione ' + descriviStatoChiuso(attuale.stato) + ': non si può completare');
  }

  const completata = await assegnazioniRepository.completaSeAperta(id, utente.id);
  if (!completata) {
    throw new ErroreHttp(409, 'Il corso non si può completare: la data di assegnazione non è ancora arrivata, oppure l\'assegnazione è stata chiusa nel frattempo');
  }
  return mappaAssegnazione(await trovaAssegnazione(id));
}

export async function elimina(id) {
  await trovaAssegnazione(id);
  await assegnazioniRepository.elimina(id);
}
