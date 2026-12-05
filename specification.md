# Especificação Técnica — Singular
> **Sistema de Gestão Acadêmica — Colégio Sanquim (Mogi Mirim – SP)**

# 1. Contexto

## 1.1 Visão Geral e Escopo (Dentro e Fora do Escopo)
Sistema web de gestão acadêmica presencial desenvolvido para o **Colégio Sanquim** (Mogi Mirim – SP), abrangendo Ensino Fundamental II, Ensino Médio, pré-vestibular e cursos livres de empreendedorismo.
* **Horário de Operação:** Segunda a sexta-feira (07h00 às 17h00) e sábados (07h00 às 14h00).
* **Idioma e Plataforma:** Língua portuguesa (`pt-BR`), acessível via navegadores modernos (Chrome, Firefox, Edge, Safari) exclusivamente por usuários autenticados.
* **Dentro do Escopo:** Gestão de matrículas e vagas, planejamento e execução de aulas presenciais, anexos de materiais, controle de frequência, justificativas de ausência e relatórios pedagógicos.
* **Fora do Escopo (Não Implementar):** Recursos de ensino remoto (aulas online, videoaulas, transmissões ao vivo ou salas virtuais) e integrações financeiras/biblioteca nesta versão.

## 1.2 Linguagem Ubíqua (Glossário de Domínio)
* **Disciplina (`Discipline`):** Unidade curricular que compõe a matriz de um curso.
* **Turma (`ClassroomGroup`):** Grupo de alunos vinculados a uma disciplina em um determinado período letivo (semestre/trimestre).
* **Aula: (`Lesson`)** Aula planejada, efetivamente realizada (com conteúdo e anexos) ou suspensa mediante registro/justificativa.
* **Plano de Aula (`LessonPlan`):** Registro antecipado de uma aula (data, horário, local, conteúdo previsto e recursos).
* **Frequência (`Attendance`):** Registro de presença por aula ministrada, classificado estritamente em:
  * **Presente**: Compareceu normalmente.
  * **Falta**: Ausente sem justificativa.
  * **Ausência Parcial**: Chegou atrasado ou saiu antes do término.
  * **Falta Justificada**: Ausência com documento comprobatório enviado pelo aluno e validado pela instituição.

## 1.3 Atores e Permissões (RBAC)
* **Funcionário da Secretaria:** Cadastra/edita usuários, realiza e atualiza matrículas, apoia chamadas, gerencia trancamentos, valida justificativas de ausência e gera relatórios administrativos.
* **Coordenador Pedagógico:** Supervisiona cursos e turmas, cancela matrículas (parcial ou total), planeja/cancela aulas, autoriza alterações especiais e acompanha indicadores de frequência.
* **Professor:** Visualiza suas turmas, registra planos de aula, marca aulas como ministradas ou canceladas, adiciona conteúdos/anexos e lança a frequência diária.
* **Aluno:** Consulta suas matrículas e disciplinas ativas, acessa planos de aula e materiais, acompanha sua frequência e envia justificativas de ausência com documentos comprobatórios.

# 2. Requisitos Funcionais
## 2.1 Gestão de Matrículas
- **Matricular Aluno:** O sistema deve permitir ao funcionário da secretaria realizar a matrícula de um aluno em disciplinas disponíveis, validando pré-requisitos, choques de horário e disponibilidade de vagas.
- **Atualizar Matrícula:** O sistema deve permitir que o funcionário atualize a matrícula do aluno, adicionando ou removendo disciplinas, conforme regras de período e limites de créditos.
- **Cancelar Matrícula:** O sistema deve permitir que o coordenador cancele totalmente ou parcialmente a matrícula de um aluno, liberando as vagas nas turmas e registrando o motivo no histórico.
- **Trancar Matrícula:** O sistema deve permitir ao aluno ou funcionário trancar a matrícula do curso, cancelando automaticamente todas as disciplinas e alterando o status acadêmico.
- **Consultar Matrícula:** O sistema deve permitir a consulta às matrículas ativas ou históricas de um aluno, exibindo dados conforme o perfil de acesso do usuário.

