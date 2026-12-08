#!/usr/bin/env node
// Monta um único arquivo .md com TODO o contexto de um passo de um Bounded Context, para colar
// num LLM via navegador (ChatGPT, Gemini, Claude.ai etc.). Sem dependências; Node 20+.
//
// Uso, a partir da raiz do singular-specs (com o singular clonado ao lado):
//   node tools/context-pack.mjs <bc> <passo 0-5>
//   node tools/context-pack.mjs enrollments 1
// Opções: --code <caminho do singular/core> (padrão ../singular/core)  --out <pasta> (padrão out/)
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const [bcArg, stepArg] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));

const BCS = {
  enrollments: { name: 'Enrollments', sql: 'ENROLLMENTS', machines: ['6.1'] },
  lessons: { name: 'Lessons', sql: 'LESSONS', machines: ['6.2'] },
  'attendance-tracking': { name: 'Attendance Tracking', sql: 'ATTENDANCE TRACKING', machines: ['6.3', '6.4'] },
  'people-management': { name: 'People Management', sql: 'PEOPLE MANAGEMENT', machines: [] },
  'identity-access-management': { name: 'Identity & Access Management', sql: 'IDENTITY & ACCESS MANAGEMENT', machines: [] },
  'academic-catalog': { name: 'Academic Catalog', sql: 'ACADEMIC CATALOG', machines: ['6.5'] },
  reports: { name: 'Reports', sql: 'REPORTS', machines: ['6.6'] },
};
const STEPS = {
  0: 'Clarificação: perguntas e mini-plano de arquivos (nenhum código)',
  1: 'Domínio puro + testes unitários (models/domain)',
  2: 'Persistência: schema Drizzle + repositório + testes de integração (models/repositories)',
  3: 'Facades próprias + stubs tipados das Facades externas (facades/, test-support/)',
  4: 'Services, controllers, views + testes de integração HTTP',
  5: 'Revisão de cobertura contra o 04',
};
const bc = bcArg === 'iam' ? 'identity-access-management' : bcArg;
const step = Number(stepArg);
if (!BCS[bc] || !(step in STEPS)) {
  console.error(`Uso: node tools/context-pack.mjs <bc> <passo>\n  bc: ${Object.keys(BCS).join(' | ')} (ou iam)\n  passo: ${Object.entries(STEPS).map(([k, v]) => `${k} = ${v}`).join('\n         ')}`);
  process.exit(1);
}
const { name, sql, machines } = BCS[bc];
const code = opt('code', join(root, '..', 'singular', 'core'));
const outDir = opt('out', join(root, 'out'));

const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const s01 = read(join(root, 'specs/01-technical-spec.md'));
const s02 = read(join(root, 'specs/02-database-schema.md'));
const s03 = read(join(root, 'specs/03-api-contracts.md'));
const s04 = read(join(root, 'specs/04-test-scenarios.md'));
const agents = read(join(root, 'AGENTS.md'));

/** Trecho que começa no título que casa com `start` e vai até o próximo título de nível igual ou maior. */
function section(text, start) {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => start.test(l));
  if (i < 0) return '';
  const level = /^#+/.exec(lines[i])[0].length;
  let j = i + 1;
  while (j < lines.length && !(new RegExp(`^#{1,${level}} `).test(lines[j]))) j++;
  return lines.slice(i, j).join('\n').trim();
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\&]/g, '\\$&');

const parts = [];
const add = (title, body) => body && parts.push(`## ${title}\n\n${body}\n`);

// --- Instruções para o LLM ---------------------------------------------------
parts.push(`# Pacote de contexto: ${name} · Passo ${step} (${STEPS[step]})

> Gerado por \`tools/context-pack.mjs\`. Cole este arquivo inteiro como primeira mensagem.

## Como você (LLM) deve trabalhar

1. Você está implementando o **Passo ${step}** do Bounded Context **${name}** no projeto Singular, seguindo o AGENTS.md abaixo. Ele vale como regra absoluta.
2. ${step === 0 ? 'Responda **somente** com: (a) a lista de dúvidas e ambiguidades, citando o trecho da spec; (b) o mini-plano com a lista ordenada de arquivos que serão criados ou alterados nos passos 1 a 5, usando apenas as pastas da Seção 3 do AGENTS.md. Não escreva código.' : 'Primeiro responda com o plano deste passo: a lista ordenada de arquivos (caminho completo a partir de `singular/core/`), dizendo se cada um é novo ou alterado. Espere eu responder "ok".'}
3. Depois, entregue **no máximo 2 arquivos por resposta**, cada um completo, num bloco de código precedido do caminho. Termine cada resposta com "Próximos arquivos: …" e espere eu escrever "continue".
4. Copie o formato dos arquivos de referência do módulo IAM incluídos abaixo. Não crie pastas, utilitários ou dependências que não estejam previstos. Se algo faltar na spec, pare e pergunte.
5. Arquivos que já existem no módulo aparecem abaixo com o conteúdo atual: altere-os em vez de recriá-los.
`);

