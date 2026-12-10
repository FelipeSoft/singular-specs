# Diagramas de Atividades — Singular

## 1. Bounded Context: Enrollments

### 1.1 Operação: Criar Matrícula (`Enrollment.create` / `CreateEnrollmentService`)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Criar Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro 400: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar matrícula existente\npor X-Idempotency-Key"]
    HasExisting{"Matrícula já\nexiste para a chave?"}
    RetExisting(["Retornar o resultado original de criação\n(sem duplicação)"])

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

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Ativar Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckStatus{"Enrollment está\nestritamente em PENDING?"}
    ErrStatus["Erro 409: Transição inválida\n(esperado estado PENDING)"]

    CheckSeats{"Catálogo retorna turma OPEN,\nversão e vaga disponível?"}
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

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Trancar Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckRole{"Perfil ADMINISTRATIVE_STAFF\nou COORDINATOR?"}
    ErrRole["Erro 403 FORBIDDEN\n(o aluno usa Solicitar Trancamento, ADR-030)"]
    CheckState{"Enrollment está\nestritamente em ACTIVE?"}
    ErrState["Erro 409: Transição inválida\n(esperado estado ACTIVE)"]

    LockState["Transitar Enrollment:\nACTIVE -> LOCKED e gravar statusReason"]
    ReleaseSeat["Liberar vaga na ClassroomGroup\n(enrolledCount - 1, version + 1)"]
    PersistAudit["Persistir Enrollment (LOCKED) e\ngravar evento EnrollmentLocked"]
    EndOk(["Fim: Matrícula LOCKED (204)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckRole
    CheckRole -- "Não" --> ErrRole --> EndFail
    CheckRole -- "Sim" --> CheckState
    CheckState -- "Não" --> ErrState --> EndFail
    CheckState -- "Sim" --> LockState
    LockState --> ReleaseSeat --> PersistAudit --> EndOk
```

### 1.4.1 Operação: Solicitar ou Desistir do Trancamento (`Enrollment.requestLock` / `cancelLockRequest`)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Pedido de Trancamento\n(STUDENT titular)"])
    Replay{"X-Idempotency-Key já\nem enrollment_events?"}
    ReturnOld(["Fim: 200 com o estado atual"])
    Find{"Matrícula existe?"}
    Err404["Erro 404 ENROLLMENT_NOT_FOUND"]
    Owner{"Perfil STUDENT e\nactorMemberId === studentId?"}
    Err403["Erro 403 FORBIDDEN"]
    Action{"Pedir ou desistir?"}
    CheckReason{"reason com 3 a 500\ncaracteres?"}
    ErrReason["Erro 400 VALIDATION_ERROR"]
    Active{"Matrícula ACTIVE?"}
    ErrState["Erro 409 ENROLLMENT_INVALID_STATE_TRANSITION"]
    Pending{"lockRequest.status\n= PENDING?"}
    ErrPending["Erro 409 ENROLLMENT_LOCK_REQUEST_ALREADY_PENDING"]
    Request["lockRequest = PENDING (motivo, requestedAt)\ne gravar EnrollmentLockRequested"]
    HasPending{"lockRequest.status\n= PENDING?"}
    ErrNotPending["Erro 409 ENROLLMENT_LOCK_REQUEST_NOT_PENDING"]
    Cancel["lockRequest = CANCELED\ne gravar EnrollmentLockRequestCanceled"]
    EndOk(["Fim: 200 (matrícula ACTIVE, vaga intacta)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Replay
    Replay -- "Sim" --> ReturnOld
    Replay -- "Não" --> Find
    Find -- "Não" --> Err404 --> EndFail
    Find -- "Sim" --> Owner
    Owner -- "Não" --> Err403 --> EndFail
    Owner -- "Sim" --> Action
    Action -- "Pedir" --> CheckReason
    CheckReason -- "Não" --> ErrReason --> EndFail
    CheckReason -- "Sim" --> Active
    Active -- "Não" --> ErrState --> EndFail
    Active -- "Sim" --> Pending
    Pending -- "Sim" --> ErrPending --> EndFail
    Pending -- "Não" --> Request --> EndOk
    Action -- "Desistir" --> HasPending
    HasPending -- "Não" --> ErrNotPending --> EndFail
    HasPending -- "Sim" --> Cancel --> EndOk
```

### 1.4.2 Operação: Aprovar ou Reprovar Pedido de Trancamento (`ApproveEnrollmentLockRequestService` / `RejectEnrollmentLockRequestService`)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Decidir Pedido\n(ADMINISTRATIVE_STAFF / COORDINATOR, Caixa de Entrada)"])
    Find{"Matrícula existe?"}
    Err404["Erro 404 ENROLLMENT_NOT_FOUND"]
    IsPending{"lockRequest.status = PENDING?\n(implica matrícula ACTIVE)"}
    Err409["Erro 409 ENROLLMENT_LOCK_REQUEST_NOT_PENDING"]
    Decision{"Aprovar ou reprovar?"}
    HasResponse{"response com 3 a 500\ncaracteres?"}
    Err400["Erro 400 VALIDATION_ERROR"]
    Reject["lockRequest = REJECTED com parecer\ne gravar EnrollmentLockRequestRejected"]
    Tx["Transação única: lockRequest = APPROVED,\nEnrollment ACTIVE -> LOCKED, releaseClassroomSeat,\neventos EnrollmentLockRequestApproved e EnrollmentLocked\ncom a mesma chave do comando"]
    EndApproved(["Fim: 200 (matrícula LOCKED)"])
    EndRejected(["Fim: 200 (matrícula ACTIVE)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Find
    Find -- "Não" --> Err404 --> EndFail
    Find -- "Sim" --> IsPending
    IsPending -- "Não" --> Err409 --> EndFail
    IsPending -- "Sim" --> Decision
    Decision -- "Reprovar" --> HasResponse
    HasResponse -- "Não" --> Err400 --> EndFail
    HasResponse -- "Sim" --> Reject --> EndRejected
    Decision -- "Aprovar" --> Tx --> EndApproved
```

### 1.5 Operação: Reativar Matrícula (`Enrollment.reactivate` / `ReactivateEnrollmentService`)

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

### 2.1 Operação: Agendar Aula (`Lesson.create` / `ScheduleLessonService`)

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

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Gerir Material da Aula\n(TEACHER titular / COORDINATOR)"])
    Action{"Anexar (POST /files) ou\nremover (DELETE /files/:fileId)?"}

    CheckStateAdd{"Lesson está em\nSCHEDULED ou TAUGHT?"}
    ErrCanceled["Erro 409: Aula cancelada não\naceita novos anexos"]

    CheckDupOrObj{"FileUploadFacade.consumeUpload:\nreserva do usuário, LESSON_MATERIAL,\nainda não usada e arquivo no S3?"}
    ErrObj["Erro 404/409/410/422 de arquivo\n(410 traz newUpload para reenviar ao S3)"]
    AddToList["Na mesma transação: marcar ATTACHED,\nadicionar fileId em fileIds\ne atualizar updatedAt"]

    CheckFileInLesson{"fileId está presente\nna lista da aula?"}
    ErrFileNotFound["Erro 404: Anexo não encontrado\nna aula"]
    RemFromList["Na mesma transação: remover fileId\nde fileIds e releaseFile (RELEASED)"]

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

### 3.1 Operação: Registrar Frequência da Aula (`Attendance.markAsPresent` / `markAsAbsent` / `markAsPartialAbsence`)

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

    CheckReasonAndFile{"reason informado e, se fileId informado,\nconsumeUpload (ABSENCE_JUSTIFICATION) ok?"}
    ErrPayload["Erro 400 (motivo) ou 404/409/410/422\nde arquivo (410 traz newUpload)"]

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

### 3.6 Operação: Consultar Justificativas de Falta (`ListAbsenceJustificationsService` / `GET /api/v1/absence-justifications`)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Consultar Justificativas"])
    CheckAuth{"Cookie válido e perfil\nADMINISTRATIVE_STAFF, COORDINATOR\nou STUDENT?"}
    ErrAuth["Erro 401 / 403"]
    CheckQuery{"page, limit, status, memberId\ne lessonId válidos? (ADR-020)"}
    ErrQuery["Erro 400 VALIDATION_ERROR\n(validation[])"]
    IsStudent{"Perfil STUDENT?"}
    OtherMember{"memberId informado é\nde outro aluno?"}
    Err403["Erro 403 FORBIDDEN"]
    Force["memberId = memberId do ator"]
    FindPage["findJustificationPage: filtros + ordem createdAt desc,\nabsenceJustificationId desc + total filtrado"]
    EndOk(["Fim: 200 { data, meta }"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckAuth
    CheckAuth -- "Não" --> ErrAuth --> EndFail
    CheckAuth -- "Sim" --> CheckQuery
    CheckQuery -- "Não" --> ErrQuery --> EndFail
    CheckQuery -- "Sim" --> IsStudent
    Contacts["getMemberContacts com os memberId\ndistintos da página (ADR-029) e anexar student"]
    IsStudent -- "Não" --> FindPage
    IsStudent -- "Sim" --> OtherMember
    OtherMember -- "Sim" --> Err403 --> EndFail
    OtherMember -- "Não" --> Force --> FindPage
    FindPage --> Contacts --> EndOk
```

## 4. Bounded Context: People Management

### 4.1 Operação: Cadastrar Membro (`Member.create` / `RegisterMemberService`)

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

### 5.1 Operação: Criar Conta de Usuário (`User.create` / `CreateUserService`)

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
    ClearCookie["Limpar Cookie HttpOnly (Max-Age=0)\nsessão stateless, sem estado\nno servidor (ADR-012)"]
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

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Atualizar Credenciais\n(Titular / STAFF / COORDINATOR)"])
    CheckUserExists{"User existe\nno IAM?"}
    ErrUser["Erro 404: Usuário não encontrado"]

    CheckPerm{"Titular ou perfil com\npermissão sobre a conta?\n(ADR-014)"}
    ErrPerm["Erro 403 FORBIDDEN"]
    CheckActiveUser{"User está ACTIVE?"}
    ErrInactive["Erro 409 IAM_USER_INACTIVE\n(ADR-019)"]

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
    CheckUserExists -- "Sim" --> CheckPerm
    CheckPerm -- "Não" --> ErrPerm --> EndFail
    CheckPerm -- "Sim" --> CheckActiveUser
    CheckActiveUser -- "Não" --> ErrInactive --> EndFail
    CheckActiveUser -- "Sim" --> CheckCurrentPass
    CheckCurrentPass -- "Não" --> ErrCurrentPass --> EndFail
    CheckCurrentPass -- "Sim" --> CheckEmailAndPass
    CheckEmailAndPass -- "Não" --> ErrInvalid --> EndFail
    CheckEmailAndPass -- "Sim" --> UpdatePair --> PersistAudit --> EndOk
```

### 5.4 Operação: Revogar ou Reabilitar Acesso (`InactivateUserService` / `ActivateUserService`)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Inativar ou Ativar Usuário\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckExists{"User alvo\nexiste?"}
    ErrNotFound["Erro 404: Usuário não encontrado"]

    Op{"Operação:\ninativar ou ativar?"}
    CheckSelf{"targetUserId === actorUserId\n(auto-inativação)?"}
    ErrSelf["Erro 409: Operador não pode\ninativar a própria conta"]
    CheckTeacher{"Alvo TEACHER com membro\nvinculado? (findMemberByUserId)"}
    CheckLessons{"Aulas SCHEDULED futuras\nsem substituto?\n(LessonsFacade, ADR-033)"}
    ErrLessons["Erro 422: IAM_USER_BLOCKING_FUTURE_LESSONS"]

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
    CheckSelf -- "Não" --> CheckTeacher
    CheckTeacher -- "Não" --> SetInactive
    CheckTeacher -- "Sim" --> CheckLessons
    CheckLessons -- "Sim" --> ErrLessons --> EndFail
    CheckLessons -- "Não" --> SetInactive --> PersistAudit --> EndOk
    Op -- "Ativar" --> SetActive --> PersistAudit --> EndOk
```

### 5.5 Operação: Consultar Usuários (`ListUsersService` / `GET /api/v1/users`)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Consultar Usuários"])
    CheckAuth{"Cookie válido e perfil\nADMINISTRATIVE_STAFF\nou COORDINATOR?"}
    ErrAuth["Erro 401 / 403"]
    CheckQuery{"page, limit, role, status\ne search válidos? (ADR-020)"}
    ErrQuery["Erro 400 VALIDATION_ERROR\n(validation[])"]
    FindPage["findPage: filtros + ordem createdAt desc,\nuserId desc + total filtrado"]
    EndOk(["Fim: 200 { data, meta: { page, limit, total } }\nsem passwordHash"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckAuth
    CheckAuth -- "Não" --> ErrAuth --> EndFail
    CheckAuth -- "Sim" --> CheckQuery
    CheckQuery -- "Não" --> ErrQuery --> EndFail
    CheckQuery -- "Sim" --> FindPage --> EndOk
```

### 5.6 Operação: Restaurar Sessão do SPA (`GetCurrentUserService` / `GET /api/v1/auth/me`)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Frontend carrega ou recarrega a página"])
    CheckCookie{"Cookie HttpOnly presente\ne JWT válido em memória?"}
    Err401["Erro 401 UNAUTHORIZED"]
    FindUser["UserRepository.findById(userId do token)"]
    Exists{"Conta existe?"}
    Build["Montar user: userId, memberId e role do token,\nemail da conta, fullName via findMemberByUserId,\nexpiresAt = exp do token"]
    EndOk(["Fim: 200 { expiresAt, user }"])
    EndFail(["Fim: Frontend vai para o login"])

    Start --> CheckCookie
    CheckCookie -- "Não" --> Err401 --> EndFail
    CheckCookie -- "Sim" --> FindUser --> Exists
    Exists -- "Não" --> Err401
    Exists -- "Sim" --> Build --> EndOk
```

## 6. Bounded Context: Academic Catalog

### 6.1 Operação: Criar Curso (`Course.create`)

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

### 7.1 Operação: Solicitar Geração de Relatório (`Report.create` / `RequestReportService`)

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

### 7.6 Operação: Consultar Relatórios (`ListReportsService` / `GET /api/v1/reports`)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Consultar Relatórios"])
    CheckAuth{"Cookie válido e perfil\nCOORDINATOR, ADMINISTRATIVE_STAFF\nou TEACHER?"}
    ErrAuth["Erro 401 / 403"]
    CheckQuery{"page, limit, status, type\ne format válidos? (ADR-020)"}
    ErrQuery["Erro 400 VALIDATION_ERROR\n(validation[])"]
    Scope{"Perfil COORDINATOR?"}
    All["Sem filtro de solicitante"]
    HasMember{"Ator tem memberId?"}
    Empty(["Fim: 200 com data vazio e total 0"])
    Own["requestedById = memberId do ator"]
    FindPage["findPage: filtros + ordem createdAt desc,\nreportId desc + total filtrado"]
    EndOk(["Fim: 200 { data, meta }\nsem downloadUrl"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckAuth
    CheckAuth -- "Não" --> ErrAuth --> EndFail
    CheckAuth -- "Sim" --> CheckQuery
    CheckQuery -- "Não" --> ErrQuery --> EndFail
    CheckQuery -- "Sim" --> Scope
    Scope -- "Sim" --> All --> FindPage
    Scope -- "Não" --> HasMember
    HasMember -- "Não" --> Empty
    HasMember -- "Sim" --> Own --> FindPage
    FindPage --> EndOk
```

## 8. Infraestrutura: Upload de Arquivos

### 8.1 Operação: Reservar e Enviar Arquivo (`FileUploadFacade.reserveUpload` / `POST /api/v1/files/upload-requests`)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: usuário escolhe o arquivo\nna tela da aula ou da justificativa"])
    CheckKey{"X-Idempotency-Key\nválida?"}
    ErrKey["Erro 400: chave ausente ou inválida"]
    Replay{"Reserva já existe\npara a chave?"}
    SameData{"Mesmos dados?"}
    ErrConflict["Erro 422: FILE_UPLOAD_IDEMPOTENCY_KEY_CONFLICT"]
    RetReplay(["200: mesma reserva\ncom formulário novo"])
    CheckRole{"Perfil pode reservar\npara a finalidade?"}
    ErrRole["Erro 403"]
    CheckLimits{"Tipo, extensão e tamanho\ndentro do limite?"}
    ErrLimits["Erro 422: TYPE_NOT_ALLOWED\nou TOO_LARGE"]
    Reserve["Gravar file_uploads PENDING\n(expira em 15 min)"]
    Sign["createUploadForm: POST pré-assinado\n(chave, tipo e tamanho fixos)"]
    Ret["201: fileId + formulário"]
    Upload["Frontend envia o arquivo\ndireto ao S3"]
    S3Ok{"S3 aceitou?\n(prazo, tipo, tamanho)"}
    Retry["Frontend pede reserva nova"]
    Save(["Frontend salva a aula/justificativa\ncom o fileId (consumeUpload)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> Replay
    Replay -- "Sim" --> SameData
    SameData -- "Sim" --> RetReplay
    SameData -- "Não" --> ErrConflict --> EndFail
    Replay -- "Não" --> CheckRole
    CheckRole -- "Não" --> ErrRole --> EndFail
    CheckRole -- "Sim" --> CheckLimits
    CheckLimits -- "Não" --> ErrLimits --> EndFail
    CheckLimits -- "Sim" --> Reserve --> Sign --> Ret --> Upload --> S3Ok
    S3Ok -- "Sim" --> Save
    S3Ok -- "Não" --> Retry --> Start
```

### 8.2 Operação: Consumir Reserva ao Salvar (`FileUploadFacade.consumeUpload`)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: service da aula ou da justificativa\nrecebe o fileId"])
    Exists{"Reserva existe?"}
    Err404["Erro 404: FILE_UPLOAD_NOT_FOUND"]
    Owner{"Dono é o usuário?"}
    Err403["Erro 403"]
    Purpose{"Mesma finalidade?"}
    ErrPurpose["Erro 422: PURPOSE_MISMATCH"]
    Pending{"Status PENDING?"}
    Err409["Erro 409: ALREADY_USED"]
    InS3{"Objeto existe no S3?"}
    Expired{"Reserva vencida?"}
    NewRes["Apagar reserva antiga e criar\nreserva nova (mesmos dados)"]
    Err410["Erro 410: FILE_UPLOAD_EXPIRED\ncom newUpload"]
    Err422Up["Erro 422: NOT_UPLOADED"]
    Content{"Tipo e tamanho\nno S3 conferem?"}
    Err422Content["Erro 422: INVALID_CONTENT"]
    Attach["ATTACHED, sizeBytes, attachedAt,\nexpiresAt = null (mesma transação)"]
    EndOk(["Fim: arquivo vinculado"])
    EndFail(["Fim: nada muda na aula/justificativa"])

    Start --> Exists
    Exists -- "Não" --> Err404 --> EndFail
    Exists -- "Sim" --> Owner
    Owner -- "Não" --> Err403 --> EndFail
    Owner -- "Sim" --> Purpose
    Purpose -- "Não" --> ErrPurpose --> EndFail
    Purpose -- "Sim" --> Pending
    Pending -- "Não" --> Err409 --> EndFail
    Pending -- "Sim" --> InS3
    InS3 -- "Não" --> Expired
    Expired -- "Sim" --> NewRes --> Err410 --> EndFail
    Expired -- "Não" --> Err422Up --> EndFail
    InS3 -- "Sim" --> Content
    Content -- "Não" --> Err422Content --> EndFail
    Content -- "Sim" --> Attach --> EndOk
```

### 8.3 Operação: Limpeza de Uploads (`FileUploadFacade.purgeExpiredUploads` / job a cada 5 minutos)

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: job a cada 5 minutos"])
    Select["Buscar lote: PENDING vencidas,\nPENDING com arquivo há mais de 24 h\ne RELEASED"]
    Any{"Há registros?"}
    Delete["deleteObject no S3"]
    S3Ok{"S3 respondeu?"}
    Keep["Manter registro\n(failedCount + 1)"]
    Remove["DELETE do registro\n(deletedCount + 1)"]
    EndOk(["Fim da rodada"])

    Start --> Select --> Any
    Any -- "Não" --> EndOk
    Any -- "Sim" --> Delete --> S3Ok
    S3Ok -- "Não" --> Keep --> Any
    S3Ok -- "Sim" --> Remove --> Any
```
