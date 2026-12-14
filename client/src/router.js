import { createRouter, createWebHistory } from 'vue-router';
import { sessione } from './sessione.js';
import LoginView from './views/LoginView.vue';
import RegistraView from './views/RegistraView.vue';
import DashboardView from './views/DashboardView.vue';
import MieiCorsiView from './views/MieiCorsiView.vue';
import DettaglioAssegnazioneView from './views/DettaglioAssegnazioneView.vue';
import CorsiView from './views/CorsiView.vue';
import CorsoFormView from './views/CorsoFormView.vue';
import AssegnazioniView from './views/AssegnazioniView.vue';
import AssegnazioneFormView from './views/AssegnazioneFormView.vue';
import DipendentiView from './views/DipendentiView.vue';
import StatisticheView from './views/StatisticheView.vue';

const rotte = [
  { path: '/login', component: LoginView, meta: { pubblica: true } },
  { path: '/registrati', component: RegistraView, meta: { pubblica: true } },
  { path: '/', component: DashboardView },
  { path: '/miei-corsi', component: MieiCorsiView, meta: { ruolo: 'Dipendente' } },
  { path: '/assegnazioni/:id', component: DettaglioAssegnazioneView },
  { path: '/corsi', component: CorsiView, meta: { ruolo: 'Referente' } },
  { path: '/corsi/nuovo', component: CorsoFormView, meta: { ruolo: 'Referente' } },
  { path: '/corsi/:id/modifica', component: CorsoFormView, meta: { ruolo: 'Referente' } },
  { path: '/assegnazioni', component: AssegnazioniView, meta: { ruolo: 'Referente' } },
  { path: '/assegnazioni/nuova', component: AssegnazioneFormView, meta: { ruolo: 'Referente' } },
  { path: '/assegnazioni/:id/modifica', component: AssegnazioneFormView, meta: { ruolo: 'Referente' } },
  { path: '/dipendenti', component: DipendentiView, meta: { ruolo: 'Referente' } },
  { path: '/statistiche', component: StatisticheView, meta: { ruolo: 'Referente' } },
  { path: '/:percorso(.*)*', redirect: '/' },
];

const router = createRouter({
  history: createWebHistory(),
  routes: rotte,
});

router.beforeEach(function (destinazione) {
  if (destinazione.meta.pubblica) {
    if (sessione.token) {
      return '/';
    }
    return true;
  }

  if (!sessione.token) {
    return '/login';
  }

  if (destinazione.meta.ruolo && destinazione.meta.ruolo !== sessione.utente.ruolo) {
    return '/';
  }

  return true;
});

export default router;
