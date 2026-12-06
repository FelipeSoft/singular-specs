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

   * intervalo e expediente escolar da aula: `endTime === startTime` (`400`), `endTime < startTime` (`400`), seg–sex `07:00`–`17:00` (válido) vs. `06:59`/`17:01` (`422`), sáb `07:00`–`14:00` (válido) vs. `14:01` (`422`) e domingo (`422`);

   * validade de relatório/token: `now < expiresAt`, `now === expiresAt` e `now > expiresAt`.

5. **Isolamento Estrito entre Bounded Contexts:** Nenhum teste ou implementação pode importar repositório interno de outro *Bounded Context* contornando sua *Facade* pública ou *QueryFacade* interna correspondente.

6. **Critério de Aceite de Execução:** Nenhuma *feature* ou refatoração de costura entre *Bounded Contexts* é considerada pronta enquanto os cenários de falha/borda associados a ela não estiverem passando de forma determinística.

## 1.3 Matriz de Rastreabilidade de Costuras via Facades (BC ↔ BC)

Para que seja possível verificar a integridade das costuras entre os *Bounded Contexts* apenas inspecionando os cenários de teste, cada *Facade* e cada par consumidor/produtor está mapeado diretamente aos cenários de integração e E2E:

| Consumidor (`Bounded Context` / `Service`) | *Facade* Consumida (`BC` Produtor) | Métodos / Contratos Envolvidos | Cenários que Verificam a Costura | 
| ----- | ----- | ----- | ----- | 
| `Enrollments` (`CreateEnrollmentService`, `AddEnrollmentSubjectService`, `RemoveEnrollmentSubjectService`, `ActivateEnrollmentService`, `LockEnrollmentService`, `ReactivateEnrollmentService`, `CancelEnrollmentService`) | `AcademicCatalogFacade` (`Academic Catalog`) | `validateEnrollmentSelection`, `reserveClassroomSeat`, `releaseClassroomSeat`, `getTermMinimumRequirements` | `IT-FAC-01`, `IT-FAC-02`, `IT-FAC-06`, `IT-FAC-07`, `E2E-02`, `E2E-03`, `CONC-01` | 
| `Enrollments` (`CreateEnrollmentService`, `GetEnrollmentService`) | `PeopleManagementFacade` (`People Management`) | `validateMemberForEnrollment`, `validateStudentMembership` | `IT-FAC-08`, `IT-SEC-02`, `E2E-02` | 
| `Enrollments` (`ConcludeEnrollmentService`) | `LessonsFacade` (`Lessons`) & `AttendanceTrackingFacade` (`Attendance Tracking`) | `hasScheduledLessonsForEnrollment`, `evaluateEnrollmentAttendanceClosure` | `IT-FAC-09`, `IT-FAC-10` | 
| `Lessons` (`ScheduleLessonService`, `ListTaughtLessonsHistoryService`) | `AcademicCatalogFacade` (`Academic Catalog`) & `PeopleManagementFacade` (`People Management`) | `validateClassroomAndSubjectForLesson`, `validateTeacherForAssignment` | `IT-FAC-11`, `CONC-04` | 
| `Lessons` (`MarkLessonAsTaughtService`, `CancelLessonService`) | `EnrollmentsFacade` (`Enrollments`) & `AttendanceTrackingFacade` (`Attendance Tracking`) | `listActiveStudentsForClassroomSubject`, `initializeLessonAttendance`, `cancelLessonAttendancePendencies` | `IT-FAC-03`, `IT-FAC-12`, `E2E-01` | 
| `Lessons` (`GetLessonDetailsService`, `ListTaughtLessonsHistoryService`) | `EnrollmentsFacade` (`Enrollments`) & `LessonsFacade` (`Lessons`) | `validateActiveStudentEnrollment`, `validateStudentLessonAccess` | `IT-FAC-13`, `IT-SEC-02` | 
| `Attendance Tracking` (`RecordAttendanceService`, `UpdateAttendanceService`, `RequestAbsenceJustificationService`) | `LessonsFacade` (`Lessons`) & `EnrollmentsFacade` (`Enrollments`) | `validateLessonForAttendance`, `validateActiveStudentEnrollment` | `IT-FAC-14`, `IT-FAC-15`, `E2E-01` | 
| `Attendance Tracking` (`ApproveAbsenceJustificationService`, `RejectAbsenceJustificationService`, `GetStudentAttendanceSummaryService`) | `AcademicCatalogFacade` (`Academic Catalog`) & `EnrollmentsFacade` (`Enrollments`) | `getAttendanceMinimumThreshold`, `validateActiveStudentEnrollment` | `IT-FAC-04`, `IT-FAC-16`, `E2E-01` | 
| `People Management` (`RegisterMemberService`, `LinkUserToMemberService`, `UpdateMemberDetailsService`, `InactivateMemberService`, `ReactivateMemberService`) | `IamFacade` (`Identity & Access Management`) & `LessonsFacade` (`Lessons`) | `validateUserForMemberLink`, `syncMemberEmail`, `revokeUserAccessForMember`, `restoreUserAccessForMember`, `hasScheduledLessonsForTeacher` | `IT-FAC-05`, `IT-FAC-17`, `IT-FAC-18` | 
| `Identity & Access Management` (`AuthenticateUserService`) | `PeopleManagementFacade` (`People Management`) & `TokenSignerFacade` (`IAM`) | `findMemberByUserId`, `signAccessToken` | `IT-FAC-19`, `IT-SEC-03` | 
| `Academic Catalog` (`RemoveCourseSubjectService`, `CloseClassroomGroupService`, `CancelClassroomGroupService`) | `LessonsFacade` (`Lessons`) & `EnrollmentsFacade` (`Enrollments`) | `hasLessonsForSubjectInCourse`, `hasActiveEnrollmentsForClassroom`, `areAllScheduledLessonsCompletedForClassroom` | `IT-FAC-20`, `IT-FAC-21` | 
| `Reports` (`RequestReportService`, `ProcessReportJobService`, `DownloadReportService`, `ExpireReportService`) | `PeopleManagementFacade`, `AcademicCatalogFacade`, `EnrollmentsFacade` & `ObjectStorageFacade` | `validateRequesterScope`, `validateTeacherScope`, `getEnrollmentSnapshotsForReport`, `getMembersForReport` | `IT-FAC-22`, `IT-FAC-23`, `IT-REP-01`, `IT-REP-02`, `IT-REP-03`, `E2E-04` | 

