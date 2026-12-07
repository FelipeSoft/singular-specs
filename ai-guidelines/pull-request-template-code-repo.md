## Resumo da Entrega
- **Bounded Context:** (ex.: `Enrollments`, `Lessons`, `Attendance Tracking`, `Academic Catalog`, `People Management`, `IAM`, `Reports`)
- **Camada(s) afetada(s):** [ ] Domain  [ ] Service/Application  [ ] Repository  [ ] Controller/View  [ ] Facade
- **Cenários de Teste cobertos (`04-test-scenarios.md`):** 
- **ADRs aplicados ou criados (`01-technical-spec.md` §7.5):** 
- **O que foi implementado:** 

---

## Checklist de Auto-Revisão (Obrigatório antes do Review)

### 1. Fronteiras e Estrutura (ADRs 001, 002 e 005)
- [ ] **Isolamento de Contexto:** Não importei arquivos internos (`domain`, `repositories`, `services`) nem fiz queries cruzadas em tabelas de outro *Bounded Context* — toda comunicação externa usa apenas **Facades**.
- [ ] **Separação de Camadas:** Regras de negócio e máquinas de estado estão isoladas no `Domain`/`Services` (sem SQL no controller e sem regra HTTP no domínio).
- [ ] **Estilo do Projeto:** Mantive o padrão funcional do Fastify com composição explícita no `bootstrap.ts` (sem *decorators* ou contêineres automáticos de DI).
- [ ] **Costuras (ADR-023):** Toda chamada a outro contexto está na matriz da Seção 7.2.1 do `01`, o service depende da interface `<nome>-contract.ts` e o *stub* em `test-support/` implementa a mesma interface. Troquei *stub* por Facade real? Só na composição (`server.ts`/`bootstrap.ts`) e com os `IT-FAC-*` da linha passando.
- [ ] **Estrutura de Pastas (ADR-021):** Não criei pastas fora de `controllers/`, `views/`, `facades/` e `models/{domain,services,repositories}/`, nem dupliquei utilitários de `shared/` e `test-support/` (ver `AGENTS.md` §2). O `module-boundaries.test.ts` passa sem alterações.

### 2. Padrões Técnicos (Quando aplicável à tarefa)
- [ ] **Identificadores (ADR-008):** Entidades criadas geram ID próprio no domínio usando **`UUIDv7`**.
- [ ] **Persistência e Concorrência (ADRs 003, 007, 009, 013 e 015):** Queries usam Drizzle ORM tipado; constraints `UNIQUE` nomeadas; migrations geradas pelo `drizzle-kit`; endpoints de escrita exigem/tratam `X-Idempotency-Key` (UUIDv4) e operações concorrentes respeitam versionamento otimista (`version`).
- [ ] **Contratos (ADRs 020, 022 e 03):** Listagens usam `shared/http/pagination.ts`; nenhum endpoint, campo ou código de erro fora dos specs; códigos genéricos seguem o nome do status HTTP (`503` = `SERVICE_UNAVAILABLE`).
- [ ] **Segurança e Logs (Seção 7.4 e ADR-010):** Rotas validam permissão de acesso (RBAC / Ownership) e nenhum dado sensível (`password`, `passwordHash`, `authorization`, `cpf`) vaza nos logs ou respostas.

### 3. Qualidade e Curadoria de IA
- [ ] **Testes:** Os casos de teste previstos na especificação para esta tarefa (unitários, integração, concorrência e/ou E2E) estão implementados e passando.
- [ ] **Decisões Novas:** Toda decisão tomada durante a tarefa que não estava na spec virou ADR ou alteração de spec (nada só em comentário de código).
- [ ] **Curadoria do Código Gerado:** Li todo o diff gerado pelo agente de IA e removi arquivos, comentários, dependências ou abstrações desnecessárias que não estavam na spec.
