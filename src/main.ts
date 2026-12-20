import { montarAcervo } from "./acervo";
import { App } from "./app";
import { abrirArmazem, Preferencias } from "./preferencias";
import { Roteiros } from "./roteiros";
import { MicrofoneDoNavegador } from "./tela-afinador";
import { TocadorWebAudio } from "./tocador";

const cantos = import.meta.glob<string>("../acervo/**/*.cho", { query: "?raw", import: "default", eager: true });
const missas = import.meta.glob<string>(["../missas/*.json", "../missas/privado/*.json"], { query: "?raw", import: "default", eager: true });
// Áudio, partitura e imagem ao lado dos .cho: {meta: audio n082.mp3} acha pelo nome do arquivo.
const arquivos = import.meta.glob<string>("../acervo/**/*.{mp3,m4a,ogg,wav,pdf,png,jpg,jpeg,webp}", { query: "?url", import: "default", eager: true });
const anexos = new Map(Object.entries(arquivos).map(([caminho, url]) => [caminho.split("/").pop() ?? caminho, url]));

// O app Android se identifica no navegador embutido; lá não há impressão.
if (navigator.userAgent.includes("EstanteAndroid")) document.documentElement.classList.add("app-android");

// Só em site publicado: em arquivo local ou no app Android não há service worker.
if (location.protocol === "https:" && "serviceWorker" in navigator) void navigator.serviceWorker.register("sw.js");

const raiz = document.getElementById("app");
if (!raiz) throw new Error('Elemento "#app" ausente em index.html.');
const armazem = abrirArmazem(() => localStorage);
const tocador = new TocadorWebAudio(() => new AudioContext());
new App(raiz, {
  acervo: montarAcervo(cantos, missas),
  prefs: new Preferencias(armazem),
  tocador,
  roteiros: new Roteiros(armazem),
  anexos,
  armazem,
  microfone: new MicrofoneDoNavegador(),
}).iniciar();
