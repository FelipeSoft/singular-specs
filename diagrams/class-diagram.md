# Diagramas de Classes — Singular

> **Sistema de Gestão Acadêmica — Colégio Sanquim (Mogi Mirim – SP)**

Este documento apresenta os diagramas de classes em **Mermaid** (`classDiagram`) reconciliados com a especificação técnica, o schema PostgreSQL, os contratos da API REST e os cenários de teste do **Singular**, organizados por **Bounded Context**.

## 1. Bounded Context: Enrollments

```mermaid
classDiagram
    direction TB

    class EnrollmentStatus {
        PENDING
        ACTIVE
        LOCKED
        CANCELED
        COMPLETED
        FAILED
    }

    class EnrollmentEvent {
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
        +string statusReason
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
        +create(input) Enrollment
        +with(input) Enrollment
        +addSubject(subjectId) void
        +removeSubject(subjectId) void
        +activate() void
        +cancel(reason) void
        +lock(reason) void
        +reactivate() void
        +complete() void
        +fail() void
        +toSnapshot() EnrollmentProps
    }

    class EnrollmentRepository {
        +findById(enrollmentId) Enrollment
        +findByIdempotencyKey(idempotencyKey) Enrollment
        +findActiveOrPendingByStudentAndTerm(studentId, classroomGroupId, sortKey) Enrollment
        +findCompletedSubjectIdsByStudent(studentId) string[]
        +findManyByStudentId(studentId, page, pageSize) any
        +findActiveByClassroomAndSubject(classroomGroupId, subjectId) Enrollment[]
        +create(enrollment, auditMetadata) Enrollment
        +save(enrollment, auditMetadata) void
    }

    class DrizzleORMEnrollmentRepository {
        -any db
        +findById(enrollmentId) Enrollment
        +findByIdempotencyKey(idempotencyKey) Enrollment
        +findActiveOrPendingByStudentAndTerm(studentId, classroomGroupId, sortKey) Enrollment
        +findCompletedSubjectIdsByStudent(studentId) string[]
        +findManyByStudentId(studentId, page, pageSize) any
        +findActiveByClassroomAndSubject(classroomGroupId, subjectId) Enrollment[]
        +create(enrollment, auditMetadata) Enrollment
        +save(enrollment, auditMetadata) void
    }

    class CreateEnrollmentService {
        -any peopleManagementFacade
        -any academicCatalogFacade
        -EnrollmentsQueryFacade enrollmentsQueryFacade
        -EnrollmentRepository enrollmentRepository
        +execute(input) any
    }

    class ActivateEnrollmentService {
        -any academicCatalogFacade
        -EnrollmentRepository enrollmentRepository
        +execute(input) any
    }

    class AddEnrollmentSubjectService {
        -any academicCatalogFacade
        -EnrollmentRepository enrollmentRepository
        +execute(input) any
    }

    class RemoveEnrollmentSubjectService {
        -any academicCatalogFacade
        -EnrollmentRepository enrollmentRepository
        +execute(input) any
    }

    class LockEnrollmentService {
        -any academicCatalogFacade
        -EnrollmentRepository enrollmentRepository
        +execute(input) any
    }

    class ReactivateEnrollmentService {
        -any academicCatalogFacade
        -EnrollmentRepository enrollmentRepository
        +execute(input) any
    }

    class CancelEnrollmentService {
        -any academicCatalogFacade
        -EnrollmentRepository enrollmentRepository
        +execute(input) any
    }

    class ConcludeEnrollmentService {
        -any lessonsFacade
        -any attendanceTrackingFacade
        -EnrollmentRepository enrollmentRepository
        +execute(input) any
    }

    class GetEnrollmentService {
        -any peopleManagementFacade
        -EnrollmentRepository enrollmentRepository
        +execute(input) any
    }

    class EnrollmentsQueryFacade {
        -EnrollmentRepository enrollmentRepository
        +checkDuplicateEnrollmentInTerm(input) any
        +findEnrollmentByIdempotencyKey(idempotencyKey, correlationId) EnrollmentProps
        +getCompletedSubjectIdsForStudent(studentId, correlationId) string[]
    }

    class EnrollmentsFacade {
        -EnrollmentRepository enrollmentRepository
        +listActiveStudentsForClassroomSubject(input) any
        +validateActiveStudentEnrollment(input) any
        +hasActiveEnrollmentsForClassroom(input) any
        +getEnrollmentSnapshotsForReport(input) EnrollmentProps[]
    }

    class EnrollmentsDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +notFound(enrollmentId) EnrollmentsDomainError
        +duplicateEnrollmentInTerm(studentId, classroomGroupId, sortKey) EnrollmentsDomainError
        +invalidStateTransition(currentStatus, targetAction) EnrollmentsDomainError
        +optimisticLockConflict(classroomGroupId) EnrollmentsDomainError
        +studentNotEligible(studentId) EnrollmentsDomainError
        +classroomOrCourseUnavailable(classroomGroupId) EnrollmentsDomainError
        +subjectsValidationFailed(reasons) EnrollmentsDomainError
        +closurePrerequisitesNotMet(reasons) EnrollmentsDomainError
    }

    Enrollment --> EnrollmentProps : composes
    Enrollment --> EnrollmentStatus : uses
    Enrollment ..> CreateEnrollmentInput : creates from
    Enrollment ..> EnrollmentEvent : emits
    EnrollmentRepository <|.. DrizzleORMEnrollmentRepository : implements
    DrizzleORMEnrollmentRepository --> Enrollment : rehydrates
    CreateEnrollmentService --> EnrollmentsQueryFacade : queries
    CreateEnrollmentService --> EnrollmentRepository : persists
    ActivateEnrollmentService --> EnrollmentRepository : persists
    AddEnrollmentSubjectService --> EnrollmentRepository : persists
    RemoveEnrollmentSubjectService --> EnrollmentRepository : persists
    LockEnrollmentService --> EnrollmentRepository : persists
    ReactivateEnrollmentService --> EnrollmentRepository : persists
    CancelEnrollmentService --> EnrollmentRepository : persists
    ConcludeEnrollmentService --> EnrollmentRepository : persists
    GetEnrollmentService --> EnrollmentRepository : reads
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

## 2. Bounded Context: Lessons

```mermaid
classDiagram
    direction TB

    class LessonStatus {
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
        +create(input) Lesson
        +with(input) Lesson
        +teach(content, referenceDate) void
        +addFile(fileId) void
        +removeFile(fileId) void
        +cancel(reason) void
        +toSnapshot() LessonProps
    }

    class LessonRepository {
        +findById(lessonId) Lesson
        +findByIdempotencyKey(idempotencyKey) Lesson
        +findConflictingLessons(params) Lesson[]
        +findTaughtHistory(filter) any
        +hasScheduledLessonsByClassroomAndSubject(classroomGroupId, subjectId) boolean
        +hasLessonsBySubject(subjectId) boolean
        +create(lesson, auditMetadata) Lesson
        +save(lesson, auditMetadata) void
    }

    class DrizzleORMLessonRepository {
        -any db
        +findById(lessonId) Lesson
        +findByIdempotencyKey(idempotencyKey) Lesson
        +findConflictingLessons(params) Lesson[]
        +findTaughtHistory(filter) any
        +hasScheduledLessonsByClassroomAndSubject(classroomGroupId, subjectId) boolean
        +hasLessonsBySubject(subjectId) boolean
        +create(lesson, auditMetadata) Lesson
        +save(lesson, auditMetadata) void
    }

    class ScheduleLessonService {
        -any academicCatalogFacade
        -any peopleManagementFacade
        -any lessonsQueryFacade
        -LessonRepository lessonRepository
        +execute(input) any
    }

    class UpdateLessonService {
        -any lessonsQueryFacade
        -LessonRepository lessonRepository
        +execute(input) any
    }

    class AttachLessonMaterialService {
        -any storageFacade
        -LessonRepository lessonRepository
        +execute(input) any
    }

    class RemoveLessonMaterialService {
        -any storageFacade
        -LessonRepository lessonRepository
        +execute(input) any
    }

    class MarkLessonAsTaughtService {
        -any enrollmentsFacade
        -any attendanceTrackingFacade
        -LessonRepository lessonRepository
        +execute(input) any
    }

    class CancelLessonService {
        -any attendanceTrackingFacade
        -LessonRepository lessonRepository
        +execute(input) any
    }

    class GetLessonDetailsService {
        -any enrollmentsFacade
        -any storageFacade
        -LessonRepository lessonRepository
        +execute(input) any
    }

    class ListTaughtLessonsHistoryService {
        -any enrollmentsFacade
        -any academicCatalogFacade
        -LessonRepository lessonRepository
        +execute(input) any
    }

    class LessonsFacade {
        -LessonRepository lessonRepository
        +hasScheduledLessonsForEnrollment(input) any
        +hasScheduledLessonsForTeacher(input) any
        +hasLessonsForSubjectInCourse(input) any
        +areAllScheduledLessonsCompletedForClassroom(input) any
        +validateLessonForAttendance(input) any
        +validateStudentLessonAccess(input) any
    }

    class LessonsDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +notFound(lessonId) LessonsDomainError
        +materialNotFound(lessonId, fileId) LessonsDomainError
        +invalidStateTransition(currentStatus, targetAction) LessonsDomainError
        +scheduleConflict(scheduledFor, startTime, endTime) LessonsDomainError
        +outsideOperatingHours(scheduledFor, startTime, endTime) LessonsDomainError
        +futureLessonCannotBeTaught(lessonId, scheduledFor) LessonsDomainError
    }

    Lesson --> LessonProps : composes
    Lesson --> LessonStatus : uses
    Lesson ..> CreateLessonInput : creates from
    LessonRepository <|.. DrizzleORMLessonRepository : implements
    DrizzleORMLessonRepository --> Lesson : rehydrates
    ScheduleLessonService --> LessonRepository : persists
    UpdateLessonService --> LessonRepository : persists
    AttachLessonMaterialService --> LessonRepository : persists
    RemoveLessonMaterialService --> LessonRepository : persists
    MarkLessonAsTaughtService --> LessonRepository : persists
    CancelLessonService --> LessonRepository : persists
    GetLessonDetailsService --> LessonRepository : reads
    ListTaughtLessonsHistoryService --> LessonRepository : reads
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

