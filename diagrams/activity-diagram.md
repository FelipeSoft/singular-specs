# Diagramas de Atividades — Singular

> **Sistema de Gestão Acadêmica — Colégio Sanquim (Mogi Mirim – SP)**

Este documento reúne os diagramas de atividades em **Mermaid** construídos a partir da especificação técnica, do schema PostgreSQL, dos contratos da API REST e dos cenários de teste do **Singular**, organizados por **Bounded Context** e por **operação**, integrando:

1. Fluxo operacional **e atores/serviços**;

2. **Restrições (pré-condições, permissões, idempotência e conflitos) e garantias (pós-condições, auditoria e efeitos colaterais)**;

3. **Máquinas de estado**.

## 1. Bounded Context: Enrollments

Contexto responsável pelo ciclo de vida das matrículas (`PENDING`, `ACTIVE`, `LOCKED`, `CANCELED`, `COMPLETED`, `FAILED`), enturmação, pré-requisitos, horários e reserva/liberação de vagas sob lock otimista.

### 1.1 Operação: Criar Matrícula (`Enrollment.create` / `CreateEnrollmentService`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) obrigatório; `Member` (`studentId`) `ACTIVE` e `STUDENT`; `Course` (`courseId`) `ACTIVE`; `ClassroomGroup` vinculada ao `courseId`, status `OPEN` e `availableSeats > 0`; `subjectIds` na matriz do curso e ofertadas na turma; pré-requisitos concluídos (`COMPLETED`); sem conflito de `scheduleSlot` ou matrícula `PENDING`/`ACTIVE` duplicada no mesmo período (`sortKey`).

