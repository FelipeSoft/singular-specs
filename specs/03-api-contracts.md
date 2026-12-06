# API REST Schema — Singular

## Padrões Globais da API
* **Base Path:** `/api/v1`
* **Autenticação:** `Authorization: Bearer <jwt_token>` (obrigatório em todas as rotas, exceto `POST /api/v1/auth/login` e `GET /health`).
* **Rastreabilidade:** Toda requisição aceita/retorna o cabeçalho `X-Correlation-Id` (UUIDv4) e os erros incluem `correlationId` para suporte técnico (Seção 3.4 e ADR-010).
* **Idempotência:** Operações de escrita e transição de estado (`POST`, `PUT`, `PATCH`, `DELETE`) exigem `X-Idempotency-Key` (UUIDv4) (ADR-009).
* **Padrão de Erros (RFC 7807 adaptado):**
  * `400 Bad Request`: Falha de validação de schema/payload (`validation[]`).
  * `401 Unauthorized`: Token JWT ausente, inválido ou expirado.
  * `403 Forbidden`: Perfil (`role`) sem permissão RBAC ou tentativa de acesso a recurso de terceiros (*Ownership*).
  * `404 Not Found`: Recurso não encontrado.
  * `409 Conflict`: Violação de unicidade, transição de estado proibida ou conflito de concorrência otimista (`OptimisticLockError`).
  * `422 Unprocessable Entity`: Violação de regra de negócio (pré-requisitos, choque de horário, limite de vagas).

---

## Bounded Context: Enrollments

### 1. Matricular Aluno (Criar Matrícula)
* **Route Path:** `POST /api/v1/enrollments`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "studentId": "0195a1b2-c3d4-7000-8000-000000000001",
    "courseId": "0195a1b2-c3d4-7000-8000-000000000010",
    "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
    "subjectIds": [
      "0195a1b2-c3d4-7000-8000-000000000101",
      "0195a1b2-c3d4-7000-8000-000000000102"
    ],
    "sortKey": 1
  }
  ```
* **Respostas:**
  * `201 Created`: Matrícula criada com status inicial `PENDING`.
    ```json
    {
      "enrollmentId": "0195a1b2-c3d4-7000-8000-000000000500",
      "status": "PENDING",
      "studentId": "0195a1b2-c3d4-7000-8000-000000000001",
      "courseId": "0195a1b2-c3d4-7000-8000-000000000010",
      "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
      "subjectIds": [
        "0195a1b2-c3d4-7000-8000-000000000101",
        "0195a1b2-c3d4-7000-8000-000000000102"
      ],
      "sortKey": 1,
      "statusReason": null,
      "createdAt": "2026-12-05T14:00:00.000Z",
      "updatedAt": "2026-12-05T14:00:00.000Z"
    }
    ```
  * `400 Bad Request`: Dados inválidos ou ausentes no payload.
    ```json
    {
      "title": "The payload is invalid",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9012",
      "validation": [
        {
          "message": "Student ID should not be empty",
          "field": "studentId"
        }
      ]
    }
    ```
  * `409 Conflict`: Aluno já possui matrícula ativa/pendente para a mesma turma ou período (`sortKey`).
    ```json
    {
      "title": "Enrollment already exists",
      "details": "The student already has an active or pending enrollment for this classroom group.",
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9013"
    }
    ```
  * `422 Unprocessable Entity`: Pré-requisitos não cumpridos, choque de horário entre disciplinas ou ausência de vagas na turma.
* **Efeitos no Domínio:**
  * Instancia `Enrollment.create()` com identificador `UUIDv7` e status `PENDING`.
  * Valida via Facade de *People Management* se o aluno está `ACTIVE` e via Facade de *Academic Catalog* se o curso/turma estão abertos, com vagas disponíveis e sem conflito de horário.
  * Persiste o evento imutável `EnrollmentCreated` em `enrollment_events` com `actorId`, `correlationId` e `idempotencyKey`.

---

### 2. Ativar Matrícula
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/activate`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** *(Vazio)*
* **Respostas:**
  * `204 No Content`: Matrícula ativada (`ACTIVE`) e vaga reservada na turma.
  * `404 Not Found`: Matrícula não encontrada.
  * `409 Conflict`: Transição de estado inválida (matrícula não está `PENDING`) ou conflito de concorrência otimista (`OptimisticLockError`) na reserva da última vaga da turma.
  * `422 Unprocessable Entity`: Turma atingiu `maxCapacity` (`availableSeats === 0`).
* **Efeitos no Domínio:**
  * Executa `enrollment.activate()` (`PENDING` → `ACTIVE`).
  * Aciona `ClassroomGroup.reserveSeat()` via Facade de *Academic Catalog*, incrementando `enrolledCount` e `version` sob *Optimistic Locking* (ADR-003).
  * Registra o evento `EnrollmentActivated` na trilha de auditoria.

