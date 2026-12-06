# Diagramas de Classes — Singular

> **Sistema de Gestão Acadêmica — Colégio Sanquim (Mogi Mirim – SP)**

Este documento apresenta os diagramas de classes em **Mermaid** (`classDiagram`) derivados da especificação técnica do **Singular**, organizados por **Bounded Context** para manter a leitura limpa e respeitar o isolamento entre módulos.

---

## 1. Bounded Context: Enrollments

Responsável pelo ciclo de vida das matrículas (`Enrollment`), regras de enturmação, pré-requisitos, horários, reserva/liberação de vagas via *Facade* e trilha de eventos (`EnrollmentEvent`).

```mermaid
%%{init: { 'class': { 'nodeSpacing': 35, 'rankSpacing': 75 } }}%%
classDiagram
    direction LR

    class EnrollmentStatus {
        <<enumeration>>
        PENDING
        ACTIVE
        LOCKED
        CANCELED
        COMPLETED
        FAILED
    }

    class EnrollmentEvent {
        <<enumeration>>
        EnrollmentCreated
        EnrollmentActivated
        EnrollmentLocked
        EnrollmentCanceled
        EnrollmentCompleted
        EnrollmentFailed
    }

    class EnrollmentProps {
        +string enrollmentId
        +EnrollmentStatus status
        +string studentId
        +string courseId
        +string classroomGroupId
        +string[] subjectIds
        +number sortKey
        +string|null statusReason
        +datetime createdAt
        +datetime updatedAt
    }

    class CreateEnrollmentInput {
        +string idempotencyKey
        +string actorId
        +string correlationId
        +string studentId
        +string courseId
        +string classroomGroupId
        +string[] subjectIds
        +number sortKey
    }

    class Enrollment {
        -EnrollmentProps props
        +static create(input) Enrollment
        +static with(input EnrollmentProps) Enrollment
        +addSubject(subjectId string) void
        +removeSubject(subjectId string) void
        +activate() void
        +cancel(reason string) void
        +lock(reason? string) void
        +reactivate() void
        +complete() void
        +fail() void
        +toSnapshot() EnrollmentProps
    }

    class EnrollmentRepository {
        <<interface>>
        +findById(enrollmentId string) Promise~Enrollment|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~Enrollment|null~
        +findActiveOrPendingByStudentAndTerm(studentId string, classroomGroupId string, sortKey number) Promise~Enrollment|null~
        +findCompletedSubjectIdsByStudent(studentId string) Promise~string[]~
        +findManyByStudentId(studentId string, page number, pageSize number) Promise~any~
        +findActiveByClassroomAndSubject(classroomGroupId string, subjectId string) Promise~Enrollment[]~
        +create(enrollment Enrollment, auditMetadata any) Promise~Enrollment~
        +save(enrollment Enrollment, auditMetadata? any) Promise~void~
    }

    class DrizzleORMEnrollmentRepository {
        -any db
        +findById(enrollmentId string) Promise~Enrollment|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~Enrollment|null~
        +findActiveOrPendingByStudentAndTerm(studentId string, classroomGroupId string, sortKey number) Promise~Enrollment|null~
        +findCompletedSubjectIdsByStudent(studentId string) Promise~string[]~
        +findManyByStudentId(studentId string, page number, pageSize number) Promise~any~
        +findActiveByClassroomAndSubject(classroomGroupId string, subjectId string) Promise~Enrollment[]~
        +create(enrollment Enrollment, auditMetadata any) Promise~Enrollment~
        +save(enrollment Enrollment, auditMetadata? any) Promise~void~
    }

    class CreateEnrollmentService {
        -any peopleManagementFacade
        -any academicCatalogFacade
        -EnrollmentsQueryFacade enrollmentsQueryFacade
        +execute(input CreateEnrollmentInput) Promise~any~
    }

    class ActivateEnrollmentService {
        -any academicCatalogFacade
        +execute(input any) Promise~any~
    }

    class AddEnrollmentSubjectService {
        -any academicCatalogFacade
        +execute(input any) Promise~any~
    }

    class RemoveEnrollmentSubjectService {
        -any academicCatalogFacade
        +execute(input any) Promise~any~
    }

    class LockEnrollmentService {
        -any academicCatalogFacade
        +execute(input any) Promise~any~
    }

    class ReactivateEnrollmentService {
        -any academicCatalogFacade
        +execute(input any) Promise~any~
    }

    class CancelEnrollmentService {
        -any academicCatalogFacade
        +execute(input any) Promise~any~
    }

    class ConcludeEnrollmentService {
        -any lessonsFacade
        -any attendanceTrackingFacade
        +execute(input any) Promise~any~
    }

    class GetEnrollmentService {
        -any peopleManagementFacade
        +execute(input any) Promise~any~
    }

    class EnrollmentsQueryFacade {
        -EnrollmentRepository enrollmentRepository
        +checkDuplicateEnrollmentInTerm(input any) Promise~any~
        +findEnrollmentByIdempotencyKey(idempotencyKey string, correlationId string) Promise~EnrollmentProps|null~
        +getCompletedSubjectIdsForStudent(studentId string, correlationId string) Promise~string[]~
    }

    class EnrollmentsFacade {
        -EnrollmentRepository enrollmentRepository
        +listActiveStudentsForClassroomSubject(input any) Promise~any~
        +validateActiveStudentEnrollment(input any) Promise~any~
        +hasActiveEnrollmentsForClassroom(input any) Promise~any~
        +getEnrollmentSnapshotsForReport(input any) Promise~EnrollmentProps[]~
    }

    class EnrollmentsDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +static notFound(enrollmentId string) EnrollmentsDomainError
        +static duplicateEnrollmentInTerm(studentId string, classroomGroupId string, sortKey string) EnrollmentsDomainError
        +static invalidStateTransition(currentStatus string, targetAction string) EnrollmentsDomainError
        +static optimisticLockConflict(classroomGroupId string) EnrollmentsDomainError
        +static studentNotEligible(studentId string) EnrollmentsDomainError
        +static classroomOrCourseUnavailable(classroomGroupId string) EnrollmentsDomainError
        +static subjectsValidationFailed(reasons string[]) EnrollmentsDomainError
        +static closurePrerequisitesNotMet(reasons string[]) EnrollmentsDomainError
    }

    Enrollment --> EnrollmentProps : composes
    Enrollment --> EnrollmentStatus : uses
    Enrollment ..> CreateEnrollmentInput : creates from
    Enrollment ..> EnrollmentEvent : emits
    EnrollmentRepository <|.. DrizzleORMEnrollmentRepository : implements
    DrizzleORMEnrollmentRepository --> Enrollment : rehydrates
    CreateEnrollmentService --> EnrollmentsQueryFacade : queries
    EnrollmentsQueryFacade --> EnrollmentRepository : reads
    EnrollmentsFacade --> EnrollmentRepository : reads
    CreateEnrollmentService ..> EnrollmentsDomainError : throws
    ActivateEnrollmentService ..> EnrollmentsDomainError : throws
    AddEnrollmentSubjectService ..> EnrollmentsDomainError : throws
    RemoveEnrollmentSubjectService ..> EnrollmentsDomainError : throws
    LockEnrollmentService ..> EnrollmentsDomainError : throws
    ReactivateEnrollmentService ..> EnrollmentsDomainError : throws
    CancelEnrollmentService ..> EnrollmentsDomainError : throws
    ConcludeEnrollmentService ..> EnrollmentsDomainError : throws
    GetEnrollmentService ..> EnrollmentsDomainError : throws
```