## 3. Bounded Context: Attendance Tracking

```mermaid
classDiagram
    direction TB

    class AttendanceStatus {
        PENDING
        PRESENT
        ABSENT
        PARTIAL_ABSENCE
        EXCUSED_ABSENCE
    }

    class AbsenceJustificationStatus {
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
        +string fileId
        +string reason
        +string response
        +datetime createdAt
        +datetime updatedAt
    }

    class CreateAbsenceJustificationInput {
        +string fileId
        +string reason
    }

    class AbsenceJustification {
        -AbsenceJustificationProps props
        +create(input) AbsenceJustification
        +with(input) AbsenceJustification
        +approve(response) void
        +reject(response) void
        +toSnapshot() AbsenceJustificationProps
    }

    class Attendance {
        -AttendanceProps props
        +create(input) Attendance
        +with(input) Attendance
        +markAsPresent() void
        +markAsAbsent() void
        +markAsPartialAbsence() void
        +justifyAbsent(input) AbsenceJustification
        +markAsExcusedAbsence() void
        +toSnapshot() AttendanceProps
    }

    class AttendanceRepository {
        +findById(attendanceId) Attendance
        +findByLessonAndMember(lessonId, memberId) Attendance
        +findJustificationById(absenceJustificationId) AbsenceJustification
        +findJustificationByIdempotencyKey(idempotencyKey) AbsenceJustification
        +save(attendance, auditMetadata) void
        +saveJustification(justification, auditMetadata) void
        +approveJustificationAtomically(justification, attendance, auditMetadata) void
    }

    class DrizzleORMAttendanceRepository {
        -any db
        +findById(attendanceId) Attendance
        +findByLessonAndMember(lessonId, memberId) Attendance
        +findJustificationById(absenceJustificationId) AbsenceJustification
        +findJustificationByIdempotencyKey(idempotencyKey) AbsenceJustification
        +save(attendance, auditMetadata) void
        +saveJustification(justification, auditMetadata) void
        +approveJustificationAtomically(justification, attendance, auditMetadata) void
    }

    class RecordAttendanceService {
        -any lessonsFacade
        -any enrollmentsFacade
        -AttendanceRepository attendanceRepository
        +execute(input) any
    }

    class UpdateAttendanceService {
        -any lessonsFacade
        -any attendanceQueryFacade
        -AttendanceRepository attendanceRepository
        +execute(input) any
    }

    class RequestAbsenceJustificationService {
        -any lessonsFacade
        -any storageFacade
        -any attendanceQueryFacade
        -AttendanceRepository attendanceRepository
        +execute(input) any
    }

    class ApproveAbsenceJustificationService {
        -any attendanceQueryFacade
        -any academicCatalogFacade
        -AttendanceRepository attendanceRepository
        +execute(input) any
    }

    class RejectAbsenceJustificationService {
        -any attendanceQueryFacade
        -AttendanceRepository attendanceRepository
        +execute(input) any
    }

    class GetStudentAttendanceSummaryService {
        -any academicCatalogFacade
        -any enrollmentsFacade
        -AttendanceRepository attendanceRepository
        +execute(input) any
    }

    class AttendanceTrackingFacade {
        -AttendanceRepository attendanceRepository
        +evaluateEnrollmentAttendanceClosure(input) any
        +initializeLessonAttendance(input) any
        +cancelLessonAttendancePendencies(input) any
    }

    class AttendanceTrackingDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +attendanceNotFound(attendanceId) AttendanceTrackingDomainError
        +justificationNotFound(absenceJustificationId) AttendanceTrackingDomainError
        +lessonNotTaught(lessonId) AttendanceTrackingDomainError
        +invalidAttendanceTransition(currentStatus, targetStatus) AttendanceTrackingDomainError
        +pendingJustificationExists(attendanceId) AttendanceTrackingDomainError
        +justificationAlreadyDecided(absenceJustificationId, currentStatus) AttendanceTrackingDomainError
        +ineligibleStudentEnrollment(memberId, lessonId) AttendanceTrackingDomainError
        +deadlineExceeded(operation) AttendanceTrackingDomainError
    }

    Attendance --> AttendanceProps : composes
    Attendance --> AttendanceStatus : uses
    Attendance ..> CreateAttendanceInput : creates from
    Attendance "1" --> "0..*" AbsenceJustification : manages
    AbsenceJustification --> AbsenceJustificationProps : composes
    AbsenceJustification --> AbsenceJustificationStatus : uses
    AbsenceJustification ..> CreateAbsenceJustificationInput : creates from
    AttendanceRepository <|.. DrizzleORMAttendanceRepository : implements
    DrizzleORMAttendanceRepository --> Attendance : rehydrates
    DrizzleORMAttendanceRepository --> AbsenceJustification : rehydrates
    RecordAttendanceService --> AttendanceRepository : persists
    UpdateAttendanceService --> AttendanceRepository : persists
    RequestAbsenceJustificationService --> AttendanceRepository : persists
    ApproveAbsenceJustificationService --> AttendanceRepository : persists
    RejectAbsenceJustificationService --> AttendanceRepository : persists
    GetStudentAttendanceSummaryService --> AttendanceRepository : reads
    AttendanceTrackingFacade --> AttendanceRepository : reads/writes
    RecordAttendanceService ..> AttendanceTrackingDomainError : throws
    UpdateAttendanceService ..> AttendanceTrackingDomainError : throws
    RequestAbsenceJustificationService ..> AttendanceTrackingDomainError : throws
    ApproveAbsenceJustificationService ..> AttendanceTrackingDomainError : throws
    RejectAbsenceJustificationService ..> AttendanceTrackingDomainError : throws
    GetStudentAttendanceSummaryService ..> AttendanceTrackingDomainError : throws
```