---

### 3. Atualizar Disciplinas da Matrícula
* **Route Path:** `PUT /api/v1/enrollments/:enrollmentId/subjects`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "subjectIds": [
      "0195a1b2-c3d4-7000-8000-000000000101",
      "0195a1b2-c3d4-7000-8000-000000000102",
      "0195a1b2-c3d4-7000-8000-000000000103"
    ]
  }
  ```
* **Respostas:**
  * `204 No Content`: Grade de disciplinas da matrícula atualizada com sucesso.
  * `400 Bad Request`: Lista de disciplinas vazia ou IDs inválidos.
  * `409 Conflict`: Matrícula em estado que não permite alteração (`LOCKED`, `CANCELED`, `COMPLETED`, `FAILED`).
  * `422 Unprocessable Entity`: Choque de horário, disciplina não ofertada na turma, pré-requisito ausente ou violação do mínimo de créditos.
* **Efeitos no Domínio:**
  * Executa `enrollment.addSubject()` / `enrollment.removeSubject()`.
  * Caso a matrícula já esteja `ACTIVE`, sincroniza registros futuros de `Attendance` no contexto de *Attendance Tracking*.

---

### 4. Trancar Matrícula
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/lock`
* **Permissões (RBAC):** `STUDENT` (apenas própria matrícula), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "reason": "Motivos pessoais e mudança temporária de cidade."
  }
  ```
* **Respostas:**
  * `204 No Content`: Matrícula trancada (`LOCKED`) com sucesso.
  * `403 Forbidden`: Aluno tentando trancar matrícula pertencente a outro estudante.
  * `409 Conflict`: Matrícula não está no estado `ACTIVE` ou conflito de versão na liberação de vaga.
* **Efeitos no Domínio:**
  * Executa `enrollment.lock(reason)` (`ACTIVE` → `LOCKED`).
  * Aciona `ClassroomGroup.releaseSeat()` liberando uma vaga na turma (`enrolledCount - 1`, `version + 1`).
  * Registra `EnrollmentLocked` na auditoria.

---

### 5. Reativar Matrícula Trancada
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/reactivate`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** *(Vazio)*
* **Respostas:**
  * `204 No Content`: Matrícula reativada (`ACTIVE`) e vaga reservada novamente.
  * `409 Conflict`: Matrícula não está `LOCKED` ou conflito de concorrência otimista.
  * `422 Unprocessable Entity`: Turma já encerrada (`CLOSED`) ou sem vagas disponíveis.
* **Efeitos no Domínio:**
  * Executa `enrollment.reactivate()` (`LOCKED` → `ACTIVE`), limpa `statusReason`, reserva vaga na `ClassroomGroup` e emite `EnrollmentActivated`.

---

### 6. Cancelar Matrícula
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/cancel`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "reason": "Solicitação formal de desistência e transferência externa."
  }
  ```
* **Respostas:**
  * `204 No Content`: Matrícula cancelada definitivamente (`CANCELED`).
  * `400 Bad Request`: Campo `reason` ausente ou em branco.
  * `409 Conflict`: Matrícula já se encontra em estado terminal (`CANCELED`, `COMPLETED`, `FAILED`).
* **Efeitos no Domínio:**
  * Executa `enrollment.cancel(reason)` para estado terminal `CANCELED`.
  * Caso estivesse `ACTIVE`, libera a vaga na `ClassroomGroup` (`releaseSeat()`).
  * Grava `EnrollmentCanceled` na trilha de auditoria.

---

### 7. Encerrar Matrícula (Aprovação ou Reprovação)
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/conclude`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "outcome": "COMPLETED"
  }
  ```
* **Respostas:**
  * `204 No Content`: Matrícula encerrada como `COMPLETED` ou `FAILED`.
  * `409 Conflict`: Matrícula não está `ACTIVE`.
  * `422 Unprocessable Entity`: Existem aulas `SCHEDULED` ou chamadas `PENDING` não finalizadas nas disciplinas da matrícula.
* **Efeitos no Domínio:**
  * Executa `enrollment.complete()` ou `enrollment.fail()`, emitindo `EnrollmentCompleted` ou `EnrollmentFailed` e habilitando validação de pré-requisitos futuros.

---