---

## 2. Bounded Context: Lessons

Responsável pelo planejamento, atualização, materiais didáticos, realização (`TAUGHT`) e cancelamento (`CANCELED`) das aulas presenciais (`Lesson`).

```mermaid
%%{init: { 'class': { 'nodeSpacing': 35, 'rankSpacing': 75 } }}%%
classDiagram
    direction LR

    class LessonStatus {
        <<enumeration>>
        SCHEDULED
        TAUGHT
        CANCELED
    }

    class LessonProps {
        +string lessonId
        +LessonStatus status
        +string classroomGroupId
        +string subjectId
        +string memberId
        +string content
        +date scheduledFor
        +time startTime
        +time endTime
        +int lessonDurationMinutes
        +string[] fileIds
        +datetime createdAt
        +datetime updatedAt
    }

    class CreateLessonInput {
        +string classroomGroupId
        +string subjectId
        +string memberId
        +string content
        +date scheduledFor
        +time startTime
        +time endTime
        +int lessonDurationMinutes
    }

    class Lesson {
        -LessonProps props
        +static create(input CreateLessonInput) Lesson
        +static with(input LessonProps) Lesson
        +teach() void
        +addFile() void
        +removeFile(fileId string) void
        +cancel() void
    }

    class LessonRepository {
        <<interface>>
        +findById(lessonId string) Promise~Lesson|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~Lesson|null~
        +findConflictingLessons(params any) Promise~Lesson[]~
        +findTaughtHistory(filter any) Promise~any~
        +hasScheduledLessonsByClassroomAndSubject(classroomGroupId string, subjectId? string) Promise~boolean~
        +hasLessonsBySubject(subjectId string) Promise~boolean~
        +create(lesson Lesson, auditMetadata any) Promise~Lesson~
        +save(lesson Lesson, auditMetadata? any) Promise~void~
    }

    class DrizzleORMLessonRepository {
        -any db
        +findById(lessonId string) Promise~Lesson|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~Lesson|null~
        +findConflictingLessons(params any) Promise~Lesson[]~
        +findTaughtHistory(filter any) Promise~any~
        +hasScheduledLessonsByClassroomAndSubject(classroomGroupId string, subjectId? string) Promise~boolean~
        +hasLessonsBySubject(subjectId string) Promise~boolean~
        +create(lesson Lesson, auditMetadata any) Promise~Lesson~
        +save(lesson Lesson, auditMetadata? any) Promise~void~
    }

    class ScheduleLessonService {
        -any academicCatalogFacade
        -any peopleManagementFacade
        -any lessonsQueryFacade
        +execute(input any) Promise~any~
    }

    class UpdateLessonService {
        -any lessonsQueryFacade
        +execute(input any) Promise~any~
    }

    class AttachLessonMaterialService {
        -any storageFacade
        +execute(input any) Promise~any~
    }

    class RemoveLessonMaterialService {
        -any storageFacade
        +execute(input any) Promise~any~
    }

    class MarkLessonAsTaughtService {
        -any enrollmentsFacade
        -any attendanceTrackingFacade
        +execute(input any) Promise~any~
    }

    class CancelLessonService {
        -any attendanceTrackingFacade
        +execute(input any) Promise~any~
    }

    class GetLessonDetailsService {
        -any enrollmentsFacade
        -any storageFacade
        +execute(input any) Promise~any~
    }

    class ListTaughtLessonsHistoryService {
        -any enrollmentsFacade
        -any academicCatalogFacade
        +execute(input any) Promise~any~
    }

    class LessonsFacade {
        -LessonRepository lessonRepository
        +hasScheduledLessonsForEnrollment(input any) Promise~any~
        +hasScheduledLessonsForTeacher(input any) Promise~any~
        +hasLessonsForSubjectInCourse(input any) Promise~any~
        +areAllScheduledLessonsCompletedForClassroom(input any) Promise~any~
        +validateLessonForAttendance(input any) Promise~any~
        +validateStudentLessonAccess(input any) Promise~any~
    }

    class LessonsDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +static notFound(lessonId string) LessonsDomainError
        +static materialNotFound(lessonId string, fileId string) LessonsDomainError
        +static invalidStateTransition(currentStatus string, targetAction string) LessonsDomainError
        +static scheduleConflict(scheduledFor string, startTime string, endTime string) LessonsDomainError
        +static outsideOperatingHours(scheduledFor string, startTime string, endTime string) LessonsDomainError
        +static futureLessonCannotBeTaught(lessonId string, scheduledFor string) LessonsDomainError
    }

    Lesson --> LessonProps : composes
    Lesson --> LessonStatus : uses
    Lesson ..> CreateLessonInput : creates from
    LessonRepository <|.. DrizzleORMLessonRepository : implements
    DrizzleORMLessonRepository --> Lesson : rehydrates
    LessonsFacade --> LessonRepository : reads
    ScheduleLessonService ..> LessonsDomainError : throws
    UpdateLessonService ..> LessonsDomainError : throws
    AttachLessonMaterialService ..> LessonsDomainError : throws
    RemoveLessonMaterialService ..> LessonsDomainError : throws
    MarkLessonAsTaughtService ..> LessonsDomainError : throws
    CancelLessonService ..> LessonsDomainError : throws
    GetLessonDetailsService ..> LessonsDomainError : throws
    ListTaughtLessonsHistoryService ..> LessonsDomainError : throws
```

