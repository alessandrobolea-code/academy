import * as utentiRepository from '../repositories/utentiRepository.js';
import { ErroreHttp } from '../utils/ErroreHttp.js';
import { hashPassword, verificaPassword } from '../utils/password.js';
import { firmaToken } from '../utils/token.js';

function mappaUtente(utente) {
  return {
    id: utente.utente_id,
    nome: utente.nome,
    cognome: utente.cognome,
    email: utente.email,
    ruolo: utente.ruolo,
  };
}

export async function registra(dati) {
  if (typeof dati.nome !== 'string' || typeof dati.cognome !== 'string' ||
      typeof dati.email !== 'string' || typeof dati.password !== 'string') {
    throw new ErroreHttp(400, 'Nome, cognome, email e password sono obbligatori');
  }

  const nome = dati.nome.trim();
  const cognome = dati.cognome.trim();
  const email = dati.email.trim().toLowerCase();

  if (nome === '' || cognome === '') {
    throw new ErroreHttp(400, 'Nome e cognome non possono essere vuoti');
  }
  if (nome.length > 50 || cognome.length > 50) {
    throw new ErroreHttp(400, 'Nome e cognome possono avere al massimo 50 caratteri');
  }
  if (email === '' || !email.includes('@')) {
    throw new ErroreHttp(400, 'Email non valida');
  }
  if (email.length > 100) {
    throw new ErroreHttp(400, 'Email troppo lunga (massimo 100 caratteri)');
  }
  if (dati.password.length < 8) {
    throw new ErroreHttp(400, 'La password deve avere almeno 8 caratteri');
  }

  let ruolo = 'Dipendente';
  if (dati.ruolo !== undefined) {
    if (dati.ruolo !== 'Dipendente' && dati.ruolo !== 'Referente') {
      throw new ErroreHttp(400, 'Il ruolo deve essere Dipendente o Referente');
    }
    ruolo = dati.ruolo;
  }

  const passwordHash = await hashPassword(dati.password);

  try {
    const utente = await utentiRepository.inserisci({
      nome: nome,
      cognome: cognome,
      email: email,
      passwordHash: passwordHash,
      ruolo: ruolo,
    });
    return mappaUtente(utente);
  } catch (err) {
    if (err.code === '23505') {
      throw new ErroreHttp(409, 'Email già registrata');
    }
    throw err;
  }
}

export async function login(dati) {
  if (typeof dati.email !== 'string' || typeof dati.password !== 'string' ||
      dati.email.trim() === '' || dati.password === '') {
    throw new ErroreHttp(400, 'Email e password sono obbligatorie');
  }

  const utente = await utentiRepository.trovaPerEmailConHash(dati.email.trim());
  if (!utente) {
    throw new ErroreHttp(401, 'Credenziali non valide');
  }

  const passwordGiusta = await verificaPassword(dati.password, utente.password_hash);
  if (!passwordGiusta) {
    throw new ErroreHttp(401, 'Credenziali non valide');
  }

  return {
    token: firmaToken(utente),
    utente: { id: utente.utente_id, email: utente.email, ruolo: utente.ruolo },
  };
}

export async function profilo(utenteId) {
  const utente = await utentiRepository.trovaPerId(utenteId);
  if (!utente) {
    throw new ErroreHttp(401, 'Token non valido');
  }
  return mappaUtente(utente);
}

export async function dipendenti() {
  const righe = await utentiRepository.trovaDipendenti();
  const risultato = [];
  for (const riga of righe) {
    risultato.push(mappaUtente(riga));
  }
  return risultato;
}
