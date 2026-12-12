# Especificação de Frontend — Singular

> **Status:** rascunho, com a primeira e a segunda rodadas de clarificação aplicadas (2026-12-07). As perguntas em aberto ficam na Seção 12 com o código **Q-xx** e aparecem no texto como **Em aberto (Q-xx)**. Nada aqui substitui os specs `01` a `04`: se a tela precisa de algo que a API não oferece, o `03` (e, se for o caso, o `01`) muda **antes** do frontend.

# Sumário

1. [Escopo e fontes da verdade](#1-escopo-e-fontes-da-verdade)
2. [Stack e restrições](#2-stack-e-restrições)
3. [Estrutura do `singular/web`](#3-estrutura-do-singularweb)
4. [Sessão e autenticação](#4-sessão-e-autenticação)
5. [Layout principal e navegação](#5-layout-principal-e-navegação)
6. [Consumo da API](#6-consumo-da-api)
7. [Tratamento de erros](#7-tratamento-de-erros)
8. [Fluxo de upload de arquivos](#8-fluxo-de-upload-de-arquivos)
9. [Relatórios](#9-relatórios)
10. [Design system](#10-design-system)
11. [Paleta de cores](#11-paleta-de-cores)
12. [Decisões e perguntas em aberto](#12-decisões-e-perguntas-em-aberto)

---

# 1. Escopo e fontes da verdade

SPA em `pt-BR` para secretaria, coordenação, professores e alunos do Colégio Sanquim (`01`, ADR-001 e ADR-027). Este documento define telas, navegação, padrões de consumo da API e o design system. Regras de negócio, validações de domínio e permissões **não** são decididas aqui.

| Assunto | Fonte | Onde |
| :--- | :--- | :--- |
| Perfis e o que cada um faz | `01-technical-spec.md` | Seção 1.3 (RBAC) e ADR-014 (hierarquia na gestão de contas) |
| Estados e transições (matrícula, solicitação de trancamento, aula, frequência, justificativa, membro, turma, relatório) | `01-technical-spec.md` | Seção 4 (enums `*Status`) e Seção 6 (máquinas de estados) |
| Códigos de erro de domínio | `01-technical-spec.md` | Fábricas `*DomainError` de cada contexto e `FileUploadError` (Seção 4.8.7) |
| Upload de arquivos | `01-technical-spec.md` | Seção 4.8 e ADR-025 / ADR-026 |
| *Polling* de relatórios | `01-technical-spec.md` | Seção 3.4 |
| Stack e pastas do frontend; sessão do SPA | `01-technical-spec.md` | ADR-027 e ADR-028 |
| Contato do aluno nas listagens; trancamento com aprovação e Caixa de Entrada; sala e materiais da aula; testes E2E do frontend | `01-technical-spec.md` | ADR-029, ADR-030, ADR-031 e ADR-032 |
| Colunas e limites de campos (tamanhos, `NOT NULL`, enums) | `02-database-schema.md` | DDL de cada tabela |
| Rotas, payloads, permissões por rota, paginação, erros | `03-api-contracts.md` | "Padrões Globais da API" e a seção de cada Bounded Context |
| Fluxos críticos de ponta a ponta | `04-test-scenarios.md` | Seção 4 (`E2E-01` a `E2E-04`, API) e Seção 6 (`E2E-WEB-01` a `E2E-WEB-10`, navegador, ADR-032) |
| Sessão atual, listagens de relatórios e de justificativas, nome do membro, solicitação de trancamento, contato do aluno | `04-test-scenarios.md` | `IT-IAM-02`, `IT-REP-04`, `IT-ATT-01`, `IT-MEM-01`, `IT-ENR-01`, `IT-FAC-27` e `IT-LES-01` |
| Modelos de tela | Figma do projeto "Singular" | Telas citadas na Seção 5 |

O frontend **esconde** o que o perfil não pode fazer, mas a autorização real é sempre da API (`403 FORBIDDEN`). Esconder um botão nunca substitui o RBAC do `03`.

---

# 2. Stack e restrições

Decisão registrada no ADR-027.

| Uso | Biblioteca | Observação |
| :--- | :--- | :--- |
| Build e dev server | Vite | `server.port = 5173` (mesma origem de `CORS_ORIGINS` e `MINIO_API_CORS_ALLOW_ORIGIN`) |
| UI | React + TypeScript estrito | Componentes próprios (Seção 10) |
| Estilo | Tailwind CSS | Tokens da paleta em `@theme` (Seção 11); nada de CSS-in-JS |
| Ícones | lucide-react | Únicos ícones permitidos |
| Rotas | react-router | Rotas da Seção 5.2 |
| HTTP | axios | Uma instância única (Seção 6.1) |
| Validação | zod | Esquemas dos formulários e das respostas da API |

* **Proibido:** bibliotecas de componentes ou de UI (MUI, Chakra, Ant, shadcn, Radix, Headless UI etc.) e CSS-in-JS.
* **Saem do `package.json`:** `react-hook-form`, `@hookform/resolvers` e `@tanstack/react-query`. Formulário e cache de requisições são feitos com React puro (Seções 6.4 e 10.2).
* Nova dependência exige pedido explícito, como no backend.

---

# 3. Estrutura do `singular/web`

Estrutura oficial (ADR-027). Uma pasta por responsabilidade, sem camadas extras.

```text
singular/web/src/
├── main.tsx                  # Monta o React e o roteador
├── App.tsx                   # Árvore de rotas (Seção 5.2) e guarda de perfil
├── index.css                 # @import "tailwindcss" + @font-face da Inter + @theme com os tokens (Seções 10 e 11)
├── assets/fonts/             # Inter em woff2 (variável, latin e latin-ext), servida pelo próprio app (Seção 10.1)
├── api/
│   ├── client.ts             # Instância axios: baseURL, credenciais, X-Idempotency-Key, erros (Seção 6)
│   ├── error-messages.ts     # Mapper code → mensagem pt-BR (Seção 7)
│   ├── upload.ts             # Fluxo de upload direto ao S3 (Seção 8)
│   ├── pagination.ts         # Esquema zod de { data, meta } (ADR-020)
│   ├── useIdempotencyKey.ts  # Uma chave por intenção do usuário (Seção 6.1)
│   └── <contexto>.ts         # Funções e esquemas zod por contexto: enrollments, lessons, attendance,
│                             # academic-catalog, people, users, reports, auth
├── inbox/                    # Registro de tipos da Caixa de Entrada (request-types.ts, Seção 5.5.8)
├── session/                  # SessionProvider (GET /api/v1/auth/me), useSession, RequireRole (Seção 4)
├── design-system/            # Um arquivo por componente base (Seção 10.2), sem regra de negócio
├── layout/                   # AppShell, Sidebar, Header (Seção 5.1)
└── pages/
    └── <guia>/               # Uma pasta por grupo do menu; um <Nome>Page.tsx por rota
                              # home | inbox (Caixa de Entrada) | lessons | academic-structure |
                              # people (Gestão de Pessoas) | attendance | enrollments |
                              # users (pessoas e contas) | reports |
                              # settings | login
```

* Componente usado por uma página só fica na pasta dessa página. Só sobe para `design-system/` quando for genérico.
* Não crie `utils/`, `helpers/`, `common/`, `lib/`, `hooks/` ou `services/` soltos. Um *hook* fica junto de quem o usa (`session/`, `api/` ou a página).
* Testes E2E do navegador ficam fora de `src/`, em `singular/web/e2e/` (`<fluxo>.spec.ts`, Playwright, ADR-032), com `playwright.config.ts` na raiz do `singular/web`.
* Tipos das respostas saem dos esquemas zod em `api/<contexto>.ts` (`z.infer`), copiando os campos do `03`.

---

# 4. Sessão e autenticação

* **Ao abrir ou recarregar a página:** `GET /api/v1/auth/me` (ADR-028). `200` devolve `{ expiresAt, user: { userId, memberId, fullName, email, role } }` e libera o shell; `401` leva ao login. Enquanto a resposta não chega, mostra um carregamento de tela cheia (sem piscar o login).
* **Login:** `POST /api/v1/auth/login`. A API grava o cookie `HttpOnly` (o frontend nunca lê nem guarda o token). Depois do `200`, o frontend chama `/auth/me` para ter `expiresAt` e segue para a Página Inicial.
* **Logout:** `POST /api/v1/auth/logout` (exige `X-Idempotency-Key`). Depois de `204`, limpa o estado e volta ao login.
* **Sessão expirada:** qualquer `401 UNAUTHORIZED` fora do login limpa o estado e leva ao login, guardando a rota de origem para voltar depois. Ao passar de `expiresAt`, o frontend faz o mesmo sem esperar um `401`.
* **Credenciais inválidas:** `401 INVALID_CREDENTIALS` no login mostra mensagem única ("E-mail ou senha incorretos, ou conta inativa"), sem dizer qual dos dois falhou.
* **Inativação e troca de senha** só valem no próximo login (ADR-012): a interface não força logout.
* O `role` do `/auth/me` decide o menu (Seção 5.2) e o `RequireRole` de cada rota; rota fora do perfil mostra a página "sem permissão".
* O cabeçalho mostra o `fullName` do `/auth/me`; conta sem membro vinculado (`fullName: null`) mostra o e-mail.

---

# 5. Layout principal e navegação

## 5.1 Shell

Modelo: telas do Figma (todas seguem o mesmo shell).

```text
┌──────────────────────────────────────────────────────────────────────┐
│ [logo SINGULAR]                                   Nome  (avatar)     │  Cabeçalho
│                                                   Perfil             │
├───────────────────┬──────────────────────────────────────────────────┤
│ ⌂ Página Inicial  │  Título da página  > Subpágina   [indicadores]   │
│ Menu              │                                                  │
│ ▣ Grupo        ˅  │  Conteúdo (Seção 5.4)                            │
│   Item            │                                                  │
│  [Item ativo]     │                                                  │
│   Item            │                                                  │
│ ▣ Grupo        ˅  │                                                  │
│   ...             │                                                  │
│───────────────────│                                                  │
│ ⚙ Configurações   │                                                  │
│ ⇥ Sair            │                                                  │
└───────────────────┴──────────────────────────────────────────────────┘
```

* **Cabeçalho:** logo à esquerda; à direita, nome (`fullName`, ou o e-mail sem membro vinculado) e perfil do usuário em português ("Professor", "Coordenador", "Secretaria", "Aluno") e o avatar (ícone `CircleUser` do lucide).
* **Menu lateral à esquerda**, fundo `--color-sidebar-bg`:
  * "Página Inicial" no topo, depois o rótulo "Menu" e os grupos da Seção 5.2. Cada grupo tem ícone, nome e *chevron*; abre e fecha com clique ou teclado (`button` com `aria-expanded`). O grupo da rota atual começa aberto.
  * Item ativo: fundo branco, borda `--color-sidebar-active-border`, texto `--color-text-muted`.
  * No rodapé do menu: "Configurações" e "Sair" (texto e ícone em `--color-danger`).
* **Área de conteúdo:** fundo branco, título da página com *breadcrumb* quando houver subpágina (ex.: "Estrutura Acadêmica > Registro de Cursos") e, à direita do título, indicadores da página quando existirem.
* **Telas pequenas (rodada 4):** o menu lateral fica fixo enquanto couber; abaixo de `1024px` de largura (`lg` do Tailwind), quando o conteúdo ficaria espremido, ele vira gaveta: botão `Menu` no cabeçalho (`aria-expanded`), gaveta sobre o conteúdo com fundo escurecido, fecha com `Esc`, clique fora ou ao navegar. Tabelas largas rolam na horizontal dentro do próprio bloco. O alvo principal continua sendo desktop.

## 5.2 Menu por perfil

O menu mostra só os itens do perfil logado. A coluna "Figma" diz se o item já aparece nos modelos; "acréscimo" são itens pedidos na rodada 1 ou exigidos pelo `03`.

| Grupo | Item | Rota | `STUDENT` | `TEACHER` | `ADMINISTRATIVE_STAFF` | `COORDINATOR` | Figma |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| — | Página Inicial | `/` | ✓ | ✓ | ✓ | ✓ | Sim |
| — | Caixa de Entrada (solicitações) | `/solicitacoes` | | | ✓ | ✓ | Não (acréscimo da rodada 3) |
| Aulas | Cronograma de Aulas (lista ou agenda) | `/aulas/cronograma` | ✓ | ✓ | ✓ | ✓ | Sim (aluno, secretaria) |
| Aulas | Planejamento de Aulas | `/aulas/planejamento` | | ✓ | | ✓ | Sim |
| Aulas | Execução de Aulas | `/aulas/execucao` | | ✓ | | ✓ | Sim |
| Aulas | Materiais Didáticos | `/aulas/materiais` | ✓ | | | | Sim (aluno) |
| Aulas | Estrutura Acadêmica | `/estrutura-academica` | | ✓ (consulta) | ✓ (consulta) | ✓ | Sim |
| Frequência | Minha Frequência | `/frequencia/minha` | ✓ (própria) | | | | acréscimo |
| Frequência | Justificar Ausência | `/frequencia/justificar` | ✓ | | | | Sim (aluno) |
| Matrículas | Registro de Matrículas (aluno: "Minhas Matrículas") | `/matriculas` | ✓ (próprias) | ✓ (consulta) | ✓ | ✓ | Sim |
| Pessoas | Gestão de Pessoas (cadastros de membros) | `/pessoas` | | | ✓ | ✓ | Não (acréscimo) |
| Usuários | Gestão de Usuários (pessoas e contas) | `/usuarios` | | | ✓ | ✓ | Sim |
| Relatórios | Relatórios | `/relatorios` | | ✓ (suas turmas) | ✓ | ✓ | Não (acréscimo) |
| Rodapé | Configurações (Minha conta) | `/configuracoes` | ✓ | ✓ | ✓ | ✓ | Sim |
| Rodapé | Sair | — | ✓ | ✓ | ✓ | ✓ | Sim |

* A "Caixa de Entrada" substitui o item "Justificativas de Falta" do modelo da secretaria: as justificativas viram um tipo de solicitação dela (Seção 5.5.8). O endereço antigo `/frequencia/justificativas` redireciona para `/solicitacoes?tipo=justificativa`.
* "Estrutura Acadêmica" tem subpáginas: Registro de Cursos (`/estrutura-academica/cursos`), Registro de Disciplinas (`/estrutura-academica/disciplinas`), Mapa Acadêmico (`/estrutura-academica/mapa`, agenda) e Anexar Disciplina ou Curso (`/estrutura-academica/ofertas`, ofertar disciplina e alocar professor). Só `COORDINATOR` vê os formulários; os outros perfis veem as listas.
* "Configurações (Minha conta)" troca a própria senha (`PATCH /api/v1/users/:userId/credentials`) e, para `STUDENT`/`TEACHER`, edita contato e endereço do próprio cadastro (`PUT /api/v1/members/:memberId`). No Figma, o aluno tem "Usuários > Alterar Dados"; aqui isso vira esta página.

## 5.3 Página Inicial

Igual para todos os perfis no formato; o conteúdo muda por perfil. Modelos: "Página Inicial (Professor)", "Página Inicial (Aluno)" e "Página Inicial (Coordenador)" no Figma.

1. **Indicadores** (cartões com ícone, número e legenda, três por linha).
2. **Acesso rápido:** um atalho para cada item do menu do perfil (Seção 5.2), com ícone e nome.
3. **Próximas aulas** (`STUDENT` e `TEACHER`): cartões com data (dia e dia da semana), disciplina, horário e turma, a partir de `GET /api/v1/lessons` com `status=SCHEDULED` e `startDate` = hoje (para `TEACHER`, `memberId` = o próprio).

"Comunicados" aparece no Figma só como exemplo e está **fora do escopo**, assim como "Definições de Aulas Pendentes" e "Prazo Limite" do professor. Cada perfil vê três ou quatro indicadores que respondem ao que ele procura ao entrar (rodada 4); indicador de pendências leva à aba correspondente da Caixa de Entrada. "Este mês" é do dia 1 ao último dia do mês corrente no fuso `America/Sao_Paulo`, e o rótulo do cartão diz "este mês".

| Perfil | Indicador | Pergunta que responde | Origem |
| :--- | :--- | :--- | :--- |
| `STUDENT` | Meu curso e minha turma | Onde estou matriculado? | `GET /api/v1/enrollments` (já filtrado pelo próprio aluno) + `GET /api/v1/courses/:courseId` + `GET /api/v1/classroom-groups/:classroomGroupId` |
| `STUDENT` | Status da matrícula | Minha matrícula está regular? Mostra "Trancamento em análise" quando `lockRequest.status` for `PENDING` | Mesmo item de `GET /api/v1/enrollments` |
| `STUDENT` | Minha frequência | Estou em risco de reprovar por falta? Percentual e alerta quando `lowAttendanceRisk` | `summary` de `GET /api/v1/attendances?limit=1` |
| `TEACHER` | Aulas hoje | O que tenho hoje? | `meta.total` de `GET /api/v1/lessons?memberId=<próprio>&status=SCHEDULED&startDate=<hoje>&endDate=<hoje>&limit=1` |
| `TEACHER` | Aulas na semana | Como está minha semana? | Mesmo, com `startDate`/`endDate` da semana corrente (segunda a sábado) |
| `TEACHER` | Aulas ministradas (este mês) | Estou em dia com o diário? | `meta.total` de `GET /api/v1/lessons?memberId=<próprio>&status=TAUGHT&startDate=<dia 1>&endDate=<último dia>&limit=1` |
| `ADMINISTRATIVE_STAFF` | Matrículas ativas | Quantos alunos estão cursando? (conta matrículas `ACTIVE`, uma por aluno e curso) | `meta.total` de `GET /api/v1/enrollments?status=ACTIVE&limit=1` |
| `ADMINISTRATIVE_STAFF` | Matrículas a ativar | O que falta efetivar? | `meta.total` de `GET /api/v1/enrollments?status=PENDING&limit=1` |
| `ADMINISTRATIVE_STAFF` / `COORDINATOR` | Justificativas pendentes | O que espera minha decisão? | `meta.total` de `GET /api/v1/absence-justifications?status=PENDING&limit=1` |
| `ADMINISTRATIVE_STAFF` / `COORDINATOR` | Trancamentos pendentes | Idem | `meta.total` de `GET /api/v1/enrollments?lockRequestStatus=PENDING&limit=1` |
| `COORDINATOR` | Matrículas ativas | Quantos alunos estão cursando? | Igual ao da secretaria |
| `COORDINATOR` | Turmas em andamento | Quantas turmas estão com aula? | `meta.total` de `GET /api/v1/classroom-groups?status=IN_PROGRESS&limit=1` |
| `COORDINATOR` | Aulas canceladas (este mês) | O cronograma está sendo cumprido? | `meta.total` de `GET /api/v1/lessons?status=CANCELED&startDate=<dia 1>&endDate=<último dia>&limit=1` |

* `COORDINATOR` vê cinco cartões (matrículas ativas, turmas em andamento, aulas canceladas e as duas pendências); `ADMINISTRATIVE_STAFF`, quatro; `TEACHER` e `STUDENT`, três. Cartões numa grade de três por linha.

## 5.4 Padrão de página

Toda página de cadastro ou consulta segue os blocos abaixo, nesta ordem, quando se aplicam (modelos: "Planejamento de Aulas", "Registro de Cursos", "Gestão de Usuários", "Registro de Matrículas").

| Bloco | Conteúdo |
| :--- | :--- |
| Título | Título da página, *breadcrumb* e indicadores à direita. |
| Informativo | Caixa com ícone `Info`, título em negrito e texto de ajuda. Opcional. |
| Manutenção | Formulário de criação/edição. Cabeçalho com ícone, rótulo "Manutenção" e, à direita, "Modo Ativo: Criação" ou "Modo Ativo: Edição". Botões "Cancelar" (secundário) e "Salvar" (primário preto). Ao clicar no lápis de uma linha, a linha carrega no formulário em modo Edição. |
| Filtros | Ícone `Filter` e rótulo "Filtros", campos de filtro, botão vermelho só com ícone para limpar e botão preto "Filtrar". Os filtros vão para a *query string* (Seção 6.3). |
| Tabela | Colunas da listagem e, por linha, lápis (editar) e ícone vermelho de ação destrutiva (lixeira para remover, `Ban` para cancelar). Estado vazio e carregamento. |
| Rodapé | "Total de Registros: N" à esquerda; paginação à direita (anterior, páginas, próxima) e "X de Y páginas" abaixo. |

* Ação destrutiva sempre abre um `Dialog` de confirmação; as que pedem `reason` (trancar, cancelar matrícula, cancelar aula) têm o campo no próprio diálogo.
* Listas de aulas usam cartões (data em destaque, disciplina, horário e turma) em vez de tabela, como em "Execução de Aulas" e "Próximas Aulas".
* **Sem coluna de ID (rodada 3):** nenhuma tabela, cartão ou formulário mostra o UUID, nem encurtado. A coluna "ID" dos modelos sai, e o campo "ID" bloqueado do formulário de Manutenção também. A linha é identificada pelos dados de negócio (nome, curso, turma, data); o UUID só existe na URL do frontend e nas chamadas à API.
* **Aluno nas listagens:** tabelas de matrículas, frequência, justificativas e solicitações de trancamento mostram a coluna "Aluno" com `student.fullName` em negrito e, abaixo, `student.email` e `student.phone` em `--color-text-muted` (ADR-029). `student: null` mostra "Aluno não encontrado". O frontend não busca nomes em outra rota.

## 5.5 Telas e rotas da API

Cada ação usa exatamente a rota e o perfil do `03`. Uma ação só aparece para os perfis listados e no estado em que a transição é válida (`01`, Seção 6).

### 5.5.1 Matrículas (`03`, "Bounded Context: Enrollments")

| Tela | Ação | Rota | Perfis |
| :--- | :--- | :--- | :--- |
| Registro de Matrículas | Listar (filtros `studentId`, `classroomGroupId`, `status`, `lockRequestStatus`) | `GET /api/v1/enrollments` | `STUDENT` (só as próprias), `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Registro de Matrículas (botão "Matricular aluno") | Abrir formulário em `/matriculas/nova`; curso inferido da turma, disciplinas escolhidas entre as ofertas | `POST /api/v1/enrollments` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Registro de Matrículas | Ativar | `PATCH /api/v1/enrollments/:enrollmentId/activate` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Registro de Matrículas | Atualizar disciplinas | `PUT /api/v1/enrollments/:enrollmentId/subjects` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Registro de Matrículas (ação na linha) | Trancar (diálogo de confirmação; motivo opcional) | `PATCH /api/v1/enrollments/:enrollmentId/lock` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Registro de Matrículas (ação na própria linha) | Pedir trancamento | `POST /api/v1/enrollments/:enrollmentId/lock-request` | `STUDENT` (própria) |
| Registro de Matrículas (ação na própria linha) | Desistir do pedido pendente | `PATCH /api/v1/enrollments/:enrollmentId/lock-request/cancel` | `STUDENT` (própria) |
| Caixa de Entrada | Listar pedidos pendentes | `GET /api/v1/enrollments?lockRequestStatus=PENDING` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Caixa de Entrada | Aprovar pedido (tranca a matrícula) | `PATCH /api/v1/enrollments/:enrollmentId/lock-request/approve` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Caixa de Entrada | Reprovar pedido | `PATCH /api/v1/enrollments/:enrollmentId/lock-request/reject` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Registro de Matrículas (ação na linha) | Reativar trancada | `PATCH /api/v1/enrollments/:enrollmentId/reactivate` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Registro de Matrículas | Cancelar | `PATCH /api/v1/enrollments/:enrollmentId/cancel` | `COORDINATOR` |
| Registro de Matrículas | Encerrar (aprovação/reprovação) | `PATCH /api/v1/enrollments/:enrollmentId/conclude` | `COORDINATOR` |

**Registro de Matrículas ajustado à API (rodada 4):** o Figma muda, não a API. Filtros: Aluno (campo de busca que consulta `GET /api/v1/members?memberAffiliationType=STUDENT&search=` e envia o `studentId` escolhido), Turma (`classroomGroupId`, lista de `GET /api/v1/classroom-groups`), Situação (`status`) e "Com pedido de trancamento" (`lockRequestStatus=PENDING`, só secretaria e coordenação). Saem os filtros Data e Curso. A coluna de situação usa os seis estados do `01`, Seção 4.1.4: Pendente, Ativa, Trancada, Cancelada, Concluída, Reprovada (no lugar de "Ativa/Inativa"). Fluxo de referência: `E2E-01` (passo 2), `E2E-02`, `E2E-03` e `E2E-WEB-03`.

**Registro de Matrículas (implementação):** a tela principal lista todas as situações por padrão e exibe aluno, curso, turma/período, disciplinas, situação, pedido de trancamento e data de criação; nomes substituem UUIDs. Estudantes consultam apenas as próprias matrículas, docentes têm acesso somente de leitura e secretaria/coordenação podem administrar. O botão "Matricular aluno" abre `/matriculas/nova` (fora do menu); secretaria e coordenação escolhem aluno, turma aberta com vagas e disciplinas ofertadas. Curso e `sortKey` são derivados da turma. A criação resulta em `PENDING`; a ativação é uma ação posterior na lista. O trancamento direto e a reativação também são ações por linha, sem página própria no menu.

* **Pedido de trancamento do estudante:** na própria linha da matrícula `ACTIVE`, o estudante abre um diálogo com motivo obrigatório (3 a 500 caracteres). Se houver pedido `PENDING`, o diálogo é substituído por "Aguardando análise" e a ação "Desistir do pedido" (com confirmação). Depois de reprovado ou cancelado, o pedido pode ser enviado novamente. Matrícula fora de `ACTIVE` não oferece envio. `409 ENROLLMENT_LOCK_REQUEST_ALREADY_PENDING` ou `409 ENROLLMENT_LOCK_REQUEST_NOT_PENDING` recarregam a lista.
* Secretaria/coordenação decidem os pedidos pendentes pela Caixa de Entrada. O trancamento administrativo direto continua separado do pedido do estudante e usa diálogo de confirmação com motivo opcional; matrículas `LOCKED` podem ser reativadas pela ação da linha.

### 5.5.2 Aulas (`03`, "Bounded Context: Lessons")

| Tela | Ação | Rota | Perfis |
| :--- | :--- | :--- | :--- |
| Cronograma de Aulas | Listar aulas (filtros de situação e período; aluno limitado às matrículas ativas) | `GET /api/v1/lessons` | Todos |
| Planejamento de Aulas | Agendar aula | `POST /api/v1/lessons` | `TEACHER`, `COORDINATOR` |
| Planejamento de Aulas | Atualizar plano de aula | `PUT /api/v1/lessons/:lessonId` | `TEACHER` (titular), `COORDINATOR` |
| Planejamento de Aulas | Anexar material (Seção 8, um arquivo por vez) | `POST /api/v1/lessons/:lessonId/files` | `TEACHER` (titular), `COORDINATOR` |
| Planejamento de Aulas | Remover material | `DELETE /api/v1/lessons/:lessonId/files/:fileId` | `TEACHER` (titular), `COORDINATOR` |
| Execução de Aulas | Marcar como ministrada | `PATCH /api/v1/lessons/:lessonId/teach` | `TEACHER` (titular), `COORDINATOR` |
| Execução de Aulas | Cancelar aula | `PATCH /api/v1/lessons/:lessonId/cancel` | `TEACHER` (titular), `COORDINATOR` |
| Planejamento de Aulas | Remover aula | `DELETE /api/v1/lessons/:lessonId/remove` | `TEACHER` (titular), `COORDINATOR` |
| Materiais Didáticos, Cronograma | Detalhe da aula com sala e URLs de download | `GET /api/v1/lessons/:lessonId` | `STUDENT` (matriculado na turma), `TEACHER` (titular), `ADMINISTRATIVE_STAFF`, `COORDINATOR` |

* **Cronograma:** mostra cartões paginados com disciplina, curso, turma/período, data, horário, sala e situação. Para estudantes, as aulas são carregadas pelas disciplinas das matrículas `ACTIVE`; não há filtros que peçam UUID.
* **Frequência da aula** (`TEACHER`, titular, e `COORDINATOR`): abre em `/aulas/:lessonId/frequencia`, a partir do cartão de uma aula `TAUGHT`. A página tem abas internas "Chamada" e "Registros"; a chamada não é oferecida para aula ainda não ministrada. O UUID existe somente na URL e nas chamadas da API.
* **Sala (rodada 4, ADR-031):** campo "Sala" opcional no formulário de Planejamento (até 60 caracteres), editável enquanto a aula está agendada; cartões de aula e a agenda mostram a sala (ex.: "Laboratório 9") ou "Sala a definir".
* **Materiais Didáticos** (`STUDENT`): lista as aulas da turma (`GET /api/v1/lessons`); ao abrir uma aula, chama `GET /api/v1/lessons/:lessonId` e mostra um item por arquivo (nome, tipo e tamanho) com o botão "Baixar", que abre o `downloadUrl` numa aba nova. A URL vale 15 minutos: se `expiresAt` passou, o botão pede o detalhe de novo antes de abrir. A tela nunca guarda a URL.

### 5.5.3 Frequência (`03`, "Bounded Context: Attendance Tracking")

| Tela | Ação | Rota | Perfis |
| :--- | :--- | :--- | :--- |
| Minha Frequência | Consultar frequência e percentual próprios (filtro por situação, sem UUID) | `GET /api/v1/attendances` | `STUDENT` |
| Frequência da aula > Chamada | Registrar chamada da aula selecionada no cronograma | `POST /api/v1/lessons/:lessonId/attendances` | `TEACHER` (titular), `COORDINATOR` |
| Frequência da aula > Registros | Consultar e retificar registros daquela aula | `GET /api/v1/attendances`, `PATCH /api/v1/attendances/:attendanceId` | `TEACHER` (no prazo), `COORDINATOR` |
| Justificar Ausência | Solicitar justificativa (Seção 8, comprovante opcional) | `POST /api/v1/attendances/:attendanceId/justifications` | `STUDENT` (própria falta), `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Caixa de Entrada, Justificar Ausência | Listar justificativas (filtros `status`, `memberId`, `lessonId`) | `GET /api/v1/absence-justifications` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` (todas), `STUDENT` (só as próprias) |
| Caixa de Entrada | Aprovar | `PATCH /api/v1/absence-justifications/:absenceJustificationId/approve` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` |
| Caixa de Entrada | Reprovar | `PATCH /api/v1/absence-justifications/:absenceJustificationId/reject` | `ADMINISTRATIVE_STAFF`, `COORDINATOR` |

* O alerta de risco (`lowAttendanceRisk`) e o percentual vêm prontos da API (`summary`); a tela não recalcula.
* **Rótulos de frequência:** a interface escreve o estado por extenso, sem abreviação. Mapeamento único (usado na chamada, no acompanhamento, no `StatusBadge` e no *mapper*):

| `AttendanceStatus` (`01`, 4.3.4) | Rótulo na tela | Na chamada |
| :--- | :--- | :--- |
| `PRESENT` | Presente | Opção marcável |
| `ABSENT` | Falta | Opção marcável |
| `PARTIAL_ABSENCE` | Falta parcial | Opção marcável |
| `EXCUSED_ABSENCE` | Falta justificada | Só leitura (nasce da justificativa aprovada) |
| `PENDING` | Pendente | Estado inicial, sem opção marcada |

* **Chamada:** cada aluno tem um grupo de opções exclusivas (`radio`) "Presente", "Falta" e "Falta parcial", navegável por teclado. Botão "Marcar todos como presentes" e "Salvar chamada"; registros existentes e faltas justificadas preservam o comportamento atual.
* **Registros da aula:** mostra estado e data do registro; para quem pode retificar, oferece a retificação com motivo. A aula é definida pelo contexto da rota, não por filtro digitado.
* **Avaliação de justificativas** (`ADMINISTRATIVE_STAFF`, `COORDINATOR`): fica na aba "Justificativas de falta" da Caixa de Entrada (Seção 5.5.8).
* **Minha Frequência** não mostra identificadores de aula nem pede UUID. A consulta e retificação da equipe ficam exclusivamente no contexto de uma aula.
* **Justificar Ausência** (`STUDENT`): lista as próprias faltas (`GET /api/v1/attendances` com `status` `ABSENT` ou `PARTIAL_ABSENCE`), o formulário de justificativa com comprovante opcional (Seção 8) e o histórico das justificativas (`GET /api/v1/absence-justifications`).

### 5.5.4 Estrutura Acadêmica (`03`, "Bounded Context: Academic Catalog")

| Tela | Ação | Rota | Perfis |
| :--- | :--- | :--- | :--- |
| Registro de Cursos | Listar cursos | `GET /api/v1/courses` | Todos |
| Registro de Disciplinas | Ver curso e matriz curricular | `GET /api/v1/courses/:courseId` | Todos |
| Registro de Cursos | Criar curso | `POST /api/v1/courses` | `COORDINATOR` |
| Registro de Disciplinas | Adicionar disciplina à matriz | `POST /api/v1/courses/:courseId/subjects` | `COORDINATOR` |
| Registro de Disciplinas | Atualizar pré-requisitos | `PUT /api/v1/courses/:courseId/subjects/:subjectId/prerequisites` | `COORDINATOR` |
| Registro de Disciplinas | Remover disciplina | `DELETE /api/v1/courses/:courseId/subjects/:subjectId` | `COORDINATOR` |
| Anexar Disciplina ou Curso | Listar turmas | `GET /api/v1/classroom-groups` | Todos |
| Anexar Disciplina ou Curso | Ver turma e ofertas | `GET /api/v1/classroom-groups/:classroomGroupId` | Todos |
| Anexar Disciplina ou Curso | Criar turma | `POST /api/v1/classroom-groups` | `COORDINATOR` |
| Anexar Disciplina ou Curso | Ofertar disciplina e alocar professor | `POST /api/v1/classroom-groups/:classroomGroupId/offerings` | `COORDINATOR` |
| Anexar Disciplina ou Curso | Iniciar, encerrar ou cancelar turma | `PATCH /api/v1/classroom-groups/:classroomGroupId/start`, `.../close` e `.../cancel` | `COORDINATOR` |

A página "Estrutura Acadêmica" é um índice: caixas "Informativo" e cartões de recurso que levam às quatro subpáginas (modelo "Estrutura Acadêmica").

### 5.5.5 Gestão de Usuários: pessoas e contas (`03`, "People Management" e "Identity & Access Management")

Uma tela só para pessoa (`Member`) e conta de acesso (`User`), em `/usuarios` (modelo "Gestão de Usuários"). Perfis: `ADMINISTRATIVE_STAFF` e `COORDINATOR`.

| Ação | Rota | Observação |
| :--- | :--- | :--- |
| Listar pessoas (filtros `memberAffiliationType`, `status`, `search` por nome, CPF ou e-mail) | `GET /api/v1/members` | Linha: nome (`fullName`), e-mail, vínculos (todos, separados por vírgula), status e a coluna "Contas" |
| Cadastrar pessoa | `POST /api/v1/members` | `fullName` obrigatório; sem `userId`; vínculos por caixas de seleção (`memberAffiliationTypes`, ao menos um; o primeiro marcado é o principal, com ação "Tornar principal") |
| Editar dados cadastrais (inclui `fullName`) | `PUT /api/v1/members/:memberId` | |
| Alterar vínculos (ADR-035) | `PUT /api/v1/members/:memberId/affiliations` | No mesmo diálogo de edição, chamada só quando os vínculos mudam. Desmarcar um vínculo que tem conta mostra aviso de que a conta será desvinculada e bloqueada. `ADMINISTRATIVE_STAFF` não pode marcar/desmarcar `COORDINATOR` |
| Inativar / reativar pessoa | `PATCH /api/v1/members/:memberId/inactivate` e `PATCH /api/v1/members/:memberId/reactivate` | A API já revoga e restaura a conta vinculada |
| Criar conta | `POST /api/v1/users` | Botão "Criar conta" na linha (fluxo abaixo) |
| Vincular conta à pessoa | `PATCH /api/v1/members/:memberId/link-user` | Segunda chamada do fluxo "Criar conta" |
| Redefinir credenciais da conta | `PATCH /api/v1/users/:userId/credentials` | |
| Revogar / reabilitar só o acesso | `PATCH /api/v1/users/:userId/inactivate` e `PATCH /api/v1/users/:userId/activate` | |

**Coluna "Contas" e botão "Criar conta" (uma conta por vínculo, ADR-035):**

* A coluna mostra "Sem conta", "N de M contas" ou "Com conta(s)", conforme `accounts` cobre os `memberAffiliationTypes`.
* Enquanto algum vínculo da pessoa não tiver conta, a linha mostra **"Vincular conta"** e **"Criar conta"** (ícone `UserPlus` + texto), visíveis sem abrir menus.
* "Criar conta" abre um diálogo com o vínculo da conta (lista dos vínculos ainda sem conta; só leitura se houver um), e-mail da conta (pré-preenchido com o da pessoa só na primeira conta; nas demais fica vazio e precisa ser diferente, porque o e-mail do login decide o papel) e "Senha inicial" com confirmação (a senha pode repetir a de outra conta). Ao confirmar:
  1. `POST /api/v1/users` com `email`, `plainPassword` e `role` (chave de idempotência própria);
  2. `PATCH /api/v1/members/:memberId/link-user` com o `userId` devolvido (outra chave).
* Se o passo 2 falhar, o diálogo mostra o erro e oferece "Tentar vincular de novo", repetindo só o passo 2 com a mesma chave; a conta criada não é perdida.
* `ADMINISTRATIVE_STAFF` não vê "Criar conta" nem ações de conta em pessoas com vínculo `COORDINATOR` (ADR-014).
* "Vincular conta" escolhe o vínculo da mesma forma e busca contas com `GET /linkable-users?role=`.
* Pessoa com conta mostra "Com conta" e as ações de credenciais e de acesso. A coluna **não** mostra se a conta está ativa ou inativa (rodada 3): o status exibido na linha é o da pessoa (`status` do membro), e a tela não consulta `GET /api/v1/users`.

**Modo provisório do recorte de IAM (Felipe, 2026-12-08):** enquanto o People Management não existe no `core`, `/usuarios` trabalha só com contas, tudo gravando no banco:

| Ação | Rota | Observação |
| :--- | :--- | :--- |
| Listar contas (filtros `role`, `status`, `search` por e-mail) | `GET /api/v1/users` | Colunas: e-mail (com "(você)" na própria conta), perfil, acesso (Ativa/Inativa), criada em, ações. Filtros na URL: `busca`, `perfil`, `status` |
| Criar conta | `POST /api/v1/users` | Botão "Criar conta" no cabeçalho da página; diálogo com e-mail, perfil e senha inicial com confirmação. `ADMINISTRATIVE_STAFF` não vê o perfil Coordenador (ADR-014) |
| Redefinir credenciais | `PATCH /api/v1/users/:userId/credentials` | Ícone `KeyRound` |
| Revogar / reabilitar acesso | `PATCH /api/v1/users/:userId/inactivate` e `PATCH /api/v1/users/:userId/activate` | Mostra só a ação que cabe ao estado atual. Professor com aulas futuras recebe `422 IAM_USER_BLOCKING_FUTURE_LESSONS` (ADR-033) |

* A própria conta e, para `ADMINISTRATIVE_STAFF`, as contas `COORDINATOR` aparecem sem ações. A própria senha se troca em Minha conta.
* Quando o People Management existir, a tela volta à forma descrita acima (pessoas, coluna "Conta" e "Criar conta" na linha com `link-user`).

**Minha conta (`/configuracoes`):** troca a própria senha (`PATCH /api/v1/users/:userId/credentials`) e, para `STUDENT`/`TEACHER`, edita contato e endereço do próprio cadastro (`PUT /api/v1/members/:memberId`, sem `fullName`).

### 5.5.5.1 Gestão de Pessoas (`03`, "People Management")

Uma tela dedicada aos cadastros de pessoas (`Member`), em `/pessoas`, para `ADMINISTRATIVE_STAFF` e `COORDINATOR`. A rota `/usuarios` continua disponível sem alteração para preservar a gestão combinada de pessoas e contas descrita acima.

| Ação | Rota | Observação |
| :--- | :--- | :--- |
| Listar pessoas (filtros `memberAffiliationType`, `status`, `search` por nome, CPF ou e-mail) | `GET /api/v1/members` | Lista paginada; mostra situação do vínculo ("Com conta"/"Sem conta"), sem expor status de acesso |
| Consultar dados completos para edição | `GET /api/v1/members/:memberId` | |
| Cadastrar pessoa | `POST /api/v1/members` | CPF obrigatório e único; CNPJ opcional e repetível; sem criar ou vincular conta |
| Editar dados cadastrais | `PUT /api/v1/members/:memberId` | CPF e vínculo não podem ser alterados; CNPJ pode ser atualizado |
| Inativar / reativar pessoa | `PATCH /api/v1/members/:memberId/inactivate` e `PATCH /api/v1/members/:memberId/reactivate` | A API sincroniza o acesso de uma conta vinculada conforme as regras de domínio |
| Listar contas elegíveis para a pessoa | `GET /api/v1/members/:memberId/linkable-users?search=...` | Busca por trecho de e-mail (mínimo 2 caracteres); a API retorna apenas contas ativas, sem vínculo e com perfil compatível |
| Vincular conta existente | `PATCH /api/v1/members/:memberId/link-user` | Ação "Vincular conta" na linha da pessoa; o vínculo não pode ser desfeito por esta tela |
| Criar e vincular conta | `POST /api/v1/users`, depois `PATCH /api/v1/members/:memberId/link-user` | Mantém o fluxo "Criar conta"; se o vínculo falhar, permite repetir somente o vínculo |

Pessoas ativas sem conta exibem lado a lado "Vincular conta" e "Criar conta". O diálogo de vínculo compara nome, e-mail, perfil e status da pessoa com o e-mail, perfil e status da conta selecionada. Só apresenta contas elegíveis e nunca revela a qual pessoa uma conta já vinculada pertence. `ADMINISTRATIVE_STAFF` não vê ações de conta para pessoas `COORDINATOR`; a API também aplica essa restrição. Pessoas inativas ou já vinculadas não oferecem essas ações. A criação define uma senha inicial que a secretaria deve compartilhar com a pessoa por canal seguro; o sistema não a envia automaticamente. Não há ação de desvincular.

### 5.5.6 Sessão (`03`, "Identity & Access Management")

| Tela | Ação | Rota | Perfis |
| :--- | :--- | :--- | :--- |
| Shell | Sessão atual | `GET /api/v1/auth/me` | Autenticado |
| Login | Entrar | `POST /api/v1/auth/login` | Público |
| Shell | Sair | `POST /api/v1/auth/logout` | Autenticado |

### 5.5.7 Relatórios (`03`, "Bounded Context: Reports")

| Tela | Ação | Rota | Perfis |
| :--- | :--- | :--- | :--- |
| Relatórios | Listar meus relatórios (todos, para `COORDINATOR`) | `GET /api/v1/reports` | `ADMINISTRATIVE_STAFF`, `TEACHER`, `COORDINATOR` |
| Relatórios | Solicitar relatório (CSV ou PDF) | `POST /api/v1/reports` | `ADMINISTRATIVE_STAFF`, `COORDINATOR`, `TEACHER` (suas turmas) |
| Relatórios | Consultar status e progresso | `GET /api/v1/reports/:reportId` | Solicitante, `COORDINATOR` |
| Relatórios | Baixar arquivo | `GET /api/v1/reports/:reportId/download` | Solicitante, `COORDINATOR` |

Comportamento na Seção 9.

### 5.5.8 Caixa de Entrada (`/solicitacoes`, ADR-030)

Fila de todos os tipos de pedido que esperam decisão da secretaria ou da coordenação. Perfis: `ADMINISTRATIVE_STAFF` e `COORDINATOR`. Não há rota agregadora no backend: cada tipo usa a listagem e as rotas de decisão do próprio contexto.

**Registro de tipos (`src/inbox/request-types.ts`):** a página não conhece os tipos; ela percorre uma lista de definições. Cada definição tem:

| Campo | Para quê |
| :--- | :--- |
| `key` e `label` | Identificador na *query string* (`?tipo=`) e nome da aba |
| `icon` | Ícone lucide da aba e do contador |
| `countPending()` | Número de pendentes (`meta.total` da listagem com filtro de pendente e `limit=1`) |
| `list(filtros, página)` | Chamada da listagem do contexto, devolvendo `{ data, meta }` |
| `columns` | Colunas da tabela daquele tipo (sempre começa por "Aluno" e "Data do pedido") |
| `approve(item, parecer?)` / `reject(item, parecer)` | Chamadas de decisão, cada uma com sua `X-Idempotency-Key` |
| `approveWarning` | Texto do diálogo de aprovação, quando a aprovação tem efeito além do pedido |

| Tipo | Listagem (pendentes) | Decisão |
| :--- | :--- | :--- |
| Trancamento de matrícula | `GET /api/v1/enrollments?lockRequestStatus=PENDING` (ordem `requestedAt` decrescente) | `PATCH /api/v1/enrollments/:enrollmentId/lock-request/approve` e `PATCH /api/v1/enrollments/:enrollmentId/lock-request/reject` |
| Justificativa de falta | `GET /api/v1/absence-justifications?status=PENDING` | `PATCH /api/v1/absence-justifications/:absenceJustificationId/approve` e `PATCH /api/v1/absence-justifications/:absenceJustificationId/reject` |

* **Visão "Todas":** primeira aba, com um cartão por tipo (ícone, nome e número de pendentes) que leva à aba do tipo. Não mistura linhas de tipos diferentes numa tabela só, porque cada listagem tem a própria paginação.
* **Abas por tipo e contadores:** um contador por tipo, carregado ao abrir a página e depois de cada decisão; a aba ativa fica na *query string* (`?tipo=trancamento|justificativa`).
* **Filtro de estado:** "Pendentes" (padrão), "Aprovadas", "Reprovadas" e "Todas", mais o filtro por aluno; cada tipo traduz para o filtro do seu contexto (`lockRequestStatus` ou `status`).
* **Linha de trancamento:** aluno (nome, e-mail, telefone), curso e turma, data do pedido, motivo e estado do pedido. Botões "Aprovar" e "Reprovar" só em pedido `PENDING`.
* **Linha de justificativa:** aluno (nome, e-mail, telefone), aula, estado da frequência ("Falta" ou "Falta parcial"), motivo, comprovante (quando houver) e estado.
* **Aprovar:** diálogo de confirmação com parecer opcional e o `approveWarning` do tipo (no trancamento: "A matrícula será trancada e a vaga na turma, liberada").
* **Reprovar:** diálogo com "Parecer" obrigatório (3 a 500 caracteres).
* **Depois da decisão:** a linha sai da lista de pendentes e o contador diminui. `409 ENROLLMENT_LOCK_REQUEST_NOT_PENDING` (o aluno desistiu ou outra pessoa decidiu antes) mostra "Este pedido não está mais pendente" e recarrega a lista; o mesmo vale para o `409` equivalente da justificativa.
* **Novo tipo de solicitação:** o contexto expõe o estado do pedido numa listagem filtrável e as rotas `approve`/`reject` no `03`; aqui entra só uma definição nova no registro, sem mudar a página.

---

# 6. Consumo da API

## 6.1 Cliente HTTP único (`src/api/client.ts`)

* `baseURL` = `import.meta.env.VITE_API_BASE_URL`, com padrão `/api/v1`.
* **Desenvolvimento:** o Vite faz *proxy* de `/api` para `VITE_API_PROXY_TARGET` (padrão `http://localhost:3333`, o `PORT` do `core/.env.example`). Assim, o navegador fala com uma origem só e o cookie funciona sem CORS. O upload ao MinIO continua indo direto para `http://localhost:9000` (Seção 8), liberado por `MINIO_API_CORS_ALLOW_ORIGIN=http://localhost:5173`.
* **Produção:** `VITE_API_BASE_URL` aponta para a API; a origem do frontend precisa estar em `CORS_ORIGINS`.
* `withCredentials: true` em toda requisição.
* Toda escrita (`POST`, `PUT`, `PATCH`, `DELETE`) envia `X-Idempotency-Key` (UUIDv4, `crypto.randomUUID()`). A chave é gerada **uma vez por intenção do usuário** (ao abrir o formulário ou ao clicar na ação) e reaproveitada nas retentativas do mesmo envio; nova ação, nova chave (ADR-009, ADR-015).
* Toda requisição envia `X-Correlation-Id` (UUIDv4). O `correlationId` das respostas de erro aparece na tela (Seção 7).
* Respostas passam pelo esquema zod do contexto; resposta fora do esquema é tratada como erro inesperado.

## 6.2 Datas

A API usa ISO-8601 em UTC com milissegundos (ADR-017). A tela exibe no fuso `America/Sao_Paulo` em formato `pt-BR` (`dd/mm/aaaa`, `HH:mm`) e converte de volta para UTC ao enviar. Campos só de data ou só de hora (`scheduledFor`, `startTime`, `startDate`) seguem o formato do payload no `03`.

## 6.3 Listagens paginadas

Todas as listagens seguem o ADR-020: `page` (default `1`), `limit` (default `20`, máximo `100`), resposta `{ data, meta: { page, limit, total } }`.

* O componente `Pagination` calcula as páginas por `meta.total / meta.limit` e mostra "Total de Registros: N" e "X de Y páginas".
* Filtros, página e modo de exibição ficam na *query string* da rota do frontend, para o link ser compartilhável e o "voltar" do navegador funcionar.
* `page` além do total devolve `data: []`: a tela mostra estado vazio e oferece voltar à página 1.
* Ordenação: a padrão da API (`createdAt` decrescente). O frontend não reordena localmente.

## 6.4 Leitura e escrita sem bibliotecas

* **Leitura:** cada página busca seus dados ao montar e quando a *query string* muda, cancela a requisição anterior (`AbortController`) e mostra carregamento, vazio ou erro. Não há cache global: depois de uma escrita, a página busca a lista de novo.
* **Escrita:** o formulário valida com zod no envio, mostra erros por campo, bloqueia o botão enquanto envia e trata `400`/`409`/`422` como na Seção 7.

---

# 7. Tratamento de erros

Formato RFC 7807 adaptado do `03`: `title`, `details`, `code`, `status`, `correlationId` e `validation[]` no `400`. A API responde em inglês; o frontend traduz pelo `code` (ADR-027).

| Status | Comportamento na tela |
| :--- | :--- |
| `400 VALIDATION_ERROR` | Mostra cada item de `validation[]` no campo correspondente (`field`). |
| `401 UNAUTHORIZED` | Fim da sessão: vai ao login (Seção 4). |
| `401 INVALID_CREDENTIALS` | Só no login: mensagem única. |
| `403 FORBIDDEN` | Mensagem "Você não tem permissão para esta ação" na própria página; não desloga. |
| `404 NOT_FOUND` | Estado "não encontrado" com link para a listagem. |
| `409` (transição inválida, unicidade, concorrência otimista) | Mostra a mensagem e busca o recurso de novo para refletir o estado atual. |
| `410` | Upload vencido (`FILE_UPLOAD_EXPIRED`, Seção 8) ou relatório expirado (`REPORT_EXPIRED`, Seção 9). |
| `422` (regra de negócio, inclusive `*_IDEMPOTENCY_KEY_CONFLICT`) | Mostra a mensagem do código; o formulário continua preenchido. |
| `500 INTERNAL_SERVER_ERROR`, `502 BAD_GATEWAY`, `503 SERVICE_UNAVAILABLE`, `504 GATEWAY_TIMEOUT` | Mensagem genérica com o `correlationId` e botão "Tentar de novo" (com a mesma `X-Idempotency-Key`). |

**Mapper (`src/api/error-messages.ts`):**

* Um objeto `code → mensagem em pt-BR` com **todos** os códigos genéricos do `03` e todos os códigos das fábricas `*DomainError` e `FileUploadError` do `01`. Código novo no `01` exige entrada nova aqui (ADR-027).
* Código sem entrada cai numa mensagem por `status` ("Não foi possível concluir a operação", etc.), nunca no `details` em inglês.
* `validation[].message` também vem em inglês: a mensagem do campo sai do esquema zod do formulário; o texto da API só aparece se o campo não tiver regra local.

| `code` (exemplos) | Mensagem |
| :--- | :--- |
| `VALIDATION_ERROR` | Alguns campos estão inválidos. Confira e tente de novo. |
| `INVALID_CREDENTIALS` | E-mail ou senha incorretos, ou conta inativa. |
| `FORBIDDEN` | Você não tem permissão para esta ação. |
| `SERVICE_UNAVAILABLE` | O serviço está indisponível no momento. Tente de novo em instantes. |
| `FILE_UPLOAD_TOO_LARGE` | O arquivo passa do tamanho máximo permitido. |
| `REPORT_EXPIRED` | Este relatório expirou. Gere um novo. |

---

# 8. Fluxo de upload de arquivos

Regra do ADR-025 (`01`, Seção 4.8; `03`, "Infraestrutura: Upload de Arquivos"). O arquivo **nunca** passa pelo backend, **não existe** listagem de arquivos para escolher e a tela envia **um arquivo por vez**.

```mermaid
sequenceDiagram
    participant U as Usuário
    participant W as Frontend
    participant A as API
    participant S as S3 / MinIO
    U->>W: Escolhe um arquivo
    W->>W: Confere tipo e tamanho
    W->>A: POST /api/v1/files/upload-requests
    A-->>W: 201 fileId + upload.url + upload.fields
    W->>S: POST multipart (fields + file por último)
    S-->>W: 204
    U->>W: Salva a aula ou a justificativa
    W->>A: POST da rota de negócio com fileId
    alt Reserva vencida
        A-->>W: 410 FILE_UPLOAD_EXPIRED + newUpload
        W->>S: Reenvia com newUpload
        W->>A: Repete o POST com o novo fileId
    else Sucesso
        A-->>W: 201
    end
```

1. **Validação local** antes de reservar, com os limites do `03`: `LESSON_MATERIAL` aceita PDF, DOCX, PPTX, XLSX, JPG e PNG até 25 MB; `ABSENCE_JUSTIFICATION` aceita PDF, JPG e PNG até 10 MB. A API valida de novo (`422 FILE_UPLOAD_TYPE_NOT_ALLOWED`, `422 FILE_UPLOAD_TOO_LARGE`).
2. **Reserva:** `POST /api/v1/files/upload-requests` com `purpose`, `fileName`, `contentType` e `sizeBytes`. Validade de 15 minutos (`expiresAt`).
3. **Envio direto ao bucket:** `POST` `multipart/form-data` em `upload.url` com todos os `upload.fields` e o campo `file` por último, **fora** da instância axios da API (sem cookie e sem cabeçalhos extras). A barra de progresso usa `onUploadProgress`.
4. **Vínculo:** a rota de negócio recebe o `fileId`: `POST /api/v1/lessons/:lessonId/files` (material) ou `POST /api/v1/attendances/:attendanceId/justifications` (comprovante, opcional).
5. **Erros do vínculo:** `404 FILE_UPLOAD_NOT_FOUND`, `409 FILE_UPLOAD_ALREADY_USED`, `410 FILE_UPLOAD_EXPIRED` (reenviar com `newUpload` e repetir), `422 FILE_UPLOAD_NOT_UPLOADED`, `422 FILE_UPLOAD_INVALID_CONTENT`, `422 FILE_UPLOAD_PURPOSE_MISMATCH`.

No formulário, o campo "Anexos" mostra o nome do arquivo enviado e um botão para trocar; para anexar outro material, o usuário salva e repete o fluxo.

---

# 9. Relatórios

* **Lista:** a página "Relatórios" mostra `GET /api/v1/reports` (os do próprio usuário; todos, para `COORDINATOR`), com filtros `status`, `type` e `format`, tipo, formato, status (`StatusBadge`), progresso e data de criação.
* **Solicitar:** formulário de tipo, formato e parâmetros. `POST /api/v1/reports` responde `200` com `status: "COMPLETED"` e `downloadUrl` (menos de 1.000 linhas: abre o download na hora) ou `202` com `status: "PENDING"` (1.000 linhas ou mais; ADR-006: entra na lista em andamento).
* **Polling (`01`, Seção 3.4):** enquanto houver relatório `PENDING` ou `PROCESSING` na tela **e a aba estiver visível**, consulta `GET /api/v1/reports/:reportId` de cada um a cada **15 segundos** e atualiza a linha. Pausa quando a aba fica oculta (`document.visibilityState`), consulta na hora quando ela volta e para quando o relatório chega a `COMPLETED`, `FAILED` (mostra `errorMessage`) ou `EXPIRED`.
* **Download:** `GET /api/v1/reports/:reportId/download` devolve URL pré-assinada de 15 minutos; o botão pede uma URL nova a cada clique. Relatório vencido responde `410 REPORT_EXPIRED` (retenção de 7 dias, `01`, Seção 3.4) e a linha passa a mostrar "Expirado".

---

# 10. Design system

Componentes próprios com Tailwind e lucide-react (ADR-027). Todo componente usa só os tokens das Seções 10.1 e 11: nenhuma cor, fonte ou espaçamento solto no código (nada de `bg-[#37908E]`).

## 10.1 Tokens

Definidos em `@theme` no `src/index.css`, o que gera as classes do Tailwind (`bg-primary`, `text-muted`, `p-section` etc.).

| Grupo | Token | Valor | Uso |
| :--- | :--- | :--- | :--- |
| Fonte | `--font-sans` | `"Inter", system-ui, sans-serif` | Toda a interface. Inter variável em `woff2` dentro de `src/assets/fonts/` com `@font-face` e `font-display: swap`, servida pelo próprio app; nenhuma chamada a Google Fonts ou CDN (rodada 4) |
| Peso | `--font-weight-regular` / `-medium` / `-semibold` / `-bold` | `400` / `500` / `600` / `700` | Texto / rótulos e itens do menu / títulos de seção e botões / título da página e números dos indicadores |
| Tamanho | `--text-page-title` | `20px` | Título da página (proposta, conferir no Figma) |
| Tamanho | `--text-section-title` | `16px` | Títulos de bloco ("Comunicados", "Aulas") |
| Tamanho | `--text-body` | `14px` | Texto, células, campos |
| Tamanho | `--text-label` | `13px` | Rótulos de campo e cabeçalho de tabela |
| Tamanho | `--text-caption` | `12px` | Legendas, "X de Y páginas" |
| Espaçamento | `--spacing-20`, `-25`, `-30`, `-35`, `-40`, `-45` | `20px` a `45px` | Margens e distâncias entre blocos, *padding* de página e de cartões |
| Raio | `--radius-control` / `--radius-card` | `6px` / `8px` | Campos e botões / cartões, tabelas, caixas (proposta) |
| Sombra | `--shadow-subtle` | `0 1px 2px rgb(0 0 0 / 0.06)` | Opcional, só em elementos que flutuam (diálogo, menu suspenso); cartões usam borda |

* Espaços internos dos componentes (rótulo até o campo, ícone até o texto, *padding* de botão e de célula) ficam livres abaixo de 20 px, com a escala padrão do Tailwind (`gap-1` a `gap-4`, 4 a 16 px), sem token próprio e sem exagero (rodada 4). Os tokens de 20 a 45 px são só para distâncias entre blocos.

## 10.2 Componentes base (`src/design-system/`)

| Componente | Uso |
| :--- | :--- |
| `Button` | Variantes: `primary` (fundo `--color-action`, texto branco: Salvar, Filtrar, Iniciar Chamada), `secondary` (fundo `--color-surface-muted`: Cancelar), `danger-icon` (fundo `--color-danger`, só ícone: limpar filtros), `ghost`. Estado carregando bloqueia clique duplo. |
| `IconButton` | Lápis (editar, ícone `--color-icon`) e ações destrutivas (ícone `--color-danger`). Sempre com `aria-label`. |
| `TextField`, `Select`, `DateField`, `TimeField`, `Checkbox` | Rótulo em `--color-text-muted`, campo com borda `--color-border`, mensagem de erro; campo só leitura com ícone `Lock` (ex.: e-mail e perfil no diálogo "Criar conta"). |
| `FormSection` | Bloco "Manutenção" com indicador "Modo Ativo: Criação/Edição" (Seção 5.4). |
| `FilterBar` | Bloco "Filtros" (Seção 5.4). |
| `InfoBox` | Caixa "Informativo". |
| `Table` | Colunas, ações por linha, vazio, carregamento. |
| `Pagination` | Página ativa com fundo `--color-primary` e texto branco; demais com fundo branco e borda; "Total de Registros" e "X de Y páginas". |
| `StatCard` | Indicador da Página Inicial (ícone, número, legenda). |
| `ShortcutCard` / `ResourceCard` | Atalho do acesso rápido e cartão de recurso ("Registro de Cursos"). |
| `LessonCard` | Cartão de aula (data em destaque, disciplina, horário, turma). |
| `ScheduleGrid` | Agenda semanal do Cronograma (modo agenda). |
| `StatusBadge` | Estado dos enums `*Status` (Seção 11.3). |
| `Dialog` | Confirmação de ação destrutiva e formulários curtos; prende o foco e fecha com `Esc`. |
| `Toast` | Sucesso e erros não bloqueantes. |
| `FileUpload` | Fluxo da Seção 8 (um arquivo, progresso, reenvio em `410`). |
| `ErrorState`, `EmptyState`, `Spinner` | Erro com `correlationId` e "Tentar de novo", lista vazia, carregamento. |
| `Breadcrumb` | "Página > Subpágina". |

## 10.3 Acessibilidade

* Toda guia, item de menu, filtro, botão, linha de tabela e campo é alcançável com `Tab` / `Shift+Tab`, na ordem visual, com foco visível (anel `--color-focus`).
* Grupos do menu abrem e fecham com `Enter`/`Espaço`; formulários enviam com `Enter`; diálogos fecham com `Esc` e devolvem o foco a quem os abriu.
* Tabelas e listas longas rolam com o teclado; a página funciona com zoom do navegador de 50% a 200% sem cortar conteúdo nem esconder ações (layout em `rem`/`%`, sem largura fixa em px no conteúdo).
* Botões só com ícone têm `aria-label` em português; campos têm `<label>` ligado ao `input`.

---

# 11. Paleta de cores

Só tema claro (sem tema escuro). A cor dominante é o branco. Os nomes dos tokens são fixos: os componentes usam só eles. `#______` = a definir.

## 11.1 Base

| Token | Uso | Valor |
| :--- | :--- | :--- |
| `--color-background` | Fundo da área de conteúdo e dos cartões | `#FFFFFF` |
| `--color-primary` | Página ativa na paginação, ícones de destaque (indicadores, atalhos, cartões de recurso) | `#37908E` |
| `--color-on-primary` | Texto sobre `--color-primary` | `#FFFFFF` |
| `--color-icon` | Ícones de ação não destrutiva (editar, menu) | `#37908E` |
| `--color-action` | Botões de enviar e filtrar ("Salvar", "Filtrar", "Iniciar Chamada") | `#000000` |
| `--color-on-action` | Texto sobre `--color-action` | `#FFFFFF` |
| `--color-danger` | Ícones e botões destrutivos (remover, cancelar, limpar filtros), "Sair", números de alerta | `#F73C39` |
| `--color-on-danger` | Ícone sobre `--color-danger` | `#FFFFFF` |
| `--color-text` | Títulos grandes e texto principal | `#000000` |
| `--color-text-muted` | Subtítulos, rótulos de campo, texto do item ativo do menu | `#747171` |
| `--color-sidebar-bg` | Fundo do menu lateral | `#F7F7F7` |
| `--color-sidebar-active-bg` | Fundo do item ativo no menu | `#FFFFFF` |
| `--color-sidebar-active-border` | Borda do item ativo no menu | `#E0E0E0` |
| `--color-border` | Bordas de campos, tabelas, cartões | `#E0E0E0` |
| `--color-surface-muted` | Botão secundário, campo só leitura | `#F7F7F7` |
| `--color-focus` | Anel de foco (neutro): contorno de 2px com 2px de afastamento | `#404040` |

## 11.2 Estados

| Token | Uso | Valor |
| :--- | :--- | :--- |
| `--color-success` / `--color-success-bg` | Mensagens de sucesso ("Chamada salva"), aprovado | `#047857` / `#ECFDF5` (emerald) |
| `--color-warning` / `--color-warning-bg` | Alertas (risco de reprovação por falta, pedido aguardando análise) | `#B45309` / `#FFFBEB` (amber) |
| `--color-info` / `--color-info-bg` | Caixa "Informativo", avisos neutros | `#2563EB` / `#EFF6FF` (blue claro) |

* Texto colorido usa o tom escuro (`#047857`, `#B45309`, `#2563EB`), que tem contraste mínimo de 4,5:1 sobre branco e sobre o fundo claro do mesmo grupo; o fundo claro só aparece atrás de texto ou ícone.

## 11.3 `StatusBadge`

Selos neutros por padrão (rodada 4); só os estados que pedem atenção usam tons da paleta. Quatro estilos:

| Estilo | Visual | Estados |
| :--- | :--- | :--- |
| Sólido | Fundo `#000000`, texto `#FFFFFF` (como o "Ativa" do Figma) | Vigente: matrícula `ACTIVE`, membro e conta `ACTIVE`, turma `IN_PROGRESS`, curso `ACTIVE` |
| Contorno | Borda `#E0E0E0`, texto `#000000` | Inicial ou aguardando: matrícula `PENDING`, aula `SCHEDULED`, turma `OPEN`, relatório `PENDING`/`PROCESSING`, frequência `PENDING`, justificativa e pedido de trancamento `PENDING` |
| Suave | Fundo `#F7F7F7`, texto `#747171` | Encerrado sem destaque: `CANCELED`, `INACTIVE`, `CLOSED`, `EXPIRED`, `LOCKED`, aula `TAUGHT`, matrícula `COMPLETED`, pedido de trancamento `CANCELED` |
| Tom da paleta | Fundo claro e texto escuro do grupo da Seção 11.2, ou `--color-primary`/`--color-danger` em tom claro | Aprovado (`APPROVED`), relatório `COMPLETED` e frequência `PRESENT`/`EXCUSED_ABSENCE`: sucesso. Reprovado (`REJECTED`, matrícula `FAILED`, relatório `FAILED`) e frequência `ABSENT`: perigo, texto `#F73C39` em fundo `#FEECEB`. Frequência `PARTIAL_ABSENCE`: alerta |

* O selo sempre traz o texto em português (rótulos da Seção 5.5.3 para frequência; Pendente, Ativa, Trancada, Cancelada, Concluída, Reprovada para matrícula; Aguardando análise, Aprovado, Reprovado, Cancelado para pedidos), nunca só a cor.

---

# 12. Decisões e perguntas em aberto

## 12.1 Decidido nas rodadas de clarificação (2026-12-07)

| Tema | Decisão | Onde |
| :--- | :--- | :--- |
| Dependências | Ficam Tailwind, lucide-react, react-router, axios e zod; saem react-hook-form, @hookform/resolvers e React Query | Seção 2, ADR-027 |
| Pastas | Estrutura simples da Seção 3 | Seção 3, ADR-027 |
| Sessão | Nova rota `GET /api/v1/auth/me`; login não muda | Seção 4, ADR-028, `03` IAM 7, `IT-IAM-02` |
| Navegação | Menu lateral à esquerda; Página Inicial padronizada com atalhos por perfil | Seção 5 |
| Relatórios e Minha conta | Guia "Relatórios" e página "Configurações (Minha conta)" | Seção 5.2 |
| Cronograma | Lista e agenda, conforme o modo de exibição | Seção 5.5.2 |
| URL da API | `VITE_API_BASE_URL` e *proxy* do Vite em desenvolvimento | Seção 6.1 |
| Erros | API em inglês, *mapper* para pt-BR no frontend | Seção 7 |
| Upload | Um arquivo por vez | Seção 8 |
| *Polling* | 15 segundos com a aba visível (requisito não funcional) | Seção 9, `01` Seção 3.4 |
| Listagem de relatórios | Nova rota `GET /api/v1/reports` | `01` Seção 4.7.19, `02` índices, `03` Reports 4, `IT-REP-04` |
| Tipografia e espaço | Inter, espaçamentos de 20 a 45 px, sombras sutis e só onde fizer sentido | Seção 10.1 |
| Acessibilidade | Tudo por `Tab`, formulários, rolagem e zoom | Seção 10.3 |
| Tema e cores | Sem tema escuro; paleta base preenchida | Seção 11 |
| Nome da pessoa (rodada 2) | `fullName` no `Member`, no `MemberSummary` e no `/auth/me` | `01` 4.4.2 e 4.5.20, `02` `members.full_name`, `03` People Management, `IT-MEM-01` |
| Comunicados (rodada 2) | Fora do escopo | Seção 5.3 |
| Justificativas (rodada 2) | Nova rota `GET /api/v1/absence-justifications` | `01` 4.3.18, `03` Attendance 7, `IT-ATT-01` |
| Chamada (rodada 2) | Rótulos por extenso: Presente, Falta, Falta parcial, Falta justificada, Pendente | Seção 5.5.3 |
| Pessoa e conta (rodada 2) | Uma tela só, com botão "Criar conta" que cria e vincula | Seção 5.5.5 |
| Aluno nas listagens (rodada 3) | Nova costura `PeopleManagementFacade.getMemberContacts` (nome, e-mail, telefone `+55 (19) 9 9999-8888`); matrículas, frequência, justificativas e trancamentos devolvem `student` | Seção 5.4, `01` ADR-029, `03` (campo `student`), `IT-FAC-27` |
| Coluna "Conta" (rodada 3) | Só "Com conta"/"Sem conta", sem status da conta | Seção 5.5.5 |
| Trancamento do aluno (rodada 3) | Vira solicitação aprovada pela secretaria ou coordenação; aluno não tranca direto | Seção 5.5.1, `01` 4.1.21 a 4.1.29 e ADR-030, `02` `enrollment_lock_requests`, `03` Enrollments 9 a 12, `IT-ENR-01`, `UT-ENR-07` |
| Caixa de Entrada (rodada 3) | Tela `/solicitacoes` com abas Trancamentos e Justificativas de falta, montada a partir das listagens de cada contexto | Seção 5.5.8 |
| ID nas tabelas (rodada 3) | Escondido em todas as telas | Seção 5.4 |
| Indicadores (rodada 4) | Matrículas ativas contam matrículas `ACTIVE`; aulas canceladas do mês corrente ("este mês"); indicadores do professor do Figma saem e entram cartões por perfil | Seção 5.3 |
| Gestão de Usuários no recorte de IAM (2026-12-08) | Enquanto não há People Management, `/usuarios` lista contas (`GET /api/v1/users`) e faz criar conta, credenciais e acesso | Seção 5.5.5, `01` ADR-033 |
| Registro de Matrículas (rodada 4) | O Figma se ajusta à API: filtros aluno, turma, situação e pedido de trancamento | Seção 5.5.1 |
| Materiais e sala (rodada 4) | Nova rota `GET /api/v1/lessons/:lessonId` com URLs de todos os anexos; sala na aula, editável no `PUT` | Seção 5.5.2, `01` 4.2.11 e ADR-031, `02` `lessons.room`, `03` Lessons 9, `IT-LES-01`, `IT-FAC-28` |
| Trancamento (rodada 4) | Aluno pode desistir do pedido pendente; o pedido vira estado na própria matrícula (colunas `lock_request_*` de `enrollments`), sem tabela própria | Seção 5.5.1, `01` 4.1.21 a 4.1.26, 6.7 e ADR-030, `02`, `03` Enrollments 9 a 12, `UT-ENR-07`, `IT-ENR-01` |
| Caixa de Entrada (rodada 4) | Aceita vários tipos por um registro de tipos no frontend | Seção 5.5.8 |
| Espaçamentos internos (rodada 4) | Livres abaixo de 20 px, escala padrão do Tailwind | Seção 10.1 |
| Fonte (rodada 4) | Inter servida pelo próprio app (`woff2` local) | Seções 3 e 10.1 |
| Telas pequenas (rodada 4) | Menu vira gaveta abaixo de 1024 px | Seção 5.1 |
| Cores de estado (rodada 4) | Sucesso emerald, alerta amber, informação blue claro, foco e selos neutros | Seção 11 |
| Testes do frontend (rodada 4) | E2E de navegador com Playwright, `E2E-WEB-01` a `E2E-WEB-10` | `04` Seção 6, `01` ADR-032 |

## 12.2 Perguntas em aberto

Nenhuma pergunta em aberto depois da rodada 4. Valores que escolhi sem pergunta específica e que podem ser trocados sem mudar a API: o limite de 1024 px da gaveta (Seção 5.1), os tons exatos de emerald, amber, blue e do foco (Seção 11) e a escolha dos indicadores de cada perfil (Seção 5.3).