---

## 3. Bounded Context: Attendance Tracking

Responsável pelo controle de frequência (`Attendance`), justificativas de ausência (`AbsenceJustification`), cálculo percentual e deliberação de abonos.

```mermaid
%%{init: { 'class': { 'nodeSpacing': 35, 'rankSpacing': 75 } }}%%
classDiagram
    direction LR

    class AttendanceStatus {
        <<enumeration>>
        PENDING
        PRESENT
        ABSENT
        PARTIAL_ABSENCE
        EXCUSED_ABSENCE
    }

    class AbsenceJustificationStatus {
        <<enumeration>>
        PENDING
        APPROVED
        REJECTED
    }

    class AttendanceProps {
        +string attendanceId
        +AttendanceStatus status
        +string lessonId
        +string memberId
        +datetime createdAt
        +datetime updatedAt
    }

    class CreateAttendanceInput {
        +string lessonId
        +string memberId
    }

    class AbsenceJustificationProps {
        +string absenceJustificationId
        +string attendanceId
        +AbsenceJustificationStatus status
        +string|null fileId
        +string reason
        +string|null response
        +datetime createdAt
        +datetime updatedAt
    }

    class CreateAbsenceJustificationInput {
        +string|null fileId
        +string reason
    }

    class AbsenceJustification {
        -AbsenceJustificationProps props
        +static create(input CreateAbsenceJustificationInput) AbsenceJustification
        +static with(input AbsenceJustificationProps) AbsenceJustification
        +approve() void
        +reject() void
    }

    class Attendance {
        -AttendanceProps props
        +static create(input CreateAttendanceInput) Attendance
        +static with(input AttendanceProps) Attendance
        +markAsPresent() void
        +markAsAbsent() void
        +justifyAbsent(input CreateAbsenceJustificationInput) AbsenceJustification
        +markAsExcusedAbsence() void
    }

    class RecordAttendanceService {
        -any lessonsFacade
        -any enrollmentsFacade
        +execute(input any) Promise~any~
    }

    class UpdateAttendanceService {
        -any lessonsFacade
        -any attendanceQueryFacade
        +execute(input any) Promise~any~
    }

    class RequestAbsenceJustificationService {
        -any lessonsFacade
        -any storageFacade
        -any attendanceQueryFacade
        +execute(input any) Promise~any~
    }

    class ApproveAbsenceJustificationService {
        -any attendanceQueryFacade
        +execute(input any) Promise~any~
    }

    class RejectAbsenceJustificationService {
        -any attendanceQueryFacade
        +execute(input any) Promise~any~
    }

    class GetStudentAttendanceSummaryService {
        -any academicCatalogFacade
        -any enrollmentsFacade
        +execute(input any) Promise~any~
    }

    class AttendanceTrackingFacade {
        -any attendanceRepository
        +evaluateEnrollmentAttendanceClosure(input any) Promise~any~
        +initializeLessonAttendance(input any) Promise~any~
        +cancelLessonAttendancePendencies(input any) Promise~any~
    }

    class AttendanceTrackingDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +static attendanceNotFound(attendanceId string) AttendanceTrackingDomainError
        +static justificationNotFound(absenceJustificationId string) AttendanceTrackingDomainError
        +static lessonNotTaught(lessonId string) AttendanceTrackingDomainError
        +static invalidAttendanceTransition(currentStatus string, targetStatus string) AttendanceTrackingDomainError
        +static pendingJustificationExists(attendanceId string) AttendanceTrackingDomainError
        +static justificationAlreadyDecided(absenceJustificationId string, currentStatus string) AttendanceTrackingDomainError
        +static ineligibleStudentEnrollment(memberId string, lessonId string) AttendanceTrackingDomainError
        +static deadlineExceeded(operation string) AttendanceTrackingDomainError
    }

    Attendance --> AttendanceProps : composes
    Attendance --> AttendanceStatus : uses
    Attendance ..> CreateAttendanceInput : creates from
    Attendance "1" --> "0..*" AbsenceJustification : manages
    AbsenceJustification --> AbsenceJustificationProps : composes
    AbsenceJustification --> AbsenceJustificationStatus : uses
    AbsenceJustification ..> CreateAbsenceJustificationInput : creates from
    RecordAttendanceService ..> AttendanceTrackingDomainError : throws
    UpdateAttendanceService ..> AttendanceTrackingDomainError : throws
    RequestAbsenceJustificationService ..> AttendanceTrackingDomainError : throws
    ApproveAbsenceJustificationService ..> AttendanceTrackingDomainError : throws
    RejectAbsenceJustificationService ..> AttendanceTrackingDomainError : throws
    GetStudentAttendanceSummaryService ..> AttendanceTrackingDomainError : throws
```

