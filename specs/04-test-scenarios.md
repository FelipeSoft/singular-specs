# Plano e Cenários de Teste — Singular
# Sumário

- [1. Estratégia Geral de Testes](#1-estratégia-geral-de-testes)
- [2. Testes Unitários (Camada de Domínio)](#2-testes-unitários-camada-de-domínio)
  - [2.1 Bounded Context: Enrollments](#21-bounded-context-enrollments)
  - [2.2 Bounded Context: Lessons](#22-bounded-context-lessons)
  - [2.3 Bounded Context: Attendance Tracking](#23-bounded-context-attendance-tracking)
  - [2.4 Bounded Context: People Management](#24-bounded-context-people-management)
  - [2.5 Bounded Context: Identity & Access Management](#25-bounded-context-identity--access-management)
  - [2.6 Bounded Context: Academic Catalog](#26-bounded-context-academic-catalog)
  - [2.7 Bounded Context: Reports](#27-bounded-context-reports)
- [3. Testes de Integração (Services, Repositories, Facades e RBAC)](#3-testes-de-integração-services-repositories-facades-e-rbac)
  - [3.1 Persistência, Drizzle ORM e Reidratação](#31-persistência-drizzle-orm-e-reidratação)
  - [3.2 Comunicação entre Bounded Contexts via Facades](#32-comunicação-entre-bounded-contexts-via-facades)
  - [3.3 Segurança, RBAC, Ownership e LGPD](#33-segurança-rbac-ownership-e-lgpd)
  - [3.4 Idempotência e Trilha de Auditoria (ADR-009)](#34-idempotência-e-trilha-de-auditoria-adr-009)
  - [3.5 Fila e Checkpoints de Relatórios no PostgreSQL (ADR-006)](#35-fila-e-checkpoints-de-relatórios-no-postgresql-adr-006)
- [4. Testes End-to-End (E2E — Fluxos Críticos de Ponta a Ponta)](#4-testes-end-to-end-e2e--fluxos-críticos-de-ponta-a-ponta)
- [5. Testes de Concorrência, Consistência e Desempenho](#5-testes-de-concorrência-consistência-e-desempenho)

---

# 1. Estratégia Geral de Testes

* **Pirâmide de Testes:** Foco massivo em **Testes Unitários** puros na camada de Domínio (sem banco de dados ou HTTP), seguidos por **Testes de Integração** contra uma instância real do **PostgreSQL** (via Testcontainers ou banco efêmero de CI), **Testes End-to-End (E2E)** validando as rotas REST do Fastify e **Testes de Concorrência** direcionados aos pontos críticos de contenção (saldo de vagas, fila de relatórios e idempotência).
* **Meta de SLA:** Consultas de listagem e detalhe devem responder em **≤ 500 ms (p95)** conforme Seção 3.1 da Especificação Técnica.

---

# 2. Testes Unitários (Camada de Domínio)

## 2.1 Bounded Context: Enrollments
* **UT-ENR-01 — Criação de matrícula válida (`Enrollment.create`):** Deve gerar `enrollmentId` no formato `UUIDv7`, iniciar com status `PENDING`, preencher `createdAt`/`updatedAt` e emitir `EnrollmentCreated`.
* **UT-ENR-02 — Ativação de matrícula (`activate`):** Deve transitar de `PENDING` para `ACTIVE` e emitir `EnrollmentActivated`.
* **UT-ENR-03 — Adição e remoção de disciplinas (`addSubject` / `removeSubject`):** Deve permitir alterar `subjectIds` apenas nos estados `PENDING` ou `ACTIVE`; deve rejeitar a remoção da última disciplina restante (`subjectIds.length === 1`) e rejeitar alterações em matrículas `LOCKED`, `CANCELED`, `COMPLETED` ou `FAILED`.
* **UT-ENR-04 — Trancamento e reativação (`lock` / `reactivate`):** Deve transitar `ACTIVE` → `LOCKED` armazenando `statusReason` opcional, e `LOCKED` → `ACTIVE` limpando `statusReason` para `null`. Deve proibir `PENDING` → `LOCKED`.
* **UT-ENR-05 — Cancelamento com motivo obrigatório (`cancel`):** Deve exigir `reason` não vazio, transitar para `CANCELED` a partir de `PENDING`, `ACTIVE` ou `LOCKED` e emitir `EnrollmentCanceled`.
* **UT-ENR-06 — Encerramento letivo (`complete` / `fail`):** Deve permitir transição apenas a partir de `ACTIVE` e bloquear qualquer transição posterior a partir dos estados terminais (`CANCELED`, `COMPLETED`, `FAILED`) bem como autotransições (`X` → `X`).

## 2.2 Bounded Context: Lessons
* **UT-LES-01 — Criação de aula agendada (`Lesson.create`):** Deve nascer com `UUIDv7`, status `SCHEDULED` e `fileIds` vazio.
* **UT-LES-02 — Validação de intervalo horário:** Deve rejeitar criação quando `endTime <= startTime` ou `lessonDurationMinutes <= 0`.
* **UT-LES-03 — Validação de janela operacional do Colégio Sanquim:** Deve aceitar agendamentos de segunda a sexta entre `07:00` e `17:00` e sábados entre `07:00` e `14:00`; deve rejeitar horários fora dessa faixa ou aos domingos.
* **UT-LES-04 — Gestão de anexos (`addFile` / `removeFile`):** Deve permitir adicionar e remover `fileId` nos estados `SCHEDULED` e `TAUGHT`, e proibir modificações no estado `CANCELED`.
* **UT-LES-05 — Marcar aula como ministrada (`teach`):** Deve exigir `content` não vazio, transitar `SCHEDULED` → `TAUGHT` e proibir retrocesso `TAUGHT` → `SCHEDULED` ou `TAUGHT` → `CANCELED`.
* **UT-LES-06 — Cancelar aula (`cancel`):** Deve transitar `SCHEDULED` → `CANCELED` e proibir qualquer transição posterior (`CANCELED` → `SCHEDULED` ou `TAUGHT`).

## 2.3 Bounded Context: Attendance Tracking
* **UT-ATT-01 — Registro inicial de chamada:** Deve iniciar em `PENDING` (`Attendance.create`) e transitar para `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`.
* **UT-ATT-02 — Retificação de chamada:** Deve permitir alternar entre `PRESENT`, `ABSENT` e `PARTIAL_ABSENCE`, mas proibir retorno para `PENDING`.
* **UT-ATT-03 — Abertura de justificativa (`justifyAbsent`):** Deve permitir criar `AbsenceJustification` (`PENDING`) apenas quando a frequência estiver em `ABSENT` ou `PARTIAL_ABSENCE`; deve rejeitar se estiver em `PENDING`, `PRESENT` ou `EXCUSED_ABSENCE`.
* **UT-ATT-04 — Aprovação de justificativa (`approve` + `markAsExcusedAbsence`):** Deve transitar `AbsenceJustification` de `PENDING` → `APPROVED` e `Attendance` para o estado terminal `EXCUSED_ABSENCE`, bloqueando alterações posteriores na frequência.
* **UT-ATT-05 — Indeferimento de justificativa (`reject`):** Deve exigir `response` preenchido, transitar `AbsenceJustification` de `PENDING` → `REJECTED` e manter `Attendance` inalterada em `ABSENT` ou `PARTIAL_ABSENCE`.

## 2.4 Bounded Context: People Management
* **UT-MEM-01 — Criação de membro (`Member.create`):** Deve validar dígitos verificadores de `cpf` (e `cnpj` quando informado), exigir campos desnormalizados de telefone e endereço e iniciar com status `ACTIVE`.
* **UT-MEM-02 — Vínculo único com usuário (`linkUser`):** Deve vincular `userId` quando `userId === null` e rejeitar tentativa de sobrescrever um `userId` já vinculado.
* **UT-MEM-03 — Ciclo de vida (`inactivate` / `reactivate`):** Deve alternar `ACTIVE` ↔ `INACTIVE` e rejeitar autotransições.

## 2.5 Bounded Context: Identity & Access Management
* **UT-IAM-01 — Criação e hash de senha (`User.create`):** Deve validar complexidade mínima da senha, gerar `passwordHash` via `Argon2id` (nunca armazenando `plainPassword`) e iniciar como `ACTIVE`.
* **UT-IAM-02 — Verificação de senha (`verifyPassword`):** Deve retornar `true` para senha correta e `false` para senha incorreta.
* **UT-IAM-03 — Atualização de credenciais (`updateAuthenticationPair`):** Deve atualizar e-mail e/ou gerar novo hash `Argon2id`, rejeitando chamada com ambos os parâmetros nulos.

## 2.6 Bounded Context: Academic Catalog
* **UT-CAT-01 — Matriz curricular e detecção de ciclos (`Course.addSubject` / `updateSubjectPrerequisites`):** Deve garantir unicidade de nome de disciplina no curso, calcular `totalWorkloadHours` e rejeitar dependências circulares (ex.: `A -> B -> A` ou `A -> B -> C -> A`) e pré-requisitos de cursos distintos.
* **UT-CAT-02 — Proteção na remoção de disciplina (`Course.removeSubject`):** Deve impedir a remoção de uma `Subject` que seja pré-requisito de outra disciplina ativa no curso.
* **UT-CAT-03 — Saldo de vagas e Lock Otimista (`ClassroomGroup.reserveSeat` / `releaseSeat`):** Deve incrementar/decrementar `enrolledCount`, calcular `availableSeats = maxCapacity - enrolledCount`, incrementar `version` a cada alteração e lançar erro ao tentar reservar vaga quando `enrolledCount === maxCapacity`.
* **UT-CAT-04 — Ciclo de vida da turma (`startClasses`, `close`, `cancel`):** Deve permitir `OPEN` → `IN_PROGRESS` → `CLOSED` e `OPEN` → `CANCELED`, bloqueando `OPEN` → `CLOSED` e `IN_PROGRESS` → `CANCELED`.

## 2.7 Bounded Context: Reports
* **UT-REP-01 — Criação e máquina de estados (`Report.create`):** Deve iniciar em `PENDING`, transitar para `PROCESSING` (`startProcessing`), finalizar em `COMPLETED` (`complete`) ou `FAILED` (`fail`) e expirar via `expire` (`COMPLETED` → `EXPIRED`).
* **UT-REP-02 — Elegibilidade de download (`isReadyForDownload`):** Deve retornar `true` somente quando `status === 'COMPLETED'` e `now < expiresAt`; deve retornar `false` se `expiresAt` já tiver vencido ou se o status for diferente de `COMPLETED`.

---

# 3. Testes de Integração (Services, Repositories, Facades e RBAC)

## 3.1 Persistência, Drizzle ORM e Reidratação
* **IT-DB-01 — Round-trip de agregados:** Persistir `Enrollment`, `Course` (com `subjects`), `ClassroomGroup` (com `offerings`), `Lesson`, `Attendance`, `Member`, `User` e `Report` via repositórios Drizzle no PostgreSQL e reidratar via `.with()`, garantindo igualdade total dos snapshots.
* **IT-DB-02 — Restrições de unicidade no PostgreSQL:** Validar rejeição de duplicidade para `users.email`, `members.cpf`, `members.cnpj`, `members.user_id`, `attendances(lesson_id, member_id)` e `classroom_subject_offerings(classroom_group_id, schedule_slot)`.

## 3.2 Comunicação entre Bounded Contexts via Facades
* **IT-FAC-01 — Efetivação de matrícula e abate de vaga:** Ao chamar `EnrollmentsService.activateEnrollment`, validar que `AcademicCatalogFacade` reserva a vaga em `classroom_groups` na mesma transação ACID; se o abate de vaga falhar, a matrícula deve permanecer `PENDING` (rollback completo).
* **IT-FAC-02 — Liberação de vaga no cancelamento/trancamento:** Ao cancelar ou trancar matrícula `ACTIVE`, validar decremento imediato de `enrolled_count` em `classroom_groups` e gravação do evento em `enrollment_events`.
* **IT-FAC-03 — Aula ministrada gerando lista de chamada:** Ao marcar `Lesson` como `TAUGHT`, validar criação automática dos registros `Attendance` (`PENDING`) apenas para alunos com matrícula `ACTIVE` naquela turma e disciplina.
* **IT-FAC-04 — Aprovação de justificativa abonando falta:** Ao aprovar `AbsenceJustification`, validar atualização atômica de `absence_justifications.status = 'APPROVED'`, `attendances.status = 'EXCUSED_ABSENCE'` e registro em `attendance_events`.
* **IT-FAC-05 — Inativação em cascata de acesso:** Ao inativar um `Member` com `userId` vinculado, validar que `IamFacade` altera `users.status` para `INACTIVE`.

## 3.3 Segurança, RBAC, Ownership e LGPD
* **IT-SEC-01 — Matriz RBAC nas rotas Fastify:** Garantir retorno `403 Forbidden` quando `STUDENT` tenta criar matrícula, `ADMINISTRATIVE_STAFF` tenta cancelar matrícula (exclusivo `COORDINATOR`) ou `TEACHER` tenta aprovar justificativa de falta.
* **IT-SEC-02 — Isolamento de dados por titularidade (Ownership):** Garantir que um `STUDENT` autenticado receba `403`/`404` ao tentar consultar matrícula, frequência ou enviar justificativa de falta pertencente a outro `studentId`, e que um `TEACHER` não consiga lançar chamada ou gerar relatório de turma onde não é docente alocado.
* **IT-SEC-03 — Redaction de dados sensíveis nos logs (LGPD):** Capturar a saída JSON do logger **Pino** durante login, cadastro de membro e download de anexos e verificar que `password`, `passwordHash`, `authorization`, `cpf` e URLs pré-assinadas estão mascarados (`[Redacted]`).

## 3.4 Idempotência e Trilha de Auditoria (ADR-009)
* **IT-IDEMP-01 — Retentativa de criação com mesma `X-Idempotency-Key`:** Enviar duas requisições `POST /api/v1/enrollments` idênticas com o mesmo cabeçalho `X-Idempotency-Key`; validar que apenas uma linha é inserida no PostgreSQL, que a vaga é abatida apenas uma vez e que a segunda chamada retorna o mesmo `enrollmentId`.
* **IT-IDEMP-02 — Retentativa de transição de estado:** Enviar duas requisições `PATCH /api/v1/enrollments/:id/cancel` com a mesma `X-Idempotency-Key`; validar unicidade em `enrollment_events.idempotency_key` e preservação de `actor_id` e `correlation_id`.

## 3.5 Fila e Checkpoints de Relatórios no PostgreSQL (ADR-006)
* **IT-REP-01 — Corte síncrono vs. assíncrono (1.000 linhas):** Solicitar relatório com 150 registros (deve retornar `200 OK` imediatamente) e outro com 1.500 registros (deve enfileirar em `report_jobs` com `PENDING` e retornar `202 Accepted`).
* **IT-REP-02 — Processamento em lotes de 250 e retomada por checkpoint:** Simular interrupção do *worker* após processar 500 de 1.200 registros (`last_processed_cursor` salvo no lote 2); reiniciar o *worker* e verificar que ele retoma a partir do registro 501 sem duplicar linhas no CSV/PDF final no S3.
* **IT-REP-03 — Rotina de expiração:** Executar o job de limpeza sobre relatórios com `expires_at < NOW()` e validar remoção no S3 e transição para `EXPIRED`.

---

# 4. Testes End-to-End (E2E — Fluxos Críticos de Ponta a Ponta)

* **E2E-01 — Jornada Completa da Matrícula ao Diário de Frequência:**
  1. `COORDINATOR` cria curso (`Course`), adiciona disciplinas com pré-requisito (`Subject`) e abre turma (`ClassroomGroup`) alocando professor.
  2. `ADMINISTRATIVE_STAFF` cadastra aluno (`Member` + `User`), cria matrícula (`PENDING`) e ativa (`ACTIVE`), verificando redução de 1 vaga na turma.
  3. `TEACHER` agenda aula (`SCHEDULED`), anexa material de apoio, marca como ministrada (`TAUGHT`) e lança falta (`ABSENT`) para o aluno.
  4. `STUDENT` consulta sua frequência, visualiza o risco/falta e submete justificativa (`AbsenceJustification`) com atestado anexado.
  5. `ADMINISTRATIVE_STAFF` aprova a justificativa; sistema atualiza frequência para `EXCUSED_ABSENCE` e recalcula o percentual de presença do aluno.
* **E2E-02 — Bloqueio de Matrícula por Pré-requisito e Choque de Horário:**
  1. Tentar matricular aluno em disciplina sem ter `COMPLETED` o pré-requisito -> API retorna `422 Unprocessable Entity`.
  2. Tentar matricular aluno em duas disciplinas no mesmo `scheduleSlot` -> API retorna `409 Conflict`.
* **E2E-03 — Ciclo de Trancamento, Liberação de Vaga e Reativação:**
  1. Turma com `maxCapacity = 1` recebe aluno A (`ACTIVE`, `availableSeats = 0`).
  2. Aluno A tranca matrícula (`LOCKED`) -> vaga é liberada (`availableSeats = 1`).
  3. Aluno B ocupa a vaga (`ACTIVE`, `availableSeats = 0`).
  4. Tentativa de reativar aluno A falha por falta de vagas (`409 Conflict`) até que uma vaga seja aberta ou liberada.
* **E2E-04 — Solicitação, Polling de Status e Download de Relatório Extenso:**
  1. `COORDINATOR` solicita `ATTENDANCE_SHEET` em `PDF` com > 1.000 linhas -> recebe `202 Accepted` e `reportId`.
  2. Consulta `GET /api/v1/reports/:reportId` até `status === 'COMPLETED'`.
  3. Aciona `GET /api/v1/reports/:reportId/download` e valida recebimento da URL pré-assinada funcional do S3.

---

# 5. Testes de Concorrência, Consistência e Desempenho

* **CONC-01 — Disputa pela Última Vaga na Turma (`OptimisticLockError` — ADR-003):**
  * **Cenário:** Configurar uma `ClassroomGroup` com `maxCapacity = 10` e `enrolledCount = 9` (apenas 1 vaga restante). Disparar **10 requisições simultâneas (`Promise.all`)** de efetivação de matrícula para 10 alunos distintos.
  * **Resultado Esperado:** Exatamente **1** transação é concluída com sucesso (`enrolledCount = 10`, `version` incrementada); as outras **9** falham de forma controlada por conflito de versão (`OptimisticLockError` -> `409 Conflict`) ou falta de vagas (`422`), garantindo que `enrolledCount` nunca ultrapasse `maxCapacity`.
* **CONC-02 — Consumo Paralelo da Fila de Relatórios (`FOR UPDATE SKIP LOCKED` — ADR-006):**
  * **Cenário:** Inserir 5 jobs `PENDING` na tabela `report_jobs` e iniciar **3 instâncias concorrentes de *workers*** simultaneamente.
  * **Resultado Esperado:** Cada job é capturado e processado por **apenas 1 worker** (sem duplicidade de execução ou colisão de *lock*).
* **CONC-03 — Rajada de Cliques Duplos com Mesma `X-Idempotency-Key` (ADR-009):**
  * **Cenário:** Disparar **5 requisições simultâneas** para `POST /api/v1/enrollments` compartilhando exatamente o mesmo `X-Idempotency-Key` (simulando duplo clique ou *retry* agressivo de rede).
  * **Resultado Esperado:** Apenas 1 matrícula é criada no PostgreSQL, a constraint `UNIQUE` intercepta as demais inserções (código `23505`) e todas as respostas retornam o mesmo recurso sem duplicar registros ou abater vagas extras.
* **CONC-04 — Agendamento Simultâneo de Aulas no Mesmo Horário:**
  * **Cenário:** Dois operadores tentam agendar aulas diferentes para a mesma turma (ou mesmo professor) no mesmo dia e intervalo de horário simultaneamente.
  * **Resultado Esperado:** Apenas 1 agendamento é efetivado e o segundo é rejeitado por conflito de horário (`409 Conflict`).
* **PERF-01 — Latência de Consultas sob Carga (SLA 500 ms — Seção 3.1 / ADR-004):**
  * **Cenário:** Popular o banco com volume realista de um ano letivo (ex.: 2.000 alunos, 80 turmas, 15.000 aulas e 300.000 registros de frequência) e executar 50 usuários virtuais concorrentes consultando matrículas, cronograma e frequência paginados.
  * **Resultado Esperado:** Tempo de resposta **p95 ≤ 500 ms** em todas as rotas de leitura, validando o uso dos índices B-Tree compostos sem varreduras sequenciais (*Seq Scan*) custosas e mantendo o consumo de RAM dentro do limite da instância de **2 GB**.
