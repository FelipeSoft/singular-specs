## Descrição do PR
<!-- Descreva brevemente qual caso de uso ou parte do Bounded Context foi implementada -->
- **Bounded Context:** (ex.: `Enrollments`, `Lessons`, `Attendance Tracking`, `Academic Catalog`, `People Management`, `IAM`)
- **O que foi feito:** 

---

## Checklist de Auto-Revisão (Obrigatório antes do Review)

### 1. Arquitetura e Fronteiras (ADRs 001 e 002)
- [ ] **Isolamento de Módulo:** Não importei repositórios, entidades ou tabelas de outro *Bounded Context* (toda comunicação entre módulos foi feita exclusivamente via **Facades**).
- [ ] **MVC Adaptado + DDD:** As regras de negócio e transições de estado estão protegidas dentro do `Domain` (sem lógica de negócio vazando para `Controllers` ou `Repositories`).
- [ ] **Estilo Funcional:** Segui o padrão do Fastify com injeção manual de dependências via `bootstrap.ts` (sem uso de *decorators* ou mágica de runtime).

### 2. Banco de Dados, Concorrência e Resiliência (ADRs 003, 007, 008 e 009)
- [ ] **Chaves Primárias:** Novas entidades geram seus próprios IDs no domínio usando **`UUIDv7`** (nada de `UUIDv4` ou `SERIAL` como PK).
- [ ] **Idempotência:** Endpoints de escrita (`POST`, `PUT`, `PATCH`, `DELETE`) exigem o header `X-Idempotency-Key` (UUIDv4) e tratam duplicidade no banco.
- [ ] **Lock Otimista:** Operações críticas de concorrência (como reserva/liberação de vagas) verificam a coluna `version` no `UPDATE`.

### 3. Segurança e Observabilidade (Seção 7.4 e ADR-010)
- [ ] **RBAC e Ownership:** A rota valida o perfil do usuário (`STUDENT`, `TEACHER`, `SECRETARY`, `COORDINATOR`) e garante que alunos acessem apenas seus próprios dados.
- [ ] **Privacidade (LGPD):** Nenhum dado sensível (`password`, `passwordHash`, `token`, `cpf`) está sendo exposto em logs ou respostas de erro.

### 4. Qualidade e Testes
- [ ] Todos os **testes unitários** (incluindo transições proibidas da máquina de estados) estão passando.
- [ ] Os **testes de integração / E2E / concorrência** referentes a este caso de uso foram implementados e estão passando.
- [ ] Revise o código gerado pelo agente de IA (Claude Code / Cursor) removendo arquivos, abstrações ou dependências desnecessárias.
