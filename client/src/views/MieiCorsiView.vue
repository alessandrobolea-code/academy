<script setup>
import { ref, reactive, onMounted } from 'vue';
import { apiGet, apiPut } from '../api.js';
import { mostraAvviso } from '../avviso.js';
import { formattaData, isAperta, classeStato } from '../formatta.js';

const assegnazioni = ref([]);
const categorie = ref([]);
const filtri = reactive({ stato: '', categoriaId: '', scadenzaEntro: '' });
const caricamento = ref(true);
const errore = ref('');

async function caricaAssegnazioni() {
  errore.value = '';
  caricamento.value = true;
  try {
    assegnazioni.value = await apiGet('/assegnazioni', filtri);
  } catch (err) {
    errore.value = err.message;
  }
  caricamento.value = false;
}

async function caricaCategorie() {
  try {
    categorie.value = await apiGet('/categorie');
  } catch (err) {
    errore.value = err.message;
  }
}

function azzeraFiltri() {
  filtri.stato = '';
  filtri.categoriaId = '';
  filtri.scadenzaEntro = '';
  caricaAssegnazioni();
}

async function completa(assegnazione) {
  const conferma = confirm('Segnare come completato il corso "' + assegnazione.corso.titolo + '"?');
  if (!conferma) {
    return;
  }
  try {
    await apiPut('/assegnazioni/' + assegnazione.id + '/completa');
    mostraAvviso('Corso segnato come completato');
    caricaAssegnazioni();
  } catch (err) {
    errore.value = err.message;
  }
}

onMounted(function () {
  caricaCategorie();
  caricaAssegnazioni();
});
</script>

<template>
  <h1 class="h3 mb-4"><i class="bi bi-journal-check me-2 text-primary"></i>I miei corsi</h1>

  <div class="card shadow-sm mb-4">
    <div class="card-body">
      <form class="row g-3 align-items-end" @submit.prevent="caricaAssegnazioni">
        <div class="col-md-3">
          <label for="stato" class="form-label">Stato</label>
          <select id="stato" v-model="filtri.stato" class="form-select">
            <option value="">Tutti</option>
            <option value="In corso">In corso</option>
            <option value="Scaduto">Scaduti</option>
            <option value="Completato">Completati</option>
            <option value="Annullato">Annullati</option>
          </select>
        </div>
        <div class="col-md-3">
          <label for="categoria" class="form-label">Categoria</label>
          <select id="categoria" v-model="filtri.categoriaId" class="form-select">
            <option value="">Tutte</option>
            <option v-for="categoria in categorie" :key="categoria.id" :value="categoria.id">{{ categoria.nome }}</option>
          </select>
        </div>
        <div class="col-md-3">
          <label for="scadenza" class="form-label">Scadenza entro il</label>
          <input id="scadenza" v-model="filtri.scadenzaEntro" type="date" class="form-control">
        </div>
        <div class="col-md-3 d-flex gap-2">
          <button type="submit" class="btn btn-primary flex-fill"><i class="bi bi-funnel me-1"></i>Filtra</button>
          <button type="button" class="btn btn-outline-secondary" @click="azzeraFiltri">Azzera</button>
        </div>
      </form>
    </div>
  </div>

  <div v-if="errore" class="alert alert-danger" role="alert">{{ errore }}</div>

  <div class="card shadow-sm">
    <div v-if="caricamento" class="card-body text-center"><div class="spinner-border text-primary"></div></div>
    <div v-else-if="assegnazioni.length === 0" class="card-body text-body-secondary">Nessun corso trovato.</div>
    <div v-else class="table-responsive">
      <table class="table table-striped table-hover mb-0">
        <thead class="table-light">
          <tr>
            <th>Corso</th>
            <th>Categoria</th>
            <th>Durata</th>
            <th>Assegnato il</th>
            <th>Scadenza</th>
            <th>Stato</th>
            <th>Completato il</th>
            <th class="text-end">Azioni</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="assegnazione in assegnazioni" :key="assegnazione.id">
            <td class="fw-semibold">{{ assegnazione.corso.titolo }}</td>
            <td>{{ assegnazione.corso.categoria.nome }}</td>
            <td>{{ assegnazione.corso.durataOre }} ore</td>
            <td>{{ formattaData(assegnazione.dataAssegnazione) }}</td>
            <td>{{ formattaData(assegnazione.dataScadenza) }}</td>
            <td><span :class="classeStato(assegnazione.stato)">{{ assegnazione.stato }}</span></td>
            <td>{{ formattaData(assegnazione.dataCompletamento) }}</td>
            <td class="text-end text-nowrap">
              <RouterLink :to="'/assegnazioni/' + assegnazione.id" class="btn btn-sm btn-outline-primary me-1">Dettaglio</RouterLink>
              <button v-if="isAperta(assegnazione)" class="btn btn-sm btn-success" @click="completa(assegnazione)">
                <i class="bi bi-check-lg me-1"></i>Completa
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
