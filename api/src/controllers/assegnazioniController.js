import * as assegnazioniService from '../services/assegnazioniService.js';
import { leggiId } from '../utils/validazione.js';

export async function elenco(req, res) {
  const assegnazioni = await assegnazioniService.elenco(req.query, req.utente);
  res.json(assegnazioni);
}

export async function dettaglio(req, res) {
  const assegnazione = await assegnazioniService.dettaglio(leggiId(req.params.id), req.utente);
  res.json(assegnazione);
}

export async function crea(req, res) {
  const assegnazione = await assegnazioniService.crea(leggiCorpo(req));
  res.status(201).json(assegnazione);
}

export async function modifica(req, res) {
  const assegnazione = await assegnazioniService.modifica(leggiId(req.params.id), leggiCorpo(req));
  res.json(assegnazione);
}

export async function annulla(req, res) {
  const assegnazione = await assegnazioniService.annulla(leggiId(req.params.id));
  res.json(assegnazione);
}

export async function completa(req, res) {
  const assegnazione = await assegnazioniService.completa(leggiId(req.params.id), req.utente);
  res.json(assegnazione);
}

export async function elimina(req, res) {
  await assegnazioniService.elimina(leggiId(req.params.id));
  res.status(204).end();
}

function leggiCorpo(req) {
  if (req.body) {
    return req.body;
  }
  return {};
}