# 2. Testes Unitários (Camada de Domínio)

## 2.1 Bounded Context: Enrollments

* **UT-ENR-01 — Criação de matrícula válida (`Enrollment.create`):** Deve gerar `enrollmentId` no formato `UUIDv7`, iniciar com status `PENDING`, `statusReason = null`, preencher `createdAt`/`updatedAt` e emitir `EnrollmentCreated`.

* **UT-ENR-02 — Ativação de matrícula (`activate`):** Deve transitar de `PENDING` para `ACTIVE` e emitir `EnrollmentActivated`.

* **UT-ENR-03 — Adição e remoção de disciplinas (`addSubject` / `removeSubject`):** Deve permitir alterar `subjectIds` apenas nos estados `PENDING` ou `ACTIVE`; deve impedir duplicação de `subjectId` na adição; deve rejeitar a remoção da última disciplina restante (`subjectIds.length === 1`) ou de `subjectId` inexistente na matrícula; deve rejeitar alterações em matrículas `LOCKED`, `CANCELED`, `COMPLETED` ou `FAILED`.

* **UT-ENR-04 — Trancamento e reativação (`lock` / `reactivate`):** Deve exigir `reason` não vazio em `lock(reason)`, transitar `ACTIVE` → `LOCKED` armazenando `statusReason`, emitir `EnrollmentLocked`, e `LOCKED` → `ACTIVE` limpando `statusReason` para `null` e emitindo `EnrollmentActivated`. Deve proibir `PENDING` → `LOCKED`.

