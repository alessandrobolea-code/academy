import * as corsiService from '../services/corsiService.js';
import { leggiId } from '../utils/validazione.js';

export async function elenco(req, res) {
  const corsi = await corsiService.elenco(req.query);
  res.json(corsi);
}

export async function dettaglio(req, res) {
  const corso = await corsiService.dettaglio(leggiId(req.params.id));
  res.json(corso);
}

export async function crea(req, res) {
  const corso = await corsiService.crea(leggiCorpo(req));
  res.status(201).json(corso);
}

export async function modifica(req, res) {
  const corso = await corsiService.modifica(leggiId(req.params.id), leggiCorpo(req));
  res.json(corso);
}

export async function disattiva(req, res) {
  const corso = await corsiService.disattiva(leggiId(req.params.id));
  res.json(corso);
}

export async function attiva(req, res) {
  const corso = await corsiService.attiva(leggiId(req.params.id));
  res.json(corso);
}

export async function elimina(req, res) {
  await corsiService.elimina(leggiId(req.params.id));
  res.status(204).end();
}

function leggiCorpo(req) {
  if (req.body) {
    return req.body;
  }
  return {};
}
