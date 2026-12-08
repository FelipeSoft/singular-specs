#!/usr/bin/env node
// Verifica a consistência entre os specs (sem dependências; Node 20+).
// Uso, a partir da raiz do singular-specs:
//   node tools/specs-check.mjs          → só verifica (exit 1 se houver problema)
//   node tools/specs-check.mjs --fix    → também regenera database-schema.sql a partir do 02
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');
const fix = process.argv.includes('--fix');

const s01 = read('specs/01-technical-spec.md');
const s02 = read('specs/02-database-schema.md');
const s03 = read('specs/03-api-contracts.md');
const s04 = read('specs/04-test-scenarios.md');
const s05 = read('specs/05-frontend-spec.md');
const agents = read('AGENTS.md');

const problems = [];
const fail = (check, message) => problems.push(`[${check}] ${message}`);

// 1. database-schema.sql é cópia exata do bloco SQL do 02.
const sqlBlock = /```sql\n([\s\S]*?)```/.exec(s02)?.[1];
if (!sqlBlock) fail('sql', 'bloco ```sql``` não encontrado no 02-database-schema.md');
else {
  const current = read('database-schema.sql');
  if (current !== sqlBlock) {
    if (fix) {
      writeFileSync(join(root, 'database-schema.sql'), sqlBlock);
      console.log('database-schema.sql regenerado a partir do 02.');
    } else fail('sql', 'database-schema.sql difere do bloco SQL do 02 (rode com --fix)');
  }
}

// 2. UNIQUE sempre como constraint nomeada (ADR-015).
if (sqlBlock) {
  for (const line of sqlBlock.split('\n')) {
    if (/\bUNIQUE\b/.test(line) && !/^\s*CONSTRAINT uq_\w+ UNIQUE/.test(line) && !/CREATE UNIQUE INDEX uq_\w+/.test(line)) {
      fail('unique', `UNIQUE sem nome no 02: ${line.trim()}`);
    }
  }
}

// 3. Todo `code` de erro do 03 existe no 01 ou na lista genérica.
const generic = new Set(['VALIDATION_ERROR', 'UNAUTHORIZED', 'INVALID_CREDENTIALS', 'FORBIDDEN', 'NOT_FOUND', 'INTERNAL_SERVER_ERROR', 'BAD_GATEWAY', 'SERVICE_UNAVAILABLE', 'GATEWAY_TIMEOUT']);
for (const [, code] of s03.matchAll(/"code":\s*"([A-Z_]+)"/g)) {
  if (!generic.has(code) && !s01.includes(`\`${code}\``)) fail('error-code', `${code} usado no 03 não existe em nenhuma fábrica *DomainError do 01`);
}
for (const [, code] of s04.matchAll(/`\d{3} ([A-Z][A-Z_]{3,})`/g)) {
  if (!generic.has(code) && !code.includes('<') && !s01.includes(`\`${code}\``)) fail('error-code', `${code} citado no 04 não existe no 01`);
}

// 3b. Código genérico com nome de status HTTP só aparece com esse status e com o título dele (ADR-022).
const STATUS_NAMED = { UNAUTHORIZED: 401, FORBIDDEN: 403, NOT_FOUND: 404, INTERNAL_SERVER_ERROR: 500, BAD_GATEWAY: 502, SERVICE_UNAVAILABLE: 503, GATEWAY_TIMEOUT: 504 };
const titleOf = (code) => code.charAt(0) + code.slice(1).toLowerCase().replace(/_/g, ' ');
for (const [name, text] of [['01', s01], ['03', s03], ['04', s04]]) {
  for (const [, title, code, status] of text.matchAll(/"title":\s*"([^"]*)",\s*"details":\s*"[^"]*",\s*"code":\s*"([A-Z_]+)",\s*"status":\s*(\d+)/g)) {
    if (!(code in STATUS_NAMED)) continue;
    if (Number(status) !== STATUS_NAMED[code]) fail('http-status', `${name}: "code": "${code}" com "status": ${status} (deve ser ${STATUS_NAMED[code]})`);
    if (title !== titleOf(code)) fail('http-status', `${name}: "code": "${code}" com "title": "${title}" (deve ser "${titleOf(code)}")`);
  }
  for (const [, status, code] of text.matchAll(/`(\d{3}) ([A-Z][A-Z_]{3,})`/g)) {
    if (code in STATUS_NAMED && Number(status) !== STATUS_NAMED[code]) fail('http-status', `${name}: \`${status} ${code}\` (deve ser ${STATUS_NAMED[code]})`);
  }
}