* **UT-ENR-05 — Cancelamento com motivo obrigatório (`cancel`):** Deve exigir `reason` não vazio/não apenas espaços em branco, transitar para `CANCELED` a partir de `PENDING`, `ACTIVE` ou `LOCKED` e emitir `EnrollmentCanceled`. Deve rejeitar cancelamento sem motivo ou a partir de estados terminais.

* **UT-ENR-06 — Encerramento letivo (`complete` / `fail`):** Deve permitir transição apenas a partir de `ACTIVE`, emitindo `EnrollmentCompleted` ou `EnrollmentFailed`, e bloquear qualquer transição posterior a partir dos estados terminais (`CANCELED`, `COMPLETED`, `FAILED`), além de bloquear `PENDING` → `COMPLETED`/`FAILED`, `LOCKED` → `COMPLETED`/`FAILED` e autotransições (`X` → `X`).

## 2.2 Bounded Context: Lessons

* **UT-LES-01 — Criação de aula agendada (`Lesson.create`):** Deve nascer com `UUIDv7`, status `SCHEDULED` e `fileIds` vazio.

* **UT-LES-02 — Validação de intervalo horário e duração:** Deve rejeitar criação quando `endTime <= startTime`, `lessonDurationMinutes <= 0` ou duração incompatível com o intervalo.

* **UT-LES-03 — Validação de expediente escolar (`LESSON_OUTSIDE_OPERATING_HOURS`):** Deve aceitar agendamentos e atualizações dentro da janela operacional do colégio (segunda a sexta `07:00`–`17:00` e sábado `07:00`–`14:00`, incluindo os limites exatos) e rejeitar horários anteriores a `07:00`, posteriores a `17:00` (seg–sex) ou `14:00` (sábado), bem como qualquer agendamento aos domingos.

* **UT-LES-04 — Gestão de anexos (`addFile` / `removeFile`):** Deve permitir adicionar e remover `fileId` nos estados `SCHEDULED` e `TAUGHT`, e proibir modificações no estado `CANCELED`, adição de `fileId` duplicado ou remoção de `fileId` inexistente.

* **UT-LES-05 — Marcar aula como ministrada (`teach`):** Deve exigir `content` não vazio, rejeitar marcação de aula agendada para data futura (`LESSON_FUTURE_LESSON_CANNOT_BE_TAUGHT`), transitar `SCHEDULED` → `TAUGHT` e proibir retrocesso `TAUGHT` → `SCHEDULED`, `TAUGHT` → `CANCELED` ou autotransição.

* **UT-LES-06 — Cancelar aula (`cancel`):** Deve exigir `reason` não vazio, transitar `SCHEDULED` → `CANCELED` e proibir qualquer transição posterior (`CANCELED` → `SCHEDULED`, `CANCELED` → `TAUGHT` ou autotransição).

## 2.3 Bounded Context: Attendance Tracking

* **UT-ATT-01 — Registro inicial de chamada:** Deve iniciar em `PENDING` (`Attendance.create`) e transitar para `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`.

* **UT-ATT-02 — Retificação de chamada:** Deve permitir alternar entre `PRESENT`, `ABSENT` e `PARTIAL_ABSENCE`, mas proibir retorno para `PENDING`, autotransição (`X` → `X`) ou alteração a partir de `EXCUSED_ABSENCE`.

* **UT-ATT-03 — Abertura de justificativa (`justifyAbsent`):** Deve permitir criar `AbsenceJustification` (`PENDING`) apenas quando a frequência estiver em `ABSENT` ou `PARTIAL_ABSENCE` e com `reason` não vazio; deve rejeitar se estiver em `PENDING`, `PRESENT` ou `EXCUSED_ABSENCE`.

* **UT-ATT-04 — Aprovação de justificativa (`approve` + `markAsExcusedAbsence`):** Deve transitar `AbsenceJustification` de `PENDING` → `APPROVED` e `Attendance` para o estado terminal `EXCUSED_ABSENCE`, bloqueando alterações posteriores na frequência ou na justificativa.

* **UT-ATT-05 — Indeferimento de justificativa (`reject`):** Deve exigir `response` não vazio, transitar `AbsenceJustification` de `PENDING` → `REJECTED` e manter `Attendance` inalterada em `ABSENT` ou `PARTIAL_ABSENCE`.

