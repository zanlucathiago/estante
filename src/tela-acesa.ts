/** Impede a tela de apagar durante a missa; devolve a função que desfaz. */
export function manterTelaAcesa(): () => void {
  let trava: WakeLockSentinel | undefined;
  let ativa = true;
  const pedir = async (): Promise<void> => {
    if (document.visibilityState !== "visible") return;
    // Sem suporte ou com bateria fraca o navegador recusa; tocar continua possível.
    const nova = await navigator.wakeLock?.request("screen").catch(() => undefined);
    if (ativa) trava = nova;
    else void nova?.release();
  };
  // O navegador solta a trava ao trocar de aba, então é preciso pedir de novo.
  document.addEventListener("visibilitychange", pedir);
  void pedir();
  return () => {
    ativa = false;
    document.removeEventListener("visibilitychange", pedir);
    void trava?.release();
  };
}