### 8. Consultar Matrículas (Paginada)
* **Route Path:** `GET /api/v1/enrollments`
* **Permissões (RBAC):** `STUDENT` (filtrado automaticamente pelo próprio `memberId`), `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Query Params:** `studentId`, `classroomGroupId`, `status`, `sortKey`, `page` (default `1`), `limit` (default `20`, max `100`)
* **Respostas:**
  * `200 OK`: Lista paginada utilizando índice composto `(student_id, sort_key)` / `(classroom_group_id, status)` (SLA < 500 ms).
    ```json
    {
      "data": [
        {
          "enrollmentId": "0195a1b2-c3d4-7000-8000-000000000500",
          "status": "ACTIVE",
          "studentId": "0195a1b2-c3d4-7000-8000-000000000001",
          "courseId": "0195a1b2-c3d4-7000-8000-000000000010",
          "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
          "subjectIds": ["0195a1b2-c3d4-7000-8000-000000000101"],
          "sortKey": 1,
          "statusReason": null,
          "createdAt": "2026-12-05T14:00:00.000Z",
          "updatedAt": "2026-12-05T14:05:00.000Z"
        }
      ],
      "meta": {
        "page": 1,
        "limit": 20,
        "total": 1
      }
    }
    ```
* **Efeitos no Domínio:**
  * Operação somente leitura; aplica filtro de *Ownership* caso o solicitante seja `STUDENT`.

---

## Bounded Context: Lessons

### 1. Agendar Aula
* **Route Path:** `POST /api/v1/lessons`
* **Permissões (RBAC):** `TEACHER`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
    "subjectId": "0195a1b2-c3d4-7000-8000-000000000101",
    "memberId": "0195a1b2-c3d4-7000-8000-000000000005",
    "content": "Introdução a Algoritmos e Estruturas de Dados",
    "scheduledFor": "2026-12-07",
    "startTime": "08:00",
    "endTime": "09:40",
    "lessonDurationMinutes": 100
  }
  ```
* **Respostas:**
  * `201 Created`: Aula agendada com status `SCHEDULED`.
  * `400 Bad Request`: Dados inválidos (`endTime <= startTime`, duração inválida ou data mal formatada).
  * `403 Forbidden`: Professor tentando agendar aula para turma/disciplina à qual não está alocado.
  * `409 Conflict`: Choque de horário no mesmo dia/intervalo para a turma (`classroomGroupId`) ou para o docente (`memberId`).
  * `422 Unprocessable Entity`: Data/horário fora do expediente escolar (seg–sex 07h00–17h00, sáb 07h00–14h00, domingos proibidos).
* **Efeitos no Domínio:**
  * Cria entidade `Lesson` com identificador `UUIDv7` e status inicial `SCHEDULED`.

---

### 2. Atualizar Plano de Aula
* **Route Path:** `PUT /api/v1/lessons/:lessonId`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "content": "Introdução a Algoritmos, Complexidade e Fluxogramas",
    "scheduledFor": "2026-12-07",
    "startTime": "10:00",
    "endTime": "11:40",
    "lessonDurationMinutes": 100
  }
  ```
* **Respostas:**
  * `204 No Content`: Dados da aula planejada atualizados.
  * `409 Conflict`: Aula não está mais em `SCHEDULED` (`TAUGHT` ou `CANCELED` são imutáveis) ou novo horário gera conflito.
  * `422 Unprocessable Entity`: Novo horário fora da janela operacional do colégio.
* **Efeitos no Domínio:**
  * Atualiza os atributos de planejamento da `Lesson` e renova `updatedAt`.

---

### 3. Anexar Material de Apoio na Aula
* **Route Path:** `POST /api/v1/lessons/:lessonId/files`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "fileId": "0195a1b2-c3d4-7000-8000-000000000901"
  }
  ```
* **Respostas:**
  * `204 No Content`: Arquivo vinculado aos materiais da aula (`fileIds`).
  * `404 Not Found`: Aula ou arquivo no *Object Storage* não encontrado.
  * `409 Conflict`: Aula cancelada (`CANCELED`) não aceita anexos.
* **Efeitos no Domínio:**
  * Executa `lesson.addFile(fileId)`, disponibilizando o download via URL pré-assinada para os alunos ativos da turma.

---

### 4. Remover Material de Apoio da Aula
* **Route Path:** `DELETE /api/v1/lessons/:lessonId/files/:fileId`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Respostas:**
  * `204 No Content`: Referência do arquivo removida da aula.
  * `404 Not Found`: Aula ou `fileId` não encontrado na lista de anexos.
* **Efeitos no Domínio:**
  * Executa `lesson.removeFile(fileId)`.

---

### 5. Definir Aula como Ministrada
* **Route Path:** `PATCH /api/v1/lessons/:lessonId/teach`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "content": "Conteúdo ministrado: Estruturas condicionais e exercícios práticos em sala."
  }
  ```
* **Respostas:**
  * `204 No Content`: Aula marcada como ministrada (`TAUGHT`) e lista de chamada habilitada.
  * `400 Bad Request`: Conteúdo ministrado (`content`) vazio.
  * `409 Conflict`: Aula não está em `SCHEDULED`.
  * `422 Unprocessable Entity`: Tentativa de marcar como ministrada uma aula agendada para data futura.
* **Efeitos no Domínio:**
  * Executa `lesson.teach()` (`SCHEDULED` → `TAUGHT`).
  * Aciona via Facade o contexto de *Attendance Tracking* para criar registros `Attendance` (`PENDING`) para todos os alunos com matrícula `ACTIVE` na turma e disciplina.

---

### 6. Cancelar Aula
* **Route Path:** `PATCH /api/v1/lessons/:lessonId/cancel`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "reason": "Suspensão por atividade institucional extraordinária."
  }
  ```