## 4. Bounded Context: People Management

```mermaid
classDiagram
    direction TB

    class MemberStatus {
        ACTIVE
        INACTIVE
    }

    class MemberAffiliationType {
        STUDENT
        TEACHER
        COORDINATOR
        ADMINISTRATIVE_STAFF
    }

    class MemberProps {
        +string memberId
        +string userId
        +string cpf
        +string cnpj
        +string phoneCountryCode
        +string phoneAreaCode
        +string phoneNumber
        +string email
        +string addressStreet
        +string addressNumber
        +string addressComplement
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
        +string userId
        +string cpf
        +string cnpj
        +string phoneCountryCode
        +string phoneAreaCode
        +string phoneNumber
        +string email
        +string addressStreet
        +string addressNumber
        +string addressComplement
        +string addressNeighborhood
        +string addressCity
        +string addressState
        +string addressZipCode
        +string addressCountry
        +MemberAffiliationType memberAffiliationType
    }

    class Member {
        -MemberProps props
        +create(input) Member
        +with(input) Member
        +linkUser(userId) void
        +reactivate() void
        +inactivate() void
        +toSnapshot() MemberProps
    }

    class MemberRepository {
        +findById(memberId) Member
        +findByIdempotencyKey(idempotencyKey) Member
        +findByCpf(cpf) Member
        +findByCnpj(cnpj) Member
        +findByEmail(email) Member
        +findByUserId(userId) Member
        +create(member, idempotencyKey, auditMetadata) Member
        +save(member, auditMetadata) void
    }

    class DrizzleORMMemberRepository {
        -any db
        +findById(memberId) Member
        +findByIdempotencyKey(idempotencyKey) Member
        +findByCpf(cpf) Member
        +findByCnpj(cnpj) Member
        +findByEmail(email) Member
        +findByUserId(userId) Member
        +create(member, idempotencyKey, auditMetadata) Member
        +save(member, auditMetadata) void
    }

    class RegisterMemberService {
        -any iamFacade
        -PeopleQueryFacade peopleQueryFacade
        -MemberRepository memberRepository
        +execute(input) any
    }

    class LinkUserToMemberService {
        -any iamFacade
        -MemberRepository memberRepository
        +execute(input) any
    }

    class UpdateMemberDetailsService {
        -PeopleQueryFacade peopleQueryFacade
        -any iamFacade
        -MemberRepository memberRepository
        +execute(input) any
    }

    class InactivateMemberService {
        -any lessonsFacade
        -any iamFacade
        -MemberRepository memberRepository
        +execute(input) any
    }

    class ReactivateMemberService {
        -any iamFacade
        -MemberRepository memberRepository
        +execute(input) any
    }

    class GetMemberService {
        -PeopleQueryFacade peopleQueryFacade
        -MemberRepository memberRepository
        +execute(input) any
    }

    class PeopleManagementFacade {
        -MemberRepository memberRepository
        +validateMemberForEnrollment(input) any
        +validateStudentMembership(input) any
        +validateTeacherForAssignment(input) any
        +findMemberByUserId(userId, correlationId) any
        +validateRequesterScope(input) any
        +getMembersForReport(input) any
    }

    class PeopleQueryFacade {
        -MemberRepository memberRepository
        +findMemberByIdempotencyKey(input) MemberProps
        +checkMemberUniqueness(input) any
        +getMemberForAccess(input) any
    }

    class PeopleManagementDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +notFound(memberId) PeopleManagementDomainError
        +duplicateMember(fields) PeopleManagementDomainError
        +userAlreadyLinked(memberId, userId) PeopleManagementDomainError
        +invalidStatusTransition(currentStatus, targetStatus) PeopleManagementDomainError
        +incompatibleUserRole(role, affiliationType) PeopleManagementDomainError
        +blockingFutureLessons(memberId, lessonIds) PeopleManagementDomainError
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
    RegisterMemberService --> MemberRepository : persists
    LinkUserToMemberService --> MemberRepository : persists
    UpdateMemberDetailsService --> PeopleQueryFacade : queries
    UpdateMemberDetailsService --> MemberRepository : persists
    InactivateMemberService --> MemberRepository : persists
    ReactivateMemberService --> MemberRepository : persists
    GetMemberService --> PeopleQueryFacade : queries
    GetMemberService --> MemberRepository : reads
    RegisterMemberService ..> PeopleManagementDomainError : throws
    LinkUserToMemberService ..> PeopleManagementDomainError : throws
    UpdateMemberDetailsService ..> PeopleManagementDomainError : throws
    InactivateMemberService ..> PeopleManagementDomainError : throws
    ReactivateMemberService ..> PeopleManagementDomainError : throws
    GetMemberService ..> PeopleManagementDomainError : throws
```

