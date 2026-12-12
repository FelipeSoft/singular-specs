# Diagrama Entidade-Relacionamento (DER) — Singular

## 1. Identity & Access Management (IAM)

```mermaid
%%{init: { 'er': { 'layoutDirection': 'LR', 'nodeSpacing': 40, 'rankSpacing': 80 } }}%%
erDiagram
    USERS {
        uuid user_id PK
        varchar email UK
        text password_hash
        user_role role
        user_status status
        uuid idempotency_key UK
        timestamptz created_at
        timestamptz updated_at
    }

    IAM_AUDIT_EVENTS {
        uuid event_id PK
        uuid user_id FK
        varchar event_type
        user_status previous_status
        user_status new_status
        uuid actor_id
        uuid correlation_id
        uuid idempotency_key UK
        timestamptz occurred_at
        jsonb details
    }

    USERS ||--o{ IAM_AUDIT_EVENTS : "registra auditoria"
```

## 2. People Management

```mermaid
%%{init: { 'er': { 'layoutDirection': 'LR', 'nodeSpacing': 40, 'rankSpacing': 80 } }}%%
erDiagram
    MEMBERS {
        uuid member_id PK
        varchar full_name
        varchar cpf UK
        varchar cnpj UK
        varchar phone_country_code
        varchar phone_area_code
        varchar phone_number
        varchar email UK
        varchar address_street
        varchar address_number
        varchar address_complement
        varchar address_neighborhood
        varchar address_city
        varchar address_state
        varchar address_zip_code
        varchar address_country
        member_status status
        member_affiliation_type_array member_affiliation_types
        uuid idempotency_key UK
        timestamptz created_at
        timestamptz updated_at
    }

    MEMBER_ACCOUNTS {
        uuid member_id FK
        uuid user_id UK
        member_affiliation_type role
        timestamptz linked_at
    }

    MEMBERS ||--o{ MEMBER_ACCOUNTS : "uma conta por vínculo"

    MEMBER_AUDIT_EVENTS {
        uuid event_id PK
        uuid member_id FK
        varchar event_type
        member_status previous_status
        member_status new_status
        text reason
        uuid actor_id
        uuid correlation_id
        uuid idempotency_key UK
        timestamptz occurred_at
    }

    MEMBERS ||--o{ MEMBER_AUDIT_EVENTS : "registra auditoria"
```

## 3. Academic Catalog

```mermaid
%%{init: { 'er': { 'layoutDirection': 'LR', 'nodeSpacing': 40, 'rankSpacing': 80 } }}%%
erDiagram
    COURSES {
        uuid course_id PK
        varchar name
        text description
        int total_workload_hours
        course_status status
        uuid idempotency_key UK
        timestamptz created_at
        timestamptz updated_at
    }

    SUBJECTS {
        uuid subject_id PK
        uuid course_id FK
        varchar name
        int workload_hours
        int sort_key
        uuid_array prerequisite_subject_ids
        timestamptz created_at
        timestamptz updated_at
    }

    CLASSROOM_GROUPS {
        uuid classroom_group_id PK
        uuid course_id FK
        varchar academic_term
        int sort_key
        int max_capacity
        int enrolled_count
        classroom_group_status status
        int version
        uuid idempotency_key UK
        timestamptz created_at
        timestamptz updated_at
    }

    CLASSROOM_SUBJECT_OFFERINGS {
        uuid classroom_group_id PK,FK
        uuid subject_id PK,FK
        uuid teacher_id
        varchar schedule_slot
        timestamptz created_at
        timestamptz updated_at
    }

    CATALOG_AUDIT_EVENTS {
        uuid event_id PK
        varchar aggregate_type
        uuid aggregate_id
        varchar event_type
        jsonb details
        uuid actor_id
        uuid correlation_id
        uuid idempotency_key UK
        timestamptz occurred_at
    }

    COURSES ||--o{ SUBJECTS : "compõe matriz"
    COURSES ||--o{ CLASSROOM_GROUPS : "possui turmas"
    CLASSROOM_GROUPS ||--o{ CLASSROOM_SUBJECT_OFFERINGS : "oferta disciplinas"
    SUBJECTS ||--o{ CLASSROOM_SUBJECT_OFFERINGS : "é ofertada em"
```

## 4. Enrollments

```mermaid
%%{init: { 'er': { 'layoutDirection': 'LR', 'nodeSpacing': 40, 'rankSpacing': 80 } }}%%
erDiagram
    ENROLLMENTS {
        uuid enrollment_id PK
        enrollment_status status
        uuid student_id
        uuid course_id
        uuid classroom_group_id
        uuid_array subject_ids
        int sort_key
        text status_reason
        enrollment_lock_request_status lock_request_status
        text lock_request_reason
        text lock_request_response
        timestamptz lock_requested_at
        timestamptz lock_request_decided_at
        uuid lock_request_decided_by_id
        uuid idempotency_key UK
        timestamptz created_at
        timestamptz updated_at
    }

    ENROLLMENT_EVENTS {
        uuid event_id PK
        uuid enrollment_id FK
        varchar event_type
        enrollment_status previous_status
        enrollment_status new_status
        text status_reason
        uuid actor_id
        uuid correlation_id
        uuid idempotency_key
        varchar command_type
        boolean command_event
        jsonb replay_result
        timestamptz occurred_at
    }

    ENROLLMENTS ||--o{ ENROLLMENT_EVENTS : "registra transição"
```