## 2.2 Gestão de Aulas
- **Adicionar Aula:** O sistema deve permitir ao professor ou coordenador agendar uma nova aula, vinculando-a a uma turma, com verificação de conflitos e reserva de recursos.
- **Atualizar Aula:** O sistema deve permitir a edição dos dados de uma aula não ministrada (data, horário, local, conteúdo planejado), respeitando prazos e permissões.
- **Remover Aula:** O sistema deve permitir a remoção de uma aula do cronograma antes que ela chegue ao conhecimento dos professores.
- **Cancelar Aula:** O sistema deve permitir cancelar uma aula futura, exigindo ou não justificativa conforme regra institucional, desde que ela ainda não tenha sido ministrada ou já esteja cancelada
- **Definir Aula Ministrada:** O sistema deve permitir ao professor alterar o status de uma aula agendada para "Ministrada", desde que a data seja válida e a aula ainda não tenha esse status, e adicionar o conteúdo ministrado, registrando texto descritivo e materiais de apoio.
- **Visualizar Detalhes da Aula:** O sistema deve permitir que professores, alunos e coordenadores visualizem os dados detalhados de aulas realizadas ou agendadas, conforme o perfil de acesso.
- **Consultar Histórico de Aulas Ministradas:** O sistema deve permitir a consulta ao histórico de aulas ministradas, com dados agregados e detalhados, e possibilidade de exportação controlada conforme permissão.

## 2.3 Controle de Frequência
- **Registrar Frequência:** O sistema deve permitir ao professor registrar a presença ou falta dos alunos matriculados em uma aula ministrada, validando se a aula pertence à sua turma e se está dentro do prazo de lançamento.
- **Atualizar Frequência:** O sistema deve permitir a alteração de registros de frequência já lançados (ex.: correção de presença/falta), respeitando prazos regimentais e permissões do perfil (professor ou coordenador).
- **Justificar Frequência:** O sistema deve permitir que o coordenador ou funcionário da secretaria registre abono ou justificativa de falta para um aluno mediante motivo ou documento comprobatório, recalculando o percentual de frequência.
- **Consultar Frequência:** O sistema deve permitir a consulta ao histórico e ao percentual de frequência por aluno ou por turma, exibindo alertas de risco de reprovação por falta conforme o perfil de acesso do usuário.

# 3. Requisitos Não Funcionais

## 3.1 Desempenho e Concorrência
- **Controle de Concorrência em Vagas:** O sistema deve garantir consistência transacional e controle de concorrência (lock otimista ou pessimista) durante o processo de matrícula e cancelamento, impedindo que o limite de vagas de uma turma (`ClassroomGroup`) seja excedido em acessos simultâneos.
- **Tempo de Resposta em Consultas:** As operações de leitura de matrículas, cronograma de aulas e frequência devem responder em até **500 ms** (p95) em condições normais de uso.
- **Escalabilidade em Picos:** A arquitetura deve suportar picos de acesso simultâneo durante os períodos oficiais de abertura de matrículas sem degradação de serviço ou perda de transações.

## 3.2 Segurança e Controle de Acesso
- **Controle de Acesso Baseado em Perfis (RBAC):** O sistema deve restringir o acesso e a exibição de dados conforme o perfil do usuário autenticado (Aluno, Professor, Funcionário da Secretaria ou Coordenador), garantindo que alunos visualizem apenas seus próprios registros.
- **Trilha de Auditoria:** Todas as operações críticas de alteração de estado — como cancelamento ou trancamento de matrícula, alteração de aulas e justificativa de faltas — devem registrar de forma imutável o autor da ação, a data/hora e o motivo informado.
- **Proteção de Dados Pessoais (LGPD):** Dados sensíveis de alunos e docentes devem ser trafegados exclusivamente via HTTPS (TLS 1.2+) e armazenados com criptografia em repouso, além de mascarados em logs de aplicação.

## 3.3 Disponibilidade e Confiabilidade
- **Disponibilidade Operacional:** O sistema deve garantir disponibilidade mínima de **99,0%** durante o horário de expediente e atividades letivas do colégio (**segunda a sexta-feira, das 07h00 às 17h00, e aos sábados, das 07h00 às 14h00**, horários de funcionamento consultados na data de 05/12/2026), utilizando o período noturno e os domingos como janelas livres para atualizações, backups e manutenções programadas.
- **Integridade de Dados e Idempotência:** Operações de mudança de estado (como ativação ou cancelamento de matrícula) e emissão de eventos de domínio devem ser idempotentes, evitando duplicidade de registros ou inconsistência entre os Bounded Contexts em caso de falhas de rede ou retentativas.
- **Backup e Recuperação:** O banco de dados deve possuir rotina automatizada de backup diário com retenção mínima de 30 dias e capacidade de recuperação pontual (Point-in-Time Recovery).

