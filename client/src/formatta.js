const NOMI_MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

export function formattaData(testo) {
  if (!testo) {
    return '-';
  }
  const parti = testo.split('-');
  return parti[2] + '/' + parti[1] + '/' + parti[0];
}

export function formattaMese(testo) {
  const parti = testo.split('-');
  const nome = NOMI_MESI[Number(parti[1]) - 1];
  return nome.charAt(0).toUpperCase() + nome.substring(1) + ' ' + parti[0];
}

export function formattaMeseBreve(testo) {
  const parti = testo.split('-');
  const nome = NOMI_MESI[Number(parti[1]) - 1];
  return nome.substring(0, 3) + ' ' + parti[0];
}

export function formattaPercentuale(numero) {
  return numero.toFixed(1).replace('.', ',') + '%';
}

export function calcolaPercentuale(completati, assegnati) {
  if (assegnati === 0) {
    return 0;
  }
  return (completati / assegnati) * 100;
}

export function oggi() {
  const adesso = new Date();
  const anno = adesso.getFullYear();
  const mese = String(adesso.getMonth() + 1).padStart(2, '0');
  const giorno = String(adesso.getDate()).padStart(2, '0');
  return anno + '-' + mese + '-' + giorno;
}

export function isAperta(assegnazione) {
  return assegnazione.stato === 'In corso' || assegnazione.stato === 'Scaduto';
}

export function classeStato(stato) {
  if (stato === 'Completato') {
    return 'badge text-bg-success';
  }
  if (stato === 'Scaduto') {
    return 'badge text-bg-danger';
  }
  if (stato === 'Annullato') {
    return 'badge text-bg-secondary';
  }
  return 'badge text-bg-primary';
}