---

## 4. Bounded Context: People Management

Responsável pelos cadastros e vínculos institucionais dos membros (`Member`) e integração com contas de usuário (`User`) via *Facade*.

```mermaid
%%{init: { 'class': { 'nodeSpacing': 35, 'rankSpacing': 75 } }}%%
classDiagram
    direction LR

    class MemberStatus {
        <<enumeration>>
        ACTIVE
        INACTIVE
    }

    class MemberAffiliationType {
        <<enumeration>>
        STUDENT
        TEACHER
        COORDINATOR
        ADMINISTRATIVE_STAFF
    }

    class MemberProps {
        +string memberId
        +string userId
        +string cpf
        +string|null cnpj
        +string phoneCountryCode
        +string phoneAreaCode
        +string phoneNumber
        +string email
        +string addressStreet
        +string addressNumber
        +string|null addressComplement
        +string addressNeighborhood
        +string addressCity
        +string addressState
        +string addressZipCode
        +string addressCountry
        +MemberStatus status
        +MemberAffiliationType memberAffiliationType
        +datetime createdAt
        +datetime updatedAt
    }

    class CreateMemberInput {
        +string|null userId
        +string cpf
        +string|null cnpj
        +string phoneCountryCode
        +string phoneAreaCode
        +string phoneNumber
        +string email
        +string addressStreet
        +string addressNumber
        +string|null addressComplement
        +string addressNeighborhood
        +string addressCity
        +string addressState
        +string addressZipCode
        +string addressCountry
        +MemberAffiliationType memberAffiliationType
    }

    class Member {
        -MemberProps props
        +static create(input CreateMemberInput) Member
        +static with(input MemberProps) Member
        +linkUser(userId string) void
        +reactivate() void
        +inactivate() void
    }

    class MemberRepository {
        <<interface>>
        +findById(memberId string) Promise~Member|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~Member|null~
        +findByCpf(cpf string) Promise~Member|null~
        +findByCnpj(cnpj string) Promise~Member|null~
        +findByEmail(email string) Promise~Member|null~
        +findByUserId(userId string) Promise~Member|null~
        +create(member Member, idempotencyKey string, auditMetadata any) Promise~Member~
        +save(member Member, auditMetadata? any) Promise~void~
    }

    class DrizzleORMMemberRepository {
        -any db
        +findById(memberId string) Promise~Member|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~Member|null~
        +findByCpf(cpf string) Promise~Member|null~
        +findByCnpj(cnpj string) Promise~Member|null~
        +findByEmail(email string) Promise~Member|null~
        +findByUserId(userId string) Promise~Member|null~
        +create(member Member, idempotencyKey string, auditMetadata any) Promise~Member~
        +save(member Member, auditMetadata? any) Promise~void~
    }

    class RegisterMemberService {
        -any iamFacade
        -PeopleQueryFacade peopleQueryFacade
        +execute(input any) Promise~any~
    }

    class LinkUserToMemberService {
        -any iamFacade
        +execute(input any) Promise~any~
    }

    class UpdateMemberDetailsService {
        -PeopleQueryFacade peopleQueryFacade
        -any iamFacade
        +execute(input any) Promise~any~
    }

    class InactivateMemberService {
        -any lessonsFacade
        -any iamFacade
        +execute(input any) Promise~any~
    }

    class ReactivateMemberService {
        -any iamFacade
        +execute(input any) Promise~any~
    }

    class GetMemberService {
        -PeopleQueryFacade peopleQueryFacade
        +execute(input any) Promise~any~
    }

    class PeopleManagementFacade {
        -MemberRepository memberRepository
        +validateMemberForEnrollment(input any) Promise~any~
        +validateStudentMembership(input any) Promise~any~
        +validateTeacherForAssignment(input any) Promise~any~
        +findMemberByUserId(userId string, correlationId string) Promise~any~
        +validateRequesterScope(input any) Promise~any~
        +getMembersForReport(input any) Promise~any~
    }

    class PeopleQueryFacade {
        -MemberRepository memberRepository
        +findMemberByIdempotencyKey(input any) Promise~MemberProps|null~
        +checkMemberUniqueness(input any) Promise~any~
        +getMemberForAccess(input any) Promise~any~
    }

    class PeopleManagementDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +static notFound(memberId string) PeopleManagementDomainError
        +static duplicateMember(fields string[]) PeopleManagementDomainError
        +static userAlreadyLinked(memberId string, userId string) PeopleManagementDomainError
        +static invalidStatusTransition(currentStatus string, targetStatus string) PeopleManagementDomainError
        +static incompatibleUserRole(role string, affiliationType string) PeopleManagementDomainError
        +static blockingFutureLessons(memberId string, lessonIds string[]) PeopleManagementDomainError
    }

    Member --> MemberProps : composes
    Member --> MemberStatus : uses
    Member --> MemberAffiliationType : uses
    Member ..> CreateMemberInput : creates from
    MemberRepository <|.. DrizzleORMMemberRepository : implements
    DrizzleORMMemberRepository --> Member : rehydrates
    PeopleManagementFacade --> MemberRepository : reads
    PeopleQueryFacade --> MemberRepository : reads
    RegisterMemberService --> PeopleQueryFacade : queries
    UpdateMemberDetailsService --> PeopleQueryFacade : queries
    GetMemberService --> PeopleQueryFacade : queries
    RegisterMemberService ..> PeopleManagementDomainError : throws
    LinkUserToMemberService ..> PeopleManagementDomainError : throws
    UpdateMemberDetailsService ..> PeopleManagementDomainError : throws
    InactivateMemberService ..> PeopleManagementDomainError : throws
    ReactivateMemberService ..> PeopleManagementDomainError : throws
    GetMemberService ..> PeopleManagementDomainError : throws
```