## 3.4 Usabilidade e Interoperabilidade
- **Exportação de Relatórios:** A exportação de históricos de aulas ministradas e relatórios de frequência deve ser processada de forma assíncrona caso o volume de registros ultrapasse 1.000 linhas, notificando o usuário quando o arquivo (CSV/PDF) estiver disponível.
- **Rastreabilidade de Erros:** Todas as violações de regras de negócio ou transições inválidas de estado devem retornar mensagens padronizadas e legíveis, acompanhadas de um código de correlação (`correlationId`) para suporte técnico.

# 4. Modelo de Domínio (DDD)
## 4.1 Bounded Context: Enrollments
Contexto delimitado para agência das matrículas.

### 4.1.1 Enrollment `«Aggregate Root»`
#### Atributos
* `- props: EnrollmentProps`  
  Informações necessárias para compor uma matrícula.
  
#### Métodos
* `+ static create(input: CreateEnrollmentInput): Enrollment`  
  Cria uma nova matrícula para o aluno.
* `+ static with(input: EnrollmentProps): Enrollment`  
  Reidrata os dados atuais da matrícula, caso a entidade já exista.
* `+ activate(): void`  
  Realiza o ativamento da matrícula.
* `+ cancel(): void`  
  Encerra o ciclo de vida da matrícula realizando o cancelamento dela.
* `+ lock(): void`  
  Realiza o trancamento da matrícula.
* `+ reactivate(): void`  
  Realiza o reativamento da matrícula após um período de trancamento.
* `+ complete(): void`  
  Encerra o ciclo de vida da matrícula sem pendências.
* `+ fail(): void`  
  Encerra o ciclo de vida da matrícula devido a uma reprovação ou carregamento de pendências.
* `+ get enrollmentId(): string`  
  Retorna o identificador único da matrícula.
* `+ get status(): EnrollmentStatus`  
  Retorna o estado atual da matrícula.
* `+ get studentId(): string`  
  Retorna o identificador do aluno vinculado à matrícula.
* `+ get courseId(): string`  
  Retorna o identificador do curso vinculado à matrícula.
* `+ get classroomGroupId(): string`  
  Retorna o identificador da turma vinculada à matrícula.
* `+ get sortKey(): number`  
  Retorna a chave de ordenação (semestre/período) da matrícula.
* `+ get createdAt(): datetime`  
  Retorna a data e hora de criação da matrícula.
* `+ get updatedAt(): datetime`  
  Retorna a data e hora da última atualização da matrícula.
* `+ toSnapshot(): EnrollmentProps`  
  Retorna uma cópia imutável dos dados atuais da matrícula para persistência.

#### Máquina de Estados
* **Estados:** `PENDING`, `ACTIVE`, `COMPLETED`, `FAILED`, `LOCKED`, `CANCELED`
* **Estado Inicial:** `PENDING`
* **Estados Terminais:** `CANCELED`, `COMPLETED`, `FAILED`

#### Transições Permitidas
* `PENDING` → `ACTIVE` (via `activate()`)
* `PENDING` → `CANCELED` (via `cancel()`)
* `ACTIVE` → `LOCKED` (via `lock()`)
* `ACTIVE` → `CANCELED` (via `cancel()`)
* `ACTIVE` → `COMPLETED` (via `complete()`)
* `ACTIVE` → `FAILED` (via `fail()`)
* `LOCKED` → `ACTIVE` (via `reactivate()`)
* `LOCKED` → `CANCELED` (via `cancel()`)

#### Transições Proibidas
* **Qualquer Estado Final (`CANCELED`, `COMPLETED`, `FAILED`) → Qualquer outro estado:** Estados finais são imutáveis.
* **Autotransições (`X` → `X`):** Não é permitido transitar para o mesmo estado em que a matrícula já se encontra (ex.: `ACTIVE` → `ACTIVE`, `LOCKED` → `LOCKED`).
* `PENDING` → `LOCKED`: Não é possível trancar uma matrícula que ainda não foi ativada.
* `PENDING` → `COMPLETED` / `FAILED`: Uma matrícula não pode ser concluída ou reprovada sem antes ter sido ativada (`ACTIVE`).
* `ACTIVE` → `PENDING`: Uma matrícula ativa não pode retroceder para o estado de pendente.
* `LOCKED` → `PENDING`: Uma matrícula que já foi ativada não pode voltar para o estado de pendente.
* `LOCKED` → `COMPLETED` / `FAILED`: Um aluno com matrícula trancada não pode ser aprovado ou reprovado sem antes reativar a matrícula.
  