add('AGENTS.md', agents);

// --- Specs, recortadas pelo passo --------------------------------------------
const domain01 = section(s01, new RegExp(`^## 4\\.\\d+ Bounded Context: ${esc(name)}\\s*$`));
const contracts01 = section(s01, new RegExp(`^## 5\\.\\d+ .*\\(${esc(name)}\\)`));
const machines01 = machines.map((m) => section(s01, new RegExp(`^## ${esc(m)} `))).join('\n\n');
const adrs01 = section(s01, /^## 7\.5 /);
const micro01 = section(s01, /^## 7\.2 /);
const sqlText = /```sql\n([\s\S]*?)```/.exec(s02)[1];
const sqlEnums = /-- 1\. TIPOS ENUMERADOS[\s\S]*?(?=-- =+\n-- 2\.)/.exec(sqlText)?.[0] ?? '';
const sqlBc = new RegExp(`-- \\d+\\. BOUNDED CONTEXT: ${esc(sql)}[\\s\\S]*?(?=-- =+\\n-- \\d+\\. |$)`).exec(sqlText)?.[0] ?? '';
const api03 = section(s03, new RegExp(`^## Bounded Context: ${esc(name)}\\s*$`));
const global03 = section(s03, /^## Padrões Globais da API/);
const upload03 = section(s03, /^## Infraestrutura: Upload de Arquivos/);
const rules04 = section(s04, /^## 1\.2 /);
const unit04 = section(s04, new RegExp(`^## 2\\.\\d+ Bounded Context: ${esc(name)}\\s*$`));
const matrix04 = section(s04, /^## 1\.3 /);

// Costuras deste contexto (01, 7.2.1): só as linhas em que ele é provedor ou consumidor,
// mais os contratos completos das Facades de outros contextos que ele consome (para os stubs).
const seamName = bc === 'identity-access-management' ? 'IAM' : name;
let provider = '';
const seamRows = section(s01, /^### 7\.2\.1 /)
  .split('\n')
  .filter((l) => /^\|[^|]*\| `\w+\.\w+` \|/.test(l))
  .map((l) => {
    provider = l.split('|')[1].trim() || provider;
    return { provider, line: l.replace(/^\|[^|]*\|/, `| ${provider} |`) };
  })
  .filter((r) => r.provider === seamName || r.line.includes(`${seamName}: `))
  .map((r) => r.line);
const seams01 = seamRows.length
  ? ['| Provedor | `Facade.método` | Consumidores (contexto: service) | Testes (`04`) |', '| :--- | :--- | :--- | :--- |', ...seamRows].join('\n')
  : `${name} não participa de nenhuma costura.`;
const consumedFacades = [
  ...new Set(seamRows.filter((l) => l.includes(`${seamName}: `)).map((l) => /`(\w+)\.\w+`/.exec(l)[1])),
];
const consumedContracts01 = consumedFacades.map((f) => section(s01, new RegExp(`^### [\\d.]+ ${f} \``))).join('\n\n');
const stubProtocol01 = section(s01, /^### 7\.2\.3 /);

add('01 · ADRs (Seção 7.5)', adrs01);
if ([0, 1, 2, 3, 4].includes(step)) add(`01 · Modelo de domínio de ${name} (Seção 4)`, domain01);
if ([0, 1].includes(step)) add(`01 · Contratos de operação (Seção 5)`, contracts01);
if ([0, 1].includes(step)) add('01 · Máquinas de estado (Seção 6)', machines01);
if ([0, 3].includes(step)) add('01 · Arquitetura interna (Seção 7.2)', micro01.split('\n### 7.2.1')[0]);
add(`01 · Costuras de ${name} (linhas da matriz 7.2.1)`, seams01);
if ([0, 3, 4].includes(step)) add('01 · Do stub à Facade real (Seção 7.2.3)', stubProtocol01);
if ([3, 4].includes(step) && consumedContracts01) add(`01 · Contratos das Facades que ${name} consome (copie a assinatura exata nos stubs)`, consumedContracts01);
if ([0, 2].includes(step)) add(`02 · DDL (enums + tabelas de ${name})`, '```sql\n' + sqlEnums + '\n' + sqlBc + '```');
if ([0, 4].includes(step)) add('03 · Padrões globais da API', global03);
if ([0, 4].includes(step)) add(`03 · Endpoints de ${name}`, api03);
if ([0, 4].includes(step) && ['lessons', 'attendance-tracking'].includes(bc)) add('03 · Upload de arquivos (reserva + envio direto ao S3, ADR-025)', upload03);
add('04 · Regras anti-viés', rules04);
if ([0, 1, 5].includes(step)) add(`04 · Testes unitários de ${name}`, unit04);
if ([0, 3, 5].includes(step)) add('04 · Regras dos testes de costura', matrix04);
if ([0, 2, 3, 4, 5].includes(step)) {
  const it = s04.split('\n').filter((l) => /^\* \*\*(IT|E2E|CONC|PERF)-/.test(l) && (l.includes(name) || l.includes(`/${bc}`) || new RegExp(name.split(' ')[0], 'i').test(l)));
  add(`04 · Testes de integração, E2E e concorrência que citam ${name}`, it.join('\n\n'));
}

// --- Código ------------------------------------------------------------------
const REF = {
  1: ['models/domain/user.ts', 'models/domain/user-props.ts', 'models/domain/user-status.ts', 'models/domain/iam-domain-error.ts', 'models/domain/user-access-policy.ts', 'models/domain/test-helpers.ts'],
  2: ['models/repositories/schema.ts', 'models/repositories/user-repository.ts', 'models/repositories/drizzle-user-repository.ts', 'models/repositories/pg-errors.ts', '../../test-support/test-database.ts', '../../shared/drizzle-transaction.ts'],
  3: ['facades/iam-facade.ts', 'facades/iam-query-facade.ts', 'facades/index.ts', '../../test-support/stub-people-management-facade.ts', '../../shared/transaction-context.ts'],
  4: ['models/services/create-user.service.ts', 'models/services/list-users.service.ts', 'models/services/index.ts', 'controllers/iam.controller.ts', 'controllers/iam-schemas.ts', 'views/iam-views.ts', '../../shared/http/problem.ts', '../../shared/http/auth.ts', '../../shared/http/idempotency.ts', '../../shared/http/pagination.ts', '../../app.ts', '../../bootstrap.ts', '../../test-support/http-harness.ts'],
};
const FOLDERS = {
  0: [],
  1: ['models/domain'],
  2: ['models/repositories'],
  3: ['facades'],
  4: ['models/services', 'controllers', 'views'],
  5: [],
};
const fence = (path, body) => `### \`${path}\`\n\n\`\`\`ts\n${body.trimEnd()}\n\`\`\`\n`;
const listFiles = (dir) =>
  existsSync(dir) ? readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? listFiles(join(dir, n)) : [join(dir, n)])) : [];

if (!existsSync(join(code, 'src'))) {
  add('Código', `> Não encontrei \`${code}/src\`. Clone o repositório \`singular\` ao lado do \`singular-specs\` ou use \`--code <caminho>\`.`);
} else {
  const rel = (p) => 'core/' + relative(code, p).split(sep).join('/');
  const bcDir = join(code, 'src', 'modules', bc);
  const existing = listFiles(bcDir);
  add(`Arquivos que já existem em core/src/modules/${bc}/`, existing.length ? existing.map((f) => `- \`${rel(f)}\``).join('\n') : '_Nenhum ainda: o módulo será criado do zero, seguindo a estrutura da Seção 3 do AGENTS.md._');
  const shared = listFiles(join(code, 'src', 'shared')).concat(listFiles(join(code, 'src', 'test-support')));
  add('Utilitários existentes em shared/ e test-support/ (reutilize, não recrie)', shared.map((f) => `- \`${rel(f)}\``).join('\n'));

  if (REF[step]) {
    const iamDir = join(code, 'src', 'modules', 'identity-access-management');
    add('Arquivos de referência (módulo IAM): copie o formato', REF[step].map((p) => join(iamDir, p)).filter(existsSync).map((f) => fence(rel(f), read(f))).join('\n'));
  }
  if (bc !== 'identity-access-management') {
    const mine = existing.filter((f) =>
      (FOLDERS[step] ?? []).some((d) => relative(bcDir, f).split(sep).join('/').startsWith(`${d}/`)),
    );
    if (mine.length) add(`Conteúdo atual dos arquivos de ${name} neste passo`, mine.map((f) => fence(rel(f), read(f))).join('\n'));
  }
}

const output = parts.join('\n---\n\n');
mkdirSync(outDir, { recursive: true });
const file = join(outDir, `context-${bc}-passo${step}.md`);
writeFileSync(file, output);
const tokens = Math.round(output.length / 4);
console.log(`Gerado: ${relative(process.cwd(), file)} (~${tokens.toLocaleString('pt-BR')} tokens)`);
if (tokens > 60_000) console.log('Atenção: pacote grande. Prefira um LLM com janela de contexto de 128k+ tokens.');