## 5. Lessons

```mermaid
%%{init: { 'er': { 'layoutDirection': 'LR', 'nodeSpacing': 40, 'rankSpacing': 80 } }}%%
erDiagram
    LESSONS {
        uuid lesson_id PK
        lesson_status status
        uuid classroom_group_id
        uuid subject_id
        uuid member_id
        text content
        date scheduled_for
        time start_time
        time end_time
        int lesson_duration_minutes
        varchar room
        uuid_array file_ids
        uuid idempotency_key UK
        timestamptz deleted_at
        timestamptz created_at
        timestamptz updated_at
    }

    LESSON_EVENTS {
        uuid event_id PK
        uuid lesson_id FK
        varchar event_type
        lesson_status previous_status
        lesson_status new_status
        text reason
        uuid actor_id
        uuid correlation_id
        uuid idempotency_key UK
        timestamptz occurred_at
    }

    LESSONS ||--o{ LESSON_EVENTS : "registra evento"
```

## 6. Attendance Tracking

```mermaid
%%{init: { 'er': { 'layoutDirection': 'LR', 'nodeSpacing': 40, 'rankSpacing': 80 } }}%%
erDiagram
    ATTENDANCES {
        uuid attendance_id PK
        attendance_status status
        uuid lesson_id
        uuid member_id
        uuid idempotency_key UK
        timestamptz created_at
        timestamptz updated_at
    }

    ABSENCE_JUSTIFICATIONS {
        uuid absence_justification_id PK
        uuid attendance_id FK
        absence_justification_status status
        uuid file_id
        text reason
        text response
        uuid idempotency_key UK
        timestamptz created_at
        timestamptz updated_at
    }

    ATTENDANCE_EVENTS {
        uuid event_id PK
        uuid attendance_id FK
        varchar event_type
        attendance_status previous_status
        attendance_status new_status
        text reason
        uuid actor_id
        uuid correlation_id
        uuid idempotency_key UK
        timestamptz occurred_at
    }

    ATTENDANCES ||--o{ ABSENCE_JUSTIFICATIONS : "recebe justificativas"
    ATTENDANCES ||--o{ ATTENDANCE_EVENTS : "registra auditoria"
```

## 7. Reports

```mermaid
%%{init: { 'er': { 'layoutDirection': 'LR', 'nodeSpacing': 40, 'rankSpacing': 80 } }}%%
erDiagram
    REPORT_JOBS {
        uuid report_id PK
        uuid requested_by_id
        report_type type
        report_format format
        jsonb parameters
        report_status status
        text file_url
        bigint file_size_bytes
        text error_message
        int last_processed_cursor
        int progress
        varchar claimed_by_worker_id
        timestamptz claimed_at
        uuid idempotency_key UK
        timestamptz started_at
        timestamptz completed_at
        timestamptz expires_at
        timestamptz created_at
        timestamptz updated_at
    }

    REPORT_EVENTS {
        uuid event_id PK
        uuid report_id FK
        varchar event_type
        report_status previous_status
        report_status new_status
        text details
        uuid actor_id
        uuid correlation_id
        uuid idempotency_key UK
        timestamptz occurred_at
    }

    REPORT_JOBS ||--o{ REPORT_EVENTS : "registra ciclo de vida"
```

## 8. Visão Integrada Entre Bounded Contexts (Referências Lógicas)

```mermaid
%%{init: { 'er': { 'layoutDirection': 'LR', 'nodeSpacing': 45, 'rankSpacing': 90 } }}%%
erDiagram
    USERS ||..o| MEMBER_ACCOUNTS : "user_id (lógico)"
    MEMBERS ||..o{ ENROLLMENTS : "student_id (lógico)"
    MEMBERS ||..o{ CLASSROOM_SUBJECT_OFFERINGS : "teacher_id (lógico)"
    MEMBERS ||..o{ LESSONS : "member_id docente (lógico)"
    MEMBERS ||..o{ ATTENDANCES : "member_id aluno (lógico)"
    MEMBERS ||..o{ REPORT_JOBS : "requested_by_id (lógico)"
    COURSES ||..o{ ENROLLMENTS : "course_id (lógico)"
    CLASSROOM_GROUPS ||..o{ ENROLLMENTS : "classroom_group_id (lógico)"
    CLASSROOM_GROUPS ||..o{ LESSONS : "classroom_group_id (lógico)"
    SUBJECTS ||..o{ LESSONS : "subject_id (lógico)"
    LESSONS ||..o{ ATTENDANCES : "lesson_id (lógico)"
    USERS ||..o{ FILE_UPLOADS : "owner_user_id (lógico)"
    FILE_UPLOADS ||..o{ LESSONS : "file_ids (lógico)"
    FILE_UPLOADS ||..o| ABSENCE_JUSTIFICATIONS : "file_id (lógico)"
```

## 9. Infraestrutura: Reservas de Upload

```mermaid
erDiagram
    FILE_UPLOADS {
        uuid file_id PK
        file_upload_purpose purpose
        file_upload_status status
        uuid owner_user_id
        varchar original_file_name
        varchar content_type
        bigint declared_size_bytes
        bigint size_bytes
        uuid idempotency_key UK
        timestamptz expires_at
        timestamptz attached_at
        timestamptz released_at
        timestamptz created_at
        timestamptz updated_at
    }
```
