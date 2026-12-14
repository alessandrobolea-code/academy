import { sessione, chiudiSessione } from './sessione.js';

async function chiamaApi(metodo, indirizzo, corpo) {
  const intestazioni = {};
  if (sessione.token) {
    intestazioni['Authorization'] = 'Bearer ' + sessione.token;
  }

  const opzioni = { method: metodo, headers: intestazioni };
  if (corpo !== undefined) {
    intestazioni['Content-Type'] = 'application/json';
    opzioni.body = JSON.stringify(corpo);
  }

  const risposta = await fetch(indirizzo, opzioni);

  if (risposta.status === 401 && sessione.token) {
    chiudiSessione();
    window.location.href = '/login';
  }

  let dati = null;
  if (risposta.status !== 204) {
    try {
      dati = await risposta.json();
    } catch (err) {
      dati = null;
    }
  }

  if (!risposta.ok) {
    let messaggio = 'Errore ' + risposta.status;
    if (dati && dati.errore) {
      messaggio = dati.errore;
    }
    throw new Error(messaggio);
  }

  return dati;
}

export function apiGet(percorso, filtri) {
  let indirizzo = '/api' + percorso;

  if (filtri) {
    const parametri = new URLSearchParams();
    for (const nome in filtri) {
      const valore = filtri[nome];
      if (valore !== '' && valore !== null && valore !== undefined) {
        parametri.append(nome, valore);
      }
    }
    const testo = parametri.toString();
    if (testo !== '') {
      indirizzo = indirizzo + '?' + testo;
    }
  }

  return chiamaApi('GET', indirizzo, undefined);
}

export function apiPost(percorso, corpo) {
  return chiamaApi('POST', '/api' + percorso, corpo);
}

export function apiPut(percorso, corpo) {
  return chiamaApi('PUT', '/api' + percorso, corpo);
}

export function apiDelete(percorso) {
  return chiamaApi('DELETE', '/api' + percorso, undefined);
}
