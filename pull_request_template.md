## Resumo da Entrega
- **Bounded Context:** (ex.: `Enrollments`, `Lessons`, `Attendance`, `Academic Catalog`, `People Management`, `IAM`)
- **Camada(s) afetada(s):** [ ] Domain  [ ] Service/Application  [ ] Repository  [ ] Controller/View  [ ] Facade
- **O que foi implementado:** 

---

## Checklist de Auto-Revisão

### 1. Fronteiras e Estrutura (ADR-001 e ADR-002)
- [ ] **Isolamento de Contexto:** Não importei arquivos internos (`domain`, `repositories`, `services`) de outro *Bounded Context* — qualquer comunicação externa usa apenas **Facades**.
- [ ] **Separação de Camadas:** Regras de negócio estão isoladas no `Domain`/`Services` (sem SQL no controller e sem regra HTTP no domínio).
- [ ] **Estilo do Projeto:** Mantive o padrão funcional com composição explícita no `bootstrap.ts` (sem *decorators*).

### 2. Padrões Técnicos (Quando aplicável à tarefa)
- [ ] **Identificadores (ADR-008):** Entidades criadas geram ID próprio usando **`UUIDv7`**.
- [ ] **Persistência e Concorrência (ADRs 003, 007 e 009):** Queries usam Drizzle ORM tipado; endpoints de escrita tratam `X-Idempotency-Key` e operações concorrentes respeitam versionamento otimista.
- [ ] **Segurança (Seção 7.4):** Rotas validam permissão de acesso (RBAC) e nenhum dado sensível vaza nos logs.

### 3. Qualidade e Curadoria de IA
- [ ] **Testes:** Os casos de teste previstos na especificação para esta tarefa estão implementados e passando.
- [ ] **Revisão do Código Gerado:** Li todo o código gerado pelo agente de IA (Claude Code / Cursor) e removi arquivos, comentários ou abstrações desnecessárias que não estavam na spec.