## 2.4 Bounded Context: People Management

* **UT-MEM-01 — Criação de membro (`Member.create`):** Deve validar dígitos verificadores de `cpf` ou `cnpj` (exigindo exclusividade mútua quando aplicável), exigir campos desnormalizados de telefone e endereço e iniciar com status `ACTIVE`. Deve rejeitar CPF/CNPJ inválidos ou campos obrigatórios vazios.

* **UT-MEM-02 — Vínculo único com usuário (`linkUser`):** Deve vincular `userId` quando `userId === null` e rejeitar tentativa de sobrescrever um `userId` já vinculado.

* **UT-MEM-03 — Ciclo de vida (`inactivate` / `reactivate`):** Deve alternar `ACTIVE` ↔ `INACTIVE` e rejeitar autotransições (`ACTIVE` → `ACTIVE` ou `INACTIVE` → `INACTIVE`).

## 2.5 Bounded Context: Identity & Access Management

* **UT-IAM-01 — Criação e hash de senha (`User.create`):** Deve validar complexidade mínima da senha (rejeitando senhas curtas/fracas), gerar `passwordHash` via `Argon2id` (nunca armazenando `plainPassword`) e iniciar como `ACTIVE`.

* **UT-IAM-02 — Verificação de senha (`verifyPassword`):** Deve retornar `true` para senha correta e `false` para senha incorreta ou vazia.

* **UT-IAM-03 — Atualização de credenciais (`updateAuthenticationPair`):** Deve atualizar e-mail e/ou gerar novo hash `Argon2id`, rejeitando chamada com ambos os parâmetros nulos ou vazios.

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

* **IT-DB-02 — Restrições de unicidade no PostgreSQL:** Validar rejeição de duplicidade para `users.email`, `members.cpf`, `members.cnpj`, `members.user_id`, `attendances(lesson_id, member_id)` e `classroom_subject_offerings(classroom_group_id, schedule_slot)`.

## 3.2 Comunicação entre Bounded Contexts via Facades (Todas as Costuras)

* **IT-FAC-01 — Efetivação de matrícula e abate de vaga via `AcademicCatalogFacade`:** Ao chamar `ActivateEnrollmentService`, validar que `reserveClassroomSeat` atualiza `enrolled_count + 1` e `version + 1` em `classroom_groups`; se a reserva falhar por falta de vaga (`422`) ou conflito de versão (`409`), a matrícula deve permanecer `PENDING` sem alterar `enrolled_count`.

* **IT-FAC-02 — Liberação de vaga no cancelamento/trancamento via `AcademicCatalogFacade`:** Ao chamar `LockEnrollmentService` ou `CancelEnrollmentService` em matrícula `ACTIVE`, validar chamada a `releaseClassroomSeat` (`enrolled_count - 1`, `version + 1`) e gravação em `enrollment_events`; ao cancelar/trancar matrícula já `LOCKED` ou `PENDING`, validar que a vaga não é decrementada abaixo do devido.

* **IT-FAC-03 — Aula ministrada gerando lista de chamada via `EnrollmentsFacade` + `AttendanceTrackingFacade`:** Ao chamar `MarkLessonAsTaughtService`, validar que `listActiveStudentsForClassroomSubject` retorna apenas alunos com matrícula `ACTIVE` na turma e disciplina (excluindo alunos `PENDING`, `LOCKED`, `CANCELED` ou de outra disciplina) e que `initializeLessonAttendance` cria registros `Attendance` (`PENDING`) apenas para eles.

* **IT-FAC-04 — Aprovação de justificativa abonando falta e limiar mínimo via `AcademicCatalogFacade`:** Ao chamar `ApproveAbsenceJustificationService`, validar atualização atômica de `absence_justifications.status = 'APPROVED'`, `attendances.status = 'EXCUSED_ABSENCE'`, recálculo de percentual e consulta via `getAttendanceMinimumThreshold`.

