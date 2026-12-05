# AGENTS.md — Diretrizes de Engenharia e Arquitetura (Singular)

Este arquivo define as regras obrigatórias de arquitetura, estilo de código e restrições técnicas para qualquer agente de AI Coding atuando no projeto **Singular** (Sistema de Gestão Acadêmica — Colégio Sanquim).

> **Fonte da Verdade:** Antes de escrever qualquer código, consulte os documentos em `../singular-specs/specs/` (`01-technical-spec.md`, `02-database-schema.md`, `03-api-contracts.md`, `04-test-scenarios.md`). Nunca invente campos, status ou endpoints que não estejam documentados.

---

## 1. Fluxo de Implementação ("Do Miolo para Fora")
Implemente cada tarefa estritamente na seguinte ordem, validando os testes a cada etapa:
1. **Domain (`models/domain/`):** Entidades puras, Value Objects, Snapshots, DTOs, Enums e Domain Events. Zero dependência de framework HTTP ou ORM.
2. **Unit Tests:** Testes unitários cobrindo todas as regras de negócio e transições (permitidas e proibidas) das máquinas de estado.
3. **Repository (`models/repositories/`):** Persistência no PostgreSQL via Drizzle ORM, reidratando entidades exclusivamente via `.with(snapshot)` e serializando via `.toSnapshot()`.
4. **Services & Facades (`models/services/` e `facades/`):** Casos de uso e contratos públicos de comunicação entre módulos.
5. **Controllers & Views (`controllers/` e `views/`):** Rotas Fastify, validação de entrada, *Presenters* JSON e geradores de relatórios (PDF/CSV).
6. **Integration, Concurrency & E2E Tests:** Validação contra `04-test-scenarios.md`.

---

## 2. Regras Arquiteturais Inegociáveis (ADRs)

### Stack e Paradigma (ADR-001 & ADR-007)
* **Linguagem & Runtime:** TypeScript estrito (`strict: true`) sobre Node.js.
* **Web Framework:** **Fastify** com estilo funcional. **PROIBIDO** usar NestJS, classes de Controller com decorators (`@Controller`, `@Injectable`) ou contêineres automáticos de Injeção de Dependência (`reflect-metadata`).
* **Composição (DI Manual):** Todas as dependências (repositórios, serviços, facades, rotas) devem ser instanciadas e injetadas manualmente via construtores/funções no arquivo `src/bootstrap.ts`.
* **POO Restrita ao Núcleo:** Utilize classes e Orientação a Objetos apenas na camada `models/` (`Domain`, `Services`, `Repositories`) e `Facades`.
* **ORM:** **Drizzle ORM** (`pgTable` funcional). **PROIBIDO** usar Prisma ou TypeORM.

### Fronteiras e MVC Adaptado (ADR-002 & ADR-005)
* **Isolamento Estrito de Bounded Contexts:** Os módulos (`enrollments`, `lessons`, `attendance-tracking`, `people-management`, `identity-access-management`, `academic-catalog`) **NUNCA** devem importar arquivos internos (`domain`, `services`, `repositories`) nem realizar `JOINs` ou queries SQL em tabelas de outro módulo.
* **Comunicação Inter-Módulos:** Toda troca de dados entre Bounded Contexts ocorre de forma síncrona em memória exclusivamente através de **Facades** públicas (`modules/<bc>/facades/`).
* **Camada View:** Como a UI é uma SPA externa (React), a pasta `views/` do backend contém apenas *Presenters* de formatação JSON e geradores de exportação documental (**PDF** e **CSV**).

### Banco de Dados, Concorrência e Resiliência (ADRs 003, 006, 008 & 009)
* **Chaves Primárias (ADR-008):** Todas as entidades devem gerar seus próprios identificadores na camada de domínio usando **`UUIDv7`** (`Enrollment.create()`). **PROIBIDO** usar `SERIAL`/`AUTO_INCREMENT` ou `UUIDv4` como PK.
* **Lock Otimista (ADR-003):** Atualizações concorrentes críticas (como reserva/liberação de vagas em `classroom_groups`) devem validar a coluna `version` na cláusula `WHERE` do `UPDATE` e lançar `OptimisticLockError` em caso de conflito.
* **Idempotência (ADR-009):** Endpoints mutáveis (`POST`, `PUT`, `PATCH`, `DELETE`) exigem o header `X-Idempotency-Key` (UUIDv4). A chave deve ser persistida como coluna `UNIQUE` na própria tabela de domínio (criações) ou na tabela *append-only* de eventos/auditoria (atualizações), tratando a violação de unicidade do PostgreSQL (`23505`) retornando o resultado já processado.
* **Relatórios Assíncronos (ADR-006):** Exportações PDF/CSV acima de **1.000 linhas** devem ser enfileiradas na tabela `report_jobs` do PostgreSQL (consumida via `FOR UPDATE SKIP LOCKED`), processadas em **lotes de 250 registros** com gravação de *checkpoints* de progresso e salvas no **Amazon S3** (entrega via Presigned URL). Nunca carregue relatórios extensos inteiros na memória RAM.

### Segurança e Observabilidade (Seção 7.4 & ADR-010)
* **Senhas e Auth:** Hash de senhas com **`Argon2id`**. Autorização validada via hooks `preHandler` (RBAC: `STUDENT`, `TEACHER`, `SECRETARY`, `COORDINATOR`) e checagem de propriedade (*ownership*) nos serviços.
* **Logs e Rastreabilidade:** Utilize o logger nativo **Pino** integrado ao `AsyncLocalStorage` (`X-Correlation-Id`). Nunca logue dados sensíveis (`password`, `passwordHash`, `authorization`, `cpf`).
* **Fora do Escopo:** **NÃO** implemente recursos de ensino remoto (videoaulas, salas virtuais), integrações financeiras, Redis, RabbitMQ/Kafka ou AWS Athena.

---

## 3. Padrão de Estrutura de Pastas
Respeite rigorosamente esta hierarquia ao criar novos arquivos:

```text
src/
├── bootstrap.ts
├── shared/
└── modules/
    └── <bounded-context>/
        ├── controllers/        # [C] Rotas Fastify e schemas de validação
        ├── views/              # [V] Presenters JSON e geradores PDF/CSV
        ├── facades/            # Contrato público para outros BCs
        └── models/             # [M] Camada de Negócio
            ├── domain/         # Entidades puras, Snapshots, DTOs, Enums, Events
            ├── services/       # Casos de uso da aplicação
            └── repositories/   # Implementação Drizzle/PostgreSQL
```

---

## 4. Checklist Antes de Finalizar uma Tarefa
- [ ] Nenhum import cruza a fronteira interna de outro `modules/<bc>/` sem passar por `facades/`.
- [ ] Entidades encapsulam estado (`private props`) e validam transições de máquina de estado lançando erros de domínio explícitos.
- [ ] Testes unitários, de integração e de concorrência (`Promise.all` para Lock Otimista e `X-Idempotency-Key`) foram criados e estão passando.
