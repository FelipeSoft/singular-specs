# AGENTS.md — Regras para AI Coding Agents (Singular)

Este arquivo vale para **qualquer** agente de código (Claude Code, Cursor, Codex, Copilot, Gemini etc.) e para LLMs usados pelo navegador. Leia-o inteiro antes de qualquer tarefa.

---

## 1. Onde estão as coisas

Os dois repositórios ficam **lado a lado** na mesma pasta de trabalho:

```text
<pasta-de-trabalho>/
├── singular/          # Código (core = API Fastify, web = SPA React)
└── singular-specs/    # Governança: este AGENTS.md, specs/, diagrams/, ai-guidelines/, tools/
```

Abra o agente na pasta de trabalho (que contém as duas) ou anexe as duas pastas. Os caminhos deste arquivo partem dela.

**Fonte da verdade**, em ordem de precedência:

1. `singular-specs/specs/01-technical-spec.md`: domínio, contratos de services/facades, máquinas de estado e **ADRs (Seção 7.5)**.
2. `singular-specs/specs/02-database-schema.md`: DDL. O `database-schema.sql` é cópia gerada dele.
3. `singular-specs/specs/03-api-contracts.md`: rotas, payloads, códigos HTTP e de erro.
4. `singular-specs/specs/04-test-scenarios.md`: cenários de teste obrigatórios.
   * `singular-specs/specs/05-frontend-spec.md`: telas, navegação, consumo da API e design system do `singular/web`. Nunca contradiz o `01` a `04`; se a tela precisar de algo que a API não tem, o `03` muda primeiro.
5. `singular/core`: a estrutura de código oficial (ADR-021). O módulo `identity-access-management` é a **implementação de referência** a ser copiada.

Se dois documentos se contradizem, ou se falta algo, **pare e pergunte**. Não escolha sozinho e não invente.

---

## 2. Regra de ouro: reutilize o que existe

Antes de criar qualquer arquivo:

1. Liste o que já existe: `singular/core/src/modules/<bc>/`, `singular/core/src/shared/` e `singular/core/src/test-support/`.
2. Abra o arquivo equivalente do módulo IAM e siga o mesmo formato, nome e estilo.
3. Só crie arquivo novo dentro das pastas permitidas (Seção 3). **Nunca** crie uma árvore de pastas própria, um "template" novo, um `index.ts` agregador na raiz do módulo, nem pastas como `utils/`, `helpers/`, `common/`, `lib/`, `dto/`, `entities/`, `domain/` (fora de `models/`) ou `infra/`.

### O que já existe e não deve ser recriado

| Precisa de… | Use | Arquivo |
| :--- | :--- | :--- |
| Erro HTTP RFC 7807 (`401`, `403`, `400`) | `HttpProblemError` | `core/src/shared/http/problem.ts` |
| Conversão de qualquer erro em RFC 7807 | `installProblemHandlers` (já registrado) | `core/src/shared/http/error-handler.ts` |
| Autenticação por cookie e RBAC por rota | `createAuthenticator`, `requireRoles` | `core/src/shared/http/auth.ts` |
| `X-Idempotency-Key` obrigatória | `requireIdempotencyKey` | `core/src/shared/http/idempotency.ts` |
| Paginação `page`/`limit` | `parsePagination`, `paginationQueryProperties`, `PaginatedResponse` | `core/src/shared/http/pagination.ts` |
| `X-Correlation-Id` / `AsyncLocalStorage` | `resolveCorrelationId`, `runWithCorrelationId` | `core/src/shared/correlation.ts` |
| Logger com *redaction* LGPD | `createLogger` | `core/src/shared/logger.ts` |
| Configuração validada do `.env` | `AppConfig` | `core/src/shared/config.ts` |
| Transação entre Bounded Contexts | `TransactionContext` | `core/src/shared/transaction-context.ts`, `core/src/shared/drizzle-transaction.ts` |
| Falha de dependência externa (`503`, `504`, `502`) | `DependencyUnavailableError`, `DependencyTimeoutError`, `DependencyBadResponseError` | `core/src/shared/errors.ts` |
| Arquivos no S3 (relatórios, URLs de download) | `ObjectStorageFacade` (contrato no 01, Seção 4.8.1) | `core/src/shared/storage/` (ADR-024) |
| S3 em desenvolvimento e testes | MinIO do `docker-compose.yaml` do `singular` (`http://localhost:9000`, *path-style*), configurado pelas variáveis `S3_*`. CORS do bucket: só `POST`, só a origem do frontend (01, Seção 4.8) | ADR-026 |
| Upload de material de aula ou documento de justificativa | `FileUploadFacade.consumeUpload` / `releaseFile` (01, Seção 4.8.5). O arquivo vai do frontend direto ao S3; nunca receba arquivo no backend nem crie listagem de arquivos | `core/src/shared/storage/` (ADR-025) |
| Nome, e-mail e telefone do aluno numa listagem de outro contexto | `PeopleManagementFacade.getMemberContacts` (01, Seção 4.4.14), uma chamada por página com os IDs distintos; nunca *join* com `members` nem busca por linha | ADR-029 |
| Pedido do aluno que precisa de aprovação (trancamento, justificativa) | Estado do pedido no próprio contexto (o trancamento fica nas colunas `lock_request_*` de `enrollments`), filtro na listagem do contexto e rotas `approve`/`reject`; a Caixa de Entrada do frontend tem um registro de tipos que aponta essas listagens (05, Seção 5.5.8), sem rota agregadora no backend | ADR-030 |
| Banco PostgreSQL efêmero nos testes | `createTestDatabase` | `core/src/test-support/test-database.ts` |
| Testes HTTP (login, cookie, `inject`) | `createHttpHarness` | `core/src/test-support/http-harness.ts` |
| Quem chama quem entre contextos | Matriz de costuras | `specs/01-technical-spec.md`, Seção 7.2.1 |
| Contrato TypeScript de uma costura | `<Nome>Contract` (interface + DTOs) | `core/src/modules/<provedor>/facades/<nome>-contract.ts` |
| *Stub* tipado de Facade de outro contexto | `Stub<Contexto>Facade` | `core/src/test-support/stub-<contexto>-facade.ts` |
| Registro de rotas e dependências | DI manual | `core/src/bootstrap.ts` e `core/src/app.ts` |