---

## 5. Bounded Context: Identity & Access Management

Responsável por contas de acesso (`User`), perfis (`UserRole`), status (`UserStatus`), autenticação, credenciais e emissão de tokens JWT.

```mermaid
%%{init: { 'class': { 'nodeSpacing': 35, 'rankSpacing': 75 } }}%%
classDiagram
    direction LR

    class UserRole {
        <<enumeration>>
        STUDENT
        TEACHER
        COORDINATOR
        ADMINISTRATIVE_STAFF
    }

    class UserStatus {
        <<enumeration>>
        ACTIVE
        INACTIVE
    }

    class UserProps {
        +string userId
        +string email
        +string passwordHash
        +UserRole role
        +UserStatus status
        +datetime createdAt
        +datetime updatedAt
    }

    class CreateUserInput {
        +string email
        +string plainPassword
        +UserRole role
    }

    class User {
        -UserProps props
        +static create(input CreateUserInput) User
        +static with(input UserProps) User
        +updateAuthenticationPair(email string|null, newPassword string|null) void
        +verifyPassword(plainPassword string) Promise~boolean~
    }

    class UserRepository {
        <<interface>>
        +findById(userId string) Promise~User|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~User|null~
        +findByEmail(email string) Promise~User|null~
        +create(user User, idempotencyKey string, auditMetadata any) Promise~User~
        +save(user User, auditMetadata? any) Promise~void~
    }

    class DrizzleORMUserRepository {
        -any db
        +findById(userId string) Promise~User|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~User|null~
        +findByEmail(email string) Promise~User|null~
        +create(user User, idempotencyKey string, auditMetadata any) Promise~User~
        +save(user User, auditMetadata? any) Promise~void~
    }

    class CreateUserService {
        -IamQueryFacade iamQueryFacade
        +execute(input any) Promise~any~
    }

    class AuthenticateUserService {
        -any peopleManagementFacade
        -TokenSignerFacade tokenSignerFacade
        +execute(input any) Promise~any~
    }

    class UpdateCredentialsService {
        -IamQueryFacade iamQueryFacade
        +execute(input any) Promise~any~
    }

    class InactivateUserService {
        +execute(input any) Promise~any~
    }

    class ActivateUserService {
        +execute(input any) Promise~any~
    }

    class IamQueryFacade {
        -UserRepository userRepository
        +findUserByIdempotencyKey(input any) Promise~UserProps|null~
        +checkEmailAvailability(input any) Promise~any~
    }

    class TokenSignerFacade {
        -any signingKeyOrConfig
        +signAccessToken(input any) Promise~any~
    }

    class IamFacade {
        -UserRepository userRepository
        -UpdateCredentialsService updateCredentialsService
        -InactivateUserService inactivateUserService
        -ActivateUserService activateUserService
        +validateUserForMemberLink(input any) Promise~any~
        +syncMemberEmail(input any) Promise~any~
        +revokeUserAccessForMember(input any) Promise~any~
        +restoreUserAccessForMember(input any) Promise~any~
    }

    class IamDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +static userNotFound(userId string) IamDomainError
        +static emailAlreadyInUse(email string) IamDomainError
        +static selfInactivationForbidden(userId string) IamDomainError
        +static invalidStatusTransition(currentStatus string, targetStatus string) IamDomainError
    }

    User --> UserProps : composes
    User --> UserRole : uses
    User --> UserStatus : uses
    User ..> CreateUserInput : creates from
    UserRepository <|.. DrizzleORMUserRepository : implements
    DrizzleORMUserRepository --> User : rehydrates
    IamQueryFacade --> UserRepository : reads
    IamFacade --> UserRepository : uses
    IamFacade --> UpdateCredentialsService : delegates
    IamFacade --> InactivateUserService : delegates
    IamFacade --> ActivateUserService : delegates
    CreateUserService --> IamQueryFacade : queries
    UpdateCredentialsService --> IamQueryFacade : queries
    AuthenticateUserService --> TokenSignerFacade : signs token
    CreateUserService ..> IamDomainError : throws
    UpdateCredentialsService ..> IamDomainError : throws
    InactivateUserService ..> IamDomainError : throws
    ActivateUserService ..> IamDomainError : throws
```

