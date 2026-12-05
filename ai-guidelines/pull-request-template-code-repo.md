## Resumo da Entrega
- **Bounded Context:** (ex.: `Enrollments`, `Lessons`, `Attendance Tracking`, `Academic Catalog`, `People Management`, `IAM`)
- **Camada(s) afetada(s):** [ ] Domain  [ ] Service/Application  [ ] Repository  [ ] Controller/View  [ ] Facade
- **Cenários de Teste cobertos (`04-test-scenarios.md`):** 
- **O que foi implementado:** 

---

## Checklist de Auto-Revisão (Obrigatório antes do Review)

### 1. Fronteiras e Estrutura (ADRs 001, 002 e 005)
- [ ] **Isolamento de Contexto:** Não importei arquivos internos (`domain`, `repositories`, `services`) nem fiz queries cruzadas em tabelas de outro *Bounded Context* — toda comunicação externa usa apenas **Facades**.
- [ ] **Separação de Camadas:** Regras de negócio e máquinas de estado estão isoladas no `Domain`/`Services` (sem SQL no controller e sem regra HTTP no domínio).
- [ ] **Estilo do Projeto:** Mantive o padrão funcional do Fastify com composição explícita no `bootstrap.ts` (sem *decorators* ou contêineres automáticos de DI).

### 2. Padrões Técnicos (Quando aplicável à tarefa)
- [ ] **Identificadores (ADR-008):** Entidades criadas geram ID próprio no domínio usando **`UUIDv7`**.
- [ ] **Persistência e Concorrência (ADRs 003, 007 e 009):** Queries usam Drizzle ORM tipado; endpoints de escrita exigem/tratam `X-Idempotency-Key` (UUIDv4) e operações concorrentes respeitam versionamento otimista (`version`).
- [ ] **Segurança e Logs (Seção 7.4 e ADR-010):** Rotas validam permissão de acesso (RBAC / Ownership) e nenhum dado sensível (`password`, `passwordHash`, `authorization`, `cpf`) vaza nos logs ou respostas.

### 3. Qualidade e Curadoria de IA
- [ ] **Testes:** Os casos de teste previstos na especificação para esta tarefa (unitários, integração, concorrência e/ou E2E) estão implementados e passando.
- [ ] **Curadoria do Código Gerado:** Li todo o diff gerado pelo agente de IA e removi arquivos, comentários, dependências ou abstrações desnecessárias que não estavam na spec.
