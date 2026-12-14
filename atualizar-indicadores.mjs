// Atualização: renomeia a guia "Produtividade" para "Indicadores".
//
// Altera APENAS dois textos visíveis:
//   1. o rótulo da aba no cabeçalho   (src/App.tsx)
//   2. o título da página             (src/components/ProdutividadeDashboard.tsx)
//
// Como usar — na pasta do projeto (onde fica o package.json):
//   node atualizar-indicadores.mjs
//
// Segurança:
//   - confere os dois arquivos ANTES de gravar; se algo não for encontrado, não altera nada;
//   - pode ser executado mais de uma vez (se já estiver atualizado, só avisa);
//   - não mexe em mais nada (nomes de arquivos, rotas e lógica continuam iguais).
//
// Para desfazer (projeto com Git):
//   git checkout -- src/App.tsx src/components/ProdutividadeDashboard.tsx

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const NOVO_NOME = 'Indicadores';
const raiz = process.argv[2] ?? process.cwd();

const alteracoes = [
  {
    descricao: 'Rótulo da aba no cabeçalho',
    arquivo: join('src', 'App.tsx'),
    procurar: /label="Produtividade"/,
    substituir: `label="${NOVO_NOME}"`,
    jaAtualizado: new RegExp(`label="${NOVO_NOME}"`),
  },
  {
    descricao: 'Título da página',
    arquivo: join('src', 'components', 'ProdutividadeDashboard.tsx'),
    procurar: /(<h1[^>]*>)\s*Produtividade\s*(<\/h1>)/,
    substituir: `$1${NOVO_NOME}$2`,
    jaAtualizado: new RegExp(`<h1[^>]*>\\s*${NOVO_NOME}\\s*</h1>`),
  },
];

function numeroDaLinha(texto, indice) {
  return texto.slice(0, indice).split('\n').length;
}

const pendentes = []; // { caminho, novoConteudo, ... } — só grava se TUDO estiver certo
const problemas = [];
const resumo = [];

for (const alteracao of alteracoes) {
  const caminho = join(raiz, alteracao.arquivo);

  if (!existsSync(caminho)) {
    problemas.push(`Arquivo não encontrado: ${alteracao.arquivo}`);
    continue;
  }

  const conteudo = readFileSync(caminho, 'utf8');
  const achou = conteudo.match(alteracao.procurar);

  if (achou) {
    pendentes.push({
      caminho,
      novoConteudo: conteudo.replace(alteracao.procurar, alteracao.substituir),
    });
    resumo.push(
      `  • ${alteracao.descricao} (${alteracao.arquivo}, linha ${numeroDaLinha(conteudo, achou.index)}): "Produtividade" → "${NOVO_NOME}"`
    );
  } else if (alteracao.jaAtualizado.test(conteudo)) {
    resumo.push(`  • ${alteracao.descricao} (${alteracao.arquivo}): já estava como "${NOVO_NOME}"`);
  } else {
    problemas.push(
      `Não encontrei o texto "Produtividade" em ${alteracao.arquivo} (${alteracao.descricao}). ` +
        `O arquivo pode estar diferente do esperado.`
    );
  }
}

if (problemas.length > 0) {
  console.error('\nNada foi alterado. Encontrei estes problemas:\n');
  problemas.forEach((p) => console.error(`  ✗ ${p}`));
  if (problemas.some((p) => p.startsWith('Arquivo não encontrado'))) {
    console.error(
      '\nExecute o comando na pasta do projeto (a que contém o package.json), ou informe a pasta:\n' +
        '  node atualizar-indicadores.mjs C:\\caminho\\do\\projeto'
    );
  }
  process.exit(1);
}

pendentes.forEach(({ caminho, novoConteudo }) => writeFileSync(caminho, novoConteudo, 'utf8'));

console.log(
  pendentes.length > 0
    ? `\n✓ Atualização aplicada (${pendentes.length} ${pendentes.length === 1 ? 'arquivo alterado' : 'arquivos alterados'}):\n`
    : '\n✓ Nada a fazer: o sistema já está com o nome atualizado.\n'
);
console.log(resumo.join('\n'));
if (pendentes.length > 0) console.log('\nSe o servidor de desenvolvimento estiver aberto, a página atualiza sozinha.\n');