// 4. Facades e matriz de costuras (01, Seção 7.2.1 — ADR-023).
const section4 = s01.slice(s01.indexOf('\n# 4.'), s01.indexOf('\n# 5.'));
const headings = [...section4.matchAll(/^#{2,3} (?:[\d.]+ )?(.+)$/gm)];
const sections = headings
  .map((m, i) => ({ heading: m[1], body: section4.slice(m.index, headings[i + 1]?.index ?? section4.length) }))
  .map((x) => /^(\w+) `«([^»]+)»`/.exec(x.heading) && { name: /^(\w+)/.exec(x.heading)[1], kind: /«([^»]+)»/.exec(x.heading)[1], body: x.body })
  .filter(Boolean);
const byName = new Map(sections.map((x) => [x.name, x]));
const facadeMethods = new Map(
  sections.filter((x) => x.kind === 'Facade').map((x) => [x.name, new Set([...x.body.matchAll(/`\+ (\w+)\(/g)].map((m) => m[1]))]),
);
const depsOf = (section) => new Set([...section.body.matchAll(/`- \w+: (\w+Facade)`/g)].map((m) => m[1]));

// 4a. Toda dependência de Facade tem contrato.
for (const section of sections) {
  for (const facade of depsOf(section)) {
    if (!facadeMethods.has(facade)) fail('facade', `${section.name} depende de ${facade}, que não tem contrato «Facade» no 01`);
  }
}

// 4b. Todo tipo citado nas assinaturas das Facades está definido no 01.
const isDefinedType = (type) => new RegExp(`^#{3,4} (?:[\\d.]+ )?${type} \``, 'm').test(s01);
for (const section of sections.filter((x) => x.kind === 'Facade')) {
  for (const [, params, result] of section.body.matchAll(/`\+ \w+\(([^)]*)\): Promise<(.+?)>`/g)) {
    for (const [type] of `${params} ${result}`.matchAll(/\b[A-Z]\w*(?:Input|Output|Props|Summary|Metadata|Report)\b/g)) {
      if (!isDefinedType(type)) fail('dto', `${section.name}: tipo ${type} usado na assinatura não está definido no 01`);
    }
  }
}

// 4c. Matriz: linha ↔ contrato ↔ dependência declarada.
const between = (from, to) => {
  const start = s01.indexOf(from);
  const end = s01.indexOf(to, start + 1);
  return start >= 0 && end > start ? s01.slice(start, end) : '';
};
const matrixText = between('### 7.2.1', '### 7.2.2');
const internalText = between('### 7.2.2', '### 7.2.3');
if (!matrixText || !internalText) fail('matrix', 'Seções 7.2.1 e 7.2.2 não encontradas no 01');

const matrixRows = [...matrixText.matchAll(/^\|[^|\n]*\| `(\w+)\.(\w+)` \| ([^|\n]*) \| ([^|\n]*) \|$/gm)].map((m) => ({
  facade: m[1],
  method: m[2],
  consumers: [...m[3].matchAll(/`(\w+)`/g)].map((x) => x[1]),
  tests: [...m[4].matchAll(/`([A-Z0-9-]+)`/g)].map((x) => x[1]),
}));
const seamFacades = new Set(matrixRows.map((r) => r.facade));
const internalFacades = new Set([...internalText.matchAll(/`(\w+Facade)`/g)].map((m) => m[1]));

for (const facade of facadeMethods.keys()) {
  if (!seamFacades.has(facade) && !internalFacades.has(facade)) fail('matrix', `${facade} não está na matriz (7.2.1) nem nas Facades internas (7.2.2)`);
}
for (const row of matrixRows) {
  const methods = facadeMethods.get(row.facade);
  if (!methods) {
    fail('matrix', `${row.facade} está na matriz, mas não tem contrato no 01`);
    continue;
  }
  if (!methods.has(row.method)) fail('matrix', `${row.facade}.${row.method} está na matriz, mas não existe no contrato`);
  for (const consumer of row.consumers) {
    const section = byName.get(consumer);
    if (!section) fail('matrix', `${row.facade}.${row.method}: consumidor ${consumer} não existe no 01`);
    else if (!depsOf(section).has(row.facade)) fail('matrix', `${row.facade}.${row.method}: ${consumer} está na matriz, mas não declara dependência de ${row.facade}`);
  }
  if (row.tests.length === 0) fail('matrix', `${row.facade}.${row.method} não tem teste na matriz`);
}
for (const [facade, methods] of facadeMethods) {
  if (!seamFacades.has(facade)) continue;
  for (const method of methods) {
    if (!matrixRows.some((r) => r.facade === facade && r.method === method)) fail('matrix', `${facade}.${method} existe no contrato, mas não tem linha na matriz (7.2.1)`);
  }
}
for (const section of sections) {
  for (const facade of depsOf(section)) {
    if (seamFacades.has(facade) && !matrixRows.some((r) => r.facade === facade && r.consumers.includes(section.name))) {
      fail('matrix', `${section.name} depende de ${facade}, mas não aparece como consumidor dela na matriz (7.2.1)`);
    }
  }
}

// 4d. Todo comando recebe `idempotencyKey` no DTO de entrada (ADR-013).
// Comando = Application Service que não é de leitura, ou método de Facade que não começa com verbo de leitura.
// Exceções só com motivo; incluir aqui exige ADR ou nota no 01.
const QUERY_SERVICE = /^(Get|List|Download)\w*Service$/;
const QUERY_METHOD = /^(get|list|find|check|validate|has|are|count|extract|estimate|evaluate|calculate|render|sign)[A-Z]?/;
const IDEMPOTENCY_EXEMPT = new Map([
  ['AuthenticateUserService', 'login não altera estado de negócio'],
  ['ProcessReportJobService', 'job interno, sem requisição HTTP'],
  ['CompleteOrFailReportService', 'job interno, sem requisição HTTP'],
  ['ExpireReportService', 'job interno, sem requisição HTTP'],
  ['ObjectStorageFacade', 'porta de infraestrutura; a chave fica na operação de negócio'],
  ['FileUploadFacade.consumeUpload', 'roda na transação do service chamador, que tem a chave'],
  ['FileUploadFacade.releaseFile', 'roda na transação do service chamador, que tem a chave'],
  ['FileUploadFacade.purgeExpiredUploads', 'job interno, sem requisição HTTP'],
]);
const dtoBody = (type) => {
  const m = new RegExp(`^#### ${type} \`«DTO»\`\\n([\\s\\S]*?)(?=^#{2,4} |$(?![\\s\\S]))`, 'm').exec(s01);
  return m?.[1];
};
const commands = [];
for (const section of sections) {
  if (IDEMPOTENCY_EXEMPT.has(section.name)) continue;
  if (section.kind === 'Application Service' && !QUERY_SERVICE.test(section.name)) {
    for (const [, param] of section.body.matchAll(/`\+ execute\(input: (\w+)\)/g)) commands.push({ who: section.name, param });
  }
  if (section.kind === 'Facade') {
    for (const [, method, param] of section.body.matchAll(/`\+ (\w+)\(input: (\w+)\)/g)) {
      if (!QUERY_METHOD.test(method) && !IDEMPOTENCY_EXEMPT.has(`${section.name}.${method}`)) commands.push({ who: `${section.name}.${method}`, param });
    }
  }
}
for (const { who, param } of commands) {
  const body = /Input$/.test(param) ? dtoBody(param) : undefined;
  if (body === undefined) fail('idempotency', `${who}: comando recebe \`${param}\`, que não é um DTO *Input definido no 01`);
  else if (!/^\* `\+ idempotencyKey: string`/m.test(body)) fail('idempotency', `${who}: ${param} não tem \`+ idempotencyKey: string\` (ADR-013)`);
}

// 4e. Todo endpoint de escrita do 03 exige X-Idempotency-Key (ADR-013), exceto o login.
for (const [, verb, path, rest] of s03.matchAll(/\* \*\*Route Path:\*\* `(POST|PUT|PATCH|DELETE) ([^`]+)`([\s\S]*?)(?=\* \*\*Route Path|\n## |$(?![\s\S]))/g)) {
  if (path === '/api/v1/auth/login') continue;
  if (!/\*\*Headers:\*\*[\s\S]*?X-Idempotency-Key/.test(rest.split('* **Respostas:**')[0])) fail('idempotency', `03: ${verb} ${path} não declara o header X-Idempotency-Key`);
}

// 5. IDs de teste citados na matriz do 01 e na Seção 1.3 do 04 existem no 04.
const definedTests = new Set([...s04.matchAll(/\*\*((?:UT|IT|E2E|CONC|PERF)-[A-Z0-9-]*\d) —/g)].map((m) => m[1]));
const s04Matrix = s04.slice(s04.indexOf('## 1.3'), s04.indexOf('# 2.'));
const testRefs = new Set([
  ...matrixRows.flatMap((r) => r.tests),
  ...[...s04Matrix.matchAll(/`((?:UT|IT|E2E|CONC|PERF)-[A-Z0-9-]*\d)`/g)].map((m) => m[1]),
]);
for (const id of testRefs) {
  if (!definedTests.has(id)) fail('test-id', `${id} citado na matriz de costuras não está definido no 04`);
}

// 6. Erros de digitação e termos proibidos.
for (const [name, text] of [['01', s01], ['02', s02], ['03', s03], ['04', s04], ['05', s05], ['AGENTS.md', agents]]) {
  if (text.includes('null |>')) fail('typo', `${name} contém "null |>" (use "| null>")`);
  if (text.split('\n').some((l) => /\bSECRETARY\b/.test(l) && !l.includes('Não existe perfil'))) fail('role', `${name} cita o perfil inexistente SECRETARY (use ADMINISTRATIVE_STAFF)`);
}

// 7. O 05 (frontend) só cita rotas que existem no 03 e códigos de erro que existem no 01 ou na lista genérica.
const routes03 = new Set([...s03.matchAll(/`(GET|POST|PUT|PATCH|DELETE) (\/api\/v1\/[^`\s]+)`/g)].map((m) => `${m[1]} ${m[2]}`));
for (const [, verb, path] of s05.matchAll(/`(GET|POST|PUT|PATCH|DELETE) (\/api\/v1\/[^`\s]+)`/g)) {
  const route = path.split('?')[0]; // query string de exemplo não faz parte da rota
  if (!routes03.has(`${verb} ${route}`)) fail('frontend', `05 cita ${verb} ${route}, que não existe no 03`);
}
for (const [, code] of s05.matchAll(/`\d{3} ([A-Z][A-Z_]{3,})`/g)) {
  if (!generic.has(code) && !s01.includes(`\`${code}\``)) fail('frontend', `05 cita o código ${code}, que não existe no 01`);
}

if (problems.length) {
  console.error(`${problems.length} problema(s):\n` + problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}
console.log('specs-check: tudo consistente.');
