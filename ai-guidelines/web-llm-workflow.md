# Fluxo alternativo: LLM pelo navegador (sem agente integrado)

Use este fluxo se você não consegue rodar um agente de código na sua máquina (Claude Code, Cursor, Codex etc.) e vai usar um LLM pelo navegador, como ChatGPT, Gemini ou Claude.ai.

A ideia é a mesma do agente integrado (`AGENTS.md`), mas em pedaços menores: **um passo por conversa** e **no máximo 2 arquivos por resposta**, para não estourar o limite de saída do modelo.

---

## Pré-requisitos (uma vez só)

1. Node.js 20+ instalado.
2. Os dois repositórios clonados **lado a lado**:

```text
<pasta-de-trabalho>/
├── singular/
└── singular-specs/
```

3. Escolha um LLM com janela de contexto grande (128 mil tokens ou mais). Os pacotes têm de 10 mil a 35 mil tokens.

---

## Passo a passo

### 1. Gere o pacote de contexto do passo

No terminal, dentro de `singular-specs/`:

```bash
node tools/context-pack.mjs <bc> <passo>
```

* `<bc>`: `enrollments`, `lessons`, `attendance-tracking`, `people-management`, `identity-access-management` (ou `iam`), `academic-catalog` ou `reports`.
* `<passo>`:

| Passo | O que o LLM faz | Pasta que ele toca |
| :--- | :--- | :--- |
| `0` | Só perguntas e plano de arquivos, sem código | nenhuma |
| `1` | Domínio + testes unitários | `models/domain/` |
| `2` | Schema Drizzle + repositório + testes de integração | `models/repositories/` |
| `3` | Facades + stubs das Facades de outros contextos | `facades/`, `test-support/` |
| `4` | Services, controllers, views + testes HTTP | `models/services/`, `controllers/`, `views/` |
| `5` | Revisão de cobertura contra o `04` | nenhuma (só lista o que falta) |

O arquivo sai em `singular-specs/out/context-<bc>-passo<N>.md`. Ele já traz o `AGENTS.md`, só as partes dos specs que importam para aquele passo, a lista do que já existe no código e os arquivos do módulo IAM que servem de modelo.

### 2. Abra uma conversa nova e cole o pacote

Uma conversa nova por passo. Arraste o arquivo `.md` para o chat (ou cole o conteúdo) e envie.

O pacote já instrui o LLM a:

1. Responder primeiro com o plano de arquivos do passo.
2. Esperar o seu "ok".
3. Entregar no máximo 2 arquivos completos por resposta e esperar o seu "continue".

### 3. Confira o plano antes de dizer "ok"

Recuse o plano se ele:

* Cria pasta fora de `controllers/`, `views/`, `facades/` ou `models/{domain,services,repositories}/`.
* Recria algo que já existe em `shared/` ou `test-support/` (a lista vem no pacote).
* Inventa endpoint, campo, código de erro ou método de Facade que não está no 01 (a matriz de costuras da Seção 7.2.1 vem no pacote).

Nesses casos, responda apontando a regra do `AGENTS.md` e peça um plano novo.

### 4. Copie os arquivos para o projeto

Para cada arquivo entregue, crie ou substitua o arquivo no caminho indicado dentro de `singular/`. Depois de cada lote, rode no `singular/`:

```bash
npm --prefix core run typecheck
npm --prefix core test
```

Se algo falhar, cole **só a mensagem de erro** na mesma conversa e peça a correção do arquivo afetado.

### 5. Feche o passo e avance

Quando os testes do passo passarem, faça o commit e gere o pacote do passo seguinte (o pacote novo já inclui os arquivos que você acabou de criar).

---

## Dicas para reduzir atrito

* **Resposta cortada no meio?** Escreva "continue exatamente de onde parou, sem repetir".
* **O LLM esqueceu uma regra?** Cole de novo a seção do `AGENTS.md` correspondente, em vez de explicar com suas palavras.
* **Dúvida na spec?** Não deixe o LLM decidir. Leve a dúvida para o time e registre a resposta no spec (ou como ADR) antes de seguir.
* **Pacote grande demais para o seu LLM?** Gere o passo com menos contexto, quebrando o trabalho em subtarefas: por exemplo, peça no passo 4 só os services primeiro e, numa nova conversa, só os controllers.
