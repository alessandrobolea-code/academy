import { reactive } from 'vue';

export const sessione = reactive({
  token: null,
  utente: null,
});

const salvata = localStorage.getItem('sessione');
if (salvata) {
  const dati = JSON.parse(salvata);
  sessione.token = dati.token;
  sessione.utente = dati.utente;
}

export function salvaSessione(token, utente) {
  sessione.token = token;
  sessione.utente = utente;
  localStorage.setItem('sessione', JSON.stringify({ token: token, utente: utente }));
}

export function chiudiSessione() {
  sessione.token = null;
  sessione.utente = null;
  localStorage.removeItem('sessione');
}

export function isReferente() {
  return sessione.utente !== null && sessione.utente.ruolo === 'Referente';
}

export function isDipendente() {
  return sessione.utente !== null && sessione.utente.ruolo === 'Dipendente';
}
