import { ErroreHttp } from './ErroreHttp.js';

const MASSIMO_INTEGER = 2147483647;

export function isIdValido(valore) {
  return Number.isInteger(valore) && valore >= 1 && valore <= MASSIMO_INTEGER;
}

export function isDataValida(valore) {
  if (typeof valore !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valore)) {
    return false;
  }
  const data = new Date(valore + 'T00:00:00Z');
  if (Number.isNaN(data.getTime())) {
    return false;
  }
  return data.toISOString().slice(0, 10) === valore;
}

export function leggiId(valore) {
  if (!/^\d+$/.test(valore)) {
    throw new ErroreHttp(400, 'Id non valido');
  }
  const id = Number(valore);
  if (!isIdValido(id)) {
    throw new ErroreHttp(400, 'Id non valido');
  }
  return id;
}

export function leggiFiltroTesto(valore) {
  if (typeof valore !== 'string' || valore.trim() === '') {
    return null;
  }
  return valore.trim();
}

export function leggiFiltroData(valore, nomeFiltro) {
  if (valore === undefined || valore === '') {
    return null;
  }
  if (!isDataValida(valore)) {
    throw new ErroreHttp(400, 'Il filtro ' + nomeFiltro + ' deve essere una data nel formato AAAA-MM-GG');
  }
  return valore;
}

export function leggiFiltroId(valore, nomeFiltro) {
  if (valore === undefined || valore === '') {
    return null;
  }
  if (typeof valore !== 'string' || !/^\d+$/.test(valore)) {
    throw new ErroreHttp(400, 'Il filtro ' + nomeFiltro + ' non è valido');
  }
  const id = Number(valore);
  if (!isIdValido(id)) {
    throw new ErroreHttp(400, 'Il filtro ' + nomeFiltro + ' non è valido');
  }
  return id;
}

export function leggiFiltroScelta(valore, valoriAmmessi, nomeFiltro) {
  if (valore === undefined || valore === '') {
    return null;
  }
  if (!valoriAmmessi.includes(valore)) {
    throw new ErroreHttp(400, 'Il filtro ' + nomeFiltro + ' deve essere uno tra: ' + valoriAmmessi.join(', '));
  }
  return valore;
}