* **Respostas:**
  * `204 No Content`: Aula cancelada (`CANCELED`) com sucesso.
  * `409 Conflict`: Aula já está `TAUGHT` ou `CANCELED`.
* **Efeitos no Domínio:**
  * Executa `lesson.cancel()` (`SCHEDULED` → `CANCELED`), liberando o horário na grade e evitando geração de pendência de chamada.

---

### 7. Consultar Aulas (Cronograma e Histórico)
* **Route Path:** `GET /api/v1/lessons`
* **Permissões (RBAC):** `STUDENT`, `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Query Params:** `classroomGroupId`, `subjectId`, `memberId`, `status`, `startDate`, `endDate`, `page`, `limit`
* **Respostas:**
  * `200 OK`: Lista paginada de aulas e detalhes de plano/conteúdo conforme perfil de acesso.
* **Efeitos no Domínio:**
  * Operação somente leitura; para `STUDENT`, restringe às turmas/disciplinas em que possui matrícula ativa.

---

## Bounded Context: Attendance Tracking

### 1. Registrar Frequência da Aula (Chamada)
* **Route Path:** `POST /api/v1/lessons/:lessonId/attendances`
* **Permissões (RBAC):** `TEACHER` (titular da aula), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "records": [
      {
        "memberId": "0195a1b2-c3d4-7000-8000-000000000001",
        "status": "PRESENT"
      },
      {
        "memberId": "0195a1b2-c3d4-7000-8000-000000000002",
        "status": "ABSENT"
      },
      {
        "memberId": "0195a1b2-c3d4-7000-8000-000000000003",
        "status": "PARTIAL_ABSENCE"
      }
    ]
  }
  ```
* **Respostas:**
  * `204 No Content`: Frequências registradas e percentuais recalculados.
  * `409 Conflict`: Aula ainda não foi marcada como `TAUGHT` ou registros já foram lançados.
  * `422 Unprocessable Entity`: Fora do prazo regimental de lançamento de chamada ou aluno sem matrícula `ACTIVE` na turma.
* **Efeitos no Domínio:**
  * Transita os registros de `Attendance` de `PENDING` para `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE` (`markAsPresent()`, `markAsAbsent()`, `markAsPartialAbsence()`).
  * Recalcula percentual de frequência e grava eventos imutáveis em `attendance_events`.

---

### 2. Retificar Registro de Frequência
* **Route Path:** `PATCH /api/v1/attendances/:attendanceId`
* **Permissões (RBAC):** `TEACHER` (dentro do prazo regimental), `COORDINATOR` (inclusive fora do prazo)
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "status": "PRESENT",
    "reason": "Correção de lançamento equivocado na chamada."
  }
  ```
* **Respostas:**
  * `204 No Content`: Frequência retificada com sucesso.
  * `409 Conflict`: Frequência já está no estado terminal `EXCUSED_ABSENCE` ou possui justificativa `PENDING` em análise.
  * `422 Unprocessable Entity`: Prazo regimental expirado para perfil `TEACHER`.
* **Efeitos no Domínio:**
  * Atualiza o status da `Attendance`, recalcula o índice de presença do aluno e registra trilha imutável em `attendance_events`.

---

### 3. Solicitar Justificativa de Falta
* **Route Path:** `POST /api/v1/attendances/:attendanceId/justifications`
* **Permissões (RBAC):** `STUDENT` (própria falta), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "reason": "Consulta médica odontológica de urgência no horário da aula.",
    "fileId": "0195a1b2-c3d4-7000-8000-000000000950"
  }
  ```
* **Respostas:**
  * `201 Created`: Solicitação criada com status inicial `PENDING`.
    ```json
    {
      "absenceJustificationId": "0195a1b2-c3d4-7000-8000-000000000700",
      "attendanceId": "0195a1b2-c3d4-7000-8000-000000000600",
      "status": "PENDING",
      "fileId": "0195a1b2-c3d4-7000-8000-000000000950",
      "reason": "Consulta médica odontológica de urgência no horário da aula.",
      "response": null,
      "createdAt": "2026-12-05T15:00:00.000Z",
      "updatedAt": "2026-12-05T15:00:00.000Z"
    }
    ```
  * `403 Forbidden`: Aluno tentando justificar falta de outro estudante.
  * `409 Conflict`: Já existe justificativa `PENDING` ou `APPROVED` para esta frequência, ou status atual não é `ABSENT`/`PARTIAL_ABSENCE`.
  * `422 Unprocessable Entity`: Prazo limite de entrega de justificativa expirado.