* **IT-FAC-05 — Inativação e reativação de membro integradas ao `IamFacade` e `LessonsFacade`:** Ao chamar `InactivateMemberService` para professor com aula `SCHEDULED` futura sem substituto, validar bloqueio via `hasScheduledLessonsForTeacher` (`422 MEMBER_BLOCKING_FUTURE_LESSONS`) sem alterar `Member` nem `User`; quando sem bloqueio e com `userId` vinculado, validar revogação via `revokeUserAccessForMember` (`users.status = 'INACTIVE'`). Testar também `ReactivateMemberService` + `restoreUserAccessForMember`.

* **IT-FAC-06 — Validação de seleção na criação e adição de disciplina via `AcademicCatalogFacade`:** Em `CreateEnrollmentService` e `AddEnrollmentSubjectService`, testar que `validateEnrollmentSelection` rejeita curso `INACTIVE`, turma `CLOSED`/`CANCELED` ou sem vagas, disciplina fora da oferta da turma, pré-requisito não `COMPLETED` e conflito de `scheduleSlot`.

* **IT-FAC-07 — Remoção de disciplina respeitando mínimos do período via `AcademicCatalogFacade`:** Em `RemoveEnrollmentSubjectService`, validar consulta a `getTermMinimumRequirements` e bloqueio quando a remoção viola o mínimo de disciplinas/créditos do período ou deixa a matrícula sem disciplinas.

* **IT-FAC-08 — Elegibilidade e duplicidade de matrícula via `PeopleManagementFacade` + `EnrollmentsQueryFacade`:** Em `CreateEnrollmentService`, testar rejeição quando `studentId` não existe (`404`), está `INACTIVE` ou não tem vínculo `STUDENT` (`422`), ou já possui matrícula `PENDING`/`ACTIVE` no mesmo `sortKey` (`409`).

* **IT-FAC-09 — Fechamento letivo bloqueado por aulas ou chamadas pendentes via `LessonsFacade` + `AttendanceTrackingFacade`:** Em `ConcludeEnrollmentService`, testar bloqueio (`422 ENROLLMENT_CLOSURE_PREREQUISITES_NOT_MET`) quando `hasScheduledLessonsForEnrollment` retorna aulas `SCHEDULED` ou quando `evaluateEnrollmentAttendanceClosure` aponta chamadas `PENDING` ou frequência abaixo do mínimo exigido; validar sucesso (`COMPLETED`/`FAILED`) quando tudo está regularizado.

* **IT-FAC-10 — Reativação de matrícula `LOCKED` e disponibilidade de vaga via `AcademicCatalogFacade`:** Em `ReactivateEnrollmentService`, testar sucesso em turma `OPEN` ou `IN_PROGRESS` com `availableSeats > 0` (`enrolled_count + 1`, `version + 1`) e falha quando a turma está `CLOSED`/`CANCELED` ou sem vagas (`422`).

* **IT-FAC-11 — Agendamento de aula validando catálogo, professor, conflito e expediente via `AcademicCatalogFacade` + `PeopleManagementFacade` + `LessonsQueryFacade`:** Em `ScheduleLessonService`, testar falha quando turma está `CLOSED`/`CANCELED`, disciplina não pertence à oferta, professor está `INACTIVE`/não é `TEACHER`/não está alocado, há conflito de horário para turma ou docente (`409 LESSON_SCHEDULE_CONFLICT`) ou o horário viola o expediente escolar (`422 LESSON_OUTSIDE_OPERATING_HOURS`); testar sucesso dentro da janela operacional sem conflitos.

* **IT-FAC-12 — Cancelamento de aula removendo pendência de chamada via `AttendanceTrackingFacade`:** Em `CancelLessonService`, validar transição para `CANCELED`, exigência de motivo (`reason`) e chamada a `cancelLessonAttendancePendencies` sem deixar chamadas `PENDING` órfãs.

* **IT-FAC-13 — Acesso de aluno a detalhes e histórico de aulas via `EnrollmentsFacade` + `LessonsFacade`:** Em `GetLessonDetailsService` e `ListTaughtLessonsHistoryService`, testar que `validateActiveStudentEnrollment` e `validateStudentLessonAccess` liberam apenas aulas de turmas/disciplinas com matrícula `ACTIVE` do aluno e bloqueiam acesso indevido.

