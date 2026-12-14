import * as utentiService from '../services/utentiService.js';

export async function registra(req, res) {
  const utente = await utentiService.registra(leggiCorpo(req));
  res.status(201).json(utente);
}

export async function login(req, res) {
  const risultato = await utentiService.login(leggiCorpo(req));
  res.json(risultato);
}

export async function profilo(req, res) {
  const utente = await utentiService.profilo(req.utente.id);
  res.json(utente);
}

export async function dipendenti(req, res) {
  const elenco = await utentiService.dipendenti();
  res.json(elenco);
}

function leggiCorpo(req) {
  if (req.body) {
    return req.body;
  }
  return {};
}
