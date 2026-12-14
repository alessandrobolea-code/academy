<script setup>
import { ref, onMounted } from 'vue';
import { apiGet } from '../api.js';
import { isReferente } from '../sessione.js';
import { formattaData, isAperta, classeStato } from '../formatta.js';

const caricamento = ref(true);
const errore = ref('');
const profilo = ref(null);
const numeroInCorso = ref(0);
const numeroScaduti = ref(0);
const numeroCompletati = ref(0);
const numeroCorsiAttivi = ref(0);
const prossimeScadenze = ref([]);

async function caricaDati() {
  try {
    profilo.value = await apiGet('/utenti/me');
    const assegnazioni = await apiGet('/assegnazioni');

    const aperte = [];
    for (const assegnazione of assegnazioni) {
      if (assegnazione.stato === 'In corso') {
        numeroInCorso.value = numeroInCorso.value + 1;
      }
      if (assegnazione.stato === 'Scaduto') {
        numeroScaduti.value = numeroScaduti.value + 1;
      }
      if (assegnazione.stato === 'Completato') {
        numeroCompletati.value = numeroCompletati.value + 1;
      }
      if (isAperta(assegnazione)) {
        aperte.push(assegnazione);
      }
    }
    prossimeScadenze.value = aperte.slice(0, 6);

    if (isReferente()) {
      const corsiAttivi = await apiGet('/corsi', { attivo: 'true' });
      numeroCorsiAttivi.value = corsiAttivi.length;
    }
  } catch (err) {
    errore.value = err.message;
  }
  caricamento.value = false;
}

onMounted(caricaDati);
</script>

<template>
  <div v-if="caricamento" class="text-center my-5">
    <div class="spinner-border text-primary" role="status"></div>
  </div>
  <div v-if="errore" class="alert alert-danger" role="alert">{{ errore }}</div>

  <template v-if="!caricamento && profilo">
    <h1 class="h3 mb-1">Ciao {{ profilo.nome }}!</h1>
    <p class="text-body-secondary mb-4">
      Sei collegato come <strong>{{ profilo.ruolo }}</strong>.
    </p>

    <div class="row g-3 mb-4">
      <div v-if="isReferente()" class="col-sm-6 col-lg-3">
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <div class="text-body-secondary small"><i class="bi bi-book me-1"></i>Corsi attivi</div>
            <div class="fs-2 fw-bold">{{ numeroCorsiAttivi }}</div>
          </div>
        </div>
      </div>
      <div class="col-sm-6 col-lg-3">
        <div class="card shadow-sm h-100 border-primary">
          <div class="card-body">
            <div class="text-body-secondary small"><i class="bi bi-hourglass-split me-1"></i>In corso</div>
            <div class="fs-2 fw-bold text-primary">{{ numeroInCorso }}</div>
          </div>
        </div>
      </div>
      <div class="col-sm-6 col-lg-3">
        <div class="card shadow-sm h-100 border-danger">
          <div class="card-body">
            <div class="text-body-secondary small"><i class="bi bi-exclamation-octagon me-1"></i>Scaduti</div>
            <div class="fs-2 fw-bold text-danger">{{ numeroScaduti }}</div>
          </div>
        </div>
      </div>
      <div class="col-sm-6 col-lg-3">
        <div class="card shadow-sm h-100 border-success">
          <div class="card-body">
            <div class="text-body-secondary small"><i class="bi bi-check2-circle me-1"></i>Completati</div>
            <div class="fs-2 fw-bold text-success">{{ numeroCompletati }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card shadow-sm mb-4">
      <div class="card-header bg-white fw-semibold">
        <i class="bi bi-calendar-event me-2"></i>Prossime scadenze
      </div>
      <div v-if="prossimeScadenze.length === 0" class="card-body text-body-secondary">
        Nessun corso da completare.
      </div>
      <div v-else class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light">
            <tr>
              <th v-if="isReferente()">Dipendente</th>
              <th>Corso</th>
              <th>Scadenza</th>
              <th>Stato</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="assegnazione in prossimeScadenze" :key="assegnazione.id">
              <td v-if="isReferente()">{{ assegnazione.dipendente.nome }} {{ assegnazione.dipendente.cognome }}</td>
              <td>{{ assegnazione.corso.titolo }}</td>
              <td>{{ formattaData(assegnazione.dataScadenza) }}</td>
              <td><span :class="classeStato(assegnazione.stato)">{{ assegnazione.stato }}</span></td>
              <td class="text-end">
                <RouterLink :to="'/assegnazioni/' + assegnazione.id" class="btn btn-sm btn-outline-primary">Dettaglio</RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="isReferente()" class="d-flex flex-wrap gap-2">
      <RouterLink to="/assegnazioni/nuova" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Assegna un corso</RouterLink>
      <RouterLink to="/corsi/nuovo" class="btn btn-outline-primary"><i class="bi bi-plus-lg me-1"></i>Nuovo corso</RouterLink>
      <RouterLink to="/statistiche" class="btn btn-outline-secondary"><i class="bi bi-bar-chart-line me-1"></i>Statistiche</RouterLink>
    </div>
    <RouterLink v-else to="/miei-corsi" class="btn btn-primary"><i class="bi bi-journal-check me-1"></i>Vai ai miei corsi</RouterLink>
  </template>
</template>