## 5. Bounded Context: Identity & Access Management

```mermaid
classDiagram
    direction TB

    class UserRole {
        STUDENT
        TEACHER
        COORDINATOR
        ADMINISTRATIVE_STAFF
    }

    class UserStatus {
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
        +create(input) User
        +with(input) User
        +updateAuthenticationPair(email, newPassword) void
        +verifyPassword(plainPassword) boolean
        +inactivate() void
        +activate() void
        +toSnapshot() UserProps
    }

    class UserRepository {
        +findById(userId) User
        +findByIdempotencyKey(idempotencyKey) User
        +findByEmail(email) User
        +create(user, idempotencyKey, auditMetadata) User
        +save(user, auditMetadata) void
    }

    class DrizzleORMUserRepository {
        -any db
        +findById(userId) User
        +findByIdempotencyKey(idempotencyKey) User
        +findByEmail(email) User
        +create(user, idempotencyKey, auditMetadata) User
        +save(user, auditMetadata) void
    }

    class CreateUserService {
        -IamQueryFacade iamQueryFacade
        -UserRepository userRepository
        +execute(input) any
    }

    class AuthenticateUserService {
        -any peopleManagementFacade
        -TokenSignerFacade tokenSignerFacade
        -UserRepository userRepository
        +execute(input) any
    }

    class UpdateCredentialsService {
        -IamQueryFacade iamQueryFacade
        -UserRepository userRepository
        +execute(input) any
    }

    class InactivateUserService {
        -UserRepository userRepository
        +execute(input) any
    }

    class ActivateUserService {
        -UserRepository userRepository
        +execute(input) any
    }

    class IamQueryFacade {
        -UserRepository userRepository
        +findUserByIdempotencyKey(input) UserProps
        +checkEmailAvailability(input) any
    }

    class TokenSignerFacade {
        -any signingKeyOrConfig
        +signAccessToken(input) any
    }

    class IamFacade {
        -UserRepository userRepository
        -UpdateCredentialsService updateCredentialsService
        -InactivateUserService inactivateUserService
        -ActivateUserService activateUserService
        +validateUserForMemberLink(input) any
        +syncMemberEmail(input) any
        +revokeUserAccessForMember(input) any
        +restoreUserAccessForMember(input) any
    }

    class IamDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +userNotFound(userId) IamDomainError
        +emailAlreadyInUse(email) IamDomainError
        +selfInactivationForbidden(userId) IamDomainError
        +invalidStatusTransition(currentStatus, targetStatus) IamDomainError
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
    CreateUserService --> UserRepository : persists
    AuthenticateUserService --> UserRepository : reads
    AuthenticateUserService --> TokenSignerFacade : signs token
    UpdateCredentialsService --> IamQueryFacade : queries
    UpdateCredentialsService --> UserRepository : persists
    InactivateUserService --> UserRepository : persists
    ActivateUserService --> UserRepository : persists
    CreateUserService ..> IamDomainError : throws
    UpdateCredentialsService ..> IamDomainError : throws
    InactivateUserService ..> IamDomainError : throws
    ActivateUserService ..> IamDomainError : throws
```