* **Efeitos no Domínio:**
  * Executa `attendance.justifyAbsent(input)`, criando a entidade `AbsenceJustification` em `PENDING`.

---

### 4. Aprovar Justificativa de Falta
* **Route Path:** `PATCH /api/v1/absence-justifications/:absenceJustificationId/approve`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "response": "Atestado médico válido conferido pela secretaria. Falta abonada."
  }
  ```
* **Respostas:**
  * `204 No Content`: Justificativa aprovada (`APPROVED`) e falta convertida para `EXCUSED_ABSENCE`.
  * `409 Conflict`: Justificativa já analisada (`APPROVED` ou `REJECTED`).
* **Efeitos no Domínio:**
  * Executa `justification.approve()` e `attendance.markAsExcusedAbsence()` na mesma transação atômica.
  * Recalcula percentual de frequência do aluno e registra auditoria imutável.

---

### 5. Reprovar Justificativa de Falta
* **Route Path:** `PATCH /api/v1/absence-justifications/:absenceJustificationId/reject`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "response": "Documento anexado ilegível e sem carimbo/assinatura do profissional."
  }
  ```
* **Respostas:**
  * `204 No Content`: Justificativa indeferida (`REJECTED`); falta permanece como `ABSENT`/`PARTIAL_ABSENCE`.
  * `400 Bad Request`: Parecer (`response`) obrigatório não informado.
  * `409 Conflict`: Justificativa já analisada.
* **Efeitos no Domínio:**
  * Executa `justification.reject()` (`PENDING` → `REJECTED`), persiste o parecer em `response` e registra auditoria.

---

### 6. Consultar Frequência e Percentual por Aluno ou Turma
* **Route Path:** `GET /api/v1/attendances`
* **Permissões (RBAC):** `STUDENT` (restrito ao próprio `memberId`), `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Query Params:** `memberId`, `classroomGroupId`, `subjectId`, `lessonId`, `status`, `page`, `limit`
* **Respostas:**
  * `200 OK`: Retorna histórico detalhado de chamadas, percentual consolidado de presença e flag de alerta de risco de reprovação por falta.
* **Efeitos no Domínio:**
  * Operação somente leitura.

---

## Bounded Context: People Management

### 1. Cadastrar Membro
* **Route Path:** `POST /api/v1/members`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "userId": null,
    "cpf": "12345678900",
    "cnpj": null,
    "phoneCountryCode": "55",
    "phoneAreaCode": "19",
    "phoneNumber": "999887744",
    "email": "john.doe@example.com",
    "addressStreet": "Rua Teste",
    "addressNumber": "17",
    "addressComplement": "Apto 42",
    "addressNeighborhood": "Centro",
    "addressCity": "Mogi Mirim",
    "addressState": "SP",
    "addressZipCode": "13800000",
    "addressCountry": "Brasil",
    "memberAffiliationType": "STUDENT"
  }
  ```
* **Respostas:**
  * `201 Created`: Membro criado com status inicial `ACTIVE`.
  * `400 Bad Request`: CPF/CNPJ inválido ou campos obrigatórios de endereço/telefone ausentes.
  * `409 Conflict`: CPF, CNPJ, e-mail ou `userId` já cadastrados em outro membro.
* **Efeitos no Domínio:**
  * Instancia `Member.create()` com identificador `UUIDv7` e status `ACTIVE`; dados sensíveis são mascarados nos logs (LGPD).

---

### 2. Vincular Usuário ao Membro
* **Route Path:** `PATCH /api/v1/members/:memberId/link-user`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "userId": "0195a1b2-c3d4-7000-8000-000000000800"
  }
  ```
* **Respostas:**
  * `204 No Content`: Conta de usuário vinculada com sucesso ao membro.
  * `409 Conflict`: Membro já possui `userId` vinculado ou `userId` já pertence a outro membro.
  * `422 Unprocessable Entity`: `UserRole` incompatível com `memberAffiliationType` ou usuário inativo.
* **Efeitos no Domínio:**
  * Executa `member.linkUser(userId)` e registra trilha de auditoria.

---

### 3. Atualizar Dados Cadastrais do Membro
* **Route Path:** `PUT /api/v1/members/:memberId`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, `STUDENT`/`TEACHER` (apenas contato e endereço do próprio cadastro)
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "phoneCountryCode": "55",
    "phoneAreaCode": "19",
    "phoneNumber": "988776655",
    "email": "john.doe.novo@example.com",
    "addressStreet": "Avenida Saudade",
    "addressNumber": "250",
    "addressComplement": null,
    "addressNeighborhood": "Saúde",
    "addressCity": "Mogi Mirim",
    "addressState": "SP",
    "addressZipCode": "13800100",
    "addressCountry": "Brasil"
  }
  ```