### 4.1.2 EnrollmentProps `«Snapshot»`
#### Atributos
* `+ enrollmentId: string`  
  Identificador único da matrícula do aluno (UUID).
* `+ status: EnrollmentStatus`  
  Estado atual da matrícula (ex.: `ACTIVE`, `PENDING`, `CANCELED`, `COMPLETED`).
* `+ studentId: string`  
  Referência ao `Student` do Bounded Context de *People Management*.
* `+ courseId: string`  
  Referência ao `Course` do Bounded Context de *Academic Catalog*.
* `+ classroomGroupId: string`  
  Referência ao `ClassroomGroup` do Bounded Context de *Academic Catalog*.
* `+ sortKey: number`  
  Chave de ordenação (ex.: matrícula de disciplinas do terceiro semestre, logo `sortKey = 3`).
* `+ createdAt: datetime`  
  Data de criação da matrícula.
* `+ updatedAt: datetime`  
  Data da última atualização na matrícula.
  
### 4.1.3 CreateEnrollmentInput `«DTO»`
#### Atributos
* `+ studentId: string`  
  Referência ao `Student` do Bounded Context de *People Management*.
* `+ courseId: string`  
  Referência ao `Course` do Bounded Context de *Academic Catalog*.
* `+ classroomGroupId: string`  
  Referência ao `ClassroomGroup` do Bounded Context de *Academic Catalog*.
* `+ sortKey: number`  
  Chave de ordenação (ex.: matrícula de disciplinas do terceiro semestre, logo `sortKey = 3`).
  
### 4.1.4 EnrollmentStatus `«Enum»`
#### Valores
* `PENDING`  
  Matrícula solicitada ou iniciada, mas ainda aguardando confirmação (ex.: análise documental ou pagamento).
* `ACTIVE`  
  Matrícula confirmada e vigente; o aluno está regularmente inscrito e apto a cursar.
* `LOCKED`  
  Matrícula trancada temporariamente pelo aluno ou pela instituição, mantendo o vínculo sem cursar o período atual.
* `CANCELED`  
  Matrícula cancelada definitivamente antes ou durante o período letivo (por desistência, inadimplência ou indeferimento).
* `COMPLETED`  
  Matrícula encerrada com aprovação na turma/disciplina.
* `FAILED`  
  Matrícula encerrada por reprovação (nota ou frequência insuficiente), exigindo nova matrícula em turma futura.

### 4.1.5 EnrollmentEvent `«Domain Event»`
  
## 4.2 Bounded Context: Lessons
## 4.3 Bounded Context: Attendance Tracking
## 4.4 Bounded Context: People Management
## 4.5 Bounded Context: Identity & Access Management
### User
- **userId:** identificador único de acesso do usuário
- **email:** endereço de e-mail para acesso do usuário
- **role:** nível de permissão para o sistema (possíveis valores: `teacher`, `coordinator`)
- **status:** estado de disponibilidade do acesso do usuário (possívels valores: `active`, `inactive`)
- **passwordHash:** hash da senha para acesso do usuário
- **createdAt:** data de criação do acesso do usuário
- **updatedAt:** data da última modificação no acesso do usuário

## 4.6 Bounded Context: Academic Catalog

### Lesson
### Student

# 5. Contratos de Operação (Restrições e Garantias)
## 5.1 Contratos de Matrículas (Pré-condições/Restrições e Pós-condições/Garantias)
## 5.2 Contratos de Aulas
## 5.3 Contratos de Frequência

# 6. Máquinas de Estados
## 6.1 Ciclo de Vida da Matrícula (EnrollmentStatus — Permitidas e Proibidas)
## 6.2 Ciclo de Vida da Aula (Agendada, Ministrada, Cancelada)
## 6.3 Ciclo de Vida da Justificativa de Falta (Pendente, Aprovada, Rejeitada)

# 7. Desenho Arquitetural
## 7.1 Visão Macro (System Design e Topologia)

### Estilo Arquitetural
O **Singular** adota uma arquitetura **Client-Server** com backend estruturado como um **Monólito Modular** (organizado por *Bounded Contexts* do DDD e padrão MVC adaptado). 

Essa escolha evita a sobrecarga operacional de microsserviços distribuídos, mantendo o isolamento lógico entre os domínios (`Enrollments`, `Academic Catalog`, `People Management` e `Attendance`) dentro de uma única unidade de implantação (*deploy*).