## 6. Bounded Context: Academic Catalog

```mermaid
classDiagram
    direction TB

    class CourseStatus {
        ACTIVE
        INACTIVE
    }

    class ClassroomGroupStatus {
        OPEN
        IN_PROGRESS
        CLOSED
        CANCELED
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
        +create(input) Subject
        +with(input) Subject
        +updateDetails(name, workloadHours, sortKey) void
        +setPrerequisites(prerequisiteSubjectIds) void
        +toSnapshot() SubjectProps
    }

    class CourseProps {
        +string courseId
        +string name
        +string description
        +SubjectProps[] subjects
        +CourseStatus status
        +datetime createdAt
        +datetime updatedAt
    }

    class CreateCourseInput {
        +string name
        +string description
    }

    class Course {
        -CourseProps props
        +create(input) Course
        +with(input) Course
        +addSubject(input) Subject
        +removeSubject(subjectId) void
        +updateSubjectPrerequisites(subjectId, prerequisiteSubjectIds) void
        +updateDetails(name, description) void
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
        +ClassroomGroupStatus status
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
        +create(input) ClassroomGroup
        +with(input) ClassroomGroup
        +offerSubject(subjectId, teacherId, scheduleSlot) void
        +assignTeacher(subjectId, teacherId) void
        +reserveSeat() void
        +releaseSeat() void
        +startClasses() void
        +close() void
        +cancel() void
        +toSnapshot() ClassroomGroupProps
    }

    class CourseRepository {
        +findById(courseId) Course
        +findByIdempotencyKey(idempotencyKey) Course
        +findActiveByName(name, excludeCourseId) Course
        +create(course, idempotencyKey, auditMetadata) Course
        +save(course, auditMetadata) void
    }

    class DrizzleORMCourseRepository {
        -any db
        +findById(courseId) Course
        +findByIdempotencyKey(idempotencyKey) Course
        +findActiveByName(name, excludeCourseId) Course
        +create(course, idempotencyKey, auditMetadata) Course
        +save(course, auditMetadata) void
    }

    class ClassroomGroupRepository {
        +findById(classroomGroupId) ClassroomGroup
        +findByIdempotencyKey(idempotencyKey) ClassroomGroup
        +findTeacherScheduleConflicts(teacherId, academicTerm, scheduleSlot, excludeClassroomGroupId) ClassroomGroup[]
        +create(classroomGroup, idempotencyKey, auditMetadata) ClassroomGroup
        +save(classroomGroup, auditMetadata) void
        +saveWithOptimisticLock(classroomGroup, expectedVersion, auditMetadata) ClassroomGroup
    }

    class DrizzleORMClassroomGroupRepository {
        -any db
        +findById(classroomGroupId) ClassroomGroup
        +findByIdempotencyKey(idempotencyKey) ClassroomGroup
        +findTeacherScheduleConflicts(teacherId, academicTerm, scheduleSlot, excludeClassroomGroupId) ClassroomGroup[]
        +create(classroomGroup, idempotencyKey, auditMetadata) ClassroomGroup
        +save(classroomGroup, auditMetadata) void
        +saveWithOptimisticLock(classroomGroup, expectedVersion, auditMetadata) ClassroomGroup
    }

    class AcademicCatalogFacade {
        -CourseRepository courseRepository
        -ClassroomGroupRepository classroomGroupRepository
        +validateEnrollmentSelection(input) any
        +reserveClassroomSeat(input) any
        +releaseClassroomSeat(input) any
        +getTermMinimumRequirements(input) any
        +validateClassroomAndSubjectForLesson(input) any
        +getAttendanceMinimumThreshold(input) any
        +validateTeacherScope(input) any
        +checkClassroomClosureEligibility(input) any
    }

    class AcademicCatalogDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +courseNotFound(courseId) AcademicCatalogDomainError
        +classroomNotFound(classroomGroupId) AcademicCatalogDomainError
        +subjectNotFound(courseId, subjectId) AcademicCatalogDomainError
        +duplicateCourseName(name) AcademicCatalogDomainError
        +duplicateSubjectName(courseId, name) AcademicCatalogDomainError
        +scheduleSlotConflict(classroomGroupId, scheduleSlot) AcademicCatalogDomainError
        +invalidClassroomTransition(currentStatus, targetStatus) AcademicCatalogDomainError
        +optimisticLockConflict(classroomGroupId) AcademicCatalogDomainError
        +courseOrClassroomInvalid(reason) AcademicCatalogDomainError
        +invalidPrerequisites(reasons) AcademicCatalogDomainError
        +subjectInUse(subjectId, reasons) AcademicCatalogDomainError
        +classroomTransitionBlocked(reason) AcademicCatalogDomainError
    }

    Course --> CourseProps : composes
    Course --> CourseStatus : uses
    Course ..> CreateCourseInput : creates from
    Course "1" --> "0..*" Subject : contains
    Subject --> SubjectProps : composes
    ClassroomGroup --> ClassroomGroupProps : composes
    ClassroomGroup --> ClassroomGroupStatus : uses
    ClassroomGroup ..> CreateClassroomGroupInput : creates from
    CourseRepository <|.. DrizzleORMCourseRepository : implements
    ClassroomGroupRepository <|.. DrizzleORMClassroomGroupRepository : implements
    DrizzleORMCourseRepository --> Course : rehydrates
    DrizzleORMClassroomGroupRepository --> ClassroomGroup : rehydrates
    AcademicCatalogFacade --> CourseRepository : reads
    AcademicCatalogFacade --> ClassroomGroupRepository : reads/writes
```

