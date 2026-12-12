# API REST Schema — Singular

## Padrões Globais da API
- **Base Path:** `/api/v1`
- **Autenticação e Autorização (Cookie `HttpOnly`):** Obrigatória em todas as rotas (exceto `POST /api/v1/auth/login` e `GET /health`), transportada automaticamente via **Cookie `HttpOnly`** contendo o JWT/sessão (o cliente web não lê o token via JavaScript nem precisa enviá-lo manualmente em `Authorization: Bearer`).
  - **Atributo `Secure` por ambiente:** `Secure = True` em **produção** (exige HTTPS); `Secure = False` em **desenvolvimento** (permite tráfego local via HTTP).
  - **Outras flags recomendadas do cookie:** `HttpOnly = True` (sempre, em todos os ambientes) e `SameSite` ajustado conforme o domínio do front-end e da API (`Lax` para mesmo site/subdomínio ou `None` com `Secure = True` para cross-site).
- **Rastreabilidade:** Toda requisição aceita/retorna o cabeçalho `X-Correlation-Id` (UUIDv4) e os erros incluem `correlationId` para suporte técnico (Seção 3.4 e ADR-010).
- **Idempotência:** Operações de escrita e transição de estado (`POST`, `PUT`, `PATCH`, `DELETE`) exigem `X-Idempotency-Key` (UUIDv4) (ADR-009). Retentativa com a mesma chave devolve o resultado original; a mesma chave usada em outra operação responde `422 <BC>_IDEMPOTENCY_KEY_CONFLICT` (ADR-015).
- **Sessão (ADR-012):** O JWT é verificado sem consulta ao banco. Logout apenas expira o cookie; inativação de conta e troca de senha valem a partir do próximo login.
- **Paginação (ADR-020):** Toda listagem usa `page` (default `1`) e `limit` (default `20`, max `100`) e responde `{ "data": [...], "meta": { "page", "limit", "total" } }`. Valores inválidos → `400 VALIDATION_ERROR` com `details` "One or more query parameters failed validation."; `page` além do total → `200` com `data: []`; parâmetros desconhecidos são ignorados. Ordenação padrão: `createdAt` decrescente com o identificador como desempate, salvo indicação do endpoint.
- **Datas (ADR-017):** ISO-8601 em UTC com milissegundos (`2026-12-05T16:00:00.000Z`).
- **Padrão de Erros (RFC 7807 adaptado):**
  - Todo erro retorna os campos `title`, `details`, `code`, `status` e `correlationId` (e `validation[]` quando `status` for `400`).
  - `400 Bad Request`: Falha de validação de schema/payload (`validation[]`).
  - `401 Unauthorized`: Cookie ausente, inválido, expirado ou token JWT inválido.
  - `403 Forbidden`: Perfil (`role`) sem permissão RBAC ou tentativa de acesso a recurso de terceiros (*Ownership*).
  - `404 Not Found`: Recurso não encontrado.
  - `409 Conflict`: Violação de unicidade, transição de estado proibida ou conflito de concorrência otimista (`OptimisticLockError`).
  - `410 Gone`: Recurso expirado ou indisponível no ciclo de vida (ex.: download de relatório expirado).
  - `422 Unprocessable Entity`: Violação de regra de negócio (pré-requisitos, choque de horário, limite de vagas).
  - `500 Internal Server Error` *(parcela menor)*: Falha inesperada na aplicação ou persistência sem exposição de detalhes sensíveis.
  - `502 Bad Gateway` / `503 Service Unavailable` / `504 Gateway Timeout` *(parcela menor)*: Falha temporária, indisponibilidade ou tempo esgotado em dependência/integração externa (ex.: *Object Storage* / S3). Códigos: `BAD_GATEWAY`, `SERVICE_UNAVAILABLE` e `GATEWAY_TIMEOUT`.