* **IT-FAC-14 — Registro de frequência validando aula `TAUGHT` e matrícula `ACTIVE` via `LessonsFacade` + `EnrollmentsFacade`:** Em `RecordAttendanceService`, testar bloqueio quando aula ainda está `SCHEDULED` ou `CANCELED` (`409 ATTENDANCE_LESSON_NOT_TAUGHT`), quando o aluno não possui matrícula `ACTIVE` na turma/disciplina, quando o professor não é o titular ou quando o prazo regimental expirou (`422 ATTENDANCE_DEADLINE_EXCEEDED`).

* **IT-FAC-15 — Retificação de frequência e solicitação de justificativa via `LessonsFacade` + `AttendanceQueryFacade`:** Em `UpdateAttendanceService`, testar bloqueio em `EXCUSED_ABSENCE`, bloqueio quando há justificativa `PENDING` (`409 ATTENDANCE_PENDING_JUSTIFICATION_EXISTS`) e exceção para `COORDINATOR` fora do prazo regimental; em `RequestAbsenceJustificationService`, testar bloqueio em frequência `PRESENT`/`PENDING`/`EXCUSED_ABSENCE`, duplicidade de justificativa `PENDING`/`APPROVED`, prazo excedido ou arquivo inexistente no `ObjectStorageFacade`.

* **IT-FAC-16 — Indeferimento de justificativa e resumo de frequência via `AttendanceQueryFacade` + `AcademicCatalogFacade`:** Em `RejectAbsenceJustificationService`, testar manutenção de `ABSENT`/`PARTIAL_ABSENCE` sem abono e persistência de `response`; em `GetStudentAttendanceSummaryService`, validar cálculo de `attendancePercentage`, flag `lowAttendanceRisk` abaixo de 75% e filtro de escopo por perfil.

* **IT-FAC-17 — Cadastro e vínculo de membro com `IamFacade` + `PeopleQueryFacade`:** Em `RegisterMemberService` e `LinkUserToMemberService`, testar falha quando `userId` não existe no IAM, está `INACTIVE`, já está vinculado a outro membro (`409`) ou possui `role` incompatível com `memberAffiliationType` (`422 MEMBER_INCOMPATIBLE_USER_ROLE`, ex.: `TEACHER` tentando vincular a `UserRole.STUDENT`).

* **IT-FAC-18 — Atualização cadastral e sincronização de e-mail via `PeopleQueryFacade` + `IamFacade`:** Em `UpdateMemberDetailsService`, testar bloqueio de duplicidade de `email`/`cnpj` (`409`), bloqueio de alteração de `cpf`/`memberAffiliationType` por `STUDENT`/`TEACHER` (`403`) e sincronização via `syncMemberEmail` quando aplicável.

* **IT-FAC-19 — Autenticação e emissão de Cookie `HttpOnly` via `PeopleManagementFacade` + `TokenSignerFacade`:** Em `AuthenticateUserService` e `POST /api/v1/auth/login`, testar sucesso com definição de Cookie `HttpOnly` (validando flag `Secure` por ambiente) e vínculo de `memberId` resolvido via `findMemberByUserId` (e `memberId = null` quando não vinculado), além de falha `401 INVALID_CREDENTIALS` para e-mail inexistente, senha inválida ou usuário `INACTIVE`.

* **IT-FAC-20 — Remoção de disciplina e encerramento/cancelamento de turma via `LessonsFacade` + `EnrollmentsFacade`:** Em `RemoveCourseSubjectService`, testar bloqueio (`422 ACADEMIC_CATALOG_SUBJECT_IN_USE`) quando `hasLessonsForSubjectInCourse` ou `hasActiveEnrollmentsForClassroom` retornam vínculos ativos; em `CloseClassroomGroupService`, testar bloqueio quando restam aulas `SCHEDULED` ou matrículas `ACTIVE`; em `CancelClassroomGroupService`, testar bloqueio quando há matrículas `ACTIVE` ou status diferente de `OPEN`.

