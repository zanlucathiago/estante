/**
 * Afinador: acha a frequência tocada no microfone e a corda mais próxima.
 *
 * Método: autocorrelação normalizada (função de diferença do YIN, de
 * Cheveigné e Kawahara, 2002, https://doi.org/10.1121/1.1458024), com limiar
 * absoluto e interpolação parabólica. Funciona sem internet e sem biblioteca.
 */

export interface Afinacao { nome: string; cordas: readonly number[] }

/** Afinações padrão, da corda mais grave à mais aguda, em MIDI (60 = dó central). */
export const AFINACOES: Readonly<Record<string, Afinacao>> = {
  violao: { nome: "Violão (Mi Lá Ré Sol Si Mi)", cordas: [40, 45, 50, 55, 59, 64] },
  baixo4: { nome: "Baixo 4 cordas (Mi Lá Ré Sol)", cordas: [28, 33, 38, 43] },
  baixo5: { nome: "Baixo 5 cordas (Si Mi Lá Ré Sol)", cordas: [23, 28, 33, 38, 43] },
  cavaquinho: { nome: "Cavaquinho (Ré Sol Si Ré)", cordas: [62, 67, 71, 74] },
  ukulele: { nome: "Ukulele (Sol Dó Mi Lá)", cordas: [67, 60, 64, 69] },
};

const NOMES = ["Dó", "Dó♯", "Ré", "Ré♯", "Mi", "Fá", "Fá♯", "Sol", "Sol♯", "Lá", "Lá♯", "Si"];
const CIFRAS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const LIMIAR = 0.15;

/** Nome em português com oitava. Ex.: `nomeDaNota(40)` → `"Mi 2"`. */
export function nomeDaNota(midi: number): string {
  return `${NOMES[((midi % 12) + 12) % 12] ?? ""} ${Math.floor(midi / 12) - 1}`;
}

/** Cifra com oitava. Ex.: `cifraDaNota(40)` → `"E2"`. */
export function cifraDaNota(midi: number): string {
  return `${CIFRAS[((midi % 12) + 12) % 12] ?? ""}${Math.floor(midi / 12) - 1}`;
}

/** MIDI fracionário de uma frequência. Ex.: `midiDe(440)` → `69`. */
export function midiDe(frequencia: number): number {
  return 69 + 12 * Math.log2(frequencia / 440);
}

/** Função de diferença acumulada normalizada do YIN para cada atraso. */
function diferencaNormalizada(amostras: Float32Array, maximo: number): Float32Array {
  const d = new Float32Array(maximo);
  d[0] = 1;
  let soma = 0;
  const janela = amostras.length - maximo;
  for (let atraso = 1; atraso < maximo; atraso++) {
    let total = 0;
    for (let i = 0; i < janela; i++) {
      const delta = (amostras[i] ?? 0) - (amostras[i + atraso] ?? 0);
      total += delta * delta;
    }
    soma += total;
    d[atraso] = soma ? (total * atraso) / soma : 1;
  }
  return d;
}

function primeiroVale(d: Float32Array, minimo: number): number {
  for (let atraso = minimo; atraso < d.length - 1; atraso++) {
    if ((d[atraso] ?? 1) >= LIMIAR) continue;
    while (atraso + 1 < d.length && (d[atraso + 1] ?? 1) < (d[atraso] ?? 1)) atraso++;
    return atraso;
  }
  return -1;
}

/** Ajusta o vale entre amostras vizinhas: dá precisão de centésimos. */
function refinar(d: Float32Array, atraso: number): number {
  const [a, b, c] = [d[atraso - 1] ?? 0, d[atraso] ?? 0, d[atraso + 1] ?? 0];
  const curva = a - 2 * b + c;
  return curva ? atraso + (a - c) / (2 * curva) : atraso;
}

function volume(amostras: Float32Array): number {
  let soma = 0;
  for (const valor of amostras) soma += valor * valor;
  return Math.sqrt(soma / amostras.length);
}

/**
 * Frequência fundamental em Hz, ou `null` em silêncio ou ruído. Procura entre
 * 30 Hz (abaixo do Si grave do baixo de 5 cordas) e 1000 Hz.
 * Ex.: `detectarFrequencia(amostras, 48000)` → `82.4`.
 */
export function detectarFrequencia(amostras: Float32Array, taxa: number): number | null {
  if (volume(amostras) < 0.01) return null;
  const maximo = Math.min(Math.floor(taxa / 30), Math.floor(amostras.length / 2));
  const d = diferencaNormalizada(amostras, maximo);
  const vale = primeiroVale(d, Math.floor(taxa / 1000));
  return vale > 0 ? taxa / refinar(d, vale) : null;
}

export interface Leitura { corda: number; desvio: number; frequencia: number }

/**
 * Corda mais próxima e quanto falta, em centésimos de semitom (negativo =
 * abaixo, aperte a tarraxa). Ex.: `lerAfinacao(82.41, [40, 45])` → corda 40, desvio ≈ 0.
 */
export function lerAfinacao(frequencia: number, cordas: readonly number[]): Leitura {
  const tocada = midiDe(frequencia);
  const corda = cordas.reduce((melhor, atual) => (Math.abs(atual - tocada) < Math.abs(melhor - tocada) ? atual : melhor), cordas[0] ?? 69);
  return { corda, desvio: Math.round((tocada - corda) * 100), frequencia };
}
