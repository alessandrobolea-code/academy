<script setup>
import { ref, reactive, onMounted } from 'vue';
import { apiGet } from '../api.js';
import {
  formattaMese,
  formattaMeseBreve,
  formattaPercentuale,
  calcolaPercentuale,
  oggi,
} from '../formatta.js';

const righe = ref([]);
const gruppi = ref([]);
const categorie = ref([]);
const dipendenti = ref([]);
const filtri = reactive({ da: '', a: '', categoria: '', dipendenteId: '' });
const totali = reactive({ assegnati: 0, completati: 0 });
const caricamento = ref(true);
const errore = ref('');
const meseCorrente = oggi().substring(0, 7);

function raggruppaPerMese(righeApi) {
  const risultato = [];
  let gruppoCorrente = null;

  for (const riga of righeApi) {
    if (gruppoCorrente === null || gruppoCorrente.mese !== riga.mese) {
      gruppoCorrente = { mese: riga.mese, assegnati: 0, completati: 0, categorie: [] };
      risultato.push(gruppoCorrente);
    }
    gruppoCorrente.categorie.push(riga);
    gruppoCorrente.assegnati = gruppoCorrente.assegnati + riga.numeroAssegnazioni;
    gruppoCorrente.completati = gruppoCorrente.completati + riga.numeroCompletamenti;
  }

  return risultato;
}

function calcolaTotali() {
  totali.assegnati = 0;
  totali.completati = 0;
  for (const riga of righe.value) {
    totali.assegnati = totali.assegnati + riga.numeroAssegnazioni;
    totali.completati = totali.completati + riga.numeroCompletamenti;
  }
}

async function caricaStatistiche() {
  errore.value = '';
  caricamento.value = true;
  try {
    righe.value = await apiGet('/statistiche/academy', filtri);
    gruppi.value = raggruppaPerMese(righe.value);
    calcolaTotali();
  } catch (err) {
    errore.value = err.message;
  }
  caricamento.value = false;
}

async function caricaElenchi() {
  try {
    categorie.value = await apiGet('/categorie');
    dipendenti.value = await apiGet('/utenti/dipendenti');
  } catch (err) {
    errore.value = err.message;
  }
}

function azzeraFiltri() {
  filtri.da = '';
  filtri.a = '';
  filtri.categoria = '';
  filtri.dipendenteId = '';
  caricaStatistiche();
}

function esportaCsv() {
  const linee = ['Mese;Categoria;Assegnati;Completati;Percentuale completamento'];
  for (const riga of righe.value) {
    const percentuale = riga.percentualeCompletamento.toFixed(2).replace('.', ',');
    linee.push(riga.mese + ';' + riga.categoria + ';' + riga.numeroAssegnazioni + ';'
      + riga.numeroCompletamenti + ';' + percentuale);
  }
  const percentualeTotale = calcolaPercentuale(totali.completati, totali.assegnati).toFixed(2).replace('.', ',');
  linee.push('Totale;;' + totali.assegnati + ';' + totali.completati + ';' + percentualeTotale);

  const file = new Blob([linee.join('\n')], { type: 'text/csv;charset=utf-8' });
  const collegamento = document.createElement('a');
  collegamento.href = URL.createObjectURL(file);
  collegamento.download = 'statistiche-academy.csv';
  collegamento.click();
  URL.revokeObjectURL(collegamento.href);
}

onMounted(function () {
  caricaElenchi();
  caricaStatistiche();
});
</script>