### Diagrama de Contêineres (C4 Model — Nível 2)

```mermaid
flowchart TD
    User["Usuários (Secretaria, Coordenação, Professor, Aluno)\n[Navegador Web]"]

    subgraph Singular ["Singular"]
        SPA["Frontend Web (SPA)\n[React + TypeScript]\nInterface responsiva e controle de visão por perfil"]
        API["Backend API\n[Node.js + NestJS (MVC Adaptado)]\nRegras de domínio, RBAC e orquestração"]
        DB[("Banco de Dados Relacional\n[PostgreSQL]\nPersistência transacional e histórico")]
        Storage[("Object Storage\n[S3 / Local Bucket]\nAnexos de aulas e atestados (FJ)")]
    end

    User -->|"HTTPS (TLS 1.2+)"| SPA
    SPA -->|"REST API / JSON (HTTPS)"| API
    API -->|"TCP / SQL"| DB
    API -->|"HTTPS / SDK"| Storage
```

### Topologia de Implantação e Operação
* **Hospedagem Enxuta:** O Frontend estático é servido via CDN/servidor web leve, enquanto o Backend API e o PostgreSQL rodam em instâncias gerenciadas em região próxima (São Paulo / `sa-east-1`) para garantir baixa latência (< 50 ms de rede) em Mogi Mirim.
* **Alinhamento ao Horário Escolar:** Como o Colégio Sanquim opera de segunda a sexta (07h00 às 17h00) e aos sábados (07h00 às 14h00), as rotinas pesadas — como **backups automatizados diários do PostgreSQL**, limpeza de arquivos temporários e geração de relatórios consolidados — são agendadas para a janela noturna (a partir das 02h00) e aos domingos, eliminando concorrência de recursos durante o expediente.
* **Armazenamento Desacoplado de Arquivos:** Documentos comprobatórios de falta justificada (`FJ`) e materiais de apoio das aulas são gravados em um *Object Storage* externo ao servidor da aplicação, mantendo o banco relacional leve e rápido para cumprir o SLA de 500 ms.

### Trade-offs da Visão Macro
* **O que ganhamos (Prós):**
  * **Baixo custo de infraestrutura:** Não exige *clusters* complexos, balanceadores de carga multi-zona ou *brokers* de mensageria externos para a escala de um único colégio.
  * **Consistência transacional simples:** Operações que envolvem matrícula e verificação de vagas ocorrem na mesma base de dados com transações ACID nativas.
  * **Velocidade de desenvolvimento:** Deploy único e depuração centralizada, ideal para equipes enxutas e agentes de AI Coding.
* **O que abrimos mão (Contras e Riscos):**
  * **Escalabilidade granular:** Não é possível escalar apenas o módulo de matrículas independentemente do módulo de aulas; qualquer aumento de recursos escala o backend inteiro (mitigado pelo baixo volume simultâneo da instituição).
  * **Ponto único de falha na janela ativa:** Por não haver redundância ativa multi-servidor (para respeitar o orçamento e o RNF de 99,0%), uma falha grave no servidor exigirá reinicialização automática (*health check* / *auto-restart*), podendo gerar indisponibilidade pontual de alguns minutos.

## 7.2 Visão Micro (Arquitetura Interna e Bounded Contexts)
* **Organização Interna (MVC + DDD):** [Como o padrão MVC se integra às camadas de Domínio, Aplicação e Infraestrutura sem vazar regras de banco para as entidades].
* **Comunicação entre Bounded Contexts:** [Como `Enrollments`, `Academic Catalog` e `People Management` trocam informações — ex.: chamadas síncronas entre serviços vs. Eventos de Domínio em memória].
* **Estrutura de Pastas:** [Árvore de diretórios padrão para orientar a geração de código].
* **Trade-offs da Visão Micro:** [Custo de manutenção e boilerplate vs. isolamento de regras de negócio].

## 7.3 Estratégia de Persistência e Banco de Dados
* **Modelagem Relacional e Integridade:** [Estratégia de chaves primárias (UUIDs), chaves estrangeiras, soft-delete vs. histórico imutável e auditoria].
* **Estratégia de Indexação (Atendimento ao RNF de 500 ms):** [Quais colunas receberão índices simples ou compostos para acelerar consultas e listagens paginadas].
* **Controle de Concorrência:** [Mecanismo escolhido para evitar excesso de vagas em turmas simultâneas].
* **Armazenamento de Anexos (Materiais de Aula e Justificativas):** [Estratégia de storage para arquivos enviados por professores e alunos].
* **Trade-offs de Persistência:** [Impacto de índices e versionamento na escrita (`INSERT`/`UPDATE`) vs. ganho de velocidade e segurança na leitura (`SELECT`)].

