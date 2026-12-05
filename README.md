# Singular — Especificação Técnica e Arquitetura (Colégio Sanquim)

Repositório central de governança, modelagem de domínio (DDD), contratos técnicos, cenários de teste e registros de decisão arquitetural (**ADRs**) do **Singular**, sistema de gestão acadêmica presencial do **Colégio Sanquim** (Mogi Mirim – SP).

> **Nota:** Este repositório contém exclusivamente a **fonte única da verdade (Single Source of Truth)** da engenharia do sistema. O código-fonte da aplicação reside nos repositórios de implementação (`singular-backend` e `singular-frontend`).

---

## Sumário de Navegação

- [1. Visão Geral e Propósito](#-1-visão-geral-e-propósito)
- [2. Estrutura do Repositório](#-2-estrutura-do-repositório)
- [3. Ordem de Leitura ("Do Miolo para Fora")](#-3-ordem-de-leitura-do-miolo-para-fora)
- [4. Fluxo de Trabalho com AI Coding Agents](#-4-fluxo-de-trabalho-com-ai-coding-agents)
- [5. Governança e Alteração de Especificações](#-5-governança-e-alteração-de-especificações)

---

## 1. Visão Geral e Propósito

Este repositório foi desenhado para viabilizar o desenvolvimento paralelo e seguro entre múltiplos integrantes da equipe, utilizando **Spec-Driven Development** aliado a **AI Coding Agents** (Claude Code, Cursor, Codex).

Os objetivos principais desta documentação são:
1. **Isolar Bounded Contexts:** Permitir que cada integrante construa seu módulo de forma independente, comunicando-se exclusivamente via *Facades* públicas.
2. **Prevenir Alucinações de IA:** Fornecer regras determinísticas de stack (Fastify funcional, Drizzle ORM, PostgreSQL, UUIDv7, Idempotência e Lock Otimista) e limites explícitos de escopo.
3. **Garantir Qualidade Objetiva:** Definir previamente os critérios de aceite e cenários de teste (unitários, integração, concorrência e E2E) para cada módulo.

---

## 2. Estrutura do Repositório

| Caminho | Descrição |
| :--- | :--- |
| [`specs/01-technical-spec.md`](specs/01-technical-spec.md) | **Documento Mestre:** Contexto, Linguagem Ubíqua, RFs, RNFs, Modelo de Domínio (DDD), Contratos (Restrições/Garantias), Máquinas de Estado, Visão Macro/Micro e ADRs (001 a 010). |
| [`specs/02-database-schema.md`](specs/02-database-schema.md) | **Persistência:** Modelagem relacional completa no PostgreSQL, tabelas de domínio, tabelas *append-only* (`*_events`), fila de relatórios (`report_jobs`), chaves `UUIDv7` e índices compostos. |
| [`specs/03-api-contracts.md`](specs/03-api-contracts.md) | **Contratos HTTP:** Especificação dos endpoints RESTful, headers obrigatórios (`Authorization`, `X-Idempotency-Key`, `X-Correlation-Id`), payloads JSON, status codes e erros padronizados. |
| [`specs/04-test-scenarios.md`](specs/04-test-scenarios.md) | **Qualidade e Verificação:** Matriz de casos de teste por *Bounded Context* cobrindo domínio puro, integração com banco, testes de concorrência (`Promise.all`) e fluxos E2E. |
| [`ai-guidelines/AGENTS.md`](ai-guidelines/AGENTS.md) | **Contexto para Agentes de IA:** Regras condensadas para orientar o Claude Code / Cursor dentro do repositório de backend. |
| [`ai-guidelines/pr-template-code-repo.md`](ai-guidelines/pr-template-code-repo.md) | **Checklist de Código:** Template de auto-revisão utilizado nos Pull Requests do repositório de código. |

---

## 3. Ordem de Leitura ("Do Miolo para Fora")

A implementação de qualquer funcionalidade deve seguir rigorosamente a arquitetura centrada no domínio, partindo do núcleo puro de negócio para as bordas de infraestrutura:

1. **Passo 1 — O Miolo (`01-technical-spec.md`):** Leia a seção do seu *Bounded Context* (Seção 4), seus Contratos (Seção 5) e Máquinas de Estado (Seção 6). Implemente primeiro as entidades puras, DTOs, Enums e seus **testes unitários**.
2. **Passo 2 — A Persistência (`02-database-schema.md`):** Consulte o schema das tabelas do seu módulo e implemente os *Repositories* com Drizzle ORM (reidratando entidades via `.with()`).
3. **Passo 3 — As Fronteiras (`01-technical-spec.md` - Seção 7.2):** Exponha ou consuma apenas as `Facades` públicas para comunicação com outros *Bounded Contexts*.
4. **Passo 4 — A Borda HTTP (`03-api-contracts.md`):** Implemente os *Services*, *Controllers* (Fastify) e *Views/Presenters* (JSON, PDF ou CSV).
5. **Passo 5 — A Validação (`04-test-scenarios.md`):** Implemente e execute os testes de integração, concorrência e E2E descritos para o seu contexto.

---

## 4. Fluxo de Trabalho com AI Coding Agents

Para manter a consistência arquitetural durante a geração de código assistida por IA:

1. Mantenha este repositório clonado em uma pasta irmã ao repositório de backend (ex.: `../singular-specs`) ou referencie os arquivos diretamente no prompt do **Claude Code / Cursor**.
2. Ao iniciar uma tarefa, instrua o agente a ler primeiro o [`ai-guidelines/AGENTS.md`](ai-guidelines/AGENTS.md) e o recorte específico do seu *Bounded Context* nos arquivos da pasta `specs/`.
3. **Nunca gere um módulo inteiro em um único prompt.** Quebre a entrega em etapas pequenas (Domínio → Repositório → Service/Facade → Controller/Testes).
4. Revise todo o código gerado pela IA utilizando o checklist de auto-revisão antes de abrir o Pull Request no repositório de código.

---

## 5. Governança e Alteração de Especificações

* **Imutabilidade durante a Sprint:** Nenhuma regra de negócio, assinatura de `Facade`, contrato de API ou schema de banco deve ser alterado unilateralmente no código sem antes ser aprovado neste repositório.
* **Encontrou uma brecha ou dúvida?** Abra uma *Issue* utilizando o template `Spec Clarification` detalhando o cenário encontrado.
* **Proposta de mudança técnica:** Abra um Pull Request neste repositório atualizando o documento correspondente (ou propondo uma nova `ADR`) para revisão e aprovação da liderança técnica.