* **Garantias & Máquina de Estados:** Persiste `Enrollment` (`UUIDv7`) com estado inicial `PENDING` e registra evento imutável `EnrollmentCreated` (`actorId`, `correlationId`, `idempotencyKey`); em retentativa com mesma chave, retorna o registro original sem duplicar (`201 Created` / idempotência).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Criar Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro 400: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar matrícula existente\npor X-Idempotency-Key"]
    HasExisting{"Matrícula já\nexiste para a chave?"}
    RetExisting(["Retornar matrícula original persistida\n(sem duplicação)"])

    CheckStudent{"Member (studentId) existe,\nestá ACTIVE e vínculo STUDENT?"}
    ErrStudent["Erro 404/422: Aluno inexistente,\ninativo ou sem vínculo STUDENT"]

    CheckCourse{"Course (courseId)\nestá ACTIVE?"}
    ErrCourse["Erro 404/422: Curso inexistente\nou inativo"]

    CheckClassroom{"ClassroomGroup do courseId,\nstatus OPEN e availableSeats > 0?"}
    ErrClassroom["Erro 404/422: Turma inválida, não OPEN\nou sem vagas disponíveis"]

    CheckSubjects{"Todas as subjectIds pertencem à matriz\ne são ofertadas na ClassroomGroup?"}
    ErrSubjects["Erro 422: Disciplina fora da matriz\nou não ofertada na turma"]

    CheckPrereqs{"Pré-requisitos das subjectIds\nconcluídos (COMPLETED)?"}
    ErrPrereqs["Erro 422: Pré-requisito pendente"]

    CheckConflicts{"Sem conflito de scheduleSlot e sem\nmatrícula PENDING/ACTIVE duplicada\nna mesma turma/período (sortKey)?"}
    ErrConflict["Erro 409/422: Choque de horário ou\nmatrícula duplicada no período"]

    CreatePending["Criar Enrollment (UUIDv7)\ncom status inicial PENDING"]
    SaveAndAudit["Persistir Enrollment (PENDING) e gravar\nevento imutável EnrollmentCreated\n(actorId, correlationId, idempotencyKey)"]
    EndOk(["Fim: Matrícula criada em PENDING (201)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> LookupKey --> HasExisting
    HasExisting -- "Sim" --> RetExisting
    HasExisting -- "Não" --> CheckStudent
    CheckStudent -- "Não" --> ErrStudent --> EndFail
    CheckStudent -- "Sim" --> CheckCourse
    CheckCourse -- "Não" --> ErrCourse --> EndFail
    CheckCourse -- "Sim" --> CheckClassroom
    CheckClassroom -- "Não" --> ErrClassroom --> EndFail
    CheckClassroom -- "Sim" --> CheckSubjects
    CheckSubjects -- "Não" --> ErrSubjects --> EndFail
    CheckSubjects -- "Sim" --> CheckPrereqs
    CheckPrereqs -- "Não" --> ErrPrereqs --> EndFail
    CheckPrereqs -- "Sim" --> CheckConflicts
    CheckConflicts -- "Não" --> ErrConflict --> EndFail
    CheckConflicts -- "Sim" --> CreatePending --> SaveAndAudit --> EndOk
```

### 1.2 Operação: Ativar Matrícula (`Enrollment.activate` / `ActivateEnrollmentService`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** Matrícula estritamente em `PENDING`; `ClassroomGroup` com vaga disponível (`enrolledCount < maxCapacity`) e sem conflito de versão otimista (`version`).

* **Garantias & Máquina de Estados:** Transita `PENDING` → `ACTIVE`, reserva vaga na `ClassroomGroup` (`enrolledCount + 1`, `version + 1`) via lock otimista (lançando `OptimisticLockError` -> `409 Conflict` em colisão) e grava `EnrollmentActivated` na trilha de auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Ativar Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckStatus{"Enrollment está\nestritamente em PENDING?"}
    ErrStatus["Erro 409: Transição inválida\n(esperado estado PENDING)"]

    CheckSeats{"ClassroomGroup possui\nvaga disponível (enrolledCount < maxCapacity)?"}
    ErrNoSeats["Erro 422: Sem vaga disponível\nna ClassroomGroup"]

    Activate["Transitar Enrollment:\nPENDING -> ACTIVE"]
    ReserveSeat{"Reservar vaga com lock otimista\n(enrolledCount + 1, version + 1)\nsem conflito de versão?"}
    ErrLock["Erro 409: OptimisticLockError\n(conflito de concorrência na vaga)"]

    PersistAudit["Persistir Enrollment (ACTIVE) e gravar\nevento EnrollmentActivated na auditoria"]
    EndOk(["Fim: Matrícula ACTIVE (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckStatus
    CheckStatus -- "Não" --> ErrStatus --> EndFail
    CheckStatus -- "Sim" --> CheckSeats
    CheckSeats -- "Não" --> ErrNoSeats --> EndFail
    CheckSeats -- "Sim" --> Activate --> ReserveSeat
    ReserveSeat -- "Não" --> ErrLock --> EndFail
    ReserveSeat -- "Sim" --> PersistAudit --> EndOk
```

### 1.3 Operação: Atualizar Disciplinas da Matrícula (`Enrollment.addSubject` / `Enrollment.removeSubject`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** Matrícula em `PENDING` ou `ACTIVE` (bloqueado em `LOCKED`, `CANCELED`, `COMPLETED`, `FAILED`). Na adição: disciplina ofertada na turma, pré-requisitos atendidos e sem choque de `scheduleSlot`. Na remoção: `subjectIds.length > 1` e respeito ao mínimo de créditos/disciplinas do período.

* **Garantias & Máquina de Estados:** Mantém estado `PENDING` ou `ACTIVE`, atualiza `subjectIds` e `updatedAt`; se já `ACTIVE`, sincroniza registros futuros de `Attendance` apenas para as disciplinas vigentes (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Atualizar Disciplinas da Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckState{"Enrollment está em\nPENDING ou ACTIVE?"}
    ErrState["Erro 409: Estado incompatível\npara alterar disciplinas"]

    ActionType{"Operação é\nadição ou remoção?"}

    CheckAdd{"Disciplina ofertada na turma,\npré-requisitos OK e sem\nconflito de scheduleSlot?"}
    ErrAdd["Erro 422: Falha na validação\nde oferta, pré-requisito ou horário"]
    AddSubj["Adicionar subjectId em subjectIds\ne atualizar updatedAt"]

    CheckRem{"subjectIds.length > 1 e dentro\ndo mínimo de créditos/disciplinas\ndo período?"}
    ErrRem["Erro 422: Violação do limite mínimo\nde disciplinas/créditos"]
    RemSubj["Remover subjectId de subjectIds\ne atualizar updatedAt"]

    IsActive{"Enrollment está\nem estado ACTIVE?"}
    SyncFutureAtt["Sincronizar registros futuros de Attendance\napenas para disciplinas vigentes"]
    Persist["Persistir alterações da matrícula\ne auditoria"]
    EndOk(["Fim: Disciplinas atualizadas (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckState
    CheckState -- "Não" --> ErrState --> EndFail
    CheckState -- "Sim" --> ActionType

    ActionType -- "Adicionar" --> CheckAdd
    CheckAdd -- "Não" --> ErrAdd --> EndFail
    CheckAdd -- "Sim" --> AddSubj --> IsActive

    ActionType -- "Remover" --> CheckRem
    CheckRem -- "Não" --> ErrRem --> EndFail
    CheckRem -- "Sim" --> RemSubj --> IsActive

    IsActive -- "Sim" --> SyncFutureAtt --> Persist --> EndOk
    IsActive -- "Não" --> Persist --> EndOk
```

### 1.4 Operação: Trancar Matrícula (`Enrollment.lock` / `LockEnrollmentService`)

* **Atores Autorizados:** `STUDENT` (apenas própria matrícula), `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** Matrícula estritamente em `ACTIVE`; `reason` obrigatório e não vazio; se `STUDENT`, `actorMemberId` deve corresponder ao `studentId` da matrícula.

* **Garantias & Máquina de Estados:** Transita `ACTIVE` → `LOCKED`, grava `statusReason`, libera vaga na `ClassroomGroup` (`enrolledCount - 1`, `version + 1`) e registra `EnrollmentLocked` na auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Trancar Matrícula\n(STUDENT titular / STAFF / COORDINATOR)"])
    CheckState{"Enrollment está\nestritamente em ACTIVE?"}
    ErrState["Erro 409: Transição inválida\n(esperado estado ACTIVE)"]

    CheckReason{"Motivo (reason) informado\ne não vazio?"}
    ErrReason["Erro 400: Motivo do trancamento\né obrigatório"]

    IsStudent{"Ator possui perfil\nSTUDENT?"}
    CheckOwner{"actorMemberId ===\nenrollment.studentId?"}
    ErrOwner["Erro 403: STUDENT só pode trancar\na própria matrícula"]

    LockState["Transitar Enrollment:\nACTIVE -> LOCKED e gravar statusReason"]
    ReleaseSeat["Liberar vaga na ClassroomGroup\n(enrolledCount - 1, version + 1)"]
    PersistAudit["Persistir Enrollment (LOCKED) e\ngravar evento EnrollmentLocked"]
    EndOk(["Fim: Matrícula LOCKED (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckState
    CheckState -- "Não" --> ErrState --> EndFail
    CheckState -- "Sim" --> CheckReason
    CheckReason -- "Não" --> ErrReason --> EndFail
    CheckReason -- "Sim" --> IsStudent
    IsStudent -- "Sim" --> CheckOwner
    CheckOwner -- "Não" --> ErrOwner --> EndFail
    CheckOwner -- "Sim" --> LockState
    IsStudent -- "Não" --> LockState
    LockState --> ReleaseSeat --> PersistAudit --> EndOk
```

### 1.5 Operação: Reativar Matrícula (`Enrollment.reactivate` / `ReactivateEnrollmentService`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** Matrícula estritamente em `LOCKED`; `ClassroomGroup` em `OPEN` ou `IN_PROGRESS` com `availableSeats > 0` e sem conflito de lock otimista.

* **Garantias & Máquina de Estados:** Transita `LOCKED` → `ACTIVE`, limpa `statusReason` (`null`), reserva vaga (`enrolledCount + 1`, `version + 1`) e registra `EnrollmentActivated` na auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Reativar Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckState{"Enrollment está\nestritamente em LOCKED?"}
    ErrState["Erro 409: Transição inválida\n(esperado estado LOCKED)"]

    CheckClass{"ClassroomGroup está OPEN ou\nIN_PROGRESS e availableSeats > 0?"}
    ErrClass["Erro 422: Turma fechada/cancelada ou\nsem vagas para reativação"]

    Reactivate["Transitar Enrollment: LOCKED -> ACTIVE\ne limpar statusReason (null)"]
    ReserveSeat{"Reservar vaga com lock otimista\n(enrolledCount + 1, version + 1)?"}
    ErrLock["Erro 409: OptimisticLockError\n(conflito de versão na vaga)"]

    PersistAudit["Persistir Enrollment (ACTIVE) e\ngravar evento EnrollmentActivated"]
    EndOk(["Fim: Matrícula ACTIVE (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckState
    CheckState -- "Não" --> ErrState --> EndFail
    CheckState -- "Sim" --> CheckClass
    CheckClass -- "Não" --> ErrClass --> EndFail
    CheckClass -- "Sim" --> Reactivate --> ReserveSeat
    ReserveSeat -- "Não" --> ErrLock --> EndFail
    ReserveSeat -- "Sim" --> PersistAudit --> EndOk
```

### 1.6 Operação: Cancelar Matrícula (`Enrollment.cancel` / `CancelEnrollmentService`)

* **Atores Autorizados:** `COORDINATOR`

* **Restrições:** Matrícula em estado não terminal (`PENDING`, `ACTIVE` ou `LOCKED`); `reason` obrigatório e não vazio.

* **Garantias & Máquina de Estados:** Transita definitivamente para estado terminal `CANCELED` com `statusReason`; se estava `ACTIVE`, libera vaga (`enrolledCount - 1`, `version + 1`); grava `EnrollmentCanceled` (`reason`, `actorId`, `correlationId`) (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Cancelar Matrícula\n(COORDINATOR)"])
    CheckNonTerminal{"Enrollment está em estado não\nterminal (PENDING, ACTIVE ou LOCKED)?"}
    ErrTerminal["Erro 409: Matrícula já em estado\nterminal (CANCELED/COMPLETED/FAILED)"]

    CheckReason{"Motivo (reason) informado\ne não vazio?"}
    ErrReason["Erro 400: Motivo do cancelamento\né obrigatório"]

    WasActive{"Status anterior\nera ACTIVE?"}
    CancelState["Transitar Enrollment para estado\nterminal CANCELED e salvar statusReason"]
    ReleaseSeat["Liberar vaga na ClassroomGroup\n(enrolledCount - 1, version + 1)"]
    PersistAudit["Persistir Enrollment (CANCELED) e\ngravar evento EnrollmentCanceled\n(reason, actorId, correlationId)"]
    EndOk(["Fim: Matrícula CANCELED (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckNonTerminal
    CheckNonTerminal -- "Não" --> ErrTerminal --> EndFail
    CheckNonTerminal -- "Sim" --> CheckReason
    CheckReason -- "Não" --> ErrReason --> EndFail
    CheckReason -- "Sim" --> WasActive --> CancelState
    WasActive -- "Sim" --> ReleaseSeat --> PersistAudit --> EndOk
    WasActive -- "Não" --> PersistAudit --> EndOk
```

### 1.7 Operação: Encerrar Matrícula por Aprovação ou Reprovação (`Enrollment.complete` / `Enrollment.fail`)

* **Atores Autorizados:** `COORDINATOR`

* **Restrições:** Matrícula estritamente em `ACTIVE`; `outcome` válido (`COMPLETED` ou `FAILED`); sem aulas `SCHEDULED` pendentes nem registros de `Attendance` em `PENDING` nas disciplinas da matrícula.

* **Garantias & Máquina de Estados:** Transita definitivamente para estado terminal `COMPLETED` ou `FAILED` e emite `EnrollmentCompleted` ou `EnrollmentFailed` habilitando pré-requisitos para períodos futuros (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Encerrar Matrícula\n(COORDINATOR)"])
    CheckActive{"Enrollment está\nestritamente em ACTIVE?"}
    ErrNotActive["Erro 409: Matrícula não está\nem estado ACTIVE"]

    CheckPendencies{"Existem aulas SCHEDULED ou\nchamadas (Attendance) PENDING\nnas disciplinas da matrícula?"}
    ErrPendencies["Erro 422: Existem aulas ou chamadas\npendentes para encerrar a matrícula"]

    Outcome{"Desfecho (outcome)\nCOMPLETED ou FAILED?"}
    SetCompleted["Transitar para estado terminal\nCOMPLETED e emitir EnrollmentCompleted"]
    SetFailed["Transitar para estado terminal\nFAILED e emitir EnrollmentFailed"]
    Persist["Persistir estado final da matrícula\ne auditoria"]
    EndOk(["Fim: Matrícula encerrada (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckActive
    CheckActive -- "Não" --> ErrNotActive --> EndFail
    CheckActive -- "Sim" --> CheckPendencies
    CheckPendencies -- "Sim" --> ErrPendencies --> EndFail
    CheckPendencies -- "Não" --> Outcome
    Outcome -- "COMPLETED" --> SetCompleted --> Persist --> EndOk
    Outcome -- "FAILED" --> SetFailed --> Persist --> EndOk
```

## 2. Bounded Context: Lessons

Contexto responsável pelo planejamento, edição, materiais de apoio, realização (`TAUGHT`) e cancelamento (`CANCELED`) das aulas presenciais (`SCHEDULED`, `TAUGHT`, `CANCELED`).

### 2.1 Operação: Agendar Aula (`Lesson.create` / `ScheduleLessonService`)

* **Atores Autorizados:** `TEACHER` (titular da turma/disciplina), `COORDINATOR`

* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `ClassroomGroup` em `OPEN` ou `IN_PROGRESS`; `Subject` ofertada na turma; `Member` (`memberId`) `ACTIVE`, `TEACHER` e alocado na disciplina da turma; horário dentro do expediente escolar (seg–sex `07:00`–`17:00`, sáb `07:00`–`14:00`, domingos proibidos) com `startTime < endTime` e `lessonDurationMinutes > 0` coerente; sem conflito de horário (`SCHEDULED`/`TAUGHT`) para turma ou docente.

* **Garantias & Máquina de Estados:** Persiste `Lesson` (`UUIDv7`) com status inicial `SCHEDULED`, tornando o plano visível a alunos matriculados e coordenação (`201 Created`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Agendar Aula\n(TEACHER titular / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro 400: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar aula existente\npor X-Idempotency-Key"]
    HasExisting{"Aula já existe\npara a chave?"}
    RetExisting(["Retornar aula original persistida\n(sem duplicação)"])

    CheckClassAndSubj{"ClassroomGroup OPEN/IN_PROGRESS,\nSubject ofertada e docente ACTIVE\n(TEACHER) alocado na oferta?"}
    ErrAlloc["Erro 403/404/422: Turma, disciplina\nou alocação de docente inválida"]

    CheckInterval{"startTime < endTime e\nlessonDurationMinutes coerente?"}
    ErrInterval["Erro 400: Intervalo ou duração\ninválidos"]

    CheckWindow{"Data/hora no expediente escolar\n(seg-sex 07:00-17:00, sáb 07:00-14:00,\ndomingos proibidos)?"}
    ErrWindow["Erro 422: Fora do expediente\nescolar (LESSON_OUTSIDE_OPERATING_HOURS)"]

    CheckOverlap{"Sem conflito de horário\n(SCHEDULED/TAUGHT) na turma\nou no docente?"}
    ErrOverlap["Erro 409: Choque de horário\npara turma ou docente"]

    CreateLesson["Criar Lesson (UUIDv7)\ncom status inicial SCHEDULED"]
    Persist["Persistir Lesson (SCHEDULED)\ne auditoria"]
    EndOk(["Fim: Aula SCHEDULED (201)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> LookupKey --> HasExisting
    HasExisting -- "Sim" --> RetExisting
    HasExisting -- "Não" --> CheckClassAndSubj
    CheckClassAndSubj -- "Não" --> ErrAlloc --> EndFail
    CheckClassAndSubj -- "Sim" --> CheckInterval
    CheckInterval -- "Não" --> ErrInterval --> EndFail
    CheckInterval -- "Sim" --> CheckWindow
    CheckWindow -- "Não" --> ErrWindow --> EndFail
    CheckWindow -- "Sim" --> CheckOverlap
    CheckOverlap -- "Não" --> ErrOverlap --> EndFail
    CheckOverlap -- "Sim" --> CreateLesson --> Persist --> EndOk
```

### 2.2 Operação: Atualizar Plano de Aula (`UpdateLessonService`)

* **Atores Autorizados:** `TEACHER` (titular), `COORDINATOR`

* **Restrições:** Aula estritamente em `SCHEDULED` (`TAUGHT` e `CANCELED` são imutáveis); se data/horário mudarem, respeitar janela operacional do colégio e ausência de choque de horário para turma e docente.

* **Garantias & Máquina de Estados:** Mantém estado `SCHEDULED`, atualiza campos permitidos (`content`, `scheduledFor`, `startTime`, `endTime`, `lessonDurationMinutes`) e renova `updatedAt` (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Atualizar Plano de Aula\n(TEACHER titular / COORDINATOR)"])
    CheckScheduled{"Lesson está estritamente\nem estado SCHEDULED?"}
    ErrImmutable["Erro 409: Aula em estado não\nSCHEDULED não pode ser editada"]

    ChangedTime{"Data ou horário\nforam alterados?"}
    CheckWindow{"Nova janela dentro do expediente\nescolar (seg-sex 07-17h, sáb 07-14h)?"}
    ErrWindow["Erro 422: Fora do expediente\nescolar"]

    CheckConflict{"Sem choque de horário para\nturma ou docente no novo horário?"}
    ErrConflict["Erro 409: Conflito de horário\ndetectado"]

    UpdateFields["Atualizar campos permitidos\ne renovar updatedAt"]
    Persist["Persistir alterações da Lesson\n(SCHEDULED) e auditoria"]
    EndOk(["Fim: Aula SCHEDULED atualizada (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckScheduled
    CheckScheduled -- "Não" --> ErrImmutable --> EndFail
    CheckScheduled -- "Sim" --> ChangedTime
    ChangedTime -- "Sim" --> CheckWindow
    CheckWindow -- "Não" --> ErrWindow --> EndFail
    CheckWindow -- "Sim" --> CheckConflict
    CheckConflict -- "Não" --> ErrConflict --> EndFail
    CheckConflict -- "Sim" --> UpdateFields --> Persist --> EndOk
    ChangedTime -- "Não" --> UpdateFields --> Persist --> EndOk
```

### 2.3 Operação: Anexar ou Remover Material de Apoio (`Lesson.addFile` / `Lesson.removeFile`)

* **Atores Autorizados:** `TEACHER` (titular), `COORDINATOR`

* **Restrições:** Na adição, aula em `SCHEDULED` ou `TAUGHT` (bloqueado em `CANCELED`), `fileId` inexistente na lista atual e existente no *Object Storage* (S3). Na remoção, `fileId` presente na lista da aula.

* **Garantias & Máquina de Estados:** Mantém estado da aula, atualiza `fileIds` e disponibiliza anexos via URL pré-assinada a alunos com matrícula `ACTIVE` na turma (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Gerir Material da Aula\n(TEACHER titular / COORDINATOR)"])
    Action{"Anexar (POST /files) ou\nremover (DELETE /files/:fileId)?"}

    CheckStateAdd{"Lesson está em\nSCHEDULED ou TAUGHT?"}
    ErrCanceled["Erro 409: Aula cancelada não\naceita novos anexos"]

    CheckDupOrObj{"fileId não duplicado na aula\ne existe no Object Storage (S3)?"}
    ErrObj["Erro 404/409: Arquivo inexistente\nno S3 ou já anexado"]
    AddToList["Adicionar fileId em fileIds\ne atualizar updatedAt"]

    CheckFileInLesson{"fileId está presente\nna lista da aula?"}
    ErrFileNotFound["Erro 404: Anexo não encontrado\nna aula"]
    RemFromList["Remover fileId de fileIds\ne atualizar updatedAt"]

    Persist["Persistir Lesson e\nregistrar auditoria"]
    EndOk(["Fim: Materiais atualizados (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Action
    Action -- "Anexar" --> CheckStateAdd
    CheckStateAdd -- "Não" --> ErrCanceled --> EndFail
    CheckStateAdd -- "Sim" --> CheckDupOrObj
    CheckDupOrObj -- "Não" --> ErrObj --> EndFail
    CheckDupOrObj -- "Sim" --> AddToList --> Persist --> EndOk

    Action -- "Remover" --> CheckFileInLesson
    CheckFileInLesson -- "Não" --> ErrFileNotFound --> EndFail
    CheckFileInLesson -- "Sim" --> RemFromList --> Persist --> EndOk
```

### 2.4 Operação: Definir Aula como Ministrada (`Lesson.teach` / `MarkLessonAsTaughtService`)

* **Atores Autorizados:** `TEACHER` (titular), `COORDINATOR`

* **Restrições:** Aula estritamente em `SCHEDULED`; `scheduledFor` não pode ser data futura em relação à data corrente; `content` não vazio.

* **Garantias & Máquina de Estados:** Transita `SCHEDULED` → `TAUGHT`, aciona *Attendance Tracking* para gerar/habilitar registros de chamada (`Attendance` em status inicial `PENDING`) para alunos com matrícula `ACTIVE` na turma/disciplina e grava auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Definir Aula como Ministrada\n(TEACHER titular / COORDINATOR)"])
    CheckScheduled{"Lesson está estritamente\nem estado SCHEDULED?"}
    ErrState["Erro 409: Transição inválida\n(esperado estado SCHEDULED)"]

    CheckFuture{"scheduledFor é posterior\nà data corrente?"}
    ErrFuture["Erro 422: Aula com data futura\nnão pode ser marcada como TAUGHT"]

    CheckContent{"Conteúdo ministrado (content)\nestá preenchido e não vazio?"}
    ErrContent["Erro 400: Conteúdo ministrado\né obrigatório"]

    MarkTaught["Transitar Lesson: SCHEDULED -> TAUGHT\ne salvar content"]
    InitAttendance["Acionar AttendanceTrackingFacade\npara criar chamadas PENDING dos\nalunos ACTIVE na turma/disciplina"]
    PersistAudit["Persistir Lesson (TAUGHT) e\ngravar evento na trilha de auditoria"]
    EndOk(["Fim: Aula TAUGHT e chamadas PENDING (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckScheduled
    CheckScheduled -- "Não" --> ErrState --> EndFail
    CheckScheduled -- "Sim" --> CheckFuture
    CheckFuture -- "Sim" --> ErrFuture --> EndFail
    CheckFuture -- "Não" --> CheckContent
    CheckContent -- "Não" --> ErrContent --> EndFail
    CheckContent -- "Sim" --> MarkTaught --> InitAttendance --> PersistAudit --> EndOk
```

### 2.5 Operação: Cancelar Aula (`Lesson.cancel` / `CancelLessonService`)

* **Atores Autorizados:** `TEACHER` (titular), `COORDINATOR`

* **Restrições:** Aula estritamente em `SCHEDULED`; motivo (`reason`) obrigatório e não vazio.

* **Garantias & Máquina de Estados:** Transita `SCHEDULED` → `CANCELED`, remove/evita pendência de chamada no *Attendance Tracking*, libera horário na grade e grava autor, data/hora e motivo na auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Cancelar Aula\n(TEACHER titular / COORDINATOR)"])
    CheckScheduled{"Lesson está estritamente\nem estado SCHEDULED?"}
    ErrState["Erro 409: Transição inválida\n(esperado estado SCHEDULED)"]

    HasReason{"Motivo (reason) informado\ne não vazio?"}
    ErrReason["Erro 400: Motivo do cancelamento\né obrigatório"]

    MarkCanceled["Transitar Lesson: SCHEDULED -> CANCELED\ne liberar horário na grade"]
    ClearAttendance["Acionar AttendanceTrackingFacade\npara remover/evitar pendência de chamada"]
    PersistAudit["Persistir Lesson (CANCELED) e\ngravar auditoria (autor, timestamp, motivo)"]
    EndOk(["Fim: Aula CANCELED (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckScheduled
    CheckScheduled -- "Não" --> ErrState --> EndFail
    CheckScheduled -- "Sim" --> HasReason
    HasReason -- "Não" --> ErrReason --> EndFail
    HasReason -- "Sim" --> MarkCanceled --> ClearAttendance --> PersistAudit --> EndOk
```

## 3. Bounded Context: Attendance Tracking

Contexto responsável pelo registro de presença/ausência (`PENDING` → `PRESENT`, `ABSENT`, `PARTIAL_ABSENCE`, `EXCUSED_ABSENCE`), retificação e solicitação/análise de justificativas de falta (`AbsenceJustification`: `PENDING`, `APPROVED`, `REJECTED`).

### 3.1 Operação: Registrar Frequência da Aula (`Attendance.markAsPresent` / `markAsAbsent` / `markAsPartialAbsence`)

* **Atores Autorizados:** `TEACHER` (titular da aula), `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** `Lesson` em estado `TAUGHT`; aluno (`memberId`) com matrícula `ACTIVE` na turma e disciplina da aula; `Attendance` em status `PENDING` e dentro do prazo regimental; se `TEACHER`, deve ser o docente responsável pela aula.

* **Garantias & Máquina de Estados:** Transita `PENDING` → `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`, recalcula percentual acumulado do aluno e grava auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Registrar Frequência\n(TEACHER titular / STAFF / COORDINATOR)"])
    CheckLessonTaught{"Aula (lessonId) está\ncom status TAUGHT?"}
    ErrLesson["Erro 409: Chamada só permitida\npara aula em estado TAUGHT"]

    CheckTeacher{"Ator é TEACHER e\né o docente da aula?"}
    ErrTeacher["Erro 403: TEACHER não é o\nresponsável pela aula"]

    CheckEnroll{"Aluno (memberId) possui\nmatrícula ACTIVE na turma/disciplina?"}
    ErrEnroll["Erro 422: Aluno sem matrícula\nACTIVE válida para a aula"]

    CheckPendingDeadline{"Attendance está PENDING e\ndentro do prazo regimental?"}
    ErrPending["Erro 409/422: Frequência não está PENDING\nou prazo regimental excedido"]

    SetStatus["Transitar Attendance: PENDING ->\nPRESENT, ABSENT ou PARTIAL_ABSENCE"]
    Recalc["Recalcular percentual acumulado\ne avaliar alerta de risco (< 75%)"]
    PersistAudit["Persistir Attendance e\ngravar evento na auditoria"]
    EndOk(["Fim: Frequência registrada (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckLessonTaught
    CheckLessonTaught -- "Não" --> ErrLesson --> EndFail
    CheckLessonTaught -- "Sim" --> CheckTeacher
    CheckTeacher -- "Não" --> ErrTeacher --> EndFail
    CheckTeacher -- "Sim" --> CheckEnroll
    CheckEnroll -- "Não" --> ErrEnroll --> EndFail
    CheckEnroll -- "Sim" --> CheckPendingDeadline
    CheckPendingDeadline -- "Não" --> ErrPending --> EndFail
    CheckPendingDeadline -- "Sim" --> SetStatus --> Recalc --> PersistAudit --> EndOk
```

### 3.2 Operação: Retificar Registro de Frequência (`UpdateAttendanceService`)

* **Atores Autorizados:** `TEACHER` (dentro do prazo regimental), `COORDINATOR` (inclusive fora do prazo)

* **Restrições:** Frequência em `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE` (diferente do `status` alvo); proibido alterar `EXCUSED_ABSENCE`; sem `AbsenceJustification` em `PENDING` para o `attendanceId`; `reason` obrigatório.

* **Garantias & Máquina de Estados:** Transita entre `PRESENT`, `ABSENT` e `PARTIAL_ABSENCE`, atualiza `updatedAt`, recalcula percentual e grava estado anterior, novo estado, autor, motivo e timestamp na auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Retificar Frequência\n(TEACHER no prazo / COORDINATOR)"])
    CheckReason{"Motivo (reason) informado\ne não vazio?"}
    ErrReason["Erro 400: Motivo de retificação\né obrigatório"]

    CheckEditable{"Attendance está em PRESENT,\nABSENT ou PARTIAL_ABSENCE\n(e diferente de status alvo)?"}
    ErrNotEditable["Erro 409: Registro imutável (EXCUSED_ABSENCE),\nfora do ciclo ou autotransição"]

    CheckPendingJust{"Existe AbsenceJustification\nem estado PENDING para\neste attendanceId?"}
    ErrJustPending["Erro 409: Justificativa PENDING\nimpede retificação"]

    CheckScopeDeadline{"Dentro do prazo regimental\nou perfil COORDINATOR?"}
    ErrDeadline["Erro 422: Prazo regimental\nexcedido para TEACHER"]

    UpdateAtt["Atualizar status para status alvo\n(PRESENT / ABSENT / PARTIAL_ABSENCE)\ne renovar updatedAt"]
    Recalc["Recalcular percentual acumulado\nde frequência do aluno"]
    PersistAudit["Persistir Attendance e gravar auditoria\n(status anterior, novo status, motivo, timestamp)"]
    EndOk(["Fim: Frequência retificada (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckReason
    CheckReason -- "Não" --> ErrReason --> EndFail
    CheckReason -- "Sim" --> CheckEditable
    CheckEditable -- "Não" --> ErrNotEditable --> EndFail
    CheckEditable -- "Sim" --> CheckPendingJust
    CheckPendingJust -- "Sim" --> ErrJustPending --> EndFail
    CheckPendingJust -- "Não" --> CheckScopeDeadline
    CheckScopeDeadline -- "Não" --> ErrDeadline --> EndFail
    CheckScopeDeadline -- "Sim" --> UpdateAtt --> Recalc --> PersistAudit --> EndOk
```

### 3.3 Operação: Solicitar Justificativa de Falta (`Attendance.justifyAbsent` / `RequestAbsenceJustificationService`)

* **Atores Autorizados:** `STUDENT` (própria falta), `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `Attendance` em `ABSENT` ou `PARTIAL_ABSENCE`; se `STUDENT`, deve ser o titular (`memberId`) e respeitar prazo limite a partir da data da aula; sem justificativa `PENDING` ou `APPROVED` já existente para o `attendanceId`; `reason` informado; se `fileId` enviado, objeto deve existir no S3.

* **Garantias & Máquina de Estados:** Cria `AbsenceJustification` (`UUIDv7`) com status inicial `PENDING` vinculada ao `attendanceId` (`201 Created`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Solicitar Justificativa de Falta\n(STUDENT titular / STAFF / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro 400: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar justificativa existente\npor X-Idempotency-Key"]
    HasExisting{"Solicitação já existe\npara a chave?"}
    RetExisting(["Retornar justificativa original persistida\n(sem duplicação)"])

    CheckAttStatus{"Attendance existe e está\nem ABSENT ou PARTIAL_ABSENCE?"}
    ErrAttStatus["Erro 409: Frequência não elegível\npara justificativa de falta"]

    CheckStudentRule{"Se STUDENT: é o titular e\ndentro do prazo da aula?"}
    ErrStudentRule["Erro 403/422: Titularidade inválida\nou prazo de envio excedido"]

    CheckDupJust{"Já existe justificativa\nPENDING ou APPROVED para\neste attendanceId?"}
    ErrDupJust["Erro 409: Já existe justificativa\nPENDING ou APPROVED"]

    CheckReasonAndFile{"reason informado e, se fileId\ninformado, objeto existe no S3?"}
    ErrPayload["Erro 400/404: Motivo ausente ou\nanexo inexistente no S3"]

    CreateJust["Criar AbsenceJustification (UUIDv7)\ncom status inicial PENDING"]
    Persist["Persistir AbsenceJustification (PENDING)\ne auditoria"]
    EndOk(["Fim: Justificativa PENDING (201)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> LookupKey --> HasExisting
    HasExisting -- "Sim" --> RetExisting
    HasExisting -- "Não" --> CheckAttStatus
    CheckAttStatus -- "Não" --> ErrAttStatus --> EndFail
    CheckAttStatus -- "Sim" --> CheckStudentRule
    CheckStudentRule -- "Não" --> ErrStudentRule --> EndFail
    CheckStudentRule -- "Sim" --> CheckDupJust
    CheckDupJust -- "Sim" --> ErrDupJust --> EndFail
    CheckDupJust -- "Não" --> CheckReasonAndFile
    CheckReasonAndFile -- "Não" --> ErrPayload --> EndFail
    CheckReasonAndFile -- "Sim" --> CreateJust --> Persist --> EndOk
```

### 3.4 Operação: Aprovar Justificativa de Falta (`AbsenceJustification.approve` / `Attendance.markAsExcusedAbsence`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** `AbsenceJustification` estritamente em `PENDING`; `Attendance` vinculada em `ABSENT` ou `PARTIAL_ABSENCE`.

* **Garantias & Máquina de Estados:** Na mesma transação atômica, transita `AbsenceJustification` `PENDING` → `APPROVED` (gravando `response`) e `Attendance` `ABSENT`/`PARTIAL_ABSENCE` → `EXCUSED_ABSENCE`, recalcula percentual com abono e grava auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Aprovar Justificativa de Falta\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckJustPending{"AbsenceJustification está\nestritamente em PENDING?"}
    ErrJust["Erro 409: Justificativa já decidida\nou em estado inválido"]

    CheckAttAbsent{"Attendance vinculada está\nem ABSENT ou PARTIAL_ABSENCE?"}
    ErrAtt["Erro 409: Frequência incompatível\npara abono por justificativa"]

    TxStart["Iniciar transação atômica"]
    ApproveJust["Transitar AbsenceJustification:\nPENDING -> APPROVED\ne gravar response"]
    ExcuseAtt["Transitar Attendance:\nABSENT/PARTIAL_ABSENCE ->\nEXCUSED_ABSENCE"]
    Recalc["Recalcular percentual de frequência\ncom abono da falta"]
    CommitAudit["Commitar transação e gravar\nauditoria imutável (actorId,\ncorrelationId, response, timestamp)"]
    EndOk(["Fim: APPROVED e EXCUSED_ABSENCE (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckJustPending
    CheckJustPending -- "Não" --> ErrJust --> EndFail
    CheckJustPending -- "Sim" --> CheckAttAbsent
    CheckAttAbsent -- "Não" --> ErrAtt --> EndFail
    CheckAttAbsent -- "Sim" --> TxStart --> ApproveJust --> ExcuseAtt --> Recalc --> CommitAudit --> EndOk
```

### 3.5 Operação: Reprovar Justificativa de Falta (`AbsenceJustification.reject`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** `AbsenceJustification` estritamente em `PENDING`; parecer (`response`) obrigatório e não vazio.

* **Garantias & Máquina de Estados:** Transita `AbsenceJustification` `PENDING` → `REJECTED` persistindo `response`; mantém `Attendance` inalterada em `ABSENT` ou `PARTIAL_ABSENCE` (sem abono) e grava decisão na auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Reprovar Justificativa de Falta\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckJustPending{"AbsenceJustification está\nestritamente em PENDING?"}
    ErrJust["Erro 409: Justificativa já decidida\nou em estado inválido"]

    CheckResponse{"Parecer (response) informado\ne não vazio?"}
    ErrResponse["Erro 400: Parecer de reprovação\né obrigatório"]

    RejectJust["Transitar AbsenceJustification:\nPENDING -> REJECTED\ne salvar response"]
    KeepAtt["Manter Attendance inalterada\nem ABSENT ou PARTIAL_ABSENCE\n(sem abono)"]
    PersistAudit["Persistir justificativa REJECTED\ne gravar decisão na auditoria"]
    EndOk(["Fim: Justificativa REJECTED (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckJustPending
    CheckJustPending -- "Não" --> ErrJust --> EndFail
    CheckJustPending -- "Sim" --> CheckResponse
    CheckResponse -- "Não" --> ErrResponse --> EndFail
    CheckResponse -- "Sim" --> RejectJust --> KeepAtt --> PersistAudit --> EndOk
```

## 4. Bounded Context: People Management

Contexto responsável pelos dados cadastrais de `Member` (`ACTIVE`, `INACTIVE`), vínculos (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`) e associação a contas `User` do IAM.

### 4.1 Operação: Cadastrar Membro (`Member.create` / `RegisterMemberService`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `cpf` válido e único; `cnpj` (quando informado) válido e único; `email` válido e único; campos obrigatórios de telefone e endereço preenchidos; se `userId` informado, deve existir e estar `ACTIVE` no IAM, sem vínculo prévio e com `role` compatível com `memberAffiliationType`.

* **Garantias & Máquina de Estados:** Persiste `Member` (`UUIDv7`) com status inicial `ACTIVE`, protege dados sensíveis nos logs (LGPD) e retorna o registro original em retentativa com mesma `X-Idempotency-Key` (`201 Created`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Cadastrar Membro\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro 400: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar membro existente\npor X-Idempotency-Key"]
    HasExisting{"Membro já existe\npara a chave?"}
    RetExisting(["Retornar membro original persistido\n(sem duplicação)"])

    CheckDocsEmailAddr{"CPF, CNPJ (se houver) e e-mail válidos\ne únicos; telefone e endereço completos?"}
    ErrData["Erro 400/409: Dados inválidos, incompletos\nou já cadastrados"]

    HasUserId{"userId informado\nno cadastro?"}
    CheckIamUser{"User existe, está ACTIVE, sem vínculo\nprévio e role compatível com\nmemberAffiliationType?"}
    ErrIamUser["Erro 422: Usuário IAM inválido,\ninativo, vinculado ou incompatível"]

    CreateMember["Criar Member (UUIDv7)\ncom status inicial ACTIVE"]
    Persist["Persistir Member (ACTIVE) com proteção\nLGPD e registrar auditoria"]
    EndOk(["Fim: Membro ACTIVE (201)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> LookupKey --> HasExisting
    HasExisting -- "Sim" --> RetExisting
    HasExisting -- "Não" --> CheckDocsEmailAddr
    CheckDocsEmailAddr -- "Não" --> ErrData --> EndFail
    CheckDocsEmailAddr -- "Sim" --> HasUserId
    HasUserId -- "Sim" --> CheckIamUser
    CheckIamUser -- "Não" --> ErrIamUser --> EndFail
    CheckIamUser -- "Sim" --> CreateMember
    HasUserId -- "Não" --> CreateMember
    CreateMember --> Persist --> EndOk
```

### 4.2 Operação: Vincular Conta de Usuário ao Membro (`Member.linkUser` / `LinkUserToMemberService`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** `Member` existente, `ACTIVE` e sem `userId` (`userId === null`); `User` no IAM existente, `ACTIVE`, sem vínculo em outro membro e com `UserRole` compatível com `memberAffiliationType`.

* **Garantias & Máquina de Estados:** Mantém estado do membro, associa permanentemente `userId`, atualiza `updatedAt` e grava vínculo na auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Vincular Usuário ao Membro\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckMember{"Member existe, está ACTIVE\ne possui userId === null?"}
    ErrMember["Erro 404/409: Membro inexistente, inativo\nou já possui usuário vinculado"]

    CheckUser{"User existe e está ACTIVE no IAM,\nsem outro membro vinculado e com\nrole compatível com affiliation?"}
    ErrUser["Erro 404/409/422: Conta IAM inválida,\ninativa, vinculada ou incompatível"]

    LinkUser["Vincular userId ao Member\ne atualizar updatedAt"]
    PersistAudit["Persistir Member atualizado e\ngravar vínculo na auditoria"]
    EndOk(["Fim: Usuário vinculado (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckMember
    CheckMember -- "Não" --> ErrMember --> EndFail
    CheckMember -- "Sim" --> CheckUser
    CheckUser -- "Não" --> ErrUser --> EndFail
    CheckUser -- "Sim" --> LinkUser --> PersistAudit --> EndOk
```

### 4.3 Operação: Atualizar Dados Cadastrais do Membro (`UpdateMemberDetailsService`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, ou próprio titular (`STUDENT` / `TEACHER` restrito a contato e endereço)

* **Restrições:** `Member` existente; `email` válido e único; titular (`STUDENT`/`TEACHER`) não pode alterar campos restritos/de terceiros.

* **Garantias & Máquina de Estados:** Persiste snapshot atualizado, renova `updatedAt` e registra auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Atualizar Dados do Membro\n(STAFF / COORDINATOR / Titular)"])
    CheckExists{"Member existe\nno sistema?"}
    ErrNotFound["Erro 404: Membro não encontrado"]

    CheckScope{"Se titular (STUDENT/TEACHER):\naltera apenas o próprio cadastro\n(contato e endereço)?"}
    ErrScope["Erro 403: Alteração não permitida\npara o perfil do solicitante"]

    CheckUniq{"Novo e-mail válido e\nsem colisão com outro membro?"}
    ErrDup["Erro 400/409: E-mail inválido\nou já utilizado por outro membro"]

    UpdateSnap["Atualizar dados no snapshot\ndo Member e renovar updatedAt"]
    Persist["Persistir Member atualizado\ne auditoria"]
    EndOk(["Fim: Dados atualizados (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckExists
    CheckExists -- "Não" --> ErrNotFound --> EndFail
    CheckExists -- "Sim" --> CheckScope
    CheckScope -- "Não" --> ErrScope --> EndFail
    CheckScope -- "Sim" --> CheckUniq
    CheckUniq -- "Não" --> ErrDup --> EndFail
    CheckUniq -- "Sim" --> UpdateSnap --> Persist --> EndOk
```

### 4.4 Operação: Inativar ou Reativar Membro (`Member.inactivate` / `Member.reactivate`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** Para `inactivate()`: membro em `ACTIVE` e sem bloqueios operacionais (ex.: docente com aulas `SCHEDULED` futuras sem substituto). Para `reactivate()`: membro em `INACTIVE`.

* **Garantias & Máquina de Estados:** Transita `ACTIVE` → `INACTIVE` ou `INACTIVE` → `ACTIVE`, atualiza `updatedAt`; na inativação com `userId` vinculado, sincroniza bloqueio no IAM via Facade; registra auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Inativar ou Reativar Membro\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    Op{"Operação:\ninativar ou reativar?"}

    CheckActive{"Member está\nem estado ACTIVE?"}
    ErrNotActive["Erro 409: Membro não está ACTIVE\n(transição inválida ou já inativo)"]

    CheckBlocking{"Possui vínculos impeditivos\n(ex.: aulas SCHEDULED futuras\nsem substituto)?"}
    ErrBlocking["Erro 422: Inativação bloqueada por\naulas futuras sem substituto"]

    SetInactive["Transitar Member:\nACTIVE -> INACTIVE e atualizar updatedAt"]
    HasLinkedUser{"Member possui\nuserId vinculado?"}
    RevokeIam["Notificar IamFacade para\nrevogar/inativar acesso do usuário"]

    CheckInactive{"Member está\nem estado INACTIVE?"}
    ErrNotInactive["Erro 409: Membro não está INACTIVE\n(transição inválida ou já ativo)"]
    SetActive["Transitar Member:\nINACTIVE -> ACTIVE e atualizar updatedAt"]

    PersistAudit["Persistir Member e gravar\nalteração na trilha de auditoria"]
    EndOk(["Fim: Status do membro atualizado (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Op
    Op -- "Inativar" --> CheckActive
    CheckActive -- "Não" --> ErrNotActive --> EndFail
    CheckActive -- "Sim" --> CheckBlocking
    CheckBlocking -- "Sim" --> ErrBlocking --> EndFail
    CheckBlocking -- "Não" --> SetInactive --> HasLinkedUser
    HasLinkedUser -- "Sim" --> RevokeIam --> PersistAudit --> EndOk
    HasLinkedUser -- "Não" --> PersistAudit --> EndOk

    Op -- "Reativar" --> CheckInactive
    CheckInactive -- "Não" --> ErrNotInactive --> EndFail
    CheckInactive -- "Sim" --> SetActive --> PersistAudit --> EndOk
```

## 5. Bounded Context: Identity & Access Management

Contexto responsável por contas `User` (`ACTIVE`, `INACTIVE`), senhas com hash `Argon2id`, emissão de sessão via Cookie `HttpOnly` e controle de acesso (`UserRole`).

### 5.1 Operação: Criar Conta de Usuário (`User.create` / `CreateUserService`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `email` válido e único; `plainPassword` atende política mínima de complexidade; `role` válido em `UserRole` e permitido para o ator (`ADMINISTRATIVE_STAFF` não cria `COORDINATOR`).

* **Garantias & Máquina de Estados:** Gera hash irreversível com `Argon2id` (nunca persiste ou loga `plainPassword`), persiste `User` (`UUIDv7`) com status inicial `ACTIVE` e grava auditoria (`201 Created`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Criar Conta de Usuário\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro 400: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar usuário existente\npor X-Idempotency-Key"]
    HasExisting{"Usuário já existe\npara a chave?"}
    RetExisting(["Retornar usuário original persistido\n(sem duplicação)"])

    CheckRolePerm{"Perfil do ator permite\ncriar conta com role solicitado?"}
    ErrRolePerm["Erro 403: Sem permissão para\ncriar conta com este role"]

    CheckEmailUnique{"E-mail válido e único\ne role válido em UserRole?"}
    ErrEmailRole["Erro 400/409: E-mail inválido/já em uso\nou perfil (role) inválido"]

    CheckPassword{"plainPassword atende\npolítica mínima de complexidade?"}
    ErrPass["Erro 400: Senha não atende à\npolítica de complexidade"]

    HashArgon["Gerar hash criptográfico\ncom Argon2id (sem logar senha)"]
    CreateUser["Criar User (UUIDv7) com\npasswordHash e status inicial ACTIVE"]
    PersistAudit["Persistir User (ACTIVE) e gravar\nauditoria (actorId, role, timestamp)"]
    EndOk(["Fim: Usuário ACTIVE (201)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> LookupKey --> HasExisting
    HasExisting -- "Sim" --> RetExisting
    HasExisting -- "Não" --> CheckRolePerm
    CheckRolePerm -- "Não" --> ErrRolePerm --> EndFail
    CheckRolePerm -- "Sim" --> CheckEmailUnique
    CheckEmailUnique -- "Não" --> ErrEmailRole --> EndFail
    CheckEmailUnique -- "Sim" --> CheckPassword
    CheckPassword -- "Não" --> ErrPass --> EndFail
    CheckPassword -- "Sim" --> HashArgon --> CreateUser --> PersistAudit --> EndOk
```

### 5.2 Operação: Autenticar Usuário e Encerrar Sessão (`User.verifyPassword` / `AuthenticateUserService` / `Logout`)

* **Atores Autorizados:** Login público (`POST /api/v1/auth/login`) e usuário autenticado (`POST /api/v1/auth/logout`)

* **Restrições:** No login, `User` existente pelo `email`, status `ACTIVE` e `verifyPassword(plainPassword)` verdadeiro. No logout, `X-Idempotency-Key` (`UUIDv4`) válido e sessão ativa.

* **Garantias & Máquina de Estados:** No login (`200 OK`), define Cookie `HttpOnly` (`Secure = True` em produção, `Secure = False` em desenvolvimento) com token contendo `userId`, `memberId` (quando vinculado) e `role`; no logout (`204 No Content`), revoga a sessão e limpa o cookie (`Max-Age=0`), mascarando credenciais/cookies nos logs do Pino.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Autenticar ou Encerrar Sessão"])
    Op{"Operação:\nlogin ou logout?"}

    FindUser["Buscar User por email"]
    CheckActive{"User existe e\nestá ACTIVE?"}
    ErrGeneric["Erro 401 INVALID_CREDENTIALS\n(sem expor detalhe sensível)"]

    VerifyPass{"verifyPassword(plainPassword)\nretorna true?"}
    LookupMember["Consultar memberId vinculado\nvia PeopleManagementFacade"]
    SetCookie["Emitir Cookie HttpOnly\n(Secure por ambiente) com\nuserId, memberId e role"]
    EndLogin(["Fim: Sessão iniciada (200)"])

    CheckLogoutKey{"X-Idempotency-Key\nválido e sessão ativa?"}
    ErrLogout["Erro 400/401: Chave inválida\nou sessão não autenticada"]
    ClearCookie["Revogar sessão e limpar\nCookie HttpOnly (Max-Age=0)"]
    EndLogout(["Fim: Sessão encerrada (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Op
    Op -- "Login" --> FindUser --> CheckActive
    CheckActive -- "Não" --> ErrGeneric --> EndFail
    CheckActive -- "Sim" --> VerifyPass
    VerifyPass -- "Não" --> ErrGeneric --> EndFail
    VerifyPass -- "Sim" --> LookupMember --> SetCookie --> EndLogin

    Op -- "Logout" --> CheckLogoutKey
    CheckLogoutKey -- "Não" --> ErrLogout --> EndFail
    CheckLogoutKey -- "Sim" --> ClearCookie --> EndLogout
```

### 5.3 Operação: Atualizar Credenciais de Acesso (`User.updateAuthenticationPair` / `UpdateCredentialsService`)

* **Atores Autorizados:** Próprio titular autenticado ou `COORDINATOR` / `ADMINISTRATIVE_STAFF`

* **Restrições:** `User` existente; `email` e `newPassword` informados/válidos; novo `email` disponível no IAM; `currentPassword` válida via `verifyPassword()` e `newPassword` dentro da política de complexidade.

* **Garantias & Máquina de Estados:** Gera novo `passwordHash` via `Argon2id`, atualiza e-mail e `updatedAt` e grava auditoria sem expor credenciais (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Atualizar Credenciais\n(Titular / STAFF / COORDINATOR)"])
    CheckUserExists{"User existe\nno IAM?"}
    ErrUser["Erro 404: Usuário não encontrado"]

    CheckCurrentPass{"currentPassword válida via\nverifyPassword()?"}
    ErrCurrentPass["Erro 401: Senha atual inválida"]

    CheckEmailAndPass{"email e newPassword válidos,\nemail disponível e newPassword\nna política de complexidade?"}
    ErrInvalid["Erro 400/409: Dados inválidos,\nsenha fraca ou e-mail em uso"]

    UpdatePair["Atualizar email e gerar novo hash\nArgon2id; renovar updatedAt"]
    PersistAudit["Persistir User e gravar auditoria\n(sem dados sensíveis)"]
    EndOk(["Fim: Credenciais atualizadas (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckUserExists
    CheckUserExists -- "Não" --> ErrUser --> EndFail
    CheckUserExists -- "Sim" --> CheckCurrentPass
    CheckCurrentPass -- "Não" --> ErrCurrentPass --> EndFail
    CheckCurrentPass -- "Sim" --> CheckEmailAndPass
    CheckEmailAndPass -- "Não" --> ErrInvalid --> EndFail
    CheckEmailAndPass -- "Sim" --> UpdatePair --> PersistAudit --> EndOk
```

### 5.4 Operação: Revogar ou Reabilitar Acesso (`InactivateUserService` / `ActivateUserService`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`

* **Restrições:** Usuário alvo existente; na inativação, proibido inativar a própria conta autenticada (`targetUserId !== actorUserId`).

* **Garantias & Máquina de Estados:** Transita `ACTIVE` → `INACTIVE` ou `INACTIVE` → `ACTIVE`, atualiza `updatedAt`; contas `INACTIVE` têm acesso revogado; grava auditoria (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Inativar ou Ativar Usuário\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckExists{"User alvo\nexiste?"}
    ErrNotFound["Erro 404: Usuário não encontrado"]

    Op{"Operação:\ninativar ou ativar?"}
    CheckSelf{"targetUserId === actorUserId\n(auto-inativação)?"}
    ErrSelf["Erro 409: Operador não pode\ninativar a própria conta"]

    SetInactive["Transitar User: ACTIVE -> INACTIVE\ne atualizar updatedAt"]
    SetActive["Transitar User: INACTIVE -> ACTIVE\ne atualizar updatedAt"]
    PersistAudit["Persistir User e gravar\nauditoria imutável"]
    EndOk(["Fim: Acesso atualizado (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckExists
    CheckExists -- "Não" --> ErrNotFound --> EndFail
    CheckExists -- "Sim" --> Op
    Op -- "Inativar" --> CheckSelf
    CheckSelf -- "Sim" --> ErrSelf --> EndFail
    CheckSelf -- "Não" --> SetInactive --> PersistAudit --> EndOk
    Op -- "Ativar" --> SetActive --> PersistAudit --> EndOk
```

## 6. Bounded Context: Academic Catalog

Contexto responsável por `Course` (`ACTIVE`, `INACTIVE`), matriz de `Subject` e pré-requisitos, e `ClassroomGroup` (`OPEN`, `IN_PROGRESS`, `CLOSED`, `CANCELED`) com grade de ofertas e controle otimista (`version`) de vagas.

### 6.1 Operação: Criar Curso (`Course.create`)

* **Atores Autorizados:** `COORDINATOR`

* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `name` informado e sem colisão com outro curso `ACTIVE`.

* **Garantias & Máquina de Estados:** Persiste `Course` (`UUIDv7`) com status inicial `ACTIVE`, `totalWorkloadHours = 0` e matriz inicialmente vazia (`201 Created`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Criar Curso\n(COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro 400: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar curso existente\npor X-Idempotency-Key"]
    HasExisting{"Curso já existe\npara a chave?"}
    RetExisting(["Retornar curso original persistido\n(sem duplicação)"])

    CheckName{"name válido e sem colisão\ncom outro curso ACTIVE?"}
    ErrName["Erro 400/409: Nome inválido ou\njá em uso por curso ACTIVE"]

    CreateCourse["Criar Course (UUIDv7)\ncom status inicial ACTIVE e matriz vazia"]
    Persist["Persistir Course e\nregistrar auditoria"]
    EndOk(["Fim: Curso ACTIVE criado (201)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> LookupKey --> HasExisting
    HasExisting -- "Sim" --> RetExisting
    HasExisting -- "Não" --> CheckName
    CheckName -- "Não" --> ErrName --> EndFail
    CheckName -- "Sim" --> CreateCourse --> Persist --> EndOk
```

### 6.2 Operação: Gerenciar Disciplinas e Pré-requisitos na Matriz (`Course.addSubject` / `updateSubjectPrerequisites` / `removeSubject`)

* **Atores Autorizados:** `COORDINATOR`

* **Restrições:** `Course` existente e `ACTIVE`. Adição: `name` único na matriz, `workloadHours > 0`, `sortKey >= 1`. Pré-requisitos: pertencem ao mesmo `Course` e sem ciclos. Remoção: não é pré-requisito de outra disciplina nem está vinculada a turmas ativas ou matrículas.

* **Garantias & Máquina de Estados:** Cria, atualiza ou remove `Subject` no agregado `Course`, recalcula `totalWorkloadHours` e atualiza `updatedAt` (`201 Created` na adição; `204 No Content` em pré-requisitos/remoção).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Gerir Matriz Curricular\n(COORDINATOR)"])
    CheckCourse{"Course existe e\nestá ACTIVE?"}
    ErrCourse["Erro 404/422: Curso inexistente\nou inativo"]

    Op{"Operação na matriz:\nadicionar, pré-requisitos ou remover?"}

    CheckAdd{"name único na matriz,\nworkloadHours > 0 e sortKey >= 1?"}
    ErrAdd["Erro 400/409: Dados inválidos ou\ndisciplina duplicada na matriz"]
    AddSubj["Adicionar Subject e recalcular\ntotalWorkloadHours"]

    CheckPrereqs{"Pré-requisitos pertencem ao mesmo\ncurso e não formam ciclo?"}
    ErrPrereq["Erro 422: Pré-requisito inválido,\ninexistente ou cíclico"]
    SetPrereqs["Atualizar pré-requisitos e\nrecalcular totalWorkloadHours"]

    CheckRem{"Não é pré-requisito de outra\ndisciplina e sem turmas ativas\nou matrículas vinculadas?"}
    ErrRem["Erro 422: Disciplina em uso por\npré-requisito, turma ou matrícula"]
    RemSubj["Remover Subject e recalcular\ntotalWorkloadHours"]

    Persist["Persistir Course e matriz\n(updatedAt atualizado)"]
    EndOk(["Fim: Matriz curricular atualizada"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckCourse
    CheckCourse -- "Não" --> ErrCourse --> EndFail
    CheckCourse -- "Sim" --> Op

    Op -- "Adicionar" --> CheckAdd
    CheckAdd -- "Não" --> ErrAdd --> EndFail
    CheckAdd -- "Sim" --> AddSubj --> Persist --> EndOk

    Op -- "Pré-requisitos" --> CheckPrereqs
    CheckPrereqs -- "Não" --> ErrPrereq --> EndFail
    CheckPrereqs -- "Sim" --> SetPrereqs --> Persist --> EndOk

    Op -- "Remover" --> CheckRem
    CheckRem -- "Não" --> ErrRem --> EndFail
    CheckRem -- "Sim" --> RemSubj --> Persist --> EndOk
```

### 6.3 Operação: Criar Turma e Ofertar Disciplina/Professor (`ClassroomGroup.create` / `offerSubject`)

* **Atores Autorizados:** `COORDINATOR`

* **Restrições:** Criação: `X-Idempotency-Key` (`UUIDv4`) válido, `Course` `ACTIVE`, `maxCapacity > 0`, `academicTerm` e `sortKey >= 1`. Oferta: turma `OPEN` ou `IN_PROGRESS`, `subjectId` na matriz do curso, `teacherId` `ACTIVE` e `TEACHER`, sem choque de `scheduleSlot` na turma nem conflito de horário do docente no mesmo `academicTerm`.

* **Garantias & Máquina de Estados:** Cria `ClassroomGroup` (`UUIDv7`) com status inicial `OPEN`, `enrolledCount = 0` e `version = 1` (`201 Created`); registra `offerings` (`subjectId`, `teacherId`, `scheduleSlot`) (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Criar Turma ou Ofertar Disciplina\n(COORDINATOR)"])
    Op{"Operação:\ncriar turma ou ofertar?"}

    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro 400: Chave de idempotência\ninválida ou ausente"]
    CheckCourseCap{"Course ACTIVE, maxCapacity > 0,\nacademicTerm e sortKey >= 1?"}
    ErrCreate["Erro 404/422: Curso inativo ou\nparâmetros da turma inválidos"]
    CreateGroup["Criar ClassroomGroup (UUIDv7):\nstatus OPEN, enrolledCount = 0,\nversion = 1"]

    CheckOpenProg{"ClassroomGroup em OPEN ou\nIN_PROGRESS e Subject na matriz?"}
    ErrClassSubj["Erro 404/422: Turma fechada/cancelada ou\ndisciplina fora da matriz"]
    CheckTeacherSlot{"teacherId ACTIVE/TEACHER e sem\nconflito de scheduleSlot na turma\nnem no academicTerm do docente?"}
    ErrSlot["Erro 409/422: Docente inválido ou\nconflito de horário detectado"]
    SaveOffering["Registrar oferta\n(subjectId, teacherId, scheduleSlot)"]

    Persist["Persistir ClassroomGroup\ne auditoria"]
    EndOk(["Fim: Turma/oferta persistida"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Op
    Op -- "Criar turma" --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> CheckCourseCap
    CheckCourseCap -- "Não" --> ErrCreate --> EndFail
    CheckCourseCap -- "Sim" --> CreateGroup --> Persist --> EndOk

    Op -- "Ofertar" --> CheckOpenProg
    CheckOpenProg -- "Não" --> ErrClassSubj --> EndFail
    CheckOpenProg -- "Sim" --> CheckTeacherSlot
    CheckTeacherSlot -- "Não" --> ErrSlot --> EndFail
    CheckTeacherSlot -- "Sim" --> SaveOffering --> Persist --> EndOk
```

### 6.4 Operação: Reservar ou Liberar Vaga na Turma (`ClassroomGroup.reserveSeat` / `ClassroomGroup.releaseSeat`)

* **Atores Autorizados:** Chamada interna via Facade por `Enrollments` (ativação, reativação, trancamento, cancelamento)

* **Restrições:** Reserva: turma `OPEN` ou `IN_PROGRESS`, `enrolledCount < maxCapacity` e `version` correspondente. Liberação: `enrolledCount > 0` e `version` correspondente.

* **Garantias & Máquina de Estados:** Atualiza `enrolledCount` (`+1` ou `-1`) e `version = version + 1` via lock otimista (ADR-003), lançando `OptimisticLockError` em colisão concorrente e impedindo ultrapassar `maxCapacity`.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Reservar ou Liberar Vaga\n(Via AcademicCatalogFacade)"])
    Op{"Operação:\nreservar ou liberar vaga?"}

    CheckReserveCond{"Turma OPEN ou IN_PROGRESS,\nenrolledCount < maxCapacity\ne version coincide?"}
    ErrReserve["Erro: Sem vaga, status inválido\nou OptimisticLockError"]
    IncSeat["Incrementar enrolledCount + 1\ne version + 1"]

    CheckReleaseCond{"enrolledCount > 0 e\nversion coincide?"}
    ErrRelease["Erro: Contador zerado ou\nOptimisticLockError"]
    DecSeat["Decrementar enrolledCount - 1\ne version + 1"]

    Persist["Persistir ClassroomGroup\ncom nova version"]
    EndOk(["Fim: Saldo de vagas atualizado"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Op
    Op -- "Reservar" --> CheckReserveCond
    CheckReserveCond -- "Não" --> ErrReserve --> EndFail
    CheckReserveCond -- "Sim" --> IncSeat --> Persist --> EndOk

    Op -- "Liberar" --> CheckReleaseCond
    CheckReleaseCond -- "Não" --> ErrRelease --> EndFail
    CheckReleaseCond -- "Sim" --> DecSeat --> Persist --> EndOk
```

### 6.5 Operação: Transicionar Estado da Turma (`ClassroomGroup.startClasses` / `close` / `cancel`)

* **Atores Autorizados:** `COORDINATOR`

* **Restrições:** Iniciar (`/start`): turma em `OPEN` com ao menos uma oferta tendo professor alocado. Encerrar (`/close`): turma em `IN_PROGRESS` sem aulas `SCHEDULED` ou matrículas ativas pendentes. Cancelar (`/cancel`): turma estritamente em `OPEN` e sem matrículas `ACTIVE` vinculadas.

* **Garantias & Máquina de Estados:** Transita `OPEN` → `IN_PROGRESS`, `IN_PROGRESS` → `CLOSED` (terminal) ou `OPEN` → `CANCELED` (terminal), atualizando `updatedAt` (`204 No Content`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Transicionar Estado da Turma\n(COORDINATOR)"])
    Trans{"Transição solicitada:\niniciar, encerrar ou cancelar?"}

    CheckStart{"Turma está em OPEN e possui\nao menos uma oferta com\nprofessor alocado?"}
    ErrStart["Erro 409/422: Turma não está OPEN ou\nsem professor alocado"]
    ToInProg["Transitar: OPEN -> IN_PROGRESS\ne atualizar updatedAt"]

    CheckClose{"Turma está em IN_PROGRESS e sem\naulas SCHEDULED ou matrículas\nativas pendentes?"}
    ErrClose["Erro 409/422: Turma não está IN_PROGRESS\nou há aulas/matrículas pendentes"]
    ToClosed["Transitar: IN_PROGRESS -> CLOSED\n(terminal) e atualizar updatedAt"]

    CheckCancel{"Turma está em OPEN e sem\nmatrículas ACTIVE vinculadas?"}
    ErrCancel["Erro 409/422: Turma não está OPEN ou\npossui matrículas ACTIVE"]
    ToCanceled["Transitar: OPEN -> CANCELED\n(terminal) e atualizar updatedAt"]

    Persist["Persistir ClassroomGroup\ne auditoria"]
    EndOk(["Fim: Estado da turma atualizado (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Trans
    Trans -- "Iniciar" --> CheckStart
    CheckStart -- "Não" --> ErrStart --> EndFail
    CheckStart -- "Sim" --> ToInProg --> Persist --> EndOk

    Trans -- "Encerrar" --> CheckClose
    CheckClose -- "Não" --> ErrClose --> EndFail
    CheckClose -- "Sim" --> ToClosed --> Persist --> EndOk

    Trans -- "Cancelar" --> CheckCancel
    CheckCancel -- "Não" --> ErrCancel --> EndFail
    CheckCancel -- "Sim" --> ToCanceled --> Persist --> EndOk
```

## 7. Bounded Context: Reports

Contexto responsável pela solicitação síncrona (`< 1.000` registros -> `200 OK` com `downloadUrl`) ou assíncrona (`≥ 1.000` registros -> `202 Accepted` com `reportId` em lotes de `250` e *checkpoints* no PostgreSQL + upload no S3), consulta de status e download via *presigned URL* (`ReportStatus`: `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `EXPIRED`).

### 7.1 Operação: Solicitar Geração de Relatório (`Report.create` / `RequestReportService`)

* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, `TEACHER` (restrito às próprias turmas/disciplinas)

* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `requestedById` `ACTIVE` com perfil compatível com `ReportType`; `type` e `format` (`CSV`/`PDF`) válidos; parâmetros válidos e respeitando escopo do docente.

* **Garantias & Máquina de Estados:** Persiste `Report` (`UUIDv7`) em `report_jobs`; se volume `< 1.000` registros, gera e salva no S3 retornando `200 OK` com `status: "COMPLETED"` e `downloadUrl`; se `≥ 1.000` registros, mantém `PENDING` para processamento assíncrono e retorna `202 Accepted` com `status: "PENDING"` e `downloadUrl: null`.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Solicitar Relatório\n(STAFF / COORDINATOR / TEACHER)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro 400: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar relatório existente\npor X-Idempotency-Key"]
    HasExisting{"Relatório já existe\npara a chave?"}
    RetExisting(["Retornar relatório original persistido\n(sem duplicação)"])

    CheckActorParams{"Solicitante ACTIVE com perfil\ncompatível, type/format válidos\ne escopo/parâmetros OK?"}
    ErrParams["Erro 403/422: Sem permissão,\nescopo inválido ou parâmetros incorretos"]

    CreatePending["Criar Report (UUIDv7) em report_jobs\ncom status inicial PENDING"]
    CheckVolume{"Volume estimado\né >= 1.000 registros?"}

    ExecSync["Processar na requisição, salvar no S3\ne retornar 200 OK (COMPLETED + downloadUrl)"]
    EnqueueAsync["Manter PENDING na fila para worker\ne retornar 202 Accepted (PENDING + downloadUrl: null)"]
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> LookupKey --> HasExisting
    HasExisting -- "Sim" --> RetExisting
    HasExisting -- "Não" --> CheckActorParams
    CheckActorParams -- "Não" --> ErrParams --> EndFail
    CheckActorParams -- "Sim" --> CreatePending --> CheckVolume
    CheckVolume -- "Não (< 1.000)" --> ExecSync
    CheckVolume -- "Sim (>= 1.000)" --> EnqueueAsync
```

### 7.2 Operação: Processar Relatório em Segundo Plano (`Report.startProcessing` / `ProcessReportJobService`)

* **Atores Autorizados:** Processo interno de *Worker* assíncrono

* **Restrições:** Captura exclusiva no PostgreSQL via `SELECT ... FOR UPDATE SKIP LOCKED` em jobs `PENDING` ou `PROCESSING` recuperáveis.

* **Garantias & Máquina de Estados:** Transita `PENDING` → `PROCESSING` (`startProcessing()`) e registra `startedAt`; extrai e renderiza paginado em **lotes de 250 registros**, salvando *checkpoints* (`last_processed_cursor`, `progress`) no PostgreSQL para proteger os 2 GB de RAM e permitir retomada.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Capturar Job na Fila\n(Worker Assíncrono)"])
    ClaimJob["Capturar próximo job via\nSELECT ... FOR UPDATE SKIP LOCKED\n(PENDING ou PROCESSING recuperável)"]
    HasJob{"Job capturado?"}
    EndIdle(["Fim: Sem jobs elegíveis no momento"])

    StartProc["Chamar report.startProcessing():\nstatus -> PROCESSING e registrar startedAt"]
    FetchBatch["Extrair próximo lote de 250 registros\na partir de last_processed_cursor"]
    RenderChunk["Renderizar/acumular lote\nem CSV ou PDF"]
    SaveCheckpoint["Salvar checkpoint no PostgreSQL\n(last_processed_cursor e progress)"]
    MoreRows{"Existem mais lotes\na processar?"}
    UploadS3["Enviar arquivo CSV/PDF\nconcluído para o Amazon S3"]
    EndReady(["Fim: Pronto para concluir\n(COMPLETED ou FAILED)"])

    Start --> ClaimJob --> HasJob
    HasJob -- "Não" --> EndIdle
    HasJob -- "Sim" --> StartProc --> FetchBatch --> RenderChunk --> SaveCheckpoint --> MoreRows
    MoreRows -- "Sim" --> FetchBatch
    MoreRows -- "Não" --> UploadS3 --> EndReady
```

### 7.3 Operação: Concluir ou Falhar Geração do Relatório (`Report.complete` / `Report.fail`)

* **Atores Autorizados:** Processo interno de *Worker* assíncrono

* **Restrições:** Relatório estritamente em `PROCESSING`; para `complete()`, arquivo CSV/PDF gerado integralmente e enviado com sucesso ao Amazon S3.

* **Garantias & Máquina de Estados:** Em sucesso (`complete()`), transita `PROCESSING` → `COMPLETED`, grava `file_url`, `file_size_bytes`, `completed_at`, `expires_at` e emite `ReportCompleted`; em erro (`fail()`), transita `PROCESSING` → `FAILED`, grava `error_message`, `completed_at` e emite `ReportFailed` na auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Finalizar Execução do Job\n(Worker Assíncrono)"])
    CheckProcessing{"Report está estritamente\nem estado PROCESSING?"}
    ErrNotProc["Erro: Transição inválida\n(esperado estado PROCESSING)"]

    Outcome{"Execução obteve sucesso\ne upload no S3 concluído?"}
    CompleteRep["Transitar: PROCESSING -> COMPLETED,\nsalvar file_url, file_size_bytes,\ncompleted_at e expires_at"]
    EmitComp["Emitir evento ReportCompleted\n(reportId, requestedById, fileUrl)"]

    FailRep["Transitar: PROCESSING -> FAILED,\nsalvar error_message\ne completed_at"]
    EmitFail["Emitir evento ReportFailed\nna trilha de auditoria"]

    Persist["Persistir Report atualizado"]
    EndOk(["Fim: Job encerrado (COMPLETED ou FAILED)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckProcessing
    CheckProcessing -- "Não" --> ErrNotProc --> EndFail
    CheckProcessing -- "Sim" --> Outcome
    Outcome -- "Sim" --> CompleteRep --> EmitComp --> Persist --> EndOk
    Outcome -- "Não" --> FailRep --> EmitFail --> Persist --> EndOk
```

### 7.4 Operação: Consultar Status e Baixar Relatório Gerado (`Report.isReadyForDownload` / `DownloadReportService`)

* **Atores Autorizados:** Solicitante (`requestedById`) ou `COORDINATOR`

* **Restrições:** `Report` existente e pertencente ao solicitante (ou ator é `COORDINATOR`); no download, status `COMPLETED` e dentro da validade (`isReadyForDownload() === true`, antes de `expiresAt`).

* **Garantias & Máquina de Estados:** Na consulta de status (`GET /api/v1/reports/:reportId`), retorna `200 OK` com `status`, `progressPercentage` e demais metadados; no download (`GET /api/v1/reports/:reportId/download`), retorna `200 OK` com *Presigned URL* temporária do S3, `409 Conflict` se ainda não pronto/falhou ou `410 Gone` se expirado.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Consultar ou Baixar Relatório\n(Solicitante ou COORDINATOR)"])
    CheckExistsAndOwner{"Report existe e ator é\nsolicitante ou COORDINATOR?"}
    ErrAuth["Erro 403/404: Relatório não encontrado\nou sem permissão de acesso"]

    Op{"Operação:\nconsultar status ou baixar?"}
    ReturnStatus(["Retornar status, progressPercentage\ne metadados (200 OK)"])

    CheckExpired{"Report está EXPIRED\nou expiresAt ultrapassado?"}
    ErrGone["Erro 410 Gone: Relatório\nexpirado (REPORT_EXPIRED)"]

    CheckReady{"status === COMPLETED e\nreport.isReadyForDownload() === true?"}
    ErrNotReady["Erro 409 Conflict: Relatório ainda\npendente, processando ou falhou"]

    GenPresigned["Gerar Presigned URL temporária\ndo Amazon S3"]
    EndOk(["Fim: URL pré-assinada retornada (200)"])
    EndFail(["Fim: Requisição rejeitada"])

    Start --> CheckExistsAndOwner
    CheckExistsAndOwner -- "Não" --> ErrAuth --> EndFail
    CheckExistsAndOwner -- "Sim" --> Op

    Op -- "Consultar status" --> ReturnStatus
    Op -- "Baixar" --> CheckExpired
    CheckExpired -- "Sim" --> ErrGone --> EndFail
    CheckExpired -- "Não" --> CheckReady
    CheckReady -- "Não" --> ErrNotReady --> EndFail
    CheckReady -- "Sim" --> GenPresigned --> EndOk
```

### 7.5 Operação: Expirar Relatório Vencido (`Report.expire` / Rotina Noturna de Limpeza)

* **Atores Autorizados:** *Job* agendado interno (janela noturna às 02h00)

* **Restrições:** `Report` com status `COMPLETED` e `expiresAt` ultrapassado em relação à data/hora atual.

* **Garantias & Máquina de Estados:** Remove objeto físico do Amazon S3, transita `COMPLETED` → `EXPIRED`, invalida `file_url` (`null`) e mantém histórico auditável no PostgreSQL.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Rotina Noturna de Expiração\n(02h00 - Job Agendado)"])
    CheckExpiredCond{"Report está COMPLETED e\nexpiresAt <= data/hora atual?"}
    Skip(["Ignorar: Ainda válido ou\nnão elegível para expiração"])

    DeleteS3["Remover objeto físico\ndo bucket no Amazon S3"]
    SetExpired["Transitar: COMPLETED -> EXPIRED\ne definir file_url = null"]
    PersistAudit["Persistir Report (EXPIRED) mantendo\nhistórico auditável e registrar log"]
    EndOk(["Fim: Relatório expirado e\narquivo removido do S3"])

    Start --> CheckExpiredCond
    CheckExpiredCond -- "Não" --> Skip
    CheckExpiredCond -- "Sim" --> DeleteS3 --> SetExpired --> PersistAudit --> EndOk
```