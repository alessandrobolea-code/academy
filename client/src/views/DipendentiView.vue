<script setup>
import { ref, onMounted } from 'vue';
import { apiGet } from '../api.js';

const dipendenti = ref([]);
const caricamento = ref(true);
const errore = ref('');

async function caricaDipendenti() {
  try {
    dipendenti.value = await apiGet('/utenti/dipendenti');
  } catch (err) {
    errore.value = err.message;
  }
  caricamento.value = false;
}

onMounted(caricaDipendenti);
</script>

<template>
  <h1 class="h3 mb-4"><i class="bi bi-people me-2 text-primary"></i>Dipendenti</h1>
  <div v-if="errore" class="alert alert-danger" role="alert">{{ errore }}</div>

  <div class="card shadow-sm">
    <div v-if="caricamento" class="card-body text-center"><div class="spinner-border text-primary"></div></div>
    <div v-else class="table-responsive">
      <table class="table table-striped table-hover mb-0">
        <thead class="table-light">
          <tr>
            <th>Cognome</th>
            <th>Nome</th>
            <th>Email</th>
            <th class="text-end"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="dipendente in dipendenti" :key="dipendente.id">
            <td class="fw-semibold">{{ dipendente.cognome }}</td>
            <td>{{ dipendente.nome }}</td>
            <td>{{ dipendente.email }}</td>
            <td class="text-end">
              <RouterLink :to="'/assegnazioni?dipendenteId=' + dipendente.id" class="btn btn-sm btn-outline-primary">
                <i class="bi bi-list-check me-1"></i>Vedi assegnazioni
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
