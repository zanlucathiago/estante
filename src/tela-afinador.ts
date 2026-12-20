import { AFINACOES, cifraDaNota, detectarFrequencia, lerAfinacao, nomeDaNota, type Leitura } from "./afinador";
import { botao, el, seletor } from "./dom";
import type { Armazem } from "./preferencias";
import type { Tocador } from "./tocador";

/** Microfone e análise; injetável para testar a tela sem áudio real. */
export interface Microfone {
  abrir(): Promise<{ ler: () => Float32Array; taxa: number; fechar: () => void }>;
}

/** Microfone do navegador. Pede permissão; sem HTTPS ou localhost o navegador recusa. */
export class MicrofoneDoNavegador implements Microfone {
  async abrir(): Promise<{ ler: () => Float32Array; taxa: number; fechar: () => void }> {
    // Sem cancelamento de eco e de ruído: eles distorcem o som do instrumento.
    const fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const contexto = new AudioContext();
    const analisador = contexto.createAnalyser();
    // 4096 amostras cobrem dois ciclos do Si grave (31 Hz) a 48 kHz.
    analisador.fftSize = 4096;
    contexto.createMediaStreamSource(fluxo).connect(analisador);
    const amostras = new Float32Array(analisador.fftSize);
    return {
      taxa: contexto.sampleRate,
      ler: () => { analisador.getFloatTimeDomainData(amostras); return amostras; },
      fechar: () => { fluxo.getTracks().forEach((faixa) => faixa.stop()); void contexto.close(); },
    };
  }
}

const AFINADO = 5;

function textoDoDesvio({ desvio }: Leitura): string {
  if (Math.abs(desvio) <= AFINADO) return "Afinado";
  return desvio < 0 ? `${-desvio} ¢ abaixo: aperte` : `${desvio} ¢ acima: afrouxe`;
}

function desenharCordas(cordas: readonly number[], tocador: Tocador): HTMLElement {
  const botoes = cordas.map((midi) => {
    const b = botao(cifraDaNota(midi), () => tocador.tocar([midi]), `Ouvir ${nomeDaNota(midi)}`);
    b.dataset["midi"] = String(midi);
    return b;
  });
  return el("div", "cordas", ...botoes);
}

/** Atualiza o mostrador: corda, ponteiro e cor. */
function mostrar(painel: HTMLElement, leitura: Leitura | null): void {
  const nota = painel.querySelector(".afinador-nota");
  const estado = painel.querySelector(".afinador-estado");
  const ponteiro = painel.querySelector<HTMLElement>(".ponteiro");
  painel.querySelectorAll<HTMLElement>(".cordas button").forEach((b) => b.classList.toggle("ativa", b.dataset["midi"] === String(leitura?.corda)));
  if (!nota || !estado || !ponteiro) return;
  if (!leitura) { estado.textContent = "Toque uma corda solta"; painel.dataset["estado"] = "ouvindo"; return; }
  nota.textContent = cifraDaNota(leitura.corda);
  estado.textContent = `${textoDoDesvio(leitura)} · ${leitura.frequencia.toFixed(1)} Hz`;
  const limitado = Math.max(-50, Math.min(50, leitura.desvio));
  ponteiro.style.setProperty("--desvio", String(limitado / 50));
  painel.dataset["estado"] = Math.abs(leitura.desvio) <= AFINADO ? "afinado" : "desafinado";
}

/** Escuta enquanto a tela está aberta; devolve a função que para. */
function escutar(painel: HTMLElement, microfone: Microfone, cordas: () => readonly number[]): () => void {
  let ativo = true;
  let fechar = (): void => {};
  let ultima: Leitura | null = null;
  let silencio = 0;
  const ciclo = (ler: () => Float32Array, taxa: number): void => {
    if (!ativo) return;
    const hz = detectarFrequencia(ler(), taxa);
    // Segura a última leitura por ~2 s: a corda perde volume e o ponteiro não some na hora.
    if (hz) { ultima = lerAfinacao(hz, cordas()); silencio = 0; } else if (++silencio > 30) ultima = null;
    mostrar(painel, ultima);
    // ~16 leituras por segundo bastam ao olho e poupam a bateria.
    setTimeout(() => ciclo(ler, taxa), 60);
  };
  microfone.abrir().then((entrada) => {
    fechar = entrada.fechar;
    if (!ativo) return fechar();
    ciclo(entrada.ler, entrada.taxa);
  }).catch((erro: unknown) => {
    const estado = painel.querySelector(".afinador-estado");
    if (estado) estado.textContent = `Sem microfone: ${String(erro)}. Permita o acesso ao microfone e recarregue.`;
    painel.dataset["estado"] = "erro";
  });
  return () => { ativo = false; fechar(); };
}

/**
 * Tela do afinador. Ex.: `telaAfinador(armazem, tocador, new MicrofoneDoNavegador())`.
 * Devolve a tela e a função que desliga o microfone ao sair.
 */
export function telaAfinador(armazem: Armazem, tocador: Tocador, microfone: Microfone): { tela: HTMLElement; encerrar: () => void } {
  const escolhida = (): string => armazem.getItem("afinacao") ?? "violao";
  const cordas = (): readonly number[] => AFINACOES[escolhida()]?.cordas ?? [];
  const painel = el("section", "afinador",
    el("p", "afinador-nota", "–"),
    el("div", "mostrador", el("span", "ponteiro"), el("span", "centro")),
    el("p", "afinador-estado", "Ligando o microfone…"));
  const areaCordas = el("div", "", desenharCordas(cordas(), tocador));
  const instrumento = seletor("Instrumento", Object.entries(AFINACOES).map(([chave, { nome }]) => [chave, nome] as const), escolhida(), (valor) => {
    armazem.setItem("afinacao", valor);
    areaCordas.replaceChildren(desenharCordas(cordas(), tocador));
  });
  const encerrar = escutar(painel, microfone, cordas);
  const tela = el("main", "pagina",
    el("header", "cabecalho-tela", el("h1", "", "Afinador"), el("p", "detalhe", "Toque uma corda solta perto do microfone. Lá = 440 Hz.")),
    instrumento, painel,
    el("h2", "", "Notas de referência"),
    el("p", "detalhe", "Toque para ouvir cada corda. As do baixo são graves: no alto-falante do celular podem quase não soar; use fone."),
    areaCordas);
  return { tela, encerrar };
}
