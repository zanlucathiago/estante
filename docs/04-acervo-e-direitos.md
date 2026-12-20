# Acervo e direitos autorais

## Formato

Um arquivo `.cho` por canto, em [ChordPro](https://www.chordpro.org/): texto simples com o acorde entre colchetes antes da sílaba.

    {title: Nome do canto}
    {composer: Autor}
    {key: G}
    {meta: momento comunhao}
    {meta: tempo advento}
    {meta: fonte de onde veio}
    {meta: situacao conferir}
    {meta: nota_inicial B3}

    {start_of_chorus}
    [G]Primeira linha do re[D]frão
    {end_of_chorus}

Outros metadados opcionais (podem se repetir):

| Metadado | Exemplo | O que faz |
|---|---|---|
| `audio` | `{meta: audio n082.mp3}` ou URL do YouTube | Player na página do canto. Arquivo fica ao lado do `.cho` |
| `partitura` | `{meta: partitura a041.pdf}` ou imagem | Mostra a partitura (PDF ou imagem) |
| `link` | `{meta: link https://...}` | Página do hinário, da cifra ou do Hinário Virtual |
| `origem` | `{meta: origem Rosangela, equipe}` | Marca o canto como da equipe (filtro "Só da equipe") |
| `rubrica` | `{meta: rubrica Canto de Abertura: 1º e 2º domingos}` | Indicação do hinário |

Melodia em [ABC](https://abcnotation.com/wiki/abc:standard:v2.1), desenhada em partitura e tocada no aparelho (sem internet), no tom escolhido:

    {start_of_abc}
    X:1
    M:4/4
    L:1/8
    K:Em
    E | G B B B A c B A |
    {end_of_abc}

Os `.cho` podem ficar em subpastas (`acervo/privado/equipe/`, `acervo/privado/toledo/`). O nome do arquivo, sem `.cho`, é o identificador usado nos roteiros. Roteiros de exemplo ficam em `missas/`; os da sua paróquia, em `missas/privado/`, fora do git.

## Direitos autorais

Letra, melodia e arranjo são protegidos até 70 anos após a morte do autor, e reproduzir depende de autorização. A lei só libera ao copista **pequenos trechos** para uso privado, e não traz exceção geral para culto ([Lei 9.610/98][lei], arts. 7, 29, 41 e 46). Isto é um resumo, não parecer jurídico.

- `acervo/publico/`: só domínio público ou com licença clara.
- `acervo/privado/`: o resto. O git ignora a pasta, então um push não publica nada dela.
- `npm run build` embute **as duas pastas**. O site público é gerado só pelo GitHub Actions, onde `acervo/privado/` não existe; nunca publique um `dist/` gerado no seu computador.
- `npm run celular` e `npm run android` levam os seus cantos privados para `privado/`, fora do git. Use só no seu aparelho.
- Para uso da equipe, pergunte à paróquia que hinários e licenças ela tem.

## O que já está no acervo privado

| Pasta | Cantos | Origem |
|---|---|---|
| `acervo/privado/equipe/` | 10 | Mensagens da Rosangela (13/12/2026). Originais intocados em `privado/originais/` |
| `acervo/privado/toledo/` | 523 | Hinário Litúrgico Cifrado da Diocese de Toledo (2013), convertido do PDF por `privado/importacao/` |

Os cantos de Toledo vieram com letra, cifra, momento, tempo litúrgico e link para a página do PDF. A conversão é automática: confira a posição dos acordes antes de tocar.

O [Hinário Virtual](https://www.hinariovirtual.com.br/) (que a equipe usa, com códigos como A035 e N082) cobra R$ 24,99/ano ou R$ 5/mês (preços vistos em 19/12/2026) e libera cifra, partitura e áudio de cada canto.

## Onde procurar

| Fonte | O que tem |
|---|---|
| [Diocese de Toledo, Hinário Litúrgico Cifrado (2013)](https://www.diocesetoledo.org/webfiles/arquivos/Hinario-Liturgico-Cifrado.pdf) | Letra e cifra, por tempo e momento; introdução sobre a função de cada canto |
| [Diocese de São Carlos, repertório de dezembro de 2025](https://www.diocesesaocarlos.org.br/wp-content/uploads/2025/11/repertorio-dezembro-2025.pdf) | Letras por domingo e links para aprender. É do Ano A |
| [Diocese de Patos de Minas, Hinário do Advento cifrado](https://diocesedepatosdeminas.org.br/wp-content/uploads/2021/11/hinario-tempo-do-advento-cifrado.pdf) | Cifras do Advento (não consegui abrir: arquivo grande) |
| [Arquidiocese de Montes Claros, Advento 2025](https://arquimoc.org/wp-content/uploads/2025/11/Fasciculo-Advento-2025_compressed.pdf) | Fascículo com partituras (não li o conteúdo) |
| [Arquidiocese de Goiânia, Salmo 88(89)](https://arquidiocesedegoiania.org.br/wp-content/uploads/2025/02/sl-88-89-o-senhor-eu-cantarei-00200152.pdf) | Melodia do salmo do 4º Domingo do Advento, Ano B (não li o conteúdo) |

Títulos que São Carlos indicou para o 4º Domingo do Advento de 2025: *Quando virá, Senhor* (entrada), *É dom de amor* (oferendas) e *O cântico da Virgem Maria* (comunhão). Servem como ideia; a lista da sua equipe vem primeiro.

## Decisão técnica

Transposição própria em vez da ChordSheetJS, que é [GPL](https://cdn.jsdelivr.net/npm/chordsheetjs@15.2.0/package.json): a necessidade é pequena e evita essa obrigação se o app for distribuído.

[lei]: https://www.planalto.gov.br/ccivil_03/leis/l9610.htm

`nota_inicial` é opcional: a primeira nota da melodia, no tom de `key` e com a oitava (C4 é o dó central). Só preencha com a partitura na mão. O app a transpõe junto com o canto.
