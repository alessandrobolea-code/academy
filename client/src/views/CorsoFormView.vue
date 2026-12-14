<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { apiGet, apiPost, apiPut } from '../api.js';
import { mostraAvviso } from '../avviso.js';

const route = useRoute();
const router = useRouter();
const corsoId = route.params.id;

const corso = reactive({ titolo: '', descrizione: '', categoriaId: '', durataOre: 1, obbligatorio: false });
const categorie = ref([]);
const errore = ref('');
const inInvio = ref(false);

async function caricaDati() {
  try {
    categorie.value = await apiGet('/categorie');
    if (corsoId) {
      const esistente = await apiGet('/corsi/' + corsoId);
      corso.titolo = esistente.titolo;
      corso.descrizione = esistente.descrizione;
      corso.categoriaId = esistente.categoria.id;
      corso.durataOre = esistente.durataOre;
      corso.obbligatorio = esistente.obbligatorio;
    }
  } catch (err) {
    errore.value = err.message;
  }
}

async function salva() {
  errore.value = '';
  inInvio.value = true;

  const dati = {
    titolo: corso.titolo,
    descrizione: corso.descrizione,
    categoriaId: Number(corso.categoriaId),
    durataOre: Number(corso.durataOre),
    obbligatorio: corso.obbligatorio,
  };

  try {
    if (corsoId) {
      await apiPut('/corsi/' + corsoId, dati);
      mostraAvviso('Corso modificato');
    } else {
      await apiPost('/corsi', dati);
      mostraAvviso('Corso creato');
    }
    router.push('/corsi');
  } catch (err) {
    errore.value = err.message;
  }
  inInvio.value = false;
}

onMounted(caricaDati);
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-lg-8">
      <div class="card shadow-sm">
        <div class="card-body p-4">
          <h1 v-if="corsoId" class="h4 mb-4"><i class="bi bi-pencil me-2 text-primary"></i>Modifica corso</h1>
          <h1 v-else class="h4 mb-4"><i class="bi bi-plus-lg me-2 text-primary"></i>Nuovo corso</h1>

          <form @submit.prevent="salva">
            <div class="mb-3">
              <label for="titolo" class="form-label">Titolo</label>
              <input id="titolo" v-model="corso.titolo" class="form-control" required maxlength="150">
            </div>
            <div class="mb-3">
              <label for="descrizione" class="form-label">Descrizione</label>
              <textarea id="descrizione" v-model="corso.descrizione" class="form-control" rows="3"></textarea>
            </div>
            <div class="row g-3 mb-3">
              <div class="col-sm-8">
                <label for="categoria" class="form-label">Categoria</label>
                <select id="categoria" v-model="corso.categoriaId" class="form-select" required>
                  <option value="" disabled>Scegli una categoria</option>
                  <option v-for="categoria in categorie" :key="categoria.id" :value="categoria.id">{{ categoria.nome }}</option>
                </select>
              </div>
              <div class="col-sm-4">
                <label for="durata" class="form-label">Durata (ore)</label>
                <input id="durata" v-model="corso.durataOre" type="number" class="form-control" min="1" max="1000" step="1" required>
              </div>
            </div>
            <div class="form-check form-switch mb-4">
              <input id="obbligatorio" v-model="corso.obbligatorio" class="form-check-input" type="checkbox" role="switch">
              <label for="obbligatorio" class="form-check-label">Corso obbligatorio</label>
            </div>

            <div v-if="errore" class="alert alert-danger py-2" role="alert">
              <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errore }}
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary" :disabled="inInvio">
                <span v-if="inInvio" class="spinner-border spinner-border-sm me-2"></span>Salva
              </button>
              <RouterLink to="/corsi" class="btn btn-outline-secondary">Annulla</RouterLink>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
