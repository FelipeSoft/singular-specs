# Especificação Técnica — Singular
> **Sistema de Gestão Acadêmica — Colégio Sanquim (Mogi Mirim – SP)**

# Sumário

- [1. Contexto](#1-contexto)
  - [1.1 Visão Geral e Escopo](#11-visão-geral-e-escopo)
  - [1.2 Linguagem Ubíqua (Glossário de Domínio)](#12-linguagem-ubíqua-glossário-de-domínio)
  - [1.3 Atores e Permissões (RBAC)](#13-atores-e-permissões-rbac)
- [2. Requisitos Funcionais](#2-requisitos-funcionais)
  - [2.1 Gestão de Matrículas](#21-gestão-de-matrículas)
  - [2.2 Gestão de Aulas](#22-gestão-de-aulas)
  - [2.3 Controle de Frequência](#23-controle-de-frequência)
- [3. Requisitos Não Funcionais](#3-requisitos-não-funcionais)
  - [3.1 Desempenho e Concorrência](#31-desempenho-e-concorrência)
  - [3.2 Segurança e Controle de Acesso](#32-segurança-e-controle-de-acesso)
  - [3.3 Disponibilidade e Confiabilidade](#33-disponibilidade-e-confiabilidade)
  - [3.4 Usabilidade e Interoperabilidade](#34-usabilidade-e-interoperabilidade)
- [4. Modelo de Domínio (DDD)](#4-modelo-de-domínio-ddd)
  - [4.1 Bounded Context: Enrollments](#41-bounded-context-enrollments)
    - [4.1.1 Enrollment «Aggregate Root»](#411-enrollment-aggregate-root)
    - [4.1.2 EnrollmentProps «Snapshot»](#412-enrollmentprops-snapshot)
    - [4.1.3 CreateEnrollmentInput «DTO»](#413-createenrollmentinput-dto)
    - [4.1.4 EnrollmentStatus «Enum»](#414-enrollmentstatus-enum)
    - [4.1.5 EnrollmentEvent «Domain Event»](#415-enrollmentevent-domain-event)
  - [4.2 Bounded Context: Lessons](#42-bounded-context-lessons)
    - [4.2.1 Lesson «Aggregate Root»](#421-lesson-aggregate-root)
  - [4.3 Bounded Context: Attendance Tracking](#43-bounded-context-attendance-tracking)
    - [4.3.1 Attendance «Aggregate Root»](#431-attendance-aggregate-root)
    - [4.3.2 AbsenceJustification «Entity»](#432-absencejustification-entity)
  - [4.4 Bounded Context: People Management](#44-bounded-context-people-management)
    - [4.4.1 Member «Aggregate Root»](#441-member-aggregate-root)
  - [4.5 Bounded Context: Identity & Access Management](#45-bounded-context-identity--access-management)
    - [4.5.1 User «Aggregate Root»](#451-user-aggregate-root)
    - [4.5.2 UserProps «Snapshot»](#452-userprops-snapshot)
    - [4.5.3 UserRole «Enum»](#453-userrole-enum)
    - [4.5.4 UserStatus «Enum»](#454-userstatus-enum)
  - [4.6 Bounded Context: Academic Catalog](#46-bounded-context-academic-catalog)
    - [4.6.1 Course «Aggregate Root»](#461-course-aggregate-root)
    - [4.6.2 ClassroomGroup «Aggregate Root»](#462-classroomgroup-aggregate-root)
    - [4.6.3 Subject «Entity»](#463-subject-entity)
  - [4.7 Bounded Context: Reports](#47-bounded-context-reports)
- [5. Contratos de Operação (Restrições e Garantias)](#5-contratos-de-operação-restrições-e-garantias)
  - [5.1 Contratos de Matrículas (Pré-condições/Restrições e Pós-condições/Garantias)](#51-contratos-de-matrículas-pré-condiçõesrestrições-e-pós-condiçõesgarantias)
  - [5.2 Contratos de Aulas](#52-contratos-de-aulas)
  - [5.3 Contratos de Frequência](#53-contratos-de-frequência)
- [6. Máquinas de Estados](#6-máquinas-de-estados)
  - [6.1 Ciclo de Vida da Matrícula (EnrollmentStatus — Permitidas e Proibidas)](#61-ciclo-de-vida-da-matrícula-enrollmentstatus--permitidas-e-proibidas)
  - [6.2 Ciclo de Vida da Aula (Agendada, Ministrada, Cancelada)](#62-ciclo-de-vida-da-aula-agendada-ministrada-cancelada)
  - [6.3 Ciclo de Vida da Justificativa de Falta (Pendente, Aprovada, Rejeitada)](#63-ciclo-de-vida-da-justificativa-de-falta-pendente-aprovada-rejeitada)
- [7. Desenho Arquitetural](#7-desenho-arquitetural)
  - [7.1 Visão Macro (System Design e Topologia)](#71-visão-macro-system-design-e-topologia)
  - [7.2 Visão Micro (Arquitetura Interna e Bounded Contexts)](#72-visão-micro-arquitetura-interna-e-bounded-contexts)
  - [7.3 Estratégia de Persistência e Banco de Dados](#73-estratégia-de-persistência-e-banco-de-dados)
  - [7.4 Segurança, Autenticação e Observabilidade](#74-segurança-autenticação-e-observabilidade)
  - [7.5 Registros de Decisão Arquitetural (ADRs)](#75-registros-de-decisão-arquitetural-adrs)
    - [ADR-001: Escolha da Stack Tecnológica (React + Node.js/Fastify + PostgreSQL)](#adr-001-escolha-da-stack-tecnológica-react--nodejsfastify--postgresql)
    - [ADR-002: Adoção de MVC Adaptado com DDD e Isolamento via Facades](#adr-002-adoção-de-mvc-adaptado-com-ddd-e-isolamento-via-facades)
    - [ADR-003: Controle de Concorrência Otimista no Saldo de Vagas](#adr-003-controle-de-concorrência-otimista-no-saldo-de-vagas)
    - [ADR-004: Estratégia de Indexação e Paginação (Sem Cache Distribuído)](#adr-004-estratégia-de-indexação-e-paginação-sem-cache-distribuído)
    - [ADR-005: Comunicação Síncrona em Memória entre Módulos (Sem Mensageria Externa)](#adr-005-comunicação-síncrona-em-memória-entre-módulos-sem-mensageria-externa)
    - [ADR-006: Geração Assíncrona de Relatórios com Fila e Checkpoints no PostgreSQL](#adr-006-geração-assíncrona-de-relatórios-com-fila-e-checkpoints-no-postgresql)
    - [ADR-007: Adoção do Drizzle ORM como Camada de Acesso a Dados](#adr-007-adoção-do-drizzle-orm-como-camada-de-acesso-a-dados)
    - [ADR-008: Adoção de UUIDv7 para Chaves Primárias](#adr-008-adoção-de-uuidv7-para-chaves-primárias)
    - [ADR-009: Idempotência via Header HTTP e Restrição Única nas Tabelas de Domínio/Auditoria](#adr-009-idempotência-via-header-http-e-restrição-única-nas-tabelas-de-domínioauditoria)
    - [ADR-010: Observabilidade com Pino, S3 Log Archive e Script CLI Local (Sem APM ou AWS Athena)](#adr-010-observabilidade-com-pino-s3-log-archive-e-script-cli-local-sem-apm-ou-aws-athena)

# 1. Contexto

## 1.1 Visão Geral e Escopo
Sistema web de gestão acadêmica presencial desenvolvido para o **Colégio Sanquim** (Mogi Mirim – SP), abrangendo Ensino Fundamental II, Ensino Médio, pré-vestibular e cursos livres de empreendedorismo.
* **Horário de Operação:** Segunda a sexta-feira (07h00 às 17h00) e sábados (07h00 às 14h00).
* **Idioma e Plataforma:** Língua portuguesa (`pt-BR`), acessível via navegadores modernos (Chrome, Firefox, Edge, Safari) exclusivamente por usuários autenticados.
* **Dentro do Escopo:** Gestão de matrículas e vagas, planejamento e execução de aulas presenciais, anexos de materiais, controle de frequência, justificativas de ausência e relatórios pedagógicos.
* **Fora do Escopo (Não Implementar):** Recursos de ensino remoto (aulas online, videoaulas, transmissões ao vivo ou salas virtuais) e integrações financeiras/biblioteca nesta versão.

## 1.2 Linguagem Ubíqua (Glossário de Domínio)
* **Disciplina (`Subject`):** Unidade curricular que compõe a matriz de um curso.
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
Contexto delimitado responsável pela gestão do ciclo de vida das matrículas, enturmação e vínculo do aluno com suas disciplinas.

### 4.1.1 Enrollment `«Aggregate Root»`
#### Atributos
* `- props: EnrollmentProps`  
  Informações necessárias para compor uma matrícula.

#### Métodos
* `+ static create(input: CreateEnrollmentInput): Enrollment`  
  Cria uma nova matrícula para o aluno com status inicial `PENDING` e identificador `UUIDv7`.
* `+ static with(input: EnrollmentProps): Enrollment`  
  Reidrata os dados atuais da matrícula a partir do banco de dados, caso a entidade já exista.
* `+ addSubject(subjectId: string): void`  
  Adiciona uma disciplina ofertada pela turma à matrícula do aluno (permitido apenas enquanto `PENDING` ou `ACTIVE`).
* `+ removeSubject(subjectId: string): void`  
  Remove uma disciplina da matrícula do aluno, respeitando os limites mínimos de créditos/disciplinas do período.
* `+ activate(): void`  
  Realiza a ativação da matrícula.
* `+ cancel(reason: string): void`  
  Encerra definitivamente o ciclo de vida da matrícula, exigindo o registro do motivo do cancelamento.
* `+ lock(reason?: string): void`  
  Realiza o trancamento temporário da matrícula, registrando motivo opcional.
* `+ reactivate(): void`  
  Realiza a reativação da matrícula após um período de trancamento.
* `+ complete(): void`  
  Encerra o ciclo de vida da matrícula por conclusão e aprovação.
* `+ fail(): void`  
  Encerra o ciclo de vida da matrícula devido a reprovação por nota ou frequência.
* `+ get enrollmentId(): string`  
  Retorna o identificador único da matrícula.
* `+ get status(): EnrollmentStatus`  
  Retorna o estado atual da matrícula.
* `+ get studentId(): string`  
  Retorna o identificador do membro (perfil aluno) vinculado à matrícula.
* `+ get courseId(): string`  
  Retorna o identificador do curso vinculado à matrícula.
* `+ get classroomGroupId(): string`  
  Retorna o identificador da turma vinculada à matrícula.
* `+ get subjectIds(): string[]`  
  Retorna a lista de identificadores das disciplinas vinculadas a esta matrícula.
* `+ get sortKey(): number`  
  Retorna a chave de ordenação (semestre/período) da matrícula.
* `+ get statusReason(): string | null`  
  Retorna o motivo registrado no último cancelamento ou trancamento, quando aplicável.
* `+ get createdAt(): datetime`  
  Retorna a data e hora de criação da matrícula.
* `+ get updatedAt(): datetime`  
  Retorna a data e hora da última atualização da matrícula.
* `+ toSnapshot(): EnrollmentProps`  
  Retorna uma cópia imutável dos dados atuais da matrícula para persistência.

### 4.1.2 EnrollmentProps `«Snapshot»`
#### Atributos
* `+ enrollmentId: string`  
  Identificador único da matrícula do aluno (`UUIDv7`).
* `+ status: EnrollmentStatus`  
  Estado atual da matrícula (`PENDING`, `ACTIVE`, `LOCKED`, `CANCELED`, `COMPLETED`, `FAILED`).
* `+ studentId: string`  
  Referência ao `Member` (perfil aluno) do Bounded Context de *People Management*.
* `+ courseId: string`  
  Referência ao `Course` do Bounded Context de *Academic Catalog*.
* `+ classroomGroupId: string`  
  Referência ao `ClassroomGroup` do Bounded Context de *Academic Catalog*.
* `+ subjectIds: string[]`  
  Lista de referências às `Subject` do Bounded Context de *Academic Catalog* cursadas nesta matrícula.
* `+ sortKey: number`  
  Chave de ordenação cronológica do período (ex.: terceiro semestre, logo `sortKey = 3`).
* `+ statusReason: string | null`  
  Motivo obrigatório em caso de cancelamento (`CANCELED`) ou opcional em caso de trancamento (`LOCKED`).
* `+ createdAt: datetime`  
  Data e hora de criação da matrícula.
* `+ updatedAt: datetime`  
  Data e hora da última atualização na matrícula.

### 4.1.3 CreateEnrollmentInput `«DTO»`
#### Atributos
* `+ studentId: string`  
  Referência ao `Member` (perfil aluno) do Bounded Context de *People Management*.
* `+ courseId: string`  
  Referência ao `Course` do Bounded Context de *Academic Catalog*.
* `+ classroomGroupId: string`  
  Referência ao `ClassroomGroup` do Bounded Context de *Academic Catalog*.
* `+ subjectIds: string[]`  
  Lista inicial de disciplinas selecionadas dentro da turma.
* `+ sortKey: number`  
  Chave de ordenação cronológica do período (ex.: `sortKey = 3`).

### 4.1.4 EnrollmentStatus `«Enum»`
#### Valores
* `PENDING`  
  Matrícula solicitada ou iniciada, mas ainda aguardando confirmação documental ou administrativa.
* `ACTIVE`  
  Matrícula confirmada e vigente; o aluno está regularmente inscrito e apto a cursar.
* `LOCKED`  
  Matrícula trancada temporariamente pelo aluno ou pela instituição, mantendo o vínculo sem cursar o período atual.
* `CANCELED`  
  Matrícula cancelada definitivamente antes ou durante o período letivo, liberando a vaga na turma.
* `COMPLETED`  
  Matrícula encerrada com aprovação nas atividades do período.
* `FAILED`  
  Matrícula encerrada por reprovação (nota ou frequência insuficiente), exigindo nova matrícula em turma futura.

### 4.1.5 EnrollmentEvent `«Domain Event»`
#### Eventos Emitidos
* `EnrollmentCreated` — Disparado na criação da matrícula (`PENDING`).
* `EnrollmentActivated` — Disparado na ativação da matrícula (`ACTIVE`).
* `EnrollmentLocked` — Disparado no trancamento (`LOCKED`), contendo `statusReason`.
* `EnrollmentCanceled` — Disparado no cancelamento (`CANCELED`), contendo `statusReason` para liberação de vaga na `ClassroomGroup`.
* `EnrollmentCompleted` / `EnrollmentFailed` — Disparados no encerramento letivo.

## 4.2 Bounded Context: Lessons
Contexto delimitado responsável pelo planejamento, execução, cancelamento e registro de conteúdos/materiais das aulas presenciais.

### 4.2.1 Lesson `«Aggregate Root»`
#### Atributos
* `- props: LessonProps`  
  Informações necessárias para compor uma aula.

#### Métodos
* `+ static create(input: CreateLessonInput): Lesson`  
  Cria uma nova aula para uma disciplina e turma com status inicial `SCHEDULED` e identificador `UUIDv7`.
* `+ static with(input: LessonProps): Lesson`  
  Reidrata os dados atuais da aula a partir do banco de dados, caso a entidade já exista.
* `+ teach(): void`  
  Marca a aula como ministrada no banco de dados, saindo do status `SCHEDULED` para o `TAUGHT`.
* `+ addFile(): void`  
  Anexa um arquivo na aula (pode ser anexado mais de um arquivo na aula) que serve como material de aula.
* `+ removeFile(fileId: string): void`  
  Remove um arquivo dos anexos.
* `+ cancel(): void`  
  Marca a aula como cancelada no banco de dados, saindo do status `SCHEDULED` para o `CANCELED`.
* `+ get lessonId(): string`  
  Retorna o identificador único da aula (`UUIDv7`).
* `+ get status(): LessonStatus`  
  Retorna o estado atual da aula (`SCHEDULED`, `TAUGHT` ou `CANCELED`).
* `+ get classroomGroupId(): string`  
  Retorna o identificador da turma (`ClassroomGroup`) vinculada à aula.
* `+ get subjectId(): string`  
  Retorna o identificador da disciplina (`Subject`) ministrada na aula.
* `+ get memberId(): string`  
  Retorna o identificador do professor/membro (`Member`) responsável pela aula.
* `+ get content(): string`  
  Retorna o conteúdo planejado ou ministrado na aula.
* `+ get scheduledFor(): date`  
  Retorna a data para a qual a aula foi agendada.
* `+ get startTime(): time`  
  Retorna o horário de início da aula.
* `+ get endTime(): time`  
  Retorna o horário de término da aula.
* `+ get lessonDurationMinutes(): int`  
  Retorna a duração total da aula em minutos.
* `+ get fileIds(): int`  
  Retorna os identificadores dos arquivos anexados na aula (materiais).
* `+ get createdAt(): datetime`  
  Retorna a data e a hora em que o registro da aula foi criado.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização realizada na aula.

### 4.2.2 LessonProps `«Snapshot»`
#### Atributos
* `+ lessonId: string`  
  Identificador único da aula (`UUIDv7`).
* `+ status: LessonStatus`  
  Estado atual da aula (`SCHEDULED`, `TAUGHT`, `CANCELED`).
* `+ classroomGroupId: string`  
  Referência ao `ClassroomGroup` do Bounded Context de *Academic Catalog*.
* `+ subjectId: string`  
  Referência ao `Subject` do Bounded Context de *Academic Catalog*.
* `+ memberId: string`  
  Referência ao `Member` do Bounded Context de *People Management*.
* `+ content: string`  
  Conteúdo planejado/ministrado na aula.
* `+ scheduledFor: date`  
  Data que a aula foi agendada.
* `+ startTime: time`  
  Horário de início da aula.
* `+ endTime: time`  
  Horário de término da aula.
* `+ lessonDurationMinutes: int`  
  Duração da aula.
* `+ fileIds: string[]`  
  Identificadores dos arquivos anexados na aula.
* `+ createdAt: datetime`  
  Data e hora de criação da aula.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da aula.

### 4.2.3 CreateLessonInput `«DTO»`
#### Atributos
* `+ classroomGroupId: string`  
  Referência ao `ClassroomGroup` do Bounded Context de *Academic Catalog*.
* `+ subjectId: string`  
  Referência ao `Subject` do Bounded Context de *Academic Catalog*.
* `+ memberId: string`  
  Referência ao `Member` do Bounded Context de *People Management*.
* `+ content: string`  
  Conteúdo planejado/ministrado na aula.
* `+ scheduledFor: date`  
  Data que a aula foi agendada.
* `+ startTime: time`  
  Horário de início da aula.
* `+ endTime: time`  
  Horário de término da aula.
* `+ lessonDurationMinutes: int`  
  Duração da aula.

### 4.2.4 LessonStatus `«Enum»`
#### Valores
* `SCHEDULED`  
  Aula agendada.
* `TAUGHT`  
  Aula já foi ministrada.
* `CANCELED`  
  Aula cancelada.

## 4.3 Bounded Context: Attendance Tracking
Contexto delimitado responsável pelo registro diário de chamada, cálculo de frequência e fluxo de justificativas de ausência.

### 4.3.1 Attendance `«Aggregate Root»`
#### Atributos
* `- props: AttendanceProps`  
  Informações necessárias para compor uma frequência.

#### Métodos
* `+ static create(input: CreateAttendanceInput): Attendance`  
  Cria uma nova frequência para uma aula e aluno com status inicial `PENDING` e identificador `UUIDv7`.
* `+ static with(input: AttendanceProps): Attendance`  
  Reidrata os dados atuais da frequência a partir do banco de dados, caso a entidade já exista.
* `+ markAsPresent(): void`  
  Marca o aluno com presença.
* `+ markAsAbsent(): void`  
  Marca o aluno com falta.
* `+ justifyAbsent(input: CreateAbsenceJustificationInput): AbsenceJustification`  
  Abre uma solicitação para justificar a falta.
* `+ markAsExcusedAbsence(): void`  
  Marca o aluno com falta justificada.
* `+ get attendanceId(): string`  
  Retorna o identificador único da frequência.
* `+ get status(): string`  
  Retorna o status da frequência.
* `+ get lessonId(): string`  
  Retorna o identificador da aula vinculada.
* `+ get memberId(): string`  
  Retorna o identificador do membro (aluno) vinculado.
* `+ get createdAt(): datetime`  
  Retorna a data e hora de criação da frequência.
* `+ get updatedAt(): datetime`  
  Retorna a data e hora da última atualização da frequência.

### 4.3.2 AttendanceProps `«Snapshot»`
#### Atributos
* `+ attendanceId: string`  
  Identificador único da frequência do aluno (`UUIDv7`).
* `+ status: AttendanceStatus`  
  Estado atual da frequência (`PENDING`, `PRESENT`, `ABSENT`, `PARTIAL_ABSENCE`, `EXCUSED_ABSENCE`).
* `+ lessonId: string`  
  Referência ao `Lesson` do Bounded Context de *Lessons*.
* `+ memberId: string`  
  Referência ao `Member` do Bounded Context de *People Management*.
* `+ createdAt: datetime`  
  Data e hora de criação da frequência.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da frequência.

### 4.3.3 CreateAttendanceInput `«DTO»`
#### Atributos
* `+ lessonId: string`  
  Referência ao `Lesson` do Bounded Context de *Lessons*.
* `+ memberId: string`  
  Referência ao `Member` do Bounded Context de *People Management*.

### 4.3.4 AttendanceStatus `«Enum»`
#### Valores
* `PENDING`  
  Frequência pendente atualização (estado inicial).
* `PRESENT`  
  Aluno com presença.
* `ABSENT`  
  Aluno com falta.
* `PARTIAL_ABSENCE`  
  Aluno com falta parcial.
* `EXCUSED_ABSENCE`  
  Aluno com falta efetivamente justificada.

### 4.3.5 AbsenceJustification `«Entity»`

#### Atributos
* `- props: AbsenceJustificationProps`  
  Informações necessárias para compor uma justificativa de falta.
#### Métodos
* `+ static create(input: CreateAbsenceJustificationInput): AbsenceJustification`  
  Cria uma nova justificativa de falta com status inicial `PENDING` e identificador `UUIDv7`.
* `+ static with(input: AbsenceJustificationProps): AbsenceJustification`  
  Reidrata os dados atuais da justificativa de falta a partir do banco de dados, caso a entidade já exista.
* `+ approve(): void`  
  Aprova a justificativa de falta do aluno.
* `+ reject(): void`  
  Reprova a justificativa de falta do aluno.
* `+ get absenceJustificationId(): string`  
  Retorna o identificador único da justificativa.
* `+ get attendanceId(): string`  
  Retorna o identificador da frequência vinculada.
* `+ get attendanceId(): string`  
  Retorna o status atual da justificativa.
* `+ get fileId(): string`  
  Retorna o identificador do arquivo anexado na justificativa.
* `+ get reason(): string`  
  Retorna o motivo do aluno na justificativa.
* `+ get response(): string | null`  
  Retorna o parecer da secretaria/coordenação sobre a justificativa do aluno.
* `+ get createdAt(): datetime`  
  Retorna a data e hora de criação da justificativa.
* `+ get updatedAt(): datetime`  
  Retorna a data e hora da última atualização da justificativa.

### 4.3.6 AbsenceJustificationProps `«Snapshot»`
#### Atributos
* `+ absenceJustificationId: string`  
  Identificador único da justificativa de falta (`UUIDv7`).
* `+ attendanceId: string`  
  Referência da frequência que ficou com status `ABSENT` ou `PARTIAL_ABSENCE`.
* `+ status: AbsenceJustificationStatus`  
  Estado atual da justificativa de falta (`PENDING`, `APPROVED`, `REJECTED`).
* `+ fileId: string | null`  
  Identificador único do arquivo para comprovar justificativa de falta do aluno.
* `+ reason: string`  
  Motivo da falta do aluno.
* `+ response: string | null`  
  Resposta da secretaria/coordenação em relação a justificativa de falta do aluno.
* `+ createdAt: datetime`  
  Data e hora de criação da frequência.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da frequência.

### 4.3.6 CreateAbsenceJustificationInput `«DTO»`
#### Atributos
* `+ fileId: string | null`  
  Identificador único do arquivo para comprovar justificativa de falta do aluno.
* `+ reason: string`  
  Motivo da falta do aluno.

### 4.3.6 AbsenceJustificationStatus `«Enum»`
#### Valores
* `PENDING`  
  Justificativa pendente aprovação/reprovação.
* `APPROVED`  
  Justificativa aprovada.
* `REJECTED`  
  Justificativa reprovada.

## 4.4 Bounded Context: People Management
Contexto delimitado responsável pelos dados cadastrais e acadêmicos dos indivíduos vinculados à instituição (alunos, docentes e equipe administrativa).

### 4.4.1 Member `«Aggregate Root»`
#### Atributos
* `- props: MemberProps`  
  Informações necessárias para compor um membro.
#### Métodos
* `+ static create(input: CreateMemberInput): Member`  
  Cria um novo membro com status inicial `ACTIVE` e identificador `UUIDv7`.
* `+ static with(input: MemberProps): Member`  
  Reidrata os dados atuais do membro a partir do banco de dados, caso a entidade já exista.
* `+ linkUser(userId: string): void`  
  Associa um usuário ao membro se não tiver vinculado um ainda.
* `+ reactivate(): void`  
  Reativa o membro.
* `+ inactivate(): void`  
  Inativa o membro.
* `+ get memberId(): string`  
  Retorna o identificador único do membro (`UUIDv7`).
* `+ get userId(): string`  
  Retorna o identificador do usuário (`User`) associado ao membro no contexto de *IAM*.
* `+ get cpf(): string`  
  Retorna o CPF do membro.
* `+ get cnpj(): string | null`  
  Retorna o CNPJ do membro, caso exista.
* `+ get phoneCountryCode(): string`  
  Retorna o código DDI do país do telefone do membro.
* `+ get phoneAreaCode(): string`  
  Retorna o código de área (DDD) do telefone do membro.
* `+ get phoneNumber(): string`  
  Retorna o número de telefone do membro (sem DDI e DDD).
* `+ get email(): string`  
  Retorna o endereço de e-mail do membro.
* `+ get addressStreet(): string`  
  Retorna o logradouro do endereço do membro.
* `+ get addressNumber(): string`  
  Retorna o número do endereço do membro.
* `+ get addressComplement(): string | null`  
  Retorna o complemento do endereço do membro, caso exista.
* `+ get addressNeighborhood(): string`  
  Retorna o bairro do endereço do membro.
* `+ get addressCity(): string`  
  Retorna a cidade do endereço do membro.
* `+ get addressState(): string`  
  Retorna a unidade federativa (estado) do endereço do membro.
* `+ get addressZipCode(): string`  
  Retorna o CEP do endereço do membro.
* `+ get addressCountry(): string`  
  Retorna o país do endereço do membro.
* `+ get status(): MemberStatus`  
  Retorna o estado atual do membro (`ACTIVE` ou `INACTIVE`).
* `+ get memberAffiliationType(): MemberAffiliationType`  
  Retorna o tipo de vínculo institucional do membro (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ get createdAt(): datetime`  
  Retorna a data e a hora em que o registro do membro foi criado.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização realizada no membro.

### 4.4.2 MemberProps `«Snapshot»`
#### Atributos
* `+ memberId: string`  
  Identificador único do membro (`UUIDv7`).
* `+ userId: string`  
  Referência ao `User` do Bounded Context de *IAM (Identity & Access Management)*.
* `+ cpf: string`  
  CPF do membro (ex.: `12345678900`).
* `+ cnpj: string | null`  
  CNPJ do membro, caso atue como pessoa jurídica (ex.: `12345678000199`).
* `+ phoneCountryCode: string`  
  Código DDI do país do telefone (ex.: `55`).
* `+ phoneAreaCode: string`  
  Código de área / DDD do telefone (ex.: `19`).
* `+ phoneNumber: string`  
  Número de telefone sem DDI e DDD (ex.: `999887744`).
* `+ email: string`  
  Email do membro (ex.: `john.doe@example.com`).
* `+ addressStreet: string`  
  Logradouro do endereço do membro (ex.: `Rua Teste`).
* `+ addressNumber: string`  
  Número do endereço (ex.: `17` ou `S/N`).
* `+ addressComplement: string | null`  
  Complemento do endereço, se houver (ex.: `Apto 42, Bloco B`).
* `+ addressNeighborhood: string`  
  Bairro do endereço (ex.: `Centro`).
* `+ addressCity: string`  
  Cidade do endereço (ex.: `Mogi Mirim`).
* `+ addressState: string`  
  Unidade federativa / Estado do endereço (ex.: `SP`).
* `+ addressZipCode: string`  
  CEP do endereço (ex.: `13800000`).
* `+ addressCountry: string`  
  País do endereço (ex.: `Brasil` ou `BR`).
* `+ status: MemberStatus`  
  Estado atual do membro (`ACTIVE`, `INACTIVE`).
* `+ memberAffiliationType: MemberAffiliationType`  
  Tipo de vínculo do membro (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).
* `+ createdAt: datetime`  
  Data e hora de criação do membro.
* `+ updatedAt: datetime`  
  Data e hora da última atualização do membro.

### 4.4.3 CreateMemberInput `«DTO»`
#### Atributos
* `+ userId: string | null`  
  Referência ao `User` do Bounded Context de *IAM (Identity & Access Management)*, se vier vazio não precisa criar um usuário para o membro.
* `+ cpf: string`  
  CPF do membro (ex.: `12345678900`).
* `+ cnpj: string | null`  
  CNPJ do membro, caso atue como pessoa jurídica (ex.: `12345678000199`).
* `+ phoneCountryCode: string`  
  Código DDI do país do telefone (ex.: `55`).
* `+ phoneAreaCode: string`  
  Código de área / DDD do telefone (ex.: `19`).
* `+ phoneNumber: string`  
  Número de telefone sem DDI e DDD (ex.: `999887744`).
* `+ email: string`  
  Email do membro (ex.: `john.doe@example.com`).
* `+ addressStreet: string`  
  Logradouro do endereço do membro (ex.: `Rua Teste`).
* `+ addressNumber: string`  
  Número do endereço (ex.: `17` ou `S/N`).
* `+ addressComplement: string | null`  
  Complemento do endereço, se houver (ex.: `Apto 42, Bloco B`).
* `+ addressNeighborhood: string`  
  Bairro do endereço (ex.: `Centro`).
* `+ addressCity: string`  
  Cidade do endereço (ex.: `Mogi Mirim`).
* `+ addressState: string`  
  Unidade federativa / Estado do endereço (ex.: `SP`).
* `+ addressZipCode: string`  
  CEP do endereço (ex.: `13800000`).
* `+ addressCountry: string`  
  País do endereço (ex.: `Brasil` ou `BR`).
* `+ memberAffiliationType: MemberAffiliationType`  
  Tipo de vínculo do membro (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).

### 4.4.4 MemberStatus `«Enum»`
#### Valores
* `ACTIVE`  
  Membro ativo.
* `INACTIVE`  
  Membro inativo.

### 4.4.5 MemberAffiliationType  `«Enum»`
#### Valores
* `STUDENT`  
  Aluno.
* `TEACHER`  
  Professor.
* `COORDINATOR`  
  Coordenador.
* `ADMINISTRATIVE_STAFF`  
  Funcionário da secretaria/administrativo.

## 4.5 Bounded Context: Identity & Access Management
Contexto delimitado responsável pela autenticação, credenciais e controle de acesso baseado em perfis (RBAC-light).

### 4.5.1 User `«Aggregate Root»`
#### Atributos
* `- props: UserProps`  
  Credenciais e metadados de controle de acesso do usuário.

### 4.5.2 UserProps `«Snapshot»`
#### Atributos
* `+ userId: string`  
  Identificador único do usuário no IAM (`UUIDv7`).
* `+ email: string`  
  Endereço de e-mail único utilizado para autenticação.
* `+ passwordHash: string`  
  Hash criptográfico da senha do usuário.
* `+ role: UserRole`  
  Nível de permissão no sistema (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).
* `+ status: UserStatus`  
  Estado de disponibilidade do acesso (`ACTIVE`, `INACTIVE`).
* `+ createdAt: datetime`  
  Data e hora de criação da conta de acesso.
* `+ updatedAt: datetime`  
  Data e hora da última modificação na conta de acesso.

#### Métodos
* `+ static create(input: CreateUserInput): User`  
  Cria um novo usuário com status inicial `ACTIVE` e identificador `UUIDv7`.
* `+ static with(input: UserProps): User`  
  Reidrata os dados atuais do usuário a partir do banco de dados, caso a entidade já exista.
* `+ updateAuthenticationPair(email: string | null, newPassword: string | null): void`  
  Modifica o e-mail e/ou gera um novo hash para a senha do usuário.
* `+ verifyPassword(plainPassword: string): Promise<boolean>`  
  Compara a senha em texto plano informada com o `passwordHash` armazenado utilizando o algoritmo de hash (bcrypt/argon2).
* `+ get userId(): string`  
  Retorna o identificador único do usuário (`UUIDv7`).
* `+ get email(): string`  
  Retorna o endereço de e-mail utilizado para autenticação.
* `+ get role(): UserRole`  
  Retorna o nível de permissão do usuário no sistema (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ get status(): UserStatus`  
  Retorna o estado atual de disponibilidade do acesso (`ACTIVE` ou `INACTIVE`).
* `+ get createdAt(): datetime`  
  Retorna a data e a hora de criação da conta de acesso.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última modificação na conta de acesso.

### 4.5.3 CreateUserInput `«DTO»`
#### Atributos
* `+ email: string`  
  Endereço de e-mail único utilizado para autenticação.
* `+ plainPassword: string`  
  Senha em texto puro do usuário (antes do hash).
* `+ role: UserRole`  
  Nível de permissão no sistema (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).

### 4.5.4 UserRole `«Enum»`
#### Valores
* `STUDENT`  
  Permissões de Aluno.
* `TEACHER`  
  Permissões de Professor.
* `COORDINATOR`  
  Permissões de Coordenador.
* `ADMINISTRATIVE_STAFF`  
  Permissões de Funcionário Secretaria/Administrativo.

### 4.5.5 UserStatus `«Enum»`
#### Valores
* `ACTIVE` 
  Acesso habilitado para autenticação e operação conforme `role`.
* `INACTIVE` 
  Acesso bloqueado/revogado.
## 4.6 Bounded Context: Academic Catalog
Contexto delimitado responsável pela estrutura pedagógica da instituição: cursos, matriz curricular de disciplinas, pré-requisitos, turmas ofertadas, alocação docente e controle de vagas.

### 4.6.1 Course `«Aggregate Root»`
#### Atributos
* `- props: CourseProps`  
  Informações necessárias para compor um curso.

#### Métodos
* `+ static create(input: CreateCourseInput): Course`  
  Cria um novo curso com status inicial `ACTIVE` e identificador `UUIDv7`.
* `+ static with(input: CourseProps): Course`  
  Reidrata os dados atuais do curso a partir do banco de dados, caso a entidade já exista.
* `+ addSubject(input: AddSubjectInput): Subject`  
  Adiciona uma nova disciplina à matriz curricular do curso, validando unicidade de código e integridade dos pré-requisitos dentro do próprio curso.
* `+ removeSubject(subjectId: string): void`  
  Remove uma disciplina da matriz curricular, desde que ela não seja pré-requisito de outra disciplina ativa no curso.
* `+ updateSubjectPrerequisites(subjectId: string, prerequisiteSubjectIds: string[]): void`  
  Atualiza a lista de pré-requisitos de uma disciplina, garantindo que não haja dependências circulares na matriz.
* `+ updateDetails(name: string, description: string | null): void`  
  Atualiza o nome e a descrição institucional do curso.
* `+ activate(): void`  
  Ativa o curso, permitindo a abertura de novas turmas e matrículas.
* `+ inactivate(): void`  
  Inativa o curso, impedindo a criação de novas turmas sem afetar turmas já em andamento.
* `+ get courseId(): string`  
  Retorna o identificador único do curso (`UUIDv7`).
* `+ get name(): string`  
  Retorna o nome oficial do curso.
* `+ get description(): string | null`  
  Retorna a ementa geral ou descrição do curso, caso exista.
* `+ get totalWorkloadHours(): int`  
  Retorna a carga horária total calculada a partir das disciplinas da matriz curricular.
* `+ get subjects(): Subject[]`  
  Retorna a lista de disciplinas que compõem a matriz curricular do curso.
* `+ get status(): CourseStatus`  
  Retorna o estado atual do curso (`ACTIVE` ou `INACTIVE`).
* `+ get createdAt(): datetime`  
  Retorna a data e a hora de criação do curso.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização do curso.
* `+ toSnapshot(): CourseProps`  
  Retorna uma cópia imutável dos dados atuais do curso e de sua matriz para persistência.

### 4.6.2 CourseProps `«Snapshot»`
#### Atributos
* `+ courseId: string`  
  Identificador único do curso (`UUIDv7`).
* `+ name: string`  
  Nome oficial do curso.
* `+ description: string | null`  
  Descrição ou objetivos pedagógicos do curso.
* `+ subjects: SubjectProps[]`  
  Coleção de snapshots das disciplinas pertencentes à matriz curricular deste curso.
* `+ status: CourseStatus`  
  Estado atual do curso (`ACTIVE`, `INACTIVE`).
* `+ createdAt: datetime`  
  Data e hora de criação do curso.
* `+ updatedAt: datetime`  
  Data e hora da última atualização do curso.

### 4.6.3 CreateCourseInput `«DTO»`
#### Atributos
* `+ name: string`  
  Nome oficial do curso.
* `+ description: string | null`  
  Descrição opcional do curso.

### 4.6.4 CourseStatus `«Enum»`
#### Valores
* `ACTIVE`  
  Curso ativo e disponível para oferta de novas turmas e matrículas.
* `INACTIVE`  
  Curso descontinuado ou suspenso para novas ofertas.

### 4.6.5 Subject `«Entity»`
*(Entidade filha pertencente ao agregado `Course`, representando uma disciplina da matriz curricular).*

#### Atributos
* `- props: SubjectProps`  
  Informações necessárias para compor uma disciplina.

#### Métodos
* `+ static create(input: CreateSubjectInput): Subject`  
  Cria uma nova disciplina vinculada ao curso com identificador `UUIDv7`.
* `+ static with(input: SubjectProps): Subject`  
  Reidrata os dados atuais da disciplina a partir do banco de dados.
* `+ updateDetails(name: string, workloadHours: int, sortKey: number): void`  
  Atualiza o nome, a carga horária e o semestre/período recomendado da disciplina.
* `+ setPrerequisites(prerequisiteSubjectIds: string[]): void`  
  Define os identificadores das disciplinas exigidas como pré-requisito.
* `+ get subjectId(): string`  
  Retorna o identificador único da disciplina (`UUIDv7`).
* `+ get courseId(): string`  
  Retorna o identificador do curso ao qual a disciplina pertence.
* `+ get name(): string`  
  Retorna o nome da disciplina.
* `+ get workloadHours(): int`  
  Retorna a carga horária total da disciplina em horas.
* `+ get sortKey(): number`  
  Retorna o período/semestre sugerido na grade curricular (ex.: `1` para 1º semestre).
* `+ get prerequisiteSubjectIds(): string[]`  
  Retorna a lista de identificadores (`subjectId`) das disciplinas pré-requisito.
* `+ get createdAt(): datetime`  
  Retorna a data e a hora de criação da disciplina.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização da disciplina.
* `+ toSnapshot(): SubjectProps`  
  Retorna uma cópia imutável dos dados atuais da disciplina.

### 4.6.6 SubjectProps `«Snapshot»`
#### Atributos
* `+ subjectId: string`  
  Identificador único da disciplina (`UUIDv7`).
* `+ courseId: string`  
  Referência ao `Course` pai.
* `+ name: string`  
  Nome da disciplina.
* `+ workloadHours: int`  
  Carga horária da disciplina em horas (ex.: `60`).
* `+ sortKey: number`  
  Período/semestre ideal da disciplina na matriz curricular (ex.: `1`).
* `+ prerequisiteSubjectIds: string[]`  
  Lista de identificadores (`UUIDv7`) de outras `Subject` do mesmo curso exigidas previamente.
* `+ createdAt: datetime`  
  Data e hora de criação da disciplina.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da disciplina.

### 4.6.7 ClassroomGroup `«Aggregate Root»`
#### Atributos
* `- props: ClassroomGroupProps`  
  Informações necessárias para compor uma turma ofertada.

#### Métodos
* `+ static create(input: CreateClassroomGroupInput): ClassroomGroup`  
  Cria uma nova turma vinculada a um curso e período letivo com status inicial `OPEN`, `enrolledCount = 0` e `version = 1`.
* `+ static with(input: ClassroomGroupProps): ClassroomGroup`  
  Reidrata os dados atuais da turma a partir do banco de dados, incluindo o controle de `version`.
* `+ offerSubject(subjectId: string, teacherId: string, scheduleSlot: string): void`  
  Adiciona uma disciplina da matriz do curso à oferta da turma, vinculando o professor responsável (`Member`) e o horário semanal.
* `+ assignTeacher(subjectId: string, teacherId: string): void`  
  Altera ou atribui o professor (`Member`) responsável por ministrar uma disciplina já ofertada na turma.
* `+ reserveSeat(): void`  
  Ocupa uma vaga na turma (`enrolledCount + 1`) ao confirmar uma matrícula, validando se `enrolledCount < maxCapacity` e incrementando `version`.
* `+ releaseSeat(): void`  
  Libera uma vaga na turma (`enrolledCount - 1`) em decorrência de cancelamento ou trancamento de matrícula, incrementando `version`.
* `+ startClasses(): void`  
  Altera o status da turma de `OPEN` para `IN_PROGRESS` no início do período letivo.
* `+ close(): void`  
  Encerra a turma ao final do período letivo (`CLOSED`), bloqueando novas movimentações de vagas e aulas.
* `+ cancel(): void`  
  Cancela a oferta da turma (`CANCELED`) antes do início das aulas (ex.: por quórum insuficiente).
* `+ get classroomGroupId(): string`  
  Retorna o identificador único da turma (`UUIDv7`).
* `+ get courseId(): string`  
  Retorna o identificador do curso ao qual a turma pertence.
* `+ get academicTerm(): string`  
  Retorna o período letivo da turma (ex.: `2026.1`).
* `+ get sortKey(): number`  
  Retorna a chave numérica do semestre/período da turma (ex.: `3` para 3º semestre).
* `+ get maxCapacity(): int`  
  Retorna a capacidade máxima de alunos permitida na turma.
* `+ get enrolledCount(): int`  
  Retorna a quantidade atual de vagas ocupadas na turma.
* `+ get availableSeats(): int`  
  Retorna o saldo calculado de vagas disponíveis (`maxCapacity - enrolledCount`).
* `+ get offerings(): ClassroomSubjectOffering[]`  
  Retorna a grade de disciplinas ofertadas na turma com seus respectivos professores e horários.
* `+ get status(): ClassroomGroupStatus`  
  Retorna o estado atual da turma (`OPEN`, `IN_PROGRESS`, `CLOSED` ou `CANCELED`).
* `+ get version(): int`  
  Retorna o número de versão atual da entidade para controle de concorrência otimista (*Optimistic Locking*).
* `+ get createdAt(): datetime`  
  Retorna a data e a hora de criação da turma.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização da turma.
* `+ toSnapshot(): ClassroomGroupProps`  
  Retorna uma cópia imutável dos dados atuais da turma para persistência.

### 4.6.8 ClassroomGroupProps `«Snapshot»`
#### Atributos
* `+ classroomGroupId: string`  
  Identificador único da turma (`UUIDv7`).
* `+ courseId: string`  
  Referência ao `Course` ao qual a turma está vinculada.
* `+ academicTerm: string`  
  Identificador textual do período letivo (ex.: `2026.1`).
* `+ sortKey: number`  
  Chave numérica do período/semestre da turma (alinhada ao `sortKey` de `Enrollment`).
* `+ maxCapacity: int`  
  Limite máximo de vagas da turma.
* `+ enrolledCount: int`  
  Quantidade atual de matrículas ocupando vaga na turma.
* `+ offerings: ClassroomSubjectOfferingProps[]`  
  Lista de alocações contendo `subjectId`, `teacherId` (`Member`) e `scheduleSlot` (grade horária).
* `+ status: ClassroomGroupStatus`  
  Estado atual da turma (`OPEN`, `IN_PROGRESS`, `CLOSED`, `CANCELED`).
* `+ version: int`  
  Controle de versão para concorrência otimista no banco de dados (evita *overbooking* de vagas em matrículas simultâneas).
* `+ createdAt: datetime`  
  Data e hora de criação da turma.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da turma.

### 4.6.9 CreateClassroomGroupInput `«DTO»`
#### Atributos
* `+ courseId: string`  
  Referência ao `Course`.
* `+ academicTerm: string`  
  Período letivo (ex.: `2026.1`).
* `+ sortKey: number`  
  Chave numérica do semestre/período.
* `+ maxCapacity: int`  
  Capacidade máxima de alunos.

## 4.7 Bounded Context: Reports
Contexto delimitado responsável pela solicitação, processamento assíncrono, rastreamento de status e disponibilização de todos os relatórios gerenciais e acadêmicos do sistema em formatos CSV ou PDF.

### 4.7.1 Report `«Aggregate Root»`
#### Atributos
* `- props: ReportProps`  
  Informações necessárias para compor uma solicitação e o ciclo de processamento de um relatório.

#### Métodos
* `+ static create(input: CreateReportInput): Report`  
  Cria uma nova solicitação de relatório com status inicial `PENDING`, identificador `UUIDv7` e parâmetros de filtragem definidos.
* `+ static with(input: ReportProps): Report`  
  Reidrata os dados atuais do relatório a partir do banco de dados, caso a entidade já exista.
* `+ startProcessing(): void`  
  Altera o status do relatório de `PENDING` para `PROCESSING`, registrando o início da execução pelo *worker* em segundo plano (`startedAt`).
* `+ complete(fileUrl: string, fileSizeBytes: int): void`  
  Finaliza o processamento com sucesso (`COMPLETED`), armazenando a URL/caminho do arquivo gerado no *storage*, seu tamanho e o timestamp de conclusão (`completedAt`).
* `+ fail(errorMessage: string): void`  
  Encerra o processamento com erro (`FAILED`), registrando a mensagem de falha para diagnóstico ou nova tentativa (`errorMessage`).
* `+ expire(): void`  
  Marca o arquivo do relatório como expirado (`EXPIRED`) após o término do prazo de retenção no *storage*, removendo a disponibilidade de download.
* `+ isReadyForDownload(): boolean`  
  Verifica se o relatório possui status `COMPLETED` e se o arquivo ainda está dentro do prazo de validade (`expiresAt`).
* `+ get reportId(): string`  
  Retorna o identificador único do relatório (`UUIDv7`).
* `+ get requestedById(): string`  
  Retorna o identificador do membro (`Member`) que solicitou a geração do relatório.
* `+ get type(): ReportType`  
  Retorna o tipo/modelo do relatório solicitado (ex.: diário de classe, boletim, lista de matrículas).
* `+ get format(): ReportFormat`  
  Retorna o formato de saída do arquivo (`CSV` ou `PDF`).
* `+ get parameters(): Record<string, any>`  
  Retorna o mapa de filtros aplicados na geração do relatório (ex.: `classroomGroupId`, `academicTerm`, `startDate`, `endDate`).
* `+ get status(): ReportStatus`  
  Retorna o estado atual do processamento do relatório (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED` ou `EXPIRED`).
* `+ get fileUrl(): string | null`  
  Retorna a URL assinada ou caminho de armazenamento do arquivo gerado quando `COMPLETED`.
* `+ get fileSizeBytes(): int | null`  
  Retorna o tamanho em bytes do arquivo gerado, quando aplicável.
* `+ get errorMessage(): string | null`  
  Retorna a descrição técnica ou de negócio do erro caso o processamento tenha falhado (`FAILED`).
* `+ get startedAt(): datetime | null`  
  Retorna a data e a hora em que o processamento foi iniciado.
* `+ get completedAt(): datetime | null`  
  Retorna a data e a hora em que o relatório foi concluído ou falhou.
* `+ get expiresAt(): datetime | null`  
  Retorna a data e a hora limite em que o arquivo permanecerá disponível para download.
* `+ get createdAt(): datetime`  
  Retorna a data e a hora em que a solicitação do relatório foi criada.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização no registro do relatório.
* `+ toSnapshot(): ReportProps`  
  Retorna uma cópia imutável dos dados atuais do relatório para persistência.

### 4.7.2 ReportProps `«Snapshot»`
#### Atributos
* `+ reportId: string`  
  Identificador único do relatório (`UUIDv7`).
* `+ requestedById: string`  
  Referência ao `Member` do Bounded Context de *People Management* que requisitou o relatório.
* `+ type: ReportType`  
  Categoria do relatório solicitado (`ATTENDANCE_SHEET`, `ENROLLMENT_LIST`, `LESSON_LOG`, `CLASSROOM_OCCUPANCY`).
* `+ format: ReportFormat`  
  Formato de exportação escolhido (`CSV`, `PDF`).
* `+ parameters: Record<string, any>`  
  Estrutura JSON/chave-valor contendo os filtros da consulta (ex.: `{ "classroomGroupId": "...", "academicTerm": "2026.1" }`).
* `+ status: ReportStatus`  
  Estado atual do ciclo de vida do relatório (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `EXPIRED`).
* `+ fileUrl: string | null`  
  Endereço/chave do arquivo no serviço de armazenamento (S3, GCS, armazenamento local) após conclusão.
* `+ fileSizeBytes: int | null`  
  Tamanho do arquivo gerado em bytes.
* `+ errorMessage: string | null`  
  Motivo da falha caso o status seja `FAILED`.
* `+ startedAt: datetime | null`  
  Data e hora de início do processamento pelo *worker*.
* `+ completedAt: datetime | null`  
  Data e hora de finalização do processamento.
* `+ expiresAt: datetime | null`  
  Data e hora de expiração do arquivo para limpeza automática (*TTL*).
* `+ createdAt: datetime`  
  Data e hora de criação da solicitação.
* `+ updatedAt: datetime`  
  Data e hora da última atualização do relatório.

### 4.7.3 CreateReportInput `«DTO»`
#### Atributos
* `+ requestedById: string`  
  Identificador do `Member` solicitante.
* `+ type: ReportType`  
  Tipo do relatório desejado.
* `+ format: ReportFormat`  
  Formato de saída (`CSV` ou `PDF`).
* `+ parameters: Record<string, any>`  
  Filtros específicos necessários para montar os dados do relatório.

### 4.7.4 ReportStatus `«Enum»`
#### Valores
* `PENDING`  
  Solicitação registrada e enfileirada, aguardando disponibilidade de um *worker* para iniciar a geração.
* `PROCESSING`  
  Relatório em fase de coleta de dados, formatação e renderização do arquivo CSV ou PDF.
* `COMPLETED`  
  Arquivo gerado com sucesso, salvo no *storage* e pronto para download pelo solicitante.
* `FAILED`  
  Falha durante a extração de dados ou geração do arquivo; detalhes registrados em `errorMessage`.
* `EXPIRED`  
  Arquivo removido do *storage* após o vencimento do período de retenção (`expiresAt`).

### 4.7.5 ReportFormat `«Enum»`
#### Valores
* `CSV`  
  Arquivo tabular separado por vírgulas/ponto-e-vírgula, voltado para exportação de dados e planilhas.
* `PDF`  
  Documento formatado e paginado, voltado para impressão, assinaturas e emissão formal.

### 4.7.6 ReportType `«Enum»`
#### Valores
* `ATTENDANCE_SHEET`  
  Diário de frequência por turma, disciplina e período.
* `ENROLLMENT_LIST`  
  Relação de alunos matriculados por curso, turma ou status de matrícula.
* `LESSON_LOG`  
  Relatório de aulas ministradas, conteúdos programáticos e carga horária cumprida.
* `CLASSROOM_OCCUPANCY`  
  Relatório gerencial de capacidade, vagas ocupadas e ociosidade das turmas.

### 4.7.7 ReportEvent `«Domain Event»`
#### Eventos Emitidos
* `ReportRequested` — Disparado na criação do relatório (`PENDING`), acionando a fila de processamento assíncrono.
* `ReportProcessingStarted` — Disparado quando o *worker* inicia a geração (`PROCESSING`).
* `ReportCompleted` — Disparado na conclusão com sucesso (`COMPLETED`), contendo `reportId`, `requestedById` e `fileUrl` (pode ser consumido pelo contexto de notificações para avisar o usuário).
* `ReportFailed` — Disparado em caso de erro (`FAILED`), contendo `errorMessage` para alerta ou retentativa.

# 5. Contratos de Operação (Restrições e Garantias)
## 5.1 Contratos de Matrículas (Pré-condições/Restrições e Pós-condições/Garantias)
## 5.2 Contratos de Aulas
## 5.3 Contratos de Frequência

# 6. Máquinas de Estados
## 6.1 Ciclo de Vida da Matrícula (EnrollmentStatus — Permitidas e Proibidas)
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

## 6.2 Ciclo de Vida da Aula (Agendada, Ministrada, Cancelada)
## 6.3 Ciclo de Vida da Justificativa de Falta (Pendente, Aprovada, Rejeitada)

# 7. Desenho Arquitetural

## 7.1 Visão Macro (System Design e Topologia)

### Estilo Arquitetural
O **Singular** adota uma arquitetura **Client-Server** com backend estruturado como um **Monólito Modular** (organizado por *Bounded Contexts* do DDD e padrão MVC adaptado).

Essa escolha evita a sobrecarga operacional de sistemas distribuídos, mantendo o isolamento lógico entre os domínios (`Enrollments`, `Academic Catalog`, `People Management` e `Attendance`) dentro de uma única unidade de implantação (*deploy*), com fronteiras rígidas via *Facades*.

### Diagrama de Contêineres (C4 Model — Nível 2)

```mermaid
flowchart TD
    User["Usuários (Secretaria, Coordenação, Professor, Aluno)\n[Navegador Web]"]

    subgraph Singular ["Singular"]
        SPA["Frontend Web (SPA)\n[React + TypeScript]\nInterface responsiva e controle de visão por perfil"]
        API["Backend API\n[Node.js + Fastify (MVC Adaptado + DDD)]\nRegras de domínio, RBAC, Facades e geração de PDF/CSV"]
        DB[("Banco de Dados Relacional\n[PostgreSQL]\nPersistência transacional, integridade e histórico")]
        Storage[("Object Storage\n[S3 / Local Bucket]\nAnexos de aulas e atestados (FJ)")]
    end

    User -->|"HTTPS (TLS 1.2+)"| SPA
    SPA -->|"REST API / JSON / Arquivos (HTTPS)"| API
    API -->|"TCP / SQL (Lock Otimista)"| DB
    API -->|"HTTPS / SDK"| Storage
```

### Topologia de Implantação e Operação
* **Hospedagem (Orçamento de ~R$ 140/mês):** O Frontend estático é servido via CDN/servidor web leve, enquanto o Backend API (Fastify) e o PostgreSQL rodam em instâncias gerenciadas em região próxima (São Paulo / `sa-east-1`), garantindo baixa latência de rede (< 50 ms) para Mogi Mirim.
* **Alinhamento ao Horário Escolar:** Como o Colégio Sanquim opera de segunda a sexta (07h00 às 17h00) e aos sábados (07h00 às 14h00), rotinas pesadas — como **backups automatizados diários do PostgreSQL**, limpeza de arquivos temporários e processamento de relatórios extensos — são agendadas para a janela noturna (a partir das 02h00) e aos domingos, eliminando concorrência de recursos durante o expediente.
* **Armazenamento Desacoplado de Arquivos:** Documentos comprobatórios de falta justificada (`FJ`) e materiais de apoio das aulas são gravados em *Object Storage* externo ao servidor da aplicação, mantendo o banco relacional leve e rápido para cumprir o SLA de 500 ms.

### Trade-offs da Visão Macro
* **O que ganhamos (Prós):**
  * **Custo operacional mínimo:** Opera confortavelmente dentro do orçamento previsto de infraestrutura sem exigir *clusters*, *brokers* de mensageria ou balanceadores complexos.
  * **Consistência transacional nativa:** Operações críticas (como matrícula e atualização de vagas) ocorrem sob transações ACID na mesma base de dados.
  * **Baixo overhead de memória e CPU:** O Fastify possui footprint reduzido comparado a frameworks pesados, extraindo máxima performance de instâncias de entrada.
* **O que abrimos mão (Contras e Riscos):**
  * **Escalabilidade granular:** Não é possível escalar isoladamente o módulo de matrículas sem escalar o restante da API (risco mitigado pela baixa concorrência simultânea de um único colégio).
  * **Ponto único de falha na janela ativa:** Por não haver redundância multi-servidor ativa (alinhado ao RNF de 99,0%), falhas críticas dependem de *health checks* e reinicialização automática (*auto-restart*), podendo gerar indisponibilidade pontual de alguns minutos.

## 7.2 Visão Micro (Arquitetura Interna e Bounded Contexts)
* **Organização Interna (MVC Adaptado + DDD):** O backend separa estritamente a entrega HTTP (`Controllers`), a renderização de saídas documentais/relatórios (`Views` para PDF/CSV e *Presenters* JSON) e o núcleo de negócio (`Models` subdividido em `Domain`, `Application/Services` e `Infrastructure/Repositories`). A composição de dependências é feita explicitamente via funções de inicialização (`bootstrap()`), sem mágica de contêineres automáticos.
* **Comunicação entre Bounded Contexts:** Os módulos são isolados e **proibidos de realizar consultas SQL cruzadas** nas tabelas de outros contextos. Toda interação entre contextos (ex.: `Enrollments` consultando vagas em `Academic Catalog`) ocorre em memória através de **Facades** públicas expostas por cada módulo.
* **Estrutura de Pastas Padrão:**
```text
src/
├── bootstrap.ts                          # Composição manual de dependências (DI explícita) e registro de rotas
├── shared/                               # Kernel compartilhado (Erros base, CorrelationId, RBAC middlewares, DB/S3 clients)
└── modules/
    ├── enrollments/                      # Bounded Context: Enrollments
    │   ├── models/                       # [M] Camada de Negócio e Dados
    │   │   ├── domain/                   # Entidades puras (Enrollment), Snapshots, DTOs, Events e Enums
    │   │   ├── services/                 # Casos de uso (CreateEnrollment, LockEnrollment, CancelEnrollment)
    │   │   └── repositories/             # Implementação Drizzle/PostgreSQL (reidratação via Enrollment.with())
    │   ├── views/                        # [V] Presenters JSON e geradores de relatórios (PDF / CSV)
    │   ├── controllers/                  # [C] Rotas Fastify, validação de schema e chamada aos Services
    │   └── facades/                      # Contrato público exposto para outros Bounded Contexts
    │
    ├── lessons/                          # Bounded Context: Lessons (Mesma estrutura MVC + DDD)
    │   └── ...                           # domain (Lesson), services (ScheduleLesson, MarkLessonTaught), views (PDF/CSV), facades
    │
    ├── attendance-tracking/              # Bounded Context: Attendance Tracking (Mesma estrutura MVC + DDD)
    │   └── ...                           # domain (Attendance, AbsenceJustification), services, views (Relatórios), facades
    │
    ├── people-management/                # Bounded Context: People Management (Mesma estrutura MVC + DDD)
    │   └── ...                           # domain (Member), services (RegisterMember), repositories, controllers, facades
    │
    ├── identity-access-management/       # Bounded Context: Identity & Access Management (Mesma estrutura MVC + DDD)
    │   └── ...                           # domain (User, UserRole), services (AuthenticateUser), controllers, facades (RBAC)
    │
    └── academic-catalog/                 # Bounded Context: Academic Catalog (Mesma estrutura MVC + DDD)
        └── ...                           # domain (Course, ClassroomGroup, Subject), services (ReserveSeat), facades
```

## 7.3 Estratégia de Persistência e Banco de Dados
* **Modelagem Relacional e Integridade:** Uso de UUIDs gerados na aplicação (`Enrollment.create()`), chaves estrangeiras explícitas dentro do mesmo contexto, referências por ID entre contextos distintos e trilha de auditoria imutável para alterações de estado.
* **Estratégia de Indexação (Atendimento ao RNF de 500 ms):** Criação de índices B-Tree compostos nas colunas de filtragem e ordenação mais frequentes (`(student_id, sort_key)`, `(classroom_group_id, status)` e `(aula_id, student_id)`), combinados com paginação obrigatória nas listagens.
* **Controle de Concorrência:** Versionamento otimista (`version: integer`) na tabela de turmas (`classroom_groups`) para controlar o saldo de vagas sem bloqueios de leitura.
* **Armazenamento de Anexos:** Persistência apenas dos metadados e URLs assinadas no PostgreSQL; binários (atestados e materiais) residem no *Object Storage*.

## 7.4 Segurança, Autenticação e Observabilidade

### Autenticação e Controle de Acesso (RBAC)
* **Autenticação via JWT:** O login valida as credenciais no Bounded Context de *Identity & Access Management* (senhas armazenadas com hash via **`Argon2id`**) e emite um token JWT contendo `userId`, `memberId` e `role` (`STUDENT`, `TEACHER`, `SECRETARY`, `COORDINATOR`).
* **Autorização em Camadas:**
  * *Nível de Rota (RBAC):* Hooks `preHandler` do Fastify bloqueiam perfis não autorizados antes de acionar o Controller.
  * *Nível de Dados (Ownership):* Nos serviços de consulta e alteração, valida-se a propriedade do recurso (ex.: perfil `STUDENT` só acessa matrículas, aulas e frequências vinculadas ao seu próprio `memberId`).

### Conformidade e Proteção de Dados (LGPD)
* **Mascaramento de Logs (*Redaction*):** O logger nativo do Fastify (Pino) aplica regras estritas de censura (`redact`) para ocultar `password`, `passwordHash`, tokens JWT (`authorization` header), `cpf` e URLs pré-assinadas antes de persistir qualquer linha de log.
* **Trilha de Auditoria Imutável:** Operações mutáveis exigem o cabeçalho `X-Idempotency-Key` (UUIDv4) e gravam registros *append-only* nas tabelas de eventos do domínio (`enrollment_events`, `attendance_events`) contendo `actor_id`, `correlation_id`, `idempotency_key` e timestamp.

### Observabilidade e Retenção de Logs (S3 Log Archive)
* **Logs Estruturados e Rastreamento (`Pino` + `AsyncLocalStorage`):** Toda requisição HTTP recebe um `X-Correlation-Id` (UUIDv4) na entrada e propaga esse identificador automaticamente em todas as linhas de log (`NDJSON`) emitidas pelos *Controllers*, *Services*, *Facades* e *Repositories*, gravadas localmente com rotação horária.
* **Arquivamento e Inspeção Sob Demanda:** Os arquivos rotacionados são compactados (`gzip`) e enviados em lote (a cada hora ou na janela noturna) para um bucket dedicado no **Amazon S3** particionado por data (`year=YYYY/month=MM/day=DD/`), sendo removidos do disco local após confirmação do upload. A investigação de incidentes históricos ocorre sob demanda via **script CLI local** (`scripts/debug-logs.ts`), que baixa a partição da data do incidente e filtra as entradas pelo `correlationId`.
* **Monitoramento de Saúde (`GET /health`):** Endpoint público leve que valida a conectividade ativa com o PostgreSQL (`SELECT 1`) e o acesso ao Amazon S3, acionando *auto-restart* da instância em caso de falha crítica.

## 7.5 Registros de Decisão Arquitetural (ADRs)

### ADR-001: Escolha da Stack Tecnológica (React + Node.js/Fastify + PostgreSQL)
* **Status:** Proposto
* **Contexto:** O sistema substitui um MVP legado desenvolvido em PHP puro + MySQL (escolha originalmente motivada apenas pela afinidade histórica entre PHP e MySQL, sem critérios arquiteturais). Para a versão definitiva do **Singular**, busca-se uma stack moderna, independente de legado, com alta produtividade para a equipe e robustez transacional.
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* React + Node.js/TypeScript com **Fastify** + **PostgreSQL**.
  * *Opção B:* React + Node.js/TypeScript com **NestJS** + PostgreSQL.
  * *Opção C:* Evolução do legado em PHP + MySQL.
* **Decisão:** Adotar **React + TypeScript** no frontend, **Node.js + TypeScript com Fastify** (com injeção de dependência manual via funções `bootstrap()`) no backend, e **PostgreSQL** como banco de dados relacional.
* **Justificativa (Por que essa decisão?):**
  1. **Alinhamento Cognitivo da Equipe:** React e Node.js/TypeScript já são domínio comum da maioria dos integrantes, eliminando curva de aprendizado de uma nova linguagem.
  2. **Estilo Funcional e Clareza de Composição:** O time possui maior familiaridade com programação funcional e composição explícita. O **Fastify** permite registrar rotas e injetar dependências manualmente via funções `bootstrap()`, evitando a complexidade, o acoplamento a *decorators* e a "mágica" em tempo de execução dos contêineres de DI do NestJS. A Orientação a Objetos fica restrita exatamente onde agrega valor real: na modelagem rica das entidades de domínio e *services*.
  3. **Robustez Relacional (Migração do MySQL para PostgreSQL):** Diferente do MVP em PHP+MySQL, o PostgreSQL oferece suporte superior a tipos de dados, integridade referencial rigorosa, consultas analíticas para relatórios pedagógicos e controle transacional mais maduro.
  4. **Eficiência de Memória RAM e Cold Start (Hardware de 2 GB):** Diferente do NestJS — que possui maior tempo de inicialização (*cold start*) e alto consumo base de memória RAM para manter o contêiner de Injeção de Dependência e metadados de reflexão (*reflect-metadata*) em execução — o **Fastify** possui footprint mínimo de memória, preservando recursos preciosos da instância de **2 vCPU / 2 GB RAM** para o PostgreSQL e para a renderização de relatórios PDF.
* **Trade-offs (Consequências):**
  * *Prós:* Baixíssimo overhead de execução no Fastify, código explícito e fácil de rastrear (sem reflexão/decorators), compartilhamento de tipagem TypeScript entre front e back e alta confiabilidade dos dados no PostgreSQL.
  * *Contras / Riscos:* A injeção manual de dependências exige disciplina na organização dos arquivos `bootstrap()` para evitar que a inicialização fique extensa à medida que novos módulos surgirem.

### ADR-002: Adoção de MVC Adaptado com DDD e Isolamento via Facades
* **Status:** Proposto
* **Contexto:** O projeto exige a estruturação em padrão MVC, porém o sistema possui regras de negócio complexas (máquinas de estado de matrícula, cálculo de frequência, pré-requisitos). O uso de MVC tradicional ("Model ativo" acoplado ao banco) tende a gerar transações locais acopladas, onde um módulo acessa diretamente tabelas ou modelos de outro, misturando regras de negócio com persistência.
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **MVC Adaptado + DDD**, com camada de Domínio pura e comunicação entre módulos via **Facades**.
  * *Opção B:* MVC tradicional puro (Controllers chamando Models acoplados diretamente ao ORM).
  * *Opção C:* Clean Architecture / Hexagonal estrita com múltiplas camadas de abstração.
* **Decisão:** Estruturar o backend seguindo a divisão macro do MVC (`Controllers`, `Views` e `Models`), mas subdividir a camada `Model` seguindo princípios táticos de DDD (`Domain`, `Services` e `Repositories`). A camada `View` no backend fica restrita aos *Presenters* de resposta JSON e aos geradores de documentos/relatórios exportáveis (**PDF e CSV**), já que toda a UI/UX interativa reside na SPA em React. Módulos só se comunicam expondo **Facades**.
* **Justificativa (Por que essa decisão?):**
  * Impede que regras de negócio (como transições de `EnrollmentStatus`) vazem para dentro de queries SQL ou controllers HTTP.
  * O uso obrigatório de **Facades** proíbe transações locais cruzadas entre módulos, garantindo que cada *Bounded Context* seja dono exclusivo de suas tabelas.
* **Trade-offs (Consequências):**
  * *Prós:* Proteção total das invariantes de negócio, facilidade para escrever testes unitários puros na camada de domínio e fronteiras claras para geração de código por AI Coding.
  * *Contras / Riscos:* Maior volume de código estrutural (*boilerplate* de Snapshots, DTOs de entrada e Facades) e necessidade de disciplina rigorosa da equipe durante revisões de código (*code review*) para não furar o isolamento entre módulos.

### ADR-003: Controle de Concorrência Otimista no Saldo de Vagas
* **Status:** Proposto
* **Contexto:** Durante períodos de matrícula, dois funcionários da secretaria podem tentar matricular alunos simultaneamente na última vaga disponível de uma turma (`ClassroomGroup`).
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Lock Otimista** (via coluna de versão `version` no registro da turma).
  * *Opção B:* Lock Pessimista (`SELECT ... FOR UPDATE` bloqueando a linha da turma no banco).
  * *Opção C:* Filas assíncronas sequenciais.
* **Decisão:** Utilizar **Lock Otimista** na atualização do saldo de vagas da turma.
* **Justificativa (Por que essa decisão?):**
  * O cenário operacional é o de um único colégio em uma cidade do interior (Mogi Mirim), sem múltiplas franquias ou tráfego massivo. A probabilidade estatística de colisão no mesmo milissegundo na mesma turma é baixíssima.
  * Diferente de domínios de alta contenção (como plataformas de *iGaming*, onde uma mesma carteira digital sofre rajadas simultâneas de requisições exigindo bloqueios rígidos para não duplicar o *ledger*), aqui o Lock Pessimista adicionaria risco de *deadlocks* e latência desnecessária nas leituras.
* **Trade-offs (Consequências):**
  * *Prós:* Zero bloqueio de leitura no PostgreSQL, implementação nativa e leve via incremento de versão no `UPDATE` e ausência de *deadlocks*.
  * *Contras / Riscos:* Em caso raro de colisão real, a segunda transação falhará com erro de conflito (`OptimisticLockError`), exigindo que o frontend exiba uma mensagem clara para o operador tentar novamente.

### ADR-004: Estratégia de Indexação e Paginação (Sem Cache Distribuído)
* **Status:** Proposto
* **Contexto:** O RNF de desempenho exige tempo de resposta de até **500 ms (p95)** nas consultas de matrículas, cronogramas e frequência, dentro de um orçamento de infraestrutura de ~R$ 140/mês.
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Índices compostos no PostgreSQL + Paginação obrigatória**.
  * *Opção B:* Introdução de servidor de cache em memória (Redis).
* **Decisão:** Atender ao SLA de 500 ms exclusivamente através de modelagem relacional otimizada, índices estratégicos e paginação nas rotas de listagem.
* **Justificativa (Por que essa decisão?):**
  * Para o volume de registros de uma instituição escolar local, o PostgreSQL indexado responde em dezenas de milissegundos. Adicionar Redis aumentaria o custo mensal de nuvem e introduziria complexidade de invalidação de cache (especialmente crítico em dados mutáveis como vagas e frequência).
* **Trade-offs (Consequências):**
  * *Prós:* Arquitetura mais simples, menor custo mensal de hospedagem e garantia de dados sempre atualizados (sem *stale cache*).
  * *Contras / Riscos:* Pequeno acréscimo de tempo nas operações de escrita (`INSERT`/`UPDATE`) devido à atualização das árvores de índices (insignificante para o volume de escrita do colégio).

### ADR-005: Comunicação Síncrona em Memória entre Módulos (Sem Mensageria Externa)
* **Status:** Proposto
* **Contexto:** Os *Bounded Contexts* precisam coordenar ações (ex.: validar pré-requisitos e abater vaga na turma ao efetivar uma matrícula, ou consolidar dados para relatórios).
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Chamadas síncronas em memória via Services/Facades** dentro da mesma transação de banco quando necessário.
  * *Opção B:* *Message Broker* externo (RabbitMQ / Kafka / SQS) com consistência eventual.
* **Decisão:** Toda comunicação entre módulos será realizada via **chamadas diretas em memória através de Facades/Services**, persistindo diretamente no PostgreSQL, sem uso de *brokers* de mensageria.
* **Justificativa (Por que essa decisão?):**
  * Como o sistema é um Monólito Modular conectado a um único banco PostgreSQL, introduzir mensageria distribuída adicionaria pontos de falha de rede, necessidade de padrão *Outbox*, tratamento de consistência eventual e custos adicionais de infraestrutura sem nenhum benefício prático para a escala do colégio.
* **Trade-offs (Consequências):**
  * *Prós:* Fluxo de execução 100% determinístico e fácil de depurar (*stack trace* único), consistência imediata (sem atraso entre matricular e atualizar a vaga) e custo zero de infraestrutura extra.
  * *Contras / Riscos:* Acoplamento temporal durante a requisição HTTP (se a chamada interna demorar, a resposta ao usuário aguarda sua conclusão), mitigado pelo baixo tempo de resposta das operações locais em banco.

### ADR-006: Geração Assíncrona de Relatórios com Fila e Checkpoints no PostgreSQL
* **Status:** Proposto
* **Contexto:** Conforme estabelecido nos Requisitos Não Funcionais, a exportação de relatórios pedagógicos e históricos (PDF ou CSV) que ultrapassem **1.000 linhas** deve ocorrer de forma assíncrona, respeitando um orçamento menor da infraestrutura (~R$ 140/mês, operando em instância com **2 vCPU e 2 GB de RAM**) sem adicionar *brokers* de mensageria ou servidores de cache externos.
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Fila persistida no PostgreSQL** com processamento via *workers/jobs* internos (*on-demand* / *polling* leve), leitura em lotes (*chunks*) com *checkpoints* e armazenamento do arquivo final no **Amazon S3**.
  * *Opção B:* Fila dedicada baseada em Redis (BullMQ) + Amazon S3.
  * *Opção C:* Geração síncrona direta na requisição HTTP com aumento de *timeout*.
* **Decisão:** Utilizar uma tabela dedicada no **PostgreSQL** (`report_jobs`) atuando como fila e máquina de estados do relatório (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`), processando os dados em **lotes de 250 registros** com gravação de *checkpoints* (`lastProcessedCursor` / `progressPercentage`) para retomada em caso de falhas, realizando o upload do arquivo resultante (CSV/PDF) para o **Amazon S3** e entregando-o via URL pré-assinada (*Presigned URL*).
* **Justificativa (Por que essa decisão?):**
  1. **Dimensionamento de Hardware (Limiar de 1.000 Linhas):** Em uma instância de **2 vCPU e 2 GB de RAM**, o corte em **1.000 registros** protege dois gargalos críticos:
     * *Memória RAM (Prevenção de OOM):* Enquanto exportações CSV são leves, a renderização síncrona de relatórios PDF estilizados acima de 1.000 linhas consome dezenas de megabytes de *heap* no Node.js (e *buffers* de ordenação `work_mem` no PostgreSQL), oferecendo risco de *Out of Memory* (OOM Kill) na máquina de 2 GB. O processamento assíncrono paginado em **lotes de 250 registros** mantém o consumo de RAM baixo, constante e previsível.
     * *Proteção do Event Loop:* Evita que a serialização e formatação de grandes volumes bloqueiem a *thread* principal do Fastify por vários segundos, preservando o SLA de **500 ms (p95)** para os demais usuários da secretaria e docentes.
  2. **Zero Custo Adicional de Infraestrutura:** Reutiliza o próprio PostgreSQL como mecanismo de fila e estado (utilizando `SELECT ... FOR UPDATE SKIP LOCKED` para consumo seguro), eliminando o custo e a complexidade operacional de manter uma instância Redis ou RabbitMQ apenas para relatórios esporádicos.
  3. **Resiliência e Retomada (Checkpoints):** Persistir o cursor do último lote processado no PostgreSQL permite que, em caso de queda ou reinício do servidor, o *job* retome a geração exatamente do ponto onde parou sem reprocessar todo o histórico desde o início.
  4. **Desacoplamento de Entrega via Amazon S3:** Gravar o CSV/PDF diretamente no S3 evita consumir o disco local da instância e permite que o usuário baixe o arquivo posteriormente sem onerar a API.
* **Trade-offs (Consequências):**
  * *Prós:* Economia mensal de infraestrutura, proteção contra queda de memória (OOM) em máquinas modestas, tolerância a falhas com retomada granular e preservação do tempo de resposta da API principal.
  * *Contras / Riscos:* Pequena carga adicional de escrita (`UPDATE` de progresso a cada lote) no PostgreSQL durante a execução de relatórios extensos e latência inicial de alguns segundos entre a solicitação e a disponibilidade do download (mitigado pelo disparo *on-demand* em memória logo após o `INSERT` do job e feedback visual de progresso no frontend).
 
 ### ADR-007: Adoção do Drizzle ORM como Camada de Acesso a Dados
* **Status:** Proposto
* **Contexto:** A camada de persistência (`Repositories`) precisa conectar o backend em Node.js/TypeScript + Fastify ao **PostgreSQL**, respeitando o estilo funcional da equipe (sem *decorators* ou reflexão), mantendo baixo consumo de memória RAM na instância de **2 vCPU e 2 GB de RAM**, facilitando a reidratação limpa das entidades de domínio (`Enrollment.with()`) e suportando recursos específicos do PostgreSQL exigidos nas ADRs anteriores (como Lock Otimista e `FOR UPDATE SKIP LOCKED` para a fila de relatórios).
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Drizzle ORM** (ORM leve *SQL-like* com schemas em TypeScript puro e `drizzle-kit` para migrations).
  * *Opção B:* **Prisma ORM** (ORM tradicional com *schema DSL* próprio e *Query Engine* binário).
  * *Opção C:* **TypeORM** (ORM baseado em classes e *decorators*).
  * *Opção D:* **Kysely** (*Query Builder* puro, sem camada de abstração de schema/migrations integrada).
* **Decisão:** Adotar o **Drizzle ORM** (acompanhado do driver nativo `pg` / `postgres.js` e `drizzle-kit`) como ferramenta padrão de modelagem de tabelas, migrations e construção de queries tipadas nos repositórios.
* **Justificativa (Por que essa decisão?):**
  1. **Alinhamento ao Paradigma Funcional e Ausência de Decorators (ADR-001):** Diferente do TypeORM, o Drizzle define tabelas e relações através de funções puras em TypeScript (`pgTable`), sem exigir classes acopladas ao banco ou *decorators*, mantendo total coerência com o estilo funcional e a composição explícita do Fastify.
  2. **DevEx Superior com Transparência SQL (*If you know SQL, you know Drizzle*):** O Drizzle oferece autocompletar estrito de ponta a ponta (inferindo tipos diretamente do schema para o resultado da query) sem esconder o SQL real gerado. Isso facilita o ajuste fino de índices compostos (ADR-004) e a escrita de consultas analíticas para os relatórios pedagógicos, além de ser altamente previsível para geração de código por agentes de AI Coding.
  3. **Zero Overhead de Binário / Baixo Consumo de RAM (Hardware de 2 GB):** Diferente do Prisma — que executa um *Query Engine* binário paralelo consumindo dezenas de megabytes de RAM e adicionando latência de serialização entre Node.js e Rust — o Drizzle compila diretamente para SQL leve em JavaScript, deixando a memória da instância livre para o PostgreSQL e para o *Event Loop* do Fastify.
  4. **Aderência Nativa ao DDD e às ADRs 003 e 006:**
     * *Reidratação Limpa:* Retorna objetos planos (*Plain Old JavaScript Objects*) que mapeiam 1:1 para os *Snapshots* (`EnrollmentProps`), permitindo chamar `Enrollment.with(row)` sem precisar converter instâncias pesadas de ORM.
     * *Recursos Avançados do PostgreSQL:* Suporta nativamente cláusulas `.for('update', { skipLocked: true })` (essencial para o consumo seguro da fila `report_jobs` da ADR-006) e condições atômicas de versão (`WHERE version = currentVersion`) para o Lock Otimista (ADR-003), sem recorrer a strings SQL brutas sem tipagem.
* **Trade-offs (Consequências):**
  * *Prós:* Excelente DevEx com tipagem estrita sem etapa extra de geração de código em cada alteração de query, baixíssimo consumo de memória RAM, SQL previsível e controle total sobre transações e locks do PostgreSQL.
  * *Contras / Riscos:* Por ser mais próximo do SQL (*thin wrapper*), exige que os desenvolvedores tenham domínio básico de SQL relacional (JOINs, índices e transações) e não oferece recursos automáticos de *lazy loading* de relacionamentos (o que, na prática, ajuda a evitar o antipadrão de queries N+1).
 
### ADR-008: Adoção de UUIDv7 para Chaves Primárias
* **Status:** Proposto
* **Contexto:** As entidades de domínio do **Singular** (`Enrollment`, `ClassroomGroup`, `Student`, `Attendance`, etc.) precisam de identificadores únicos globais que possam ser gerados na camada de aplicação/domínio (`Enrollment.create()`), expostos de forma segura nas URLs/APIs para diferentes perfis de acesso (RBAC) e indexados de forma eficiente no **PostgreSQL** (instância de **2 vCPU e 2 GB RAM**).
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **UUIDv7** (identificador de 128 bits ordenado cronologicamente por *timestamp* Unix em milissegundos + bits aleatórios).
  * *Opção B:* **IDs Numéricos Auto-Incrementais** (`SERIAL` / `BIGINT IDENTITY` sequenciais: `1, 2, 3...`).
  * *Opção C:* **UUIDv4** (identificador de 128 bits totalmente aleatório).
* **Decisão:** Utilizar **UUIDv7** gerado na camada de domínio (via biblioteca padrão `uuidv7` ou suporte nativo) como chave primária (`UUID`) em todas as tabelas do PostgreSQL.
* **Justificativa (Por que essa decisão?):**
  1. **Alinhamento ao DDD (Independência do Banco na Criação):** Com IDs auto-incrementais (`SERIAL`), a entidade só descobre seu próprio ID *depois* de ser inserida no PostgreSQL, acoplando o ciclo de vida do domínio à persistência. O **UUIDv7** permite que `Enrollment.create()` nasça com um `enrollmentId` válido e imutável em memória antes mesmo de tocar no banco.
  2. **Segurança e Prevenção contra Enumeração (IDOR):** IDs sequenciais (`GET /enrollments/1042`) expõem o volume real de alunos/matrículas da escola e facilitam ataques de enumeração onde um aluno tenta adivinhar o ID de outro (`1043`). O componente aleatório do UUIDv7 torna os identificadores imprevisíveis na API.
  3. **Performance de Índices B-Tree no PostgreSQL (Vantagem sobre UUIDv4):** Diferente do UUIDv4 — que é totalmente aleatório e causa fragmentação severa de páginas (*page splits*) e alto consumo de cache/I/O nos índices B-Tree do PostgreSQL — o **UUIDv7** possui prefixo temporal monotônico (crescente). Isso faz com que novos registros sejam inseridos sempre ao final do índice, mantendo a localidade de cache em memória RAM (crucial na máquina de **2 GB RAM**) e oferecendo velocidade de escrita próxima à de um `BIGINT` sequencial.
  4. **Ordenação Cronológica Implícita:** Como os primeiros 48 bits representam o *timestamp* de criação, os registros já possuem ordenação temporal natural e servem como cursores eficientes para paginação e retomada de *jobs* (ADR-006).
* **Trade-offs (Consequências):**
  * *Prós:* Desacoplamento entre domínio e banco de dados, proteção contra enumeração de registros na URL, baixa fragmentação de índices no PostgreSQL e paginação por cursor simplificada.
  * *Contras / Riscos:* Ocupa **16 bytes** por chave (contra 4 ou 8 bytes de um `INTEGER`/`BIGINT`), aumentando levemente o tamanho dos índices em disco (impacto irrelevante para a volumetria de um único colégio), e expõe de forma aproximada o *timestamp* de criação do registro a quem decodificar o UUID (aceitável para o domínio acadêmico).

### ADR-009: Idempotência via Header HTTP e Restrição Única nas Tabelas de Domínio/Auditoria
* **Status:** Proposto
* **Contexto:** Conforme estabelecido nos Requisitos Não Funcionais (Seção 3.3), operações críticas de escrita e mudança de estado — como criação de matrícula, trancamento/cancelamento, lançamento de frequência e solicitação de relatórios — devem ser **idempotentes** contra retentativas de rede e cliques duplos, mantendo o esquema do banco mínimo sem Redis e sem criar uma tabela global genérica de chaves HTTP.
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Header HTTP `X-Idempotency-Key` (UUIDv4)** persistido diretamente como coluna `UNIQUE` nas próprias **tabelas de domínio (para criações)** e nas **tabelas de histórico/eventos (*Outbox*/Auditoria, para mudanças de estado)**.
  * *Opção B:* Tabela global dedicada (`idempotency_keys`) interceptando todas as rotas HTTP.
  * *Opção C:* Cache externo em Redis com TTL.
* **Decisão:** Exigir o cabeçalho `X-Idempotency-Key` (UUIDv4 gerado no React via `crypto.randomUUID()`) nos endpoints mutáveis. O valor é passado até a camada de persistência e gravado na mesma operação de escrita da entidade (ex.: coluna `idempotency_key` na tabela `enrollments`) ou do evento de transição de estado (ex.: `enrollment_events / `report_jobs`). Em caso de violação da *constraint* `UNIQUE` no PostgreSQL (código `23505`), o repositório recupera e retorna o recurso já persistido anteriormente.
* **Justificativa (Por que essa decisão?):**
  1. **Zero Round-Trips Extras no Caminho Feliz:** Diferente de uma tabela separada de idempotência (que exige um `SELECT` antes e um `INSERT` depois), gravar a chave na própria linha da entidade/histórico executa a validação e a persistência em **um único comando SQL atômico**.
  2. **Alinhamento ao Domínio e Rastreabilidade:** A chave de requisição fica vinculada diretamente ao registro de negócio ou ao log de auditoria/outbox que ela originou, facilitando a rastreabilidade de ponta a ponta sem precisar de rotinas periódicas de limpeza (*garbage collection*) de chaves expiradas.
  3. **Proteção Nativa pelo PostgreSQL:** A garantia contra duplicidade em concorrência é assegurada diretamente pelo índice único do banco de dados, sem condições de corrida (*race conditions*) entre verificar e inserir.
* **Trade-offs (Consequências):**
  * *Prós:* Esquema de banco mais limpo, ausência de consultas extras de verificação antes da escrita, atomicidade garantida pelo PostgreSQL e zero necessidade de jobs de limpeza de chaves antigas.
  * *Contras / Riscos:* Operações de atualização (`PATCH`/`PUT`) sobre uma mesma entidade exigem que a chave seja armazenada em uma tabela de histórico/eventos (estilo *Outbox*) em vez da tabela principal da entidade (para não perder o histórico de chaves anteriores), e o frontend (React) precisa gerenciar o ciclo de vida do `X-Idempotency-Key` por tentativa de formulário.
 
### ADR-010: Observabilidade com Pino, S3 Log Archive e Script CLI Local (Sem APM ou AWS Athena)
* **Status:** Proposto
* **Contexto:** O sistema precisa garantir rastreabilidade de ponta a ponta entre Bounded Contexts (via `X-Correlation-Id`) e retenção histórica de logs para diagnóstico de incidentes e auditoria, respeitando um orçamento menor (~R$ 140/mês) e a capacidade limitada de memória da instância (**2 vCPU e 2 GB RAM**).
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Pino (logger nativo do Fastify) + `AsyncLocalStorage`**, rotação local horária compactada em `gzip` para o **Amazon S3** e **script CLI manual** para consulta sob demanda.
  * *Opção B:* Plataformas de APM / Observabilidade gerenciada (Datadog, New Relic) ou *stack* auto-hospedada (ELK / Grafana Loki).
  * *Opção C:* Arquivamento no Amazon S3 com consultas via **AWS Athena** + AWS Glue Data Catalog.
* **Decisão:** Utilizar o logger **Pino** integrado ao `AsyncLocalStorage` do Node.js para gerar logs estruturados (`NDJSON`), rotacionando e compactando os arquivos localmente para envio em lote ao **Amazon S3** (particionado por data). Descartar agentes de APM, servidores de indexação e AWS Athena, realizando a depuração de logs históricos através de um **script CLI local** que baixa apenas os arquivos `.gz` da data específica do incidente e filtra pelo `correlationId`.
* **Justificativa (Por que essa decisão?):**
  1. **Preservação de Memória RAM (Hardware de 2 GB):** Agentes de APM e *stacks* como ELK/Loki consomem dezenas ou centenas de megabytes de RAM para coleta e indexação em tempo real, o que comprometeria a estabilidade do PostgreSQL e do Fastify na instância de 2 GB. O Pino possui overhead praticamente nulo.
  2. **Custo Operacional Próximo de Zero (FinOps):** O armazenamento de logs de texto compactados (`gzip`) no S3 custa centavos por mês. Além disso, dispensar o AWS Athena elimina o custo de configuração/manutenção do Glue Data Catalog e cobranças por varredura de queries, já que o volume diário de logs de um único colégio ocupa poucos megabytes e pode ser baixado e filtrado localmente em segundos.
  3. **Rastreabilidade Limpa no Código:** O uso do `AsyncLocalStorage` propaga o `correlationId` através de toda a pilha de execução (*Controller* → *Service* → *Facade* → *Repository*) sem poluir as assinaturas dos métodos de domínio.
* **Trade-offs (Consequências):**
  * *Prós:* Custo adicional próximo de zero, zero impacto na memória RAM da aplicação, retenção histórica de longo prazo no S3 e depuração simples via linha de comando.
  * *Contras / Riscos:* Ausência de *dashboards* visuais em tempo real ou alertas automáticos complexos de métricas, incapacidade de executar consultas analíticas agregadas sobre meses inteiros de logs de uma só vez e atraso de até 1 hora entre o evento ocorrer e o arquivo aparecer no S3 (mitigado pela leitura direta do arquivo de log local da hora corrente em incidentes imediatos).

