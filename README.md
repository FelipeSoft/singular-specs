# Singular — Especificação Técnica e Arquitetura (Colégio Sanquim)

Repositório central de governança, modelagem de domínio (DDD), contratos técnicos, cenários de teste e registros de decisão arquitetural (**ADRs**) do **Singular**, sistema de gestão acadêmica presencial do **Colégio Sanquim** (Mogi Mirim – SP).

> **Nota:** Este repositório contém exclusivamente a **fonte única da verdade (Single Source of Truth)** da engenharia do sistema. O código-fonte da aplicação reside no repositório de implementação ([`singular`](https://github.com/FelipeSoft/singular)).

## 1. Visão Geral e Propósito

Este repositório foi desenhado para viabilizar o desenvolvimento paralelo e seguro entre múltiplos integrantes da equipe, utilizando **Spec-Driven Development** aliado a **AI Coding Agents** (Claude Code, Cursor, Codex).

Os objetivos principais desta documentação são:

1. **Isolar Bounded Contexts:** Permitir que cada integrante construa seu módulo de forma independente, comunicando-se exclusivamente via *Facades* públicas ou *stubs/mocks* tipados durante o desenvolvimento.

2. **Prevenir Alucinações de IA:** Fornecer regras determinísticas de stack (Fastify, Drizzle ORM, PostgreSQL, UUIDv7, Cookie `HttpOnly`, Idempotência e Lock Otimista) e limites explícitos de escopo.

3. **Garantir Qualidade Objetiva:** Definir previamente os critérios de aceite e cenários de teste (unitários, integração, concorrência e E2E) para cada *Vertical Slice*.

## 2. Estrutura do Repositório

| Caminho | Descrição |
| :--- | :--- |
| [`specs/01-technical-spec.md`](specs/01-technical-spec.md) | **Documento Mestre:** Contexto, Linguagem Ubíqua, RFs, RNFs, Modelo de Domínio (DDD), Contratos (Restrições/Garantias), Máquinas de Estado, Visão Macro/Micro e ADRs (001 a 010). |
| [`specs/02-database-schema.md`](specs/02-database-schema.md) | **Persistência:** Modelagem relacional completa no PostgreSQL, enums, tabelas de domínio, tabelas de auditoria (`*_events`), fila de relatórios (`report_jobs`), chaves `UUIDv7` e índices. |
| [`specs/03-api-contracts.md`](specs/03-api-contracts.md) | **Contratos HTTP:** Especificação dos endpoints RESTful, autenticação via Cookie `HttpOnly`, headers obrigatórios (`X-Idempotency-Key`, `X-Correlation-Id`), payloads JSON, status codes e erros padronizados. |
| [`specs/04-test-scenarios.md`](specs/04-test-scenarios.md) | **Qualidade e Verificação:** Matriz de casos de teste por *Bounded Context* cobrindo domínio puro (`UT-*`), integração (`IT-*`), segurança/LGPD (`IT-SEC-*`), idempotência (`IT-IDEMP-*`), relatórios (`IT-REP-*`), E2E (`E2E-*`) e concorrência/performance (`CONC-*` / `PERF-*`). |

## 3. Regra de Ouro: Não Esperar o Outro Terminar (Stubs, Mocks e Testes Locais)

Durante a execução do seu *Vertical Slice* (`VS-XX`), **você não deve parar ou esperar outro integrante concluir um *Bounded Context* produtor para desenvolver e testar sua feature**.

1. **Proibição de importar repositórios internos de outro BC:** Nenhum código ou teste de um *Bounded Context* pode importar o repositório interno de outro contexto. Toda comunicação entre contextos acontece exclusivamente pela interface da *Facade* ou *QueryFacade* correspondente.

2. **Uso de *Stubs* e *Mocks* tipados na fase de construção:** Quando o seu *slice* consumir uma *Facade* de outro contexto que ainda não foi implementada ou mergeada na branch principal:

   * Instrua o agente a criar um **stub/fake tipado** na camada de teste/infraestrutura de desenvolvimento que implemente exatamente a assinatura do método definida na especificação.

   * Cubra nos testes tanto os retornos esperados do *happy path* quanto as falhas/limites definidos em [`specs/04-test-scenarios.md`](specs/04-test-scenarios.md) (ex.: turma sem vagas, conflito de versão, membro inativo, fora do expediente escolar, relatório expirado).

3. **Troca pelo contrato real na integração e E2E final:** Assim que o *Bounded Context* produtor publicar a *Facade* real, substitua o *stub* pela implementação real, rode os testes de integração (`IT-FAC-*`) e, **somente quando todos os *slices* necessários estiverem prontos**, execute a bateria **End-to-End (E2E)** integrada de ponta a ponta com todo o time.

## 4. Fluxo de Trabalho com AI Coding Agents (Spec-First, Steps 1 a 5)

Siga este roteiro passo a passo ao trabalhar com o seu agente de IA para cada *Vertical Slice*:

### Etapa 0 — Clarificação *Spec-First* (Antes de Escrever Código de Produção)

Nunca peça para o agente *"implementar o slice inteiro de uma vez"*. Comece lendo a especificação e forçando o agente a levantar dúvidas antes de codar:

1. **Aponte os arquivos de referência:** Diga ao agente quais documentos ele deve ler primeiro (`specs/01-technical-spec.md`, `specs/02-database-schema.md`, `specs/03-api-contracts.md` e `specs/04-test-scenarios.md`) no recorte do seu *Vertical Slice*.

2. **Peça perguntas objetivas:** Solicite que o agente liste dúvidas, ambiguidades ou dependências externas antes de alterar o código.

3. **Responda em lote de forma curta e objetiva:** Responda apenas o necessário para fechar o entendimento, alinhando com a spec ou abrindo esclarecimento se houver lacuna real.

4. **Exija um mini-plano antes do código:** Peça que o agente apresente o plano de arquivos, contratos de *Facade*/*stubs* e cenários de teste antes de iniciar a implementação.

> **Exemplo de prompt para clarificação *spec-first*:**
> *"Leia `specs/01-technical-spec.md`, `specs/02-database-schema.md`, `specs/03-api-contracts.md` e `specs/04-test-scenarios.md` para o slice `[VS-XX - Nome do Bounded Context]`. Antes de escrever qualquer código de produção, liste todas as dúvidas ou ambiguidades que você encontrar na spec para este slice e proponha um mini-plano seguindo os Steps 1 a 5, indicando quais Facades externas precisarão de stubs/mocks tipados até estarem prontas."*

### Step 1 — O Miolo (Domínio Puro + Testes Unitários `UT-*`)

* **O que pedir ao agente:** Implementar entidades, *props*, *inputs*, enums, regras de negócio, transições da máquina de estados e erros de domínio do seu *Bounded Context* (conforme `specs/01-technical-spec.md`), sem depender de banco de dados, HTTP ou S3.

* **Validação:** Criar e executar os testes unitários (`UT-*`) cobrindo caminho feliz, estados inválidos, valores limítrofes (*boundary values*) e ausência de efeitos colaterais em falhas.

### Step 2 — A Persistência (Schema, Repositórios e Reidratação `.with()`)

* **O que pedir ao agente:** Alinhar as tabelas, enums, constraints e índices do seu escopo conforme [`specs/02-database-schema.md`](specs/02-database-schema.md), implementar os repositórios com reidratação via `.with()`, suporte a `idempotencyKey`, auditoria (`*_events`) e *optimistic lock* quando aplicável.

* **Validação:** Testar persistência, *round-trip* de agregados e restrições de unicidade/integridade no banco.

### Step 3 — As Fronteiras (*Facades* Próprias + *Stubs/Mocks* das Externas)

* **O que pedir ao agente:** Implementar as *Facades* e *QueryFacades* expostas pelo seu *Bounded Context* conforme [`specs/01-technical-spec.md`](specs/01-technical-spec.md), e criar **stubs/mocks tipados** para as *Facades* de outros *Bounded Contexts* que o seu slice consome enquanto o time vizinho ainda não finalizou.

* **Validação:** Garantir que nenhum service ou teste acesse repositório interno de outro *Bounded Context* diretamente, e testar as costuras com *stubs/mocks* simulando sucesso e falha.

### Step 4 — A Borda HTTP (*Services*, *Controllers* REST e Erros RFC 7807)

* **O que pedir ao agente:** Implementar os *Application Services*, rotas REST, autenticação/RBAC (Cookie `HttpOnly`), validação de `X-Idempotency-Key` (`UUIDv4`), payloads e respostas padronizadas em RFC 7807 (`application/problem+json`) conforme [`specs/03-api-contracts.md`](specs/03-api-contracts.md).

* **Validação:** Executar os testes de integração (`IT-*`, `IT-SEC-*`, `IT-IDEMP-*`, `IT-REP-*`) usando os *stubs* onde necessário para validar a feature de ponta a ponta dentro do seu escopo.

### Step 5 — Validação do Slice, Troca de Stubs e E2E Final em Conjunto

* **O que pedir ao agente:** Revisar a cobertura dos cenários do seu *slice* em [`specs/04-test-scenarios.md`](specs/04-test-scenarios.md), remover gambiarras e rodar a suíte completa do seu módulo.

* **Integração e E2E coletivo:**

  1. Quando o *Bounded Context* produtor publicar a *Facade* real, substitua o *stub* pela *Facade* real e valide as integrações (`IT-FAC-*`) e cenários de concorrência (`CONC-*`).

  2. **Somente após todos os *slices* envolvidos estarem prontos**, o time executa em conjunto os fluxos **End-to-End (`E2E-*`)** no ambiente integrado para validar o sistema completo de ponta a ponta.

## 5. Governança e Alteração de Especificações

* **Imutabilidade durante a execução:** Nenhuma regra de negócio, assinatura de *Facade*, contrato de API ou schema de banco deve ser alterado unilateralmente no código sem alinhamento prévio na especificação.

* **Dúvida ou lacuna encontrada na spec?** Registre o ponto de clarificação com base no trecho exato da especificação e aplique a resolução acordada de forma consistente nos arquivos em `specs/`.

* **Antes de abrir o PR:** Revise o código gerado e confirme que todos os cenários aplicáveis do seu *Vertical Slice* em [`specs/04-test-scenarios.md`](specs/04-test-scenarios.md) estão passando.