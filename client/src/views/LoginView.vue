<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { apiPost } from "../api.js";
import { salvaSessione } from "../sessione.js";

const router = useRouter();
const email = ref("");
const password = ref("");
const errore = ref("");
const inInvio = ref(false);

async function accedi() {
    errore.value = "";
    inInvio.value = true;
    try {
        const risposta = await apiPost("/utenti/login", {
            email: email.value,
            password: password.value,
        });
        salvaSessione(risposta.token, risposta.utente);
        router.push("/");
    } catch (err) {
        errore.value = err.message;
    }
    inInvio.value = false;
}
</script>

<template>
    <div class="row justify-content-center mt-4">
        <div class="col-md-6 col-lg-5">
            <div class="card shadow-sm">
                <div class="card-body p-4">
                    <h1 class="h3 mb-1">
                        <i
                            class="bi bi-box-arrow-in-right me-2 text-primary"
                        ></i
                        >Accedi
                    </h1>
                    <p class="text-body-secondary mb-4">
                        Piattaforma dei percorsi formativi interni
                    </p>

                    <form @submit.prevent="accedi">
                        <div class="mb-3">
                            <label for="email" class="form-label">Email</label>
                            <input
                                id="email"
                                v-model="email"
                                type="email"
                                class="form-control"
                                required
                                autocomplete="username"
                            />
                        </div>
                        <div class="mb-3">
                            <label for="password" class="form-label"
                                >Password</label
                            >
                            <input
                                id="password"
                                v-model="password"
                                type="password"
                                class="form-control"
                                required
                                autocomplete="current-password"
                            />
                        </div>

                        <div
                            v-if="errore"
                            class="alert alert-danger py-2"
                            role="alert"
                        >
                            <i class="bi bi-exclamation-triangle-fill me-2"></i
                            >{{ errore }}
                        </div>

                        <button
                            type="submit"
                            class="btn btn-primary w-100"
                            :disabled="inInvio"
                        >
                            <span
                                v-if="inInvio"
                                class="spinner-border spinner-border-sm me-2"
                            ></span
                            >Accedi
                        </button>
                    </form>

                    <p class="mt-3 mb-0 text-center small">
                        Non hai un account?
                        <RouterLink to="/registrati">Registrati</RouterLink>
                    </p>
                </div>
            </div>
        </div>
    </div>
</template>
