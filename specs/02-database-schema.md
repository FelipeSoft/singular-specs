# Schema PostgreSQL — Singular

Este arquivo contém o DDL completo do PostgreSQL alinhado aos 7 *Bounded Contexts* do modelo de domínio, aos contratos da API REST e às decisões arquiteturais (ADRs 002, 003, 004, 006, 008, 009, 013 e 015).

> **Fonte única:** este bloco SQL é a referência. O arquivo `database-schema.sql` na raiz do repositório é uma cópia gerada dele (`node tools/specs-check.mjs --fix`); nunca edite o `.sql` à mão.
>
> **Regras para novas tabelas (ADR-015):** constraints `UNIQUE` sempre nomeadas (`uq_<tabela>_<coluna>`), sem repetir `UNIQUE` inline na mesma coluna; referências a tabelas de **outro** Bounded Context são apenas lógicas (sem `REFERENCES`), conforme o ADR-002.

```sql
-- ============================================================================
-- SINGULAR — SCHEMA POSTGRESQL
-- ============================================================================

-- ============================================================================
-- 1. TIPOS ENUMERADOS (ENUMS POR BOUNDED CONTEXT)
-- ============================================================================

-- Identity & Access Management
CREATE TYPE user_role AS ENUM (
    'STUDENT',
    'TEACHER',
    'COORDINATOR',
    'ADMINISTRATIVE_STAFF'
);

CREATE TYPE user_status AS ENUM (
    'ACTIVE',
    'INACTIVE'
);

-- People Management
CREATE TYPE member_status AS ENUM (
    'ACTIVE',
    'INACTIVE'
);

CREATE TYPE member_affiliation_type AS ENUM (
    'STUDENT',
    'TEACHER',
    'COORDINATOR',
    'ADMINISTRATIVE_STAFF'
);

-- Academic Catalog
CREATE TYPE course_status AS ENUM (
    'ACTIVE',
    'INACTIVE'
);

CREATE TYPE classroom_group_status AS ENUM (
    'OPEN',
    'IN_PROGRESS',
    'CLOSED',
    'CANCELED'
);

-- Enrollments
CREATE TYPE enrollment_status AS ENUM (
    'PENDING',
    'ACTIVE',
    'LOCKED',
    'CANCELED',
    'COMPLETED',
    'FAILED'
);

CREATE TYPE enrollment_lock_request_status AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED',
    'CANCELED'
);

-- Lessons
CREATE TYPE lesson_status AS ENUM (
    'SCHEDULED',
    'TAUGHT',
    'CANCELED'
);

-- Attendance Tracking
CREATE TYPE attendance_status AS ENUM (
    'PENDING',
    'PRESENT',
    'ABSENT',
    'PARTIAL_ABSENCE',
    'EXCUSED_ABSENCE'
);

CREATE TYPE absence_justification_status AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED'
);

-- Reports
CREATE TYPE report_status AS ENUM (
    'PENDING',
    'PROCESSING',
    'COMPLETED',
    'FAILED',
    'EXPIRED'
);

CREATE TYPE report_format AS ENUM (
    'CSV',
    'PDF'
);

CREATE TYPE report_type AS ENUM (
    'ATTENDANCE_SHEET',
    'ENROLLMENT_LIST',
    'LESSON_LOG',
    'CLASSROOM_OCCUPANCY'
);

CREATE TYPE file_upload_purpose AS ENUM (
    'LESSON_MATERIAL',
    'ABSENCE_JUSTIFICATION'
);

CREATE TYPE file_upload_status AS ENUM (
    'PENDING',
    'ATTACHED',
    'RELEASED'
);


-- ============================================================================
-- 2. BOUNDED CONTEXT: IDENTITY & ACCESS MANAGEMENT (IAM)
-- ============================================================================

CREATE TABLE users (
    user_id         UUID PRIMARY KEY, -- UUIDv7 gerado na aplicação
    email           VARCHAR(255) NOT NULL,
    password_hash   TEXT NOT NULL, -- Hash Argon2id
    role            user_role NOT NULL,
    status          user_status NOT NULL DEFAULT 'ACTIVE',
    idempotency_key UUID, -- ADR-009
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT uq_users_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_users_role_status ON users (role, status);

CREATE TABLE iam_audit_events (
    event_id        UUID PRIMARY KEY, -- UUIDv7
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    event_type      VARCHAR(60) NOT NULL, -- UserCreated | UserCredentialsUpdated | UserInactivated | UserActivated
    previous_status user_status,
    new_status      user_status NOT NULL,
    actor_id        UUID NOT NULL,
    correlation_id  UUID NOT NULL,
    idempotency_key UUID NOT NULL, -- ADR-009
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    details         JSONB NOT NULL DEFAULT '{}'::jsonb, -- ex.: {"role":"TEACHER"} na criação; nunca valores sensíveis

    CONSTRAINT uq_iam_audit_events_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_iam_audit_events_user_id ON iam_audit_events (user_id, occurred_at);


-- ============================================================================
-- 3. BOUNDED CONTEXT: PEOPLE MANAGEMENT
-- ============================================================================

CREATE TABLE members (
    member_id               UUID PRIMARY KEY, -- UUIDv7
    full_name               VARCHAR(150) NOT NULL, -- Nome completo exibido nas telas
    cpf                     VARCHAR(11) NOT NULL, -- Normalizado sem máscara (11 dígitos)
    cnpj                    VARCHAR(14), -- Normalizado sem máscara (14 dígitos)
    phone_country_code      VARCHAR(5) NOT NULL,
    phone_area_code         VARCHAR(5) NOT NULL,
    phone_number            VARCHAR(15) NOT NULL,
    email                   VARCHAR(255) NOT NULL,
    address_street          VARCHAR(255) NOT NULL,
    address_number          VARCHAR(20) NOT NULL,
    address_complement      VARCHAR(120),
    address_neighborhood    VARCHAR(120) NOT NULL,
    address_city            VARCHAR(120) NOT NULL,
    address_state           VARCHAR(50) NOT NULL, -- Ex.: 'SP'
    address_zip_code        VARCHAR(15) NOT NULL,
    address_country         VARCHAR(60) NOT NULL,
    status                  member_status NOT NULL DEFAULT 'ACTIVE',
    member_affiliation_types member_affiliation_type[] NOT NULL, -- ADR-035: vínculos da pessoa; o 1º é o principal
    idempotency_key         UUID, -- ADR-009
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_members_cpf UNIQUE (cpf),
    CONSTRAINT uq_members_email UNIQUE (email),
    CONSTRAINT uq_members_idempotency_key UNIQUE (idempotency_key),
    CONSTRAINT ck_members_affiliation_types_not_empty CHECK (cardinality(member_affiliation_types) > 0)
);

CREATE INDEX idx_members_affiliation_types ON members USING GIN (member_affiliation_types);
CREATE INDEX idx_members_status ON members (status);

-- ADR-035: uma conta de acesso (User do IAM) por vínculo da pessoa. Cada conta tem e-mail próprio
-- e um único papel; o e-mail usado no login decide o papel. Substitui a antiga coluna members.user_id.
CREATE TABLE member_accounts (
    member_id   UUID NOT NULL,
    user_id     UUID NOT NULL, -- Referência lógica ao BC IAM (sem FK cruzada)
    role        member_affiliation_type NOT NULL, -- Vínculo atendido por esta conta
    linked_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_member_accounts_member_id FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE RESTRICT,
    CONSTRAINT uq_member_accounts_user_id UNIQUE (user_id),
    CONSTRAINT uq_member_accounts_member_role UNIQUE (member_id, role)
);

CREATE TABLE member_audit_events (
    event_id        UUID PRIMARY KEY, -- UUIDv7
    member_id       UUID NOT NULL REFERENCES members(member_id) ON DELETE RESTRICT,
    event_type      VARCHAR(60) NOT NULL,
    previous_status member_status,
    new_status      member_status NOT NULL,
    reason          TEXT,
    actor_id        UUID NOT NULL,
    correlation_id  UUID NOT NULL,
    idempotency_key UUID NOT NULL, -- ADR-009
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_member_audit_events_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_member_audit_events_member_id ON member_audit_events (member_id, occurred_at);


-- ============================================================================
-- 4. BOUNDED CONTEXT: ACADEMIC CATALOG
-- ============================================================================

CREATE TABLE courses (
    course_id            UUID PRIMARY KEY, -- UUIDv7
    name                 VARCHAR(200) NOT NULL,
    description          TEXT,
    total_workload_hours INTEGER NOT NULL DEFAULT 0 CHECK (total_workload_hours >= 0),
    status               course_status NOT NULL DEFAULT 'ACTIVE',
    idempotency_key      UUID, -- ADR-009
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_courses_idempotency_key UNIQUE (idempotency_key)
);

-- Garante unicidade de nome entre cursos ATIVOS (alinhado ao conflito de criação de curso)
CREATE UNIQUE INDEX uq_courses_active_name
    ON courses (name)
    WHERE status = 'ACTIVE';

CREATE TABLE subjects (
    subject_id               UUID PRIMARY KEY, -- UUIDv7
    course_id                UUID NOT NULL REFERENCES courses(course_id) ON DELETE RESTRICT,
    name                     VARCHAR(200) NOT NULL,
    workload_hours           INTEGER NOT NULL CHECK (workload_hours > 0),
    credits                  INTEGER CHECK (credits IS NULL OR credits >= 0),
    sort_key                 INTEGER NOT NULL CHECK (sort_key >= 1),
    prerequisite_subject_ids UUID[] NOT NULL DEFAULT '{}', -- Lista de UUIDv7 de pré-requisitos do mesmo curso
    created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_subjects_course_name UNIQUE (course_id, name)
);

CREATE INDEX idx_subjects_course_sort_key ON subjects (course_id, sort_key);

CREATE TABLE classroom_groups (
    classroom_group_id  UUID PRIMARY KEY, -- UUIDv7
    course_id           UUID NOT NULL REFERENCES courses(course_id) ON DELETE RESTRICT,
    academic_term       VARCHAR(20) NOT NULL, -- Ex.: '2026.1'
    sort_key            INTEGER NOT NULL CHECK (sort_key >= 1),
    max_capacity        INTEGER NOT NULL CHECK (max_capacity > 0),
    enrolled_count      INTEGER NOT NULL DEFAULT 0 CHECK (enrolled_count >= 0 AND enrolled_count <= max_capacity),
    status              classroom_group_status NOT NULL DEFAULT 'OPEN',
    version             INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1), -- Controle de Concorrência Otimista (ADR-003)
    idempotency_key     UUID, -- ADR-009
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_classroom_groups_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_classroom_groups_course_term ON classroom_groups (course_id, academic_term, status);

-- Ofertas de disciplinas e alocação de professores dentro da turma
CREATE TABLE classroom_subject_offerings (
    classroom_group_id  UUID NOT NULL REFERENCES classroom_groups(classroom_group_id) ON DELETE CASCADE,
    subject_id          UUID NOT NULL REFERENCES subjects(subject_id) ON DELETE RESTRICT,
    teacher_id          UUID NOT NULL, -- Referência lógica ao Member (TEACHER) do BC People Management
    schedule_slot       VARCHAR(100) NOT NULL, -- Ex.: 'SEG 08:00-09:40'
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (classroom_group_id, subject_id),
    CONSTRAINT uq_classroom_schedule_slot UNIQUE (classroom_group_id, schedule_slot)
);

CREATE INDEX idx_offerings_teacher_id ON classroom_subject_offerings (teacher_id);

CREATE TABLE catalog_audit_events (
    event_id        UUID PRIMARY KEY, -- UUIDv7
    aggregate_type  VARCHAR(40) NOT NULL, -- 'COURSE' ou 'CLASSROOM_GROUP'
    aggregate_id    UUID NOT NULL,
    event_type      VARCHAR(60) NOT NULL,
    details         JSONB NOT NULL DEFAULT '{}'::jsonb,
    actor_id        UUID NOT NULL,
    correlation_id  UUID NOT NULL,
    idempotency_key UUID NOT NULL, -- ADR-009
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_catalog_audit_events_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_catalog_audit_events_aggregate ON catalog_audit_events (aggregate_type, aggregate_id, occurred_at);


-- ============================================================================
-- 5. BOUNDED CONTEXT: ENROLLMENTS
-- ============================================================================

CREATE TABLE enrollments (
    enrollment_id       UUID PRIMARY KEY, -- UUIDv7
    status              enrollment_status NOT NULL DEFAULT 'PENDING',
    student_id          UUID NOT NULL, -- Referência lógica ao Member (STUDENT) do BC People Management
    course_id           UUID NOT NULL, -- Referência lógica ao Course do BC Academic Catalog
    classroom_group_id  UUID NOT NULL, -- Referência lógica ao ClassroomGroup do BC Academic Catalog
    subject_ids         UUID[] NOT NULL DEFAULT '{}' CHECK (cardinality(subject_ids) > 0), -- Disciplinas cursadas na matrícula
    sort_key            INTEGER NOT NULL CHECK (sort_key >= 1),
    status_reason       TEXT,
    -- Último pedido de trancamento do aluno (ADR-030); NULL = nunca pediu. Histórico em enrollment_events.
    lock_request_status        enrollment_lock_request_status,
    lock_request_reason        TEXT,
    lock_request_response      TEXT, -- Parecer da secretaria/coordenação (obrigatório em REJECTED)
    lock_requested_at          TIMESTAMPTZ,
    lock_request_decided_at    TIMESTAMPTZ,
    lock_request_decided_by_id UUID, -- Member que decidiu (ou o aluno, ao desistir)
    idempotency_key     UUID, -- ADR-009
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_enrollments_idempotency_key UNIQUE (idempotency_key),
    CONSTRAINT chk_enrollments_lock_request_fields CHECK (
        (lock_request_status IS NULL) = (lock_requested_at IS NULL)
        AND (lock_request_status IS NULL) = (lock_request_reason IS NULL)
    ),
    CONSTRAINT chk_enrollments_lock_request_decision CHECK (
        lock_request_status IS NULL OR (lock_request_status = 'PENDING') = (lock_request_decided_at IS NULL)
    ),
    CONSTRAINT chk_enrollments_lock_request_reject_response CHECK (
        lock_request_status IS DISTINCT FROM 'REJECTED' OR lock_request_response IS NOT NULL
    ),
    CONSTRAINT chk_enrollments_lock_request_pending_active CHECK (
        lock_request_status IS DISTINCT FROM 'PENDING' OR status = 'ACTIVE'
    )
);

-- Índices compostos para consultas paginadas e filtros frequentes
CREATE INDEX idx_enrollments_student_sort_key ON enrollments (student_id, sort_key);
CREATE INDEX idx_enrollments_classroom_status ON enrollments (classroom_group_id, status);
-- Ordem da listagem GET /api/v1/enrollments (ADR-020)
CREATE INDEX idx_enrollments_created_at ON enrollments (created_at DESC NULLS LAST, enrollment_id DESC NULLS LAST);
-- Aba "Trancamentos" da Caixa de Entrada e filtro lockRequestStatus (ADR-030)
CREATE INDEX idx_enrollments_lock_request ON enrollments (lock_request_status, lock_requested_at DESC NULLS LAST, enrollment_id DESC NULLS LAST)
    WHERE lock_request_status IS NOT NULL;

-- Impede matrícula duplicada ativa ou pendente para o mesmo aluno na mesma turma e período (sort_key)
CREATE UNIQUE INDEX uq_enrollments_active_or_pending_per_term
    ON enrollments (student_id, classroom_group_id, sort_key)
    WHERE status IN ('PENDING', 'ACTIVE');

-- Tabela de eventos/auditoria imutável para transições de estado e idempotência de updates (ADR-009)
CREATE TABLE enrollment_events (
    event_id        UUID PRIMARY KEY, -- UUIDv7
    enrollment_id   UUID NOT NULL REFERENCES enrollments(enrollment_id) ON DELETE RESTRICT,
    event_type      VARCHAR(60) NOT NULL, -- EnrollmentCreated, EnrollmentActivated, EnrollmentLocked, EnrollmentLockRequested, EnrollmentLockRequestApproved, etc.
    previous_status enrollment_status,
    new_status      enrollment_status NOT NULL,
    status_reason   TEXT,
    actor_id        UUID NOT NULL, -- Member/User que executou a operação
    correlation_id  UUID NOT NULL,
    idempotency_key UUID NOT NULL, -- Identifica o comando em todos os seus eventos (ADR-034)
    command_type    VARCHAR(60) NOT NULL, -- Distingue comandos com o mesmo tipo de evento
    command_event   BOOLEAN NOT NULL DEFAULT TRUE, -- Um evento principal por comando
    replay_result   JSONB, -- Resultado original dos comandos com replay de resposta
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_enrollment_events_idempotency_key ON enrollment_events (idempotency_key) WHERE command_event;
CREATE UNIQUE INDEX uq_enrollment_events_key_type ON enrollment_events (idempotency_key, event_type);
CREATE INDEX idx_enrollment_events_enrollment_id ON enrollment_events (enrollment_id, occurred_at);


-- ============================================================================
-- 6. BOUNDED CONTEXT: LESSONS
-- ============================================================================

CREATE TABLE lessons (
    lesson_id               UUID PRIMARY KEY, -- UUIDv7
    status                  lesson_status NOT NULL DEFAULT 'SCHEDULED',
    classroom_group_id      UUID NOT NULL, -- Referência lógica ao BC Academic Catalog
    subject_id              UUID NOT NULL, -- Referência lógica ao BC Academic Catalog
    member_id               UUID NOT NULL, -- Referência lógica ao Member (TEACHER) do BC People Management
    content                 TEXT NOT NULL,
    scheduled_for           DATE NOT NULL,
    start_time              TIME NOT NULL,
    end_time                TIME NOT NULL,
    lesson_duration_minutes INTEGER NOT NULL CHECK (lesson_duration_minutes > 0),
    room                    VARCHAR(60), -- Sala da aula (ADR-031); pode mudar a cada aula
    file_ids                UUID[] NOT NULL DEFAULT '{}', -- Identificadores dos anexos no Object Storage (S3)
    idempotency_key         UUID, -- ADR-009
    deleted_at              TIMESTAMPTZ NULL, -- Remoção lógica (RemoveLessonService); listagens filtram deleted_at IS NULL
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_lessons_time_order CHECK (end_time > start_time),
    CONSTRAINT uq_lessons_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_lessons_classroom_date ON lessons (classroom_group_id, scheduled_for, status);
CREATE INDEX idx_lessons_teacher_date ON lessons (member_id, scheduled_for);

CREATE TABLE lesson_events (
    event_id        UUID PRIMARY KEY, -- UUIDv7
    lesson_id       UUID NOT NULL REFERENCES lessons(lesson_id) ON DELETE RESTRICT,
    event_type      VARCHAR(60) NOT NULL,
    previous_status lesson_status,
    new_status      lesson_status NOT NULL,
    reason          TEXT,
    actor_id        UUID NOT NULL,
    correlation_id  UUID NOT NULL,
    idempotency_key UUID NOT NULL, -- ADR-009
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_lesson_events_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_lesson_events_lesson_id ON lesson_events (lesson_id, occurred_at);


-- ============================================================================
-- 7. BOUNDED CONTEXT: ATTENDANCE TRACKING
-- ============================================================================

CREATE TABLE attendances (
    attendance_id   UUID PRIMARY KEY, -- UUIDv7
    status          attendance_status NOT NULL DEFAULT 'PENDING',
    lesson_id       UUID NOT NULL, -- Referência lógica ao Lesson do BC Lessons
    member_id       UUID NOT NULL, -- Referência lógica ao Member (STUDENT) do BC People Management
    idempotency_key UUID, -- ADR-009
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Índice composto e unicidade por aula/aluno
    CONSTRAINT uq_attendances_lesson_member UNIQUE (lesson_id, member_id),
    CONSTRAINT uq_attendances_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_attendances_member_status ON attendances (member_id, status);

CREATE TABLE absence_justifications (
    absence_justification_id    UUID PRIMARY KEY, -- UUIDv7
    attendance_id               UUID NOT NULL REFERENCES attendances(attendance_id) ON DELETE RESTRICT,
    status                      absence_justification_status NOT NULL DEFAULT 'PENDING',
    file_id                     UUID, -- Identificador do atestado/documento no Object Storage (S3)
    reason                      TEXT NOT NULL,
    response                    TEXT, -- Parecer da secretaria/coordenação
    idempotency_key             UUID, -- ADR-009
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_absence_justifications_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_absence_justifications_attendance ON absence_justifications (attendance_id, status);
-- Fila de avaliação e listagem GET /api/v1/absence-justifications (ADR-020)
CREATE INDEX idx_absence_justifications_status ON absence_justifications (status, created_at DESC, absence_justification_id DESC);

-- Evita múltiplas justificativas PENDING ou APPROVED simultâneas para a mesma frequência
CREATE UNIQUE INDEX uq_absence_justifications_active_per_attendance
    ON absence_justifications (attendance_id)
    WHERE status IN ('PENDING', 'APPROVED');

-- Trilha de auditoria imutável para alterações de frequência e decisões de justificativa
CREATE TABLE attendance_events (
    event_id        UUID PRIMARY KEY, -- UUIDv7
    attendance_id   UUID NOT NULL REFERENCES attendances(attendance_id) ON DELETE RESTRICT,
    event_type      VARCHAR(60) NOT NULL,
    previous_status attendance_status,
    new_status      attendance_status NOT NULL,
    reason          TEXT,
    actor_id        UUID NOT NULL,
    correlation_id  UUID NOT NULL,
    idempotency_key UUID NOT NULL, -- ADR-009
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_attendance_events_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_attendance_events_attendance_id ON attendance_events (attendance_id, occurred_at);


-- ============================================================================
-- 8. BOUNDED CONTEXT: REPORTS (FILA E CHECKPOINTS — ADR-006)
-- ============================================================================

CREATE TABLE report_jobs (
    report_id               UUID PRIMARY KEY, -- UUIDv7
    requested_by_id         UUID NOT NULL, -- Referência lógica ao Member solicitante
    type                    report_type NOT NULL,
    format                  report_format NOT NULL,
    parameters              JSONB NOT NULL DEFAULT '{}'::jsonb,
    status                  report_status NOT NULL DEFAULT 'PENDING',
    file_url                TEXT,
    file_size_bytes         BIGINT CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
    error_message           TEXT,

    -- Campos de controle de processamento em lotes e retomada (ADR-006)
    last_processed_cursor   INTEGER NOT NULL DEFAULT 0 CHECK (last_processed_cursor >= 0),
    progress                INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    claimed_by_worker_id    VARCHAR(120),
    claimed_at              TIMESTAMPTZ,

    idempotency_key         UUID, -- ADR-009
    started_at              TIMESTAMPTZ,
    completed_at            TIMESTAMPTZ,
    expires_at              TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_report_jobs_idempotency_key UNIQUE (idempotency_key)
);

-- Índice parcial otimizado para o worker capturar jobs pendentes via SELECT ... FOR UPDATE SKIP LOCKED (ADR-006)
CREATE INDEX idx_report_jobs_pending_queue ON report_jobs (created_at)
    WHERE status IN ('PENDING', 'PROCESSING');

-- Índice para limpeza de arquivos expirados no S3
CREATE INDEX idx_report_jobs_expires_at ON report_jobs (expires_at)
    WHERE status = 'COMPLETED';

-- Listagem paginada GET /api/v1/reports (ADR-020): por solicitante e, para COORDINATOR, de todos
CREATE INDEX idx_report_jobs_requested_by ON report_jobs (requested_by_id, created_at DESC, report_id DESC);
CREATE INDEX idx_report_jobs_created_at ON report_jobs (created_at DESC, report_id DESC);

CREATE TABLE report_events (
    event_id        UUID PRIMARY KEY, -- UUIDv7
    report_id       UUID NOT NULL REFERENCES report_jobs(report_id) ON DELETE RESTRICT,
    event_type      VARCHAR(60) NOT NULL,
    previous_status report_status,
    new_status      report_status NOT NULL,
    details         TEXT,
    actor_id        UUID,
    correlation_id  UUID NOT NULL,
    idempotency_key UUID NOT NULL, -- ADR-009
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_report_events_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_report_events_report_id ON report_events (report_id, occurred_at);


-- ============================================================================
-- 9. INFRAESTRUTURA COMPARTILHADA: RESERVAS DE UPLOAD (ADR-025)
-- ============================================================================

CREATE TABLE file_uploads (
    file_id             UUID PRIMARY KEY, -- UUIDv7; chave no S3: files/<file_id>
    purpose             file_upload_purpose NOT NULL,
    status              file_upload_status NOT NULL DEFAULT 'PENDING',
    owner_user_id       UUID NOT NULL, -- Referência lógica ao User do IAM
    original_file_name  VARCHAR(255) NOT NULL,
    content_type        VARCHAR(150) NOT NULL,
    declared_size_bytes BIGINT NOT NULL CHECK (declared_size_bytes > 0),
    size_bytes          BIGINT CHECK (size_bytes > 0),
    idempotency_key     UUID NOT NULL, -- ADR-009
    expires_at          TIMESTAMPTZ, -- NULL depois de ATTACHED
    attached_at         TIMESTAMPTZ,
    released_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_file_uploads_idempotency_key UNIQUE (idempotency_key),
    CONSTRAINT chk_file_uploads_expiry CHECK ((status = 'PENDING') = (expires_at IS NOT NULL))
);

-- Job de limpeza (reservas vencidas, envios não consumidos em 24 h e arquivos liberados)
CREATE INDEX idx_file_uploads_purge ON file_uploads (status, expires_at, created_at)
    WHERE status IN ('PENDING', 'RELEASED');
```