---

## 6. Bounded Context: Academic Catalog

Responsável por cursos (`Course`), disciplinas e pré-requisitos (`Subject`) e turmas (`ClassroomGroup`) com ofertas e controle otimista de vagas.

```mermaid
%%{init: { 'class': { 'nodeSpacing': 35, 'rankSpacing': 75 } }}%%
classDiagram
    direction LR

    class CourseStatus {
        <<enumeration>>
        ACTIVE
        INACTIVE
    }

    class SubjectProps {
        +string subjectId
        +string courseId
        +string name
        +int workloadHours
        +number sortKey
        +string[] prerequisiteSubjectIds
        +datetime createdAt
        +datetime updatedAt
    }

    class Subject {
        -SubjectProps props
        +static create(input any) Subject
        +static with(input SubjectProps) Subject
        +updateDetails(name string, workloadHours int, sortKey number) void
        +setPrerequisites(prerequisiteSubjectIds string[]) void
        +toSnapshot() SubjectProps
    }

    class CourseProps {
        +string courseId
        +string name
        +string|null description
        +SubjectProps[] subjects
        +CourseStatus status
        +datetime createdAt
        +datetime updatedAt
    }

    class CreateCourseInput {
        +string name
        +string|null description
    }

    class Course {
        -CourseProps props
        +static create(input CreateCourseInput) Course
        +static with(input CourseProps) Course
        +addSubject(input any) Subject
        +removeSubject(subjectId string) void
        +updateSubjectPrerequisites(subjectId string, prerequisiteSubjectIds string[]) void
        +updateDetails(name string, description string|null) void
        +activate() void
        +inactivate() void
        +toSnapshot() CourseProps
    }

    class ClassroomGroupProps {
        +string classroomGroupId
        +string courseId
        +string academicTerm
        +number sortKey
        +int maxCapacity
        +int enrolledCount
        +any[] offerings
        +string status
        +int version
        +datetime createdAt
        +datetime updatedAt
    }

    class CreateClassroomGroupInput {
        +string courseId
        +string academicTerm
        +number sortKey
        +int maxCapacity
    }

    class ClassroomGroup {
        -ClassroomGroupProps props
        +static create(input CreateClassroomGroupInput) ClassroomGroup
        +static with(input ClassroomGroupProps) ClassroomGroup
        +offerSubject(subjectId string, teacherId string, scheduleSlot string) void
        +assignTeacher(subjectId string, teacherId string) void
        +reserveSeat() void
        +releaseSeat() void
        +startClasses() void
        +close() void
        +cancel() void
        +toSnapshot() ClassroomGroupProps
    }

    class CourseRepository {
        <<interface>>
        +findById(courseId string) Promise~Course|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~Course|null~
        +findActiveByName(name string, excludeCourseId? string) Promise~Course|null~
        +create(course Course, idempotencyKey string, auditMetadata any) Promise~Course~
        +save(course Course, auditMetadata? any) Promise~void~
    }

    class DrizzleORMCourseRepository {
        -any db
        +findById(courseId string) Promise~Course|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~Course|null~
        +findActiveByName(name string, excludeCourseId? string) Promise~Course|null~
        +create(course Course, idempotencyKey string, auditMetadata any) Promise~Course~
        +save(course Course, auditMetadata? any) Promise~void~
    }

    class ClassroomGroupRepository {
        <<interface>>
        +findById(classroomGroupId string) Promise~ClassroomGroup|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~ClassroomGroup|null~
        +findTeacherScheduleConflicts(teacherId string, academicTerm string, scheduleSlot string, excludeClassroomGroupId? string) Promise~ClassroomGroup[]~
        +create(classroomGroup ClassroomGroup, idempotencyKey string, auditMetadata any) Promise~ClassroomGroup~
        +save(classroomGroup ClassroomGroup, auditMetadata? any) Promise~void~
        +saveWithOptimisticLock(classroomGroup ClassroomGroup, expectedVersion number, auditMetadata? any) Promise~ClassroomGroup~
    }

    class DrizzleORMClassroomGroupRepository {
        -any db
        +findById(classroomGroupId string) Promise~ClassroomGroup|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~ClassroomGroup|null~
        +findTeacherScheduleConflicts(teacherId string, academicTerm string, scheduleSlot string, excludeClassroomGroupId? string) Promise~ClassroomGroup[]~
        +create(classroomGroup ClassroomGroup, idempotencyKey string, auditMetadata any) Promise~ClassroomGroup~
        +save(classroomGroup ClassroomGroup, auditMetadata? any) Promise~void~
        +saveWithOptimisticLock(classroomGroup ClassroomGroup, expectedVersion number, auditMetadata? any) Promise~ClassroomGroup~
    }

    class AcademicCatalogFacade {
        -CourseRepository courseRepository
        -any subjectRepository
        -ClassroomGroupRepository classroomGroupRepository
        +validateEnrollmentSelection(input any) Promise~any~
        +reserveClassroomSeat(input any) Promise~any~
        +releaseClassroomSeat(input any) Promise~any~
        +getTermMinimumRequirements(input any) Promise~any~
        +validateClassroomAndSubjectForLesson(input any) Promise~any~
        +getAttendanceMinimumThreshold(input any) Promise~any~
        +validateTeacherScope(input any) Promise~any~
        +checkClassroomClosureEligibility(input any) Promise~any~
    }

    class AcademicCatalogDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +static courseNotFound(courseId string) AcademicCatalogDomainError
        +static classroomNotFound(classroomGroupId string) AcademicCatalogDomainError
        +static subjectNotFound(courseId string, subjectId string) AcademicCatalogDomainError
        +static duplicateCourseName(name string) AcademicCatalogDomainError
        +static duplicateSubjectName(courseId string, name string) AcademicCatalogDomainError
        +static scheduleSlotConflict(classroomGroupId string, scheduleSlot string) AcademicCatalogDomainError
        +static invalidClassroomTransition(currentStatus string, targetStatus string) AcademicCatalogDomainError
        +static optimisticLockConflict(classroomGroupId string) AcademicCatalogDomainError
        +static courseOrClassroomInvalid(reason string) AcademicCatalogDomainError
        +static invalidPrerequisites(reasons string[]) AcademicCatalogDomainError
        +static subjectInUse(subjectId string, reasons string[]) AcademicCatalogDomainError
        +static classroomTransitionBlocked(reason string) AcademicCatalogDomainError
    }

    Course --> CourseProps : composes
    Course --> CourseStatus : uses
    Course ..> CreateCourseInput : creates from
    Course "1" --> "0..*" Subject : contains
    Subject --> SubjectProps : composes
    ClassroomGroup --> ClassroomGroupProps : composes
    ClassroomGroup ..> CreateClassroomGroupInput : creates from
    CourseRepository <|.. DrizzleORMCourseRepository : implements
    ClassroomGroupRepository <|.. DrizzleORMClassroomGroupRepository : implements
    DrizzleORMCourseRepository --> Course : rehydrates
    DrizzleORMClassroomGroupRepository --> ClassroomGroup : rehydrates
    AcademicCatalogFacade --> CourseRepository : reads
    AcademicCatalogFacade --> ClassroomGroupRepository : reads/writes
```

