<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { apiGet, apiPut, apiDelete } from '../api.js';
import { mostraAvviso } from '../avviso.js';
import { formattaData, isAperta, classeStato } from '../formatta.js';

const route = useRoute();
const assegnazioni = ref([]);
const categorie = ref([]);
const corsi = ref([]);
const dipendenti = ref([]);
const filtri = reactive({ dipendenteId: '', corsoId: '', categoriaId: '', stato: '' });
const caricamento = ref(true);
const errore = ref('');

if (route.query.dipendenteId) {
  filtri.dipendenteId = route.query.dipendenteId;
}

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

async function caricaElenchi() {
  try {
    categorie.value = await apiGet('/categorie');
    corsi.value = await apiGet('/corsi');
    dipendenti.value = await apiGet('/utenti/dipendenti');
  } catch (err) {
    errore.value = err.message;
  }
}

function azzeraFiltri() {
  filtri.dipendenteId = '';
  filtri.corsoId = '';
  filtri.categoriaId = '';
  filtri.stato = '';
  caricaAssegnazioni();
}

async function annulla(assegnazione) {
  const conferma = confirm('Annullare l\'assegnazione di "' + assegnazione.corso.titolo + '" a '
    + assegnazione.dipendente.nome + ' ' + assegnazione.dipendente.cognome + '?');
  if (!conferma) {
    return;
  }
  errore.value = '';
  try {
    await apiPut('/assegnazioni/' + assegnazione.id + '/annulla');
    mostraAvviso('Assegnazione annullata');
    caricaAssegnazioni();
  } catch (err) {
    errore.value = err.message;
  }
}

async function elimina(assegnazione) {
  const conferma = confirm('Eliminare definitivamente questa assegnazione? Se vuoi conservarne lo storico, usa Annulla.');
  if (!conferma) {
    return;
  }
  errore.value = '';
  try {
    await apiDelete('/assegnazioni/' + assegnazione.id);
    mostraAvviso('Assegnazione eliminata');
    caricaAssegnazioni();
  } catch (err) {
    errore.value = err.message;
  }
}

onMounted(function () {
  caricaElenchi();
  caricaAssegnazioni();
});
</script>

<template>
  <div class="d-flex justify-content-between align-items-center mb-4">
    <h1 class="h3 mb-0"><i class="bi bi-person-check me-2 text-primary"></i>Assegnazioni</h1>
    <RouterLink to="/assegnazioni/nuova" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Assegna un corso</RouterLink>
  </div>

  <div class="card shadow-sm mb-4">
    <div class="card-body">
      <form class="row g-3 align-items-end" @submit.prevent="caricaAssegnazioni">
        <div class="col-md-3">
          <label for="dipendente" class="form-label">Dipendente</label>
          <select id="dipendente" v-model="filtri.dipendenteId" class="form-select">
            <option value="">Tutti</option>
            <option v-for="dipendente in dipendenti" :key="dipendente.id" :value="dipendente.id">
              {{ dipendente.cognome }} {{ dipendente.nome }}
            </option>
          </select>
        </div>
        <div class="col-md-3">
          <label for="corso" class="form-label">Corso</label>
          <select id="corso" v-model="filtri.corsoId" class="form-select">
            <option value="">Tutti</option>
            <option v-for="corso in corsi" :key="corso.id" :value="corso.id">{{ corso.titolo }}</option>
          </select>
        </div>
        <div class="col-md-2">
          <label for="categoria" class="form-label">Categoria</label>
          <select id="categoria" v-model="filtri.categoriaId" class="form-select">
            <option value="">Tutte</option>
            <option v-for="categoria in categorie" :key="categoria.id" :value="categoria.id">{{ categoria.nome }}</option>
          </select>
        </div>
        <div class="col-md-2">
          <label for="stato" class="form-label">Stato</label>
          <select id="stato" v-model="filtri.stato" class="form-select">
            <option value="">Tutti</option>
            <option value="In corso">In corso</option>
            <option value="Scaduto">Scaduto</option>
            <option value="Completato">Completato</option>
            <option value="Annullato">Annullato</option>
          </select>
        </div>
        <div class="col-md-2 d-flex gap-2">
          <button type="submit" class="btn btn-primary flex-fill"><i class="bi bi-funnel"></i></button>
          <button type="button" class="btn btn-outline-secondary flex-fill" @click="azzeraFiltri">Azzera</button>
        </div>
      </form>
    </div>
  </div>

  <div v-if="errore" class="alert alert-danger" role="alert">{{ errore }}</div>

  <div class="card shadow-sm">
    <div v-if="caricamento" class="card-body text-center"><div class="spinner-border text-primary"></div></div>
    <div v-else-if="assegnazioni.length === 0" class="card-body text-body-secondary">Nessuna assegnazione trovata.</div>
    <template v-else>
      <div class="card-header bg-white small text-body-secondary">{{ assegnazioni.length }} assegnazioni</div>
      <div class="table-responsive">
        <table class="table table-striped table-hover mb-0">
          <thead class="table-light">
            <tr>
              <th>Dipendente</th>
              <th>Corso</th>
              <th>Categoria</th>
              <th>Assegnato il</th>
              <th>Scadenza</th>
              <th>Stato</th>
              <th>Completato il</th>
              <th class="text-end">Azioni</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="assegnazione in assegnazioni" :key="assegnazione.id">
              <td>{{ assegnazione.dipendente.cognome }} {{ assegnazione.dipendente.nome }}</td>
              <td class="fw-semibold">{{ assegnazione.corso.titolo }}</td>
              <td>{{ assegnazione.corso.categoria.nome }}</td>
              <td>{{ formattaData(assegnazione.dataAssegnazione) }}</td>
              <td>{{ formattaData(assegnazione.dataScadenza) }}</td>
              <td><span :class="classeStato(assegnazione.stato)">{{ assegnazione.stato }}</span></td>
              <td>{{ formattaData(assegnazione.dataCompletamento) }}</td>
              <td class="text-end text-nowrap">
                <RouterLink :to="'/assegnazioni/' + assegnazione.id" class="btn btn-sm btn-outline-primary me-1" title="Dettaglio">
                  <i class="bi bi-eye"></i>
                </RouterLink>
                <RouterLink v-if="isAperta(assegnazione)" :to="'/assegnazioni/' + assegnazione.id + '/modifica'" class="btn btn-sm btn-outline-secondary me-1" title="Modifica">
                  <i class="bi bi-pencil"></i>
                </RouterLink>
                <button v-if="isAperta(assegnazione)" class="btn btn-sm btn-outline-warning me-1" title="Annulla" @click="annulla(assegnazione)">
                  <i class="bi bi-x-circle"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" title="Elimina" @click="elimina(assegnazione)">
                  <i class="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>
