<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { apiGet, apiPut } from '../api.js';
import { isDipendente, isReferente } from '../sessione.js';
import { mostraAvviso } from '../avviso.js';
import { formattaData, isAperta, classeStato } from '../formatta.js';

const route = useRoute();
const assegnazione = ref(null);
const errore = ref('');
const caricamento = ref(true);

async function caricaAssegnazione() {
  try {
    assegnazione.value = await apiGet('/assegnazioni/' + route.params.id);
  } catch (err) {
    errore.value = err.message;
  }
  caricamento.value = false;
}

async function completa() {
  const conferma = confirm('Segnare questo corso come completato?');
  if (!conferma) {
    return;
  }
  try {
    assegnazione.value = await apiPut('/assegnazioni/' + route.params.id + '/completa');
    mostraAvviso('Corso segnato come completato');
  } catch (err) {
    errore.value = err.message;
  }
}

onMounted(caricaAssegnazione);
</script>

<template>
  <div v-if="caricamento" class="text-center my-5"><div class="spinner-border text-primary"></div></div>
  <div v-if="errore" class="alert alert-danger" role="alert">{{ errore }}</div>

  <div v-if="assegnazione" class="card shadow-sm">
    <div class="card-header bg-white d-flex justify-content-between align-items-center">
      <h1 class="h4 mb-0">{{ assegnazione.corso.titolo }}</h1>
      <span :class="classeStato(assegnazione.stato) + ' fs-6'">{{ assegnazione.stato }}</span>
    </div>
    <div class="card-body">
      <p class="text-body-secondary">{{ assegnazione.corso.descrizione }}</p>

      <dl class="row mb-0">
        <dt class="col-sm-4">Dipendente</dt>
        <dd class="col-sm-8">{{ assegnazione.dipendente.nome }} {{ assegnazione.dipendente.cognome }}</dd>
        <dt class="col-sm-4">Categoria</dt>
        <dd class="col-sm-8">{{ assegnazione.corso.categoria.nome }}</dd>
        <dt class="col-sm-4">Durata prevista</dt>
        <dd class="col-sm-8">{{ assegnazione.corso.durataOre }} ore</dd>
        <dt class="col-sm-4">Obbligatorio</dt>
        <dd class="col-sm-8">
          <span v-if="assegnazione.corso.obbligatorio" class="badge text-bg-warning">Sì</span>
          <span v-else>No</span>
        </dd>
        <dt class="col-sm-4">Data di assegnazione</dt>
        <dd class="col-sm-8">{{ formattaData(assegnazione.dataAssegnazione) }}</dd>
        <dt class="col-sm-4">Data di scadenza</dt>
        <dd class="col-sm-8">{{ formattaData(assegnazione.dataScadenza) }}</dd>
        <dt class="col-sm-4">Data di completamento</dt>
        <dd class="col-sm-8">{{ formattaData(assegnazione.dataCompletamento) }}</dd>
      </dl>
    </div>
    <div class="card-footer bg-white d-flex flex-wrap gap-2">
      <button v-if="isDipendente() && isAperta(assegnazione)" class="btn btn-success" @click="completa">
        <i class="bi bi-check-lg me-1"></i>Segna come completato
      </button>
      <RouterLink v-if="isReferente() && isAperta(assegnazione)" :to="'/assegnazioni/' + assegnazione.id + '/modifica'" class="btn btn-primary">
        <i class="bi bi-pencil me-1"></i>Modifica
      </RouterLink>
      <RouterLink v-if="isDipendente()" to="/miei-corsi" class="btn btn-outline-secondary">Torna ai miei corsi</RouterLink>
      <RouterLink v-if="isReferente()" to="/assegnazioni" class="btn btn-outline-secondary">Torna alle assegnazioni</RouterLink>
    </div>
  </div>
</template>