---

## 7. Bounded Context: Reports

Responsável pela solicitação, processamento em lotes com *checkpoints* no PostgreSQL, conclusão/falha, download via *presigned URL* e expiração dos relatórios (`Report`).

```mermaid
%%{init: { 'class': { 'nodeSpacing': 35, 'rankSpacing': 75 } }}%%
classDiagram
    direction LR

    class ReportStatus {
        <<enumeration>>
        PENDING
        PROCESSING
        COMPLETED
        FAILED
        EXPIRED
    }

    class ReportFormat {
        <<enumeration>>
        CSV
        PDF
    }

    class ReportType {
        <<enumeration>>
        ATTENDANCE_SHEET
        ENROLLMENT_LIST
        LESSON_LOG
        CLASSROOM_OCCUPANCY
    }

    class ReportEvent {
        <<enumeration>>
        ReportRequested
        ReportProcessingStarted
        ReportCompleted
        ReportFailed
    }

    class ReportProps {
        +string reportId
        +string requestedById
        +ReportType type
        +ReportFormat format
        +any parameters
        +ReportStatus status
        +string|null fileUrl
        +int|null fileSizeBytes
        +string|null errorMessage
        +datetime|null startedAt
        +datetime|null completedAt
        +datetime|null expiresAt
        +datetime createdAt
        +datetime updatedAt
        +int progress
        +int lastProcessedCursor
    }

    class CreateReportInput {
        +string requestedById
        +ReportType type
        +ReportFormat format
        +any parameters
    }

    class Report {
        -ReportProps props
        +static create(input CreateReportInput) Report
        +static with(input ReportProps) Report
        +startProcessing() void
        +complete(fileUrl string, fileSizeBytes int) void
        +fail(errorMessage string) void
        +expire() void
        +isReadyForDownload() boolean
        +toSnapshot() ReportProps
    }

    class ReportRepository {
        <<interface>>
        +findById(reportId string) Promise~Report|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~Report|null~
        +claimNextPendingJob(workerId string) Promise~Report|null~
        +updateCheckpoint(reportId string, lastProcessedCursor string|null, processedRows number) Promise~void~
        +findExpiredCompletedReports(referenceDate datetime, limit number) Promise~Report[]~
        +create(report Report, idempotencyKey string, auditMetadata any) Promise~Report~
        +save(report Report, auditMetadata? any) Promise~void~
    }

    class DrizzleORMReportRepository {
        -any db
        +findById(reportId string) Promise~Report|null~
        +findByIdempotencyKey(idempotencyKey string) Promise~Report|null~
        +claimNextPendingJob(workerId string) Promise~Report|null~
        +updateCheckpoint(reportId string, lastProcessedCursor string|null, processedRows number) Promise~void~
        +findExpiredCompletedReports(referenceDate datetime, limit number) Promise~Report[]~
        +create(report Report, idempotencyKey string, auditMetadata any) Promise~Report~
        +save(report Report, auditMetadata? any) Promise~void~
    }

    class RequestReportService {
        -any peopleManagementFacade
        -any academicCatalogFacade
        -any reportsQueryFacade
        -any reportRendererFacade
        +execute(input any) Promise~any~
    }

    class ProcessReportJobService {
        -any reportsDataExtractorFacade
        -any reportRendererFacade
        -any storageFacade
        +execute(input any) Promise~any~
    }

    class CompleteOrFailReportService {
        -any storageFacade
        +execute(input any) Promise~any~
    }

    class DownloadReportService {
        -any storageFacade
        +execute(input any) Promise~any~
    }

    class ExpireReportService {
        -any storageFacade
        +execute(input any) Promise~any~
    }

    class ReportsDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +static notFound(reportId string) ReportsDomainError
        +static reportNotReadyForDownload(reportId string, status string) ReportsDomainError
        +static invalidReportTransition(currentStatus string, targetStatus string) ReportsDomainError
        +static reportExpired(reportId string) ReportsDomainError
        +static invalidReportParameters(reasons string[]) ReportsDomainError
    }

    Report --> ReportProps : composes
    Report --> ReportStatus : uses
    Report --> ReportFormat : uses
    Report --> ReportType : uses
    Report ..> CreateReportInput : creates from
    Report ..> ReportEvent : emits
    ReportRepository <|.. DrizzleORMReportRepository : implements
    DrizzleORMReportRepository --> Report : rehydrates
    RequestReportService ..> ReportsDomainError : throws
    ProcessReportJobService ..> ReportsDomainError : throws
    CompleteOrFailReportService ..> ReportsDomainError : throws
    DownloadReportService ..> ReportsDomainError : throws
    ExpireReportService ..> ReportsDomainError : throws
```