* **Respostas:**
  * `204 No Content`: Dados cadastrais atualizados.
  * `403 Forbidden`: Tentativa de editar cadastro de terceiros ou alterar CPF/vínculo sem permissão administrativa.
  * `409 Conflict`: Novo e-mail já utilizado por outro membro.
* **Efeitos no Domínio:**
  * Atualiza snapshot de `Member` e renova `updatedAt`.

---

### 4. Inativar / Reativar Membro
* **Route Path:** `PATCH /api/v1/members/:memberId/inactivate` e `PATCH /api/v1/members/:memberId/reactivate`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Respostas:**
  * `204 No Content`: Status do membro alterado (`INACTIVE` ou `ACTIVE`).
  * `409 Conflict`: Membro já se encontra no estado alvo.
  * `422 Unprocessable Entity`: Professor possui aulas `SCHEDULED` futuras sem substituto antes da inativação.
* **Efeitos no Domínio:**
  * Executa `member.inactivate()` ou `member.reactivate()`; na inativação, sincroniza bloqueio da conta de acesso no contexto de *IAM* via Facade.

---

## Bounded Context: Identity & Access Management

### 1. Autenticar Usuário (Login)
* **Route Path:** `POST /api/v1/auth/login`
* **Permissões (RBAC):** Público (não autenticado)
* **Headers:** `X-Correlation-Id: <uuid-v4>` *(opcional, gerado automaticamente se omitido)*
* **Body Payload:**
  ```json
  {
    "email": "secretaria@sanquim.edu.br",
    "password": "SenhaForte@2026"
  }
  ```
* **Respostas:**
  * `200 OK`: Credenciais válidas; retorna token JWT de sessão.
    ```json
    {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 28800,
      "user": {
        "userId": "0195a1b2-c3d4-7000-8000-000000000800",
        "memberId": "0195a1b2-c3d4-7000-8000-000000000009",
        "email": "secretaria@sanquim.edu.br",
        "role": "ADMINISTRATIVE_STAFF"
      }
    }
    ```
  * `401 Unauthorized`: E-mail inexistente, senha incorreta ou usuário com status `INACTIVE`.
    ```json
    {
      "title": "Invalid credentials",
      "details": "The provided email or password is incorrect, or the account is inactive.",
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9099"
    }
    ```
* **Efeitos no Domínio:**
  * Valida hash `Argon2id` via `user.verifyPassword(plainPassword)` com dados sensíveis censurados (*redacted*) no logger Pino.

---

### 2. Criar Conta de Usuário
* **Route Path:** `POST /api/v1/users`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "email": "novo.professor@sanquim.edu.br",
    "plainPassword": "SenhaInicial@2026",
    "role": "TEACHER"
  }
  ```
* **Respostas:**
  * `201 Created`: Conta de acesso criada com status `ACTIVE` (sem expor `passwordHash` na resposta).
    ```json
    {
      "userId": "0195a1b2-c3d4-7000-8000-000000000805",
      "email": "novo.professor@sanquim.edu.br",
      "role": "TEACHER",
      "status": "ACTIVE",
      "createdAt": "2026-12-05T16:00:00.000Z",
      "updatedAt": "2026-12-05T16:00:00.000Z"
    }
    ```
  * `400 Bad Request`: Senha fora da política mínima de complexidade ou e-mail inválido.
  * `409 Conflict`: E-mail já cadastrado no IAM.
* **Efeitos no Domínio:**
  * Executa `User.create()` gerando hash `Argon2id` e persistindo o usuário com `UUIDv7`.

---

### 3. Atualizar Credenciais de Autenticação
* **Route Path:** `PATCH /api/v1/users/:userId/credentials`
* **Permissões (RBAC):** Próprio titular (`userId`), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "currentPassword": "SenhaInicial@2026",
    "email": "professor.atualizado@sanquim.edu.br",
    "newPassword": "NovaSenhaSegura#2026"
  }
  ```
* **Respostas:**
  * `204 No Content`: E-mail e/ou senha atualizados com sucesso.
  * `401 Unauthorized`: `currentPassword` incorreta (exigida quando alterada pelo próprio titular).
  * `409 Conflict`: Novo e-mail já está em uso por outro usuário.
* **Efeitos no Domínio:**
  * Executa `user.updateAuthenticationPair(email, newPassword)` gerando novo hash `Argon2id`.

---

### 4. Revogar ou Reabilitar Acesso do Usuário
* **Route Path:** `PATCH /api/v1/users/:userId/inactivate` e `PATCH /api/v1/users/:userId/activate`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Respostas:**
  * `204 No Content`: Status de acesso atualizado (`INACTIVE` ou `ACTIVE`).
  * `409 Conflict`: Tentativa de inativar a própria conta autenticada ou estado já aplicado.