## 7. Bounded Context: Reports

```mermaid
classDiagram
    direction TB

    class ReportStatus {
        PENDING
        PROCESSING
        COMPLETED
        FAILED
        EXPIRED
    }

    class ReportFormat {
        CSV
        PDF
    }

    class ReportType {
        ATTENDANCE_SHEET
        ENROLLMENT_LIST
        LESSON_LOG
        CLASSROOM_OCCUPANCY
    }

    class ReportEvent {
        ReportRequested
        ReportProcessingStarted
        ReportCompleted
        ReportFailed
        ReportExpired
    }

    class ReportProps {
        +string reportId
        +string requestedById
        +ReportType type
        +ReportFormat format
        +any parameters
        +ReportStatus status
        +string fileUrl
        +int fileSizeBytes
        +string errorMessage
        +datetime startedAt
        +datetime completedAt
        +datetime expiresAt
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
        +create(input) Report
        +with(input) Report
        +startProcessing() void
        +complete(fileUrl, fileSizeBytes) void
        +fail(errorMessage) void
        +expire() void
        +isReadyForDownload() boolean
        +toSnapshot() ReportProps
    }

    class ReportRepository {
        +findById(reportId) Report
        +findByIdempotencyKey(idempotencyKey) Report
        +claimNextPendingJob(workerId) Report
        +updateCheckpoint(reportId, lastProcessedCursor, processedRows) void
        +findExpiredCompletedReports(referenceDate, limit) Report[]
        +create(report, idempotencyKey, auditMetadata) Report
        +save(report, auditMetadata) void
    }

    class DrizzleORMReportRepository {
        -any db
        +findById(reportId) Report
        +findByIdempotencyKey(idempotencyKey) Report
        +claimNextPendingJob(workerId) Report
        +updateCheckpoint(reportId, lastProcessedCursor, processedRows) void
        +findExpiredCompletedReports(referenceDate, limit) Report[]
        +create(report, idempotencyKey, auditMetadata) Report
        +save(report, auditMetadata) void
    }

    class RequestReportService {
        -any peopleManagementFacade
        -any academicCatalogFacade
        -any reportsQueryFacade
        -any reportRendererFacade
        -ReportRepository reportRepository
        +execute(input) any
    }

    class ProcessReportJobService {
        -any reportsDataExtractorFacade
        -any reportRendererFacade
        -any storageFacade
        -ReportRepository reportRepository
        +execute(input) any
    }

    class CompleteOrFailReportService {
        -any storageFacade
        -ReportRepository reportRepository
        +execute(input) any
    }

    class DownloadReportService {
        -any storageFacade
        -ReportRepository reportRepository
        +execute(input) any
    }

    class ExpireReportService {
        -any storageFacade
        -ReportRepository reportRepository
        +execute(input) any
    }

    class ReportsDomainError {
        +string context
        +string code
        +string title
        +number statusCode
        +notFound(reportId) ReportsDomainError
        +reportNotReadyForDownload(reportId, status) ReportsDomainError
        +invalidReportTransition(currentStatus, targetStatus) ReportsDomainError
        +reportExpired(reportId) ReportsDomainError
        +invalidReportParameters(reasons) ReportsDomainError
    }

    Report --> ReportProps : composes
    Report --> ReportStatus : uses
    Report --> ReportFormat : uses
    Report --> ReportType : uses
    Report ..> CreateReportInput : creates from
    Report ..> ReportEvent : emits
    ReportRepository <|.. DrizzleORMReportRepository : implements
    DrizzleORMReportRepository --> Report : rehydrates
    RequestReportService --> ReportRepository : persists
    ProcessReportJobService --> ReportRepository : persists
    CompleteOrFailReportService --> ReportRepository : persists
    DownloadReportService --> ReportRepository : reads
    ExpireReportService --> ReportRepository : persists
    RequestReportService ..> ReportsDomainError : throws
    ProcessReportJobService ..> ReportsDomainError : throws
    CompleteOrFailReportService ..> ReportsDomainError : throws
    DownloadReportService ..> ReportsDomainError : throws
    ExpireReportService ..> ReportsDomainError : throws
```