Se o que você precisa não está na tabela e parece transversal, **pergunte** antes de criar em `shared/`.

---

## 3. Estrutura oficial (ADR-021)

```text
singular/core/
├── drizzle/                         # Migrations GERADAS (npm run db:generate). Nunca edite à mão.
├── drizzle.config.ts                # Lê src/modules/*/models/repositories/schema.ts
└── src/
    ├── app.ts                       # Monta o Fastify (registra as rotas de cada módulo)
    ├── bootstrap.ts                 # Raiz de composição: instancia repositórios, services, facades
    ├── server.ts                    # listen()
    ├── scripts/                     # CLIs (seed, inspeção de logs)
    ├── shared/                      # Transversal. Subpastas permitidas: http/ e storage/ (ADR-024; storage/ tem a rota de reserva de upload, ADR-025)
    ├── test-support/                # Apoio a testes: banco efêmero, harness HTTP, stubs de Facades
    └── modules/
        └── <bc>/                    # academic-catalog | attendance-tracking | enrollments |
            │                        # identity-access-management | lessons | people-management | reports
            ├── controllers/         # <bc>.controller.ts (rotas Fastify) e <bc>-schemas.ts (JSON Schema)
            ├── views/               # <bc>-views.ts (presenters JSON) e geradores PDF/CSV
            ├── facades/             # <bc>-facade.ts (pública), <bc>-query-facade.ts (leitura interna), <nome>-contract.ts (ADR-023)
            └── models/
                ├── domain/          # Agregados, props, DTOs, enums, policies, <bc>-domain-error.ts
                ├── services/        # <caso-de-uso>.service.ts + index.ts que reexporta
                └── repositories/    # <entidade>-repository.ts (interface), drizzle-<entidade>-repository.ts, schema.ts
```

* **Testes ficam ao lado do arquivo testado:** `*.test.ts` (unitário, sem banco) e `*.integration.test.ts` (PostgreSQL real).
* **Novo Bounded Context:** registre o `schema.ts` dele em `core/src/test-support/test-database.ts` e as rotas em `core/src/app.ts`; instancie tudo em `core/src/bootstrap.ts`.
* O teste `core/src/modules/identity-access-management/module-boundaries.test.ts` **reprova** pastas fora deste padrão, módulos que não existem na spec e imports que cruzam fronteiras. Não o desative nem o enfraqueça.

---

## 4. Fluxo de implementação (do miolo para fora)

Cada passo termina com os testes dele passando. Não pule passos.

0. **Clarificação:** leia o recorte do seu Bounded Context nos quatro specs, liste dúvidas e um mini-plano de arquivos (usando os nomes da Seção 3). Espere as respostas.
1. **Domínio** (`models/domain/`) + testes unitários `UT-*`.
2. **Persistência** (`models/repositories/`): `schema.ts` conferido coluna a coluna com o 02, `npm run db:generate`, repositório com `.with()`/`.toSnapshot()` e testes de integração.
3. **Facades** próprias com a assinatura exata do 01 + *stubs* tipados das Facades de outros contextos (em `test-support/`). Quais métodos implementar e quais consumir está na **matriz de costuras** (01, Seção 7.2.1); o protocolo do *stub* está na Seção 7.2.3.
4. **Services, controllers e views** + testes de integração HTTP (`IT-*`) com `createHttpHarness`.
5. **Revisão de cobertura** contra o 04 e troca de *stubs* pelas Facades reais quando existirem, só na composição (`server.ts`/`bootstrap.ts`), rodando os `IT-FAC-*` da matriz com a Facade real.

