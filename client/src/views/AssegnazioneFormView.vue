<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { apiGet, apiPost, apiPut } from '../api.js';
import { mostraAvviso } from '../avviso.js';
import { oggi } from '../formatta.js';

const route = useRoute();
const router = useRouter();
const assegnazioneId = route.params.id;

const assegnazione = reactive({ dipendenteId: '', corsoId: '', dataAssegnazione: oggi(), dataScadenza: '' });
const dipendenti = ref([]);
const corsiDisponibili = ref([]);
const errore = ref('');
const inInvio = ref(false);

async function caricaDati() {
  try {
    dipendenti.value = await apiGet('/utenti/dipendenti');
    const corsiAttivi = await apiGet('/corsi', { attivo: 'true' });
    corsiDisponibili.value = corsiAttivi;

    if (assegnazioneId) {
      const esistente = await apiGet('/assegnazioni/' + assegnazioneId);
      assegnazione.dipendenteId = esistente.dipendente.id;
      assegnazione.corsoId = esistente.corso.id;
      assegnazione.dataAssegnazione = esistente.dataAssegnazione;
      assegnazione.dataScadenza = esistente.dataScadenza;

      let corsoGiaInElenco = false;
      for (const corso of corsiAttivi) {
        if (corso.id === esistente.corso.id) {
          corsoGiaInElenco = true;
        }
      }
      if (!corsoGiaInElenco) {
        corsiDisponibili.value.push({ id: esistente.corso.id, titolo: esistente.corso.titolo + ' (non attivo)' });
      }
    }
  } catch (err) {
    errore.value = err.message;
  }
}

async function salva() {
  errore.value = '';
  inInvio.value = true;

  const dati = {
    dipendenteId: Number(assegnazione.dipendenteId),
    corsoId: Number(assegnazione.corsoId),
    dataAssegnazione: assegnazione.dataAssegnazione,
    dataScadenza: assegnazione.dataScadenza,
  };

  try {
    if (assegnazioneId) {
      await apiPut('/assegnazioni/' + assegnazioneId, dati);
      mostraAvviso('Assegnazione modificata');
    } else {
      await apiPost('/assegnazioni', dati);
      mostraAvviso('Corso assegnato');
    }
    router.push('/assegnazioni');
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
          <h1 v-if="assegnazioneId" class="h4 mb-4"><i class="bi bi-pencil me-2 text-primary"></i>Modifica assegnazione</h1>
          <h1 v-else class="h4 mb-4"><i class="bi bi-person-plus me-2 text-primary"></i>Assegna un corso</h1>

          <form @submit.prevent="salva">
            <div class="mb-3">
              <label for="dipendente" class="form-label">Dipendente</label>
              <select id="dipendente" v-model="assegnazione.dipendenteId" class="form-select" required>
                <option value="" disabled>Scegli un dipendente</option>
                <option v-for="dipendente in dipendenti" :key="dipendente.id" :value="dipendente.id">
                  {{ dipendente.cognome }} {{ dipendente.nome }}
                </option>
              </select>
            </div>
            <div class="mb-3">
              <label for="corso" class="form-label">Corso</label>
              <select id="corso" v-model="assegnazione.corsoId" class="form-select" required>
                <option value="" disabled>Scegli un corso</option>
                <option v-for="corso in corsiDisponibili" :key="corso.id" :value="corso.id">{{ corso.titolo }}</option>
              </select>
              <div class="form-text">Sono elencati solo i corsi attivi.</div>
            </div>
            <div class="row g-3 mb-4">
              <div class="col-sm-6">
                <label for="dataAssegnazione" class="form-label">Data di assegnazione</label>
                <input id="dataAssegnazione" v-model="assegnazione.dataAssegnazione" type="date" class="form-control" required>
              </div>
              <div class="col-sm-6">
                <label for="dataScadenza" class="form-label">Data di scadenza</label>
                <input id="dataScadenza" v-model="assegnazione.dataScadenza" type="date" class="form-control" :min="assegnazione.dataAssegnazione" required>
              </div>
            </div>

            <div v-if="errore" class="alert alert-danger py-2" role="alert">
              <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errore }}
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary" :disabled="inInvio">
                <span v-if="inInvio" class="spinner-border spinner-border-sm me-2"></span>Salva
              </button>
              <RouterLink to="/assegnazioni" class="btn btn-outline-secondary">Annulla</RouterLink>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
