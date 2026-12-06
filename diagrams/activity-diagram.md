# Diagramas de Atividades — Singular
> **Sistema de Gestão Acadêmica — Colégio Sanquim (Mogi Mirim – SP)**

Este documento reúne os diagramas de atividades em **Mermaid** construídos a partir da especificação técnica do **Singular**, organizados por **Bounded Context** e por **operação**, integrando:
1. **Fluxo operacional e atores/serviços** (Seções 2 e 4);
2. **Restrições (pré-condições, permissões, idempotência e conflitos) e garantias (pós-condições, auditoria e efeitos colaterais)** (Seção 5);
3. **Máquinas de estado** (Seção 6).

---

## 1. Bounded Context: Enrollments

Contexto responsável pelo ciclo de vida das matrículas (`PENDING`, `ACTIVE`, `LOCKED`, `CANCELED`, `COMPLETED`, `FAILED`), enturmação, pré-requisitos, horários e reserva/liberação de vagas sob lock otimista.

### 1.1 Operação: Criar Matrícula (`Enrollment.create` / `CreateEnrollmentService`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) obrigatório; `Member` (`studentId`) `ACTIVE` e `STUDENT`; `Course` (`courseId`) `ACTIVE`; `ClassroomGroup` vinculada ao `courseId`, status `OPEN` e `availableSeats > 0`; `subjectIds` na matriz do curso e ofertadas na turma; pré-requisitos concluídos (`COMPLETED`); sem conflito de `scheduleSlot` ou matrícula `PENDING`/`ACTIVE` duplicada no mesmo período (`sortKey`).
* **Garantias & Máquina de Estados:** Persiste `Enrollment` (`UUIDv7`) com estado inicial `PENDING` e registra evento imutável `EnrollmentCreated` (`actorId`, `correlationId`, `idempotencyKey`); em retentativa com mesma chave, retorna o registro original sem duplicar.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Criar Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar matrícula existente\npor X-Idempotency-Key"]
    HasExisting{"Matrícula já\nexiste para a chave?"}
    RetExisting(["Retornar matrícula original persistida\n(sem duplicação)"])

    CheckStudent{"Member (studentId) existe,\nestá ACTIVE e vínculo STUDENT?"}
    ErrStudent["Erro: Aluno inexistente,\ninativo ou sem vínculo STUDENT"]

    CheckCourse{"Course (courseId)\nestá ACTIVE?"}
    ErrCourse["Erro: Curso inexistente\nou inativo"]

    CheckClassroom{"ClassroomGroup do courseId,\nstatus OPEN e availableSeats > 0?"}
    ErrClassroom["Erro: Turma inválida, não OPEN\nou sem vagas disponíveis"]

    CheckSubjects{"Todas as subjectIds pertencem à matriz\ne são ofertadas na ClassroomGroup?"}
    ErrSubjects["Erro: Disciplina fora da matriz\nou não ofertada na turma"]

    CheckPrereqs{"Pré-requisitos das subjectIds\nconcluídos (COMPLETED)?"}
    ErrPrereqs["Erro: Pré-requisito pendente"]

    CheckConflicts{"Sem conflito de scheduleSlot e sem\nmatrícula PENDING/ACTIVE duplicada\nna mesma turma/período (sortKey)?"}
    ErrConflict["Erro: Choque de horário ou\nmatrícula duplicada no período"]

    CreatePending["Criar Enrollment (UUIDv7)\ncom status inicial PENDING"]
    SaveAndAudit["Persistir Enrollment (PENDING) e gravar\nevento imutável EnrollmentCreated\n(actorId, correlationId, idempotencyKey)"]
    EndOk(["Fim: Matrícula em estado PENDING"])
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

---

