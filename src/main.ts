import { montarAcervo } from "./acervo";
import { App } from "./app";
import { abrirArmazem, Preferencias } from "./preferencias";
import { TocadorWebAudio } from "./tocador";

const cantos = import.meta.glob<string>("../acervo/*/*.cho", { query: "?raw", import: "default", eager: true });
const missas = import.meta.glob<string>(["../missas/*.json", "../missas/privado/*.json"], { query: "?raw", import: "default", eager: true });

// O app Android se identifica no navegador embutido; lá não há impressão.
if (navigator.userAgent.includes("EstanteAndroid")) document.documentElement.classList.add("app-android");

// Só em site publicado: em arquivo local ou no app Android não há service worker.
if (location.protocol === "https:" && "serviceWorker" in navigator) void navigator.serviceWorker.register("sw.js");

const raiz = document.getElementById("app");
if (!raiz) throw new Error('Elemento "#app" ausente em index.html.');
const tocador = new TocadorWebAudio(() => new AudioContext());
new App(raiz, montarAcervo(cantos, missas), new Preferencias(abrirArmazem(() => localStorage)), tocador).iniciar();
