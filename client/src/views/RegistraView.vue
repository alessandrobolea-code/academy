<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { apiPost } from '../api.js';
import { salvaSessione } from '../sessione.js';

const router = useRouter();
const dati = reactive({ nome: '', cognome: '', email: '', password: '', ruolo: 'Dipendente' });
const errore = ref('');
const inInvio = ref(false);

async function registrati() {
  errore.value = '';
  inInvio.value = true;
  try {
    await apiPost('/utenti/register', dati);
    const risposta = await apiPost('/utenti/login', { email: dati.email, password: dati.password });
    salvaSessione(risposta.token, risposta.utente);
    router.push('/');
  } catch (err) {
    errore.value = err.message;
  }
  inInvio.value = false;
}
</script>

<template>
  <div class="row justify-content-center mt-4">
    <div class="col-md-8 col-lg-6">
      <div class="card shadow-sm">
        <div class="card-body p-4">
          <h1 class="h3 mb-1"><i class="bi bi-person-plus me-2 text-primary"></i>Registrati</h1>
          <p class="text-body-secondary mb-4">
            Crea un account da dipendente o da referente Academy.
          </p>

          <form @submit.prevent="registrati">
            <div class="row g-3 mb-3">
              <div class="col-sm-6">
                <label for="nome" class="form-label">Nome</label>
                <input id="nome" v-model="dati.nome" class="form-control" required maxlength="50">
              </div>
              <div class="col-sm-6">
                <label for="cognome" class="form-label">Cognome</label>
                <input id="cognome" v-model="dati.cognome" class="form-control" required maxlength="50">
              </div>
            </div>
            <div class="mb-3">
              <label for="email" class="form-label">Email</label>
              <input id="email" v-model="dati.email" type="email" class="form-control" required maxlength="100">
            </div>
            <div class="mb-3">
              <label for="password" class="form-label">Password</label>
              <input id="password" v-model="dati.password" type="password" class="form-control" required minlength="8">
              <div class="form-text">Almeno 8 caratteri.</div>
            </div>
            <div class="mb-3">
              <label for="ruolo" class="form-label">Ruolo</label>
              <select id="ruolo" v-model="dati.ruolo" class="form-select" required>
                <option value="Dipendente">Dipendente</option>
                <option value="Referente">Referente Academy</option>
              </select>
            </div>

            <div v-if="errore" class="alert alert-danger py-2" role="alert">
              <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errore }}
            </div>

            <button type="submit" class="btn btn-primary w-100" :disabled="inInvio">
              <span v-if="inInvio" class="spinner-border spinner-border-sm me-2"></span>Registrati
            </button>
          </form>

          <p class="mt-3 mb-0 text-center small">
            Hai già un account? <RouterLink to="/login">Accedi</RouterLink>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