### 1.2 Operação: Ativar Matrícula (`Enrollment.activate` / `ActivateEnrollmentService`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** Matrícula estritamente em `PENDING`; `ClassroomGroup` com vaga disponível (`enrolledCount < maxCapacity`) e sem conflito de versão otimista (`version`).
* **Garantias & Máquina de Estados:** Transita `PENDING` → `ACTIVE`, reserva vaga na `ClassroomGroup` (`enrolledCount + 1`, `version + 1`) via lock otimista (lançando `OptimisticLockError` em colisão) e grava `EnrollmentActivated` na trilha de auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Ativar Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckStatus{"Enrollment está\nestritamente em PENDING?"}
    ErrStatus["Erro: Transição inválida\n(esperado estado PENDING)"]

    CheckSeats{"ClassroomGroup possui\nvaga disponível (enrolledCount < maxCapacity)?"}
    ErrNoSeats["Erro: Sem vaga disponível\nna ClassroomGroup"]

    Activate["Transitar Enrollment:\nPENDING -> ACTIVE"]
    ReserveSeat{"Reservar vaga com lock otimista\n(enrolledCount + 1, version + 1)\nsem conflito de versão?"}
    ErrLock["Erro: OptimisticLockError\n(conflito de concorrência na vaga)"]

    PersistAudit["Persistir Enrollment (ACTIVE) e gravar\nevento EnrollmentActivated na auditoria"]
    EndOk(["Fim: Matrícula em estado ACTIVE"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckStatus
    CheckStatus -- "Não" --> ErrStatus --> EndFail
    CheckStatus -- "Sim" --> CheckSeats
    CheckSeats -- "Não" --> ErrNoSeats --> EndFail
    CheckSeats -- "Sim" --> Activate --> ReserveSeat
    ReserveSeat -- "Não" --> ErrLock --> EndFail
    ReserveSeat -- "Sim" --> PersistAudit --> EndOk
```

---

### 1.3 Operação: Adicionar ou Remover Disciplina (`Enrollment.addSubject` / `Enrollment.removeSubject`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** Matrícula em `PENDING` ou `ACTIVE`. Na adição: disciplina ofertada na turma, pré-requisitos atendidos e sem choque de `scheduleSlot`. Na remoção: `subjectIds.length > 1` e respeito ao mínimo de créditos/disciplinas do período.
* **Garantias & Máquina de Estados:** Mantém estado `PENDING` ou `ACTIVE`, atualiza `subjectIds` e `updatedAt`; se já `ACTIVE`, ajusta registros futuros de `Attendance` apenas para as disciplinas vigentes.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Alterar Disciplinas da Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckState{"Enrollment está em\nPENDING ou ACTIVE?"}
    ErrState["Erro: Estado incompatível\npara alterar disciplinas"]

    ActionType{"Operação é\nadição ou remoção?"}

    CheckAdd{"Disciplina ofertada na turma,\npré-requisitos OK e sem\nconflito de scheduleSlot?"}
    ErrAdd["Erro: Falha na validação\nde oferta, pré-requisito ou horário"]
    AddSubj["Adicionar subjectId em subjectIds\ne atualizar updatedAt"]

    CheckRem{"subjectIds.length > 1 e dentro\ndo mínimo de créditos/disciplinas\ndo período?"}
    ErrRem["Erro: Violação do limite mínimo\nde disciplinas/créditos"]
    RemSubj["Remover subjectId de subjectIds\ne atualizar updatedAt"]

    IsActive{"Enrollment está\nem estado ACTIVE?"}
    SyncFutureAtt["Ajustar registros futuros de Attendance\napenas para disciplinas vigentes"]
    Persist["Persistir alterações da matrícula\ne auditoria"]
    EndOk(["Fim: Disciplinas atualizadas"])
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

---

### 1.4 Operação: Trancar Matrícula (`Enrollment.lock` / `LockEnrollmentService`)
* **Atores Autorizados:** `STUDENT` (apenas própria matrícula), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** Matrícula em `ACTIVE`; se `STUDENT`, `actorMemberId` deve corresponder ao `studentId` da matrícula.
* **Garantias & Máquina de Estados:** Transita `ACTIVE` → `LOCKED`, grava `statusReason` opcional, libera vaga na `ClassroomGroup` (`enrolledCount - 1`, `version + 1`) e registra `EnrollmentLocked` na auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Trancar Matrícula\n(STUDENT titular / STAFF / COORDINATOR)"])
    CheckState{"Enrollment está\nem estado ACTIVE?"}
    ErrState["Erro: Transição inválida\n(esperado estado ACTIVE)"]

    IsStudent{"Ator possui perfil\nSTUDENT?"}
    CheckOwner{"actorMemberId ===\nenrollment.studentId?"}
    ErrOwner["Erro: STUDENT só pode trancar\na própria matrícula"]

    LockState["Transitar Enrollment:\nACTIVE -> LOCKED e gravar statusReason"]
    ReleaseSeat["Liberar vaga na ClassroomGroup\n(enrolledCount - 1, version + 1)"]
    PersistAudit["Persistir Enrollment (LOCKED) e\ngravar evento EnrollmentLocked"]
    EndOk(["Fim: Matrícula em estado LOCKED"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckState
    CheckState -- "Não" --> ErrState --> EndFail
    CheckState -- "Sim" --> IsStudent
    IsStudent -- "Sim" --> CheckOwner
    CheckOwner -- "Não" --> ErrOwner --> EndFail
    CheckOwner -- "Sim" --> LockState
    IsStudent -- "Não" --> LockState
    LockState --> ReleaseSeat --> PersistAudit --> EndOk
```

---

### 1.5 Operação: Reativar Matrícula (`Enrollment.reactivate` / `ReactivateEnrollmentService`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** Matrícula em `LOCKED`; `ClassroomGroup` em `OPEN` ou `IN_PROGRESS` com `availableSeats > 0` e sem conflito de lock otimista.
* **Garantias & Máquina de Estados:** Transita `LOCKED` → `ACTIVE`, limpa `statusReason` (`null`), reserva vaga (`enrolledCount + 1`, `version + 1`) e registra `EnrollmentActivated` na auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Reativar Matrícula\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckState{"Enrollment está\nem estado LOCKED?"}
    ErrState["Erro: Transição inválida\n(esperado estado LOCKED)"]

    CheckClass{"ClassroomGroup está OPEN ou\nIN_PROGRESS e availableSeats > 0?"}
    ErrClass["Erro: Turma indisponível ou\nsem vagas para reativação"]

    Reactivate["Transitar Enrollment: LOCKED -> ACTIVE\ne limpar statusReason (null)"]
    ReserveSeat{"Reservar vaga com lock otimista\n(enrolledCount + 1, version + 1)?"}
    ErrLock["Erro: OptimisticLockError\n(conflito de versão na vaga)"]

    PersistAudit["Persistir Enrollment (ACTIVE) e\ngravar evento EnrollmentActivated"]
    EndOk(["Fim: Matrícula em estado ACTIVE"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckState
    CheckState -- "Não" --> ErrState --> EndFail
    CheckState -- "Sim" --> CheckClass
    CheckClass -- "Não" --> ErrClass --> EndFail
    CheckClass -- "Sim" --> Reactivate --> ReserveSeat
    ReserveSeat -- "Não" --> ErrLock --> EndFail
    ReserveSeat -- "Sim" --> PersistAudit --> EndOk
```

---

### 1.6 Operação: Cancelar Matrícula (`Enrollment.cancel` / `CancelEnrollmentService`)
* **Atores Autorizados:** `COORDINATOR`
* **Restrições:** Matrícula em estado não terminal (`PENDING`, `ACTIVE` ou `LOCKED`); `reason` obrigatório e não vazio.
* **Garantias & Máquina de Estados:** Transita definitivamente para estado terminal `CANCELED` com `statusReason`; se estava `ACTIVE`, libera vaga (`enrolledCount - 1`, `version + 1`); grava `EnrollmentCanceled` (`reason`, `actorId`, `correlationId`).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Cancelar Matrícula\n(COORDINATOR)"])
    CheckNonTerminal{"Enrollment está em estado não\nterminal (PENDING, ACTIVE ou LOCKED)?"}
    ErrTerminal["Erro: Matrícula em estado terminal\nou inválido para cancelamento"]

    CheckReason{"Motivo (reason) informado\ne não vazio?"}
    ErrReason["Erro: Motivo do cancelamento\né obrigatório"]

    WasActive{"Status anterior\nera ACTIVE?"}
    CancelState["Transitar Enrollment para estado\nterminal CANCELED e salvar statusReason"]
    ReleaseSeat["Liberar vaga na ClassroomGroup\n(enrolledCount - 1, version + 1)"]
    PersistAudit["Persistir Enrollment (CANCELED) e\ngravar evento EnrollmentCanceled\n(reason, actorId, correlationId)"]
    EndOk(["Fim: Matrícula CANCELED (terminal)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckNonTerminal
    CheckNonTerminal -- "Não" --> ErrTerminal --> EndFail
    CheckNonTerminal -- "Sim" --> CheckReason
    CheckReason -- "Não" --> ErrReason --> EndFail
    CheckReason -- "Sim" --> WasActive --> CancelState
    WasActive -- "Sim" --> ReleaseSeat --> PersistAudit --> EndOk
    WasActive -- "Não" --> PersistAudit --> EndOk
```

---

### 1.7 Operação: Encerrar Matrícula por Aprovação ou Reprovação (`Enrollment.complete` / `Enrollment.fail`)
* **Atores Autorizados:** `COORDINATOR` (ou rotina autorizada de fechamento letivo)
* **Restrições:** Matrícula estritamente em `ACTIVE`; sem aulas `SCHEDULED` pendentes nem registros de `Attendance` em `PENDING` nas disciplinas da matrícula.
* **Garantias & Máquina de Estados:** Transita definitivamente para estado terminal `COMPLETED` ou `FAILED` e emite `EnrollmentCompleted` ou `EnrollmentFailed` habilitando pré-requisitos para períodos futuros.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Encerrar Matrícula\n(COORDINATOR / Rotina Autorizada)"])
    CheckActive{"Enrollment está\nestritamente em ACTIVE?"}
    ErrNotActive["Erro: Matrícula não está\nem estado ACTIVE"]

    CheckPendencies{"Existem aulas SCHEDULED ou\nchamadas (Attendance) PENDING\nnas disciplinas da matrícula?"}
    ErrPendencies["Erro: Existem aulas ou chamadas\npendentes para encerrar a matrícula"]

    Outcome{"Desfecho avaliado\n(APPROVED ou FAILED)?"}
    SetCompleted["Transitar para estado terminal\nCOMPLETED e emitir EnrollmentCompleted"]
    SetFailed["Transitar para estado terminal\nFAILED e emitir EnrollmentFailed"]
    Persist["Persistir estado final da matrícula\ne auditoria"]
    EndOk(["Fim: Matrícula encerrada (terminal)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckActive
    CheckActive -- "Não" --> ErrNotActive --> EndFail
    CheckActive -- "Sim" --> CheckPendencies
    CheckPendencies -- "Sim" --> ErrPendencies --> EndFail
    CheckPendencies -- "Não" --> Outcome
    Outcome -- "APPROVED" --> SetCompleted --> Persist --> EndOk
    Outcome -- "FAILED" --> SetFailed --> Persist --> EndOk
```

---

## 2. Bounded Context: Lessons

Contexto responsável pelo planejamento, edição, materiais de apoio, realização (`TAUGHT`) e cancelamento (`CANCELED`) das aulas presenciais (`SCHEDULED`, `TAUGHT`, `CANCELED`).

### 2.1 Operação: Agendar Aula (`Lesson.create` / `ScheduleLessonService`)
* **Atores Autorizados:** `TEACHER` (próprias turmas/disciplinas), `COORDINATOR`
* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `ClassroomGroup` em `OPEN` ou `IN_PROGRESS`; `Subject` ofertada na turma; `Member` (`memberId`) `ACTIVE`, `TEACHER` e alocado na disciplina da turma; horário dentro do expediente escolar (seg–sex 07h–17h, sáb 07h–14h, sem domingos) com `startTime < endTime` e `lessonDurationMinutes > 0` coerente; sem conflito de horário (`SCHEDULED`/`TAUGHT`) para turma ou docente.
* **Garantias & Máquina de Estados:** Persiste `Lesson` (`UUIDv7`) com status inicial `SCHEDULED`, tornando o plano visível a alunos matriculados e coordenação.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Agendar Aula\n(TEACHER titular / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar aula existente\npor X-Idempotency-Key"]
    HasExisting{"Aula já existe\npara a chave?"}
    RetExisting(["Retornar aula original persistida\n(sem duplicação)"])

    CheckClassAndSubj{"ClassroomGroup OPEN/IN_PROGRESS,\nSubject ofertada e docente ACTIVE\n(TEACHER) alocado na oferta?"}
    ErrAlloc["Erro: Turma, disciplina ou\nalocação de docente inválida"]

    CheckSchedule{"Data/hora na janela escolar\n(seg-sex 07h-17h, sáb 07h-14h,\nsem domingo) e duração coerente?"}
    ErrSchedule["Erro: Fora do expediente escolar\nou duração/intervalo inválido"]

    CheckOverlap{"Sem conflito de horário\n(SCHEDULED/TAUGHT) na turma\nou no docente?"}
    ErrOverlap["Erro: Choque de horário\npara turma ou docente"]

    CreateLesson["Criar Lesson (UUIDv7)\ncom status inicial SCHEDULED"]
    Persist["Persistir Lesson (SCHEDULED)\ne auditoria"]
    EndOk(["Fim: Aula em estado SCHEDULED"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> LookupKey --> HasExisting
    HasExisting -- "Sim" --> RetExisting
    HasExisting -- "Não" --> CheckClassAndSubj
    CheckClassAndSubj -- "Não" --> ErrAlloc --> EndFail
    CheckClassAndSubj -- "Sim" --> CheckSchedule
    CheckSchedule -- "Não" --> ErrSchedule --> EndFail
    CheckSchedule -- "Sim" --> CheckOverlap
    CheckOverlap -- "Não" --> ErrOverlap --> EndFail
    CheckOverlap -- "Sim" --> CreateLesson --> Persist --> EndOk
```

---

### 2.2 Operação: Atualizar Dados da Aula Planejada (`UpdateLessonService`)
* **Atores Autorizados:** `TEACHER` (titular), `COORDINATOR`
* **Restrições:** Aula estritamente em `SCHEDULED` (`TAUGHT` e `CANCELED` são terminais/imutáveis no agendamento); se data/horário mudarem, respeitar janela operacional do colégio e ausência de choque de horário para turma e docente.
* **Garantias & Máquina de Estados:** Mantém estado `SCHEDULED`, atualiza campos permitidos (`content`, `scheduledFor`, `startTime`, `endTime`, `lessonDurationMinutes`) e renova `updatedAt`.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Atualizar Aula Planejada\n(TEACHER titular / COORDINATOR)"])
    CheckScheduled{"Lesson está estritamente\nem estado SCHEDULED?"}
    ErrImmutable["Erro: Aula em estado terminal\n(TAUGHT ou CANCELED) não pode ser editada"]

    ChangedTime{"Data ou horário\nforam alterados?"}
    CheckWindowAndConflict{"Nova janela dentro do expediente\nescolar e sem choque de horário?"}
    ErrConflict["Erro: Fora do expediente ou\nconflito de horário detectado"]

    UpdateFields["Atualizar campos permitidos\ne renovar updatedAt"]
    Persist["Persistir alterações da Lesson\n(SCHEDULED) e auditoria"]
    EndOk(["Fim: Aula SCHEDULED atualizada"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckScheduled
    CheckScheduled -- "Não" --> ErrImmutable --> EndFail
    CheckScheduled -- "Sim" --> ChangedTime
    ChangedTime -- "Sim" --> CheckWindowAndConflict
    CheckWindowAndConflict -- "Não" --> ErrConflict --> EndFail
    CheckWindowAndConflict -- "Sim" --> UpdateFields --> Persist --> EndOk
    ChangedTime -- "Não" --> UpdateFields --> Persist --> EndOk
```

---

### 2.3 Operação: Anexar ou Remover Material de Apoio (`Lesson.addFile` / `Lesson.removeFile`)
* **Atores Autorizados:** `TEACHER` (titular), `COORDINATOR`
* **Restrições:** Aula em `SCHEDULED` ou `TAUGHT` (bloqueado em `CANCELED`); na adição, `fileId` deve existir no *Object Storage* (S3) com metadados válidos e dentro dos limites de tamanho/extensão.
* **Garantias & Máquina de Estados:** Mantém estado da aula (`SCHEDULED` ou `TAUGHT`), atualiza `fileIds` e disponibiliza anexos via URL pré-assinada a alunos com matrícula `ACTIVE` na turma.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Gerir Material da Aula\n(TEACHER titular / COORDINATOR)"])
    CheckState{"Lesson está em\nSCHEDULED ou TAUGHT?"}
    ErrCanceled["Erro: Aula cancelada não\npermite alterar materiais"]

    Action{"Anexar (addFile) ou\nremover (removeFile)?"}
    CheckObj{"Objeto fileId existe no S3\ncom tamanho/extensão válidos?"}
    ErrObj["Erro: Arquivo inexistente ou\nfora dos limites no S3"]

    AddToList["Adicionar fileId em fileIds\ne atualizar updatedAt"]
    RemFromList["Remover fileId de fileIds\ne atualizar updatedAt"]
    Persist["Persistir Lesson e\nregistrar auditoria"]
    EndOk(["Fim: Materiais da aula atualizados"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckState
    CheckState -- "Não" --> ErrCanceled --> EndFail
    CheckState -- "Sim" --> Action
    Action -- "Anexar" --> CheckObj
    CheckObj -- "Não" --> ErrObj --> EndFail
    CheckObj -- "Sim" --> AddToList --> Persist --> EndOk
    Action -- "Remover" --> RemFromList --> Persist --> EndOk
```

---

### 2.4 Operação: Definir Aula como Ministrada (`Lesson.teach` / `MarkLessonAsTaughtService`)
* **Atores Autorizados:** `TEACHER` (titular), `COORDINATOR`
* **Restrições:** Aula estritamente em `SCHEDULED`; `scheduledFor` não pode ser data futura em relação à data corrente; `content` não vazio.
* **Garantias & Máquina de Estados:** Transita `SCHEDULED` → `TAUGHT` (estado terminal), aciona *Attendance Tracking* para gerar/habilitar registros de chamada (`Attendance` em status inicial `PENDING`) para alunos com matrícula `ACTIVE` na turma/disciplina e grava auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Definir Aula como Ministrada\n(TEACHER titular / COORDINATOR)"])
    CheckScheduled{"Lesson está estritamente\nem estado SCHEDULED?"}
    ErrState["Erro: Transição inválida\n(esperado estado SCHEDULED)"]

    CheckFuture{"scheduledFor é posterior\nà data corrente?"}
    ErrFuture["Erro: Aula com data futura\nnão pode ser marcada como TAUGHT"]

    CheckContent{"Conteúdo ministrado (content)\nestá preenchido e não vazio?"}
    ErrContent["Erro: Conteúdo ministrado\né obrigatório"]

    MarkTaught["Transitar Lesson: SCHEDULED -> TAUGHT\n(estado terminal) e salvar content"]
    InitAttendance["Acionar AttendanceTrackingFacade\npara gerar/habilitar chamadas PENDING\ndos alunos ACTIVE na turma/disciplina"]
    PersistAudit["Persistir Lesson (TAUGHT) e\ngravar evento na trilha de auditoria"]
    EndOk(["Fim: Aula TAUGHT e chamadas PENDING criadas"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckScheduled
    CheckScheduled -- "Não" --> ErrState --> EndFail
    CheckScheduled -- "Sim" --> CheckFuture
    CheckFuture -- "Sim" --> ErrFuture --> EndFail
    CheckFuture -- "Não" --> CheckContent
    CheckContent -- "Não" --> ErrContent --> EndFail
    CheckContent -- "Sim" --> MarkTaught --> InitAttendance --> PersistAudit --> EndOk
```

---

### 2.5 Operação: Cancelar Aula (`Lesson.cancel` / `CancelLessonService`)
* **Atores Autorizados:** `TEACHER` (titular), `COORDINATOR`
* **Restrições:** Aula estritamente em `SCHEDULED`; justificativa (`reason`) obrigatória quando cancelada no mesmo dia da aula ou conforme regra institucional.
* **Garantias & Máquina de Estados:** Transita `SCHEDULED` → `CANCELED` (estado terminal), remove/evita pendência de chamada no *Attendance Tracking*, libera horário na grade e grava autor, data/hora e motivo na auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Cancelar Aula\n(TEACHER titular / COORDINATOR)"])
    CheckScheduled{"Lesson está estritamente\nem estado SCHEDULED?"}
    ErrState["Erro: Transição inválida\n(esperado estado SCHEDULED)"]

    NeedsReason{"Cancelamento no mesmo dia\nou exige justificativa institucional?"}
    HasReason{"Justificativa (reason)\ninformada e válida?"}
    ErrReason["Erro: Justificativa obrigatória\npara cancelar a aula"]

    MarkCanceled["Transitar Lesson: SCHEDULED -> CANCELED\n(estado terminal) e liberar horário"]
    ClearAttendance["Acionar AttendanceTrackingFacade\npara não gerar/remover pendência de chamada"]
    PersistAudit["Persistir Lesson (CANCELED) e\ngravar auditoria (autor, timestamp, motivo)"]
    EndOk(["Fim: Aula em estado CANCELED"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckScheduled
    CheckScheduled -- "Não" --> ErrState --> EndFail
    CheckScheduled -- "Sim" --> NeedsReason
    NeedsReason -- "Sim" --> HasReason
    HasReason -- "Não" --> ErrReason --> EndFail
    HasReason -- "Sim" --> MarkCanceled
    NeedsReason -- "Não" --> MarkCanceled
    MarkCanceled --> ClearAttendance --> PersistAudit --> EndOk
```

---

## 3. Bounded Context: Attendance Tracking

Contexto responsável pelo registro de presença/ausência (`PENDING` → `PRESENT`, `ABSENT`, `PARTIAL_ABSENCE`, `EXCUSED_ABSENCE`), retificação e solicitação/análise de justificativas de falta (`AbsenceJustification`: `PENDING`, `APPROVED`, `REJECTED`).

### 3.1 Operação: Registrar Frequência da Aula (`Attendance.markAsPresent` / `markAsAbsent` / `markAsPartialAbsence`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `ADMINISTRATIVE_STAFF` (apoio), `COORDINATOR`
* **Restrições:** `Lesson` em estado `TAUGHT`; aluno (`memberId`) com matrícula `ACTIVE` na turma e disciplina da aula; `Attendance` em status `PENDING` e dentro do prazo regimental; se `TEACHER`, deve ser o docente responsável pela aula.
* **Garantias & Máquina de Estados:** Transita `PENDING` → `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`, recalcula percentual acumulado do aluno na disciplina (sinalizando alerta se abaixo do mínimo) e grava auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Registrar Frequência\n(TEACHER titular / STAFF / COORDINATOR)"])
    CheckLessonTaught{"Aula (lessonId) está\ncom status TAUGHT?"}
    ErrLesson["Erro: Chamada só permitida\npara aula em estado TAUGHT"]

    CheckTeacher{"Ator é TEACHER e\né o docente da aula?"}
    ErrTeacher["Erro: TEACHER não é o\nresponsável pela aula"]

    CheckEnroll{"Aluno (memberId) possui\nmatrícula ACTIVE na turma/disciplina?"}
    ErrEnroll["Erro: Aluno sem matrícula\nACTIVE válida para a aula"]

    CheckPendingDeadline{"Attendance está PENDING e\ndentro do prazo regimental?"}
    ErrPending["Erro: Frequência não está PENDING\nou prazo regimental excedido"]

    SetStatus["Transitar Attendance: PENDING ->\nPRESENT, ABSENT ou PARTIAL_ABSENCE"]
    Recalc["Recalcular percentual acumulado\ne avaliar alerta de frequência mínima"]
    PersistAudit["Persistir Attendance e\ngravar evento na auditoria"]
    EndOk(["Fim: Frequência lançada e percentual atualizado"])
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

---

### 3.2 Operação: Atualizar / Retificar Frequência Lançada (`UpdateAttendanceService`)
* **Atores Autorizados:** `TEACHER` (dentro do prazo regimental), `COORDINATOR` (inclusive fora do prazo padrão com autorização especial)
* **Restrições:** Frequência em `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`; proibido alterar `EXCUSED_ABSENCE` (estado terminal); sem `AbsenceJustification` em `PENDING` para o `attendanceId`.
* **Garantias & Máquina de Estados:** Transita entre `PRESENT`, `ABSENT` e `PARTIAL_ABSENCE` (sem voltar a `PENDING` nem autotransição), atualiza `updatedAt`, recalcula percentual e grava estado anterior, novo estado, autor e timestamp na auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Retificar Frequência\n(TEACHER no prazo / COORDINATOR)"])
    CheckEditable{"Attendance está em PRESENT,\nABSENT ou PARTIAL_ABSENCE\n(e diferente de newStatus)?"}
    ErrNotEditable["Erro: Registro imutável (EXCUSED_ABSENCE),\nfora do ciclo ou autotransição"]

    CheckPendingJust{"Existe AbsenceJustification\nem estado PENDING para\neste attendanceId?"}
    ErrJustPending["Erro: Concluir justificativa\nPENDING antes de retificar"]

    CheckScopeDeadline{"Dentro do prazo regimental\nou COORDINATOR com\nautorização especial?"}
    ErrDeadline["Erro: Prazo regimental excedido\nsem autorização especial"]

    UpdateAtt["Atualizar status para newStatus\n(PRESENT / ABSENT / PARTIAL_ABSENCE)\ne renovar updatedAt"]
    Recalc["Recalcular percentual acumulado\nde frequência do aluno"]
    PersistAudit["Persistir Attendance e gravar auditoria\n(status anterior, novo status, autor, timestamp)"]
    EndOk(["Fim: Frequência retificada"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckEditable
    CheckEditable -- "Não" --> ErrNotEditable --> EndFail
    CheckEditable -- "Sim" --> CheckPendingJust
    CheckPendingJust -- "Sim" --> ErrJustPending --> EndFail
    CheckPendingJust -- "Não" --> CheckScopeDeadline
    CheckScopeDeadline -- "Não" --> ErrDeadline --> EndFail
    CheckScopeDeadline -- "Sim" --> UpdateAtt --> Recalc --> PersistAudit --> EndOk
```

---

### 3.3 Operação: Solicitar Justificativa de Falta (`Attendance.justifyAbsent` / `RequestAbsenceJustificationService`)
* **Atores Autorizados:** `STUDENT` (próprias faltas), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `Attendance` em `ABSENT` ou `PARTIAL_ABSENCE`; se `STUDENT`, deve ser o titular (`memberId`) e respeitar prazo limite a partir da data da aula; sem justificativa `PENDING` ou `APPROVED` já existente para o `attendanceId`; `reason` informado; se `fileId` enviado, objeto deve existir no S3.
* **Garantias & Máquina de Estados:** Cria `AbsenceJustification` (`UUIDv7`) com status inicial `PENDING` vinculada ao `attendanceId`, deixando-a disponível para análise da secretaria/coordenação.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Solicitar Justificativa de Falta\n(STUDENT titular / STAFF / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar justificativa existente\npor X-Idempotency-Key"]
    HasExisting{"Solicitação já existe\npara a chave?"}
    RetExisting(["Retornar justificativa original persistida\n(sem duplicação)"])

    CheckAttStatus{"Attendance existe e está\nem ABSENT ou PARTIAL_ABSENCE?"}
    ErrAttStatus["Erro: Frequência não elegível\npara justificativa de falta"]

    CheckStudentRule{"Se STUDENT: é o titular e\ndentro do prazo da aula?"}
    ErrStudentRule["Erro: Titularidade inválida\nou prazo de envio excedido"]

    CheckDupJust{"Já existe justificativa\nPENDING ou APPROVED para\neste attendanceId?"}
    ErrDupJust["Erro: Já existe justificativa\nPENDING ou APPROVED"]

    CheckReasonAndFile{"reason informado e, se fileId\ninformado, objeto existe no S3?"}
    ErrPayload["Erro: Motivo ausente ou\nanexo inexistente no S3"]

    CreateJust["Criar AbsenceJustification (UUIDv7)\ncom status inicial PENDING"]
    Persist["Persistir AbsenceJustification (PENDING)\ne auditoria"]
    EndOk(["Fim: Justificativa em estado PENDING"])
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

---

### 3.4 Operação: Aprovar Justificativa de Falta (`AbsenceJustification.approve` / `Attendance.markAsExcusedAbsence`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** `AbsenceJustification` estritamente em `PENDING`; `Attendance` vinculada em `ABSENT` ou `PARTIAL_ABSENCE`.
* **Garantias & Máquina de Estados:** Na mesma transação atômica, transita `AbsenceJustification` `PENDING` → `APPROVED` (terminal, gravando `response`) e `Attendance` `ABSENT`/`PARTIAL_ABSENCE` → `EXCUSED_ABSENCE` (terminal), recalcula percentual com abono e grava auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Aprovar Justificativa de Falta\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckJustPending{"AbsenceJustification está\nestritamente em PENDING?"}
    ErrJust["Erro: Justificativa já decidida\nou em estado inválido"]

    CheckAttAbsent{"Attendance vinculada está\nem ABSENT ou PARTIAL_ABSENCE?"}
    ErrAtt["Erro: Frequência incompatível\npara abono por justificativa"]

    TxStart["Iniciar transação atômica"]
    ApproveJust["Transitar AbsenceJustification:\nPENDING -> APPROVED (terminal)\ne gravar response"]
    ExcuseAtt["Transitar Attendance:\nABSENT/PARTIAL_ABSENCE ->\nEXCUSED_ABSENCE (terminal)"]
    Recalc["Recalcular percentual de frequência\ncom abono da falta"]
    CommitAudit["Commitar transação e gravar\nauditoria imutável (actorId,\ncorrelationId, response, timestamp)"]
    EndOk(["Fim: Justificativa APPROVED e\nfrequência EXCUSED_ABSENCE"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckJustPending
    CheckJustPending -- "Não" --> ErrJust --> EndFail
    CheckJustPending -- "Sim" --> CheckAttAbsent
    CheckAttAbsent -- "Não" --> ErrAtt --> EndFail
    CheckAttAbsent -- "Sim" --> TxStart --> ApproveJust --> ExcuseAtt --> Recalc --> CommitAudit --> EndOk
```

---

### 3.5 Operação: Reprovar Justificativa de Falta (`AbsenceJustification.reject`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** `AbsenceJustification` estritamente em `PENDING`; parecer explicativo (`response`) obrigatório e não vazio.
* **Garantias & Máquina de Estados:** Transita `AbsenceJustification` `PENDING` → `REJECTED` (terminal) persistindo `response`; mantém `Attendance` inalterada em `ABSENT` ou `PARTIAL_ABSENCE` (sem abono) e grava decisão na auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Reprovar Justificativa de Falta\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckJustPending{"AbsenceJustification está\nestritamente em PENDING?"}
    ErrJust["Erro: Justificativa já decidida\nou em estado inválido"]

    CheckResponse{"Parecer explicativo (response)\ninformado e não vazio?"}
    ErrResponse["Erro: Parecer de indeferimento\né obrigatório"]

    RejectJust["Transitar AbsenceJustification:\nPENDING -> REJECTED (terminal)\ne salvar response"]
    KeepAtt["Manter Attendance inalterada\nem ABSENT ou PARTIAL_ABSENCE\n(sem abono)"]
    PersistAudit["Persistir justificativa REJECTED\ne gravar decisão na auditoria"]
    EndOk(["Fim: Justificativa REJECTED\n(frequência mantida sem abono)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckJustPending
    CheckJustPending -- "Não" --> ErrJust --> EndFail
    CheckJustPending -- "Sim" --> CheckResponse
    CheckResponse -- "Não" --> ErrResponse --> EndFail
    CheckResponse -- "Sim" --> RejectJust --> KeepAtt --> PersistAudit --> EndOk
```

---

## 4. Bounded Context: People Management

Contexto responsável pelos dados cadastrais de `Member` (`ACTIVE`, `INACTIVE`), vínculos (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`) e associação a contas `User` do IAM.

### 4.1 Operação: Cadastrar Membro (`Member.create` / `RegisterMemberService`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `cpf` válido e único; `cnpj` (quando informado) válido e único; `email` válido e único; campos obrigatórios de telefone e endereço preenchidos; se `userId` informado, deve existir e estar `ACTIVE` no IAM, sem vínculo prévio e com `role` compatível com `memberAffiliationType`.
* **Garantias & Máquina de Estados:** Persiste `Member` (`UUIDv7`) com status inicial `ACTIVE`, protege dados sensíveis em repouso/logs (LGPD) e retorna o registro original em retentativa com mesma `X-Idempotency-Key`.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Cadastrar Membro\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar membro existente\npor X-Idempotency-Key"]
    HasExisting{"Membro já existe\npara a chave?"}
    RetExisting(["Retornar membro original persistido\n(sem duplicação)"])

    CheckDocsEmailAddr{"CPF, CNPJ (se houver) e e-mail válidos\ne únicos; telefone e endereço completos?"}
    ErrData["Erro: Dados inválidos, incompletos\nou já cadastrados"]

    HasUserId{"userId informado\nno cadastro?"}
    CheckIamUser{"User existe, está ACTIVE, sem vínculo\nprévio e role compatível com\nmemberAffiliationType?"}
    ErrIamUser["Erro: Usuário IAM inválido,\ninativo, vinculado ou incompatível"]

    CreateMember["Criar Member (UUIDv7)\ncom status inicial ACTIVE"]
    Persist["Persistir Member (ACTIVE) com proteção\nLGPD e registrar auditoria"]
    EndOk(["Fim: Membro cadastrado (ACTIVE)"])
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

---

### 4.2 Operação: Vincular Conta de Usuário ao Membro (`Member.linkUser` / `LinkUserToMemberService`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** `Member` existente, `ACTIVE` e sem `userId` (`userId === null`); `User` no IAM existente, `ACTIVE`, sem vínculo em outro membro e com `UserRole` compatível com `memberAffiliationType`.
* **Garantias & Máquina de Estados:** Mantém estado do membro, associa permanentemente `userId`, atualiza `updatedAt` e grava vínculo na auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Vincular Usuário ao Membro\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckMember{"Member existe, está ACTIVE\ne possui userId === null?"}
    ErrMember["Erro: Membro inexistente, inativo\nou já possui usuário vinculado"]

    CheckUser{"User existe e está ACTIVE no IAM,\nsem outro membro vinculado e com\nrole compatível com affiliation?"}
    ErrUser["Erro: Conta IAM inválida, inativa,\njá vinculada ou com role incompatível"]

    LinkUser["Vincular userId ao Member\ne atualizar updatedAt"]
    PersistAudit["Persistir Member atualizado e\ngravar vínculo na auditoria"]
    EndOk(["Fim: Usuário vinculado ao membro"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckMember
    CheckMember -- "Não" --> ErrMember --> EndFail
    CheckMember -- "Sim" --> CheckUser
    CheckUser -- "Não" --> ErrUser --> EndFail
    CheckUser -- "Sim" --> LinkUser --> PersistAudit --> EndOk
```

---

### 4.3 Operação: Atualizar Dados Cadastrais do Membro (`UpdateMemberDetailsService`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, ou próprio titular (`STUDENT` / `TEACHER` restrito a contato e endereço)
* **Restrições:** `Member` existente; `email` e `cnpj` (se alterados) únicos; titular (`STUDENT`/`TEACHER`) não pode alterar `cpf` nem `memberAffiliationType`.
* **Garantias & Máquina de Estados:** Persiste snapshot atualizado, renova `updatedAt` e, se e-mail alterado por solicitação administrativa, pode sincronizar com o IAM via Facade.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Atualizar Dados do Membro\n(STAFF / COORDINATOR / Titular)"])
    CheckExists{"Member existe\nno sistema?"}
    ErrNotFound["Erro: Membro não encontrado"]

    CheckScope{"Se titular (STUDENT/TEACHER):\naltera apenas contato/endereço\n(sem cpf ou affiliationType)?"}
    ErrScope["Erro: Alteração não permitida\npara o perfil do solicitante"]

    CheckUniq{"Novo e-mail ou CNPJ (se alterados)\nnão colidem com outro registro?"}
    ErrDup["Erro: E-mail ou CNPJ já\nutilizado por outro membro"]

    UpdateSnap["Atualizar dados no snapshot\ndo Member e renovar updatedAt"]
    SyncIam{"E-mail alterado por solicitação\nadministrativa com syncEmailWithIam?"}
    CallIam["Sincronizar e-mail no IAM\nvia IamFacade"]
    Persist["Persistir Member atualizado\ne auditoria"]
    EndOk(["Fim: Dados cadastrais atualizados"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckExists
    CheckExists -- "Não" --> ErrNotFound --> EndFail
    CheckExists -- "Sim" --> CheckScope
    CheckScope -- "Não" --> ErrScope --> EndFail
    CheckScope -- "Sim" --> CheckUniq
    CheckUniq -- "Não" --> ErrDup --> EndFail
    CheckUniq -- "Sim" --> UpdateSnap --> SyncIam
    SyncIam -- "Sim" --> CallIam --> Persist --> EndOk
    SyncIam -- "Não" --> Persist --> EndOk
```

---

### 4.4 Operação: Inativar ou Reativar Membro (`Member.inactivate` / `Member.reactivate`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** Para `inactivate()`: membro em `ACTIVE` e sem bloqueios operacionais (ex.: docente com aulas `SCHEDULED` futuras sem substituto). Para `reactivate()`: membro em `INACTIVE`.
* **Garantias & Máquina de Estados:** Transita `ACTIVE` → `INACTIVE` ou `INACTIVE` → `ACTIVE`, atualiza `updatedAt`; na inativação com `userId` vinculado, notifica o IAM via Facade para revogar/inativar acesso de login; registra auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Inativar ou Reativar Membro\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    Op{"Operação:\ninativar ou reativar?"}

    CheckActive{"Member está\nem estado ACTIVE?"}
    ErrNotActive["Erro: Membro não está ACTIVE\n(transição inválida ou já inativo)"]

    CheckBlocking{"Possui vínculos impeditivos\n(ex.: aulas SCHEDULED futuras\nsem substituto)?"}
    ErrBlocking["Erro: Inativação bloqueada por\nvnculos operacionais pendentes"]

    SetInactive["Transitar Member:\nACTIVE -> INACTIVE e atualizar updatedAt"]
    HasLinkedUser{"Member possui\nuserId vinculado?"}
    RevokeIam["Notificar IamFacade para\nrevogar/inativar acesso do usuário"]

    CheckInactive{"Member está\nem estado INACTIVE?"}
    ErrNotInactive["Erro: Membro não está INACTIVE\n(transição inválida ou já ativo)"]
    SetActive["Transitar Member:\nINACTIVE -> ACTIVE e atualizar updatedAt"]

    PersistAudit["Persistir Member e gravar\nalteração na trilha de auditoria"]
    EndOk(["Fim: Status do membro atualizado"])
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

---

## 5. Bounded Context: Identity & Access Management

Contexto responsável por contas `User` (`ACTIVE`, `INACTIVE`), senhas com hash `Argon2id`, emissão de JWT e controle de acesso (`UserRole`).

### 5.1 Operação: Criar Conta de Usuário (`User.create` / `CreateUserService`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `email` válido e único; `plainPassword` atende política mínima (mín. 8 caracteres, combinando letras e números/especiais); `role` válido em `UserRole`.
* **Garantias & Máquina de Estados:** Gera hash irreversível com `Argon2id` (nunca persiste ou loga `plainPassword`), persiste `User` (`UUIDv7`) com status inicial `ACTIVE` e grava auditoria (`actorId`, `role`, timestamp).

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Criar Conta de Usuário\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar usuário existente\npor X-Idempotency-Key"]
    HasExisting{"Usuário já existe\npara a chave?"}
    RetExisting(["Retornar usuário original persistido\n(sem duplicação)"])

    CheckEmailUnique{"E-mail válido e único\ne role válido em UserRole?"}
    ErrEmailRole["Erro: E-mail inválido/já em uso\nou perfil (role) inválido"]

    CheckPassword{"plainPassword >= 8 chars,\ncom letras e números/especiais?"}
    ErrPass["Erro: Senha não atende à\npolítica de complexidade"]

    HashArgon["Gerar hash criptográfico\ncom Argon2id (sem logar senha)"]
    CreateUser["Criar User (UUIDv7) com\npasswordHash e status inicial ACTIVE"]
    PersistAudit["Persistir User (ACTIVE) e gravar\nauditoria (actorId, role, timestamp)"]
    EndOk(["Fim: Usuário criado (ACTIVE)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> LookupKey --> HasExisting
    HasExisting -- "Sim" --> RetExisting
    HasExisting -- "Não" --> CheckEmailUnique
    CheckEmailUnique -- "Não" --> ErrEmailRole --> EndFail
    CheckEmailUnique -- "Sim" --> CheckPassword
    CheckPassword -- "Não" --> ErrPass --> EndFail
    CheckPassword -- "Sim" --> HashArgon --> CreateUser --> PersistAudit --> EndOk
```

---

### 5.2 Operação: Autenticar Usuário (`User.verifyPassword` / `AuthenticateUserService`)
* **Atores Autorizados:** Usuário não autenticado com credenciais cadastradas (login público)
* **Restrições:** `User` existente pelo `email`, status `ACTIVE` e `verifyPassword(plainPassword)` verdadeiro.
* **Garantias & Máquina de Estados:** Emite JWT assinado com `userId`, `memberId` (quando vinculado) e `role`; em falha, retorna erro genérico sem revelar qual dado divergiu e mascara senhas/tokens nos logs do Pino.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Autenticar Usuário\n(Login)"])
    FindUser["Buscar User por email"]
    CheckActive{"User existe e\nestá ACTIVE?"}
    ErrGeneric["Erro genérico de autenticação\n(sem expor motivo específico)"]

    VerifyPass{"verifyPassword(plainPassword)\nretorna true?"}
    LookupMember["Consultar memberId vinculado\nvia PeopleManagementFacade"]
    SignJwt["Emitir JWT assinado contendo\nuserId, memberId e role"]
    EndOk(["Fim: Sessão autenticada (JWT emitido)"])
    EndFail(["Fim: Falha de autenticação"])

    Start --> FindUser --> CheckActive
    CheckActive -- "Não" --> ErrGeneric --> EndFail
    CheckActive -- "Sim" --> VerifyPass
    VerifyPass -- "Não" --> ErrGeneric --> EndFail
    VerifyPass -- "Sim" --> LookupMember --> SignJwt --> EndOk
```

---

### 5.3 Operação: Atualizar Credenciais de Acesso (`User.updateAuthenticationPair` / `UpdateCredentialsService`)
* **Atores Autorizados:** Próprio titular autenticado ou `COORDINATOR` / `ADMINISTRATIVE_STAFF` (redefinição administrativa)
* **Restrições:** `User` existente e `ACTIVE`; ao menos `email` ou `newPassword` informado; novo `email` válido e disponível; se o próprio titular altera `newPassword`, exige `currentPassword` válida via `verifyPassword()` e complexidade mínima.
* **Garantias & Máquina de Estados:** Se `newPassword` informada, gera novo `passwordHash` via `Argon2id` invalidando a anterior; atualiza snapshot e `updatedAt`; grava auditoria sem expor credenciais.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Atualizar Credenciais\n(Titular / STAFF / COORDINATOR)"])
    CheckUserActive{"User existe e\nestá ACTIVE?"}
    ErrUser["Erro: Usuário inexistente\nou inativo"]

    HasChange{"email ou newPassword\ninformado?"}
    ErrNoChange["Erro: Informar email\ne/ou newPassword"]

    CheckEmail{"Se email alterado: válido\ne disponível no IAM?"}
    ErrEmail["Erro: E-mail inválido ou\njá em uso"]

    SelfPassword{"Alteração de newPassword\npelo próprio titular?"}
    CheckCurrentPass{"currentPassword válida via\nverifyPassword() e newPassword\natende complexidade?"}
    ErrPass["Erro: Senha atual inválida ou\nnova senha fora da política"]

    UpdatePair["Atualizar email e/ou gerar\nnovo hash Argon2id; renovar updatedAt"]
    PersistAudit["Persistir User e gravar auditoria\n(sem dados sensíveis)"]
    EndOk(["Fim: Credenciais atualizadas"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckUserActive
    CheckUserActive -- "Não" --> ErrUser --> EndFail
    CheckUserActive -- "Sim" --> HasChange
    HasChange -- "Não" --> ErrNoChange --> EndFail
    HasChange -- "Sim" --> CheckEmail
    CheckEmail -- "Não" --> ErrEmail --> EndFail
    CheckEmail -- "Sim" --> SelfPassword
    SelfPassword -- "Sim" --> CheckCurrentPass
    CheckCurrentPass -- "Não" --> ErrPass --> EndFail
    CheckCurrentPass -- "Sim" --> UpdatePair
    SelfPassword -- "Não" --> UpdatePair
    UpdatePair --> PersistAudit --> EndOk
```

---

### 5.4 Operação: Revogar ou Reabilitar Acesso (`InactivateUserService` / `ActivateUserService`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Restrições:** Usuário alvo existente; na inativação, proibido auto-inativar a própria conta ativa (`targetUserId !== actorUserId`).
* **Garantias & Máquina de Estados:** Transita `ACTIVE` → `INACTIVE` ou `INACTIVE` → `ACTIVE`, atualiza `updatedAt`; contas `INACTIVE` não emitem novos tokens nem acessam rotas protegidas; grava auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Revogar ou Reabilitar Acesso\n(ADMINISTRATIVE_STAFF / COORDINATOR)"])
    CheckExists{"User alvo\nexiste?"}
    ErrNotFound["Erro: Usuário não encontrado"]

    Op{"Operação:\ninativar ou ativar?"}
    CheckSelf{"targetUserId === actorUserId\n(auto-inativação)?"}
    ErrSelf["Erro: Operador não pode\ninativar a própria conta ativa"]

    SetInactive["Transitar User: ACTIVE -> INACTIVE\ne atualizar updatedAt"]
    SetActive["Transitar User: INACTIVE -> ACTIVE\ne atualizar updatedAt"]
    PersistAudit["Persistir User e gravar\nauditoria imutável"]
    EndOk(["Fim: Acesso atualizado"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckExists
    CheckExists -- "Não" --> ErrNotFound --> EndFail
    CheckExists -- "Sim" --> Op
    Op -- "Inativar" --> CheckSelf
    CheckSelf -- "Sim" --> ErrSelf --> EndFail
    CheckSelf -- "Não" --> SetInactive --> PersistAudit --> EndOk
    Op -- "Ativar" --> SetActive --> PersistAudit --> EndOk
```

---

## 6. Bounded Context: Academic Catalog

Contexto responsável por `Course` (`ACTIVE`, `INACTIVE`), matriz de `Subject` e pré-requisitos, e `ClassroomGroup` (`OPEN`, `IN_PROGRESS`, `CLOSED`, `CANCELED`) com grade de ofertas e controle otimista (`version`) de vagas.

### 6.1 Operação: Criar ou Atualizar Curso (`Course.create` / `updateDetails` / `activate` / `inactivate`)
* **Atores Autorizados:** `COORDINATOR`
* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido na criação; `name` informado e sem colisão com outro curso `ACTIVE`; na inativação (`inactivate()`), curso deve estar em `ACTIVE`.
* **Garantias & Máquina de Estados:** Na criação, persiste `Course` (`UUIDv7`) com status inicial `ACTIVE`; na inativação (`ACTIVE` → `INACTIVE`), bloqueia novas turmas sem interromper turmas `OPEN` ou `IN_PROGRESS`.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Gerenciar Curso\n(COORDINATOR)"])
    Action{"Ação:\ncriar, editar, ativar ou inativar?"}

    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro: Chave de idempotência\ninválida ou ausente"]
    CheckNameNew{"name válido e sem colisão\ncom outro curso ACTIVE?"}
    ErrName["Erro: Nome inválido ou\njá em uso por curso ACTIVE"]
    CreateCourse["Criar Course (UUIDv7)\ncom status inicial ACTIVE"]

    EditCourse{"name válido e sem colisão\ncom outro curso ACTIVE?"}
    UpdateDetails["Atualizar name, description\ne updatedAt"]

    SetActive["Transitar Course para ACTIVE\ne atualizar updatedAt"]

    CheckActiveToInact{"Course está em ACTIVE?"}
    ErrNotActive["Erro: Curso não está ACTIVE\npara inativação"]
    SetInactive["Transitar Course: ACTIVE -> INACTIVE\n(bloqueia novas turmas; mantém\nturmas OPEN/IN_PROGRESS)"]

    Persist["Persistir Course e\nregistrar auditoria"]
    EndOk(["Fim: Curso atualizado"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Action
    Action -- "Criar" --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> CheckNameNew
    CheckNameNew -- "Não" --> ErrName --> EndFail
    CheckNameNew -- "Sim" --> CreateCourse --> Persist --> EndOk

    Action -- "Editar" --> EditCourse
    EditCourse -- "Não" --> ErrName --> EndFail
    EditCourse -- "Sim" --> UpdateDetails --> Persist --> EndOk

    Action -- "Ativar" --> SetActive --> Persist --> EndOk

    Action -- "Inativar" --> CheckActiveToInact
    CheckActiveToInact -- "Não" --> ErrNotActive --> EndFail
    CheckActiveToInact -- "Sim" --> SetInactive --> Persist --> EndOk
```

---

### 6.2 Operação: Gerenciar Disciplinas e Pré-requisitos na Matriz (`Course.addSubject` / `removeSubject` / `updateSubjectPrerequisites`)
* **Atores Autorizados:** `COORDINATOR`
* **Restrições:** `Course` existente e `ACTIVE`. Adição: `name` único na matriz, `workloadHours > 0`, `sortKey >= 1`. Pré-requisitos: pertencem ao mesmo `Course`, `sortKey` anterior ou igual e sem ciclos. Remoção: não é pré-requisito de outra disciplina nem possui aulas ou matrículas ativas vinculadas.
* **Garantias & Máquina de Estados:** Cria, atualiza ou remove `Subject` no agregado `Course`, recalcula `totalWorkloadHours` e atualiza `updatedAt`.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Gerir Matriz Curricular\n(COORDINATOR)"])
    CheckCourse{"Course existe e\nestá ACTIVE?"}
    ErrCourse["Erro: Curso inexistente\nou inativo"]

    Op{"Operação na matriz:\nadicionar, pré-requisitos ou remover?"}

    CheckAdd{"name único na matriz,\nworkloadHours > 0 e sortKey >= 1?"}
    ErrAdd["Erro: Dados inválidos ou\ndisciplina duplicada na matriz"]
    AddSubj["Adicionar Subject e recalcular\ntotalWorkloadHours"]

    CheckPrereqs{"Pré-requisitos do mesmo curso,\nsortKey <= disciplina e sem ciclos?"}
    ErrPrereq["Erro: Pré-requisito inválido,\nfora de ordem ou cíclico"]
    SetPrereqs["Atualizar pré-requisitos e\nrecalcular totalWorkloadHours"]

    CheckRem{"Não é pré-requisito de outra\ndisciplina e sem aulas/matrículas\nativas vinculadas?"}
    ErrRem["Erro: Disciplina em uso por\npré-requisito, aula ou matrícula"]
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

---

### 6.3 Operação: Abrir Turma e Alocar Disciplinas/Professores (`ClassroomGroup.create` / `offerSubject` / `assignTeacher`)
* **Atores Autorizados:** `COORDINATOR`
* **Restrições:** Criação: `X-Idempotency-Key` (`UUIDv4`) válido, `Course` `ACTIVE`, `maxCapacity > 0`, `academicTerm` e `sortKey` informados. Oferta/docente: turma `OPEN` ou `IN_PROGRESS`, `subjectId` na matriz do curso, `teacherId` `ACTIVE` e `TEACHER`, sem choque de `scheduleSlot` na turma nem conflito de horário do docente no mesmo `academicTerm`.
* **Garantias & Máquina de Estados:** Cria `ClassroomGroup` (`UUIDv7`) com status inicial `OPEN`, `enrolledCount = 0` e `version = 1`; registra `offerings` (`subjectId`, `teacherId`, `scheduleSlot`) como base para agendamento de aulas.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Abrir Turma ou Alocar Oferta/Docente\n(COORDINATOR)"])
    Op{"Operação:\ncriar turma ou ofertar/alocar?"}

    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro: Chave de idempotência\ninválida ou ausente"]
    CheckCourseCap{"Course ACTIVE, maxCapacity > 0,\nacademicTerm e sortKey válidos?"}
    ErrCreate["Erro: Curso inativo ou\nparâmetros da turma inválidos"]
    CreateGroup["Criar ClassroomGroup (UUIDv7):\nstatus OPEN, enrolledCount = 0,\nversion = 1"]

    CheckOpenProg{"ClassroomGroup em OPEN ou\nIN_PROGRESS e Subject na matriz?"}
    ErrClassSubj["Erro: Turma fechada/cancelada ou\ndisciplina fora da matriz"]
    CheckTeacherSlot{"teacherId ACTIVE/TEACHER e sem\nconflito de scheduleSlot na turma\nnem no academicTerm do docente?"}
    ErrSlot["Erro: Docente inválido ou\nconflito de horário detectado"]
    SaveOffering["Registrar/atualizar oferta\n(subjectId, teacherId, scheduleSlot)"]

    Persist["Persistir ClassroomGroup\ne auditoria"]
    EndOk(["Fim: Turma/oferta persistida"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Op
    Op -- "Criar turma" --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> CheckCourseCap
    CheckCourseCap -- "Não" --> ErrCreate --> EndFail
    CheckCourseCap -- "Sim" --> CreateGroup --> Persist --> EndOk

    Op -- "Ofertar / Alocar" --> CheckOpenProg
    CheckOpenProg -- "Não" --> ErrClassSubj --> EndFail
    CheckOpenProg -- "Sim" --> CheckTeacherSlot
    CheckTeacherSlot -- "Não" --> ErrSlot --> EndFail
    CheckTeacherSlot -- "Sim" --> SaveOffering --> Persist --> EndOk
```

---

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

---

### 6.5 Operação: Transicionar Ciclo de Vida da Turma (`ClassroomGroup.startClasses` / `close` / `cancel`)
* **Atores Autorizados:** `COORDINATOR`
* **Restrições:** Iniciar (`startClasses`): turma em `OPEN` com ao menos uma oferta tendo professor alocado. Encerrar (`close`): turma em `IN_PROGRESS` sem aulas `SCHEDULED` ou matrículas ativas pendentes. Cancelar (`cancel`): turma estritamente em `OPEN` e sem matrículas `ACTIVE` vinculadas.
* **Garantias & Máquina de Estados:** Transita `OPEN` → `IN_PROGRESS`, `IN_PROGRESS` → `CLOSED` (terminal) ou `OPEN` → `CANCELED` (terminal) conforme Seção 6.5, atualizando `updatedAt`.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Transicionar Status da Turma\n(COORDINATOR)"])
    Trans{"Transição solicitada:\niniciar, encerrar ou cancelar?"}

    CheckStart{"Turma está em OPEN e possui\nao menos uma oferta com\nprofessor alocado?"}
    ErrStart["Erro: Turma não está OPEN ou\nsem professor alocado"]
    ToInProg["Transitar: OPEN -> IN_PROGRESS\ne atualizar updatedAt"]

    CheckClose{"Turma está em IN_PROGRESS e sem\naulas SCHEDULED ou matrículas\nativas pendentes?"}
    ErrClose["Erro: Turma não está IN_PROGRESS\nou há aulas/matrículas pendentes"]
    ToClosed["Transitar: IN_PROGRESS -> CLOSED\n(terminal) e atualizar updatedAt"]

    CheckCancel{"Turma está em OPEN e sem\nmatrículas ACTIVE vinculadas?"}
    ErrCancel["Erro: Turma não está OPEN ou\npossui matrículas ACTIVE"]
    ToCanceled["Transitar: OPEN -> CANCELED\n(terminal) e atualizar updatedAt"]

    Persist["Persistir ClassroomGroup\ne auditoria"]
    EndOk(["Fim: Status da turma atualizado"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> Trans
    Trans -- "Iniciar aulas" --> CheckStart
    CheckStart -- "Não" --> ErrStart --> EndFail
    CheckStart -- "Sim" --> ToInProg --> Persist --> EndOk

    Trans -- "Encerrar" --> CheckClose
    CheckClose -- "Não" --> ErrClose --> EndFail
    CheckClose -- "Sim" --> ToClosed --> Persist --> EndOk

    Trans -- "Cancelar" --> CheckCancel
    CheckCancel -- "Não" --> ErrCancel --> EndFail
    CheckCancel -- "Sim" --> ToCanceled --> Persist --> EndOk
```

---

## 7. Bounded Context: Reports

Contexto responsável pela solicitação síncrona (`< 1.000` linhas) ou assíncrona (`≥ 1.000` linhas em lotes de `250` com *checkpoints* no PostgreSQL e upload no S3), download via *presigned URL* e expiração (`ReportStatus`: `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `EXPIRED`).

### 7.1 Operação: Solicitar Geração de Relatório (`Report.create` / `RequestReportService`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, `TEACHER` (restrito aos relatórios das próprias turmas/disciplinas)
* **Restrições:** `X-Idempotency-Key` (`UUIDv4`) válido; `requestedById` `ACTIVE` com perfil compatível com `ReportType`; `type` e `format` (`CSV`/`PDF`) válidos; filtros obrigatórios em `parameters` válidos e respeitando *ownership*.
* **Garantias & Máquina de Estados:** Persiste `Report` (`UUIDv7`) com status inicial `PENDING`; se `< 1.000` linhas, pode renderizar e retornar imediatamente; se `≥ 1.000` linhas, retorna `202 Accepted` com `reportId` e dispara processamento assíncrono sem bloquear o *Event Loop*; em retentativa com mesma chave, retorna o original sem duplicar.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Solicitar Relatório\n(STAFF / COORDINATOR / TEACHER)"])
    CheckKey{"X-Idempotency-Key\ninformado e UUIDv4 válido?"}
    ErrKey["Erro: Chave de idempotência\ninválida ou ausente"]
    LookupKey["Buscar relatório existente\npor X-Idempotency-Key"]
    HasExisting{"Relatório já existe\npara a chave?"}
    RetExisting(["Retornar relatório original persistido\n(sem reenfileirar)"])

    CheckActorParams{"Solicitante ACTIVE com perfil\ncompatível, type/format válidos\ne filtros/ownership OK?"}
    ErrParams["Erro: Parâmetros inválidos,\nsem permissão ou fora do escopo"]

    CreatePending["Criar Report (UUIDv7) em report_jobs\ncom status inicial PENDING"]
    CheckVolume{"Estimativa de volume\né >= 1.000 linhas?"}

    ExecSync["Renderizar CSV/PDF de forma\nsíncrona (< 1.000 linhas)"]
    EndSync(["Fim: Conteúdo entregue na resposta"])

    EnqueueAsync["Manter PENDING na fila e acionar\nprocessamento assíncrono (202 Accepted)"]
    EndAsync(["Fim: 202 Accepted (reportId enfileirado)"])
    EndFail(["Fim: Operação rejeitada"])

    Start --> CheckKey
    CheckKey -- "Não" --> ErrKey --> EndFail
    CheckKey -- "Sim" --> LookupKey --> HasExisting
    HasExisting -- "Sim" --> RetExisting
    HasExisting -- "Não" --> CheckActorParams
    CheckActorParams -- "Não" --> ErrParams --> EndFail
    CheckActorParams -- "Sim" --> CreatePending --> CheckVolume
    CheckVolume -- "Não (< 1.000)" --> ExecSync --> EndSync
    CheckVolume -- "Sim (>= 1.000)" --> EnqueueAsync --> EndAsync
```

---

### 7.2 Operação: Processar Relatório em Segundo Plano (`Report.startProcessing` / `ProcessReportJobService`)
* **Atores Autorizados:** Processo interno de *Worker* assíncrono
* **Restrições:** Captura exclusiva no PostgreSQL via `SELECT ... FOR UPDATE SKIP LOCKED` em `PENDING` (ou retomada de `PROCESSING` após interrupção).
* **Garantias & Máquina de Estados:** Transita `PENDING` → `PROCESSING` (`startProcessing()`) e registra `startedAt`; extrai e renderiza paginado em **lotes de 250 registros**, salvando *checkpoints* (`lastProcessedCursor`, progresso) no PostgreSQL para proteger os 2 GB de RAM e permitir retomada.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Capturar Job na Fila\n(Worker Assíncrono)"])
    ClaimJob["Capturar próximo job via\nSELECT ... FOR UPDATE SKIP LOCKED\n(PENDING ou PROCESSING recuperável)"]
    HasJob{"Job capturado?"}
    EndIdle(["Fim: Sem jobs elegíveis no momento"])

    StartProc["Chamar report.startProcessing():\nstatus -> PROCESSING e registrar startedAt"]
    FetchBatch["Extrair próximo lote de 250 registros\na partir de lastProcessedCursor"]
    RenderChunk["Renderizar/acumular lote\nem CSV ou PDF"]
    SaveCheckpoint["Salvar checkpoint no PostgreSQL\n(lastProcessedCursor e progresso)"]
    MoreRows{"Existem mais lotes\na processar?"}
    UploadS3["Enviar arquivo CSV/PDF\nconcluído para o Amazon S3"]
    EndReady(["Fim: Pronto para concluir\n(COMPLETED ou FAILED)"])

    Start --> ClaimJob --> HasJob
    HasJob -- "Não" --> EndIdle
    HasJob -- "Sim" --> StartProc --> FetchBatch --> RenderChunk --> SaveCheckpoint --> MoreRows
    MoreRows -- "Sim" --> FetchBatch
    MoreRows -- "Não" --> UploadS3 --> EndReady
```

---

### 7.3 Operação: Concluir ou Falhar Geração do Relatório (`Report.complete` / `Report.fail`)
* **Atores Autorizados:** Processo interno de *Worker* assíncrono
* **Restrições:** Relatório estritamente em `PROCESSING`; para `complete()`, arquivo CSV/PDF gerado integralmente e enviado com sucesso ao Amazon S3.
* **Garantias & Máquina de Estados:** Em sucesso (`complete()`), transita `PROCESSING` → `COMPLETED`, grava `fileUrl`, `fileSizeBytes`, `completedAt`, `expiresAt` e emite `ReportCompleted`; em erro (`fail()`), transita `PROCESSING` → `FAILED` (terminal), grava `errorMessage`, `completedAt` e emite `ReportFailed` na auditoria.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Finalizar Execução do Job\n(Worker Assíncrono)"])
    CheckProcessing{"Report está estritamente\nem estado PROCESSING?"}
    ErrNotProc["Erro: Transição inválida\n(esperado estado PROCESSING)"]

    Outcome{"Execução obteve sucesso\ne upload no S3 concluído?"}
    CompleteRep["Transitar: PROCESSING -> COMPLETED,\nsalvar fileUrl, fileSizeBytes,\ncompletedAt e expiresAt"]
    EmitComp["Emitir evento ReportCompleted\n(reportId, requestedById, fileUrl)"]

    FailRep["Transitar: PROCESSING -> FAILED\n(terminal), salvar errorMessage\ne completedAt"]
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

---

### 7.4 Operação: Consultar e Baixar Relatório Gerado (`Report.isReadyForDownload` / `DownloadReportService`)
* **Atores Autorizados:** Solicitante (`requestedById`) ou `COORDINATOR`
* **Restrições:** `Report` existente e pertencente ao solicitante (ou ator é `COORDINATOR`); status `COMPLETED` e dentro da validade (`isReadyForDownload() === true`, antes de `expiresAt`).
* **Garantias & Máquina de Estados:** Mantém estado `COMPLETED` e gera *Presigned URL* temporária do Amazon S3 para download direto sem trafegar binário pela memória da API.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Baixar Relatório Gerado\n(Solicitante ou COORDINATOR)"])
    CheckExistsAndOwner{"Report existe e ator é\nsolicitante ou COORDINATOR?"}
    ErrAuth["Erro: Relatório não encontrado\nou sem permissão de acesso"]

    CheckReady{"status === COMPLETED e\nreport.isReadyForDownload() === true\n(antes de expiresAt)?"}
    ErrNotReady["Erro: Relatório não pronto,\nfalhou ou expirou"]

    GenPresigned["Gerar Presigned URL temporária\ndo Amazon S3"]
    EndOk(["Fim: URL pré-assinada retornada"])
    EndFail(["Fim: Download negado"])

    Start --> CheckExistsAndOwner
    CheckExistsAndOwner -- "Não" --> ErrAuth --> EndFail
    CheckExistsAndOwner -- "Sim" --> CheckReady
    CheckReady -- "Não" --> ErrNotReady --> EndFail
    CheckReady -- "Sim" --> GenPresigned --> EndOk
```

---

### 7.5 Operação: Expirar Relatório Vencido (`Report.expire` / Rotina Noturna de Limpeza)
* **Atores Autorizados:** *Job* agendado interno (janela noturna às 02h00)
* **Restrições:** `Report` com status `COMPLETED` e `expiresAt` ultrapassado em relação à data/hora atual.
* **Garantias & Máquina de Estados:** Remove objeto físico do Amazon S3, transita `COMPLETED` → `EXPIRED` (terminal), invalida `fileUrl` (`null`) e mantém histórico auditável no PostgreSQL.

```mermaid
%%{init: { 'flowchart': { 'nodeSpacing': 30, 'rankSpacing': 65, 'curve': 'step' } }}%%
flowchart TD
    Start(["Início: Rotina Noturna de Expiração\n(02h00 - Job Agendado)"])
    CheckExpiredCond{"Report está COMPLETED e\nexpiresAt <= data/hora atual?"}
    Skip(["Ignorar: Ainda válido ou\nnão elegível para expiração"])

    DeleteS3["Remover objeto físico\ndo bucket no Amazon S3"]
    SetExpired["Transitar: COMPLETED -> EXPIRED\n(terminal) e definir fileUrl = null"]
    PersistAudit["Persistir Report (EXPIRED) mantendo\nhistórico auditável e registrar log"]
    EndOk(["Fim: Relatório expirado e\narquivo removido do S3"])

    Start --> CheckExpiredCond
    CheckExpiredCond -- "Não" --> Skip
    CheckExpiredCond -- "Sim" --> DeleteS3 --> SetExpired --> PersistAudit --> EndOk
```