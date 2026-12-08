# Singular — Especificações e Governança

Fonte única da verdade da engenharia do **Singular**, sistema de gestão acadêmica presencial do **Colégio Sanquim** (Mogi Mirim – SP). O código fica no repositório [`singular`](https://github.com/FelipeSoft/singular).

---

## 1. Primeiro uso (5 minutos)

1. Clone os dois repositórios **na mesma pasta**, lado a lado:

```bash
mkdir singular-workspace && cd singular-workspace
git clone https://github.com/FelipeSoft/singular.git
git clone https://github.com/FelipeSoft/singular-specs.git
```

```text
singular-workspace/
├── singular/          # código
└── singular-specs/    # este repositório
```

2. Escolha como vai trabalhar:

| Você tem… | Faça assim |
| :--- | :--- |
| Um agente de código na máquina (Claude Code, Cursor, Codex, Copilot…) | Abra o agente na pasta `singular-workspace/` e comece **toda** tarefa com o prompt da Seção 2. |
| Só um LLM pelo navegador (ChatGPT, Gemini, Claude.ai…) | Siga [`ai-guidelines/web-llm-workflow.md`](ai-guidelines/web-llm-workflow.md). |

---

## 2. Prompt inicial para o agente

Copie, troque `<bc>` e `<tarefa>` e envie:

> Leia `singular-specs/AGENTS.md` inteiro e siga-o como regra. Depois leia, nos quatro arquivos de `singular-specs/specs/`, o recorte do Bounded Context `<bc>` e os ADRs da Seção 7.5 do `01`. A tarefa é: `<tarefa>`. Antes de escrever código, liste suas dúvidas e um mini-plano com os arquivos que vai criar ou alterar, usando só as pastas da Seção 3 do AGENTS.md e reutilizando o que já existe em `singular/core/src/shared/` e `singular/core/src/test-support/`. Espere minha resposta.

O `AGENTS.md` já diz ao agente qual é a estrutura oficial, o que reutilizar, o que é proibido e como validar a entrega.

---

## 3. O que tem aqui

| Caminho | Para quê |
| :--- | :--- |
| [`AGENTS.md`](AGENTS.md) | Regras para qualquer agente de IA: estrutura de pastas, o que reutilizar, proibições, checklist. |
| [`specs/01-technical-spec.md`](specs/01-technical-spec.md) | Domínio (DDD), contratos de services e Facades, máquinas de estado e **ADRs** (Seção 7.5). |
| [`specs/02-database-schema.md`](specs/02-database-schema.md) | DDL do PostgreSQL. |
| [`specs/03-api-contracts.md`](specs/03-api-contracts.md) | Endpoints REST, payloads, erros e padrões globais (cookie, idempotência, paginação). |
| [`specs/04-test-scenarios.md`](specs/04-test-scenarios.md) | Cenários de teste obrigatórios (`UT-*`, `IT-*`, `E2E-*`, `CONC-*`, `PERF-*`). |
| [`specs/05-frontend-spec.md`](specs/05-frontend-spec.md) | Frontend (`singular/web`): guias de navegação por perfil, consumo da API, upload, design system e paleta de cores. Rascunho com pendências. |
| [`database-schema.sql`](database-schema.sql) | Cópia gerada do SQL do `02` (não edite à mão). |
| [`diagrams/`](diagrams/) | Diagramas Mermaid (mapa de costuras entre contextos, casos de uso, classes, ER, atividades). |
| [`ai-guidelines/`](ai-guidelines/) | Fluxo para LLM via navegador e template de PR do repositório de código. |
| [`tools/`](tools/) | `specs-check.mjs` (consistência dos specs) e `context-pack.mjs` (pacote de contexto para LLM web). |

---

## 4. Como trabalhar em um slice

Cada integrante cuida de um Bounded Context e segue os passos da Seção 4 do `AGENTS.md`:

0. Clarificação (perguntas + plano)
1. Domínio + testes unitários
2. Persistência + testes de integração
3. Facades + *stubs* das Facades de outros contextos
4. Services, rotas e testes HTTP
5. Revisão de cobertura contra o `04`

**Não espere o outro terminar:** a **matriz de costuras** (`01`, Seção 7.2.1) mostra, método a método, o que cada contexto consome dos outros e o que precisa oferecer. Se o seu slice consome a Facade de um contexto que ainda não existe, use um *stub* tipado em `singular/core/src/test-support/` com a assinatura exata do `01` e troque pela Facade real quando ela chegar, seguindo a Seção 7.2.3 (a troca é uma linha na composição). Os testes `E2E-*` rodam em conjunto, só quando todos os slices envolvidos estiverem prontos.

O módulo `identity-access-management` já está implementado e é o **modelo** para os demais.

---

## 5. Mudando os specs

* Nenhuma regra de negócio, contrato de Facade, endpoint ou tabela muda só no código. Primeiro o spec, depois o código.
* Decisão de arquitetura nova vira **ADR** na Seção 7.5 do `01`.
* Achou lacuna ou contradição? Registre a dúvida citando o trecho exato e combine a resposta com o time antes de implementar.
* Depois de editar qualquer spec, rode:

```bash
node tools/specs-check.mjs --fix
```

Ele regenera o `database-schema.sql` e acusa códigos de erro sem definição ou com status errado, Facades sem contrato, divergências entre a matriz de costuras e os contratos, IDs de teste inexistentes, rotas e códigos citados no `05` que não existem no `03`/`01`, constraints `UNIQUE` sem nome e perfis inválidos. Atualize também os diagramas afetados.