- **Catálogo de códigos de erro:** os `code` genéricos são `VALIDATION_ERROR`, `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `FORBIDDEN`, `NOT_FOUND`, `INTERNAL_SERVER_ERROR`, `BAD_GATEWAY`, `SERVICE_UNAVAILABLE` e `GATEWAY_TIMEOUT`. Fora `VALIDATION_ERROR` e `INVALID_CREDENTIALS`, cada genérico é o nome real do status HTTP e só aparece com ele (`503` é sempre `SERVICE_UNAVAILABLE` / "Service unavailable", nunca `INTERNAL_SERVER_ERROR`; ADR-022). Todo `code` de domínio (`ENROLLMENT_*`, `LESSON_*`, `IAM_*` etc.) é **exatamente** o definido nas fábricas `*DomainError` do `01-technical-spec.md`. Os exemplos de cada endpoint não são exaustivos: um endpoint pode devolver qualquer erro da fábrica do seu contexto que se aplique à operação. Não crie códigos novos sem incluí-los primeiro no 01.

```json
{
  "title": "Invalid state transition",
  "details": "Only PENDING enrollments can be activated.",
  "code": "ENROLLMENT_INVALID_STATE_TRANSITION",
  "status": 409,
  "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9012"
}
```

### Exemplo de Resposta `400 Bad Request` (Validação de Schema / Payload)

```json
{
  "title": "Validation failed",
  "details": "One or more fields failed schema validation.",
  "code": "VALIDATION_ERROR",
  "status": 400,
  "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9012",
  "validation": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Exemplo de Resposta `5XX` (Falha Inesperada / Dependência Indisponível — Parcela Menor)

```json
{
  "title": "Internal server error",
  "details": "An unexpected error occurred while processing the request.",
  "code": "INTERNAL_SERVER_ERROR",
  "status": 500,
  "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9012"
}
```

---

## Bounded Context: Enrollments

### 1. Matricular Aluno (Criar Matrícula)
* **Route Path:** `POST /api/v1/enrollments`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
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
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9012",
      "validation": [
        {
          "field": "studentId",
          "message": "Student ID should not be empty"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9012"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para criar matrícula.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to perform this action.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9012"
    }
    ```
  * `404 Not Found`: Aluno, curso ou turma não encontrados.
    ```json
    {
      "title": "Resource not found",
      "details": "The referenced student, course, or classroom group was not found.",
      "code": "ENROLLMENT_RESOURCE_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9012"
    }
    ```
  * `409 Conflict`: Aluno já possui matrícula ativa/pendente para a mesma combinação de turma e período (`sortKey`).
    ```json
    {
      "title": "Enrollment already exists",
      "details": "The student already has an active or pending enrollment for this classroom group and academic term.",
      "code": "ENROLLMENT_DUPLICATE_IN_TERM",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9013"
    }
    ```
  * `422 Unprocessable Entity`: Pré-requisitos não cumpridos, choque de horário entre disciplinas, turma fechada ou ausência de vagas na turma.
    ```json
    {
      "title": "Subjects validation failed",
      "details": "One or more selected subjects failed prerequisite, schedule slot, or credit requirements.",
      "code": "ENROLLMENT_SUBJECTS_VALIDATION_FAILED",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9014"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9015"
    }
    ```
* **Efeitos no Domínio:**
  * Instancia `Enrollment.create()` com identificador `UUIDv7` e status `PENDING`.
  * Valida via Facade de *People Management* se o aluno está `ACTIVE` e via Facade de *Academic Catalog* se o curso/turma estão abertos, com vagas disponíveis e sem conflito de horário.
  * Persiste o evento imutável `EnrollmentCreated` em `enrollment_events` com `actorId`, `correlationId` e `idempotencyKey`.

---

### 2. Ativar Matrícula
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/activate`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** *(Vazio)*
* **Respostas:**
  * `204 No Content`: Matrícula ativada (`ACTIVE`) e vaga reservada na turma.
  * `400 Bad Request`: Parâmetro `enrollmentId` em formato inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload or path parameters have one or more validation errors.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9020",
      "validation": [
        {
          "field": "enrollmentId",
          "message": "Invalid UUIDv7 identifier"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9021"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para ativar matrícula.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to perform this action.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9022"
    }
    ```
  * `404 Not Found`: Matrícula não encontrada.
    ```json
    {
      "title": "Enrollment not found",
      "details": "No enrollment was found with the provided identifier.",
      "code": "ENROLLMENT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9023"
    }
    ```
  * `409 Conflict`: Transição de estado inválida (`ENROLLMENT_INVALID_STATE_TRANSITION`, matrícula não está `PENDING`) ou conflito de concorrência otimista na reserva da vaga (`ENROLLMENT_OPTIMISTIC_LOCK_CONFLICT`).
    ```json
    {
      "title": "Invalid state transition",
      "details": "Only PENDING enrollments can be activated.",
      "code": "ENROLLMENT_INVALID_STATE_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9024"
    }
    ```
  * `422 Unprocessable Entity`: Turma atingiu `maxCapacity` (`availableSeats === 0`) ou está indisponível.
    ```json
    {
      "title": "Classroom or course unavailable",
      "details": "The classroom group has no available seats or is unavailable for enrollment activation.",
      "code": "ENROLLMENT_CLASSROOM_OR_COURSE_UNAVAILABLE",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9025"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Service unavailable",
      "details": "The service is temporarily unable to process the request.",
      "code": "SERVICE_UNAVAILABLE",
      "status": 503,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9026"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `enrollment.activate()` (`PENDING` → `ACTIVE`).
  * Aciona `ClassroomGroup.reserveSeat()` via Facade de *Academic Catalog*, incrementando `enrolledCount` e `version` sob *Optimistic Locking* (ADR-003).
  * Registra o evento `EnrollmentActivated` na trilha de auditoria.

---

### 3. Atualizar Disciplinas da Matrícula
* **Route Path:** `PUT /api/v1/enrollments/:enrollmentId/subjects`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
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
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9030",
      "validation": [
        {
          "field": "subjectIds",
          "message": "At least one subject ID must be provided"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9031"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para alterar disciplinas da matrícula.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to perform this action.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9032"
    }
    ```
  * `404 Not Found`: Matrícula não encontrada.
    ```json
    {
      "title": "Enrollment not found",
      "details": "No enrollment was found with the provided identifier.",
      "code": "ENROLLMENT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9033"
    }
    ```
  * `409 Conflict`: Matrícula em estado que não permite alteração (`LOCKED`, `CANCELED`, `COMPLETED`, `FAILED`).
    ```json
    {
      "title": "Invalid state transition",
      "details": "Subjects cannot be updated for enrollments in a locked or terminal state.",
      "code": "ENROLLMENT_INVALID_STATE_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9034"
    }
    ```
  * `422 Unprocessable Entity`: Choque de horário, disciplina não ofertada na turma, pré-requisito ausente ou violação do mínimo de créditos.
    ```json
    {
      "title": "Subjects validation failed",
      "details": "Updated subjects conflict with schedule slots, prerequisites, or minimum credit rules.",
      "code": "ENROLLMENT_SUBJECTS_VALIDATION_FAILED",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9035"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9036"
    }
    ```
* **Efeitos no Domínio:**
  * Aplica a lista final de disciplinas como um único comando atômico, com uma chave de idempotência.
  * A alteração da matrícula não modifica registros de Attendance. Cada chamada permanece vinculada à aula e ao aluno; ao ministrar uma aula, os alunos com matrícula ACTIVE na turma e disciplina são consultados via EnrollmentsFacade.
---

### 4. Trancar Matrícula
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/lock`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`. O aluno não tranca direto: usa "9. Solicitar Trancamento" (ADR-030). Se a matrícula tiver pedido `PENDING`, ele passa a `APPROVED`.
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "reason": "Motivos pessoais e mudança temporária de cidade."
  }
  ```
* **Respostas:**
  * `204 No Content`: Matrícula trancada (`LOCKED`) com sucesso.
  * `400 Bad Request`: Motivo (`reason`) inválido quando informado. O motivo é opcional.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9040",
      "validation": [
        {
          "field": "reason",
          "message": "Reason should not be empty"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9041"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão (`STUDENT` ou `TEACHER`).
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to lock this enrollment.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9042"
    }
    ```
  * `404 Not Found`: Matrícula não encontrada.
    ```json
    {
      "title": "Enrollment not found",
      "details": "No enrollment was found with the provided identifier.",
      "code": "ENROLLMENT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9043"
    }
    ```
  * `409 Conflict`: Matrícula não está no estado `ACTIVE` ou conflito de versão na liberação de vaga.
    ```json
    {
      "title": "Invalid state transition",
      "details": "Only ACTIVE enrollments can be locked.",
      "code": "ENROLLMENT_INVALID_STATE_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9044"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9045"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `enrollment.lock(reason)` (`ACTIVE` → `LOCKED`).
  * Aciona `ClassroomGroup.releaseSeat()` liberando uma vaga na turma (`enrolledCount - 1`, `version + 1`).
  * Registra `EnrollmentLocked` na auditoria. Se aprovou um pedido pendente, grava também `EnrollmentLockRequestApproved` com a mesma chave do comando.

---

### 5. Reativar Matrícula Trancada
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/reactivate`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** *(Vazio)*
* **Respostas:**
  * `204 No Content`: Matrícula reativada (`ACTIVE`) e vaga reservada novamente.
  * `400 Bad Request`: Parâmetro `enrollmentId` em formato inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The path parameters have one or more validation errors.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9050",
      "validation": [
        {
          "field": "enrollmentId",
          "message": "Invalid UUIDv7 identifier"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9051"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para reativar matrícula.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to perform this action.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9052"
    }
    ```
  * `404 Not Found`: Matrícula não encontrada.
    ```json
    {
      "title": "Enrollment not found",
      "details": "No enrollment was found with the provided identifier.",
      "code": "ENROLLMENT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9053"
    }
    ```
  * `409 Conflict`: Matrícula não está `LOCKED` ou conflito de concorrência otimista.
    ```json
    {
      "title": "Invalid state transition",
      "details": "Only LOCKED enrollments can be reactivated.",
      "code": "ENROLLMENT_INVALID_STATE_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9054"
    }
    ```
  * `422 Unprocessable Entity`: Turma já encerrada (`CLOSED`) ou sem vagas disponíveis.
    ```json
    {
      "title": "Classroom or course unavailable",
      "details": "The classroom group is closed or has no available seats.",
      "code": "ENROLLMENT_CLASSROOM_OR_COURSE_UNAVAILABLE",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9055"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9056"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `enrollment.reactivate()` (`LOCKED` → `ACTIVE`), limpa `statusReason`, reserva vaga na `ClassroomGroup` e emite `EnrollmentActivated`.

---

### 6. Cancelar Matrícula
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/cancel`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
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
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9060",
      "validation": [
        {
          "field": "reason",
          "message": "Reason should not be empty"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9061"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão de `COORDINATOR`.
    ```json
    {
      "title": "Forbidden",
      "details": "Only coordinators can cancel enrollments.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9062"
    }
    ```
  * `404 Not Found`: Matrícula não encontrada.
    ```json
    {
      "title": "Enrollment not found",
      "details": "No enrollment was found with the provided identifier.",
      "code": "ENROLLMENT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9063"
    }
    ```
  * `409 Conflict`: Matrícula já se encontra em estado terminal (`CANCELED`, `COMPLETED`, `FAILED`).
    ```json
    {
      "title": "Invalid state transition",
      "details": "Enrollment is already in a terminal state and cannot be canceled.",
      "code": "ENROLLMENT_INVALID_STATE_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9064"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9065"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `enrollment.cancel(reason)` para estado terminal `CANCELED`.
  * Caso estivesse `ACTIVE`, libera a vaga na `ClassroomGroup` (`releaseSeat()`).
  * Grava `EnrollmentCanceled` na trilha de auditoria.

---

### 7. Encerrar Matrícula (Aprovação ou Reprovação)
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/conclude`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "outcome": "COMPLETED"
  }
  ```
* **Respostas:**
  * `204 No Content`: Matrícula encerrada como `COMPLETED` ou `FAILED`.
  * `400 Bad Request`: Campo `outcome` inválido ou ausente.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9070",
      "validation": [
        {
          "field": "outcome",
          "message": "Outcome must be either COMPLETED or FAILED"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9071"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão de `COORDINATOR`.
    ```json
    {
      "title": "Forbidden",
      "details": "Only coordinators can conclude enrollments.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9072"
    }
    ```
  * `404 Not Found`: Matrícula não encontrada.
    ```json
    {
      "title": "Enrollment not found",
      "details": "No enrollment was found with the provided identifier.",
      "code": "ENROLLMENT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9073"
    }
    ```
  * `409 Conflict`: Matrícula não está `ACTIVE`.
    ```json
    {
      "title": "Invalid state transition",
      "details": "Only ACTIVE enrollments can be concluded.",
      "code": "ENROLLMENT_INVALID_STATE_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9074"
    }
    ```
  * `422 Unprocessable Entity`: Existem aulas `SCHEDULED`, chamadas `PENDING` ou frequência insuficiente para o resultado `COMPLETED`.
    ```json
    {
      "title": "Closure prerequisites not met",
      "details": "There are still SCHEDULED lessons or PENDING attendance records for this enrollment.",
      "code": "ENROLLMENT_CLOSURE_PREREQUISITES_NOT_MET",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9075"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9076"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `enrollment.complete()` ou `enrollment.fail()`, emitindo `EnrollmentCompleted` ou `EnrollmentFailed` e habilitando validação de pré-requisitos futuros.

---

### 8. Consultar Matrículas (Paginada)
* **Route Path:** `GET /api/v1/enrollments`
* **Permissões (RBAC):** `STUDENT` (filtrado automaticamente pelo próprio `memberId`), `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Query Params:** `studentId`, `classroomGroupId`, `status`, `sortKey`, `lockRequestStatus` (`PENDING`, `APPROVED`, `REJECTED`, `CANCELED`), `page` (default `1`), `limit` (default `20`, max `100`)
* **Ordenação:** `createdAt` decrescente, com `enrollmentId` decrescente como desempate. Com `lockRequestStatus`, `lockRequest.requestedAt` decrescente.
* **Pedido de trancamento (ADR-030):** `lockRequest` traz o último pedido do aluno (`null` se nunca pediu). A aba "Trancamentos" da Caixa de Entrada usa `lockRequestStatus=PENDING`. `TEACHER` recebe `lockRequest: null` e `403 FORBIDDEN` se filtrar por `lockRequestStatus`.
* **Aluno em cada item (ADR-029):** `student` traz `memberId`, `fullName`, `email` e `phone` (formato `+55 (19) 9 9999-8888`) via `PeopleManagementFacade.getMemberContacts`; `null` se o membro não for encontrado.
* **Respostas:**
  * `200 OK`: Lista paginada utilizando índice composto `(student_id, sort_key)` / `(classroom_group_id, status)` (SLA < 500 ms).
    ```json
    {
      "data": [
        {
          "enrollmentId": "0195a1b2-c3d4-7000-8000-000000000500",
          "status": "ACTIVE",
          "studentId": "0195a1b2-c3d4-7000-8000-000000000001",
          "student": {
            "memberId": "0195a1b2-c3d4-7000-8000-000000000001",
            "fullName": "Ana Beatriz Souza",
            "email": "ana.souza@email.com",
            "phone": "+55 (19) 9 9999-8888"
          },
          "courseId": "0195a1b2-c3d4-7000-8000-000000000010",
          "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
          "subjectIds": ["0195a1b2-c3d4-7000-8000-000000000101"],
          "sortKey": 1,
          "statusReason": null,
          "lockRequest": {
            "status": "PENDING",
            "reason": "Mudança temporária de cidade por motivo de trabalho.",
            "response": null,
            "requestedAt": "2026-12-07T13:00:00.000Z",
            "decidedAt": null,
            "decidedById": null
          },
          "createdAt": "2026-12-05T14:00:00.000Z",
          "updatedAt": "2026-12-07T13:00:00.000Z"
        }
      ],
      "meta": {
        "page": 1,
        "limit": 20,
        "total": 1
      }
    }
    ```
  * `400 Bad Request`: Parâmetros de paginação ou filtro inválidos.
    ```json
    {
      "title": "Validation failed",
      "details": "One or more query parameters failed validation.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9080",
      "validation": [
        {
          "field": "limit",
          "message": "Limit must not exceed 100"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9081"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para consultar os filtros solicitados.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to access these enrollment records.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9082"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9083"
    }
    ```
* **Efeitos no Domínio:**
  * Operação somente leitura (`ListEnrollmentsService`, 01 Seção 4.1.20); aplica filtro de *Ownership* caso o solicitante seja `STUDENT` (outro `studentId` responde `403 FORBIDDEN`).

---

### 9. Solicitar Trancamento (Aluno)
* **Route Path:** `POST /api/v1/enrollments/:enrollmentId/lock-request`
* **Permissões (RBAC):** `STUDENT` (apenas a própria matrícula). Secretaria e coordenação trancam direto em "4. Trancar Matrícula".
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "reason": "Mudança temporária de cidade por motivo de trabalho."
  }
  ```
* **Respostas:**
  * `200 OK`: Pedido aberto como `PENDING` na própria matrícula (`RequestEnrollmentLockService`, 01 Seção 4.1.23). Replay com a mesma chave devolve `200` com o estado atual.
    ```json
    {
      "enrollmentId": "0195a1b2-c3d4-7000-8000-000000000500",
      "status": "ACTIVE",
      "statusReason": null,
      "lockRequest": {
        "status": "PENDING",
        "reason": "Mudança temporária de cidade por motivo de trabalho.",
        "response": null,
        "requestedAt": "2026-12-07T13:00:00.000Z",
        "decidedAt": null,
        "decidedById": null
      }
    }
    ```
  * `400 Bad Request`: `reason` ausente, vazio ou fora de 3 a 500 caracteres.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90a0",
      "validation": [
        {
          "field": "reason",
          "message": "Reason must have between 3 and 500 characters"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90a1"
    }
    ```
  * `403 Forbidden`: Matrícula de outro aluno, ou perfil diferente de `STUDENT`.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to request a lock for this enrollment.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90a2"
    }
    ```
  * `404 Not Found`: Matrícula não encontrada.
    ```json
    {
      "title": "Enrollment not found",
      "details": "No enrollment was found with the provided identifier.",
      "code": "ENROLLMENT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90a3"
    }
    ```
  * `409 Conflict`: Matrícula fora de `ACTIVE` (`ENROLLMENT_INVALID_STATE_TRANSITION`) ou já existe pedido `PENDING` (`ENROLLMENT_LOCK_REQUEST_ALREADY_PENDING`).
    ```json
    {
      "title": "Lock request already pending",
      "details": "This enrollment already has a pending lock request.",
      "code": "ENROLLMENT_LOCK_REQUEST_ALREADY_PENDING",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90a4"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90a6"
    }
    ```
* **Efeitos no Domínio:**
  * Preenche as colunas `lock_request_*` da matrícula (`PENDING`, motivo, data) e grava `EnrollmentLockRequested` em `enrollment_events`. Pedido anterior terminal é substituído.
  * Não altera o estado da matrícula nem a vaga da turma.

---

### 10. Desistir do Pedido de Trancamento (Aluno)
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/lock-request/cancel`
* **Permissões (RBAC):** `STUDENT` (apenas a própria matrícula)
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** nenhum.
* **Respostas:**
  * `200 OK`: Pedido `CANCELED` (`CancelEnrollmentLockRequestService`, 01 Seção 4.1.24). Replay com a mesma chave devolve a mesma resposta.
    ```json
    {
      "enrollmentId": "0195a1b2-c3d4-7000-8000-000000000500",
      "status": "ACTIVE",
      "statusReason": null,
      "lockRequest": {
        "status": "CANCELED",
        "reason": "Mudança temporária de cidade por motivo de trabalho.",
        "response": null,
        "requestedAt": "2026-12-07T13:00:00.000Z",
        "decidedAt": "2026-12-07T15:00:00.000Z",
        "decidedById": "0195a1b2-c3d4-7000-8000-000000000001"
      }
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90b1"
    }
    ```
  * `403 Forbidden`: Matrícula de outro aluno, ou perfil diferente de `STUDENT`.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to cancel this lock request.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90b2"
    }
    ```
  * `404 Not Found`: Matrícula não encontrada.
    ```json
    {
      "title": "Enrollment not found",
      "details": "No enrollment was found with the provided identifier.",
      "code": "ENROLLMENT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90b3"
    }
    ```
  * `409 Conflict`: Não há pedido `PENDING` (nunca houve, já foi decidido ou já foi cancelado).
    ```json
    {
      "title": "Lock request not pending",
      "details": "This enrollment has no pending lock request.",
      "code": "ENROLLMENT_LOCK_REQUEST_NOT_PENDING",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90b4"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90b6"
    }
    ```
* **Efeitos no Domínio:**
  * Pedido `PENDING` → `CANCELED` (`decidedById` = o próprio aluno); grava `EnrollmentLockRequestCanceled`. A matrícula continua `ACTIVE` e o aluno pode pedir de novo.

---

### 11. Aprovar Pedido de Trancamento
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/lock-request/approve`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** `response` opcional (3 a 500 caracteres quando enviado).
  ```json
  {
    "response": "Pedido aprovado conforme regimento."
  }
  ```
* **Respostas:**
  * `200 OK`: Pedido `APPROVED` (`ApproveEnrollmentLockRequestService`, 01 Seção 4.1.25). Replay com a mesma chave devolve a mesma resposta.
    ```json
    {
      "enrollmentId": "0195a1b2-c3d4-7000-8000-000000000500",
      "status": "LOCKED",
      "statusReason": "Mudança temporária de cidade por motivo de trabalho.",
      "lockRequest": {
        "status": "APPROVED",
        "reason": "Mudança temporária de cidade por motivo de trabalho.",
        "response": "Pedido aprovado conforme regimento.",
        "requestedAt": "2026-12-07T13:00:00.000Z",
        "decidedAt": "2026-12-08T10:00:00.000Z",
        "decidedById": "0195a1b2-c3d4-7000-8000-000000000030"
      }
    }
    ```
  * `400 Bad Request`: `response` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90c0",
      "validation": [
        {
          "field": "response",
          "message": "Response must have between 3 and 500 characters"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90c1"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão (`STUDENT` ou `TEACHER`).
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to decide lock requests.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90c2"
    }
    ```
  * `404 Not Found`: Matrícula não encontrada.
    ```json
    {
      "title": "Enrollment not found",
      "details": "No enrollment was found with the provided identifier.",
      "code": "ENROLLMENT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90c3"
    }
    ```
  * `409 Conflict`: Não há pedido `PENDING` (`ENROLLMENT_LOCK_REQUEST_NOT_PENDING`), ou conflito de versão na vaga (`ENROLLMENT_OPTIMISTIC_LOCK_CONFLICT`).
    ```json
    {
      "title": "Lock request not pending",
      "details": "This enrollment has no pending lock request.",
      "code": "ENROLLMENT_LOCK_REQUEST_NOT_PENDING",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90c4"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90c6"
    }
    ```
* **Efeitos no Domínio:**
  * Na mesma transação: pedido `PENDING` → `APPROVED`, matrícula `ACTIVE` → `LOCKED` com `statusReason` = motivo do pedido e `ClassroomGroup.releaseSeat()` (`enrolledCount - 1`, `version + 1`).
  * Grava `EnrollmentLockRequestApproved` e `EnrollmentLocked` em `enrollment_events`.

---

### 12. Reprovar Pedido de Trancamento
* **Route Path:** `PATCH /api/v1/enrollments/:enrollmentId/lock-request/reject`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** `response` obrigatório (3 a 500 caracteres).
  ```json
  {
    "response": "Documentação comprobatória ausente."
  }
  ```
* **Respostas:**
  * `200 OK`: Pedido `REJECTED` (`RejectEnrollmentLockRequestService`, 01 Seção 4.1.26). Replay com a mesma chave devolve a mesma resposta.
    ```json
    {
      "enrollmentId": "0195a1b2-c3d4-7000-8000-000000000500",
      "status": "ACTIVE",
      "statusReason": null,
      "lockRequest": {
        "status": "REJECTED",
        "reason": "Mudança temporária de cidade por motivo de trabalho.",
        "response": "Documentação comprobatória ausente.",
        "requestedAt": "2026-12-07T13:00:00.000Z",
        "decidedAt": "2026-12-08T10:00:00.000Z",
        "decidedById": "0195a1b2-c3d4-7000-8000-000000000030"
      }
    }
    ```
  * `400 Bad Request`: `response` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90d0",
      "validation": [
        {
          "field": "response",
          "message": "Response must have between 3 and 500 characters"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90d1"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão (`STUDENT` ou `TEACHER`).
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to decide lock requests.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90d2"
    }
    ```
  * `404 Not Found`: Matrícula não encontrada.
    ```json
    {
      "title": "Enrollment not found",
      "details": "No enrollment was found with the provided identifier.",
      "code": "ENROLLMENT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90d3"
    }
    ```
  * `409 Conflict`: Não há pedido `PENDING`.
    ```json
    {
      "title": "Lock request not pending",
      "details": "This enrollment has no pending lock request.",
      "code": "ENROLLMENT_LOCK_REQUEST_NOT_PENDING",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90d4"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c90d6"
    }
    ```
* **Efeitos no Domínio:**
  * Pedido `PENDING` → `REJECTED` com o parecer; grava `EnrollmentLockRequestRejected`. A matrícula e a vaga não mudam.

---

## Bounded Context: Lessons

### 1. Agendar Aula
* **Route Path:** `POST /api/v1/lessons`
* **Permissões (RBAC):** `TEACHER`, `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
    "subjectId": "0195a1b2-c3d4-7000-8000-000000000101",
    "courseName": "Engenharia",
    "subjectName": "Algoritmos",
    "academicTerm": "2026.1",
    "sortKey": 1,
    "memberId": "0195a1b2-c3d4-7000-8000-000000000005",
    "content": "Introdução a Algoritmos e Estruturas de Dados",
    "scheduledFor": "2026-12-07",
    "startTime": "08:00",
    "endTime": "09:40",
    "lessonDurationMinutes": 100,
    "room": "Laboratório 9"
  }
  ```
* **Sala (ADR-031):** `room` é opcional (até 60 caracteres após `trim`; vazio vira `null`) e pertence à aula, não à oferta da turma.
* **Respostas:**
  * `201 Created`: Aula agendada com status `SCHEDULED`.
    ```json
    {
      "lessonId": "0195a1b2-c3d4-7000-8000-000000000300",
      "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
      "subjectId": "0195a1b2-c3d4-7000-8000-000000000101",
      "memberId": "0195a1b2-c3d4-7000-8000-000000000005",
      "status": "SCHEDULED",
      "content": "Introdução a Algoritmos e Estruturas de Dados",
      "scheduledFor": "2026-12-07",
      "startTime": "08:00",
      "endTime": "09:40",
      "lessonDurationMinutes": 100,
      "room": "Laboratório 9",
      "fileIds": [],
      "createdAt": "2026-12-05T14:30:00.000Z",
      "updatedAt": "2026-12-05T14:30:00.000Z"
    }
    ```
  * `400 Bad Request`: Dados inválidos (`endTime <= startTime`, duração inconsistente com o intervalo `endTime - startTime` ou data mal formatada).
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9100",
      "validation": [
        {
          "field": "endTime",
          "message": "End time must be later than start time"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9101"
    }
    ```
  * `403 Forbidden`: Professor tentando agendar aula para turma/disciplina à qual não está alocado.
    ```json
    {
      "title": "Forbidden",
      "details": "You are not assigned to this classroom group and subject.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9102"
    }
    ```
  * `404 Not Found`: Turma, disciplina ou docente não encontrado.
    ```json
    {
      "title": "Lesson resource not found",
      "details": "The referenced lesson or classroom offering was not found.",
      "code": "LESSON_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9103"
    }
    ```
  * `409 Conflict`: Choque de horário no mesmo dia/intervalo para a turma (`classroomGroupId`) ou para o docente (`memberId`).
    ```json
    {
      "title": "Schedule conflict",
      "details": "There is already a scheduled lesson overlapping this time interval for the classroom or teacher.",
      "code": "LESSON_SCHEDULE_CONFLICT",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9104"
    }
    ```
  * `422 Unprocessable Entity`: Data/horário fora do expediente escolar (seg–sex 07h00–17h00, sáb 07h00–14h00, domingos proibidos).
    ```json
    {
      "title": "Outside operating hours",
      "details": "The scheduled date or time is outside school operating hours.",
      "code": "LESSON_OUTSIDE_OPERATING_HOURS",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9105"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9106"
    }
    ```
* **Efeitos no Domínio:**
  * Cria entidade `Lesson` com identificador `UUIDv7` e status inicial `SCHEDULED`.

---

### 2. Atualizar Plano de Aula
* **Route Path:** `PUT /api/v1/lessons/:lessonId`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "content": "Introdução a Algoritmos, Complexidade e Fluxogramas",
    "scheduledFor": "2026-12-07",
    "startTime": "10:00",
    "endTime": "11:40",
    "lessonDurationMinutes": 100,
    "room": "Sala 12"
  }
  ```
* **Sala (ADR-031):** `room` pode ser trocada enquanto a aula estiver `SCHEDULED`; `null` limpa a sala. Campo ausente mantém o valor atual.
* **Respostas:**
  * `204 No Content`: Dados da aula planejada atualizados.
  * `400 Bad Request`: Payload ou `lessonId` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9110",
      "validation": [
        {
          "field": "lessonDurationMinutes",
          "message": "Duration must be a positive integer"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9111"
    }
    ```
  * `403 Forbidden`: Professor não titular da aula tentando alterá-la.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to update this lesson.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9112"
    }
    ```
  * `404 Not Found`: Aula não encontrada.
    ```json
    {
      "title": "Lesson not found",
      "details": "No lesson was found with the provided identifier.",
      "code": "LESSON_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9113"
    }
    ```
  * `409 Conflict`: Aula não está mais em `SCHEDULED` (`TAUGHT` ou `CANCELED` são imutáveis) ou novo horário gera conflito.
    ```json
    {
      "title": "Invalid state transition",
      "details": "Only SCHEDULED lessons can be updated.",
      "code": "LESSON_INVALID_STATE_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9114"
    }
    ```
  * `422 Unprocessable Entity`: Novo horário fora da janela operacional do colégio.
    ```json
    {
      "title": "Outside operating hours",
      "details": "The updated schedule is outside school operating hours.",
      "code": "LESSON_OUTSIDE_OPERATING_HOURS",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9115"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9116"
    }
    ```
* **Efeitos no Domínio:**
  * Atualiza os atributos de planejamento da `Lesson` e renova `updatedAt`.

---

### 3. Anexar Material de Apoio na Aula
* **Route Path:** `POST /api/v1/lessons/:lessonId/files`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "fileId": "0195a1b2-c3d4-7000-8000-000000000901"
  }
  ```
* **Respostas:**
  * `204 No Content`: Arquivo vinculado aos materiais da aula (`fileIds`).
  * `400 Bad Request`: `fileId` ou `lessonId` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9120",
      "validation": [
        {
          "field": "fileId",
          "message": "File ID must be a valid UUID"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9121"
    }
    ```
  * `403 Forbidden`: Usuário sem permissão para anexar arquivos nesta aula.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to attach materials to this lesson.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9122"
    }
    ```
  * `404 Not Found`: Aula não encontrada.
    ```json
    {
      "title": "Lesson material not found",
      "details": "The lesson or referenced file material was not found.",
      "code": "LESSON_MATERIAL_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9123"
    }
    ```
  * `404 Not Found`: Reserva de upload inexistente ou já apagada pelo job de limpeza (o frontend pede uma reserva nova e reenvia o arquivo).
    ```json
    {
      "title": "File upload not found",
      "details": "The file upload reservation was not found. Request a new upload and send the file again.",
      "code": "FILE_UPLOAD_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9126"
    }
    ```
  * `409 Conflict`: Reserva já usada em outro anexo ou já liberada.
    ```json
    {
      "title": "File upload already used",
      "details": "This file upload has already been attached or released.",
      "code": "FILE_UPLOAD_ALREADY_USED",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9127"
    }
    ```
  * `410 Gone`: A reserva venceu sem o arquivo chegar ao S3. O corpo traz em `newUpload` uma reserva nova já criada; o frontend envia o arquivo direto ao S3 com ela e repete esta chamada com o novo `fileId`.
    ```json
    {
      "title": "File upload expired",
      "details": "The upload reservation expired before the file was sent. Use newUpload to send the file again.",
      "code": "FILE_UPLOAD_EXPIRED",
      "status": 410,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9128",
      "newUpload": {
        "fileId": "0195a1b2-c3d4-7000-8000-000000000902",
        "upload": {
          "url": "https://singular-files.s3.sa-east-1.amazonaws.com/",
          "fields": { "key": "files/0195a1b2-c3d4-7000-8000-000000000902", "Content-Type": "application/pdf", "Policy": "<base64>", "X-Amz-Signature": "<assinatura>" },
          "expiresAt": "2026-03-10T14:35:00.000Z"
        },
        "expiresAt": "2026-03-10T14:35:00.000Z"
      }
    }
    ```
  * `422 Unprocessable Entity`: Arquivo ainda não está no S3 (`FILE_UPLOAD_NOT_UPLOADED`), tipo ou tamanho diferente do permitido (`FILE_UPLOAD_INVALID_CONTENT`) ou reserva de outra finalidade (`FILE_UPLOAD_PURPOSE_MISMATCH`).
    ```json
    {
      "title": "File not uploaded",
      "details": "The file has not been uploaded to storage yet. Finish the upload and try again.",
      "code": "FILE_UPLOAD_NOT_UPLOADED",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9129"
    }
    ```
  * `409 Conflict`: Aula cancelada (`CANCELED`) não aceita anexos ou o arquivo já está vinculado à aula.
    ```json
    {
      "title": "Invalid state transition",
      "details": "Materials cannot be attached to a CANCELED lesson or the file is already attached.",
      "code": "LESSON_INVALID_STATE_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9124"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade do *Object Storage*.
    ```json
    {
      "title": "Bad gateway",
      "details": "Failed to communicate with the object storage service.",
      "code": "BAD_GATEWAY",
      "status": 502,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9125"
    }
    ```
* **Fluxo do upload (ADR-025):** na tela da aula, o frontend reserva o `fileId` em `POST /api/v1/files/upload-requests` com `purpose = LESSON_MATERIAL`, envia o arquivo **direto** ao S3 e chama esta rota. Não existe listagem de arquivos para escolher.
* **Efeitos no Domínio:**
  * Na mesma transação: `FileUploadFacade.consumeUpload` (confere dono, validade e o objeto no S3 e marca `ATTACHED`) e `lesson.addFile(fileId)`, disponibilizando o download via URL pré-assinada para os alunos ativos da turma.

---

### 4. Remover Material de Apoio da Aula
* **Route Path:** `DELETE /api/v1/lessons/:lessonId/files/:fileId`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Respostas:**
  * `204 No Content`: Referência do arquivo removida da aula.
  * `400 Bad Request`: Parâmetros de rota inválidos.
    ```json
    {
      "title": "Validation failed",
      "details": "The path parameters have one or more validation errors.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9130",
      "validation": [
        {
          "field": "fileId",
          "message": "Invalid file identifier format"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9131"
    }
    ```
  * `403 Forbidden`: Usuário sem permissão para remover arquivo desta aula.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to remove materials from this lesson.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9132"
    }
    ```
  * `404 Not Found`: Aula ou `fileId` não encontrado na lista de anexos.
    ```json
    {
      "title": "Lesson material not found",
      "details": "The specified file was not found attached to this lesson.",
      "code": "LESSON_MATERIAL_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9133"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9134"
    }
    ```
* **Efeitos no Domínio:**
  * Na mesma transação: `lesson.removeFile(fileId)` e `FileUploadFacade.releaseFile` (`RELEASED`). O job de limpeza apaga o objeto no S3 em seguida.

---

### 5. Definir Aula como Ministrada
* **Route Path:** `PATCH /api/v1/lessons/:lessonId/teach`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "content": "Conteúdo ministrado: Estruturas condicionais e exercícios práticos em sala."
  }
  ```
* **Respostas:**
  * `204 No Content`: Aula marcada como ministrada (`TAUGHT`) e lista de chamada habilitada.
  * `400 Bad Request`: Conteúdo ministrado (`content`) vazio ou `lessonId` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9140",
      "validation": [
        {
          "field": "content",
          "message": "Taught lesson content should not be empty"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9141"
    }
    ```
  * `403 Forbidden`: Usuário sem permissão para marcar esta aula como ministrada.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to mark this lesson as taught.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9142"
    }
    ```
  * `404 Not Found`: Aula não encontrada.
    ```json
    {
      "title": "Lesson not found",
      "details": "No lesson was found with the provided identifier.",
      "code": "LESSON_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9143"
    }
    ```
  * `409 Conflict`: Aula não está em `SCHEDULED`.
    ```json
    {
      "title": "Invalid state transition",
      "details": "Only SCHEDULED lessons can be marked as TAUGHT.",
      "code": "LESSON_INVALID_STATE_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9144"
    }
    ```
  * `422 Unprocessable Entity`: Tentativa de marcar como ministrada uma aula agendada para data futura.
    ```json
    {
      "title": "Future lesson cannot be taught",
      "details": "A lesson scheduled for a future date cannot be marked as TAUGHT.",
      "code": "LESSON_FUTURE_LESSON_CANNOT_BE_TAUGHT",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9145"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9146"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `lesson.teach(content)` (`SCHEDULED` → `TAUGHT`).
  * Aciona via Facade o contexto de *Attendance Tracking* para criar registros `Attendance` (`PENDING`) para todos os alunos com matrícula `ACTIVE` na turma e disciplina.

---

### 6. Cancelar Aula
* **Route Path:** `PATCH /api/v1/lessons/:lessonId/cancel`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "reason": "Suspensão por atividade institucional extraordinária."
  }
  ```
* **Respostas:**
  * `204 No Content`: Aula cancelada (`CANCELED`) com sucesso.
  * `400 Bad Request`: Motivo (`reason`) ausente ou inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9150",
      "validation": [
        {
          "field": "reason",
          "message": "Reason should not be empty"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9151"
    }
    ```
  * `403 Forbidden`: Usuário sem permissão para cancelar esta aula.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to cancel this lesson.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9152"
    }
    ```
  * `404 Not Found`: Aula não encontrada.
    ```json
    {
      "title": "Lesson not found",
      "details": "No lesson was found with the provided identifier.",
      "code": "LESSON_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9153"
    }
    ```
  * `409 Conflict`: Aula já está `TAUGHT` ou `CANCELED`.
    ```json
    {
      "title": "Invalid state transition",
      "details": "Lessons that are already TAUGHT or CANCELED cannot be canceled.",
      "code": "LESSON_INVALID_STATE_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9154"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9155"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `lesson.cancel(reason)` (`SCHEDULED` → `CANCELED`), liberando o horário na grade e evitando geração de pendência de chamada.

---

### 7. Consultar Aulas (Cronograma e Histórico)
* **Route Path:** `GET /api/v1/lessons`
* **Permissões (RBAC):** `STUDENT`, `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Query Params:** `classroomGroupId`, `subjectId`, `memberId`, `status`, `startDate`, `endDate`, `page` (default `1`), `limit` (default `20`, max `100`)
* **Respostas:**
  * `200 OK`: Lista paginada de aulas e detalhes de plano/conteúdo conforme perfil de acesso.
    ```json
    {
      "data": [
        {
          "lessonId": "0195a1b2-c3d4-7000-8000-000000000300",
          "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
          "subjectId": "0195a1b2-c3d4-7000-8000-000000000101",
          "memberId": "0195a1b2-c3d4-7000-8000-000000000005",
          "status": "TAUGHT",
          "content": "Conteúdo ministrado: Estruturas condicionais e exercícios práticos em sala.",
          "scheduledFor": "2026-12-07",
          "startTime": "08:00",
          "endTime": "09:40",
          "lessonDurationMinutes": 100,
          "room": "Laboratório 9",
          "fileIds": ["0195a1b2-c3d4-7000-8000-000000000901"],
          "createdAt": "2026-12-05T14:30:00.000Z",
          "updatedAt": "2026-12-07T09:45:00.000Z"
        }
      ],
      "meta": {
        "page": 1,
        "limit": 20,
        "total": 1
      }
    }
    ```
  * `400 Bad Request`: Parâmetros de consulta inválidos.
    ```json
    {
      "title": "Validation failed",
      "details": "One or more query parameters failed validation.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9160",
      "validation": [
        {
          "field": "startDate",
          "message": "Start date must be a valid ISO date (YYYY-MM-DD)"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9161"
    }
    ```
  * `403 Forbidden`: Tentativa de consultar aulas fora do escopo permitido para o perfil.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to access these lessons.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9162"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9163"
    }
    ```
* **Efeitos no Domínio:**
  * Operação somente leitura; retorna aulas em todos os estados e aplica `status` quando informado.
  * Para `STUDENT`, exige `classroomGroupId` e `subjectId` e restringe às disciplinas com matrícula `ACTIVE`; para `TEACHER`, restringe ao próprio `memberId` e valida a turma/disciplina via `AcademicCatalogFacade.validateTeacherScope`.
  * Resolve `courseName`, `subjectName`, `academicTerm` e `sortKey` em lote via `AcademicCatalogFacade`; valores nulos indicam referência acadêmica ausente. IDs permanecem na resposta para integração, mas não devem ser exibidos na interface.

### 8. Remover Aula
* **Route Path:** `DELETE /api/v1/lessons/:lessonId/remove`
* **Permissões (RBAC):** `TEACHER` (titular), `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Respostas:**
  * `204 No Content`: Aula removida (`deleted_at` = `NOW()`) com sucesso.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9150",
      "validation": [
        {
          "field": "reason",
          "message": "Reason should not be empty"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9151"
    }
    ```
  * `403 Forbidden`: Usuário sem permissão para remover esta aula.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to remove this lesson.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9152"
    }
    ```
  * `404 Not Found`: Aula não encontrada.
    ```json
    {
      "title": "Lesson not found",
      "details": "No lesson was found with the provided identifier.",
      "code": "LESSON_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9153"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9155"
    }
    ```
* **Efeitos no Domínio:**
  * A aula agora tem o timestamp em `deleted_at` de quando foi removida, e agora ela para de ser exibida na listagem de aulas.


### 9. Consultar Detalhes da Aula (com Materiais)
* **Route Path:** `GET /api/v1/lessons/:lessonId`
* **Permissões (RBAC):** `STUDENT` (com matrícula `ACTIVE` na turma da aula), `TEACHER` (titular da aula), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Uso:** tela "Materiais Didáticos" e detalhe da aula no cronograma (ADR-031). Cada chamada gera URLs novas; o frontend não guarda a URL depois que ela vence.
* **Respostas:**
  * `200 OK`: Dados da aula e um item por arquivo anexado em `materials`, na ordem de `fileIds` (`GetLessonDetailsService`, 01 Seção 4.2.11). `downloadUrl` é uma URL pré-assinada de leitura válida por 15 minutos (`expiresAt`). Aula sem anexos devolve `materials: []`.
    ```json
    {
      "lessonId": "0195a1b2-c3d4-7000-8000-000000000300",
      "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
      "subjectId": "0195a1b2-c3d4-7000-8000-000000000101",
      "memberId": "0195a1b2-c3d4-7000-8000-000000000005",
      "status": "TAUGHT",
      "content": "Conteúdo ministrado: Estruturas condicionais e exercícios práticos em sala.",
      "scheduledFor": "2026-12-07",
      "startTime": "08:00",
      "endTime": "09:40",
      "lessonDurationMinutes": 100,
      "room": "Laboratório 9",
      "fileIds": ["0195a1b2-c3d4-7000-8000-000000000901", "0195a1b2-c3d4-7000-8000-000000000903"],
      "materials": [
        {
          "fileId": "0195a1b2-c3d4-7000-8000-000000000901",
          "fileName": "lista-exercicios-condicionais.pdf",
          "contentType": "application/pdf",
          "sizeBytes": 482113,
          "downloadUrl": "https://s3.sa-east-1.amazonaws.com/singular-files/files/0195a1b2-c3d4-7000-8000-000000000901?X-Amz-Signature=...",
          "expiresAt": "2026-12-07T10:15:00.000Z"
        },
        {
          "fileId": "0195a1b2-c3d4-7000-8000-000000000903",
          "fileName": "slides-aula-3.pptx",
          "contentType": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          "sizeBytes": 2310455,
          "downloadUrl": "https://s3.sa-east-1.amazonaws.com/singular-files/files/0195a1b2-c3d4-7000-8000-000000000903?X-Amz-Signature=...",
          "expiresAt": "2026-12-07T10:15:00.000Z"
        }
      ],
      "createdAt": "2026-12-05T14:30:00.000Z",
      "updatedAt": "2026-12-07T09:45:00.000Z"
    }
    ```
  * `400 Bad Request`: `lessonId` fora do formato UUID.
    ```json
    {
      "title": "Validation failed",
      "details": "One or more path parameters failed validation.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c91a0",
      "validation": [
        {
          "field": "lessonId",
          "message": "lessonId must be a valid UUID"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c91a1"
    }
    ```
  * `403 Forbidden`: Aluno sem matrícula `ACTIVE` na turma da aula, ou professor que não é o titular.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to view this lesson.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c91a2"
    }
    ```
  * `404 Not Found`: Aula inexistente ou removida (`deleted_at` preenchido).
    ```json
    {
      "title": "Lesson not found",
      "details": "No lesson was found with the provided identifier.",
      "code": "LESSON_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c91a3"
    }
    ```
  * `503 Service Unavailable`: S3 indisponível ao gerar as URLs (`DependencyUnavailableError`); a resposta não sai sem as URLs.
    ```json
    {
      "title": "Service unavailable",
      "details": "A required dependency is temporarily unavailable.",
      "code": "SERVICE_UNAVAILABLE",
      "status": 503,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c91a4"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c91a6"
    }
    ```
* **Efeitos no Domínio:**
  * Somente leitura. Lê nome, tipo e tamanho dos arquivos em `FileUploadFacade.findAttachedFiles` e gera as URLs em `ObjectStorageFacade.createDownloadUrl` (900 segundos). As URLs não vão para o log (`IT-SEC-03`).

---

## Bounded Context: Attendance Tracking

### 1. Registrar Frequência da Aula (Chamada)
* **Route Path:** `POST /api/v1/lessons/:lessonId/attendances`
* **Permissões (RBAC):** `TEACHER` (titular da aula), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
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
  * `400 Bad Request`: Lista de registros vazia ou status inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9200",
      "validation": [
        {
          "field": "records",
          "message": "Records array must contain at least one item"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9201"
    }
    ```
  * `403 Forbidden`: Usuário sem permissão para lançar frequência desta aula.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to record attendance for this lesson.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9202"
    }
    ```
  * `404 Not Found`: Aula ou registro de frequência não encontrado.
    ```json
    {
      "title": "Attendance not found",
      "details": "The target lesson or attendance record was not found.",
      "code": "ATTENDANCE_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9203"
    }
    ```
  * `409 Conflict`: Aula ainda não foi marcada como `TAUGHT` ou registros já foram lançados/incompatíveis.
    ```json
    {
      "title": "Lesson not taught",
      "details": "Attendance can only be recorded for lessons marked as TAUGHT.",
      "code": "ATTENDANCE_LESSON_NOT_TAUGHT",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9204"
    }
    ```
  * `422 Unprocessable Entity`: Fora do prazo regimental de lançamento de chamada ou aluno sem matrícula `ACTIVE` na turma.
    ```json
    {
      "title": "Attendance deadline exceeded",
      "details": "The allowed window for recording attendance has expired.",
      "code": "ATTENDANCE_DEADLINE_EXCEEDED",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9205"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9206"
    }
    ```
* **Efeitos no Domínio:**
  * Transita os registros de `Attendance` de `PENDING` para `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE` (`markAsPresent()`, `markAsAbsent()`, `markAsPartialAbsence()`).
  * Recalcula percentual de frequência e grava eventos imutáveis em `attendance_events`.

---

### 2. Retificar Registro de Frequência
* **Route Path:** `PATCH /api/v1/attendances/:attendanceId`
* **Permissões (RBAC):** `TEACHER` (dentro do prazo regimental), `COORDINATOR` (inclusive fora do prazo)
* **Headers:**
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
  * `400 Bad Request`: Status ou motivo de retificação inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9210",
      "validation": [
        {
          "field": "reason",
          "message": "Reason should not be empty"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9211"
    }
    ```
  * `403 Forbidden`: Usuário sem permissão para retificar este registro.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to rectify this attendance record.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9212"
    }
    ```
  * `404 Not Found`: Registro de frequência não encontrado.
    ```json
    {
      "title": "Attendance not found",
      "details": "No attendance record was found with the provided identifier.",
      "code": "ATTENDANCE_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9213"
    }
    ```
  * `409 Conflict`: Frequência já está no estado terminal `EXCUSED_ABSENCE` ou possui justificativa `PENDING` em análise.
    ```json
    {
      "title": "Pending justification exists",
      "details": "Attendance cannot be rectified while an absence justification is PENDING review.",
      "code": "ATTENDANCE_PENDING_JUSTIFICATION_EXISTS",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9214"
    }
    ```
  * `422 Unprocessable Entity`: Prazo regimental expirado para perfil `TEACHER`.
    ```json
    {
      "title": "Attendance deadline exceeded",
      "details": "The deadline for rectifying attendance has expired for this role.",
      "code": "ATTENDANCE_DEADLINE_EXCEEDED",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9215"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9216"
    }
    ```
* **Efeitos no Domínio:**
  * Atualiza o status da `Attendance`, recalcula o índice de presença do aluno e registra trilha imutável em `attendance_events`.

---

### 3. Solicitar Justificativa de Falta
* **Route Path:** `POST /api/v1/attendances/:attendanceId/justifications`
* **Documento comprobatório (ADR-025):** opcional. Quando houver, o frontend reserva o `fileId` em `POST /api/v1/files/upload-requests` com `purpose = ABSENCE_JUSTIFICATION`, envia o arquivo direto ao S3 e manda o `fileId` aqui. O service consome a reserva na mesma transação da justificativa, com os mesmos erros de arquivo de "Anexar Material de Apoio na Aula" (`404 FILE_UPLOAD_NOT_FOUND`, `409 FILE_UPLOAD_ALREADY_USED`, `410 FILE_UPLOAD_EXPIRED` com `newUpload`, `422 FILE_UPLOAD_NOT_UPLOADED`, `422 FILE_UPLOAD_INVALID_CONTENT`, `422 FILE_UPLOAD_PURPOSE_MISMATCH`).
* **Permissões (RBAC):** `STUDENT` (própria falta), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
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
  * `400 Bad Request`: Motivo ausente ou identificador inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9220",
      "validation": [
        {
          "field": "reason",
          "message": "Justification reason should not be empty"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9221"
    }
    ```
  * `403 Forbidden`: Aluno tentando justificar falta de outro estudante.
    ```json
    {
      "title": "Forbidden",
      "details": "You can only submit absence justifications for your own attendance records.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9222"
    }
    ```
  * `404 Not Found`: Registro de frequência ou documento comprobatório (`fileId`) não encontrado.
    ```json
    {
      "title": "Attendance not found",
      "details": "No attendance record or referenced file was found with the provided identifier.",
      "code": "ATTENDANCE_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9223"
    }
    ```
  * `409 Conflict`: Já existe justificativa `PENDING` ou `APPROVED` para esta frequência, ou status atual não é `ABSENT`/`PARTIAL_ABSENCE`.
    ```json
    {
      "title": "Pending justification exists",
      "details": "A justification already exists or the attendance status is not eligible for justification.",
      "code": "ATTENDANCE_PENDING_JUSTIFICATION_EXISTS",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9224"
    }
    ```
  * `422 Unprocessable Entity`: Prazo limite de entrega de justificativa expirado.
    ```json
    {
      "title": "Attendance deadline exceeded",
      "details": "The deadline for submitting an absence justification has expired.",
      "code": "ATTENDANCE_DEADLINE_EXCEEDED",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9225"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9226"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `attendance.justifyAbsent(input)`, criando a entidade `AbsenceJustification` em `PENDING`.

---

### 4. Aprovar Justificativa de Falta
* **Route Path:** `PATCH /api/v1/absence-justifications/:absenceJustificationId/approve`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "response": "Atestado médico válido conferido pela secretaria. Falta abonada."
  }
  ```
* **Respostas:**
  * `204 No Content`: Justificativa aprovada (`APPROVED`) e falta convertida para `EXCUSED_ABSENCE`.
  * `400 Bad Request`: Payload ou identificador inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9230",
      "validation": [
        {
          "field": "absenceJustificationId",
          "message": "Invalid justification identifier"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9231"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para aprovar justificativa.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to approve absence justifications.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9232"
    }
    ```
  * `404 Not Found`: Justificativa de falta não encontrada.
    ```json
    {
      "title": "Absence justification not found",
      "details": "No absence justification was found with the provided identifier.",
      "code": "ABSENCE_JUSTIFICATION_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9233"
    }
    ```
  * `409 Conflict`: Justificativa já analisada (`APPROVED` ou `REJECTED`).
    ```json
    {
      "title": "Absence justification already decided",
      "details": "This absence justification has already been approved or rejected.",
      "code": "ABSENCE_JUSTIFICATION_ALREADY_DECIDED",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9234"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9235"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `justification.approve(response)` e `attendance.markAsExcusedAbsence()` na mesma transação atômica.
  * Recalcula percentual de frequência do aluno e registra auditoria imutável.

---

### 5. Reprovar Justificativa de Falta
* **Route Path:** `PATCH /api/v1/absence-justifications/:absenceJustificationId/reject`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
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
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9240",
      "validation": [
        {
          "field": "response",
          "message": "Response is required when rejecting a justification"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9241"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para reprovar justificativa.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to reject absence justifications.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9242"
    }
    ```
  * `404 Not Found`: Justificativa de falta não encontrada.
    ```json
    {
      "title": "Absence justification not found",
      "details": "No absence justification was found with the provided identifier.",
      "code": "ABSENCE_JUSTIFICATION_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9243"
    }
    ```
  * `409 Conflict`: Justificativa já analisada (`APPROVED` ou `REJECTED`).
    ```json
    {
      "title": "Absence justification already decided",
      "details": "This absence justification has already been approved or rejected.",
      "code": "ABSENCE_JUSTIFICATION_ALREADY_DECIDED",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9244"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9245"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `justification.reject(response)` (`PENDING` → `REJECTED`), persiste o parecer em `response` e registra auditoria.

---

### 6. Consultar Frequência e Percentual por Aluno ou Turma
* **Route Path:** `GET /api/v1/attendances`
* **Permissões (RBAC):** `STUDENT` (restrito ao próprio `memberId`), `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Query Params:** `memberId`, `classroomGroupId`, `subjectId`, `lessonId`, `status`, `page` (default `1`), `limit` (default `20`, max `100`)
* **Aluno em cada item (ADR-029):** `student` com `memberId`, `fullName`, `email` e `phone`, como em "Consultar Matrículas".
* **Respostas:**
  * `200 OK`: Retorna histórico detalhado de chamadas, percentual consolidado de presença e flag de alerta de risco de reprovação por falta (`< 75%`).
    ```json
    {
      "data": [
        {
          "attendanceId": "0195a1b2-c3d4-7000-8000-000000000600",
          "lessonId": "0195a1b2-c3d4-7000-8000-000000000300",
          "memberId": "0195a1b2-c3d4-7000-8000-000000000001",
          "student": {
            "memberId": "0195a1b2-c3d4-7000-8000-000000000001",
            "fullName": "Ana Beatriz Souza",
            "email": "ana.souza@email.com",
            "phone": "+55 (19) 9 9999-8888"
          },
          "status": "PRESENT",
          "absenceJustificationId": null,
          "recordedAt": "2026-12-07T09:50:00.000Z"
        }
      ],
      "summary": {
        "totalLessons": 20,
        "presentCount": 18,
        "absentCount": 1,
        "partialAbsenceCount": 1,
        "excusedAbsenceCount": 0,
        "attendancePercentage": 92.5,
        "lowAttendanceRisk": false
      },
      "meta": {
        "page": 1,
        "limit": 20,
        "total": 1
      }
    }
    ```
  * `400 Bad Request`: Parâmetros de consulta inválidos.
    ```json
    {
      "title": "Validation failed",
      "details": "One or more query parameters failed validation.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9250",
      "validation": [
        {
          "field": "page",
          "message": "Page must be greater than or equal to 1"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9251"
    }
    ```
  * `403 Forbidden`: Tentativa de consultar frequência de outro aluno ou fora do escopo permitido.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to view these attendance records.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9252"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9253"
    }
    ```
* **Efeitos no Domínio:**
  * Operação somente leitura.

---

### 7. Consultar Justificativas de Falta (Paginada)
* **Route Path:** `GET /api/v1/absence-justifications`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR` (todas), `STUDENT` (somente as próprias). `TEACHER` não acessa.
* **Query Params:** `status` (`PENDING`, `APPROVED`, `REJECTED`), `memberId`, `lessonId`, `page` (default `1`), `limit` (default `20`, max `100`)
* **Ordenação:** `createdAt` decrescente, com `absenceJustificationId` decrescente como desempate.
* **Uso:** aba "Justificativas de falta" da Caixa de Entrada da secretaria e da coordenação (`status=PENDING`, ADR-030), indicador "Justificativas pendentes" da Página Inicial (`meta.total` com `status=PENDING&limit=1`) e histórico do aluno.
* **Aluno em cada item (ADR-029):** `student` com `memberId`, `fullName`, `email` e `phone`, como em "Consultar Matrículas".
* **Respostas:**
  * `200 OK`: Lista paginada (ADR-020). Para `STUDENT`, o filtro `memberId` é sempre o próprio. `page` além do total devolve `data` vazio com o `total` real.
    ```json
    {
      "data": [
        {
          "absenceJustificationId": "0195a1b2-c3d4-7000-8000-000000000700",
          "attendanceId": "0195a1b2-c3d4-7000-8000-000000000600",
          "lessonId": "0195a1b2-c3d4-7000-8000-000000000300",
          "memberId": "0195a1b2-c3d4-7000-8000-000000000001",
          "student": {
            "memberId": "0195a1b2-c3d4-7000-8000-000000000001",
            "fullName": "Ana Beatriz Souza",
            "email": "ana.souza@email.com",
            "phone": "+55 (19) 9 9999-8888"
          },
          "attendanceStatus": "ABSENT",
          "status": "PENDING",
          "reason": "Consulta médica no horário da aula.",
          "response": null,
          "fileId": "0195a1b2-c3d4-7000-8000-000000000902",
          "createdAt": "2026-12-07T12:00:00.000Z",
          "updatedAt": "2026-12-07T12:00:00.000Z"
        }
      ],
      "meta": {
        "page": 1,
        "limit": 20,
        "total": 1
      }
    }
    ```
  * `400 Bad Request`: Parâmetros inválidos (`page`/`limit` não inteiros ou fora da faixa, `status` fora do enum, `memberId`/`lessonId` fora do formato UUID).
    ```json
    {
      "title": "Validation failed",
      "details": "One or more query parameters failed validation.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9290",
      "validation": [
        {
          "field": "status",
          "message": "Status must be one of PENDING, APPROVED, REJECTED"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9291"
    }
    ```
  * `403 Forbidden`: Perfil `TEACHER`, ou `STUDENT` filtrando por `memberId` de outro aluno.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to view these absence justifications.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9292"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9293"
    }
    ```
* **Efeitos no Domínio:**
  * Somente leitura (`ListAbsenceJustificationsService`, 01 Seção 4.3.18); não altera estado nem registra auditoria.

---

## Bounded Context: People Management

### 1. Cadastrar Membro
* **Route Path:** `POST /api/v1/members`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **`fullName`:** obrigatório, 3 a 150 caracteres após `trim` (espaços internos repetidos viram um); fora disso, `400 VALIDATION_ERROR`.
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "userId": null,
    "fullName": "John Doe",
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
    "memberAffiliationTypes": ["STUDENT"]
  }
  ```
* **`memberAffiliationTypes` (ADR-035):** obrigatório, 1 a 4 vínculos distintos (`STUDENT`, `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`); o primeiro é o vínculo principal. Se `userId` for informado, ele vira a conta do vínculo principal e precisa ter o `UserRole` correspondente.
* **Respostas:**
  * `201 Created`: Membro criado com status inicial `ACTIVE`.
    ```json
    {
      "memberId": "0195a1b2-c3d4-7000-8000-000000000001",
      "userId": null,
      "accounts": [],
      "fullName": "John Doe",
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
      "memberAffiliationTypes": ["STUDENT"],
      "status": "ACTIVE",
      "createdAt": "2026-12-05T15:30:00.000Z",
      "updatedAt": "2026-12-05T15:30:00.000Z"
    }
    ```
  * `400 Bad Request`: CPF obrigatório inválido, CNPJ informado inválido, ou campos obrigatórios de endereço/telefone ausentes.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9300",
      "validation": [
        {
          "field": "cpf",
          "message": "Invalid CPF format"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9301"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para cadastrar membro.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to register members.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9302"
    }
    ```
  * `409 Conflict`: CPF, e-mail ou `userId` já cadastrados em outro membro. CNPJ pode ser repetido.
    ```json
    {
      "title": "Duplicate member record",
      "details": "A member with the same CPF, CNPJ, email, or userId already exists.",
      "code": "MEMBER_DUPLICATE_RECORD",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9303"
    }
    ```
  * `422 Unprocessable Entity`: Caso `userId` seja informado no cadastro, conta de usuário inexistente, inativa ou com `UserRole` diferente do vínculo principal (`memberAffiliationTypes[0]`).
    ```json
    {
      "title": "Incompatible user role",
      "details": "The provided userId is inactive, not found, or has a role incompatible with memberAffiliationType.",
      "code": "MEMBER_INCOMPATIBLE_USER_ROLE",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9305"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9304"
    }
    ```
* **Efeitos no Domínio:**
  * Instancia `Member.create()` com identificador `UUIDv7` e status `ACTIVE`; dados sensíveis são mascarados nos logs (LGPD).

---

### 2. Vincular Usuário ao Membro
* **Route Path:** `PATCH /api/v1/members/:memberId/link-user`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "userId": "0195a1b2-c3d4-7000-8000-000000000800"
  }
  ```
* **Regra (ADR-035):** cada vínculo da pessoa tem no máximo uma conta. O `UserRole` da conta informada decide a qual vínculo ela será associada; a pessoa precisa ter esse vínculo e ele ainda não pode ter conta. Cada conta tem e-mail próprio (a senha pode se repetir) e o e-mail usado no login decide o papel.
* **Respostas:**
  * `204 No Content`: Conta de usuário vinculada com sucesso ao membro.
  * `400 Bad Request`: `userId` ou `memberId` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9310",
      "validation": [
        {
          "field": "userId",
          "message": "User ID must be a valid UUID"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9311"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para vincular usuário.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to link users to members.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9312"
    }
    ```
  * `404 Not Found`: Membro ou conta de usuário não encontrada.
    ```json
    {
      "title": "Member or user not found",
      "details": "No member or user account was found with the provided identifier.",
      "code": "MEMBER_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9313"
    }
    ```
  * `409 Conflict`: O vínculo correspondente ao `UserRole` da conta já possui conta, ou `userId` já pertence a algum membro.
    ```json
    {
      "title": "User already linked",
      "details": "The member already has a linked user account or the user is already linked to another member.",
      "code": "MEMBER_USER_ALREADY_LINKED",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9314"
    }
    ```
  * `422 Unprocessable Entity`: Usuário inativo ou `UserRole` que não corresponde a nenhum vínculo da pessoa.
    ```json
    {
      "title": "Incompatible user role",
      "details": "The user role is incompatible with the member affiliation type or the user account is inactive.",
      "code": "MEMBER_INCOMPATIBLE_USER_ROLE",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9315"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9316"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `member.linkUser(userId, role)` (gravando em `member_accounts`) e registra trilha de auditoria com o papel no `reason`.

---

### 3. Listar Contas Elegíveis para Vínculo
* **Route Path:** `GET /api/v1/members/:memberId/linkable-users`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`; `ADMINISTRATIVE_STAFF` não pode consultar candidatos para pessoa com vínculo `COORDINATOR`.
* **Query Parameters:** `search` obrigatório (mínimo 2 caracteres), `role` opcional (vínculo para o qual se procura conta; padrão: o primeiro vínculo da pessoa ainda sem conta), `page` (padrão `1`) e `limit` (padrão `20`, máximo `100`).
* **Respostas:**
  * `200 OK`: Página de contas `ACTIVE`, sem vínculo com qualquer membro e cujo perfil é o `role` escolhido. A resposta contém somente `userId`, `email`, `role` e `status`; não revela o membro associado a nenhuma conta.
    ```json
    {
      "data": [
        {
          "userId": "0195a1b2-c3d4-7000-8000-000000000800",
          "email": "john.doe@example.com",
          "role": "STUDENT",
          "status": "ACTIVE"
        }
      ],
      "meta": { "page": 1, "limit": 20, "total": 1 }
    }
    ```
  * `400 Bad Request`: Busca ausente/curta demais, paginação ou `memberId` inválidos.
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
  * `403 Forbidden`: Perfil sem permissão, pessoa inativa ou tentativa de `ADMINISTRATIVE_STAFF` gerir pessoa `COORDINATOR`.
  * `404 Not Found`: Membro inexistente (`MEMBER_NOT_FOUND`).
  * `409 Conflict`: O vínculo escolhido já tem conta, ou todos os vínculos da pessoa já têm conta (`MEMBER_USER_ALREADY_LINKED`).
  * `422 Unprocessable Entity`: `role` informado não é um vínculo da pessoa (`MEMBER_INCOMPATIBLE_USER_ROLE`).
* **Efeitos no Domínio:**
  * Consulta somente leitura. O IAM filtra por busca de e-mail, perfil e status da conta, exclui contas já vinculadas e aplica paginação/total sobre o conjunto elegível.
  * A confirmação continua usando `PATCH /api/v1/members/:memberId/link-user`, que revalida a elegibilidade para tratar alterações concorrentes.

---

### 3. Atualizar Dados Cadastrais do Membro
* **Route Path:** `PUT /api/v1/members/:memberId`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, `STUDENT`/`TEACHER` (apenas contato e endereço do próprio cadastro)
* **`fullName`:** opcional no corpo; só `ADMINISTRATIVE_STAFF` e `COORDINATOR` podem alterá-lo (`STUDENT`/`TEACHER` que enviarem `fullName` recebem `403 FORBIDDEN`). Regra de tamanho igual à do cadastro.
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "fullName": "John Doe da Silva",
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
  * `400 Bad Request`: Campos inválidos ou ausentes.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9320",
      "validation": [
        {
          "field": "email",
          "message": "Invalid email format"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9321"
    }
    ```
  * `403 Forbidden`: Tentativa de editar cadastro de terceiros ou alterar campos restritos sem permissão administrativa.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to update this member profile.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9322"
    }
    ```
  * `404 Not Found`: Membro não encontrado.
    ```json
    {
      "title": "Member not found",
      "details": "No member was found with the provided identifier.",
      "code": "MEMBER_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9323"
    }
    ```
  * `409 Conflict`: Novo e-mail já utilizado por outro membro.
    ```json
    {
      "title": "Duplicate member record",
      "details": "Another member already uses the provided email address.",
      "code": "MEMBER_DUPLICATE_RECORD",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9324"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9325"
    }
    ```
* **Efeitos no Domínio:**
  * Atualiza snapshot de `Member` e renova `updatedAt`.

---

### 3.1. Alterar Vínculos do Membro (ADR-035)
* **Route Path:** `PUT /api/v1/members/:memberId/affiliations`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`; `ADMINISTRATIVE_STAFF` não pode adicionar nem remover o vínculo `COORDINATOR`, nem alterar vínculos de quem é `COORDINATOR`.
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** lista completa e final de vínculos (1 a 4, sem repetição; o primeiro é o principal).
  ```json
  {
    "memberAffiliationTypes": ["TEACHER", "STUDENT"]
  }
  ```
* **Respostas:**
  * `200 OK`: Vínculos gravados. `revokedUserIds` lista as contas desvinculadas e bloqueadas no IAM porque o vínculo delas foi removido.
    ```json
    {
      "memberId": "0195a1b2-c3d4-7000-8000-000000000001",
      "memberAffiliationTypes": ["TEACHER", "STUDENT"],
      "revokedUserIds": [],
      "updatedAt": "2026-12-12T15:30:00.000Z"
    }
    ```
  * `400 Bad Request`: Lista vazia, com repetição, com valor fora do enum ou `memberId` inválido (`VALIDATION_ERROR`).
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
  * `403 Forbidden`: Perfil sem permissão ou `ADMINISTRATIVE_STAFF` mexendo em `COORDINATOR` (`FORBIDDEN`).
  * `404 Not Found`: Membro inexistente (`MEMBER_NOT_FOUND`).
  * `422 Unprocessable Entity`: Mesma `X-Idempotency-Key` reutilizada em outra operação (`MEMBER_IDEMPOTENCY_KEY_CONFLICT`), pessoa inativa (`MEMBER_INVALID_AFFILIATION_CHANGE`) ou remoção do vínculo `TEACHER` com aulas `SCHEDULED` futuras sem substituto (`MEMBER_BLOCKING_FUTURE_LESSONS`).
* **Efeitos no Domínio:**
  * Executa `member.replaceAffiliationTypes()`; contas cujo vínculo saiu são removidas de `member_accounts` e revogadas no IAM na mesma transação. Registra `MemberAffiliationsChanged` com `reason` no formato `"ANTES -> DEPOIS"`.
  * Adicionar um vínculo não cria conta: a conta do novo vínculo (com e-mail próprio) é criada no IAM e vinculada por `PATCH /link-user`.

---

### 4. Inativar / Reativar Membro
* **Route Path:** `PATCH /api/v1/members/:memberId/inactivate` e `PATCH /api/v1/members/:memberId/reactivate`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** *(Vazio)*
* **Respostas:**
  * `204 No Content`: Status do membro alterado (`INACTIVE` ou `ACTIVE`).
  * `400 Bad Request`: Parâmetro `memberId` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The path parameters have one or more validation errors.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9330",
      "validation": [
        {
          "field": "memberId",
          "message": "Invalid member identifier format"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9331"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para alterar status de membro.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to change member status.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9332"
    }
    ```
  * `404 Not Found`: Membro não encontrado.
    ```json
    {
      "title": "Member not found",
      "details": "No member was found with the provided identifier.",
      "code": "MEMBER_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9333"
    }
    ```
  * `409 Conflict`: Membro já se encontra no estado alvo.
    ```json
    {
      "title": "Invalid status transition",
      "details": "The member is already in the requested status.",
      "code": "MEMBER_INVALID_STATUS_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9334"
    }
    ```
  * `422 Unprocessable Entity`: Professor possui aulas `SCHEDULED` futuras sem substituto antes da inativação.
    ```json
    {
      "title": "Blocking future lessons",
      "details": "The teacher has future SCHEDULED lessons without a replacement assigned.",
      "code": "MEMBER_BLOCKING_FUTURE_LESSONS",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9335"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9336"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `member.inactivate()` ou `member.reactivate()`; sincroniza o bloqueio/desbloqueio de **todas** as contas da pessoa (uma por vínculo) no contexto de *IAM* via Facade.

---

### 5. Consultar Membro por Identificador
* **Route Path:** `GET /api/v1/members/:memberId`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`; `STUDENT`/`TEACHER` somente quando `memberId` corresponde ao próprio cadastro
* **Respostas:**
  * `200 OK`: Snapshot completo permitido do membro, com `memberAffiliationTypes` (o primeiro é o principal), `accounts` (uma conta por vínculo: `{ userId, role }`) e `userId` (conta do vínculo principal, mantido por compatibilidade).
  * `400 Bad Request`: `memberId` fora do formato UUID.
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
  * `403 Forbidden`: Tentativa de consultar o cadastro de outro membro sem perfil administrativo.
  * `404 Not Found`: Membro não encontrado.
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária.
* **Efeitos no Domínio:** Operação somente leitura.

---

### 6. Consultar Membros (Paginada)
* **Route Path:** `GET /api/v1/members`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, `TEACHER` (restrito aos alunos das suas turmas), `STUDENT` (restrito ao próprio perfil)
* **Query Params:** `memberAffiliationType` (pessoas que **possuem** esse vínculo, entre outros), `status`, `search` (nome/CPF/e-mail), `page` (default `1`), `limit` (default `20`, max `100`)
* **Respostas:**
  * `200 OK`: Lista paginada de membros conforme escopo de autorização.
    ```json
    {
      "data": [
        {
          "memberId": "0195a1b2-c3d4-7000-8000-000000000001",
          "userId": "0195a1b2-c3d4-7000-8000-000000000800",
          "accounts": [
            { "userId": "0195a1b2-c3d4-7000-8000-000000000800", "role": "STUDENT" }
          ],
          "fullName": "John Doe",
          "cpf": "12345678900",
          "cnpj": null,
          "phoneCountryCode": "55",
          "phoneAreaCode": "19",
          "phoneNumber": "999887744",
          "email": "john.doe@example.com",
          "addressCity": "Mogi Mirim",
          "addressState": "SP",
          "memberAffiliationTypes": ["STUDENT"],
          "status": "ACTIVE",
          "createdAt": "2026-12-05T15:30:00.000Z",
          "updatedAt": "2026-12-05T15:30:00.000Z"
        }
      ],
      "meta": {
        "page": 1,
        "limit": 20,
        "total": 1
      }
    }
    ```
  * `400 Bad Request`: Parâmetros de consulta inválidos.
    ```json
    {
      "title": "Validation failed",
      "details": "One or more query parameters failed validation.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9340",
      "validation": [
        {
          "field": "limit",
          "message": "Limit must not exceed 100"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9341"
    }
    ```
  * `403 Forbidden`: Tentativa de listar membros fora do escopo permitido pelo perfil.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to view these member records.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9342"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9343"
    }
    ```
* **Efeitos no Domínio:**
  * Operação somente leitura.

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
  * `200 OK`: Credenciais válidas; define Cookie `HttpOnly` de sessão e retorna dados básicos do usuário.
    ```json
    {
      "expiresIn": 28800,
      "user": {
        "userId": "0195a1b2-c3d4-7000-8000-000000000800",
        "memberId": "0195a1b2-c3d4-7000-8000-000000000009",
        "email": "secretaria@sanquim.edu.br",
        "role": "ADMINISTRATIVE_STAFF"
      }
    }
    ```
  * `400 Bad Request`: E-mail ou senha ausentes/mal formatados.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9098",
      "validation": [
        {
          "field": "email",
          "message": "Invalid email format"
        }
      ]
    }
    ```
  * `401 Unauthorized`: E-mail inexistente, senha incorreta ou usuário com status `INACTIVE`.
    ```json
    {
      "title": "Invalid credentials",
      "details": "The provided email or password is incorrect, or the account is inactive.",
      "code": "INVALID_CREDENTIALS",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9099"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9100"
    }
    ```
* **Efeitos no Domínio:**
  * Valida hash `Argon2id` via `user.verifyPassword(plainPassword)` com dados sensíveis censurados (*redacted*) no logger Pino.

---

### 2. Encerrar Sessão (Logout)
* **Route Path:** `POST /api/v1/auth/logout`
* **Permissões (RBAC):** Autenticado (qualquer perfil)
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** *(Vazio)*
* **Respostas:**
  * `204 No Content`: Cookie de sessão expirado/limpo (`Max-Age=0`). Não há revogação no servidor: o token deixa de ser enviado pelo navegador (ADR-012).
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9390"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9391"
    }
    ```
* **Efeitos no Domínio:**
  * Limpa o cookie `HttpOnly` no cabeçalho `Set-Cookie`. Sessão stateless: não há estado de servidor a revogar (ADR-012).

---

### 3. Criar Conta de Usuário
* **Route Path:** `POST /api/v1/users`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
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
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9400",
      "validation": [
        {
          "field": "plainPassword",
          "message": "Password does not meet complexity requirements"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9401"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para criar conta de usuário (`ADMINISTRATIVE_STAFF` não pode criar conta `COORDINATOR`).
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to create user accounts with this role.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9402"
    }
    ```
  * `409 Conflict`: E-mail já cadastrado no IAM.
    ```json
    {
      "title": "Email already in use",
      "details": "Another user account already uses the provided email address.",
      "code": "IAM_EMAIL_ALREADY_IN_USE",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9403"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9404"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `User.create()` gerando hash `Argon2id` e persistindo o usuário com `UUIDv7`.

---

### 4. Atualizar Credenciais de Autenticação
* **Route Path:** `PATCH /api/v1/users/:userId/credentials`
* **Permissões (RBAC):** Próprio titular (`userId`), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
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
  * `400 Bad Request`: Campos inválidos ou política de senha não atendida.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9410",
      "validation": [
        {
          "field": "newPassword",
          "message": "New password must be at least 8 characters long"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão inválida ou `currentPassword` incorreta.
    ```json
    {
      "title": "Invalid credentials",
      "details": "Current password is incorrect or session is invalid.",
      "code": "INVALID_CREDENTIALS",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9411"
    }
    ```
  * `403 Forbidden`: Tentativa de alterar credenciais de outro usuário sem permissão administrativa.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to update these credentials.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9412"
    }
    ```
  * `404 Not Found`: Conta de usuário não encontrada.
    ```json
    {
      "title": "User not found",
      "details": "No user account was found with the provided identifier.",
      "code": "IAM_USER_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9413"
    }
    ```
  * `409 Conflict`: Novo e-mail já está em uso por outro usuário (`IAM_EMAIL_ALREADY_IN_USE`) ou a conta está `INACTIVE` (`IAM_USER_INACTIVE`, ADR-019).
    ```json
    {
      "title": "Email already in use",
      "details": "Another user account already uses the provided email address.",
      "code": "IAM_EMAIL_ALREADY_IN_USE",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9414"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9415"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `user.updateAuthenticationPair(email, newPassword)` gerando novo hash `Argon2id`.

---

### 5. Revogar ou Reabilitar Acesso do Usuário
* **Route Path:** `PATCH /api/v1/users/:userId/inactivate` e `PATCH /api/v1/users/:userId/activate`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** *(Vazio)*
* **Respostas:**
  * `204 No Content`: Status de acesso atualizado (`INACTIVE` ou `ACTIVE`).
  * `400 Bad Request`: Parâmetro `userId` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The path parameters have one or more validation errors.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9420",
      "validation": [
        {
          "field": "userId",
          "message": "Invalid user identifier format"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9421"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para alterar status de conta.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to change user account status.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9422"
    }
    ```
  * `404 Not Found`: Conta de usuário não encontrada.
    ```json
    {
      "title": "User not found",
      "details": "No user account was found with the provided identifier.",
      "code": "IAM_USER_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9423"
    }
    ```
  * `409 Conflict`: Tentativa de inativar a própria conta autenticada (`IAM_SELF_INACTIVATION_FORBIDDEN`) ou estado já aplicado (`IAM_INVALID_STATUS_TRANSITION`).
    ```json
    {
      "title": "Self inactivation forbidden",
      "details": "An authenticated operator cannot inactivate their own active account.",
      "code": "IAM_SELF_INACTIVATION_FORBIDDEN",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9424"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9425"
    }
    ```
  * `422 Unprocessable Entity` (só `inactivate`): conta `TEACHER` cujo membro tem aulas `SCHEDULED` futuras sem substituto (ADR-033).
    ```json
    {
      "title": "Blocking future lessons",
      "details": "The teacher has future SCHEDULED lessons without a replacement assigned.",
      "code": "IAM_USER_BLOCKING_FUTURE_LESSONS",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9426"
    }
    ```
* **Efeitos no Domínio:**
  * Bloqueia ou libera a emissão de novos tokens JWT para o usuário e registra auditoria. Na inativação de `TEACHER`, consulta `LessonsFacade.hasScheduledLessonsForTeacher` antes (ADR-033).

---

### 6. Consultar Usuários (Paginada)
* **Route Path:** `GET /api/v1/users`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR` (ambos enxergam todas as contas, inclusive `COORDINATOR`; consultar não é gerenciar)
* **Query Params:** `role`, `status`, `search` (trecho do e-mail, sem diferenciar maiúsculas/minúsculas), `page` (default `1`), `limit` (default `20`, max `100`)
* **Ordenação:** `createdAt` decrescente, com `userId` decrescente como desempate.
* **Respostas:**
  * `200 OK`: Lista paginada de contas de acesso (sem expor `passwordHash` nem `memberId`). `page` além do total devolve `data` vazio com o `total` real.
    ```json
    {
      "data": [
        {
          "userId": "0195a1b2-c3d4-7000-8000-000000000805",
          "email": "novo.professor@sanquim.edu.br",
          "role": "TEACHER",
          "status": "ACTIVE",
          "createdAt": "2026-12-05T16:00:00.000Z",
          "updatedAt": "2026-12-05T16:00:00.000Z"
        }
      ],
      "meta": {
        "page": 1,
        "limit": 20,
        "total": 1
      }
    }
    ```
  * `400 Bad Request`: Parâmetros de paginação ou filtro inválidos (`page`/`limit` não inteiros ou fora da faixa, `role`/`status` fora do enum, `search` acima de 255 caracteres).
    ```json
    {
      "title": "Validation failed",
      "details": "One or more query parameters failed validation.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9430",
      "validation": [
        {
          "field": "limit",
          "message": "Limit must not exceed 100"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9431"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão para consultar contas de usuário.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to view user accounts.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9432"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9433"
    }
    ```
* **Efeitos no Domínio:**
  * Somente leitura; não altera estado nem registra auditoria.

---

### 7. Consultar Usuário Autenticado (Sessão Atual)
* **Route Path:** `GET /api/v1/auth/me`
* **Permissões (RBAC):** Autenticado (qualquer perfil)
* **Uso:** o frontend chama esta rota ao iniciar ou recarregar a página para saber quem está logado e qual menu mostrar, sem ler o cookie `HttpOnly` (ADR-028). O contrato do login não muda.
* **Respostas:**
  * `200 OK`: Sessão válida. `memberId` e `role` vêm do token; `email` vem da conta; `fullName` vem do membro vinculado (`null` sem vínculo). `expiresAt` é o instante em que o cookie deixa de valer.
    ```json
    {
      "expiresAt": "2026-12-07T19:00:00.000Z",
      "user": {
        "userId": "0195a1b2-c3d4-7000-8000-000000000800",
        "memberId": "0195a1b2-c3d4-7000-8000-000000000009",
        "fullName": "Maria Souza",
        "email": "secretaria@sanquim.edu.br",
        "role": "ADMINISTRATIVE_STAFF"
      }
    }
    ```
  * `401 Unauthorized`: Cookie ausente, inválido ou expirado, ou conta inexistente.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9440"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9441"
    }
    ```
* **Efeitos no Domínio:**
  * Somente leitura (`GetCurrentUserService`, 01 Seção 4.5.20). Conta `INACTIVE` continua respondendo `200` até o token expirar (ADR-012).

---

## Bounded Context: Academic Catalog

### 1. Criar Curso
* **Route Path:** `POST /api/v1/courses`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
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
    ```json
    {
      "courseId": "0195a1b2-c3d4-7000-8000-000000000010",
      "name": "Ensino Médio Técnico em Empreendedorismo",
      "description": "Formação regular integrada com trilhas práticas de gestão e negócios.",
      "totalWorkloadHours": 0,
      "status": "ACTIVE",
      "subjects": [],
      "createdAt": "2026-12-05T16:30:00.000Z",
      "updatedAt": "2026-12-05T16:30:00.000Z"
    }
    ```
  * `400 Bad Request`: Campos obrigatórios ausentes ou inválidos.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9500",
      "validation": [
        {
          "field": "name",
          "message": "Course name should not be empty"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9501"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão de `COORDINATOR`.
    ```json
    {
      "title": "Forbidden",
      "details": "Only coordinators can create courses.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9502"
    }
    ```
  * `409 Conflict`: Já existe curso ativo com o mesmo nome.
    ```json
    {
      "title": "Duplicate course name",
      "details": "An ACTIVE course with the same name already exists.",
      "code": "ACADEMIC_CATALOG_DUPLICATE_COURSE_NAME",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9503"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9504"
    }
    ```
* **Efeitos no Domínio:**
  * Instancia `Course.create()` com identificador `UUIDv7` e matriz curricular inicialmente vazia.

---

### 2. Adicionar Disciplina à Matriz do Curso
* **Route Path:** `POST /api/v1/courses/:courseId/subjects`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "name": "Planejamento Financeiro II",
    "workloadHours": 60,
    "credits": 3,
    "sortKey": 2,
    "prerequisiteSubjectIds": [
      "0195a1b2-c3d4-7000-8000-000000000101"
    ]
  }
  ```
* **Respostas:**
  * `201 Created`: Disciplina adicionada à matriz curricular do curso.
    ```json
    {
      "subjectId": "0195a1b2-c3d4-7000-8000-000000000102",
      "courseId": "0195a1b2-c3d4-7000-8000-000000000010",
      "name": "Planejamento Financeiro II",
      "workloadHours": 60,
      "credits": 3,
      "sortKey": 2,
      "prerequisiteSubjectIds": [
        "0195a1b2-c3d4-7000-8000-000000000101"
      ],
      "createdAt": "2026-12-05T16:35:00.000Z",
      "updatedAt": "2026-12-05T16:35:00.000Z"
    }
    ```
  * `400 Bad Request`: Campos inválidos ou carga horária/ordem incorreta.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9510",
      "validation": [
        {
          "field": "workloadHours",
          "message": "Workload hours must be greater than zero"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9511"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão de `COORDINATOR`.
    ```json
    {
      "title": "Forbidden",
      "details": "Only coordinators can add subjects to a course.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9512"
    }
    ```
  * `404 Not Found`: Curso não encontrado.
    ```json
    {
      "title": "Course not found",
      "details": "No course was found with the provided identifier.",
      "code": "ACADEMIC_CATALOG_COURSE_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9513"
    }
    ```
  * `409 Conflict`: Disciplina com mesmo nome já existe neste curso.
    ```json
    {
      "title": "Duplicate subject name",
      "details": "A subject with the same name already exists in this course curriculum.",
      "code": "ACADEMIC_CATALOG_DUPLICATE_SUBJECT_NAME",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9514"
    }
    ```
  * `422 Unprocessable Entity`: Pré-requisito inexistente no curso, `sortKey` incoerente, curso inativo ou dependência circular detectada.
    ```json
    {
      "title": "Invalid prerequisites",
      "details": "Prerequisite subjects are invalid, missing in the course, or form a dependency cycle.",
      "code": "ACADEMIC_CATALOG_INVALID_PREREQUISITES",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9515"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9516"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `course.addSubject(input)`, criando entidade filha `Subject` (`UUIDv7`) e recalculando `totalWorkloadHours`.

---

### 3. Atualizar Pré-requisitos ou Remover Disciplina do Curso
* **Route Path:** `PUT /api/v1/courses/:courseId/subjects/:subjectId/prerequisites` e `DELETE /api/v1/courses/:courseId/subjects/:subjectId`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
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
  * `400 Bad Request`: Parâmetros ou `prerequisiteSubjectIds` inválidos.
    ```json
    {
      "title": "Validation failed",
      "details": "The request has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9520",
      "validation": [
        {
          "field": "prerequisiteSubjectIds",
          "message": "Each prerequisite ID must be a valid UUID"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9521"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão de `COORDINATOR`.
    ```json
    {
      "title": "Forbidden",
      "details": "Only coordinators can update curriculum subjects.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9522"
    }
    ```
  * `404 Not Found`: Curso ou disciplina não encontrado.
    ```json
    {
      "title": "Subject not found",
      "details": "The specified course or subject was not found in the curriculum.",
      "code": "ACADEMIC_CATALOG_SUBJECT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9523"
    }
    ```
  * `422 Unprocessable Entity`: Ciclo de pré-requisitos detectado ou tentativa de remover disciplina que é pré-requisito de outra / vinculada a turma ativa.
    ```json
    {
      "title": "Subject in use",
      "details": "The subject is referenced as a prerequisite or is linked to active offerings or enrollments.",
      "code": "ACADEMIC_CATALOG_SUBJECT_IN_USE",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9524"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9525"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `course.updateSubjectPrerequisites()` ou `course.removeSubject()`.

---

### 4. Consultar Cursos e Matriz Curricular (Paginada)
* **Route Path:** `GET /api/v1/courses` e `GET /api/v1/courses/:courseId`
* **Permissões (RBAC):** `STUDENT`, `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Query Params (`GET /api/v1/courses`):** `status`, `search`, `page` (default `1`), `limit` (default `20`, max `100`)
* **Respostas:**
  * `200 OK`: `GET /api/v1/courses` responde `{ "data": [<curso>], "meta": { "page", "limit", "total" } }` (ADR-020); `GET /api/v1/courses/:courseId` responde o objeto do curso com a matriz curricular, como no exemplo abaixo.
    ```json
    {
      "courseId": "0195a1b2-c3d4-7000-8000-000000000010",
      "name": "Ensino Médio Técnico em Empreendedorismo",
      "description": "Formação regular integrada com trilhas práticas de gestão e negócios.",
      "totalWorkloadHours": 120,
      "status": "ACTIVE",
      "subjects": [
        {
          "subjectId": "0195a1b2-c3d4-7000-8000-000000000101",
          "name": "Planejamento Financeiro I",
          "workloadHours": 60,
          "credits": null,
          "sortKey": 1,
          "prerequisiteSubjectIds": []
        },
        {
          "subjectId": "0195a1b2-c3d4-7000-8000-000000000102",
          "name": "Planejamento Financeiro II",
          "workloadHours": 60,
          "credits": null,
          "sortKey": 2,
          "prerequisiteSubjectIds": ["0195a1b2-c3d4-7000-8000-000000000101"]
        }
      ],
      "createdAt": "2026-12-05T16:30:00.000Z",
      "updatedAt": "2026-12-05T16:35:00.000Z"
    }
    ```
  * `400 Bad Request`: Parâmetros de consulta ou `courseId` inválidos.
    ```json
    {
      "title": "Validation failed",
      "details": "One or more request parameters failed validation.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9527",
      "validation": [
        {
          "field": "courseId",
          "message": "Invalid UUIDv7 identifier"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9528"
    }
    ```
  * `404 Not Found`: Curso não encontrado (no detalhamento por `:courseId`).
    ```json
    {
      "title": "Course not found",
      "details": "No course was found with the provided identifier.",
      "code": "ACADEMIC_CATALOG_COURSE_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9529"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9526"
    }
    ```
* **Efeitos no Domínio:**
  * Operação somente leitura.

---

### 5. Criar Turma (`ClassroomGroup`)
* **Route Path:** `POST /api/v1/classroom-groups`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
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
    ```json
    {
      "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
      "courseId": "0195a1b2-c3d4-7000-8000-000000000010",
      "academicTerm": "2026.1",
      "sortKey": 1,
      "maxCapacity": 40,
      "enrolledCount": 0,
      "status": "OPEN",
      "version": 1,
      "offerings": [],
      "createdAt": "2026-12-05T16:45:00.000Z",
      "updatedAt": "2026-12-05T16:45:00.000Z"
    }
    ```
  * `400 Bad Request`: Campos obrigatórios ausentes ou capacidade inválida.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9530",
      "validation": [
        {
          "field": "maxCapacity",
          "message": "Max capacity must be at least 1"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9531"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão de `COORDINATOR`.
    ```json
    {
      "title": "Forbidden",
      "details": "Only coordinators can create classroom groups.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9532"
    }
    ```
  * `404 Not Found`: Curso não encontrado.
    ```json
    {
      "title": "Course not found",
      "details": "No course was found with the provided identifier.",
      "code": "ACADEMIC_CATALOG_COURSE_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9533"
    }
    ```
  * `422 Unprocessable Entity`: Curso inativo (`INACTIVE`) ou parâmetros inválidos para criação da turma.
    ```json
    {
      "title": "Course or classroom invalid",
      "details": "The referenced course is INACTIVE and cannot accept new classroom groups.",
      "code": "ACADEMIC_CATALOG_COURSE_OR_CLASSROOM_INVALID",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9534"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9535"
    }
    ```
* **Efeitos no Domínio:**
  * Instancia `ClassroomGroup.create()` com `UUIDv7` e controle de versão otimista inicializado.

---

### 6. Ofertar Disciplina e Alocar Professor na Turma
* **Route Path:** `POST /api/v1/classroom-groups/:classroomGroupId/offerings`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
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
  * `400 Bad Request`: Campos obrigatórios ausentes ou `scheduleSlot` mal formatado.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9540",
      "validation": [
        {
          "field": "scheduleSlot",
          "message": "Invalid schedule slot format"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9541"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão de `COORDINATOR`.
    ```json
    {
      "title": "Forbidden",
      "details": "Only coordinators can configure subject offerings.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9542"
    }
    ```
  * `404 Not Found`: Turma, disciplina ou docente não encontrado.
    ```json
    {
      "title": "Classroom not found",
      "details": "No classroom group, subject, or teacher was found with the provided identifier.",
      "code": "ACADEMIC_CATALOG_CLASSROOM_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9543"
    }
    ```
  * `409 Conflict`: Choque de horário (`scheduleSlot`) na turma ou professor já alocado no mesmo horário em outra turma do mesmo `academicTerm`.
    ```json
    {
      "title": "Schedule slot conflict",
      "details": "The schedule slot conflicts with an existing offering in the classroom group or teacher schedule.",
      "code": "ACADEMIC_CATALOG_SCHEDULE_SLOT_CONFLICT",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9544"
    }
    ```
  * `422 Unprocessable Entity`: Disciplina não pertence ao curso da turma, membro não possui vínculo `TEACHER` ativo ou turma está `CLOSED`/`CANCELED`.
    ```json
    {
      "title": "Course or classroom invalid",
      "details": "The subject does not belong to the course, the teacher is not eligible, or the classroom group is closed.",
      "code": "ACADEMIC_CATALOG_COURSE_OR_CLASSROOM_INVALID",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9545"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9546"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `classroomGroup.offerSubject()`, servindo de base para o contexto de *Lessons* validar futuros agendamentos de aula.

---

### 7. Transicionar Estado da Turma (Iniciar, Encerrar ou Cancelar)
* **Route Path:** `PATCH /api/v1/classroom-groups/:classroomGroupId/start`, `.../close` e `.../cancel`
* **Permissões (RBAC):** `COORDINATOR`
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:** *(Vazio)*
* **Respostas:**
  * `204 No Content`: Estado da turma atualizado (`IN_PROGRESS`, `CLOSED` ou `CANCELED`).
  * `400 Bad Request`: Parâmetro `classroomGroupId` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The path parameters have one or more validation errors.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9550",
      "validation": [
        {
          "field": "classroomGroupId",
          "message": "Invalid classroom group identifier"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9551"
    }
    ```
  * `403 Forbidden`: Perfil sem permissão de `COORDINATOR`.
    ```json
    {
      "title": "Forbidden",
      "details": "Only coordinators can transition classroom group state.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9552"
    }
    ```
  * `404 Not Found`: Turma não encontrada.
    ```json
    {
      "title": "Classroom not found",
      "details": "No classroom group was found with the provided identifier.",
      "code": "ACADEMIC_CATALOG_CLASSROOM_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9553"
    }
    ```
  * `409 Conflict`: Transição proibida pela máquina de estados (Seção 6.5) ou conflito de versão.
    ```json
    {
      "title": "Invalid classroom transition",
      "details": "The requested state transition is not allowed from the current classroom group status.",
      "code": "ACADEMIC_CATALOG_INVALID_CLASSROOM_TRANSITION",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9554"
    }
    ```
  * `422 Unprocessable Entity`: Tentativa de iniciar turma sem ofertas, encerrar com aulas/matrículas pendentes ou cancelar turma com matrículas ativas.
    ```json
    {
      "title": "Classroom transition blocked",
      "details": "The classroom group cannot transition due to pending lessons, enrollments, or missing offerings.",
      "code": "ACADEMIC_CATALOG_CLASSROOM_TRANSITION_BLOCKED",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9555"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9556"
    }
    ```
* **Efeitos no Domínio:**
  * Executa `startClasses()`, `close()` ou `cancel()` no agregado `ClassroomGroup`.

---

### 8. Consultar Turmas e Ofertas (Paginada)
* **Route Path:** `GET /api/v1/classroom-groups` e `GET /api/v1/classroom-groups/:classroomGroupId`
* **Permissões (RBAC):** `STUDENT`, `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Query Params (`GET /api/v1/classroom-groups`):** `courseId`, `academicTerm`, `status`, `teacherId`, `page` (default `1`), `limit` (default `20`, max `100`)
* **Respostas:**
  * `200 OK`: `GET /api/v1/classroom-groups` responde `{ "data": [<turma>], "meta": { "page", "limit", "total" } }` (ADR-020); `GET /api/v1/classroom-groups/:classroomGroupId` responde o objeto da turma com disciplinas ofertadas, horários e vagas disponíveis, como no exemplo abaixo.
    ```json
    {
      "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
      "courseId": "0195a1b2-c3d4-7000-8000-000000000010",
      "academicTerm": "2026.1",
      "sortKey": 1,
      "maxCapacity": 40,
      "enrolledCount": 25,
      "availableSeats": 15,
      "status": "IN_PROGRESS",
      "version": 26,
      "offerings": [
        {
          "subjectId": "0195a1b2-c3d4-7000-8000-000000000101",
          "teacherId": "0195a1b2-c3d4-7000-8000-000000000005",
          "scheduleSlot": "SEG 08:00-09:40"
        }
      ],
      "createdAt": "2026-12-05T16:45:00.000Z",
      "updatedAt": "2026-12-06T08:00:00.000Z"
    }
    ```
  * `400 Bad Request`: Parâmetros de consulta ou `classroomGroupId` inválidos.
    ```json
    {
      "title": "Validation failed",
      "details": "One or more request parameters failed validation.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9560",
      "validation": [
        {
          "field": "classroomGroupId",
          "message": "Invalid UUIDv7 identifier"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9561"
    }
    ```
  * `404 Not Found`: Turma não encontrada (no detalhamento por `:classroomGroupId`).
    ```json
    {
      "title": "Classroom not found",
      "details": "No classroom group was found with the provided identifier.",
      "code": "ACADEMIC_CATALOG_CLASSROOM_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9562"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9563"
    }
    ```
* **Efeitos no Domínio:**
  * Operação somente leitura.

---

## Infraestrutura: Upload de Arquivos

Arquivos nunca passam pelo backend (ADR-025). O backend reserva o `fileId` e entrega um formulário pré-assinado; o frontend envia o arquivo direto ao S3; a rota de negócio (anexar material, solicitar justificativa) confere e vincula o arquivo.

O `uploadUrl` aponta para o bucket do ambiente: em desenvolvimento, o MinIO do `docker-compose.yaml` (`http://localhost:9000/<bucket>`); em produção, o Amazon S3. O CORS do bucket libera só `POST` e só a origem do frontend (a mesma de `CORS_ORIGINS`); detalhes no 01, Seção 4.8, e ADR-026.

### 1. Reservar Upload de Arquivo
* **Route Path:** `POST /api/v1/files/upload-requests`
* **Permissões (RBAC):** `LESSON_MATERIAL`: `TEACHER`, `COORDINATOR`. `ABSENCE_JUSTIFICATION`: `STUDENT`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`.
* **Headers:**
  * `X-Idempotency-Key: <uuid-v4>`
* **Body Payload:**
  ```json
  {
    "purpose": "LESSON_MATERIAL",
    "fileName": "lista-exercicios-condicionais.pdf",
    "contentType": "application/pdf",
    "sizeBytes": 482113
  }
  ```
* **Limites por finalidade:** `LESSON_MATERIAL` aceita PDF, DOCX, PPTX, XLSX, JPG e PNG até 25 MB (`26214400` bytes); `ABSENCE_JUSTIFICATION` aceita PDF, JPG e PNG até 10 MB (`10485760` bytes). A extensão de `fileName` precisa corresponder ao `contentType`.
* **Respostas:**
  * `201 Created`: Reserva criada (`PENDING`), válida por 15 minutos. O frontend faz um *POST* `multipart/form-data` em `upload.url` com todos os `upload.fields` e, por último, o campo `file`.
    ```json
    {
      "fileId": "0195a1b2-c3d4-7000-8000-000000000901",
      "upload": {
        "url": "https://singular-files.s3.sa-east-1.amazonaws.com/",
        "fields": {
          "key": "files/0195a1b2-c3d4-7000-8000-000000000901",
          "Content-Type": "application/pdf",
          "x-amz-meta-original-file-name": "lista-exercicios-condicionais.pdf",
          "Policy": "<base64>",
          "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
          "X-Amz-Credential": "<credencial>",
          "X-Amz-Date": "20260310T142000Z",
          "X-Amz-Signature": "<assinatura>"
        },
        "expiresAt": "2026-03-10T14:35:00.000Z"
      },
      "expiresAt": "2026-03-10T14:35:00.000Z"
    }
    ```
  * `200 OK`: Replay da mesma `X-Idempotency-Key` com os mesmos dados; devolve a mesma reserva com um formulário novo.
  * `400 Bad Request`: Corpo inválido (`purpose` fora do enum, `fileName` vazio ou com mais de 255 caracteres, `sizeBytes` não inteiro ou menor que `1`).
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9701",
      "validation": [
        {
          "field": "sizeBytes",
          "message": "Size must be greater than or equal to 1"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9702"
    }
    ```
  * `403 Forbidden`: Perfil não pode reservar para a finalidade informada.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to upload files for this purpose.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9703"
    }
    ```
  * `422 Unprocessable Entity`: Tipo ou extensão não aceitos (`FILE_UPLOAD_TYPE_NOT_ALLOWED`), tamanho acima do limite (`FILE_UPLOAD_TOO_LARGE`) ou `X-Idempotency-Key` já usada com outros dados (`FILE_UPLOAD_IDEMPOTENCY_KEY_CONFLICT`).
    ```json
    {
      "title": "File too large",
      "details": "The file exceeds the maximum size allowed for this purpose (26214400 bytes).",
      "code": "FILE_UPLOAD_TOO_LARGE",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9704"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade do *Object Storage* ao assinar o formulário.
    ```json
    {
      "title": "Service unavailable",
      "details": "The service is temporarily unable to process the request.",
      "code": "SERVICE_UNAVAILABLE",
      "status": 503,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9705"
    }
    ```
* **Efeitos no Domínio:**
  * Grava a reserva em `file_uploads` (`PENDING`, `expires_at = NOW() + 15 min`) e assina o formulário com `ObjectStorageFacade.createUploadForm` (chave `files/<fileId>`, `Content-Type` exato e `content-length-range` até o limite da finalidade).
  * O envio ao S3 é feito pelo frontend; o backend só confere o arquivo quando a rota de negócio consome a reserva.
  * Reservas não usadas são apagadas pelo job de limpeza (Seção 4.8.5 do `01`).

---

## Bounded Context: Reports

### 1. Solicitar Geração de Relatório (CSV ou PDF)
* **Route Path:** `POST /api/v1/reports`
* **Permissões (RBAC):** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, `TEACHER` (restrito às suas turmas)
* **Headers:**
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
      "downloadUrl": "https://singular-sanquim-reports.s3.sa-east-1.amazonaws.com/...",
      "expiresInSeconds": 900,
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
  * `400 Bad Request`: Tipo, formato ou parâmetros inválidos no payload.
    ```json
    {
      "title": "Validation failed",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9600",
      "validation": [
        {
          "field": "format",
          "message": "Format must be either CSV or PDF"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9601"
    }
    ```
  * `403 Forbidden`: Professor solicitando relatório de turma/disciplina sem vínculo docente.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to generate reports for this classroom or subject.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9602"
    }
    ```
  * `422 Unprocessable Entity`: Parâmetros inválidos ou inconsistentes para o tipo de relatório.
    ```json
    {
      "title": "Invalid report parameters",
      "details": "The provided parameters are incomplete or invalid for the requested report type.",
      "code": "REPORT_INVALID_REPORT_PARAMETERS",
      "status": 422,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9603"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade do armazenamento/fila.
    ```json
    {
      "title": "Bad gateway",
      "details": "Failed to upload or communicate with the report storage service.",
      "code": "BAD_GATEWAY",
      "status": 502,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9604"
    }
    ```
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
  * `400 Bad Request`: Parâmetro `reportId` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The path parameters have one or more validation errors.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9610",
      "validation": [
        {
          "field": "reportId",
          "message": "Invalid report identifier"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9611"
    }
    ```
  * `403 Forbidden`: Usuário não é o solicitante nem `COORDINATOR`.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to view this report.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9612"
    }
    ```
  * `404 Not Found`: Relatório não encontrado.
    ```json
    {
      "title": "Report not found",
      "details": "No report was found with the provided identifier.",
      "code": "REPORT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9613"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9614"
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
      "expiresInSeconds": 900
    }
    ```
  * `400 Bad Request`: Parâmetro `reportId` inválido.
    ```json
    {
      "title": "Validation failed",
      "details": "The path parameters have one or more validation errors.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9620",
      "validation": [
        {
          "field": "reportId",
          "message": "Invalid report identifier"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9621"
    }
    ```
  * `403 Forbidden`: Usuário não é o solicitante nem `COORDINATOR`.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to download this report.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9622"
    }
    ```
  * `404 Not Found`: Relatório não encontrado.
    ```json
    {
      "title": "Report not found",
      "details": "No report was found with the provided identifier.",
      "code": "REPORT_NOT_FOUND",
      "status": 404,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9623"
    }
    ```
  * `409 Conflict`: Relatório ainda está em `PENDING`/`PROCESSING` ou falhou (`FAILED`).
    ```json
    {
      "title": "Report not ready for download",
      "details": "The report is still processing, pending, or failed to generate.",
      "code": "REPORT_NOT_READY_FOR_DOWNLOAD",
      "status": 409,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9624"
    }
    ```
  * `410 Gone`: Relatório expirado (`EXPIRED`) e já removido do bucket S3.
    ```json
    {
      "title": "Report expired",
      "details": "The requested report has expired and is no longer available for download.",
      "code": "REPORT_EXPIRED",
      "status": 410,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9625"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade/timeout ao gerar URL no S3.
    ```json
    {
      "title": "Gateway timeout",
      "details": "Timed out while requesting a presigned download URL from storage.",
      "code": "GATEWAY_TIMEOUT",
      "status": 504,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9626"
    }
    ```
* **Efeitos no Domínio:**
  * Valida `report.isReadyForDownload()` e gera URL assinada temporária via SDK do S3.

---

### 4. Consultar Relatórios (Paginada)
* **Route Path:** `GET /api/v1/reports`
* **Permissões (RBAC):** `COORDINATOR` (todos os relatórios), `ADMINISTRATIVE_STAFF` e `TEACHER` (somente os que solicitaram). `STUDENT` não acessa.
* **Query Params:** `status`, `type`, `format`, `page` (default `1`), `limit` (default `20`, max `100`)
* **Ordenação:** `createdAt` decrescente, com `reportId` decrescente como desempate.
* **Respostas:**
  * `200 OK`: Lista paginada (ADR-020). Não traz `downloadUrl`: o arquivo sai só por `GET /api/v1/reports/:reportId/download`. Ator sem `memberId` vinculado recebe `data` vazio. `page` além do total devolve `data` vazio com o `total` real.
    ```json
    {
      "data": [
        {
          "reportId": "0195a1b2-c3d4-7000-8000-000000000999",
          "type": "ATTENDANCE_SHEET",
          "format": "PDF",
          "status": "PROCESSING",
          "progressPercentage": 40,
          "parameters": {
            "classroomGroupId": "0195a1b2-c3d4-7000-8000-000000000020",
            "subjectId": "0195a1b2-c3d4-7000-8000-000000000101",
            "startDate": "2026-08-01",
            "endDate": "2026-12-05"
          },
          "fileSizeBytes": null,
          "errorMessage": null,
          "requestedById": "0195a1b2-c3d4-7000-8000-000000000009",
          "createdAt": "2026-12-05T17:30:00.000Z",
          "completedAt": null,
          "expiresAt": null
        }
      ],
      "meta": {
        "page": 1,
        "limit": 20,
        "total": 1
      }
    }
    ```
  * `400 Bad Request`: Parâmetros inválidos (`page`/`limit` não inteiros ou fora da faixa, `status`/`type`/`format` fora do enum).
    ```json
    {
      "title": "Validation failed",
      "details": "One or more query parameters failed validation.",
      "code": "VALIDATION_ERROR",
      "status": 400,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9630",
      "validation": [
        {
          "field": "status",
          "message": "Status must be one of PENDING, PROCESSING, COMPLETED, FAILED, EXPIRED"
        }
      ]
    }
    ```
  * `401 Unauthorized`: Sessão ausente, expirada ou inválida.
    ```json
    {
      "title": "Unauthorized",
      "details": "Authentication cookie is missing, invalid, or expired.",
      "code": "UNAUTHORIZED",
      "status": 401,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9631"
    }
    ```
  * `403 Forbidden`: Perfil `STUDENT`.
    ```json
    {
      "title": "Forbidden",
      "details": "You do not have permission to view reports.",
      "code": "FORBIDDEN",
      "status": 403,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9632"
    }
    ```
  * `500 / 502 / 503 / 504 Server Error`: Falha inesperada ou indisponibilidade temporária de dependência.
    ```json
    {
      "title": "Internal server error",
      "details": "An unexpected error occurred while processing the request.",
      "code": "INTERNAL_SERVER_ERROR",
      "status": 500,
      "correlationId": "c8b2e9a1-4f12-4c89-9a11-7e2b1d4c9633"
    }
    ```
* **Efeitos no Domínio:**
  * Somente leitura (`ListReportsService`, 01 Seção 4.7.19); não altera estado nem registra auditoria.
  * O frontend usa esta lista para mostrar os relatórios do usuário e acompanha os `PENDING`/`PROCESSING` com *polling* de 15 segundos em `GET /api/v1/reports/:reportId` (01, Seção 3.4).