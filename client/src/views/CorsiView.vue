<script setup>
import { ref, reactive, onMounted } from 'vue';
import { apiGet, apiPut, apiDelete } from '../api.js';
import { mostraAvviso } from '../avviso.js';

const corsi = ref([]);
const categorie = ref([]);
const filtri = reactive({ categoriaId: '', attivo: '' });
const caricamento = ref(true);
const errore = ref('');

async function caricaCorsi() {
  errore.value = '';
  caricamento.value = true;
  try {
    corsi.value = await apiGet('/corsi', filtri);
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
  filtri.categoriaId = '';
  filtri.attivo = '';
  caricaCorsi();
}

async function cambiaAttivo(corso) {
  errore.value = '';
  try {
    if (corso.attivo) {
      await apiPut('/corsi/' + corso.id + '/disattiva');
      mostraAvviso('Corso "' + corso.titolo + '" disattivato');
    } else {
      await apiPut('/corsi/' + corso.id + '/attiva');
      mostraAvviso('Corso "' + corso.titolo + '" attivato');
    }
    caricaCorsi();
  } catch (err) {
    errore.value = err.message;
  }
}

async function elimina(corso) {
  const conferma = confirm('Eliminare definitivamente il corso "' + corso.titolo + '"?');
  if (!conferma) {
    return;
  }
  errore.value = '';
  try {
    await apiDelete('/corsi/' + corso.id);
    mostraAvviso('Corso eliminato');
    caricaCorsi();
  } catch (err) {
    errore.value = err.message;
  }
}

onMounted(function () {
  caricaCategorie();
  caricaCorsi();
});
</script>

<template>
  <div class="d-flex justify-content-between align-items-center mb-4">
    <h1 class="h3 mb-0"><i class="bi bi-book me-2 text-primary"></i>Catalogo corsi</h1>
    <RouterLink to="/corsi/nuovo" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Nuovo corso</RouterLink>
  </div>

  <div class="card shadow-sm mb-4">
    <div class="card-body">
      <form class="row g-3 align-items-end" @submit.prevent="caricaCorsi">
        <div class="col-md-4">
          <label for="categoria" class="form-label">Categoria</label>
          <select id="categoria" v-model="filtri.categoriaId" class="form-select">
            <option value="">Tutte</option>
            <option v-for="categoria in categorie" :key="categoria.id" :value="categoria.id">{{ categoria.nome }}</option>
          </select>
        </div>
        <div class="col-md-4">
          <label for="attivo" class="form-label">Stato</label>
          <select id="attivo" v-model="filtri.attivo" class="form-select">
            <option value="">Tutti</option>
            <option value="true">Attivi</option>
            <option value="false">Non attivi</option>
          </select>
        </div>
        <div class="col-md-4 d-flex gap-2">
          <button type="submit" class="btn btn-primary flex-fill"><i class="bi bi-funnel me-1"></i>Filtra</button>
          <button type="button" class="btn btn-outline-secondary" @click="azzeraFiltri">Azzera</button>
        </div>
      </form>
    </div>
  </div>

  <div v-if="errore" class="alert alert-danger" role="alert">{{ errore }}</div>

  <div class="card shadow-sm">
    <div v-if="caricamento" class="card-body text-center"><div class="spinner-border text-primary"></div></div>
    <div v-else-if="corsi.length === 0" class="card-body text-body-secondary">Nessun corso trovato.</div>
    <div v-else class="table-responsive">
      <table class="table table-striped table-hover mb-0">
        <thead class="table-light">
          <tr>
            <th>Titolo</th>
            <th>Categoria</th>
            <th>Durata</th>
            <th>Obbligatorio</th>
            <th>Stato</th>
            <th class="text-end">Azioni</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="corso in corsi" :key="corso.id">
            <td>
              <div class="fw-semibold">{{ corso.titolo }}</div>
              <div class="small text-body-secondary">{{ corso.descrizione }}</div>
            </td>
            <td>{{ corso.categoria.nome }}</td>
            <td>{{ corso.durataOre }} ore</td>
            <td>
              <span v-if="corso.obbligatorio" class="badge text-bg-warning">Sì</span>
              <span v-else class="text-body-secondary">No</span>
            </td>
            <td>
              <span v-if="corso.attivo" class="badge text-bg-success">Attivo</span>
              <span v-else class="badge text-bg-secondary">Non attivo</span>
            </td>
            <td class="text-end text-nowrap">
              <RouterLink :to="'/corsi/' + corso.id + '/modifica'" class="btn btn-sm btn-outline-primary me-1" title="Modifica">
                <i class="bi bi-pencil"></i>
              </RouterLink>
              <button v-if="corso.attivo" class="btn btn-sm btn-outline-warning me-1" title="Disattiva" @click="cambiaAttivo(corso)">
                <i class="bi bi-pause-circle"></i>
              </button>
              <button v-else class="btn btn-sm btn-outline-success me-1" title="Attiva" @click="cambiaAttivo(corso)">
                <i class="bi bi-play-circle"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger" title="Elimina" @click="elimina(corso)">
                <i class="bi bi-trash"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