* **Efeitos no Domínio:**
  * Bloqueia ou libera a emissão de novos tokens JWT para o usuário e registra auditoria.

---

## Bounded Context: Academic Catalog

### 1. Criar Curso
* **Route Path:** `POST /api/v1/courses`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "name": "Ensino Médio Técnico em Empreendedorismo",
    "description": "Formação regular integrada com trilhas práticas de gestão e negócios."
  }
  ```
* **Respostas:**
  * `201 Created`: Curso criado com status inicial `ACTIVE`.
  * `409 Conflict`: Já existe curso ativo com o mesmo nome.
* **Efeitos no Domínio:**
  * Instancia `Course.create()` com identificador `UUIDv7` e matriz curricular inicialmente vazia.

---

### 2. Adicionar Disciplina à Matriz do Curso
* **Route Path:** `POST /api/v1/courses/:courseId/subjects`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "name": "Planejamento Financeiro II",
    "workloadHours": 60,
    "sortKey": 2,
    "prerequisiteSubjectIds": [
      "0195a1b2-c3d4-7000-8000-000000000101"
    ]
  }
  ```
* **Respostas:**
  * `201 Created`: Disciplina adicionada à matriz curricular do curso.
  * `409 Conflict`: Disciplina com mesmo nome já existe neste curso.
  * `422 Unprocessable Entity`: Pré-requisito inexistente no curso, `sortKey` incoerente ou dependência circular detectada.
* **Efeitos no Domínio:**
  * Executa `course.addSubject(input)`, criando entidade filha `Subject` (`UUIDv7`) e recalculando `totalWorkloadHours`.

---

### 3. Atualizar Pré-requisitos ou Remover Disciplina do Curso
* **Route Path:** `PUT /api/v1/courses/:courseId/subjects/:subjectId/prerequisites` e `DELETE /api/v1/courses/:courseId/subjects/:subjectId`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload (`PUT`):**
  ```json
  {
    "prerequisiteSubjectIds": [
      "0195a1b2-c3d4-7000-8000-000000000101"
    ]
  }
  ```
* **Respostas:**
  * `204 No Content`: Matriz curricular atualizada com sucesso.
  * `422 Unprocessable Entity`: Ciclo de pré-requisitos detectado ou tentativa de remover disciplina que é pré-requisito de outra / vinculada a turma ativa.
* **Efeitos no Domínio:**
  * Executa `course.updateSubjectPrerequisites()` ou `course.removeSubject()`.

---

### 4. Criar Turma (`ClassroomGroup`)
* **Route Path:** `POST /api/v1/classroom-groups`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "courseId": "0195a1b2-c3d4-7000-8000-000000000010",
    "academicTerm": "2026.1",
    "sortKey": 1,
    "maxCapacity": 40
  }
  ```
* **Respostas:**
  * `201 Created`: Turma criada com status `OPEN`, `enrolledCount = 0` e `version = 1`.
  * `422 Unprocessable Entity`: Curso inexistente ou inativo (`INACTIVE`).
* **Efeitos no Domínio:**
  * Instancia `ClassroomGroup.create()` com `UUIDv7` e controle de versão otimista inicializado.

---

### 5. Ofertar Disciplina e Alocar Professor na Turma
* **Route Path:** `POST /api/v1/classroom-groups/:classroomGroupId/offerings`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "subjectId": "0195a1b2-c3d4-7000-8000-000000000101",
    "teacherId": "0195a1b2-c3d4-7000-8000-000000000005",
    "scheduleSlot": "SEG 08:00-09:40"
  }
  ```
* **Respostas:**
  * `204 No Content`: Disciplina e docente alocados à grade da turma.
  * `409 Conflict`: Choque de horário (`scheduleSlot`) na turma ou professor já alocado no mesmo horário em outra turma do mesmo `academicTerm`.
  * `422 Unprocessable Entity`: Disciplina não pertence ao curso da turma ou membro não possui vínculo `TEACHER` ativo.
* **Efeitos no Domínio:**
  * Executa `classroomGroup.offerSubject()`, servindo de base para o contexto de *Lessons* validar futuros agendamentos de aula.

---

### 6. Transicionar Estado da Turma (Iniciar, Encerrar ou Cancelar)
* **Route Path:** `PATCH /api/v1/classroom-groups/:classroomGroupId/start`, `.../close` e `.../cancel`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Respostas:**
  * `204 No Content`: Estado da turma atualizado (`IN_PROGRESS`, `CLOSED` ou `CANCELED`).
  * `409 Conflict`: Transição proibida pela máquina de estados (Seção 6.5).
  * `422 Unprocessable Entity`: Tentativa de iniciar turma sem ofertas, encerrar com aulas/matrículas pendentes ou cancelar turma com matrículas ativas.