* **IT-FAC-21 — Validação de escopo de docente em consultas e relatórios via `AcademicCatalogFacade`:** Em `validateTeacherScope`, testar que um `TEACHER` só obtém autorização para `classroomGroupId` e `subjectId` onde possui alocação ativa, sendo bloqueado (`403 Forbidden`) em turmas/disciplinas de outros docentes.

* **IT-FAC-22 — Solicitação e download de relatório via `PeopleManagementFacade` + `AcademicCatalogFacade` + `ObjectStorageFacade`:** Em `RequestReportService`, testar bloqueio de solicitante `INACTIVE` ou sem perfil permitido (`validateRequesterScope`), bloqueio de `TEACHER` fora do seu escopo (`validateTeacherScope`), validação de parâmetros inválidos (`422`) e, em `DownloadReportService`, bloqueio para terceiro não autorizado (`403`) ou relatório não `COMPLETED` (`409`) / expirado (`410 Gone`).

* **IT-FAC-23 — Extração e geração de relatório em lotes via `ReportsDataExtractorFacade` + `ReportRendererFacade` + `ObjectStorageFacade`:** Em `ProcessReportJobService` e `CompleteOrFailReportService`, validar extração em lotes de 250 linhas, upload do arquivo CSV/PDF ao S3, transição para `COMPLETED` com `fileUrl`/`fileSizeBytes`/`expiresAt` e, em caso de erro de renderização/upload, transição para `FAILED` com `errorMessage` preenchido.

## 3.3 Segurança, RBAC, Ownership e LGPD

* **IT-SEC-01 — Matriz RBAC e Autenticação via Cookie `HttpOnly` nas rotas Fastify:** Garantir retorno `401 Unauthorized` quando o Cookie `HttpOnly` estiver ausente, inválido ou expirado; garantir limpeza do cookie no `POST /api/v1/auth/logout` (`204 No Content`); garantir retorno `403 Forbidden` quando `STUDENT` tenta criar matrícula ou agendar aula, `ADMINISTRATIVE_STAFF` tenta cancelar matrícula ou criar/editar curso (exclusivos `COORDINATOR`) ou `TEACHER` tenta aprovar justificativa de falta.

* **IT-SEC-02 — Isolamento de dados por titularidade (Ownership):** Garantir que um `STUDENT` autenticado receba `403`/`404` ao tentar consultar matrícula, detalhe de aula, frequência ou enviar justificativa de falta pertencente a outro `studentId`, e que um `TEACHER` não consiga lançar chamada, alterar aula ou gerar relatório de turma onde não é docente alocado.

* **IT-SEC-03 — Redaction de dados sensíveis nos logs (LGPD):** Capturar a saída JSON do logger **Pino** durante login, criação de usuário, cadastro de membro e geração de URLs pré-assinadas e verificar que `password`, `plainPassword`, `currentPassword`, `newPassword`, `passwordHash`, `authorization`, `cookie`, `set-cookie`, `cpf`, `cnpj` e URLs pré-assinadas estão mascarados (`[Redacted]`).

## 3.4 Idempotência e Trilha de Auditoria (ADR-009)

* **IT-IDEMP-01 — Retentativa de criação com mesma `X-Idempotency-Key`:** Enviar duas requisições `POST /api/v1/enrollments` idênticas com o mesmo cabeçalho `X-Idempotency-Key`; validar que apenas uma linha é inserida no PostgreSQL, que a vaga é abatida apenas uma vez e que a segunda chamada retorna o mesmo `enrollmentId`. Repetir o teste para criação de `Lesson`, `Member`, `User`, `Course`, `ClassroomGroup` e `Report`.

* **IT-IDEMP-02 — Retentativa de transição de estado:** Enviar duas requisições idênticas de mudança de estado (ex.: cancelamento/trancamento de matrícula ou solicitação de justificativa) com a mesma `X-Idempotency-Key`; validar unicidade na tabela de eventos/auditoria, ausência de efeito colateral duplicado e preservação de `actor_id` e `correlation_id`.

