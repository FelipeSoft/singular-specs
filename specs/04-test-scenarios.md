# Plano e Cenários de Teste — Singular

# Sumário

* [1. Estratégia Geral de Testes e Regras Anti-Viés](#1-estratégia-geral-de-testes-e-regras-anti-viés)
  * [1.1 Pirâmide de Testes e Metas Operacionais](#11-pirâmide-de-testes-e-metas-operacionais)
  * [1.2 Regras Rígidas Anti-Viés de Confirmação e Cobertura de Edge Cases](#12-regras-rígidas-anti-viés-de-confirmação-e-cobertura-de-edge-cases)
  * [1.3 Matriz de Rastreabilidade de Costuras via Facades (BC ↔ BC)](#13-matriz-de-rastreabilidade-de-costuras-via-facades-bc--bc)
* [2. Testes Unitários (Camada de Domínio)](#2-testes-unitários-camada-de-domínio)
  * [2.1 Bounded Context: Enrollments](#21-bounded-context-enrollments)
  * [2.2 Bounded Context: Lessons](#22-bounded-context-lessons)
  * [2.3 Bounded Context: Attendance Tracking](#23-bounded-context-attendance-tracking)
  * [2.4 Bounded Context: People Management](#24-bounded-context-people-management)
  * [2.5 Bounded Context: Identity & Access Management](#25-bounded-context-identity--access-management)
  * [2.6 Bounded Context: Academic Catalog](#26-bounded-context-academic-catalog)
  * [2.7 Bounded Context: Reports](#27-bounded-context-reports)
* [3. Testes de Integração (Services, Repositories, Facades e RBAC)](#3-testes-de-integração-services-repositories-facades-e-rbac)
  * [3.1 Persistência, Drizzle ORM e Reidratação](#31-persistência-drizzle-orm-e-reidratação)
  * [3.2 Comunicação entre Bounded Contexts via Facades (Todas as Costuras)](#32-comunicação-entre-bounded-contexts-via-facades-todas-as-costuras)
  * [3.3 Segurança, RBAC, Ownership e LGPD](#33-segurança-rbac-ownership-e-lgpd)
  * [3.4 Idempotência e Trilha de Auditoria (ADR-009)](#34-idempotência-e-trilha-de-auditoria-adr-009)
  * [3.5 Fila e Checkpoints de Relatórios no PostgreSQL (ADR-006)](#35-fila-e-checkpoints-de-relatórios-no-postgresql-adr-006)
* [4. Testes End-to-End (E2E — Fluxos Críticos de Ponta a Ponta)](#4-testes-end-to-end-e2e--fluxos-críticos-de-ponta-a-ponta)
* [5. Testes de Concorrência, Consistência e Desempenho](#5-testes-de-concorrência-consistência-e-desempenho)
* [6. Testes E2E do Frontend (Navegador)](#6-testes-e2e-do-frontend-navegador)

# 1. Estratégia Geral de Testes e Regras Anti-Viés

## 1.1 Pirâmide de Testes e Metas Operacionais

* **Pirâmide de Testes:** Foco massivo em **Testes Unitários** puros na camada de Domínio (sem banco de dados, sem *Object Storage* e sem HTTP), seguidos por **Testes de Integração** contra uma instância real do **PostgreSQL** (via Testcontainers ou banco efêmero de CI), **Testes End-to-End (E2E)** validando as rotas REST do Fastify e **Testes de Concorrência/Desempenho** direcionados aos pontos críticos de contenção (saldo de vagas, fila de relatórios, idempotência, conflito de horário e latência de leitura).

* **Meta de SLA:** Consultas de listagem e detalhe devem responder em **≤ 500 ms (p95)** conforme Seção 3.1 da Especificação Técnica, operando em instância alvo de **2 vCPU e 2 GB de RAM**.

## 1.2 Regras Rígidas Anti-Viés de Confirmação e Cobertura de Edge Cases

Este documento deve ser seguido à risca durante a implementação e revisão de código para evitar o **viés de confirmação** (escrever ou aceitar testes que apenas confirmam o *happy path* e ignoram falhas de borda, efeitos colaterais ou violações de fronteira entre módulos):

1. **Proibição de Testes "Apenas Caminho Feliz":** Todo caso de uso, transição de máquina de estados e costura via *Facade* deve possuir testes para:

   * entradas/estados válidos (**caminho feliz**);

   * estados inválidos, valores limítrofes (*boundary values*) e pré-condições violadas (**caminho negativo / *edge cases***);

   * ausência de efeitos colaterais indesejados quando uma operação falha (**rollback / não mutação de estado**).

2. **Proibição de Mocks que Mascaram Quebra de Contrato:** Nos testes de integração (`IT-*`), as **Facades** reais (ou implementações integradas aos repositórios reais no PostgreSQL) devem ser testadas em conjunto, evitando *mocks* permissivos que retornem `{ isValid: true }` ou `{ hasAccess: true }` sem validar critérios reais como status `ACTIVE`, titularidade (`memberId`/`teacherId`), `sortKey` ou conflito de `scheduleSlot`.

3. **Verificação de Efeito Colateral Negativo (O Que NÃO Pode Acontecer):** Quando uma validação falha (ex.: turma sem vagas, aula futura, fora do expediente escolar, pré-requisito não cumprido, conflito de horário, permissão negada), o teste deve afirmar explicitamente que:

   * o status da entidade alvo **não mudou**;

   * contadores (`enrolledCount`, `version`, `processedRows`) **não foram alterados**;

   * **não houve gravação** de evento de auditoria indevido nem alteração em outros *Bounded Contexts*.

4. **Testes nos Limites Exatos (*Boundary Value Analysis*):** Sempre testar exatamente no limiar e imediatamente antes/depois dele:

   * capacidade da turma: `enrolledCount === maxCapacity - 1`, `enrolledCount === maxCapacity` e `0` vagas;

   * disciplinas da matrícula: `subjectIds.length === 2` (remoção permitida) vs. `subjectIds.length === 1` (remoção bloqueada);

   * corte síncrono vs. assíncrono de relatórios: `999` registros (`200 OK` / `SYNC`) vs. `1000` registros (`202 Accepted` / `ASYNC`) vs. `1001` registros (`202 Accepted` / `ASYNC`);

   * lotes de processamento de relatório: `249`, `250` e `251` linhas;

   * validade de relatório/token: `now < expiresAt`, `now === expiresAt` e `now > expiresAt`.

5. **Isolamento Estrito entre Bounded Contexts:** Nenhum teste ou implementação pode importar repositório interno de outro *Bounded Context* contornando sua *Facade* pública ou *QueryFacade* interna correspondente.

6. **Fitness Test de Arquitetura (ADR-021):** O teste `src/modules/identity-access-management/module-boundaries.test.ts` do repositório `singular/core` verifica, para todos os módulos, as fronteiras de import e a estrutura de pastas permitida. Ele deve passar em todo PR; não o desative nem o enfraqueça para fazer código novo passar.

7. **Critério de Aceite de Execução:** Nenhuma *feature* ou refatoração de costura entre *Bounded Contexts* é considerada pronta enquanto os cenários de falha/borda associados a ela não estiverem passando de forma determinística.

## 1.3 Matriz de Rastreabilidade de Costuras via Facades (BC ↔ BC)

A matriz canônica fica no `01-technical-spec.md`, **Seção 7.2.1**: uma linha por método de *Facade* usado por outro contexto, com os consumidores e os testes deste documento que verificam a costura. Não mantenha uma segunda cópia aqui; o `tools/specs-check.mjs` confere que todo teste citado lá existe nesta seção 3.

Regras para os testes de costura (`IT-FAC-*`):

1. Durante o desenvolvimento, o consumidor testa contra o *stub* estrito de `src/test-support/stub-<provedor>-facade.ts` (regra 2 da Seção 1.2).
2. Para considerar a costura pronta, os `IT-FAC-*` da linha da matriz rodam com a *Facade* **real** dos dois lados (ADR-023, Seção 7.2.3 do `01`).
3. Toda linha nova na matriz exige ao menos um `IT-FAC-*` cobrindo caminho feliz, caminho negativo e ausência de efeito colateral.

# 2. Testes Unitários (Camada de Domínio)

## 2.1 Bounded Context: Enrollments

* **UT-ENR-01 — Criação de matrícula válida (`Enrollment.create`):** Deve gerar `enrollmentId` no formato `UUIDv7`, iniciar com status `PENDING`, `statusReason = null`, preencher `createdAt`/`updatedAt` e emitir `EnrollmentCreated`.

* **UT-ENR-02 — Ativação de matrícula (`activate`):** Deve transitar de `PENDING` para `ACTIVE` e emitir `EnrollmentActivated`.

* **UT-ENR-03 — Adição e remoção de disciplinas (`addSubject` / `removeSubject`):** Deve permitir alterar `subjectIds` apenas nos estados `PENDING` ou `ACTIVE`; deve impedir duplicação de `subjectId` na adição; deve rejeitar a remoção da última disciplina restante (`subjectIds.length === 1`) ou de `subjectId` inexistente na matrícula; deve rejeitar alterações em matrículas `LOCKED`, `CANCELED`, `COMPLETED` ou `FAILED`.

* **UT-ENR-04 — Trancamento e reativação (`lock` / `reactivate`):** Deve transitar `ACTIVE` → `LOCKED` armazenando `statusReason`, emitir `EnrollmentLocked`, e `LOCKED` → `ACTIVE` limpando `statusReason` para `null` e emitindo `EnrollmentActivated`. Deve proibir `PENDING` → `LOCKED`.

* **UT-ENR-05 — Cancelamento com motivo obrigatório (`cancel`):** Deve exigir `reason` não vazio/não apenas espaços em branco, transitar para `CANCELED` a partir de `PENDING`, `ACTIVE` ou `LOCKED` e emitir `EnrollmentCanceled`. Deve rejeitar cancelamento sem motivo ou a partir de estados terminais.

* **UT-ENR-06 — Encerramento letivo (`complete` / `fail`):** Deve permitir transição apenas a partir de `ACTIVE`, emitindo `EnrollmentCompleted` ou `EnrollmentFailed`, e bloquear qualquer transição posterior a partir dos estados terminais (`CANCELED`, `COMPLETED`, `FAILED`), além de bloquear `PENDING` → `COMPLETED`/`FAILED`, `LOCKED` → `COMPLETED`/`FAILED` e autotransições (`X` → `X`).

* **UT-ENR-07 — Pedido de trancamento na matrícula (`Enrollment.requestLock` e afins, ADR-030):** `requestLock` em matrícula `ACTIVE` sem pedido grava `lockRequest` `PENDING` com motivo e `requestedAt`, sem mudar `status` da matrícula, e emite `EnrollmentLockRequested`; `reason` vazio, só com espaços, com menos de 3 ou mais de 500 caracteres é rejeitado; matrícula `PENDING`, `LOCKED` ou terminal é rejeitada; segundo pedido com um `PENDING` aberto é rejeitado; pedido depois de `REJECTED` ou `CANCELED` substitui o anterior. `cancelLockRequest` leva a `CANCELED`; `approveLockRequest` leva o pedido a `APPROVED` e a matrícula a `LOCKED` com `statusReason` = motivo; `rejectLockRequest` exige parecer e mantém `ACTIVE`. Desistir, aprovar ou reprovar sem `PENDING` é rejeitado. `lock` direto com pedido pendente aprova o pedido; `cancel`, `complete` e `fail` com pedido pendente o cancelam.

## 2.2 Bounded Context: Lessons

* **UT-LES-01 — Criação de aula agendada (`Lesson.create`):** Deve nascer com `UUIDv7`, status `SCHEDULED` e `fileIds` vazio.

* **UT-LES-02 — Validação de intervalo horário e duração:** Deve rejeitar criação quando `endTime <= startTime`, `lessonDurationMinutes <= 0` ou duração incompatível com o intervalo.

* **UT-LES-03 — Gestão de anexos (`addFile` / `removeFile`):** Deve permitir adicionar e remover `fileId` nos estados `SCHEDULED` e `TAUGHT`, e proibir modificações no estado `CANCELED`, adição de `fileId` duplicado ou remoção de `fileId` inexistente.

* **UT-LES-04 — Marcar aula como ministrada (`teach`):** Deve exigir `content` não vazio, rejeitar marcação de aula agendada para data futura (`LESSON_FUTURE_LESSON_CANNOT_BE_TAUGHT`), transitar `SCHEDULED` → `TAUGHT` e proibir retrocesso `TAUGHT` → `SCHEDULED`, `TAUGHT` → `CANCELED` ou autotransição.

* **UT-LES-05 — Cancelar aula (`cancel`):** Deve exigir `reason` não vazio, transitar `SCHEDULED` → `CANCELED` e proibir qualquer transição posterior (`CANCELED` → `SCHEDULED`, `CANCELED` → `TAUGHT` ou autotransição).

## 2.3 Bounded Context: Attendance Tracking

* **UT-ATT-01 — Registro inicial de chamada:** Deve iniciar em `PENDING` (`Attendance.create`) e transitar para `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`.

* **UT-ATT-02 — Retificação de chamada:** Deve permitir alternar entre `PRESENT`, `ABSENT` e `PARTIAL_ABSENCE`, mas proibir retorno para `PENDING`, autotransição (`X` → `X`) ou alteração a partir de `EXCUSED_ABSENCE`.

* **UT-ATT-03 — Abertura de justificativa (`justifyAbsent`):** Deve permitir criar `AbsenceJustification` (`PENDING`) apenas quando a frequência estiver em `ABSENT` ou `PARTIAL_ABSENCE` e com `reason` não vazio; deve rejeitar se estiver em `PENDING`, `PRESENT` ou `EXCUSED_ABSENCE`.

* **UT-ATT-04 — Aprovação de justificativa (`approve` + `markAsExcusedAbsence`):** Deve transitar `AbsenceJustification` de `PENDING` → `APPROVED` e `Attendance` para o estado terminal `EXCUSED_ABSENCE`, bloqueando alterações posteriores na frequência ou na justificativa.

* **UT-ATT-05 — Indeferimento de justificativa (`reject`):** Deve exigir `response` não vazio, transitar `AbsenceJustification` de `PENDING` → `REJECTED` e manter `Attendance` inalterada em `ABSENT` ou `PARTIAL_ABSENCE`.

## 2.4 Bounded Context: People Management

* **UT-MEM-01 — Criação de membro (`Member.create`):** Deve exigir `fullName` com 3 a 150 caracteres após `trim` (normalizando espaços internos repetidos; rejeitar vazio, só espaços, 2 e 151 caracteres; aceitar 3 e 150), exigir CPF válido e único, validar CNPJ opcional quando informado e permitir CPF e CNPJ simultaneamente, exigir campos desnormalizados de telefone e endereço e iniciar com status `ACTIVE`. Deve rejeitar CPF/CNPJ inválidos ou campos obrigatórios vazios. CNPJ repetido entre membros é permitido.

* **UT-MEM-02 — Vínculo único com usuário (`linkUser`):** Deve vincular `userId` quando `userId === null` e rejeitar tentativa de sobrescrever um `userId` já vinculado.

* **UT-MEM-03 — Ciclo de vida (`inactivate` / `reactivate`):** Deve alternar `ACTIVE` ↔ `INACTIVE` e rejeitar autotransições (`ACTIVE` → `ACTIVE` ou `INACTIVE` → `INACTIVE`).

## 2.5 Bounded Context: Identity & Access Management

* **UT-IAM-01 — Criação e hash de senha (`User.create`):** Deve validar complexidade mínima da senha (rejeitando senhas curtas/fracas), gerar `passwordHash` via `Argon2id` (nunca armazenando `plainPassword`) e iniciar como `ACTIVE`.

* **UT-IAM-02 — Verificação de senha (`verifyPassword`):** Deve retornar `true` para senha correta e `false` para senha incorreta ou vazia.

* **UT-IAM-03 — Atualização de credenciais (`updateAuthenticationPair`):** Deve atualizar e-mail e/ou gerar novo hash `Argon2id`, rejeitando chamada com ambos os parâmetros nulos ou vazios.
* **UT-IAM-04 — Hierarquia de perfis (`UserAccessPolicy`, ADR-014):** `COORDINATOR` gerencia qualquer conta; `ADMINISTRATIVE_STAFF` gerencia qualquer conta exceto `COORDINATOR` (`403`); `STUDENT`/`TEACHER` só alteram as próprias credenciais; listagem permitida apenas a `ADMINISTRATIVE_STAFF` e `COORDINATOR`, ambos vendo contas `COORDINATOR`.

* **UT-IAM-05 — Credenciais de conta inativa (ADR-019):** `UpdateCredentialsService` deve recusar conta `INACTIVE` com `409 IAM_USER_INACTIVE` sem alterar hash, e-mail ou auditoria.

## 2.6 Bounded Context: Academic Catalog

* **UT-CAT-01 — Matriz curricular e detecção de ciclos (`Course.addSubject` / `updateSubjectPrerequisites`):** Deve garantir unicidade de nome de disciplina no curso, `workloadHours > 0`, `sortKey >= 1`, calcular `totalWorkloadHours` e rejeitar dependências circulares diretas (`A -> B -> A`) ou indiretas (`A -> B -> C -> A`), pré-requisitos de cursos distintos ou `sortKey` inválido.

* **UT-CAT-02 — Proteção na remoção de disciplina (`Course.removeSubject`):** Deve impedir a remoção de uma `Subject` que seja pré-requisito de outra disciplina ativa no curso e recalcular `totalWorkloadHours` quando a remoção for válida.

* **UT-CAT-03 — Saldo de vagas e Lock Otimista (`ClassroomGroup.reserveSeat` / `releaseSeat`):** Deve incrementar/decrementar `enrolledCount`, calcular `availableSeats = maxCapacity - enrolledCount`, incrementar `version` a cada alteração e lançar erro ao tentar reservar vaga quando `enrolledCount === maxCapacity` ou liberar quando `enrolledCount === 0`.

* **UT-CAT-04 — Ciclo de vida da turma (`startClasses`, `close`, `cancel`):** Deve permitir `OPEN` → `IN_PROGRESS` → `CLOSED` e `OPEN` → `CANCELED`, bloqueando `OPEN` → `CLOSED`, `IN_PROGRESS` → `CANCELED`, `CLOSED` → qualquer estado e autotransições.

## 2.7 Bounded Context: Reports

* **UT-REP-01 — Criação e máquina de estados (`Report.create`):** Deve iniciar em `PENDING`, transitar para `PROCESSING` (`startProcessing`), finalizar em `COMPLETED` (`complete`) ou `FAILED` (`fail`) e expirar via `expire` (`COMPLETED` → `EXPIRED`), bloqueando transições proibidas (`PENDING` → `COMPLETED`, `FAILED` → `PROCESSING`, `EXPIRED` → `COMPLETED` e autotransições).

* **UT-REP-02 — Elegibilidade de download (`isReadyForDownload`):** Deve retornar `true` somente quando `status === 'COMPLETED'` e `now < expiresAt`; deve retornar `false` quando `now >= expiresAt` ou quando o status for `PENDING`, `PROCESSING`, `FAILED` ou `EXPIRED`.

# 3. Testes de Integração (Services, Repositories, Facades e RBAC)

## 3.1 Persistência, Drizzle ORM e Reidratação

* **IT-DB-01 — Round-trip de agregados:** Persistir `Enrollment`, `Course` (com `subjects`), `ClassroomGroup` (com `offerings`), `Lesson`, `Attendance`, `AbsenceJustification`, `Member`, `User` e `Report` via repositórios Drizzle no PostgreSQL e reidratar via `.with()`, garantindo igualdade total dos snapshots e preservação de `version`, `sortKey`, `fileIds` e `parameters`.

* **IT-DB-02 — Restrições de unicidade no PostgreSQL:** Validar rejeição de duplicidade para `users.email`, `members.cpf`, `members.user_id`, `attendances(lesson_id, member_id)` e `classroom_subject_offerings(classroom_group_id, schedule_slot)`, permitir CNPJ repetido em `members.cnpj` e validar que o repositório identifica a violação pelo **nome** da constraint (`uq_<tabela>_<coluna>`, ADR-015).

## 3.2 Comunicação entre Bounded Contexts via Facades (Todas as Costuras)

* **IT-FAC-01 — Efetivação de matrícula e abate de vaga via `AcademicCatalogFacade`:** Ao chamar `ActivateEnrollmentService`, validar que `reserveClassroomSeat` atualiza `enrolled_count + 1` e `version + 1` em `classroom_groups`; se a reserva falhar por falta de vaga (`422`) ou conflito de versão (`409`), a matrícula deve permanecer `PENDING` sem alterar `enrolled_count`.

* **IT-FAC-02 — Liberação de vaga no cancelamento/trancamento via `AcademicCatalogFacade`:** Ao chamar `LockEnrollmentService` ou `CancelEnrollmentService` em matrícula `ACTIVE`, validar chamada a `releaseClassroomSeat` (`enrolled_count - 1`, `version + 1`) e gravação em `enrollment_events`; ao cancelar/trancar matrícula já `LOCKED` ou `PENDING`, validar que a vaga não é decrementada abaixo do devido.

* **IT-FAC-03 — Aula ministrada gerando lista de chamada via `EnrollmentsFacade` + `AttendanceTrackingFacade`:** Ao chamar `MarkLessonAsTaughtService`, validar que `listActiveStudentsForClassroomSubject` retorna apenas alunos com matrícula `ACTIVE` na turma e disciplina (excluindo alunos `PENDING`, `LOCKED`, `CANCELED` ou de outra disciplina) e que `initializeLessonAttendance` cria registros `Attendance` (`PENDING`) apenas para eles.

* **IT-FAC-04 — Aprovação de justificativa abonando falta e limiar mínimo via `AcademicCatalogFacade`:** Ao chamar `ApproveAbsenceJustificationService`, validar atualização atômica de `absence_justifications.status = 'APPROVED'`, `attendances.status = 'EXCUSED_ABSENCE'`, recálculo do percentual via `LessonsFacade.listTaughtLessonIdsForClassroomSubject` + `AttendanceQueryFacade.calculateAttendancePercentage`.

* **IT-FAC-05 — Inativação e reativação de membro integradas ao `IamFacade` e `LessonsFacade`:** Ao chamar `InactivateMemberService` para professor com aula `SCHEDULED` futura sem substituto, validar bloqueio via `hasScheduledLessonsForTeacher` (`422 MEMBER_BLOCKING_FUTURE_LESSONS`) sem alterar `Member` nem `User`; quando sem bloqueio e com `userId` vinculado, validar revogação via `revokeUserAccessForMember` (`users.status = 'INACTIVE'`). Testar também `ReactivateMemberService` + `restoreUserAccessForMember`.

* **IT-FAC-06 — Validação de seleção na criação e adição de disciplina via `AcademicCatalogFacade`:** Em `CreateEnrollmentService` e `AddEnrollmentSubjectService`, testar que `validateEnrollmentSelection` rejeita curso `INACTIVE`, turma `CLOSED`/`CANCELED` ou sem vagas, disciplina fora da oferta da turma, pré-requisito não `COMPLETED` e conflito de `scheduleSlot`.

* **IT-FAC-07 — Remoção de disciplina respeitando mínimos do período via `AcademicCatalogFacade`:** Em `RemoveEnrollmentSubjectService`, validar consulta a `getTermMinimumRequirements` e bloqueio quando a remoção viola o mínimo de disciplinas/créditos do período ou deixa a matrícula sem disciplinas.

* **IT-FAC-08 — Elegibilidade e duplicidade de matrícula via `PeopleManagementFacade` + `EnrollmentsQueryFacade`:** Em `CreateEnrollmentService`, testar rejeição quando `studentId` não existe (`404`), está `INACTIVE` ou não tem vínculo `STUDENT` (`422`), ou já possui matrícula `PENDING`/`ACTIVE` na mesma turma e no mesmo `sortKey` (`409`).

* **IT-FAC-09 — Fechamento letivo bloqueado por aulas ou chamadas pendentes via `LessonsFacade` + `AttendanceTrackingFacade`:** Em `ConcludeEnrollmentService`, testar bloqueio (`422 ENROLLMENT_CLOSURE_PREREQUISITES_NOT_MET`) quando `hasScheduledLessonsForEnrollment` retorna aulas `SCHEDULED` ou quando `evaluateEnrollmentAttendanceClosure` aponta chamadas `PENDING`. Frequência abaixo do mínimo bloqueia `COMPLETED` e permite `FAILED` se as demais condições estiverem satisfeitas.

* **IT-FAC-10 — Reativação de matrícula `LOCKED` e disponibilidade de vaga via `AcademicCatalogFacade`:** Em `ReactivateEnrollmentService`, testar sucesso em turma `OPEN` ou `IN_PROGRESS` com `availableSeats > 0` (`enrolled_count + 1`, `version + 1`) e falha quando a turma está `CLOSED`/`CANCELED` ou sem vagas (`422`).

* **IT-FAC-11 — Agendamento de aula validando catálogo, professor, conflito e expediente via `AcademicCatalogFacade` + `PeopleManagementFacade` + `LessonsQueryFacade`:** Em `ScheduleLessonService`, testar falha quando turma está `CLOSED`/`CANCELED`, disciplina não pertence à oferta, professor está `INACTIVE`/não é `TEACHER`/não está alocado, há conflito de horário para turma ou docente (`409 LESSON_SCHEDULE_CONFLICT`) ou o horário viola o expediente escolar (`422 LESSON_OUTSIDE_OPERATING_HOURS`); testar também `endTime <= startTime` (`422 LESSON_INVALID_TIME_RANGE`); testar sucesso dentro da janela operacional sem conflitos.

* **IT-FAC-12 — Cancelamento de aula removendo pendência de chamada via `AttendanceTrackingFacade`:** Em `CancelLessonService`, validar transição para `CANCELED`, exigência de motivo (`reason`) e chamada a `cancelLessonAttendancePendencies` sem deixar chamadas `PENDING` órfãs.

* **IT-FAC-13 — Acesso de aluno a detalhes e histórico de aulas via `EnrollmentsFacade` + `LessonsFacade`:** Em `GetLessonDetailsService` e `ListTaughtLessonsHistoryService`, testar que `validateActiveStudentEnrollment` e `validateStudentLessonAccess` liberam apenas aulas de turmas/disciplinas com matrícula `ACTIVE` do aluno e bloqueiam acesso indevido.

* **IT-FAC-14 — Registro de frequência validando aula `TAUGHT` e matrícula `ACTIVE` via `LessonsFacade` + `EnrollmentsFacade`:** Em `RecordAttendanceService`, testar bloqueio quando aula ainda está `SCHEDULED` ou `CANCELED` (`409 ATTENDANCE_LESSON_NOT_TAUGHT`), quando o aluno não possui matrícula `ACTIVE` na turma/disciplina, quando o professor não é o titular ou quando o prazo regimental expirou (`422 ATTENDANCE_DEADLINE_EXCEEDED`).

* **IT-FAC-15 — Retificação de frequência e solicitação de justificativa via `LessonsFacade` + `AttendanceQueryFacade`:** Em `UpdateAttendanceService`, testar bloqueio em `EXCUSED_ABSENCE`, bloqueio quando há justificativa `PENDING` (`409 ATTENDANCE_PENDING_JUSTIFICATION_EXISTS`) e exceção para `COORDINATOR` fora do prazo regimental; em `RequestAbsenceJustificationService`, testar bloqueio em frequência `PRESENT`/`PENDING`/`EXCUSED_ABSENCE`, duplicidade de justificativa `PENDING`/`APPROVED`, prazo excedido ou arquivo inexistente no `ObjectStorageFacade`.

* **IT-FAC-16 — Indeferimento de justificativa e resumo de frequência via `AttendanceQueryFacade` + `AcademicCatalogFacade`:** Em `RejectAbsenceJustificationService`, testar manutenção de `ABSENT`/`PARTIAL_ABSENCE` sem abono e persistência de `response`; em `GetStudentAttendanceSummaryService`, validar cálculo de `attendancePercentage`, flag `lowAttendanceRisk` abaixo de 75% e filtro de escopo por perfil.

* **IT-FAC-17 — Cadastro e vínculo de membro com `IamFacade` + `PeopleQueryFacade`:** Em `RegisterMemberService` e `LinkUserToMemberService`, testar falha quando `userId` não existe no IAM, está `INACTIVE`, já está vinculado a outro membro (`409`) ou possui `role` incompatível com `memberAffiliationType` (`422 MEMBER_INCOMPATIBLE_USER_ROLE`, ex.: `TEACHER` tentando vincular a `UserRole.STUDENT`).

* **IT-FAC-18 — Atualização cadastral e sincronização de e-mail via `PeopleQueryFacade` + `IamFacade`:** Em `UpdateMemberDetailsService`, testar bloqueio de duplicidade de `email` (`409`), bloqueio de alteração de `cpf` por qualquer ator e de `memberAffiliationType` pelo próprio titular (`403`), permitir CNPJ opcional/alterável/repetido e sincronização via `syncMemberEmail` quando aplicável.

* **IT-FAC-19 — Autenticação e emissão de Cookie `HttpOnly` via `PeopleManagementFacade` + `TokenSignerFacade`:** Em `AuthenticateUserService` e `POST /api/v1/auth/login`, testar sucesso com definição de Cookie `HttpOnly` (validando flag `Secure` por ambiente) e vínculo de `memberId` resolvido via `findMemberByUserId` (e `memberId = null` quando não vinculado; o `MemberSummary` devolvido traz `fullName`), além de falha `401 INVALID_CREDENTIALS` para e-mail inexistente, senha inválida ou usuário `INACTIVE`.

* **IT-FAC-20 — Remoção de disciplina e encerramento/cancelamento de turma via `LessonsFacade` + `EnrollmentsFacade`:** Em `RemoveCourseSubjectService`, testar bloqueio (`422 ACADEMIC_CATALOG_SUBJECT_IN_USE`) quando `hasLessonsForSubjectInCourse` ou `hasActiveEnrollmentsForSubject` retornam vínculos ativos (incluindo matrícula `PENDING` com a disciplina); em `CloseClassroomGroupService`, testar bloqueio quando restam aulas `SCHEDULED` ou matrículas `ACTIVE`; em `CancelClassroomGroupService`, testar bloqueio quando há matrículas `ACTIVE` ou status diferente de `OPEN`.

* **IT-FAC-21 — Validação de escopo de docente em consultas e relatórios via `AcademicCatalogFacade`:** Em `validateTeacherScope`, testar que um `TEACHER` só obtém autorização para `classroomGroupId` e `subjectId` onde possui alocação ativa, sendo bloqueado (`403 Forbidden`) em turmas/disciplinas de outros docentes.

* **IT-FAC-22 — Solicitação e download de relatório via `PeopleManagementFacade` + `AcademicCatalogFacade` + `ObjectStorageFacade`:** Em `RequestReportService`, testar bloqueio de solicitante `INACTIVE` ou sem perfil permitido (`validateRequesterScope`), bloqueio de `TEACHER` fora do seu escopo (`validateTeacherScope`), validação de parâmetros inválidos (`422`) e, em `DownloadReportService`, bloqueio para terceiro não autorizado (`403`) ou relatório não `COMPLETED` (`409`) / expirado (`410 Gone`).

* **IT-FAC-23 — Extração e geração de relatório em lotes via `ReportsDataExtractorFacade` + `ReportRendererFacade` + `ObjectStorageFacade`:** Em `ProcessReportJobService` e `CompleteOrFailReportService`, validar extração em lotes de 250 linhas, upload do arquivo CSV/PDF ao S3, transição para `COMPLETED` com `fileUrl`/`fileSizeBytes`/`expiresAt` e, em caso de erro de renderização/upload, transição para `FAILED` com `errorMessage` preenchido.

* **IT-FAC-24 — Extração de dados de relatório nos contextos provedores via `ReportsDataExtractorFacade`:** Para cada `ReportType`, validar que o extrator chama só a fonte prevista (`getEnrollmentSnapshotsForReport`, `getLessonsForReport` + `getAttendanceRecordsForReport`, `getClassroomOccupancyForReport`) e `getMembersForReport` com `requestedByMemberId`; testar em cada método de provedor `offset`/`limit` nos limites (`limit` `1`, `250` e `251` → rejeitado), `totalCount` independente do lote, ordenação estável entre lotes (sem repetir nem pular linhas), filtros combinados, aulas removidas (`deleted_at`) fora do resultado e mascaramento LGPD de `cpf`/`cnpj` conforme o perfil do solicitante.

* **IT-FAC-25 — Percentual de frequência com aulas obtidas em `LessonsFacade`:** Em `ApproveAbsenceJustificationService`, `RejectAbsenceJustificationService` e `GetStudentAttendanceSummaryService`, validar que `validateLessonForAttendance` devolve `classroomGroupId`/`subjectId` da aula, que `listTaughtLessonIdsForClassroomSubject` devolve só aulas `TAUGHT` não removidas da mesma turma e disciplina e que `calculateAttendancePercentage` ignora registros `PENDING`, conta `PARTIAL_ABSENCE` como meia presença e devolve `100` sem registros apurados; testar aula de outra disciplina e aula `CANCELED` fora do cálculo.

* **IT-FAC-26 — Contrato do `ObjectStorageFacade` (stub e implementação real):** Rodar o mesmo conjunto de casos contra o *stub* e contra o S3 local (MinIO do `docker-compose.yaml`, bucket de teste, ADR-026): `getObjectMetadata` de chave inexistente → `null`; `putObject` + `getObject` devolvem o mesmo conteúdo e `sizeBytes`; `createDownloadUrl` rejeita `expiresInSeconds` fora de `60..3600`; `deleteObject` de chave inexistente → `deleted: false`; indisponibilidade → `DependencyUnavailableError` (`503 SERVICE_UNAVAILABLE`) e estouro de tempo → `DependencyTimeoutError` (`504 GATEWAY_TIMEOUT`). Em `AttachLessonMaterialService`, validar que `consumeUpload` e `lesson.addFile` acontecem na mesma transação (falha em um desfaz o outro); em `RemoveLessonMaterialService`, que o arquivo vira `RELEASED` junto com `lesson.removeFile`; em `GetLessonDetailsService`, a URL pré-assinada da chave `files/<fileId>` e que ela não aparece em log.

* **IT-FAC-27 — Contato do aluno nas listagens via `PeopleManagementFacade.getMemberContacts` (ADR-029):** Contra o *stub* e a *Facade* real: 1 e 100 IDs aceitos, lista vazia e 101 IDs rejeitados como erro de programação; ID inexistente omitido sem erro; resposta sem `cpf`, `cnpj` nem endereço; `phone` formatado como `+55 (19) 9 9999-8888` (9 dígitos), `+55 (19) 9999-8888` (8 dígitos) e `+DDI (DDD) <dígitos>` para outro tamanho. Em `ListEnrollmentsService`, `GetStudentAttendanceSummaryService` e `ListAbsenceJustificationsService`: uma única chamada por página com os IDs distintos (página com o mesmo aluno em várias linhas manda o ID uma vez), nenhuma chamada com página vazia, `student` igual ao contato do membro em cada item e `student: null` quando o membro some, sem derrubar a listagem; falha da *Facade* vira `500` sem resposta parcial.

* **IT-FAC-29 — Revogar acesso de professor consulta aulas futuras (ADR-033):** Contra o *stub* estrito de `LessonsFacade`: `InactivateUserService` com conta `TEACHER` vinculada a membro com aulas `SCHEDULED` semeadas recusa com `422 IAM_USER_BLOCKING_FUTURE_LESSONS`, sem alterar `users.status` nem gravar auditoria, e chama `hasScheduledLessonsForTeacher` com o `memberId` e o `correlationId` da requisição; sem aulas, inativa; conta sem membro vinculado, outros perfis e *replay* não consultam Lessons; falha da *Facade* propaga (`500` no HTTP) e a conta continua ativa. HTTP: `PATCH /api/v1/users/:userId/inactivate` responde `422` em `application/problem+json` e o professor continua conseguindo entrar.
* **IT-FAC-28 — Metadados dos anexos via `FileUploadFacade.findAttachedFiles` (ADR-031):** Contra o *stub* e a *Facade* real: 1 e 100 IDs aceitos, lista vazia e 101 IDs rejeitados como erro de programação; arquivo `PENDING`, `RELEASED` ou inexistente fica de fora sem erro; cada item traz `originalFileName`, `contentType`, `sizeBytes` e `objectKey = files/<fileId>`. Em `GetLessonDetailsService`, uma única chamada com os `fileIds` da aula, nenhuma chamada para aula sem anexos e arquivo liberado entre a leitura da aula e a consulta fora de `materials`.
* **IT-FAC-30 — Estado de vagas e créditos por disciplina via `AcademicCatalogFacade`:** Com as facades e repositórios reais, `getClassroomSeatState` retorna status/versão/vagas da turma e `null` para turma inexistente; após reserva/liberação, a leitura reflete `enrolledCount` e `version`. `getTermMinimumRequirements` aplica o mínimo definido na turma ou, na ausência, no curso, e retorna créditos de disciplinas daquele `sortKey`; créditos ausentes não são inferidos de `workloadHours`. Uma remoção que viole mínimo de disciplinas/créditos falha sem alterar matrícula nem frequência.

* **IT-FAC-30 — Alteração atômica das disciplinas da matrícula ativa:** O `PUT` chama `synchronizeEnrollmentSubjects` uma vez com a seleção anterior e a final. Não chama para matrícula `PENDING` ou seleção idêntica. Falha na sincronização desfaz a alteração e a auditoria. Replay não repete a sincronização.

## 3.2.1 Upload de Arquivos (ADR-025)

* **IT-FILE-01 — Reserva de upload:** Em `POST /api/v1/files/upload-requests`, testar `201` com `fileId`, formulário pré-assinado (chave `files/<fileId>`, `Content-Type` exato, `content-length-range` até o limite) e `expires_at = created_at + 15 min`; replay da mesma chave → `200` com a mesma reserva; chave reutilizada com outros dados → `422 FILE_UPLOAD_IDEMPOTENCY_KEY_CONFLICT`; `STUDENT` reservando `LESSON_MATERIAL` e `TEACHER` reservando `ABSENCE_JUSTIFICATION` → `403`; limites exatos (`26214400` e `26214401` bytes para material, `10485760` e `10485761` para justificativa) e extensão divergente do `contentType` → `422`. Garantir que nenhum byte do arquivo passa pelo backend (a rota não aceita `multipart/form-data`).

* **IT-FILE-02 — Consumo da reserva ao salvar:** Via `FileUploadFacade.consumeUpload`, testar na ordem: reserva inexistente → `404 FILE_UPLOAD_NOT_FOUND`; outro usuário → `403`; finalidade diferente → `422 FILE_UPLOAD_PURPOSE_MISMATCH`; reserva já `ATTACHED` → `409 FILE_UPLOAD_ALREADY_USED`; sem objeto e reserva válida → `422 FILE_UPLOAD_NOT_UPLOADED`; sem objeto e reserva vencida → `410 FILE_UPLOAD_EXPIRED` com `newUpload` válido e a reserva antiga apagada; objeto enviado dentro do prazo e consumo depois do vencimento → sucesso; objeto com tipo ou tamanho fora do permitido → `422 FILE_UPLOAD_INVALID_CONTENT`. Em toda falha, a aula ou justificativa não muda e a reserva continua como estava.

* **IT-FILE-03 — Job de limpeza:** Com o relógio controlado, validar que `purgeExpiredUploads` apaga objeto e registro de reservas `PENDING` vencidas, de envios não consumidos há mais de 24 horas e de arquivos `RELEASED`; mantém reservas válidas e arquivos `ATTACHED`; e, se o S3 falhar, mantém o registro para a próxima rodada (`failedCount`).

## 3.3 Segurança, RBAC, Ownership e LGPD

* **IT-SEC-01 — Matriz RBAC e Autenticação via Cookie `HttpOnly` nas rotas Fastify:** Garantir retorno `401 Unauthorized` quando o Cookie `HttpOnly` estiver ausente, inválido ou expirado; garantir limpeza do cookie no `POST /api/v1/auth/logout` (`204 No Content`); garantir retorno `403 Forbidden` quando `STUDENT` tenta criar matrícula ou agendar aula, `ADMINISTRATIVE_STAFF` tenta cancelar matrícula ou criar/editar curso (exclusivos `COORDINATOR`) ou `TEACHER` tenta aprovar justificativa de falta, ou `STUDENT` tenta trancar matrícula direto em `PATCH /api/v1/enrollments/:enrollmentId/lock` (o aluno só solicita, ADR-030).

* **IT-SEC-02 — Isolamento de dados por titularidade (Ownership):** Garantir que um `STUDENT` autenticado receba `403`/`404` ao tentar consultar matrícula, detalhe de aula, frequência ou enviar justificativa de falta pertencente a outro `studentId`, e que um `TEACHER` não consiga lançar chamada, alterar aula ou gerar relatório de turma onde não é docente alocado.

* **IT-SEC-03 — Redaction de dados sensíveis nos logs (LGPD):** Capturar a saída JSON do logger **Pino** durante login, criação de usuário, cadastro de membro e geração de URLs pré-assinadas e verificar que `password`, `plainPassword`, `currentPassword`, `newPassword`, `passwordHash`, `authorization`, `cookie`, `set-cookie`, `cpf`, `cnpj` e URLs pré-assinadas estão mascarados (`[Redacted]`).

* **IT-IAM-01 — Listagem paginada de usuários (`GET /api/v1/users`, ADR-020):** Validar padrões `page=1`/`limit=20`, `meta` com `total` filtrado, ordenação `createdAt` decrescente com desempate por `userId`, filtros `role`/`status`/`search` (sem diferenciar maiúsculas, tratando `%` e `_` literalmente), `page` além do total (`200` com `data: []`), limites `limit=100` (aceito), `limit=101`, `limit=0`, `page=0`, valores não inteiros (`400` com `validation[]`), ausência de `passwordHash` nos itens, `401` sem cookie e `403` para `STUDENT`/`TEACHER`.

* **IT-IAM-02 — Sessão atual (`GET /api/v1/auth/me`, ADR-028):** Com cookie válido, responder `200` com `user` (`userId`, `memberId` ou `null`, `email`, `role`) igual ao do login, `fullName` do membro vinculado via `PeopleManagementFacade.findMemberByUserId` (`null` para conta sem membro) e `expiresAt` igual ao `exp` do token; sem cookie, com cookie adulterado ou expirado, `401 UNAUTHORIZED`; conta apagada do banco com token ainda válido, `401 UNAUTHORIZED`; conta `INACTIVE` com token válido, `200` até o token expirar (ADR-012); `email` alterado por `PATCH /api/v1/users/:userId/credentials` aparece na resposta seguinte; resposta nunca traz `passwordHash` nem o token; rota sem `X-Idempotency-Key` aceita (é leitura) e sem registro em `iam_audit_events`.

* **IT-ENR-01 — Trancamento pedido pelo aluno e Caixa de Entrada (ADR-030):** `POST /api/v1/enrollments/:enrollmentId/lock-request` pelo aluno titular de matrícula `ACTIVE` responde `200` com `lockRequest.status = PENDING` e não muda `status` nem `enrolledCount`; as colunas `lock_request_*` da linha de `enrollments` ficam preenchidas e `EnrollmentLockRequested` vai para `enrollment_events`; repetir com a mesma `X-Idempotency-Key` devolve o estado atual sem novo evento, inclusive `APPROVED` depois da aprovação; nova chave com pedido pendente responde `409 ENROLLMENT_LOCK_REQUEST_ALREADY_PENDING` (também com duas requisições simultâneas: só uma grava); matrícula de outro aluno ou perfil diferente de `STUDENT` responde `403 FORBIDDEN`; matrícula `PENDING`/`LOCKED` responde `409 ENROLLMENT_INVALID_STATE_TRANSITION`; matrícula inexistente, `404 ENROLLMENT_NOT_FOUND`. `PATCH .../lock-request/cancel` pelo titular leva a `CANCELED` e permite pedir de novo; sem pedido pendente, `409 ENROLLMENT_LOCK_REQUEST_NOT_PENDING`. `GET /api/v1/enrollments?lockRequestStatus=PENDING` para secretaria e coordenação lista só pedidos pendentes, ordenados por `requestedAt` decrescente, com `meta.total` correto em `limit=1`; aluno vê só as próprias; `TEACHER` recebe `lockRequest: null` e `403 FORBIDDEN` ao filtrar por `lockRequestStatus`. `PATCH .../lock-request/approve` tranca a matrícula (`LOCKED`, `statusReason` = motivo do pedido), libera a vaga e grava `EnrollmentLockRequestApproved` e `EnrollmentLocked` na mesma transação (falha simulada em `releaseClassroomSeat` desfaz tudo e o pedido continua `PENDING`). `PATCH .../lock-request/reject` sem `response` responde `400 VALIDATION_ERROR`; com `response`, `REJECTED` sem mexer na matrícula. Decidir sem pedido pendente responde `409 ENROLLMENT_LOCK_REQUEST_NOT_PENDING`; `STUDENT`/`TEACHER` decidindo, `403 FORBIDDEN`. Trancamento direto com pedido pendente deixa o pedido `APPROVED`; cancelamento da matrícula com pedido pendente deixa `CANCELED`. O `CHECK` `chk_enrollments_lock_request_pending_active` rejeita `UPDATE` direto que deixe pedido `PENDING` em matrícula não `ACTIVE`.

* **IT-LES-01 — Detalhe da aula com materiais e sala (`GET /api/v1/lessons/:lessonId`, ADR-031):** Aula com dois anexos devolve `materials` com dois itens na ordem de `fileIds`, cada um com `fileName`, `contentType`, `sizeBytes`, `downloadUrl` e `expiresAt` 15 minutos à frente; aula sem anexos devolve `materials: []`; o `downloadUrl` baixa o arquivo certo do MinIO. Aluno com matrícula `ACTIVE` na turma acessa; aluno de outra turma recebe `403 FORBIDDEN`; professor titular acessa e outro professor recebe `403 FORBIDDEN`; secretaria e coordenação acessam. Aula removida ou inexistente, `404 LESSON_NOT_FOUND`; S3 fora do ar, `503 SERVICE_UNAVAILABLE` sem resposta parcial. `room`: `POST /api/v1/lessons` aceita sem sala (`null`) e com até 60 caracteres (61 → `400 VALIDATION_ERROR`); `PUT /api/v1/lessons/:lessonId` troca a sala de aula `SCHEDULED`, `null` limpa, campo ausente mantém; aula `TAUGHT` ou `CANCELED` recusa a troca; `GET /api/v1/lessons` devolve `room` sem URLs.

* **IT-ATT-01 — Listagem paginada de justificativas (`GET /api/v1/absence-justifications`, ADR-020):** `ADMINISTRATIVE_STAFF` e `COORDINATOR` veem justificativas de todos os alunos e filtram por `status`, `memberId` e `lessonId` (combinados); `STUDENT` vê só as próprias, sem e com `memberId` igual ao próprio, e recebe `403 FORBIDDEN` com `memberId` de outro aluno; `TEACHER` recebe `403 FORBIDDEN`; `status` fora do enum e `memberId` fora do formato UUID com `400 VALIDATION_ERROR`; padrões `page=1`/`limit=20`, `limit=100` aceito, `limit=101` com `400`, `page` além do total com `200` e `data: []`; ordenação `createdAt` decrescente com desempate por `absenceJustificationId`; `meta.total` com `status=PENDING&limit=1` igual ao número de pendentes; justificativa aprovada aparece com `status: "APPROVED"` e `attendanceStatus: "EXCUSED_ABSENCE"`; cada item traz `student` (`IT-FAC-27`).

* **IT-MEM-01 — Nome completo do membro (`fullName`):** `POST /api/v1/members` sem `fullName`, vazio, só com espaços ou com mais de 150 caracteres responde `400 VALIDATION_ERROR`; com espaços nas pontas e internos repetidos grava o valor normalizado; `GET /api/v1/members` devolve `fullName` e `search` encontra pelo trecho do nome sem diferenciar maiúsculas; `PUT /api/v1/members/:memberId` com `fullName` funciona para `ADMINISTRATIVE_STAFF` e `COORDINATOR` e responde `403 FORBIDDEN` para `STUDENT`/`TEACHER` no próprio cadastro (os demais campos de contato continuam permitidos sem `fullName`).

* **IT-MEM-02 — Consulta única e dados identificadores:** `GET /api/v1/members/:memberId` devolve `200` para `ADMINISTRATIVE_STAFF`/`COORDINATOR` em qualquer membro e para `STUDENT`/`TEACHER` apenas no próprio cadastro; terceiro membro devolve `403 FORBIDDEN`, membro inexistente devolve `404 MEMBER_NOT_FOUND`, `memberId` inválido devolve `400 VALIDATION_ERROR`. CPF, CNPJ e demais dados sensíveis não podem ser alterados por payload de atualização do CPF. CNPJ pode ser atualizado e repetido entre membros.

* **IT-FAC-31 — Contas elegíveis para vínculo via `IamFacade` + `PeopleManagementFacade`:** Com as facades reais, `GET /api/v1/members/:memberId/linkable-users` lista somente contas `ACTIVE`, sem vínculo e com perfil compatível, aplica busca por e-mail e calcula `meta.total` depois dos filtros; paginação não repete nem omite candidatos. A resposta não contém `memberId` nem dados da pessoa vinculada. Busca menor que 2 caracteres ou parâmetros inválidos → `400`; pessoa inexistente → `404`; membro inativo ou `ADMINISTRATIVE_STAFF` consultando pessoa `COORDINATOR` → `403`; membro já vinculado → `409`. O `PATCH .../link-user` revalida e rejeita uma conta que deixou de ser elegível entre busca e confirmação.

## 3.4 Idempotência e Trilha de Auditoria (ADR-009)

* **IT-IDEMP-01 — Retentativa de criação com mesma `X-Idempotency-Key`:** Enviar duas requisições `POST /api/v1/enrollments` idênticas com o mesmo cabeçalho `X-Idempotency-Key`; validar que apenas uma linha é inserida no PostgreSQL, que a criação permanece `PENDING` sem abater vaga e que a segunda chamada retorna o mesmo `enrollmentId`. Na ativação, o replay não abate vaga novamente. Repetir o teste para criação de `Lesson`, `Member`, `User`, `Course`, `ClassroomGroup` e `Report`.

* **IT-IDEMP-02 — Retentativa de transição de estado:** Enviar duas requisições idênticas de mudança de estado (ex.: cancelamento/trancamento de matrícula ou solicitação de justificativa) com a mesma `X-Idempotency-Key`; validar unicidade na tabela de eventos/auditoria, ausência de efeito colateral duplicado e preservação de `actor_id` e `correlation_id`.

* **IT-IDEMP-03 — Chave `X-Idempotency-Key` inválida ou ausente:** Rejeitar requisições mutáveis (`POST`, `PUT`, `PATCH`, `DELETE`) sem cabeçalho `X-Idempotency-Key` ou com valor fora do formato `UUIDv4` (`400 Bad Request`) antes de mutar qualquer estado no banco.

* **IT-IDEMP-04 — Reuso indevido da chave (ADR-015):** A mesma `X-Idempotency-Key` usada em outra operação (outro alvo ou outro tipo de evento) deve responder `422 <BC>_IDEMPOTENCY_KEY_CONFLICT` sem efeito colateral; o replay legítimo (mesmo alvo e mesmo tipo) responde como a operação original (ex.: `204`, nunca `409`).

## 3.5 Fila e Checkpoints de Relatórios no PostgreSQL (ADR-006)

* **IT-REP-01 — Corte síncrono vs. assíncrono (1.000 linhas):** Testar exatamente `999` linhas (`200 OK` com `status: "COMPLETED"` e `downloadUrl` preenchida imediatamente), `1.000` linhas (`202 Accepted` com `status: "PENDING"` e `downloadUrl: null` em `report_jobs`) e `1.500` linhas (`202 Accepted` com `status: "PENDING"` e `downloadUrl: null`).

* **IT-REP-02 — Processamento em lotes de 250 e retomada por checkpoint:** Simular interrupção do *worker* após processar 500 de 1.200 registros (`last_processed_cursor` e `processed_rows = 500` salvos após o segundo lote de 250); reiniciar o *worker* e verificar que ele retoma a partir do registro 501 sem duplicar nem omitir linhas no arquivo final no S3.

* **IT-REP-04 — Listagem paginada de relatórios (`GET /api/v1/reports`, ADR-020):** `COORDINATOR` vê relatórios de todos os solicitantes; `ADMINISTRATIVE_STAFF` e `TEACHER` veem só os próprios (relatórios de outro solicitante nunca aparecem, nem no `total`); ator sem `memberId` recebe `200` com `data: []` e `total: 0`; `STUDENT` recebe `403 FORBIDDEN`; padrões `page=1`/`limit=20`, `limit=100` aceito, `limit=101` e `page=0` com `400 VALIDATION_ERROR`, `page` além do total com `200` e `data: []`; filtros `status`, `type` e `format` combinados, valor fora do enum com `400`; ordenação `createdAt` decrescente com desempate por `reportId` (dois relatórios com o mesmo `createdAt`); itens sem `downloadUrl`, `fileUrl` e `lastProcessedCursor`; relatório `EXPIRED` continua listado com `status: "EXPIRED"`.

* **IT-REP-03 — Rotina de expiração:** Executar o job de limpeza sobre relatórios `COMPLETED` com `expires_at < NOW()` e validar remoção no S3, `file_url = null` e transição para `EXPIRED`, mantendo intactos os relatórios `COMPLETED` ainda dentro do prazo (`expires_at > NOW()`).

# 4. Testes End-to-End (E2E — Fluxos Críticos de Ponta a Ponta)

* **E2E-01 — Jornada Completa da Matrícula ao Diário de Frequência:**

  1. `COORDINATOR` autentica via `POST /api/v1/auth/login` (Cookie `HttpOnly`), cria curso (`Course`), adiciona disciplinas com pré-requisito (`Subject`) e abre turma (`ClassroomGroup`) alocando professor e horário.

  2. `ADMINISTRATIVE_STAFF` cadastra aluno (`Member` + `User`), cria matrícula (`PENDING`) e ativa (`ACTIVE`), verificando redução de 1 vaga na turma.

  3. `TEACHER` agenda aula (`SCHEDULED`) dentro do horário de expediente escolar, anexa material de apoio, marca como ministrada (`TAUGHT`) e lança falta (`ABSENT`) para o aluno.

  4. `STUDENT` consulta sua frequência, visualiza o registro/alerta (`lowAttendanceRisk`) e submete justificativa (`AbsenceJustification`) com comprovante anexado.

  5. `ADMINISTRATIVE_STAFF` aprova a justificativa; sistema atualiza frequência para `EXCUSED_ABSENCE` e recalcula o percentual de presença do aluno.

* **E2E-02 — Bloqueio de Matrícula por Pré-requisito, Choque de Horário e Falta de Vagas:**

  1. Tentar matricular aluno em disciplina sem ter `COMPLETED` o pré-requisito -> API retorna `422 Unprocessable Entity` (`ENROLLMENT_SUBJECTS_VALIDATION_FAILED`) e não cria matrícula.

  2. Tentar matricular aluno em duas disciplinas no mesmo `scheduleSlot` -> API retorna `422 Unprocessable Entity` (`ENROLLMENT_SUBJECTS_VALIDATION_FAILED`).

  3. Tentar ativar matrícula em turma com `availableSeats === 0` -> API retorna `422 Unprocessable Entity` (`ENROLLMENT_CLASSROOM_OR_COURSE_UNAVAILABLE`) e mantém matrícula `PENDING` e `enrolledCount === maxCapacity`.

* **E2E-03 — Ciclo de Trancamento, Liberação de Vaga, Reativação e Cancelamento:**

  1. Turma com `maxCapacity = 1` recebe aluno A (`ACTIVE`, `availableSeats = 0`).

  2. Aluno A solicita o trancamento informando `reason` (`lockRequest` `PENDING`, vaga ainda ocupada); a secretaria aprova pela Caixa de Entrada -> matrícula `LOCKED` e vaga liberada (`availableSeats = 1`). Aluno A tentando `PATCH /api/v1/enrollments/:enrollmentId/lock` direto recebe `403 FORBIDDEN`.

  3. Aluno B ocupa a vaga (`ACTIVE`, `availableSeats = 0`).

  4. Tentativa de reativar aluno A falha por falta de vagas (`422`) sem alterar `status` (`LOCKED`) nem `enrolledCount`.

  5. `COORDINATOR` tenta cancelar matrícula sem `reason` -> rejeitado (`400`); cancela com `reason` válido -> transita para `CANCELED` (estado terminal) e bloqueia operações posteriores sobre ela (`409`).

* **E2E-04 — Solicitação, Consulta por `reportId`, Polling e Download de Relatório Extenso:**

  1. `COORDINATOR` solicita `ATTENDANCE_SHEET` em `PDF` com ≥ 1.000 linhas -> recebe `202 Accepted` com `reportId`, `status: "PENDING"` e `downloadUrl: null`.

  2. Consulta `GET /api/v1/reports/:reportId` até `status === 'COMPLETED'`.

  3. Aciona `GET /api/v1/reports/:reportId/download` e valida recebimento da URL pré-assinada funcional do S3; após expiração (`EXPIRED`), valida resposta `410 Gone` (`REPORT_EXPIRED`).

# 5. Testes de Concorrência, Consistência e Desempenho

* **CONC-01 — Disputa pela Última Vaga na Turma (`OptimisticLockError` — ADR-003):**

  * **Cenário:** Configurar uma `ClassroomGroup` com `maxCapacity = 10` e `enrolledCount = 9` (apenas 1 vaga restante). Disparar **10 requisições simultâneas (`Promise.all`)** de efetivação de matrícula para 10 alunos distintos.

  * **Resultado Esperado:** Exatamente **1** transação é concluída com sucesso (`enrolledCount = 10`, `version` incrementada em `+1`); as outras **9** falham de forma controlada por conflito de versão (`OptimisticLockError` -> `409 Conflict`) ou falta de vagas (`422`), garantindo que `enrolledCount` nunca ultrapasse `maxCapacity` e que apenas 1 matrícula fique `ACTIVE` pela última vaga.

* **CONC-02 — Consumo Paralelo da Fila de Relatórios (`FOR UPDATE SKIP LOCKED` — ADR-006):**

  * **Cenário:** Inserir 5 jobs `PENDING` na tabela `report_jobs` e iniciar **3 instâncias concorrentes de *workers*** simultaneamente.

  * **Resultado Esperado:** Cada job é capturado e processado por **apenas 1 worker** (sem duplicidade de execução, sem colisão de *lock* e sem `processedRows` duplicado).

* **CONC-03 — Rajada de Cliques Duplos com Mesma `X-Idempotency-Key` (ADR-009):**

  * **Cenário:** Disparar **5 requisições simultâneas** para `POST /api/v1/enrollments` compartilhando exatamente o mesmo `X-Idempotency-Key` (simulando duplo clique ou *retry* agressivo de rede).

  * **Resultado Esperado:** Apenas 1 matrícula é criada no PostgreSQL, a constraint `UNIQUE` intercepta as demais inserções (código `23505`) e todas as respostas retornam o mesmo recurso sem duplicar registros ou abater vagas extras.

* **CONC-04 — Agendamento Simultâneo de Aulas no Mesmo Horário:**

  * **Cenário:** Dois operadores tentam agendar aulas diferentes para a mesma turma (ou mesmo professor) no mesmo dia e intervalo de horário simultaneamente.

  * **Resultado Esperado:** Apenas 1 agendamento é efetivado e o segundo é rejeitado por conflito de horário (`409 Conflict` / `LESSON_SCHEDULE_CONFLICT`), mantendo a grade da turma e do docente sem sobreposição.

* **PERF-01 — Latência de Consultas sob Carga (SLA 500 ms — Seção 3.1 / ADR-004):**

  * **Cenário:** Popular o banco com volume realista de um ano letivo (ex.: 2.000 alunos, 80 turmas, 15.000 aulas e 300.000 registros de frequência) e executar usuários virtuais concorrentes consultando matrículas, cronograma e frequência paginados.

  * **Resultado Esperado:** Tempo de resposta **p95 ≤ 500 ms** em todas as rotas de leitura, validando o uso dos índices B-Tree compostos sem varreduras sequenciais (*Seq Scan*) custosas e mantendo o consumo de RAM dentro do limite da instância de **2 GB**.

# 6. Testes E2E do Frontend (Navegador)

Playwright contra o `singular/web` servido pelo Vite e o `singular/core` real, com banco efêmero e MinIO do `docker-compose.yaml` (ADR-032). Cada cenário começa de um banco semeado com uma conta por perfil, um curso, uma turma `OPEN` com vaga, uma disciplina ofertada e um aluno sem matrícula. Seletores só por papel e rótulo acessível (`getByRole`, `getByLabel`), o que também verifica a acessibilidade da Seção 10.3 do `05`. Telas e rotas citadas estão no `05`.

* **E2E-WEB-01 — Login, sessão restaurada e menu por perfil:** Para cada perfil, entrar com e-mail e senha, conferir o nome no cabeçalho e só os itens de menu da Seção 5.2 do `05`; recarregar a página e continuar logado (`GET /api/v1/auth/me`); abrir pela URL uma rota de outro perfil e ver a página "Sem permissão" (Seção 4 do `05`); credencial errada mostra "E-mail ou senha incorretos, ou conta inativa"; "Sair" volta ao login e recarregar não restaura a sessão.

* **E2E-WEB-02 — Página Inicial por perfil:** Indicadores e atalhos do perfil (`05` Seção 5.3) com os números do banco semeado; "Aulas canceladas (este mês)" conta só o mês corrente; clicar no indicador de pendências da secretaria abre a aba certa da Caixa de Entrada.

* **E2E-WEB-03 — Matricular aluno e ativar:** Secretaria abre "Matricular Aluno", escolhe aluno, curso, turma e disciplina, salva e vê a matrícula `Pendente` em "Registro de Matrículas" com nome, e-mail e telefone do aluno e sem coluna de ID; ativa e vê `Ativa`; tentar matricular de novo o mesmo aluno na mesma turma mostra a mensagem do `409 ENROLLMENT_DUPLICATE_IN_TERM` com o formulário ainda preenchido.

* **E2E-WEB-04 — Planejar aula com sala, anexar material e baixar:** Professor agenda aula com sala, anexa dois arquivos (um por vez, upload direto ao S3), troca a sala e marca a aula como ministrada; o aluno matriculado abre "Materiais Didáticos", vê a sala e os dois arquivos com nome e baixa os dois.

* **IT-LES-02 — Cronograma de aulas:** `GET /api/v1/lessons` retorna `SCHEDULED` e `TAUGHT` conforme `status`, inclui rótulos de curso/disciplina/turma, aplica paginação e período; professor só vê o próprio cronograma, aluno exige matrícula `ACTIVE` na turma/disciplina e outros perfis não podem consultar escopos fora de sua autorização.
* **E2E-WEB-05 — Frequência no contexto da aula:** Professor abre o Cronograma, escolhe uma aula ministrada e acessa `/aulas/:lessonId/frequencia`; nas abas "Chamada" e "Registros", marca presença/falta/falta parcial, salva e vê os estados. A tela "Minha Frequência" continua disponível ao aluno sem filtros por UUID.

* **E2E-WEB-06 — Justificativa e Caixa de Entrada:** Aluno justifica uma falta com comprovante; a secretaria vê o contador da aba "Justificativas de falta", abre o comprovante, aprova; o aluno vê "Falta justificada" e a justificativa "Aprovada". Reprovar sem parecer é bloqueado no diálogo.

* **E2E-WEB-07 — Pedido de trancamento:** Aluno pede o trancamento com motivo e vê "Aguardando análise"; desiste e pode pedir de novo; pede outra vez; a coordenação aprova pela aba "Trancamentos" da Caixa de Entrada e a matrícula aparece `Trancada` para os dois; um segundo pedido aberto em outra aba do navegador mostra a mensagem do `409 ENROLLMENT_LOCK_REQUEST_ALREADY_PENDING` e recarrega o histórico.

* **E2E-WEB-08 — Pessoa sem conta e "Criar conta":** Secretaria cadastra uma pessoa, vê "Sem conta" e o botão "Criar conta" na linha, cria a conta com senha inicial e vê "Com conta"; a nova conta entra no sistema. Com falha simulada no vínculo, "Tentar vincular de novo" conclui sem criar segunda conta.

* **E2E-WEB-09 — Relatório com *polling*:** Secretaria solicita um relatório, vê o progresso atualizar a cada 15 segundos com a aba visível (e parar com a aba oculta) e baixa o arquivo quando fica pronto.

* **E2E-WEB-10 — Erros e sessão expirada:** Com a API respondendo `503`, a tela mostra a mensagem em pt-BR e o `correlationId`; com o cookie expirado no meio do uso, a próxima ação leva ao login e, depois de entrar, volta à rota em que estava.
