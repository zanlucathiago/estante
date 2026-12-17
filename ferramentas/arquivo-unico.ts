export interface PartesDoApp { html: string; js: string; css: string }

/**
 * Embute JS e CSS no HTML, para o app abrir no celular sem servidor nem internet.
 * Ex.: `juntarEmUmArquivo({ html, js, css })`.
 */
export function juntarEmUmArquivo({ html, js, css }: PartesDoApp): string {
  // "</script" dentro do código fecharia a etiqueta antes da hora.
  const codigo = js.replace(/<\/(script)/gi, "<\\/$1");
  const semLigacoes = html
    .replace(/<script\b[^>]*\bsrc=[^>]*><\/script>/g, "")
    .replace(/<link\b[^>]*rel="(?:stylesheet|modulepreload)"[^>]*>/g, "");
  // Troca por função: em texto, "$&" no código seria interpretado por replace().
  const pronto = semLigacoes
    .replace("</head>", () => `<style>${css}</style></head>`)
    .replace("</body>", () => `<script type="module">${codigo}</script></body>`);
  if (!pronto.includes("<style>") || !pronto.includes('<script type="module">')) {
    throw new Error(`HTML sem </head> ou </body>; esperado um documento completo, recebido: ${html.slice(0, 80)}`);
  }
  return pronto;
}

export type FormatoDoPdf = "celular" | "a4";

const ESTILOS_DO_PDF: Readonly<Record<FormatoDoPdf, string>> = {
  // Um momento por página: no celular, virar página é o "próximo canto".
  celular: "@page{size:100mm 170mm;margin:7mm}@media print{.momento{border:0;margin:0}.momento~.momento{break-before:page}h1{font-size:1.2em;margin:0}}",
  // No papel, cantos seguidos economizam folha. Quebra só entre estrofes, e o
  // título nunca fica sozinho no pé da página.
  a4: "@page{size:A4;margin:14mm 16mm}@media print{body{font-size:13pt}.momento{margin-top:14px}h1{margin:0 0 4px}.momento h3,.momento .nota,.folha h2,.folha .detalhe{break-after:avoid}}",
};

/** Ajusta a página ao formato do PDF. Ex.: `paraPdf(html, "a4")`. */
export function paraPdf(html: string, formato: FormatoDoPdf): string {
  return html.replace("</head>", () => `<style>${ESTILOS_DO_PDF[formato]}</style></head>`);
}

/** Missa datada mais recente da pasta. Ex.: `missaMaisRecente(["2026-12-19-x.json"])` → `"2026-12-19-x"`. */
export function missaMaisRecente(arquivos: readonly string[]): string {
  const datadas = arquivos.filter((nome) => /^\d{4}-\d{2}-\d{2}.*\.json$/.test(nome)).sort();
  const ultima = datadas.at(-1);
  if (!ultima) throw new Error(`Nenhuma missa AAAA-MM-DD-nome.json em: ${arquivos.join(", ") || "(vazio)"}`);
  return ultima.replace(/\.json$/, "");
}