---

## 5. Regras inegociáveis

Os detalhes e a justificativa estão nos ADRs do 01 (Seção 7.5).

* **Stack (ADR-001, ADR-007):** TypeScript estrito, Fastify funcional, Drizzle ORM, PostgreSQL. **Proibido:** NestJS, decorators, contêiner de DI, Prisma, TypeORM, Redis, filas externas, AWS Athena, ensino remoto, integrações financeiras.
* **Composição (ADR-002):** DI manual em `bootstrap.ts`. Classes só em `models/` e `facades/`.
* **Fronteiras (ADR-002, ADR-005):** um módulo só importa outro por `modules/<outro>/facades/`. Nada de `JOIN` ou query em tabela de outro contexto.
* **Perfis:** apenas `STUDENT`, `TEACHER`, `COORDINATOR` e `ADMINISTRATIVE_STAFF`. Hierarquia de gestão de contas no ADR-014.
* **Autenticação (ADR-012):** JWT em Cookie `HttpOnly`, verificado em memória pelo hook `createAuthenticator` (`onRequest`), seguido de `requireRoles`. Ownership é checado nos services.
* **IDs (ADR-008):** `UUIDv7` gerado no domínio. Nada de `SERIAL` ou `UUIDv4` como PK.
* **Idempotência (ADR-009, ADR-013, ADR-015):** toda escrita exige `X-Idempotency-Key` (UUIDv4); todo `Input` de comando recebe `idempotencyKey`; constraints `UNIQUE` sempre nomeadas; replay devolve o resultado original; reuso indevido = `422 <BC>_IDEMPOTENCY_KEY_CONFLICT`.
* **Costuras entre contextos (ADR-023):** a matriz da Seção 7.2.1 do 01 é a lista completa. O service consumidor depende da **interface** `<nome>-contract.ts` do contexto provedor, nunca da classe real ou do *stub*. O *stub* implementa a mesma interface e é estrito (regra 2 da Seção 1.2 do 04). Facades internas (`*QueryFacade`, Seção 7.2.2) não têm *stub*.
* **Transações entre contextos (ADR-016):** use `TransactionContext`; Facades de comando aceitam `transaction?`.
* **Concorrência (ADR-003):** `version` no `WHERE` do `UPDATE` de `classroom_groups`.
* **Paginação (ADR-020):** sempre `page`/`limit` via `shared/http/pagination.ts`, resposta `{ data, meta: { page, limit, total } }`.
* **Erros:** formato RFC 7807 do 03; `code` de domínio só os definidos nas fábricas `*DomainError` do 01. Código genérico é o nome real do status HTTP (ADR-022): `503` é `SERVICE_UNAVAILABLE`, `504` é `GATEWAY_TIMEOUT`, `502` é `BAD_GATEWAY`, `500` é `INTERNAL_SERVER_ERROR`.
* **Relatórios (ADR-006):** ≥ 1.000 linhas vão para `report_jobs`, em lotes de 250, com checkpoints.
* **Logs (ADR-010):** Pino com `correlationId`; nunca logar `password`, `passwordHash`, `cookie`, `authorization`, `cpf`, `cnpj`.

### Proibido para o agente

* Inventar endpoint, campo, status, código de erro, tabela ou coluna que não esteja nos specs.
* Inventar método, campo ou DTO de Facade, ou chamar uma Facade de outro contexto por um método que não está na matriz de costuras (Seção 7.2.1 do 01).
* Escrever ou editar migrations à mão (`core/drizzle/`).
* Adicionar dependência npm sem pedir.
* Alterar a estrutura de pastas, o `module-boundaries.test.ts` ou um ADR sem pedido explícito.

---

## 6. Quando a spec não responde

1. Pare e liste as perguntas, citando o arquivo e o trecho exato.
2. Proponha a resposta como alteração no spec (e, se for decisão de arquitetura, como novo ADR na Seção 7.5 do 01).
3. Só implemente depois da aprovação. Decisões tomadas no código precisam virar ADR, nunca apenas um comentário.

---

## 7. Antes de entregar

- [ ] `npm --prefix core run typecheck` e `npm --prefix core test` passam (no repositório `singular`).
- [ ] Os cenários do 04 aplicáveis à tarefa existem e passam, incluindo casos negativos e de borda.
- [ ] Nenhum arquivo foi criado fora da Seção 3 e nenhum utilitário da Seção 2 foi duplicado.
- [ ] Costura nova ou alterada: contrato no 01, linha na matriz 7.2.1 e `IT-FAC-*` no 04, antes do código.
- [ ] Se algum spec mudou: `node tools/specs-check.mjs --fix` passa (no repositório `singular-specs`) e os diagramas afetados foram atualizados.
- [ ] O PR segue `ai-guidelines/pull-request-template-code-repo.md`.

Quem não usa agente integrado deve seguir `ai-guidelines/web-llm-workflow.md`.