* **Efeitos no Domínio:**
  * Executa `startClasses()`, `close()` ou `cancel()` no agregado `ClassroomGroup`.

---

## Bounded Context: Reports

### 1. Solicitar Geração de Relatório (CSV ou PDF)
* **Route Path:** `POST /api/v1/reports`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, `TEACHER` (restrito às suas turmas)
* **Headers:**
  * `Authorization: Bearer <token>`
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "type": "ATTENDANCE_SHEET",
    "format": "PDF",
    "parameters": {
      "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
      "subjectId": "0195a1b2-c3d4-7000-8000-000000000101",
      "startDate": "2026-08-01",
      "endDate": "2026-12-05"
    }
  }
  ```
* **Respostas:**
  * `200 OK`: Volume **< 1.000 registros**; arquivo processado de forma síncrona, salvo no Amazon S3 e retornado imediatamente no contrato padrão JSON com `status: "COMPLETED"` e `downloadUrl` pronta para abertura/download no navegador.
    ```json
    {
      "reportId": "0195a1b2-c3d4-7000-8000-000000000999",
      "type": "ATTENDANCE_SHEET",
      "format": "PDF",
      "status": "COMPLETED",
      "progressPercentage": 100,
      "downloadUrl": "https://amazonaws.com...",
      "expiresInSeconds": 300,
      "createdAt": "2026-12-05T17:30:00.000Z"
    }
    ```
  * `202 Accepted`: Volume **≥ 1.000 registros**; job enfileirado no PostgreSQL (`report_jobs`) para processamento assíncrono em lotes de 250 linhas (ADR-006), retornando o mesmo contrato JSON com `status: "PENDING"` e `downloadUrl: null` para o frontend iniciar o *polling* em `GET /api/v1/reports/:reportId`.
    ```json
    {
      "reportId": "0195a1b2-c3d4-7000-8000-000000000999",
      "type": "ATTENDANCE_SHEET",
      "format": "PDF",
      "status": "PENDING",
      "progressPercentage": 0,
      "downloadUrl": null,
      "expiresInSeconds": null,
      "createdAt": "2026-12-05T17:30:00.000Z"
    }
    ```
  * `403 Forbidden`: Professor solicitando relatório de turma/disciplina sem vínculo docente.
* **Efeitos no Domínio:**
  * Cria agregado `Report` (`UUIDv7`) em `PENDING`.
  * Se o volume estimado for `< 1.000` registros, executa `startProcessing()` e `complete()` na mesma requisição, gravando o arquivo no S3 e devolvendo a URL pré-assinada no `200 OK`.
  * Se for `≥ 1.000` registros, emite `ReportRequested` e dispara o worker assíncrono com checkpoints no PostgreSQL, respondendo `202 Accepted`.

---

### 2. Consultar Status e Progresso do Relatório
* **Route Path:** `GET /api/v1/reports/:reportId`
* **Permissões (RBAC):** Solicitante (`requestedById`), `COORDINATOR`
* **Respostas:**
  * `200 OK`: Retorna status atual (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `EXPIRED`), `progressPercentage` e `errorMessage` (se falhou).
    ```json
    {
      "reportId": "0195a1b2-c3d4-7000-8000-000000000999",
      "type": "ATTENDANCE_SHEET",
      "format": "PDF",
      "status": "COMPLETED",
      "progressPercentage": 100,
      "fileSizeBytes": 248910,
      "errorMessage": null,
      "startedAt": "2026-12-05T17:30:01.000Z",
      "completedAt": "2026-12-05T17:30:06.000Z",
      "expiresAt": "2026-12-12T17:30:06.000Z"
    }
    ```
* **Efeitos no Domínio:**
  * Operação somente leitura.

---

### 3. Baixar Arquivo do Relatório (Presigned URL)
* **Route Path:** `GET /api/v1/reports/:reportId/download`
* **Permissões (RBAC):** Solicitante (`requestedById`), `COORDINATOR`
* **Respostas:**
  * `200 OK`: Retorna URL pré-assinada temporária do Amazon S3 para download direto do CSV/PDF sem onerar a RAM da API.
    ```json
    {
      "reportId": "0195a1b2-c3d4-7000-8000-000000000999",
      "downloadUrl": "https://singular-sanquim-reports.s3.sa-east-1.amazonaws.com/...",
      "expiresInSeconds": 300
    }
    ```
  * `409 Conflict`: Relatório ainda está em `PENDING`/`PROCESSING` ou falhou (`FAILED`).
  * `410 Gone`: Relatório expirado (`EXPIRED`) e já removido do bucket S3.
* **Efeitos no Domínio:**
  * Valida `report.isReadyForDownload()` e gera URL assinada temporária via SDK do S3.