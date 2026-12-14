<script setup>
import { useRouter } from 'vue-router';
import { sessione, chiudiSessione, isReferente, isDipendente } from './sessione.js';
import { avviso } from './avviso.js';

const router = useRouter();

function esci() {
  chiudiSessione();
  router.push('/login');
}
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-primary mb-4 shadow-sm">
    <div class="container">
      <RouterLink class="navbar-brand fw-semibold" to="/">
        <i class="bi bi-mortarboard-fill me-2"></i>Academy aziendale
      </RouterLink>

      <template v-if="sessione.token">
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu"
          aria-controls="menu" aria-expanded="false" aria-label="Apri il menu">
          <span class="navbar-toggler-icon"></span>
        </button>

        <div id="menu" class="collapse navbar-collapse">
          <ul class="navbar-nav me-auto">
            <li class="nav-item">
              <RouterLink class="nav-link" active-class="active" exact-active-class="active" to="/">
                <i class="bi bi-speedometer2 me-1"></i>Dashboard
              </RouterLink>
            </li>
            <li v-if="isDipendente()" class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/miei-corsi">
                <i class="bi bi-journal-check me-1"></i>I miei corsi
              </RouterLink>
            </li>
            <li v-if="isReferente()" class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/corsi">
                <i class="bi bi-book me-1"></i>Corsi
              </RouterLink>
            </li>
            <li v-if="isReferente()" class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/assegnazioni">
                <i class="bi bi-person-check me-1"></i>Assegnazioni
              </RouterLink>
            </li>
            <li v-if="isReferente()" class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/dipendenti">
                <i class="bi bi-people me-1"></i>Dipendenti
              </RouterLink>
            </li>
            <li v-if="isReferente()" class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/statistiche">
                <i class="bi bi-bar-chart-line me-1"></i>Statistiche
              </RouterLink>
            </li>
          </ul>
          <span class="navbar-text me-3 small">
            <i class="bi bi-person-circle me-1"></i>{{ sessione.utente.email }}
            <span class="badge text-bg-light ms-1">{{ sessione.utente.ruolo }}</span>
          </span>
          <button class="btn btn-outline-light btn-sm" @click="esci">
            <i class="bi bi-box-arrow-right me-1"></i>Esci
          </button>
        </div>
      </template>
    </div>
  </nav>

  <main class="container pb-5">
    <div v-if="avviso" class="alert alert-success d-flex align-items-center" role="status">
      <i class="bi bi-check-circle-fill me-2"></i>{{ avviso }}
    </div>
    <RouterView />
  </main>
</template>

<style>
body {
  background-color: #f4f6f9;
}

.table td,
.table th {
  vertical-align: middle;
}
</style>