<template>
  <h1 class="h3 mb-4"><i class="bi bi-bar-chart-line me-2 text-primary"></i>Statistiche della formazione</h1>

  <div class="card shadow-sm mb-4">
    <div class="card-body">
      <form class="row g-3 align-items-end" @submit.prevent="caricaStatistiche">
        <div class="col-md-2">
          <label for="da" class="form-label">Da mese</label>
          <input id="da" v-model="filtri.da" type="month" class="form-control">
        </div>
        <div class="col-md-2">
          <label for="a" class="form-label">A mese</label>
          <input id="a" v-model="filtri.a" type="month" class="form-control" :min="filtri.da">
        </div>
        <div class="col-md-3">
          <label for="categoria" class="form-label">Categoria</label>
          <select id="categoria" v-model="filtri.categoria" class="form-select">
            <option value="">Tutte</option>
            <option v-for="categoria in categorie" :key="categoria.id" :value="categoria.nome">{{ categoria.nome }}</option>
          </select>
        </div>
        <div class="col-md-3">
          <label for="dipendente" class="form-label">Dipendente</label>
          <select id="dipendente" v-model="filtri.dipendenteId" class="form-select">
            <option value="">Tutti</option>
            <option v-for="dipendente in dipendenti" :key="dipendente.id" :value="dipendente.id">
              {{ dipendente.cognome }} {{ dipendente.nome }}
            </option>
          </select>
        </div>
        <div class="col-md-2 d-flex gap-2">
          <button type="submit" class="btn btn-primary flex-fill">Applica filtri</button>
          <button type="button" class="btn btn-outline-secondary" @click="azzeraFiltri">Azzera</button>
        </div>
      </form>
    </div>
  </div>

  <div v-if="errore" class="alert alert-danger" role="alert">{{ errore }}</div>
  <div v-if="caricamento" class="text-center my-5"><div class="spinner-border text-primary"></div></div>

  <template v-else>
    <div class="row g-3 mb-4">
      <div class="col-md-4">
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <div class="text-body-secondary small"><i class="bi bi-journal-plus me-1"></i>Corsi assegnati</div>
            <div class="display-6 fw-bold">{{ totali.assegnati }}</div>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <div class="text-body-secondary small"><i class="bi bi-check2-circle me-1"></i>Corsi completati</div>
            <div class="display-6 fw-bold text-success">{{ totali.completati }}</div>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <div class="text-body-secondary small"><i class="bi bi-graph-up-arrow me-1"></i>Percentuale di completamento</div>
            <div class="display-6 fw-bold text-primary">
              {{ formattaPercentuale(calcolaPercentuale(totali.completati, totali.assegnati)) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card shadow-sm">
      <div class="card-header bg-white d-flex justify-content-between align-items-center">
        <span class="fw-semibold">Dettaglio per mese e categoria</span>
        <button class="btn btn-sm btn-outline-success" :disabled="righe.length === 0" @click="esportaCsv">
          <i class="bi bi-filetype-csv me-1"></i>Esporta CSV
        </button>
      </div>

      <div v-if="righe.length === 0" class="card-body text-body-secondary">Nessun dato per i filtri scelti.</div>
      <div v-else class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light">
            <tr>
              <th>Mese</th>
              <th>Categoria</th>
              <th class="text-end">Assegnati</th>
              <th class="text-end">Completati</th>
              <th style="width: 30%">% completamento</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="gruppo in gruppi" :key="gruppo.mese">
              <tr class="table-secondary fw-bold">
                <td>{{ formattaMese(gruppo.mese) }}</td>
                <td>Tutte</td>
                <td class="text-end">{{ gruppo.assegnati }}</td>
                <td class="text-end">{{ gruppo.completati }}</td>
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <div class="progress flex-fill" style="height: 0.6rem">
                      <div class="progress-bar" :style="'width: ' + calcolaPercentuale(gruppo.completati, gruppo.assegnati) + '%'"></div>
                    </div>
                    <span class="text-nowrap">{{ formattaPercentuale(calcolaPercentuale(gruppo.completati, gruppo.assegnati)) }}</span>
                  </div>
                </td>
              </tr>
              <tr v-for="riga in gruppo.categorie" :key="riga.mese + riga.categoria">
                <td class="text-body-secondary ps-4">{{ formattaMeseBreve(riga.mese) }}</td>
                <td>{{ riga.categoria }}</td>
                <td class="text-end">{{ riga.numeroAssegnazioni }}</td>
                <td class="text-end">{{ riga.numeroCompletamenti }}</td>
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <div class="progress flex-fill" style="height: 0.6rem">
                      <div class="progress-bar bg-success" :style="'width: ' + riga.percentualeCompletamento + '%'"></div>
                    </div>
                    <span class="text-nowrap">{{ formattaPercentuale(riga.percentualeCompletamento) }}</span>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
          <tfoot>
            <tr class="table-dark fw-bold">
              <td>Totale</td>
              <td></td>
              <td class="text-end">{{ totali.assegnati }}</td>
              <td class="text-end">{{ totali.completati }}</td>
              <td>
                <div class="d-flex align-items-center gap-2">
                  <div class="progress flex-fill" style="height: 0.6rem">
                    <div class="progress-bar bg-info" :style="'width: ' + calcolaPercentuale(totali.completati, totali.assegnati) + '%'"></div>
                  </div>
                  <span class="text-nowrap">{{ formattaPercentuale(calcolaPercentuale(totali.completati, totali.assegnati)) }}</span>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>

    <p class="small text-body-secondary mt-2">
      <i class="bi bi-info-circle me-1"></i>Le assegnazioni annullate sono escluse dal calcolo.
      Conta il mese di assegnazione. {{ formattaMese(meseCorrente) }} è il mese in corso.
    </p>
  </template>
</template>