* **IT-IDEMP-03 — Chave `X-Idempotency-Key` inválida ou ausente:** Rejeitar requisições mutáveis (`POST`, `PUT`, `PATCH`, `DELETE`) sem cabeçalho `X-Idempotency-Key` ou com valor fora do formato `UUIDv4` (`400 Bad Request`) antes de mutar qualquer estado no banco.

## 3.5 Fila e Checkpoints de Relatórios no PostgreSQL (ADR-006)

* **IT-REP-01 — Corte síncrono vs. assíncrono (1.000 linhas):** Testar exatamente `999` linhas (`200 OK` com `status: "COMPLETED"` e `downloadUrl` preenchida imediatamente), `1.000` linhas (`202 Accepted` com `status: "PENDING"` e `downloadUrl: null` em `report_jobs`) e `1.500` linhas (`202 Accepted` com `status: "PENDING"` e `downloadUrl: null`).

* **IT-REP-02 — Processamento em lotes de 250 e retomada por checkpoint:** Simular interrupção do *worker* após processar 500 de 1.200 registros (`last_processed_cursor` e `processed_rows = 500` salvos após o segundo lote de 250); reiniciar o *worker* e verificar que ele retoma a partir do registro 501 sem duplicar nem omitir linhas no arquivo final no S3.

* **IT-REP-03 — Rotina de expiração:** Executar o job de limpeza sobre relatórios `COMPLETED` com `expires_at < NOW()` e validar remoção no S3, `file_url = null` e transição para `EXPIRED`, mantendo intactos os relatórios `COMPLETED` ainda dentro do prazo (`expires_at > NOW()`).

# 4. Testes End-to-End (E2E — Fluxos Críticos de Ponta a Ponta)

* **E2E-01 — Jornada Completa da Matrícula ao Diário de Frequência:**

  1. `COORDINATOR` autentica via `POST /api/v1/auth/login` (Cookie `HttpOnly`), cria curso (`Course`), adiciona disciplinas com pré-requisito (`Subject`) e abre turma (`ClassroomGroup`) alocando professor e horário.

  2. `ADMINISTRATIVE_STAFF` cadastra aluno (`Member` + `User`), cria matrícula (`PENDING`) e ativa (`ACTIVE`), verificando redução de 1 vaga na turma.

  3. `TEACHER` agenda aula (`SCHEDULED`) dentro do horário de expediente escolar (`07:00`–`17:00` seg–sex ou `07:00`–`14:00` sáb), anexa material de apoio, marca como ministrada (`TAUGHT`) e lança falta (`ABSENT`) para o aluno.

  4. `STUDENT` consulta sua frequência, visualiza o registro/alerta (`lowAttendanceRisk`) e submete justificativa (`AbsenceJustification`) com comprovante anexado.

  5. `ADMINISTRATIVE_STAFF` aprova a justificativa; sistema atualiza frequência para `EXCUSED_ABSENCE` e recalcula o percentual de presença do aluno.

* **E2E-02 — Bloqueio de Matrícula por Pré-requisito, Choque de Horário e Falta de Vagas:**

  1. Tentar matricular aluno em disciplina sem ter `COMPLETED` o pré-requisito -> API retorna `422 Unprocessable Entity` (`ENROLLMENT_SUBJECTS_VALIDATION_FAILED`) e não cria matrícula.

  2. Tentar matricular aluno em duas disciplinas no mesmo `scheduleSlot` -> API retorna `422 Unprocessable Entity` (`ENROLLMENT_SUBJECTS_VALIDATION_FAILED`).

  3. Tentar ativar matrícula em turma com `availableSeats === 0` -> API retorna `422 Unprocessable Entity` (`ENROLLMENT_CLASSROOM_OR_COURSE_UNAVAILABLE`) e mantém matrícula `PENDING` e `enrolledCount === maxCapacity`.

* **E2E-03 — Ciclo de Trancamento, Liberação de Vaga, Reativação e Cancelamento:**

  1. Turma com `maxCapacity = 1` recebe aluno A (`ACTIVE`, `availableSeats = 0`).

  2. Aluno A tranca matrícula (`LOCKED`) informando `reason` -> vaga é liberada (`availableSeats = 1`).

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