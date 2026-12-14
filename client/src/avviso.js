import { ref } from 'vue';

export const avviso = ref('');

let timer = null;

export function mostraAvviso(testo) {
  avviso.value = testo;
  clearTimeout(timer);
  timer = setTimeout(function () {
    avviso.value = '';
  }, 4000);
}
