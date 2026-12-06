# Schema PostgreSQL — Singular

Este arquivo contém o DDL completo do PostgreSQL alinhado aos 7 *Bounded Contexts* do modelo de domínio e às decisões arquiteturais (ADRs 003, 004, 006, 008 e 009).

```sql
-- ============================================================================
-- SINGULAR — SCHEMA POSTGRESQL
-- ============================================================================

-- ============================================================================
-- 1. TIPOS ENUMERADOS (ENUMS POR BOUNDED CONTEXT)
-- ============================================================================

-- 4.5 Identity & Access Management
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

-- 4.4 People Management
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

-- 4.6 Academic Catalog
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

-- 4.1 Enrollments
CREATE TYPE enrollment_status AS ENUM (
    'PENDING',
    'ACTIVE',
    'LOCKED',
    'CANCELED',
    'COMPLETED',
    'FAILED'
);

-- 4.2 Lessons
CREATE TYPE lesson_status AS ENUM (
    'SCHEDULED',
    'TAUGHT',
    'CANCELED'
);

-- 4.3 Attendance Tracking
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

-- 4.7 Reports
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


-- ============================================================================
-- 2. BOUNDED CONTEXT: IDENTITY & ACCESS MANAGEMENT (IAM)
-- ============================================================================

CREATE TABLE users (
    user_id         UUID PRIMARY KEY, -- UUIDv7 gerado na aplicação
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   TEXT NOT NULL, -- Hash Argon2id
    role            user_role NOT NULL,
    status          user_status NOT NULL DEFAULT 'ACTIVE',
    idempotency_key UUID UNIQUE, -- ADR-009
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_role_status ON users (role, status);


-- ============================================================================
-- 3. BOUNDED CONTEXT: PEOPLE MANAGEMENT
-- ============================================================================

CREATE TABLE members (
    member_id               UUID PRIMARY KEY, -- UUIDv7
    user_id                 UUID UNIQUE, -- Referência lógica ao BC IAM (sem FK cruzada)
    cpf                     VARCHAR(11) NOT NULL UNIQUE,
    cnpj                    VARCHAR(14) UNIQUE,
    phone_country_code      VARCHAR(5) NOT NULL,
    phone_area_code         VARCHAR(5) NOT NULL,
    phone_number            VARCHAR(15) NOT NULL,
    email                   VARCHAR(255) NOT NULL UNIQUE,
    address_street          VARCHAR(255) NOT NULL,
    address_number          VARCHAR(20) NOT NULL,
    address_complement      VARCHAR(120),
    address_neighborhood    VARCHAR(120) NOT NULL,
    address_city            VARCHAR(120) NOT NULL,
    address_state           VARCHAR(50) NOT NULL,
    address_zip_code        VARCHAR(15) NOT NULL,
    address_country         VARCHAR(60) NOT NULL,
    status                  member_status NOT NULL DEFAULT 'ACTIVE',
    member_affiliation_type member_affiliation_type NOT NULL,
    idempotency_key         UUID UNIQUE, -- ADR-009
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_members_affiliation_status ON members (member_affiliation_type, status);


-- ============================================================================
-- 4. BOUNDED CONTEXT: ACADEMIC CATALOG
-- ============================================================================

CREATE TABLE courses (
    course_id       UUID PRIMARY KEY, -- UUIDv7
    name            VARCHAR(200) NOT NULL,
    description     TEXT,
    status          course_status NOT NULL DEFAULT 'ACTIVE',
    idempotency_key UUID UNIQUE, -- ADR-009
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE subjects (
    subject_id               UUID PRIMARY KEY, -- UUIDv7
    course_id                UUID NOT NULL REFERENCES courses(course_id) ON DELETE RESTRICT,
    name                     VARCHAR(200) NOT NULL,
    workload_hours           INTEGER NOT NULL CHECK (workload_hours > 0),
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
    version             INTEGER NOT NULL DEFAULT 1, -- Controle de Concorrência Otimista (ADR-003)
    idempotency_key     UUID UNIQUE, -- ADR-009
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_classroom_groups_course_term ON classroom_groups (course_id, academic_term, status);

-- Ofertas de disciplinas e alocação de professores dentro da turma (ClassroomSubjectOfferingProps)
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


-- ============================================================================
-- 5. BOUNDED CONTEXT: ENROLLMENTS
-- ============================================================================

CREATE TABLE enrollments (
    enrollment_id       UUID PRIMARY KEY, -- UUIDv7
    status              enrollment_status NOT NULL DEFAULT 'PENDING',
    student_id          UUID NOT NULL, -- Referência lógica ao Member (STUDENT) do BC People Management
    course_id           UUID NOT NULL, -- Referência lógica ao Course do BC Academic Catalog
    classroom_group_id  UUID NOT NULL, -- Referência lógica ao ClassroomGroup do BC Academic Catalog
    subject_ids         UUID[] NOT NULL DEFAULT '{}', -- Lista de Subject IDs cursados na matrícula
    sort_key            INTEGER NOT NULL CHECK (sort_key >= 1),
    status_reason       TEXT,
    idempotency_key     UUID UNIQUE, -- ADR-009
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices compostos definidos na Seção 7.3 (Atendimento ao RNF de 500 ms)
CREATE INDEX idx_enrollments_student_sort_key ON enrollments (student_id, sort_key);
CREATE INDEX idx_enrollments_classroom_status ON enrollments (classroom_group_id, status);

-- Tabela de eventos/auditoria imutável para transições de estado e idempotência de updates (ADR-009)
CREATE TABLE enrollment_events (
    event_id        UUID PRIMARY KEY, -- UUIDv7
    enrollment_id   UUID NOT NULL REFERENCES enrollments(enrollment_id) ON DELETE RESTRICT,
    event_type      VARCHAR(60) NOT NULL, -- EnrollmentCreated, EnrollmentActivated, EnrollmentLocked, etc.
    previous_status enrollment_status,
    new_status      enrollment_status NOT NULL,
    status_reason   TEXT,
    actor_id        UUID NOT NULL, -- Member/User que executou a operação
    correlation_id  UUID NOT NULL,
    idempotency_key UUID NOT NULL UNIQUE, -- Garante idempotência nas transições de estado (ADR-009)
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
    file_ids                UUID[] NOT NULL DEFAULT '{}', -- Identificadores dos anexos no Object Storage (S3)
    idempotency_key         UUID UNIQUE, -- ADR-009
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_lessons_time_order CHECK (end_time > start_time)
);

CREATE INDEX idx_lessons_classroom_date ON lessons (classroom_group_id, scheduled_for, status);
CREATE INDEX idx_lessons_teacher_date ON lessons (member_id, scheduled_for);


-- ============================================================================
-- 7. BOUNDED CONTEXT: ATTENDANCE TRACKING
-- ============================================================================

CREATE TABLE attendances (
    attendance_id   UUID PRIMARY KEY, -- UUIDv7
    status          attendance_status NOT NULL DEFAULT 'PENDING',
    lesson_id       UUID NOT NULL, -- Referência lógica ao Lesson do BC Lessons
    member_id       UUID NOT NULL, -- Referência lógica ao Member (STUDENT) do BC People Management
    idempotency_key UUID UNIQUE, -- ADR-009
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Índice composto definido na Seção 7.3 e unicidade por aula/aluno
    CONSTRAINT uq_attendances_lesson_member UNIQUE (lesson_id, member_id)
);

CREATE INDEX idx_attendances_member_status ON attendances (member_id, status);

CREATE TABLE absence_justifications (
    absence_justification_id    UUID PRIMARY KEY, -- UUIDv7
    attendance_id               UUID NOT NULL REFERENCES attendances(attendance_id) ON DELETE RESTRICT,
    status                      absence_justification_status NOT NULL DEFAULT 'PENDING',
    file_id                     UUID, -- Identificador do atestado/documento no Object Storage (S3)
    reason                      TEXT NOT NULL,
    response                    TEXT, -- Parecer da secretaria/coordenação
    idempotency_key             UUID UNIQUE, -- ADR-009
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_absence_justifications_attendance ON absence_justifications (attendance_id, status);
CREATE INDEX idx_absence_justifications_status ON absence_justifications (status, created_at);

-- Trilha de auditoria imutável para alterações de frequência e decisões de justificativa (Seção 3.2 e 7.4)
CREATE TABLE attendance_events (
    event_id        UUID PRIMARY KEY, -- UUIDv7
    attendance_id   UUID NOT NULL REFERENCES attendances(attendance_id) ON DELETE RESTRICT,
    event_type      VARCHAR(60) NOT NULL,
    previous_status attendance_status,
    new_status      attendance_status NOT NULL,
    reason          TEXT,
    actor_id        UUID NOT NULL,
    correlation_id  UUID NOT NULL,
    idempotency_key UUID NOT NULL UNIQUE, -- ADR-009
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
    file_size_bytes         BIGINT,
    error_message           TEXT,

    -- Campos de controle de processamento em lotes e retomada (ADR-006)
    last_processed_cursor   UUID, -- Cursor UUIDv7 do último lote de 250 registros processados
    progress_percentage     SMALLINT NOT NULL DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),

    idempotency_key         UUID UNIQUE, -- ADR-009
    started_at              TIMESTAMPTZ,
    completed_at            TIMESTAMPTZ,
    expires_at              TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índice parcial otimizado para o worker capturar jobs pendentes via SELECT ... FOR UPDATE SKIP LOCKED (ADR-006)
CREATE INDEX idx_report_jobs_pending_queue ON report_jobs (created_at)
    WHERE status IN ('PENDING', 'PROCESSING');

-- Índice para limpeza noturna de arquivos expirados no S3
CREATE INDEX idx_report_jobs_expires_at ON report_jobs (expires_at)
    WHERE status = 'COMPLETED';

CREATE INDEX idx_report_jobs_requested_by ON report_jobs (requested_by_id, created_at DESC);
```

## Resumo das Regras Aplicadas no Schema
* **Isolamento entre Bounded Contexts (ADR-002):** Chaves estrangeiras explícitas (`REFERENCES`) apenas entre tabelas do mesmo módulo; referências entre contextos distintos usam colunas `UUID` sem acoplamento relacional cruzado.
* **Controle de Concorrência Otimista (ADR-003):** Coluna `version` na tabela `classroom_groups` aliada às constraints de capacidade (`enrolled_count <= max_capacity`).
* **Índices Compostos e SLA de 500 ms (Seção 7.3 e ADR-004):** Índices B-Tree compostos nas consultas críticas (`(student_id, sort_key)`, `(classroom_group_id, status)`, `(lesson_id, member_id)`).
* **Fila e Checkpoints (ADR-006):** Tabela `report_jobs` com `last_processed_cursor`, `progress_percentage` e índice parcial para consumo via `SELECT ... FOR UPDATE SKIP LOCKED`.
* **Chaves Primárias UUIDv7 (ADR-008) e Idempotência (ADR-009):** Todas as chaves primárias em `UUID` gerado na aplicação e colunas `idempotency_key UUID UNIQUE` nas tabelas principais e de eventos imutáveis.
