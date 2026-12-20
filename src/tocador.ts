export interface Tocador {
  /** Toca os grupos em sequência; as notas de um grupo soam juntas. */
  tocar(...grupos: ReadonlyArray<readonly number[]>): void;
}

/** Nota com tempo próprio, em segundos a partir do início. */
export interface NotaNoTempo { midi: number; inicio: number; duracao: number }

export interface TocadorDeMelodia {
  /** Toca a melodia; chamar de novo recomeça. */
  tocarMelodia(notas: readonly NotaNoTempo[]): void;
  parar(): void;
}

const DURACAO = 1.8;
const INTERVALO = 1.2;
const VOLUME = 0.5;

/** Frequência em Hz, com lá 440. Ex.: `frequencia(69)` → `440`. */
export function frequencia(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Som gerado no aparelho, sem arquivo nem internet. Ex.: `new TocadorWebAudio(() => new AudioContext())`. */
export class TocadorWebAudio implements Tocador, TocadorDeMelodia {
  private contexto: AudioContext | undefined;
  private saida: GainNode | undefined;

  constructor(private readonly criarContexto: () => AudioContext) {}

  tocar(...grupos: ReadonlyArray<readonly number[]>): void {
    const { contexto, saida } = this.novaSaida();
    grupos.forEach((notas, i) => notas.forEach((nota) =>
      this.soar(contexto, saida, nota, { inicio: contexto.currentTime + 0.02 + i * INTERVALO, volume: 1 / Math.max(3, notas.length), duracao: DURACAO })));
  }

  tocarMelodia(notas: readonly NotaNoTempo[]): void {
    const { contexto, saida } = this.novaSaida();
    const agora = contexto.currentTime + 0.05;
    // Um pouco mais curta que o valor escrito: notas repetidas não se fundem.
    notas.forEach(({ midi, inicio, duracao }) =>
      this.soar(contexto, saida, midi, { inicio: agora + inicio, volume: 0.45, duracao: Math.max(0.08, duracao * 0.92) }));
  }

  parar(): void {
    if (this.contexto) this.silenciar(this.contexto);
  }

  private novaSaida(): { contexto: AudioContext; saida: GainNode } {
    // Criado só no toque: o navegador bloqueia som que a pessoa não pediu.
    const contexto = (this.contexto ??= this.criarContexto());
    void contexto.resume();
    this.silenciar(contexto);
    const saida = contexto.createGain();
    saida.gain.value = VOLUME;
    saida.connect(contexto.destination);
    this.saida = saida;
    return { contexto, saida };
  }

  /** Sem isto, acordes tocados em seguida se embolariam. */
  private silenciar(contexto: AudioContext): void {
    this.saida?.gain.setTargetAtTime(0, contexto.currentTime, 0.03);
  }

  private soar(contexto: AudioContext, saida: GainNode, nota: number, { inicio, volume, duracao }: { inicio: number; volume: number; duracao: number }): void {
    const onda = contexto.createOscillator();
    const envelope = contexto.createGain();
    onda.type = "triangle";
    onda.frequency.value = frequencia(nota);
    envelope.gain.setValueAtTime(0.0001, inicio);
    envelope.gain.exponentialRampToValueAtTime(volume, inicio + 0.02);
    envelope.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    onda.connect(envelope).connect(saida);
    onda.start(inicio);
    onda.stop(inicio + duracao);
  }
}