## 7.4 Segurança, Autenticação e Observabilidade
* **Fluxo de Autenticação e Autorização (RBAC):** [Mecanismo de sessão/token e como os perfis — Secretaria, Coordenador, Professor, Aluno — são validados nas rotas].
* **Rastreabilidade e Logs:** [Padronização de `correlationId`, logs de erro e trilha de auditoria].
* **Trade-offs de Segurança:** [Fricção/latência adicional nas requisições vs. conformidade com LGPD e rastreabilidade].

---

## 7.5 Registros de Decisão Arquitetural (ADRs)

> *Template padrão aplicado a todas as decisões técnicas relevantes do projeto:*

### ADR-001: Escolha da Stack Tecnológica (Frontend, Backend e Banco de Dados)
* **Status:** [Proposto / Aceito]
* **Contexto:** [Cenário do projeto, prazo, escala do Colégio Sanquim e perfil técnico/familiaridade da equipe de desenvolvimento].
* **Alternativas Consideradas:**
  * *Opção A:* [Ex.: Node.js/TypeScript + React + PostgreSQL]
  * *Opção B:* [Ex.: Java/Spring + React + PostgreSQL]
  * *Opção C:* [Ex.: C#/.NET + React + PostgreSQL]
* **Decisão:** [Qual stack foi escolhida].
* **Justificativa (Por que essa decisão?):** [Motivos técnicos e humanos — ex.: domínio prévio da equipe em TypeScript, reaproveitamento de tipos entre front e back, menor curva de aprendizado].
* **Trade-offs (Consequências):**
  * *Prós:* [O que ganhamos com essa escolha].
  * *Contras / Riscos:* [O que perdemos ou quais cuidados precisaremos ter].

### ADR-002: Adoção do Padrão MVC Adaptado com DDD
* **Status:** [Proposto / Aceito]
* **Contexto:** [Necessidade de seguir o padrão MVC exigido pelo projeto sem comprometer o isolamento das regras de negócio ricas do domínio].
* **Alternativas Consideradas:** [MVC tradicional acoplado ao ORM vs. Clean Architecture pura vs. MVC adaptado com camada de Domínio isolada].
* **Decisão:** [A definir].
* **Justificativa:** [A definir].
* **Trade-offs (Consequências):** [Prós e contras].

### ADR-003: Controle de Concorrência em Vagas (Lock Otimista vs. Pessimista)
* **Status:** [Proposto / Aceito]
* **Contexto:** [Risco de dois funcionários matricularem alunos na última vaga da mesma turma simultaneamente, considerando baixa contenção real].
* **Alternativas Consideradas:** [Lock Otimista via versionamento vs. Lock Pessimista (`SELECT FOR UPDATE`) vs. Fila sequencial].
* **Decisão:** [A definir].
* **Justificativa:** [A definir].
* **Trade-offs (Consequências):** [Prós e contras — ex.: necessidade de tratar erro de conflito no cliente vs. ausência de deadlocks no banco].

### ADR-004: Estratégia de Indexação e Paginação para Consultas
* **Status:** [Proposto / Aceito]
* **Contexto:** [Necessidade de cumprir o RNF de 500 ms (p95) em consultas de histórico de matrículas, aulas e frequência].
* **Alternativas Consideradas:** [Índices compostos no banco relacional + paginação vs. Cache em memória (Redis)].
* **Decisão:** [A definir].
* **Justificativa:** [A definir].
* **Trade-offs (Consequências):** [Prós e contras — ex.: maior consumo de disco e leve custo em escritas vs. eliminação da complexidade de invalidar cache].

### ADR-005: Comunicação entre Bounded Contexts (Monólito Modular)
* **Status:** [Proposto / Aceito]
* **Contexto:** [Interação entre `Enrollments`, `Academic Catalog` e `People Management` sem gerar acoplamento direto entre tabelas].
* **Alternativas Consideradas:** [Eventos de Domínio em memória vs. Chamadas de serviço via interfaces públicas vs. Mensageria externa (RabbitMQ/Kafka)].
* **Decisão:** [A definir].
* **Justificativa:** [A definir].
* **Trade-offs (Consequências):** [Prós e contras].
