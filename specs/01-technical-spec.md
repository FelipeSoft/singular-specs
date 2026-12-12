# Especificação Técnica — Singular
> **Sistema de Gestão Acadêmica — Colégio Sanquim (Mogi Mirim – SP)**

# Sumário

- [1. Contexto](#1-contexto)
  - [1.1 Visão Geral e Escopo](#11-visão-geral-e-escopo)
  - [1.2 Linguagem Ubíqua (Glossário de Domínio)](#12-linguagem-ubíqua-glossário-de-domínio)
  - [1.3 Atores e Permissões (RBAC)](#13-atores-e-permissões-rbac)
- [2. Requisitos Funcionais](#2-requisitos-funcionais)
  - [2.1 Gestão de Matrículas](#21-gestão-de-matrículas)
  - [2.2 Gestão de Aulas](#22-gestão-de-aulas)
  - [2.3 Controle de Frequência](#23-controle-de-frequência)
- [3. Requisitos Não Funcionais](#3-requisitos-não-funcionais)
  - [3.1 Desempenho e Concorrência](#31-desempenho-e-concorrência)
  - [3.2 Segurança e Controle de Acesso](#32-segurança-e-controle-de-acesso)
  - [3.3 Disponibilidade e Confiabilidade](#33-disponibilidade-e-confiabilidade)
  - [3.4 Usabilidade e Interoperabilidade](#34-usabilidade-e-interoperabilidade)
- [4. Modelo de Domínio (DDD)](#4-modelo-de-domínio-ddd)
  - [4.1 Bounded Context: Enrollments](#41-bounded-context-enrollments)
    - [4.1.1 Enrollment «Aggregate Root»](#411-enrollment-aggregate-root)
    - [4.1.2 EnrollmentProps «Snapshot»](#412-enrollmentprops-snapshot)
    - [4.1.3 CreateEnrollmentInput «DTO»](#413-createenrollmentinput-dto)
    - [4.1.4 EnrollmentStatus «Enum»](#414-enrollmentstatus-enum)
    - [4.1.5 EnrollmentEvent «Domain Event»](#415-enrollmentevent-domain-event)
    - [4.1.6 CreateEnrollmentService «Application Service»](#416-createenrollmentservice-application-service)
    - [4.1.7 ActivateEnrollmentService «Application Service»](#417-activateenrollmentservice-application-service)
    - [4.1.8 AddEnrollmentSubjectService «Application Service»](#418-addenrollmentSubjectservice-application-service)
    - [4.1.9 RemoveEnrollmentSubjectService «Application Service»](#419-removeenrollmentsubjectservice-application-service)
    - [4.1.10 LockEnrollmentService «Application Service»](#4110-lockenrollmentservice-application-service)
    - [4.1.11 ReactivateEnrollmentService «Application Service»](#4111-reactivateenrollmentservice-application-service)
    - [4.1.12 CancelEnrollmentService «Application Service»](#4112-cancelenrollmentservice-application-service)
    - [4.1.13 ConcludeEnrollmentService «Application Service»](#4113-concludeenrollmentservice-application-service)
    - [4.1.14 GetEnrollmentService «Application Service»](#4114-getenrollmentservice-application-service)
    - [4.1.15 EnrollmentRepository «Repository Interface»](#4115-enrollmentrepository-repository-interface)
    - [4.1.16 DrizzleORMEnrollmentRepository «Repository Implementation»](#4116-drizzleormenrollmentrepository-repository-implementation)
    - [4.1.17 EnrollmentsQueryFacade «Facade»](#4117-enrollmentsqueryfacade-facade)
    - [4.1.18 EnrollmentsFacade «Facade»](#4118-enrollmentsfacade-facade)
    - [4.1.19 EnrollmentsDomainError «DomainError»](#4119-enrollmentsdomainerror-domainerror)
    - [4.1.20 ListEnrollmentsService «Application Service»](#4120-listenrollmentsservice-application-service)
    - [4.1.21 EnrollmentLockRequest «Value Object»](#4121-enrollmentlockrequest-value-object)
    - [4.1.22 EnrollmentLockRequestStatus «Enum»](#4122-enrollmentlockrequeststatus-enum)
    - [4.1.23 RequestEnrollmentLockService «Application Service»](#4123-requestenrollmentlockservice-application-service)
    - [4.1.24 CancelEnrollmentLockRequestService «Application Service»](#4124-cancelenrollmentlockrequestservice-application-service)
    - [4.1.25 ApproveEnrollmentLockRequestService «Application Service»](#4125-approveenrollmentlockrequestservice-application-service)
    - [4.1.26 RejectEnrollmentLockRequestService «Application Service»](#4126-rejectenrollmentlockrequestservice-application-service)
  - [4.2 Bounded Context: Lessons](#42-bounded-context-lessons)
    - [4.2.1 Lesson «Aggregate Root»](#421-lesson-aggregate-root)
    - [4.2.2 LessonProps «Snapshot»](#422-lessonprops-snapshot)
    - [4.2.3 CreateLessonInput «DTO»](#423-createlessoninput-dto)
    - [4.2.4 LessonStatus «Enum»](#424-lessonstatus-enum)
    - [4.2.5 ScheduleLessonService «Application Service»](#425-schedulelessonservice-application-service)
    - [4.2.6 UpdateLessonService «Application Service»](#426-updatelessonservice-application-service)
    - [4.2.7 AttachLessonMaterialService «Application Service»](#427-attachlessonmaterialservice-application-service)
    - [4.2.8 RemoveLessonMaterialService «Application Service»](#428-removelessonmaterialservice-application-service)
    - [4.2.9 MarkLessonAsTaughtService «Application Service»](#429-marklessonastaughtservice-application-service)
    - [4.2.10 CancelLessonService «Application Service»](#4210-cancellessonservice-application-service)
    - [4.2.11 GetLessonDetailsService «Application Service»](#4211-getlessondetailsservice-application-service)
    - [4.2.12 ListTaughtLessonsHistoryService «Application Service»](#4212-listtaughtlessonshistoryservice-application-service)
    - [4.2.13 LessonRepository «Repository Interface»](#4213-lessonrepository-repository-interface)
    - [4.2.14 DrizzleORMLessonRepository «Repository Implementation»](#4214-drizzleormlessonrepository-repository-implementation)
    - [4.2.15 LessonsFacade «Facade»](#4215-lessonsfacade-facade)
    - [4.2.16 LessonsDomainError «DomainError»](#4216-lessonsdomainerror-domainerror)
    - [4.2.17 RemoveLessonService «Application Service»](#4217-removelessonservice-application-service)
    - [4.2.18 LessonsQueryFacade «Facade»](#4218-lessonsqueryfacade-facade)
    - [4.2.19 ListLessonsService «Application Service»](#4219-listlessonsservice-application-service)
  - [4.3 Bounded Context: Attendance Tracking](#43-bounded-context-attendance-tracking)
    - [4.3.1 Attendance «Aggregate Root»](#431-attendance-aggregate-root)
    - [4.3.2 AttendanceProps «Snapshot»](#432-attendanceprops-snapshot)
    - [4.3.3 CreateAttendanceInput «DTO»](#433-createattendanceinput-dto)
    - [4.3.4 AttendanceStatus «Enum»](#434-attendancestatus-enum)
    - [4.3.5 AbsenceJustification «Entity»](#435-absencejustification-entity)
    - [4.3.6 AbsenceJustificationProps «Snapshot»](#436-absencejustificationprops-snapshot)
    - [4.3.7 CreateAbsenceJustificationInput «DTO»](#437-createabsencejustificationinput-dto)
    - [4.3.8 AbsenceJustificationStatus «Enum»](#438-absencejustificationstatus-enum)
    - [4.3.9 RecordAttendanceService «Application Service»](#439-recordattendanceservice-application-service)
    - [4.3.10 UpdateAttendanceService «Application Service»](#4310-updateattendanceservice-application-service)
    - [4.3.11 RequestAbsenceJustificationService «Application Service»](#4311-requestabsencejustificationservice-application-service)
    - [4.3.12 ApproveAbsenceJustificationService «Application Service»](#4312-approveabsencejustificationservice-application-service)
    - [4.3.13 RejectAbsenceJustificationService «Application Service»](#4313-rejectabsencejustificationservice-application-service)
    - [4.3.14 GetStudentAttendanceSummaryService «Application Service»](#4314-getstudentattendancesummaryservice-application-service)
    - [4.3.15 AttendanceTrackingFacade «Facade»](#4315-attendancetrackingfacade-facade)
    - [4.3.16 AttendanceTrackingDomainError «DomainError»](#4316-attendancetrackingdomainerror-domainerror)
    - [4.3.17 AttendanceQueryFacade «Facade»](#4317-attendancequeryfacade-facade)
    - [4.3.18 ListAbsenceJustificationsService «Application Service»](#4318-listabsencejustificationsservice-application-service)
  - [4.4 Bounded Context: People Management](#44-bounded-context-people-management)
    - [4.4.1 Member «Aggregate Root»](#441-member-aggregate-root)
    - [4.4.2 MemberProps «Snapshot»](#442-memberprops-snapshot)
    - [4.4.3 CreateMemberInput «DTO»](#443-creatememberinput-dto)
    - [4.4.4 MemberStatus «Enum»](#444-memberstatus-enum)
    - [4.4.5 MemberAffiliationType «Enum»](#445-memberaffiliationtype--enum)
    - [4.4.6 RegisterMemberService «Application Service»](#446-registermemberservice-application-service)
    - [4.4.7 LinkUserToMemberService «Application Service»](#447-linkusertomemberservice-application-service)
    - [4.4.8 UpdateMemberDetailsService «Application Service»](#448-updatememberdetailsservice-application-service)
    - [4.4.9 InactivateMemberService «Application Service»](#449-inactivatememberservice-application-service)
    - [4.4.10 ReactivateMemberService «Application Service»](#4410-reactivatememberservice-application-service)
    - [4.4.11 GetMemberService «Application Service»](#4411-getmemberservice-application-service)
    - [4.4.12 MemberRepository «Repository Interface»](#4412-memberrepository-repository-interface)
    - [4.4.13 DrizzleORMMemberRepository «Repository Implementation»](#4413-drizzleormmemberrepository-repository-implementation)
    - [4.4.14 PeopleManagementFacade «Facade»](#4414-peoplemanagementfacade-facade)
    - [4.4.15 PeopleQueryFacade «Facade»](#4415-peoplequeryfacade-facade)
    - [4.4.16 PeopleManagementDomainError «DomainError»](#4416-peoplemanagementdomainerror-domainerror)
    - [4.4.17 ListLinkableUsersService «Application Service»](#4417-listlinkableusersservice-application-service)
    - [4.4.18 ChangeMemberAffiliationsService «Application Service»](#4418-changememberaffiliationsservice-application-service)
  - [4.5 Bounded Context: Identity & Access Management](#45-bounded-context-identity--access-management)
    - [4.5.1 User «Aggregate Root»](#451-user-aggregate-root)
    - [4.5.2 UserProps «Snapshot»](#452-userprops-snapshot)
    - [4.5.3 CreateUserInput «DTO»](#453-createuserinput-dto)
    - [4.5.4 UserRole «Enum»](#454-userrole-enum)
    - [4.5.5 UserStatus «Enum»](#455-userstatus-enum)
    - [4.5.6 CreateUserService «Application Service»](#456-createuserservice-application-service)
    - [4.5.7 AuthenticateUserService «Application Service»](#457-authenticateuserservice-application-service)
    - [4.5.8 UpdateCredentialsService «Application Service»](#458-updatecredentialsservice-application-service)
    - [4.5.9 InactivateUserService «Application Service»](#459-inactivateuserservice-application-service)
    - [4.5.10 ActivateUserService «Application Service»](#4510-activateuserservice-application-service)
    - [4.5.11 UserRepository «Repository Interface»](#4511-userrepository-repository-interface)
    - [4.5.12 DrizzleORMUserRepository «Repository Implementation»](#4512-drizzleormuserrepository-repository-implementation)
    - [4.5.13 IamQueryFacade «Facade»](#4513-iamqueryfacade-facade)
    - [4.5.14 TokenSignerFacade «Facade»](#4514-tokensignerfacade-facade)
    - [4.5.15 IamFacade «Facade»](#4515-iamfacade-facade)
    - [4.5.16 IamDomainError «DomainError»](#4516-iamdomainerror-domainerror)
    - [4.5.17 ListUsersService «Application Service»](#4517-listusersservice-application-service)
    - [4.5.18 AccessTokenVerifier «Infrastructure Adapter»](#4518-accesstokenverifier-infrastructure-adapter)
    - [4.5.19 UserAccessPolicy «Domain Policy»](#4519-useraccesspolicy-domain-policy)
    - [4.5.20 GetCurrentUserService «Application Service»](#4520-getcurrentuserservice-application-service)
  - [4.6 Bounded Context: Academic Catalog](#46-bounded-context-academic-catalog)
    - [4.6.1 Course «Aggregate Root»](#461-course-aggregate-root)
    - [4.6.2 CourseProps «Snapshot»](#462-courseprops-snapshot)
    - [4.6.3 CreateCourseInput «DTO»](#463-createcourseinput-dto)
    - [4.6.4 CourseStatus «Enum»](#464-coursestatus-enum)
    - [4.6.5 Subject «Entity»](#465-subject-entity)
    - [4.6.6 SubjectProps «Snapshot»](#466-subjectprops-snapshot)
    - [4.6.7 ClassroomGroup «Aggregate Root»](#467-classroomgroup-aggregate-root)
    - [4.6.8 ClassroomGroupProps «Snapshot»](#468-classroomgroupprops-snapshot)
    - [4.6.9 CreateClassroomGroupInput «DTO»](#469-createclassroomgroupinput-dto)
    - [4.6.10 CreateCourseService «Application Service»](#4610-createcourseservice-application-service)
    - [4.6.11 UpdateCourseDetailsService «Application Service»](#4611-updatecoursedetailsservice-application-service)
    - [4.6.12 ActivateCourseService «Application Service»](#4612-activatecourseservice-application-service)
    - [4.6.13 InactivateCourseService «Application Service»](#4613-inactivatecourseservice-application-service)
    - [4.6.14 AddCourseSubjectService «Application Service»](#4614-addcoursesubjectservice-application-service)
    - [4.6.15 UpdateCourseSubjectPrerequisitesService «Application Service»](#4615-updatecourseSubjectprerequisitesservice-application-service)
    - [4.6.16 RemoveCourseSubjectService «Application Service»](#4616-removecoursesubjectservice-application-service)
    - [4.6.17 CreateClassroomGroupService «Application Service»](#4617-createclassroomgroupservice-application-service)
    - [4.6.18 OfferClassroomSubjectService «Application Service»](#4618-offerclassroomsubjectservice-application-service)
    - [4.6.19 AssignClassroomTeacherService «Application Service»](#4619-assignclassroomteacherservice-application-service)
    - [4.6.20 ReserveClassroomSeatService «Application Service»](#4620-reserveclassroomseatservice-application-service)
    - [4.6.21 ReleaseClassroomSeatService «Application Service»](#4621-releaseclassroomseatservice-application-service)
    - [4.6.22 StartClassroomClassesService «Application Service»](#4622-startclassroomclassesservice-application-service)
    - [4.6.23 CloseClassroomGroupService «Application Service»](#4623-closeclassroomgroupservice-application-service)
    - [4.6.24 CancelClassroomGroupService «Application Service»](#4624-cancelclassroomgroupservice-application-service)
    - [4.6.25 GetClassroomGroupService «Application Service»](#4625-getclassroomgroupservice-application-service)
    - [4.6.26 CourseRepository «Repository Interface»](#4626-courserepository-repository-interface)
    - [4.6.27 DrizzleORMCourseRepository «Repository Implementation»](#4627-drizzleormcourserepository-repository-implementation)
    - [4.6.28 ClassroomGroupRepository «Repository Interface»](#4628-classroomgrouprepository-repository-interface)
    - [4.6.29 DrizzleORMClassroomGroupRepository «Repository Implementation»](#4629-drizzleormclassroomgrouprepository-repository-implementation)
    - [4.6.30 AcademicCatalogFacade «Facade»](#4630-academiccatalogfacade-facade)
    - [4.6.31 AcademicCatalogDomainError «DomainError»](#4631-academiccatalogdomainerror-domainerror)
    - [4.6.32 AcademicCatalogQueryFacade «Facade»](#4632-academiccatalogqueryfacade-facade)
  - [4.7 Bounded Context: Reports](#47-bounded-context-reports)
    - [4.7.1 Report «Aggregate Root»](#471-report-aggregate-root)
    - [4.7.2 ReportProps «Snapshot»](#472-reportprops-snapshot)
    - [4.7.3 CreateReportInput «DTO»](#473-createreportinput-dto)
    - [4.7.4 ReportStatus «Enum»](#474-reportstatus-enum)
    - [4.7.5 ReportFormat «Enum»](#475-reportformat-enum)
    - [4.7.6 ReportType «Enum»](#476-reporttype-enum)
    - [4.7.7 ReportEvent «Domain Event»](#477-reportevent-domain-event)
    - [4.7.8 RequestReportService «Application Service»](#478-requestreportservice-application-service)
    - [4.7.9 ProcessReportJobService «Application Service»](#479-processreportjobservice-application-service)
    - [4.7.10 CompleteOrFailReportService «Application Service»](#4710-completeorfailreportservice-application-service)
    - [4.7.11 DownloadReportService «Application Service»](#4711-downloadreportservice-application-service)
    - [4.7.12 ExpireReportService «Application Service»](#4712-expirereportservice-application-service)
    - [4.7.13 ReportRepository «Repository Interface»](#4713-reportrepository-repository-interface)
    - [4.7.14 DrizzleORMReportRepository «Repository Implementation»](#4714-drizzleormreportrepository-repository-implementation)
    - [4.7.15 ReportsDomainError «DomainError»](#4715-reportsdomainerror-domainerror)
    - [4.7.16 ReportsQueryFacade «Facade»](#4716-reportsqueryfacade-facade)
    - [4.7.17 ReportsDataExtractorFacade «Facade»](#4717-reportsdataextractorfacade-facade)
    - [4.7.18 ReportRendererFacade «Facade»](#4718-reportrendererfacade-facade)
    - [4.7.19 ListReportsService «Application Service»](#4719-listreportsservice-application-service)
  - [4.8 Infraestrutura Compartilhada](#48-infraestrutura-compartilhada)
    - [4.8.1 ObjectStorageFacade «Facade»](#481-objectstoragefacade-facade)
    - [4.8.2 FileUploadPurpose «Enum»](#482-fileuploadpurpose-enum)
    - [4.8.3 FileUploadStatus «Enum»](#483-fileuploadstatus-enum)
    - [4.8.4 FileUploadProps «Snapshot»](#484-fileuploadprops-snapshot)
    - [4.8.5 FileUploadFacade «Facade»](#485-fileuploadfacade-facade)
    - [4.8.6 FileUploadRepository «Repository Interface»](#486-fileuploadrepository-repository-interface)
    - [4.8.7 FileUploadError «DomainError»](#487-fileuploaderror-domainerror)
- [5. Contratos de Operação (Restrições e Garantias)](#5-contratos-de-operação-restrições-e-garantias)
  - [5.1 Contratos de Matrículas (Enrollments)](#51-contratos-de-matrículas-enrollments)
  - [5.2 Contratos de Aulas (Lessons)](#52-contratos-de-aulas-lessons)
  - [5.3 Contratos de Frequência e Justificativas (Attendance Tracking)](#53-contratos-de-frequência-e-justificativas-attendance-tracking)
  - [5.4 Contratos de Gestão de Pessoas (People Management)](#54-contratos-de-gestão-de-pessoas-people-management)
  - [5.5 Contratos de Identidade e Acesso (Identity & Access Management)](#55-contratos-de-identidade-e-acesso-identity--access-management)
  - [5.6 Contratos de Catálogo Acadêmico (Academic Catalog)](#56-contratos-de-catálogo-acadêmico-academic-catalog)
  - [5.7 Contratos de Relatórios (Reports)](#57-contratos-de-relatórios-reports)
- [6. Máquinas de Estados](#6-máquinas-de-estados)
  - [6.1 Ciclo de Vida da Matrícula (EnrollmentStatus)](#61-ciclo-de-vida-da-matrícula-enrollmentstatus)
  - [6.2 Ciclo de Vida da Aula (LessonStatus)](#62-ciclo-de-vida-da-aula-lessonstatus)
  - [6.3 Ciclo de Vida da Frequência (AttendanceStatus)](#63-ciclo-de-vida-da-frequência-attendancestatus)
  - [6.4 Ciclo de Vida da Justificativa de Falta (AbsenceJustificationStatus)](#64-ciclo-de-vida-da-justificativa-de-falta-absencejustificationstatus)
  - [6.5 Ciclo de Vida da Turma (ClassroomGroupStatus)](#65-ciclo-de-vida-da-turma-classroomgroupstatus)
  - [6.6 Ciclo de Vida do Relatório (ReportStatus)](#66-ciclo-de-vida-do-relatório-reportstatus)
  - [6.7 Ciclo de Vida do Pedido de Trancamento (EnrollmentLockRequestStatus)](#67-ciclo-de-vida-do-pedido-de-trancamento-enrollmentlockrequeststatus)
- [7. Desenho Arquitetural](#7-desenho-arquitetural)
  - [7.1 Visão Macro (System Design e Topologia)](#71-visão-macro-system-design-e-topologia)
  - [7.2 Visão Micro (Arquitetura Interna e Bounded Contexts)](#72-visão-micro-arquitetura-interna-e-bounded-contexts)
    - [7.2.1 Matriz de Costuras entre Contextos](#721-matriz-de-costuras-entre-contextos)
    - [7.2.2 Facades Internas (não são costuras)](#722-facades-internas-não-são-costuras)
    - [7.2.3 Do Stub à Facade Real (ADR-023)](#723-do-stub-à-facade-real-adr-023)
  - [7.3 Estratégia de Persistência e Banco de Dados](#73-estratégia-de-persistência-e-banco-de-dados)
  - [7.4 Segurança, Autenticação e Observabilidade](#74-segurança-autenticação-e-observabilidade)
  - [7.5 Registros de Decisão Arquitetural (ADRs)](#75-registros-de-decisão-arquitetural-adrs)
    - [ADR-001: Escolha da Stack Tecnológica (React + Node.js/Fastify + PostgreSQL)](#adr-001-escolha-da-stack-tecnológica-react--nodejsfastify--postgresql)
    - [ADR-002: Adoção de MVC Adaptado com DDD e Isolamento via Facades](#adr-002-adoção-de-mvc-adaptado-com-ddd-e-isolamento-via-facades)
    - [ADR-003: Controle de Concorrência Otimista no Saldo de Vagas](#adr-003-controle-de-concorrência-otimista-no-saldo-de-vagas)
    - [ADR-004: Estratégia de Indexação e Paginação (Sem Cache Distribuído)](#adr-004-estratégia-de-indexação-e-paginação-sem-cache-distribuído)
    - [ADR-005: Comunicação Síncrona em Memória entre Módulos (Sem Mensageria Externa)](#adr-005-comunicação-síncrona-em-memória-entre-módulos-sem-mensageria-externa)
    - [ADR-006: Geração Assíncrona de Relatórios com Fila e Checkpoints no PostgreSQL](#adr-006-geração-assíncrona-de-relatórios-com-fila-e-checkpoints-no-postgresql)
    - [ADR-007: Adoção do Drizzle ORM como Camada de Acesso a Dados](#adr-007-adoção-do-drizzle-orm-como-camada-de-acesso-a-dados)
    - [ADR-008: Adoção de UUIDv7 para Chaves Primárias](#adr-008-adoção-de-uuidv7-para-chaves-primárias)
    - [ADR-009: Idempotência via Header HTTP e Restrição Única nas Tabelas de Domínio/Auditoria](#adr-009-idempotência-via-header-http-e-restrição-única-nas-tabelas-de-domínioauditoria)
    - [ADR-010: Observabilidade com Pino, S3 Log Archive e Script CLI Local (Sem APM ou AWS Athena)](#adr-010-observabilidade-com-pino-s3-log-archive-e-script-cli-local-sem-apm-ou-aws-athena)
    - [ADR-011: Hash de Senha `Argon2id` Assíncrono (antiga A1)](#adr-011-hash-de-senha-argon2id-assíncrono-antiga-a1)
    - [ADR-012: Sessão Stateless com JWT em Cookie `HttpOnly` (antiga A5)](#adr-012-sessão-stateless-com-jwt-em-cookie-httponly-antiga-a5)
    - [ADR-013: Chave de Idempotência e Trilha de Auditoria em Todos os Comandos (antigas A3 e A4)](#adr-013-chave-de-idempotência-e-trilha-de-auditoria-em-todos-os-comandos-antigas-a3-e-a4)
    - [ADR-014: Hierarquia de Perfis na Gestão de Contas (antiga A6)](#adr-014-hierarquia-de-perfis-na-gestão-de-contas-antiga-a6)
    - [ADR-015: Constraints `UNIQUE` Nomeadas e Semântica de Replay (antiga A7)](#adr-015-constraints-unique-nomeadas-e-semântica-de-replay-antiga-a7)
    - [ADR-016: Transação Compartilhada entre Bounded Contexts e Facades de Comando Idempotentes (antiga B6)](#adr-016-transação-compartilhada-entre-bounded-contexts-e-facades-de-comando-idempotentes-antiga-b6)
    - [ADR-017: Datas nas Respostas e nos DTOs de Saída (antiga A8)](#adr-017-datas-nas-respostas-e-nos-dtos-de-saída-antiga-a8)
    - [ADR-018: `MemberSummary` com Perfil Único (antiga B7)](#adr-018-membersummary-com-perfil-único-antiga-b7)
    - [ADR-019: Credenciais de Conta Inativa São Imutáveis (antiga B3)](#adr-019-credenciais-de-conta-inativa-são-imutáveis-antiga-b3)
    - [ADR-020: Padrão Único de Paginação e Consulta de Listagens](#adr-020-padrão-único-de-paginação-e-consulta-de-listagens)
    - [ADR-021: Estrutura de Código Oficial e Proibição de Templates Novos](#adr-021-estrutura-de-código-oficial-e-proibição-de-templates-novos)
    - [ADR-022: Códigos de Erro Genéricos Seguem o Nome Real do Status HTTP](#adr-022-códigos-de-erro-genéricos-seguem-o-nome-real-do-status-http)
    - [ADR-023: Costuras entre Contextos com Contrato, Stub e Troca na Composição](#adr-023-costuras-entre-contextos-com-contrato-stub-e-troca-na-composição)
    - [ADR-024: `ObjectStorageFacade` como Porta Compartilhada em `src/shared/storage/`](#adr-024-objectstoragefacade-como-porta-compartilhada-em-srcsharedstorage)
    - [ADR-025: Upload Direto ao S3 com Reserva de `fileId`](#adr-025-upload-direto-ao-s3-com-reserva-de-fileid)
    - [ADR-026: MinIO em Desenvolvimento e CORS do Bucket só para *POST*](#adr-026-minio-em-desenvolvimento-e-cors-do-bucket-só-para-post)
    - [ADR-027: Stack e Estrutura de Pastas do Frontend (`singular/web`)](#adr-027-stack-e-estrutura-de-pastas-do-frontend-singularweb)
    - [ADR-028: Rota `GET /api/v1/auth/me` para Restaurar a Sessão do SPA](#adr-028-rota-get-apiv1authme-para-restaurar-a-sessão-do-spa)
    - [ADR-029: Contato do Aluno nas Listagens via `PeopleManagementFacade.getMemberContacts`](#adr-029-contato-do-aluno-nas-listagens-via-peoplemanagementfacadegetmembercontacts)
    - [ADR-030: Trancamento Pedido pelo Aluno Passa por Aprovação (Caixa de Entrada)](#adr-030-trancamento-pedido-pelo-aluno-passa-por-aprovação-caixa-de-entrada)
    - [ADR-031: Sala na Aula e Detalhe da Aula com URLs dos Materiais](#adr-031-sala-na-aula-e-detalhe-da-aula-com-urls-dos-materiais)
    - [ADR-032: Testes E2E do Frontend com Playwright](#adr-032-testes-e2e-do-frontend-com-playwright)
    - [ADR-033: Revogar Acesso de Professor Consulta Aulas Futuras](#adr-033-revogar-acesso-de-professor-consulta-aulas-futuras)
    - [ADR-035: Pessoa com Vários Vínculos e Uma Conta por Vínculo](#adr-035-pessoa-com-vários-vínculos-e-uma-conta-por-vínculo)

# 1. Contexto

## 1.1 Visão Geral e Escopo
Sistema web de gestão acadêmica presencial desenvolvido para o **Colégio Sanquim** (Mogi Mirim – SP), abrangendo Ensino Fundamental II, Ensino Médio, pré-vestibular e cursos livres de empreendedorismo.
* **Horário de Operação:** Segunda a sexta-feira (07h00 às 17h00) e sábados (07h00 às 14h00).
* **Idioma e Plataforma:** Língua portuguesa (`pt-BR`), acessível via navegadores modernos (Chrome, Firefox, Edge, Safari) exclusivamente por usuários autenticados.
* **Dentro do Escopo:** Gestão de matrículas e vagas, planejamento e execução de aulas presenciais, anexos de materiais, controle de frequência, justificativas de ausência e relatórios pedagógicos.
* **Fora do Escopo (Não Implementar):** Recursos de ensino remoto (aulas online, videoaulas, transmissões ao vivo ou salas virtuais) e integrações financeiras/biblioteca nesta versão.

## 1.2 Linguagem Ubíqua (Glossário de Domínio)
* **Disciplina (`Subject`):** Unidade curricular que compõe a matriz de um curso.
* **Turma (`ClassroomGroup`):** Grupo de alunos vinculados a uma disciplina em um determinado período letivo (semestre/trimestre).
* **Matrícula (`Enrollment`):** Matrícula dos alunos com todo o ciclo de vida no curso.
* **Aula: (`Lesson`)** Aula planejada, efetivamente realizada (com conteúdo e anexos) ou suspensa mediante registro/justificativa.
* **Frequência (`Attendance`):** Registro de presença por aula ministrada, classificado estritamente em:
  * **Presente**: Compareceu normalmente.
  * **Falta**: Ausente sem justificativa.
  * **Ausência Parcial**: Chegou atrasado ou saiu antes do término.
  * **Falta Justificada**: Ausência com documento comprobatório enviado pelo aluno e validado pela instituição (`AbsenceJustification`).

## 1.3 Atores e Permissões (RBAC)
* **Funcionário da Secretaria (`ADMINISTRATIVE_STAFF`):** Cadastra/edita usuários, realiza e atualiza matrículas, apoia chamadas, gerencia trancamentos, valida justificativas de ausência e gera relatórios administrativos.
* **Coordenador Pedagógico (`COORDINATOR`):** Supervisiona cursos e turmas, cancela matrículas (parcial ou total), planeja/cancela aulas, autoriza alterações especiais e acompanha indicadores de frequência.
* **Professor (`TEACHER`):** Visualiza suas turmas, registra planos de aula, marca aulas como ministradas ou canceladas, adiciona conteúdos/anexos e lança a frequência diária.
* **Aluno (`STUDENT`):** Consulta suas matrículas e disciplinas ativas, acessa planos de aula e materiais, acompanha sua frequência, envia justificativas de ausência com documentos comprobatórios e solicita o trancamento da própria matrícula (a secretaria ou a coordenação aprova, ADR-030).

> Os perfis do sistema são **somente** `STUDENT`, `TEACHER`, `COORDINATOR` e `ADMINISTRATIVE_STAFF` (enum `user_role`). Não existe perfil `SECRETARY` nem `ADMIN`.

---

# 2. Requisitos Funcionais
## 2.1 Gestão de Matrículas
- **Matricular Aluno:** O sistema deve permitir ao funcionário da secretaria realizar a matrícula de um aluno em disciplinas disponíveis, validando pré-requisitos, choques de horário e disponibilidade de vagas.
- **Atualizar Matrícula:** O sistema deve permitir que o funcionário atualize a matrícula do aluno, adicionando ou removendo disciplinas, conforme regras de período e limites de créditos.
- **Cancelar Matrícula:** O sistema deve permitir que o coordenador cancele a matrícula de um aluno, liberando a vaga quando ocupada e registrando o motivo no histórico. A remoção parcial de disciplinas segue as regras de atualização de matrícula.
- **Trancar Matrícula:** O sistema deve permitir ao funcionário da secretaria ou ao coordenador trancar a matrícula do curso, liberando as vagas/vínculos ativos da turma atual e alterando o status acadêmico para trancada (`LOCKED`) sem apagar o histórico.
- **Solicitar Trancamento:** O sistema deve permitir ao aluno pedir o trancamento da própria matrícula ativa, informando o motivo, e desistir do pedido enquanto ele estiver pendente. O pedido fica pendente na caixa de entrada da secretaria e da coordenação, que o aprova (a matrícula é trancada nesse momento) ou o reprova com parecer. O estado do pedido fica na própria matrícula, e só pode haver um pedido pendente por matrícula (ADR-030).
- **Identificar o Aluno nas Listagens:** As listagens de matrículas, frequência, justificativas de falta e solicitações de trancamento devem mostrar nome completo, e-mail e telefone do aluno, para diferenciar alunos com nomes parecidos (ADR-029).
- **Consultar Matrícula:** O sistema deve permitir a consulta às matrículas ativas ou históricas de um aluno, exibindo dados conforme o perfil de acesso do usuário.

## 2.2 Gestão de Aulas
- **Adicionar Aula:** O sistema deve permitir ao professor ou coordenador agendar uma nova aula, vinculando-a a uma turma, com verificação de conflitos e reserva de recursos.
- **Atualizar Aula:** O sistema deve permitir a edição dos dados de uma aula não ministrada (data, horário, local, conteúdo planejado), respeitando prazos e permissões.
- **Remover Aula:** O sistema deve permitir a remoção de uma aula do cronograma antes que ela chegue ao conhecimento dos professores.
- **Cancelar Aula:** O sistema deve permitir cancelar uma aula futura, exigindo ou não justificativa conforme regra institucional, desde que ela ainda não tenha sido ministrada ou já esteja cancelada
- **Definir Aula Ministrada:** O sistema deve permitir ao professor alterar o status de uma aula agendada para "Ministrada", desde que a data seja válida e a aula ainda não tenha esse status, e adicionar o conteúdo ministrado, registrando texto descritivo e materiais de apoio.
- **Visualizar Detalhes da Aula:** O sistema deve permitir que professores, alunos e coordenadores visualizem os dados detalhados de aulas realizadas ou agendadas, conforme o perfil de acesso.
- **Consultar Histórico de Aulas Ministradas:** O sistema deve permitir a consulta ao histórico de aulas ministradas, com dados agregados e detalhados, e possibilidade de exportação controlada conforme permissão.

## 2.3 Controle de Frequência
- **Registrar Frequência:** O sistema deve permitir ao professor registrar a presença ou falta dos alunos matriculados em uma aula ministrada, validando se a aula pertence à sua turma e se está dentro do prazo de lançamento.
- **Atualizar Frequência:** O sistema deve permitir a alteração de registros de frequência já lançados (ex.: correção de presença/falta), respeitando prazos regimentais e permissões do perfil (professor ou coordenador).
- **Justificar Frequência:** O sistema deve permitir que o aluno solicite justificativa de falta (com motivo e documento comprobatório quando aplicável) e que o coordenador ou funcionário da secretaria avalie e registre o deferimento ou indeferimento, recalculando o percentual de frequência quando abonada.
- **Consultar Frequência:** O sistema deve permitir a consulta ao histórico e ao percentual de frequência por aluno ou por turma, exibindo alertas de risco de reprovação por falta conforme o perfil de acesso do usuário.
---
# 3. Requisitos Não Funcionais

## 3.1 Desempenho e Concorrência

* **Controle de Concorrência em Vagas:** O sistema deve garantir consistência transacional e controle de concorrência (lock otimista via versão de registro ou lock pessimista transacional conforme o fluxo de escrita) durante a matrícula, alteração de disciplinas e cancelamento, impedindo que o limite de vagas de uma turma (`ClassroomGroup`) seja excedido em acessos simultâneos.
* **Tempo de Resposta em Consultas:** As operações de leitura de matrículas, cronograma de aulas e frequência devem responder em até **500 ms** (p95) em condições normais de uso.
* **Escalabilidade em Picos:** A arquitetura deve suportar picos de acesso simultâneo durante os períodos oficiais de abertura de matrículas e fechamento de diários/frequência sem degradação de serviço ou perda de transações.

## 3.2 Segurança e Controle de Acesso

* **Controle de Acesso Baseado em Perfis (RBAC):** O sistema deve restringir o acesso e a exibição de dados conforme o perfil do usuário autenticado (`Student`, `Teacher`, `Administrative Staff` ou `Coordinator`), garantindo que alunos visualizem apenas seus próprios registros e que operações administrativas sensíveis sejam restritas aos perfis autorizados.
* **Trilha de Auditoria:** Todas as operações críticas de alteração de estado — como cancelamento, trancamento ou conclusão de matrícula, alteração/cancelamento de aulas, lançamento/retificação de frequência e análise/decisão de justificativas de faltas — devem registrar de forma imutável o autor da ação, a data/hora (`UTC`) e o motivo informado.
* **Proteção de Dados Pessoais (LGPD):** Dados pessoais e sensíveis de alunos, responsáveis e docentes devem ser trafegados exclusivamente via HTTPS (TLS 1.2+) e armazenados com criptografia em repouso, além de mascarados em logs de aplicação e protegidos por controle de acesso explícito aos artefatos gerados.

## 3.3 Disponibilidade e Confiabilidade

* **Disponibilidade Operacional:** O sistema deve garantir disponibilidade mínima de **99,0%** durante o horário de expediente e atividades letivas do colégio (**segunda a sexta-feira, das 07h00 às 17h00, e aos sábados, das 07h00 às 14h00**, horários de funcionamento consultados na data de 05/12/2026), utilizando o período noturno e os domingos como janelas livres para atualizações, backups e manutenções programadas.
* **Integridade de Dados e Idempotência:** Operações de mudança de estado (como criação, ativação, trancamento ou cancelamento de matrícula, lançamento/retificação de chamada e envio de justificativas) e o processamento de jobs/eventos devem ser idempotentes, evitando duplicidade de registros ou inconsistência entre os *Bounded Contexts* em caso de falhas de rede ou retentativas.
* **Backup e Recuperação:** O banco de dados deve possuir rotina automatizada de backup diário com retenção mínima de 30 dias e capacidade de recuperação pontual (*Point-in-Time Recovery* / PITR).

## 3.4 Usabilidade e Interoperabilidade

* **Exportação de Relatórios e Retenção:** A exportação de históricos de aulas ministradas e relatórios de frequência deve ser processada de forma assíncrona caso o volume de registros ultrapasse **1.000 linhas**, processando em lotes e notificando o usuário quando o arquivo (CSV/PDF) estiver disponível para download, com retenção/TTL padrão de **7 dias** no armazenamento de objetos (S3) e *presigned URL* de curta duração (**15 minutos**), configuráveis via ambiente.
* **Acompanhamento de Relatórios no Frontend (*polling*):** Enquanto houver relatório `PENDING` ou `PROCESSING` e a aba do navegador estiver visível, o frontend consulta `GET /api/v1/reports/:reportId` a cada **15 segundos**. O *polling* pausa quando a aba fica oculta (Page Visibility API), retoma com uma consulta imediata quando ela volta a ficar visível e para quando o relatório chega a `COMPLETED`, `FAILED` ou `EXPIRED`. A lista de relatórios do usuário vem de `GET /api/v1/reports` (`05-frontend-spec.md`, Seção 9).
* **Rastreabilidade de Erros:** Todas as violações de regras de negócio, conflitos de concorrência ou transições inválidas de estado devem retornar mensagens padronizadas e legíveis, acompanhadas de um código de correlação (`correlationId`) para suporte técnico.

## 3.5 Premissas Operacionais e Parâmetros Configuráveis

* **Agendamento de Aulas em Dia e Horário Válido:** Aulas podem ser agendadas em qualquer dia da semana e horário válido desde que `endTime > startTime` e o ator possua permissão RBAC adequada, sem bloqueio por horário comercial rígido.
* **Liberdade Operacional na Chamada e Justificativas:** O sistema prioriza flexibilidade para o usuário registrar, retomar, retificar chamada ou enviar/avaliar justificativa de falta sem bloqueio rígido por prazo curto, evitando perda de dados ou retrabalho. Prazos eventuais de referência permanecem desacoplados e configuráveis (nunca *hardcoded*), mantendo apenas travas de integridade (como bloquear retificação conflitante enquanto houver justificativa pendente) e registrando autoria, carimbo de data/hora (`UTC`) e motivo na trilha de auditoria.
* **Limiar de Alerta de Frequência:** Adota-se como *default* configurável o alerta preventivo em **80%** de frequência (margem de segurança acima do limite crítico de **75%**), disparando notificação para acompanhamento pedagógico/administrativo na transição para a faixa de atenção e evitando alertas repetidos a cada aula sem mudança de estado.
* **TTL de Relatórios no S3:** Adota-se como *default* configurável a retenção de **7 dias** para os artefatos gerados no S3 (com política de *lifecycle* / expiração alinhada e *presigned URL* de curta duração), refletindo o estado expirado no ciclo de vida do *job* e nas respostas da API de relatórios.

---
# 4. Modelo de Domínio (DDD)

## 4.1 Bounded Context: Enrollments
Contexto delimitado responsável pela gestão do ciclo de vida das matrículas, enturmação e vínculo do aluno com suas disciplinas.

### 4.1.1 Enrollment `«Aggregate Root»`
#### Atributos
* `- props: EnrollmentProps`  
  Informações necessárias para compor uma matrícula.

#### Métodos
* `+ static create(input: CreateEnrollmentInput): Enrollment`  
  Cria uma nova matrícula para o aluno com status inicial `PENDING` e identificador `UUIDv7`.
* `+ static with(input: EnrollmentProps): Enrollment`  
  Reidrata os dados atuais da matrícula a partir do banco de dados, caso a entidade já exista.
* `+ addSubject(subjectId: string): void`  
  Adiciona uma disciplina ofertada pela turma à matrícula do aluno (permitido apenas enquanto `PENDING` ou `ACTIVE`).
* `+ removeSubject(subjectId: string): void`  
  Remove uma disciplina existente sem deixar a matrícula vazia. Os limites de créditos e disciplinas do período são validados pelo service.
* `+ replaceSubjects(subjectIds: string[]): void`
  Aplica a seleção final, sem repetição, em matrícula `PENDING` ou `ACTIVE`.
* `+ activate(): void`  
  Realiza a ativação da matrícula.
* `+ cancel(reason: string, decidedById?: string | null): void`

  Encerra definitivamente o ciclo de vida da matrícula, exigindo o registro do motivo do cancelamento. Pedido de trancamento `PENDING` passa a `CANCELED` (o mesmo vale para `complete` e `fail`).
* `+ lock(reason?: string | null, decidedById?: string | null): void`

  Realiza o trancamento temporário da matrícula, registrando motivo opcional. Se houver pedido de trancamento `PENDING`, ele passa a `APPROVED` junto (ADR-030).
* `+ reactivate(): void`  
  Realiza a reativação da matrícula após um período de trancamento.
* `+ complete(decidedById?: string | null): void`

  Encerra o ciclo de vida da matrícula por conclusão e aprovação.
* `+ fail(decidedById?: string | null): void`

  Encerra o ciclo de vida da matrícula devido a reprovação por nota ou frequência.
* `+ requestLock(reason: string, requestedAt: datetime): void`  
  Abre um pedido de trancamento do aluno (`lockRequest.status = PENDING`). Exige matrícula `ACTIVE` e nenhum pedido `PENDING`; um pedido anterior `REJECTED`, `CANCELED` ou `APPROVED` (matrícula reativada depois) é substituído. Emite `EnrollmentLockRequested`.
* `+ cancelLockRequest(actorMemberId: string): void`  
  O aluno desiste do pedido `PENDING` (`CANCELED`). Emite `EnrollmentLockRequestCanceled`.
* `+ approveLockRequest(decidedById: string, response?: string | null): void`
  `PENDING` → `APPROVED` e tranca a matrícula com `statusReason` = motivo do pedido (mesmo efeito de `lock`). Emite `EnrollmentLockRequestApproved` e `EnrollmentLocked`.
* `+ rejectLockRequest(decidedById: string, response: string): void`
  `PENDING` → `REJECTED` com parecer obrigatório; a matrícula continua `ACTIVE`. Emite `EnrollmentLockRequestRejected`.
* `+ get enrollmentId(): string`  
  Retorna o identificador único da matrícula.
* `+ get status(): EnrollmentStatus`  
  Retorna o estado atual da matrícula.
* `+ get studentId(): string`  
  Retorna o identificador do membro (perfil aluno) vinculado à matrícula.
* `+ get courseId(): string`  
  Retorna o identificador do curso vinculado à matrícula.
* `+ get classroomGroupId(): string`  
  Retorna o identificador da turma vinculada à matrícula.
* `+ get subjectIds(): string[]`  
  Retorna a lista de identificadores das disciplinas vinculadas a esta matrícula.
* `+ get sortKey(): number`  
  Retorna a chave de ordenação (semestre/período) da matrícula.
* `+ get statusReason(): string | null`  
  Retorna o motivo registrado no último cancelamento ou trancamento, quando aplicável.
* `+ get lockRequest(): EnrollmentLockRequest | null`  
  Retorna o último pedido de trancamento do aluno, ou `null` se nunca houve.
* `+ get createdAt(): datetime`  
  Retorna a data e hora de criação da matrícula.
* `+ get updatedAt(): datetime`  
  Retorna a data e hora da última atualização da matrícula.
* `+ toSnapshot(): EnrollmentProps`  
  Retorna uma cópia imutável dos dados atuais da matrícula para persistência.

### 4.1.2 EnrollmentProps `«Snapshot»`
#### Atributos
* `+ enrollmentId: string`  
  Identificador único da matrícula do aluno (`UUIDv7`).
* `+ status: EnrollmentStatus`  
  Estado atual da matrícula (`PENDING`, `ACTIVE`, `LOCKED`, `CANCELED`, `COMPLETED`, `FAILED`).
* `+ studentId: string`  
  Referência ao `Member` (perfil aluno) do Bounded Context de *People Management*.
* `+ courseId: string`  
  Referência ao `Course` do Bounded Context de *Academic Catalog*.
* `+ classroomGroupId: string`  
  Referência ao `ClassroomGroup` do Bounded Context de *Academic Catalog*.
* `+ subjectIds: string[]`  
  Lista de referências às `Subject` do Bounded Context de *Academic Catalog* cursadas nesta matrícula.
* `+ sortKey: number`  
  Chave de ordenação cronológica do período (ex.: terceiro semestre, logo `sortKey = 3`).
* `+ statusReason: string | null`  
  Motivo obrigatório em caso de cancelamento (`CANCELED`) ou opcional em caso de trancamento (`LOCKED`).
* `+ lockRequest: EnrollmentLockRequest | null`  
  Último pedido de trancamento do aluno (colunas `lock_request_*` da tabela `enrollments`, ADR-030), ou `null`.
* `+ createdAt: datetime`  
  Data e hora de criação da matrícula.
* `+ updatedAt: datetime`  
  Data e hora da última atualização na matrícula.

### 4.1.3 CreateEnrollmentInput `«DTO»`
#### Atributos
* `+ studentId: string`  
  Referência ao `Member` (perfil aluno) do Bounded Context de *People Management*.
* `+ courseId: string`  
  Referência ao `Course` do Bounded Context de *Academic Catalog*.
* `+ classroomGroupId: string`  
  Referência ao `ClassroomGroup` do Bounded Context de *Academic Catalog*.
* `+ subjectIds: string[]`  
  Lista inicial de disciplinas selecionadas dentro da turma.
* `+ sortKey: number`  
  Chave de ordenação cronológica do período (ex.: `sortKey = 3`).

### 4.1.4 EnrollmentStatus `«Enum»`
#### Valores
* `PENDING`  
  Matrícula solicitada ou iniciada, mas ainda aguardando confirmação documental ou administrativa.
* `ACTIVE`  
  Matrícula confirmada e vigente; o aluno está regularmente inscrito e apto a cursar.
* `LOCKED`  
  Matrícula trancada temporariamente pela secretaria ou coordenação (por iniciativa própria ou aprovando a solicitação do aluno, ADR-030), mantendo o vínculo sem cursar o período atual.
* `CANCELED`  
  Matrícula cancelada definitivamente antes ou durante o período letivo, liberando a vaga na turma.
* `COMPLETED`  
  Matrícula encerrada com aprovação nas atividades do período.
* `FAILED`  
  Matrícula encerrada por reprovação (nota ou frequência insuficiente), exigindo nova matrícula em turma futura.

### 4.1.5 EnrollmentEvent `«Domain Event»`
#### Eventos Emitidos
* `EnrollmentCreated` — Disparado na criação da matrícula (`PENDING`).
* `EnrollmentActivated` — Disparado na ativação da matrícula (`ACTIVE`).
* `EnrollmentLocked` — Disparado no trancamento (`LOCKED`), contendo `statusReason`.
* `EnrollmentCanceled` — Disparado no cancelamento (`CANCELED`), contendo `statusReason` para liberação de vaga na `ClassroomGroup`.
* `EnrollmentCompleted` / `EnrollmentFailed` — Disparados no encerramento letivo.
* `EnrollmentLockRequested` / `EnrollmentLockRequestCanceled` / `EnrollmentLockRequestApproved` / `EnrollmentLockRequestRejected` — Ciclo do pedido de trancamento (ADR-030), gravados em `enrollment_events` com o estado da matrícula em `new_status` e o motivo ou parecer em `status_reason`. A aprovação também grava `EnrollmentLocked`.

### 4.1.6 CreateEnrollmentService `«Application Service»`

#### Atributos
* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para validar existência, status e vínculo (`STUDENT`) do membro.
* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para validar curso ativo, turma aberta/vagas, disciplinas da matriz/oferta, pré-requisitos e horários.
* `- enrollmentsQueryFacade: EnrollmentsQueryFacade`
Contrato interno/de leitura para verificar duplicidade de matrícula ativa/pendente no período (`sortKey`) ou idempotência.

#### Métodos

* `+ execute(input: CreateEnrollmentInput): Promise<CreateEnrollmentOutput>`
Valida pré-condições, garante idempotência pela `X-Idempotency-Key` e cria uma `Enrollment` com status inicial `PENDING` e identificador `UUIDv7`.

#### CreateEnrollmentInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ actorId: string`
Identificador do ator autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ studentId: string`
Identificador do `Member` aluno.
* `+ courseId: string`
Identificador do `Course`.
* `+ classroomGroupId: string`
Identificador da `ClassroomGroup`.
* `+ subjectIds: string[]`
Lista de identificadores das disciplinas (`Subject`) selecionadas.
* `+ sortKey: number`
Chave numérica do período/semestre da matrícula.

#### CreateEnrollmentOutput `«DTO»`

* `+ enrollmentId: string`
Identificador (`UUIDv7`) da matrícula criada ou já existente para a `idempotencyKey`.
* `+ status: EnrollmentStatus`
Estado resultante da matrícula (`PENDING`).
* `+ studentId: string`, `+ courseId: string`, `+ classroomGroupId: string`, `+ subjectIds: string[]`, `+ sortKey: number`, `+ statusReason: string | null`, `+ createdAt: datetime`, `+ updatedAt: datetime` — dados da criação retornados pela API.

### 4.1.7 ActivateEnrollmentService `«Application Service»`

#### Atributos

* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para verificar disponibilidade e reservar vaga na `ClassroomGroup` com controle de concorrência otimista (`version`).

#### Métodos

* `+ execute(input: ActivateEnrollmentInput): Promise<ActivateEnrollmentOutput>`
Transita a matrícula de `PENDING` para `ACTIVE` e reserva vaga na turma sob lock otimista.

#### ActivateEnrollmentInput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula a ser ativada.
* `+ actorId: string`
Identificador do ator autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) da operação.

#### ActivateEnrollmentOutput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula ativada.
* `+ status: EnrollmentStatus`
Novo estado da matrícula (`ACTIVE`). A versão usada na reserva é obtida antes do comando por `AcademicCatalogFacade.getClassroomSeatState`.
* `+ classroomGroupId: string`
Identificador da turma onde a vaga foi reservada.
* `+ classroomVersion: number`
Nova versão da turma após a reserva otimista.

### 4.1.8 AddEnrollmentSubjectService `«Application Service»`

#### Atributos

* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para validar se a disciplina é ofertada na turma, checar pré-requisitos cumpridos e detectar conflito de horário (`scheduleSlot`).

#### Métodos

* `+ execute(input: AddEnrollmentSubjectInput): Promise<EnrollmentSubjectsOutput>`
Adiciona uma disciplina à matrícula (em estado `PENDING` ou `ACTIVE`) após validar oferta, pré-requisitos e grade horária.

#### AddEnrollmentSubjectInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ enrollmentId: string`
Identificador da matrícula alvo.
* `+ subjectId: string`
Identificador da disciplina a ser adicionada.
* `+ actorId: string`
Identificador do ator autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### EnrollmentSubjectsOutput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula atualizada.
* `+ subjectIds: string[]`
Lista atualizada de disciplinas vinculadas à matrícula.

### 4.1.9 RemoveEnrollmentSubjectService `«Application Service»`

#### Atributos

* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para consultar regras de mínimo de créditos/disciplinas do período quando aplicável.

#### Métodos

* `+ execute(input: RemoveEnrollmentSubjectInput): Promise<EnrollmentSubjectsOutput>`
Remove uma disciplina da matrícula (em estado `PENDING` ou `ACTIVE`), garantindo `subjectIds.length > 1` e limites mínimos do período.

#### RemoveEnrollmentSubjectInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ enrollmentId: string`
Identificador da matrícula alvo.
* `+ subjectId: string`
Identificador da disciplina a ser removida.
* `+ actorId: string`
Identificador do ator autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### EnrollmentSubjectsOutput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula atualizada.
* `+ subjectIds: string[]`
Lista atualizada de disciplinas vinculadas à matrícula.

### 4.1.10 LockEnrollmentService `«Application Service»`

#### Atributos

* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para liberar a vaga ocupada pelo aluno na `ClassroomGroup` (`enrolledCount - 1`, `version + 1`).

#### Métodos

* `+ execute(input: LockEnrollmentInput): Promise<LockEnrollmentOutput>`
Tranca uma matrícula `ACTIVE` por ação direta de `ADMINISTRATIVE_STAFF` ou `COORDINATOR`, registra `statusReason` opcional e libera a vaga na turma. `STUDENT` recebe `403 FORBIDDEN`: o aluno pede o trancamento pelo `RequestEnrollmentLockService` (ADR-030).

#### LockEnrollmentInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ enrollmentId: string`
Identificador da matrícula a ser trancada.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (auditoria). No trancamento direto, identifica quem aprovou o pedido pendente; sem vínculo, o pedido mantém o autor da decisão nulo e o evento identifica o usuário autenticado.
* `+ reason?: string | null`
Motivo opcional do trancamento.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### LockEnrollmentOutput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula trancada.
* `+ status: EnrollmentStatus`
Novo estado da matrícula (`LOCKED`).
* `+ statusReason: string | null`
Motivo registrado no trancamento.

### 4.1.11 ReactivateEnrollmentService `«Application Service»`

#### Atributos

* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para verificar se a turma está `OPEN` ou `IN_PROGRESS` com `availableSeats > 0` e reservar novamente a vaga (`enrolledCount + 1`, `version + 1`).

#### Métodos

* `+ execute(input: ReactivateEnrollmentInput): Promise<ReactivateEnrollmentOutput>`
Reativa uma matrícula `LOCKED` para `ACTIVE`, limpa `statusReason` e reserva vaga na turma sob lock otimista. Obtém a versão por `AcademicCatalogFacade.getClassroomSeatState`.

#### ReactivateEnrollmentInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ enrollmentId: string`
Identificador da matrícula a ser reativada.
* `+ actorId: string`
Identificador do ator autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ReactivateEnrollmentOutput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula reativada.
* `+ status: EnrollmentStatus`
Novo estado da matrícula (`ACTIVE`).
* `+ statusReason: string | null`
Motivo limpo (`null`).

### 4.1.12 CancelEnrollmentService `«Application Service»`

#### Atributos

* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para liberar a vaga na `ClassroomGroup` (`enrolledCount - 1`, `version + 1`) caso a matrícula estivesse `ACTIVE`.

#### Métodos

* `+ execute(input: CancelEnrollmentInput): Promise<CancelEnrollmentOutput>`
Cancela definitivamente uma matrícula não terminal (`PENDING`, `ACTIVE` ou `LOCKED`) exigindo `reason` não vazio e liberando vaga se estava `ACTIVE`.

#### CancelEnrollmentInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ enrollmentId: string`
Identificador da matrícula a ser cancelada.
* `+ reason: string`
Motivo obrigatório e não vazio do cancelamento.
* `+ actorId: string`
Identificador do ator autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CancelEnrollmentOutput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula cancelada.
* `+ status: EnrollmentStatus`
Estado final da matrícula (`CANCELED`).
* `+ statusReason: string`
Motivo persistido do cancelamento.

### 4.1.13 ConcludeEnrollmentService `«Application Service»`

#### Atributos

* `- lessonsFacade: LessonsFacade`
Contrato para verificar se existem aulas ainda `SCHEDULED` nas disciplinas da matrícula.
* `- attendanceTrackingFacade: AttendanceTrackingFacade`
Contrato para verificar se existem registros de frequência (`Attendance`) em status `PENDING` ou apurar frequência mínima regimental.

#### Métodos

* `+ execute(input: ConcludeEnrollmentInput): Promise<ConcludeEnrollmentOutput>`
Encerra uma matrícula `ACTIVE` como `COMPLETED` ou `FAILED` após validar ausência de aulas `SCHEDULED` e chamadas `PENDING`. Frequência abaixo do mínimo impede `COMPLETED` e permite `FAILED` quando as demais condições forem satisfeitas. O provedor de frequência resolve o mínimo regimental quando `minimumAttendancePercentage` é omitido.

#### ConcludeEnrollmentInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ enrollmentId: string`
Identificador da matrícula em fechamento letivo.
* `+ outcome: 'COMPLETED' | 'FAILED'`
Resultado de fechamento avaliado para a matrícula (conclusão com aprovação ou reprovação por nota/frequência).
* `+ actorId: string`
Identificador do ator autenticado (`COORDINATOR` ou rotina autorizada).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ConcludeEnrollmentOutput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula encerrada.
* `+ status: EnrollmentStatus`
Estado final da matrícula (`COMPLETED` ou `FAILED`).

### 4.1.14 GetEnrollmentService `«Application Service»`
#### Atributos
* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para validar vínculo de membro (`memberId`) quando o perfil solicitante for `STUDENT`.

#### Métodos
* `+ execute(input: GetEnrollmentInput): Promise<GetEnrollmentOutput>`
Consulta uma matrícula (ativa ou histórica) aplicando isolamento de acesso por perfil (`STUDENT` acessa apenas a própria matrícula) e retornando os dados conforme o perfil autenticado.

#### GetEnrollmentInput `«DTO»`
* `+ enrollmentId: string`
Identificador único da matrícula consultada.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao usuário autenticado.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetEnrollmentOutput `«DTO»`
* `+ enrollment: EnrollmentProps`
Snapshot dos dados da matrícula filtrados/exibidos de acordo com o perfil de acesso do usuário.

### 4.1.15 EnrollmentRepository `«Repository Interface»`

#### Métodos

* `+ findById(enrollmentId: string): Promise<Enrollment | null>`
Busca uma matrícula pelo identificador único (`UUIDv7`) e reidrata o agregado via `Enrollment.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string, transaction?: TransactionContext): Promise<Enrollment | null>`
Busca uma matrícula previamente criada a partir da chave idempotente (`X-Idempotency-Key`) para evitar duplicação em retentativas.
* `+ findActiveOrPendingByStudentAndTerm(studentId: string, classroomGroupId: string, sortKey: number): Promise<Enrollment | null>`
Verifica se já existe matrícula `PENDING` ou `ACTIVE` do aluno na mesma turma/período (`sortKey`).
* `+ findCompletedSubjectIdsByStudent(studentId: string): Promise<string[]>`
Retorna os identificadores das disciplinas (`subjectIds`) de matrículas concluídas com aprovação (`COMPLETED`) pelo aluno para validação de pré-requisitos.
* `+ findManyByStudentId(studentId: string, page: number, pageSize: number): Promise<{ items: Enrollment[]; totalItems: number }>`
Lista de forma paginada as matrículas ativas e históricas de um aluno.
* `+ findActiveByClassroomAndSubject(classroomGroupId: string, subjectId: string): Promise<Enrollment[]>`
Retorna todas as matrículas em estado `ACTIVE` vinculadas a uma turma e disciplina específicas (ex.: geração de chamada e validação de encerramento).
* `+ findPage(criteria: EnrollmentPageCriteria): Promise<EnrollmentPage>`
Página de matrículas filtrada por `studentId`, `classroomGroupId`, `status`, `sortKey` e `lockRequestStatus`, ordenada por `createdAt` decrescente com `enrollmentId` decrescente como desempate (com `lockRequestStatus`, por `lockRequest.requestedAt` decrescente), com o `total` filtrado (ADR-020). Usado no `ListEnrollmentsService`.
* `+ create(enrollment: Enrollment, auditMetadata: EnrollmentAuditMetadata): Promise<Enrollment>`
Persiste o snapshot inicial da matrícula (`toSnapshot()`) junto com `idempotencyKey` e o registro imutável de auditoria (`EnrollmentCreated`).
* `+ save(enrollment: Enrollment, auditMetadata?: EnrollmentAuditMetadata): Promise<void>`
Persiste alterações de estado ou disciplinas do agregado (`toSnapshot()`) e grava o evento correspondente na trilha de auditoria quando informado.

#### EnrollmentAuditMetadata `«DTO»`

* `+ actorId: string`, `+ correlationId: string`, `+ idempotencyKey: string`, `+ commandType: string`, `+ primaryEvent: string`.
* O repositório persiste os eventos do agregado e um resultado opcional para replay no evento principal, na transação do comando. O resultado contém o snapshot da matrícula e, na ativação, a versão retornada pelo Catálogo.
* Os cancelamentos automáticos de pedido emitem `EnrollmentLockRequestCanceled` e usam o `Member` do ator quando disponível. A auditoria usa o identificador do usuário autenticado quando o ator não possui identificador de membro.

### 4.1.16 DrizzleORMEnrollmentRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(enrollmentId: string): Promise<Enrollment | null>`
Executa consulta SQL via Drizzle na tabela `enrollments` e suas disciplinas vinculadas, reidratando a entidade via `Enrollment.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Enrollment | null>`
Consulta a coluna `idempotency_key` indexada na tabela `enrollments` e reidrata a entidade existente via `Enrollment.with(snapshot)`.
* `+ findActiveOrPendingByStudentAndTerm(studentId: string, classroomGroupId: string, sortKey: number): Promise<Enrollment | null>`
Executa busca filtrando por `(student_id, classroom_group_id, sort_key)` e status em `('PENDING', 'ACTIVE')` utilizando os índices B-Tree compostos.
* `+ findCompletedSubjectIdsByStudent(studentId: string): Promise<string[]>`
Consulta os identificadores de disciplinas vinculadas a registros da tabela `enrollments` do aluno com status `COMPLETED`.
* `+ findManyByStudentId(studentId: string, page: number, pageSize: number): Promise<{ items: Enrollment[]; totalItems: number }>`
Executa consulta paginada (`LIMIT` / `OFFSET`) ordenada por `sort_key` e reidrata cada registro via `Enrollment.with(snapshot)`.
* `+ findActiveByClassroomAndSubject(classroomGroupId: string, subjectId: string): Promise<Enrollment[]>`
Consulta matrículas com `status = 'ACTIVE'` filtrando por `classroom_group_id` e presença de `subjectId`, reidratando os agregados.
* `+ findPage(criteria: EnrollmentPageCriteria): Promise<EnrollmentPage>`
Executa `SELECT` com os filtros informados, `ORDER BY created_at DESC, enrollment_id DESC`, `LIMIT`/`OFFSET` e um `COUNT(*)` com os mesmos filtros (índices `idx_enrollments_student_sort_key`, `idx_enrollments_classroom_status`, `idx_enrollments_created_at` e, com `lockRequestStatus`, `idx_enrollments_lock_request` ordenando por `lock_requested_at DESC, enrollment_id DESC`), reidratando cada linha via `Enrollment.with(snapshot)`.
* `+ create(enrollment: Enrollment, auditMetadata: EnrollmentAuditMetadata): Promise<Enrollment>`
Executa `INSERT` atômico do `enrollment.toSnapshot()` (com `idempotency_key` única; em caso de violação `23505`, recupera e retorna o registro original) e insere o registro *append-only* na tabela `enrollment_events`.
* `+ save(enrollment: Enrollment, auditMetadata?: EnrollmentAuditMetadata): Promise<void>`
Executa `UPDATE` na tabela `enrollments` a partir de `enrollment.toSnapshot()` e, quando aplicável, realiza `INSERT` imutável na tabela `enrollment_events` com `actorId`, `correlationId`, `idempotencyKey` e `statusReason`.

### 4.1.17 EnrollmentsQueryFacade `«Facade»`

#### Atributos

* `- enrollmentRepository: EnrollmentRepository`
Repositório interno do Bounded Context de *Enrollments* utilizado para consultas de duplicidade, idempotência e histórico do aluno.

#### Métodos

* `+ checkDuplicateEnrollmentInTerm(input: CheckDuplicateEnrollmentInTermInput, transaction?: TransactionContext): Promise<CheckDuplicateEnrollmentInTermOutput>`
Verifica se já existe uma matrícula em estado `PENDING` ou `ACTIVE` para o aluno na turma/período (`sortKey`) informado antes da criação de uma nova matrícula.
* `+ findEnrollmentByIdempotencyKey(idempotencyKey: string, correlationId: string, transaction?: TransactionContext): Promise<EnrollmentProps | null>`
Consulta se já existe uma matrícula registrada para a `idempotencyKey` (`X-Idempotency-Key`) informada, retornando seu snapshot quando encontrada.
* `+ getCompletedSubjectIdsForStudent(studentId: string, correlationId: string, transaction?: TransactionContext): Promise<string[]>`
Retorna os identificadores das disciplinas (`subjectIds`) concluídas com aprovação (`COMPLETED`) pelo aluno para composição de pré-requisitos na criação ou adição de disciplinas.

#### CheckDuplicateEnrollmentInTermInput `«DTO»`

* `+ studentId: string`
Identificador do `Member` aluno.
* `+ classroomGroupId: string`
Identificador da `ClassroomGroup` alvo.
* `+ sortKey: number`
Chave numérica do período/semestre da matrícula.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CheckDuplicateEnrollmentInTermOutput `«DTO»`

* `+ hasDuplicate: boolean`
Indica se já existe matrícula `PENDING` ou `ACTIVE` para o aluno na turma/período informado.
* `+ existingEnrollmentId: string | null`
Identificador da matrícula existente (`PENDING` ou `ACTIVE`), quando `hasDuplicate` for `true`.
* `+ existingStatus: EnrollmentStatus | null`
Estado da matrícula existente (`PENDING` ou `ACTIVE`), quando aplicável.

### 4.1.18 EnrollmentsFacade `«Facade»`

#### Atributos

* `- enrollmentRepository: EnrollmentRepository`
Repositório interno de matrículas (`Enrollment`) do Bounded Context de *Enrollments* utilizado para consultas de vínculo ativo, elegibilidade e consolidação.

#### Métodos

* `+ listActiveStudentsForClassroomSubject(input: ListActiveStudentsForClassroomSubjectInput): Promise<ListActiveStudentsForClassroomSubjectOutput>`
Retorna a lista de identificadores de alunos (`studentId`) com matrícula `ACTIVE` na turma (`classroomGroupId`) e disciplina (`subjectId`) informadas (usado no `InitializeLessonAttendanceService` ao marcar uma aula como `TAUGHT`).
* `+ validateActiveStudentEnrollment(input: ValidateActiveStudentEnrollmentInput): Promise<ValidateActiveStudentEnrollmentOutput>`
Verifica se o aluno (`studentId`) possui matrícula `ACTIVE` vinculada à turma (`classroomGroupId`) e, opcionalmente, à disciplina (`subjectId`) em consultas de aula ou frequência.
* `+ hasActiveEnrollmentsForClassroom(input: HasActiveEnrollmentsForClassroomInput): Promise<HasActiveEnrollmentsForClassroomOutput>`
Verifica se existem matrículas ativas vinculadas a uma turma (`classroomGroupId`), opcionalmente restritas a uma disciplina (`subjectId`), para o encerramento ou cancelamento da turma em *Academic Catalog*.
* `+ hasActiveEnrollmentsForSubject(input: HasActiveEnrollmentsForSubjectInput): Promise<HasActiveEnrollmentsForSubjectOutput>`
Verifica se existem matrículas `PENDING` ou `ACTIVE` que incluem a disciplina (`subjectId`) em qualquer turma do curso (`courseId`), para bloquear a remoção da disciplina da matriz em *Academic Catalog* (`RemoveCourseSubjectService`).
* `+ getEnrollmentSnapshotsForReport(input: GetEnrollmentSnapshotsForReportInput): Promise<GetEnrollmentSnapshotsForReportOutput>`
Retorna, em lotes ordenados por `createdAt` e `enrollmentId`, os snapshots de matrículas filtrados por curso, turma, disciplina, período (`sortKey`) ou aluno para composição de relatórios em *Reports*.

#### ListActiveStudentsForClassroomSubjectInput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma (`ClassroomGroup`) vinculada à aula.
* `+ subjectId: string`
Identificador da disciplina (`Subject`) vinculada à aula.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ListActiveStudentsForClassroomSubjectOutput `«DTO»`

* `+ activeStudentIds: string[]`
Lista de identificadores (`UUIDv7`) dos alunos (`Member`) com matrícula `ACTIVE` na turma e disciplina.
* `+ totalCount: number`
Quantidade de alunos ativos retornados.

#### ValidateActiveStudentEnrollmentInput `«DTO»`

* `+ studentId: string`
Identificador do `Member` aluno a ser verificado.
* `+ classroomGroupId: string`
Identificador da turma (`ClassroomGroup`) vinculada ao recurso.
* `+ subjectId?: string | null`
Identificador opcional da disciplina (`Subject`) exigida no vínculo ativo.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateActiveStudentEnrollmentOutput `«DTO»`

* `+ hasActiveEnrollment: boolean`
Indica se o aluno possui matrícula `ACTIVE` cobrindo a turma e a disciplina (quando informada).
* `+ enrollmentId: string | null`
Identificador da matrícula `ACTIVE` encontrada, ou `null` quando inexistente.

#### HasActiveEnrollmentsForClassroomInput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma (`ClassroomGroup`) consultada.
* `+ subjectId?: string | null`
Identificador opcional da disciplina (`Subject`) para restringir a verificação.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### HasActiveEnrollmentsForClassroomOutput `«DTO»`

* `+ hasActiveEnrollments: boolean`
Indica se há ao menos uma matrícula `ACTIVE` vinculada à turma/disciplina.
* `+ activeEnrollmentCount: number`
Quantidade de matrículas `ACTIVE` encontradas.

#### HasActiveEnrollmentsForSubjectInput `«DTO»`

* `+ courseId: string`
Identificador do curso (`Course`) cuja matriz curricular está sendo alterada.
* `+ subjectId: string`
Identificador da disciplina (`Subject`) a ser removida.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### HasActiveEnrollmentsForSubjectOutput `«DTO»`

* `+ hasActiveEnrollments: boolean`
Indica se existe ao menos uma matrícula `PENDING` ou `ACTIVE` com a disciplina.
* `+ activeEnrollmentCount: number`
Quantidade de matrículas `PENDING` ou `ACTIVE` com a disciplina.

#### GetEnrollmentSnapshotsForReportInput `«DTO»`

* `+ courseId?: string | null`
Filtro opcional por identificador de curso (`Course`).
* `+ classroomGroupId?: string | null`
Filtro opcional por identificador de turma (`ClassroomGroup`).
* `+ subjectId?: string | null`
Filtro opcional por identificador de disciplina (`Subject`).
* `+ studentId?: string | null`
Filtro opcional por identificador de aluno (`studentId`).
* `+ sortKey?: number | null`
Filtro opcional por chave numérica de período/semestre.
* `+ offset: number`
Posição inicial do lote (`0` no primeiro lote; o *worker* usa o `lastProcessedCursor` do `Report`).
* `+ limit: number`
Tamanho do lote, entre `1` e `250` (ADR-006).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetEnrollmentSnapshotsForReportOutput `«DTO»`

* `+ enrollments: EnrollmentProps[]`
Snapshots do lote solicitado.
* `+ totalCount: number`
Total de matrículas que atendem aos filtros (independente do lote), usado no corte síncrono/assíncrono de 1.000 linhas.

### 4.1.19 EnrollmentsDomainError `«DomainError»`

#### Atributos

* `+ readonly context: string`
Identificador do Bounded Context de origem do erro (`'Enrollments'`).
* `+ readonly code: string`
Código padronizado e legível por máquina que identifica a falha de domínio de matrícula (ex.: `'ENROLLMENT_NOT_FOUND'`, `'ENROLLMENT_INVALID_STATE_TRANSITION'`).
* `+ readonly title: string`
Título curto e padronizado do erro para composição da resposta HTTP de erro.
* `+ readonly statusCode: number`
Código HTTP associado ao erro (`400`, `404`, `409` ou `422`).

#### Métodos

* `+ static validationError(field: string, message: string): EnrollmentsDomainError`
Cria erro genérico `400 VALIDATION_ERROR` com uma violação de campo.
* `+ static notFound(enrollmentId: string): EnrollmentsDomainError`
Cria erro `404` (`ENROLLMENT_NOT_FOUND`) quando uma matrícula (`enrollmentId`) não é encontrada no repositório de *Enrollments*.
* `+ static duplicateEnrollmentInTerm(studentId: string, classroomGroupId: string, sortKey: number): EnrollmentsDomainError`
Cria erro `409` (`ENROLLMENT_DUPLICATE_IN_TERM`) quando já existe uma matrícula `PENDING` ou `ACTIVE` para o aluno na turma/período (`sortKey`) informado.
* `+ static invalidStateTransition(currentStatus: string, targetAction: string): EnrollmentsDomainError`
Cria erro `409` (`ENROLLMENT_INVALID_STATE_TRANSITION`) quando uma operação ou transição de estado viola a máquina de estados da matrícula ou tenta alterar uma matrícula em estado terminal/incompatível.
* `+ static optimisticLockConflict(classroomGroupId: string): EnrollmentsDomainError`
Cria erro `409` (`ENROLLMENT_OPTIMISTIC_LOCK_CONFLICT`) quando ocorre conflito de versão concorrente ao reservar ou liberar vaga durante o fluxo de matrícula.
* `+ static resourceNotFound(resource: 'STUDENT' | 'COURSE' | 'CLASSROOM_GROUP', resourceId: string): EnrollmentsDomainError`
Cria erro `404` (`ENROLLMENT_RESOURCE_NOT_FOUND`) quando o aluno, o curso ou a turma informados na criação da matrícula não existem (usado em `POST /api/v1/enrollments`).
* `+ static studentNotEligible(studentId: string): EnrollmentsDomainError`
Cria erro `422` (`ENROLLMENT_STUDENT_NOT_ELIGIBLE`) quando o aluno existe, mas está inativo ou não possui vínculo elegível de estudante (`STUDENT`) em *People Management*.
* `+ static classroomOrCourseUnavailable(classroomGroupId: string): EnrollmentsDomainError`
Cria erro `422` (`ENROLLMENT_CLASSROOM_OR_COURSE_UNAVAILABLE`) quando o curso está inativo, a turma está indisponível/fechada/cancelada ou não há vagas disponíveis (`availableSeats === 0`).
* `+ static subjectsValidationFailed(reasons: string[]): EnrollmentsDomainError`
Cria erro `422` (`ENROLLMENT_SUBJECTS_VALIDATION_FAILED`) quando a seleção de disciplinas falha por oferta inválida, pré-requisito não atendido, conflito de horário (`scheduleSlot`) ou violação da quantidade mínima de disciplinas/créditos.
* `+ static closurePrerequisitesNotMet(reasons: string[]): EnrollmentsDomainError`
Cria erro `422` (`ENROLLMENT_CLOSURE_PREREQUISITES_NOT_MET`) quando o encerramento/consolidação da matrícula esbarra em pendências acadêmicas ou de frequência (como aulas `SCHEDULED` ou chamadas `PENDING`).
* `+ static idempotencyKeyConflict(): EnrollmentsDomainError`
Cria erro `422` (`ENROLLMENT_IDEMPOTENCY_KEY_CONFLICT`) quando a chave pertence a outro alvo ou comando.
* `+ static lockRequestAlreadyPending(enrollmentId: string): EnrollmentsDomainError`
Cria erro `409` (`ENROLLMENT_LOCK_REQUEST_ALREADY_PENDING`) quando a matrícula já tem um pedido de trancamento `PENDING` (ADR-030).
* `+ static lockRequestNotPending(enrollmentId: string, currentStatus: string | null): EnrollmentsDomainError`
Cria erro `409` (`ENROLLMENT_LOCK_REQUEST_NOT_PENDING`) ao desistir, aprovar ou reprovar quando a matrícula não tem pedido `PENDING` (nunca houve, ou já foi decidido ou cancelado).

### 4.1.20 ListEnrollmentsService `«Application Service»`

#### Atributos

* `- enrollmentRepository: EnrollmentRepository`
Repositório de matrículas com a página filtrada (`findPage`).
* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para buscar nome completo, e-mail e telefone dos alunos da página (`getMemberContacts`, ADR-029).

#### Métodos

* `+ execute(input: ListEnrollmentsInput): Promise<ListEnrollmentsOutput>`
Lista matrículas (`GET /api/v1/enrollments`), inclusive a aba "Trancamentos" da Caixa de Entrada (`lockRequestStatus=PENDING`, ADR-030). `STUDENT` vê só as próprias (o `studentId` é forçado para `actorMemberId`; outro `studentId` responde `403 FORBIDDEN`); `TEACHER`, `ADMINISTRATIVE_STAFF` e `COORDINATOR` veem todas, mas `TEACHER` recebe `lockRequest: null` e não pode filtrar por `lockRequestStatus` (`403 FORBIDDEN`). Depois de ler a página, chama `getMemberContacts` **uma vez** com os `studentId` distintos da página e anexa `student` a cada item (`null` se o membro não for encontrado); página vazia não chama a Facade. Somente leitura.

#### ListEnrollmentsInput `«DTO»`

* `+ page: number`, `+ limit: number`, `+ studentId?: string`, `+ classroomGroupId?: string`, `+ status?: EnrollmentStatus`, `+ sortKey?: number`, `+ lockRequestStatus?: EnrollmentLockRequestStatus`
* `+ actorUserId: string`, `+ actorMemberId: string | null`, `+ actorRole: UserRole`, `+ correlationId: string`

#### ListEnrollmentsOutput `«DTO»`

* `+ items: Array<EnrollmentProps & { student: MemberContact | null }>`, `+ page: number`, `+ limit: number`, `+ total: number`

#### EnrollmentPageCriteria `«DTO»`

* `+ page: number` (a partir de 1), `+ limit: number` (1 a 100), `+ studentId?: string`, `+ classroomGroupId?: string`, `+ status?: EnrollmentStatus`, `+ sortKey?: number`, `+ lockRequestStatus?: EnrollmentLockRequestStatus`

#### EnrollmentPage `«DTO»`

* `+ items: Enrollment[]`: matrículas da página, na ordem de `findPage`.
* `+ total: number`: total de matrículas que atendem aos filtros, independente da página.

### 4.1.21 EnrollmentLockRequest `«Value Object»`

Pedido de trancamento feito pelo aluno, guardado na própria matrícula (colunas `lock_request_*` de `enrollments`, ADR-030). Cada matrícula guarda só o último pedido; o histórico completo fica em `enrollment_events`.

#### Atributos
* `+ status: EnrollmentLockRequestStatus`
  `PENDING`, `APPROVED`, `REJECTED` ou `CANCELED`.
* `+ reason: string`  
  Motivo informado pelo aluno (3 a 500 caracteres após `trim`); vira o `statusReason` da matrícula na aprovação.
* `+ response: string | null`  
  Parecer da secretaria ou coordenação (obrigatório na reprovação).
* `+ requestedAt: datetime`  
  Data e hora do pedido.
* `+ decidedAt: datetime | null`  
  Data e hora da aprovação, reprovação ou desistência.
* `+ decidedById: string | null`
  `Member` que decidiu, ou o próprio aluno na desistência.

### 4.1.22 EnrollmentLockRequestStatus `«Enum»`
#### Valores
* `PENDING`  
  Aguardando decisão na Caixa de Entrada da secretaria e da coordenação.
* `APPROVED`  
  Aprovado; a matrícula foi trancada na mesma transação (ou trancada direto pela secretaria enquanto o pedido estava pendente).
* `REJECTED`  
  Reprovado com parecer; a matrícula não muda.
* `CANCELED`  
  O aluno desistiu, ou a matrícula foi cancelada ou encerrada com o pedido pendente.

### 4.1.23 RequestEnrollmentLockService `«Application Service»`

#### Atributos

* `- enrollmentRepository: EnrollmentRepository`
Leitura e gravação da matrícula (o pedido faz parte do agregado `Enrollment`).

#### Métodos

* `+ execute(input: RequestEnrollmentLockInput): Promise<EnrollmentLockRequestOutput>`
Abre o pedido de trancamento do aluno (`POST /api/v1/enrollments/:enrollmentId/lock-request`). Só `STUDENT` titular (`enrollment.studentId === actorMemberId`, senão `403 FORBIDDEN`); matrícula inexistente responde `404 ENROLLMENT_NOT_FOUND`; fora de `ACTIVE`, `409 ENROLLMENT_INVALID_STATE_TRANSITION`; com pedido `PENDING`, `409 ENROLLMENT_LOCK_REQUEST_ALREADY_PENDING`. Executa `enrollment.requestLock(...)` e grava `EnrollmentLockRequested`. Não altera o estado da matrícula nem a vaga. Retentativa com a mesma `X-Idempotency-Key` (já em `enrollment_events`) devolve o estado atual sem gravar de novo.

#### RequestEnrollmentLockInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ enrollmentId: string`
Matrícula que o aluno quer trancar.
* `+ reason: string`
Motivo do pedido (3 a 500 caracteres após `trim`).
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`).
* `+ actorMemberId: string | null`
`Member` do aluno autenticado (titularidade).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### EnrollmentLockRequestOutput `«DTO»`

Saída comum dos quatro services de pedido de trancamento.

* `+ enrollmentId: string`
Matrícula.
* `+ status: EnrollmentStatus`
Estado da matrícula depois da operação (`LOCKED` só na aprovação).
* `+ statusReason: string | null`
Motivo registrado na matrícula.
* `+ lockRequest: EnrollmentLockRequest`
Pedido depois da operação.

### 4.1.24 CancelEnrollmentLockRequestService `«Application Service»`

#### Atributos

* `- enrollmentRepository: EnrollmentRepository`
Leitura e gravação da matrícula.

#### Métodos

* `+ execute(input: CancelEnrollmentLockRequestInput): Promise<EnrollmentLockRequestOutput>`
O aluno desiste do próprio pedido pendente (`PATCH /api/v1/enrollments/:enrollmentId/lock-request/cancel`). Só `STUDENT` titular (`403 FORBIDDEN`); sem pedido `PENDING`, `409 ENROLLMENT_LOCK_REQUEST_NOT_PENDING`. Executa `enrollment.cancelLockRequest(actorMemberId)` e grava `EnrollmentLockRequestCanceled`. A matrícula continua `ACTIVE` e o aluno pode pedir de novo depois.

#### CancelEnrollmentLockRequestInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ enrollmentId: string`
Matrícula do pedido.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`).
* `+ actorMemberId: string | null`
`Member` do aluno autenticado (titularidade e `decidedById`).
* `+ correlationId: string`
Identificador de correlação da requisição.

### 4.1.25 ApproveEnrollmentLockRequestService `«Application Service»`

#### Atributos

* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para liberar a vaga do aluno na `ClassroomGroup` (`releaseClassroomSeat`), como no `LockEnrollmentService`.
* `- enrollmentRepository: EnrollmentRepository`
Leitura e gravação da matrícula.

#### Métodos

* `+ execute(input: ApproveEnrollmentLockRequestInput): Promise<EnrollmentLockRequestOutput>`
Aprova o pedido (`PATCH /api/v1/enrollments/:enrollmentId/lock-request/approve`, `ADMINISTRATIVE_STAFF` ou `COORDINATOR`). Numa única transação (ADR-016): `enrollment.approveLockRequest(...)` (pedido `APPROVED` e matrícula `ACTIVE` → `LOCKED`), `AcademicCatalogFacade.releaseClassroomSeat` e os eventos `EnrollmentLockRequestApproved` e `EnrollmentLocked`; falha em qualquer passo desfaz todos. Matrícula inexistente: `404 ENROLLMENT_NOT_FOUND`; sem pedido `PENDING`: `409 ENROLLMENT_LOCK_REQUEST_NOT_PENDING`; conflito de versão na vaga: `409 ENROLLMENT_OPTIMISTIC_LOCK_CONFLICT`. Como pedido `PENDING` só existe em matrícula `ACTIVE` (Seção 6.7), não há aprovação de matrícula já trancada ou cancelada.

#### ApproveEnrollmentLockRequestInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ enrollmentId: string`
Matrícula do pedido.
* `+ response?: string | null`
Parecer opcional (3 a 500 caracteres quando enviado).
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
`Member` que decide (`decidedById` e auditoria). Conta sem `Member` vinculado (ex.: coordenador root) também decide: `decidedById` fica `null` e a auditoria registra o `actorUserId`, como no trancamento direto.
* `+ correlationId: string`
Identificador de correlação da requisição.

### 4.1.26 RejectEnrollmentLockRequestService `«Application Service»`

#### Atributos

* `- enrollmentRepository: EnrollmentRepository`
Leitura e gravação da matrícula.

#### Métodos

* `+ execute(input: RejectEnrollmentLockRequestInput): Promise<EnrollmentLockRequestOutput>`
Reprova o pedido com parecer obrigatório (`PATCH /api/v1/enrollments/:enrollmentId/lock-request/reject`, `ADMINISTRATIVE_STAFF` ou `COORDINATOR`). A matrícula e a vaga não mudam. Matrícula inexistente: `404 ENROLLMENT_NOT_FOUND`; sem pedido `PENDING`: `409 ENROLLMENT_LOCK_REQUEST_NOT_PENDING`.

#### RejectEnrollmentLockRequestInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ enrollmentId: string`
Matrícula do pedido.
* `+ response: string`
Parecer obrigatório (3 a 500 caracteres após `trim`).
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
`Member` que decide (`decidedById` e auditoria). Conta sem `Member` vinculado (ex.: coordenador root) também decide: `decidedById` fica `null` e a auditoria registra o `actorUserId`, como no trancamento direto.
* `+ correlationId: string`
Identificador de correlação da requisição.

### 4.1.27 UpdateEnrollmentSubjectsService `«Application Service»`

* `- academicCatalogFacade: AcademicCatalogFacade`
* `- attendanceTrackingFacade: AttendanceTrackingFacade`
* `+ execute(input: UpdateEnrollmentSubjectsInput): Promise<EnrollmentSubjectsOutput>`

Aplica a lista final do `PUT` em uma transação. Valida novas disciplinas com a seleção final, os mínimos na remoção e sincroniza frequência quando a matrícula ativa muda. Grava `EnrollmentSubjectsUpdated` com uma chave por comando. Adição/remoção individuais usam as mesmas regras e os eventos `EnrollmentSubjectAdded`/`EnrollmentSubjectRemoved`.

#### UpdateEnrollmentSubjectsInput `«DTO»`

* `+ enrollmentId: string`, `+ subjectIds: string[]`, `+ actorId: string`, `+ correlationId: string`.
* `+ idempotencyKey: string`

## 4.2 Bounded Context: Lessons
Contexto delimitado responsável pelo planejamento, execução, cancelamento e registro de conteúdos/materiais das aulas presenciais.

### 4.2.1 Lesson `«Aggregate Root»`
#### Atributos
* `- props: LessonProps`  
  Informações necessárias para compor uma aula.

#### Métodos
* `+ static create(input: CreateLessonInput): Lesson`  
  Cria uma nova aula para uma disciplina e turma com status inicial `SCHEDULED` e identificador `UUIDv7`.
* `+ static with(input: LessonProps): Lesson`  
  Reidrata os dados atuais da aula a partir do banco de dados, caso a entidade já exista.
* `+ teach(): void`  
  Marca a aula como ministrada no banco de dados, saindo do status `SCHEDULED` para o `TAUGHT`.
* `+ addFile(fileId: string): void`  
  Anexa um arquivo (`fileId`) na aula (pode ser anexado mais de um arquivo na aula) que serve como material de aula.
* `+ removeFile(fileId: string): void`  
  Remove um arquivo dos anexos.
* `+ updateDetails(input: { content?: string; scheduledFor?: date; startTime?: time; endTime?: time; lessonDurationMinutes?: int; room?: string | null }): void`  
  Atualiza o plano da aula enquanto ela estiver `SCHEDULED`, inclusive a sala (`room`, ADR-031).
* `+ cancel(): void`  
  Marca a aula como cancelada no banco de dados, saindo do status `SCHEDULED` para o `CANCELED`.
* `+ get lessonId(): string`  
  Retorna o identificador único da aula (`UUIDv7`).
* `+ get status(): LessonStatus`  
  Retorna o estado atual da aula (`SCHEDULED`, `TAUGHT` ou `CANCELED`).
* `+ get classroomGroupId(): string`  
  Retorna o identificador da turma (`ClassroomGroup`) vinculada à aula.
* `+ get subjectId(): string`  
  Retorna o identificador da disciplina (`Subject`) ministrada na aula.
* `+ get memberId(): string`  
  Retorna o identificador do professor/membro (`Member`) responsável pela aula.
* `+ get content(): string`  
  Retorna o conteúdo planejado ou ministrado na aula.
* `+ get scheduledFor(): date`  
  Retorna a data para a qual a aula foi agendada.
* `+ get startTime(): time`  
  Retorna o horário de início da aula.
* `+ get endTime(): time`  
  Retorna o horário de término da aula.
* `+ get lessonDurationMinutes(): int`  
  Retorna a duração total da aula em minutos.
* `+ get room(): string | null`  
  Retorna a sala da aula.
* `+ get fileIds(): string[]`  
  Retorna os identificadores dos arquivos anexados na aula (materiais).
* `+ get createdAt(): datetime`  
  Retorna a data e a hora em que o registro da aula foi criado.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização realizada na aula.

### 4.2.2 LessonProps `«Snapshot»`
#### Atributos
* `+ lessonId: string`  
  Identificador único da aula (`UUIDv7`).
* `+ status: LessonStatus`  
  Estado atual da aula (`SCHEDULED`, `TAUGHT`, `CANCELED`).
* `+ classroomGroupId: string`  
  Referência ao `ClassroomGroup` do Bounded Context de *Academic Catalog*.
* `+ subjectId: string`  
  Referência ao `Subject` do Bounded Context de *Academic Catalog*.
* `+ memberId: string`  
  Referência ao `Member` do Bounded Context de *People Management*.
* `+ content: string`  
  Conteúdo planejado/ministrado na aula.
* `+ scheduledFor: date`  
  Data que a aula foi agendada.
* `+ startTime: time`  
  Horário de início da aula.
* `+ endTime: time`  
  Horário de término da aula.
* `+ lessonDurationMinutes: int`  
  Duração da aula.
* `+ room: string | null`  
  Sala onde a aula acontece (ex.: `Laboratório 9`), até 60 caracteres; pode mudar a cada aula (ADR-031).
* `+ fileIds: string[]`
  Identificadores dos arquivos anexados na aula.
* `+ createdAt: datetime`  
  Data e hora de criação da aula.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da aula.

### 4.2.3 CreateLessonInput `«DTO»`
#### Atributos
* `+ classroomGroupId: string`  
  Referência ao `ClassroomGroup` do Bounded Context de *Academic Catalog*.
* `+ subjectId: string`  
  Referência ao `Subject` do Bounded Context de *Academic Catalog*.
* `+ memberId: string`  
  Referência ao `Member` do Bounded Context de *People Management*.
* `+ content: string`  
  Conteúdo planejado/ministrado na aula.
* `+ scheduledFor: date`  
  Data que a aula foi agendada.
* `+ startTime: time`  
  Horário de início da aula.
* `+ endTime: time`  
  Horário de término da aula.
* `+ lessonDurationMinutes: int`  
  Duração da aula.
* `+ room: string | null`  
  Sala onde a aula acontece (ex.: `Laboratório 9`), até 60 caracteres; pode mudar a cada aula (ADR-031).

### 4.2.4 LessonStatus `«Enum»`
#### Valores
* `SCHEDULED`  
  Aula agendada.
* `TAUGHT`  
  Aula já foi ministrada.
* `CANCELED`  
  Aula cancelada.

### 4.2.5 ScheduleLessonService `«Application Service»`

#### Atributos
* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para validar turma (`OPEN` ou `IN_PROGRESS`), vínculo da disciplina na oferta da turma e alocação do docente (`memberId`).
* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para validar se o docente (`memberId`) existe, está `ACTIVE` e possui vínculo `TEACHER`.
* `- lessonsQueryFacade: LessonsQueryFacade`
Contrato interno/de leitura para checar conflito de horário (`scheduledFor`, `startTime`, `endTime`) na mesma turma ou mesmo docente em aulas `SCHEDULED` ou `TAUGHT`, bem como idempotência pela `X-Idempotency-Key`.

#### Métodos
* `+ execute(input: ScheduleLessonInput): Promise<ScheduleLessonOutput>`
Valida permissões, idempotência, intervalo de horário (`endTime > startTime`), duração, conflitos de horário e alocações, criando uma `Lesson` com status `SCHEDULED` e identificador `UUIDv7`.

#### ScheduleLessonInput `«DTO»`
* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`TEACHER` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (usado para validar titularidade quando `actorRole === TEACHER`).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ classroomGroupId: string`
Identificador da turma (`ClassroomGroup`).
* `+ subjectId: string`
Identificador da disciplina (`Subject`).
* `+ memberId: string`
Identificador do professor (`Member`) responsável pela aula.
* `+ content: string`
Conteúdo planejado da aula.
* `+ scheduledFor: date`
Data agendada para a aula.
* `+ startTime: time`
Horário de início da aula.
* `+ endTime: time`
Horário de término da aula.
* `+ lessonDurationMinutes: int`
Duração total da aula em minutos.
* `+ room?: string | null`
Sala da aula (opcional, até 60 caracteres; ADR-031).

#### ScheduleLessonOutput `«DTO»`
* `+ lessonId: string`
Identificador (`UUIDv7`) da aula criada ou já existente para a `idempotencyKey`.
* `+ status: LessonStatus`
Estado resultante da aula (`SCHEDULED`).

### 4.2.6 UpdateLessonService `«Application Service»`

#### Atributos
* `- lessonsQueryFacade: LessonsQueryFacade`
Contrato interno/de leitura para verificar sobreposição de horário da turma ou do docente quando data/horário forem alterados.
#### Métodos
* `+ execute(input: UpdateLessonInput): Promise<UpdateLessonOutput>`
Atualiza os dados permitidos (`content`, `scheduledFor`, `startTime`, `endTime`, `lessonDurationMinutes`, `room`) de uma aula estritamente `SCHEDULED`, revalidando intervalo de horário (`endTime > startTime`) e conflitos de horário se necessário.

#### UpdateLessonInput `«DTO»`
* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ lessonId: string`
Identificador da aula planejada.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`TEACHER` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (para validar se é o docente titular da aula).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ content?: string`
Novo conteúdo planejado.
* `+ scheduledFor?: date`
Nova data agendada.
* `+ startTime?: time`
Novo horário de início.
* `+ endTime?: time`
Novo horário de término.
* `+ lessonDurationMinutes?: int`
Nova duração em minutos.
* `+ room?: string | null`
Nova sala; `null` limpa, ausente mantém (ADR-031). Trocar só a sala não revalida conflito de horário.

#### UpdateLessonOutput `«DTO»`
* `+ lessonId: string`
Identificador da aula atualizada.
* `+ status: LessonStatus`
Estado atual da aula (`SCHEDULED`).
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.2.7 AttachLessonMaterialService `«Application Service»`
#### Atributos
* `- fileUploadFacade: FileUploadFacade`
Contrato para consumir a reserva de upload (`fileId`, finalidade `LESSON_MATERIAL`): confere dono, validade e o objeto no S3 e marca o arquivo como `ATTACHED` na mesma transação (ADR-025).

#### Métodos
* `+ execute(input: AttachLessonMaterialInput): Promise<LessonMaterialsOutput>`
Anexa a uma aula em estado `SCHEDULED` ou `TAUGHT` o arquivo que o próprio usuário acabou de enviar na tela da aula: valida titularidade, chama `FileUploadFacade.consumeUpload` e executa `lesson.addFile(fileId)` na mesma transação. Não existe listagem de arquivos para escolher: o `fileId` vem sempre de uma reserva recém-feita pelo mesmo usuário.

#### AttachLessonMaterialInput `«DTO»`
* `+ lessonId: string`
Identificador da aula alvo.
* `+ fileId: string`
Identificador da reserva de upload (`POST /api/v1/files/upload-requests`) cujo arquivo o frontend já enviou direto ao S3.
* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação (ADR-013).
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`TEACHER` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (para validar se é o docente titular).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### LessonMaterialsOutput `«DTO»`
* `+ lessonId: string`
Identificador da aula.
* `+ fileIds: string[]`
Coleção atualizada de identificadores de materiais anexados na aula.

### 4.2.8 RemoveLessonMaterialService `«Application Service»`
#### Atributos
* `- fileUploadFacade: FileUploadFacade`
Contrato para liberar o arquivo removido (`releaseFile`): o registro vira `RELEASED` na mesma transação e o job de limpeza apaga o objeto no S3 (ADR-025).

#### Métodos
* `+ execute(input: RemoveLessonMaterialInput): Promise<LessonMaterialsOutput>`
Remove um arquivo (`fileId`) da coleção `fileIds` de uma aula em estado `SCHEDULED` ou `TAUGHT`.

#### RemoveLessonMaterialInput `«DTO»`
* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ lessonId: string`
Identificador da aula alvo.
* `+ fileId: string`
Identificador do arquivo a ser removido.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`TEACHER` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (para validar se é o docente titular).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### LessonMaterialsOutput `«DTO»`
* `+ lessonId: string`
Identificador da aula.
* `+ fileIds: string[]`
Coleção atualizada de identificadores de materiais anexados na aula.

### 4.2.9 MarkLessonAsTaughtService `«Application Service»`
#### Atributos
* `- enrollmentsFacade: EnrollmentsFacade`
Contrato para obter os alunos com matrícula `ACTIVE` na turma e disciplina da aula.
* `- attendanceTrackingFacade: AttendanceTrackingFacade`
Contrato para gerar/habilitar os registros de chamada (`Attendance` com status inicial `PENDING`) para os alunos ativos da aula.

#### Métodos
* `+ execute(input: MarkLessonAsTaughtInput): Promise<MarkLessonAsTaughtOutput>`
Valida se a aula está `SCHEDULED`, se `scheduledFor` não é data futura e se `content` não está vazio, transita para `TAUGHT` e aciona o *Attendance Tracking* para habilitar a chamada.

#### MarkLessonAsTaughtInput `«DTO»`
* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ lessonId: string`
Identificador da aula a ser marcada como ministrada.
* `+ content: string`
Descrição não vazia do conteúdo ministrado na aula.
* `+ referenceDate: date`
Data corrente de execução para impedir marcação de aula com data futura.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`TEACHER` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (para validar titularidade quando `actorRole === TEACHER`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### MarkLessonAsTaughtOutput `«DTO»`
* `+ lessonId: string`
Identificador da aula.
* `+ status: LessonStatus`
Novo estado da aula (`TAUGHT`).
* `+ attendanceSheetCount: number`
Quantidade de registros de chamada (`PENDING`) gerados/habilitados no *Attendance Tracking*.

### 4.2.10 CancelLessonService `«Application Service»`

#### Atributos
* `- attendanceTrackingFacade: AttendanceTrackingFacade`
Contrato para garantir que a aula cancelada não gere pendência de chamada no *Attendance Tracking*.
#### Métodos
* `+ execute(input: CancelLessonInput): Promise<CancelLessonOutput>`
Cancela uma aula em estado `SCHEDULED` (exigindo justificativa quando no mesmo dia ou conforme regra institucional), libera o horário na grade e remove pendência de chamada.

#### CancelLessonInput `«DTO»`
* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ lessonId: string`
Identificador da aula a ser cancelada.
* `+ reason?: string | null`
Justificativa do cancelamento (obrigatória no mesmo dia da aula ou conforme regra institucional).
* `+ referenceDate: date`
Data corrente para verificar se o cancelamento ocorre no mesmo dia de `scheduledFor`.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`TEACHER` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (para validar titularidade quando `actorRole === TEACHER`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CancelLessonOutput `«DTO»`
* `+ lessonId: string`
Identificador da aula cancelada.
* `+ status: LessonStatus`
Estado final da aula (`CANCELED`).
* `+ reason: string | null`
Justificativa registrada, quando informada.

### 4.2.11 GetLessonDetailsService `«Application Service»`
#### Atributos
* `- enrollmentsFacade: EnrollmentsFacade`
Contrato para verificar se o aluno (`STUDENT`) possui matrícula `ACTIVE` na turma da aula e gerar/autorizar acesso aos materiais anexados.
* `- storageFacade: ObjectStorageFacade`
Contrato para fornecer URLs pré-assinadas dos materiais anexados conforme permissão do perfil.
* `- fileUploadFacade: FileUploadFacade`
Contrato para ler nome, tipo e tamanho dos arquivos anexados (`findAttachedFiles`).

#### Métodos
* `+ execute(input: GetLessonDetailsInput): Promise<GetLessonDetailsOutput>`
Retorna os detalhes de uma aula agendada, ministrada ou cancelada (`GET /api/v1/lessons/:lessonId`, ADR-031) com um item por arquivo anexado. Acesso: `STUDENT` com matrícula `ACTIVE` na turma (`EnrollmentsFacade.validateActiveStudentEnrollment`), `TEACHER` titular da aula, `ADMINISTRATIVE_STAFF` e `COORDINATOR`; os demais recebem `403 FORBIDDEN`. Aula inexistente ou removida: `404 LESSON_NOT_FOUND`. Chama `findAttachedFiles` uma vez com os `fileIds` da aula e `createDownloadUrl` para cada arquivo (900 segundos, chave `files/<fileId>`). Arquivo que não aparece em `findAttachedFiles` (liberado entre a leitura e a consulta) fica de fora. Somente leitura.

#### GetLessonDetailsInput `«DTO»`
* `+ lessonId: string`
Identificador da aula consultada.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetLessonDetailsOutput `«DTO»`
* `+ lesson: LessonProps`
Snapshot da aula consultada.
* `+ materials: Array<{ fileId: string; fileName: string; contentType: string; sizeBytes: number; downloadUrl: string; expiresAt: datetime }>`
Um item por arquivo anexado, na ordem de `fileIds`, com a URL pré-assinada de leitura e o fim da validade dela. Aula sem anexos devolve lista vazia.

### 4.2.12 ListTaughtLessonsHistoryService `«Application Service»`

#### Atributos
* `- enrollmentsFacade: EnrollmentsFacade`
Contrato para restringir o escopo aos alunos/turmas vinculados quando o perfil for `STUDENT`.
* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para validar vínculos de turma/disciplina/docente conforme o perfil solicitante.

#### Métodos
* `+ execute(input: ListTaughtLessonsHistoryInput): Promise<ListTaughtLessonsHistoryOutput>`
Consulta o histórico de aulas ministradas (`TAUGHT`) com dados agregados e detalhados, paginação e respeitando as regras de visibilidade por perfil.

#### ListTaughtLessonsHistoryInput `«DTO»`
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator.
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ classroomGroupId?: string`
Filtro opcional por turma.
* `+ subjectId?: string`
Filtro opcional por disciplina.
* `+ teacherId?: string`
Filtro opcional por docente.
* `+ startDate?: date`
Data inicial opcional do período.
* `+ endDate?: date`
Data final opcional do período.
* `+ page: number`
Número da página para listagem paginada.
* `+ pageSize: number`
Tamanho da página.

#### ListTaughtLessonsHistoryOutput `«DTO»`
* `+ items: LessonProps[]`
Lista paginada de aulas ministradas (`TAUGHT`).
* `+ totalItems: number`
Total de registros encontrados.
* `+ totalWorkloadMinutes: number`
Carga horária total agregada em minutos das aulas ministradas no filtro.

### 4.2.13 LessonRepository `«Repository Interface»`

#### Métodos

* `+ findById(lessonId: string): Promise<Lesson | null>`
Busca uma aula pelo identificador único (`UUIDv7`) e reidrata a entidade via `Lesson.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Lesson | null>`
Busca uma aula previamente agendada a partir da chave idempotente (`X-Idempotency-Key`) para evitar duplicidade em retentativas.
* `+ findConflictingLessons(params: LessonScheduleConflictQuery): Promise<Lesson[]>`
Busca aulas em estado `SCHEDULED` ou `TAUGHT` na mesma data (`scheduledFor`) com sobreposição de horário (`startTime` / `endTime`) para a mesma turma (`classroomGroupId`) ou mesmo docente (`memberId`).
* `+ findTaughtHistory(filter: TaughtLessonsHistoryFilter): Promise<{ items: Lesson[]; totalItems: number; totalWorkloadMinutes: number }>`
Consulta de forma paginada as aulas ministradas (`TAUGHT`) com filtros opcionais e cálculo da carga horária total agregada em minutos.
* `+ hasScheduledLessonsByClassroomAndSubject(classroomGroupId: string, subjectId?: string): Promise<boolean>`
Verifica se existem aulas ainda em estado `SCHEDULED` para a turma (e opcionalmente disciplina) informada.
* `+ hasLessonsBySubject(subjectId: string): Promise<boolean>`
Verifica se a disciplina possui aulas vinculadas no histórico ou cronograma.
* `+ create(lesson: Lesson, auditMetadata: LessonAuditMetadata): Promise<Lesson>`
Persiste o snapshot inicial da aula (`toSnapshot()`) com `idempotencyKey` e o registro de auditoria correspondente.
* `+ save(lesson: Lesson, auditMetadata?: LessonAuditMetadata): Promise<void>`
Persiste alterações de estado, agendamento, anexos ou conteúdo da aula (`toSnapshot()`) e registra auditoria quando aplicável.

### 4.2.14 DrizzleORMLessonRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(lessonId: string): Promise<Lesson | null>`
Consulta a tabela `lessons` (e anexos vinculados) pelo `lesson_id` e reidrata via `Lesson.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Lesson | null>`
Consulta a coluna `idempotency_key` única na tabela `lessons` e reidrata via `Lesson.with(snapshot)` se já existir.
* `+ findConflictingLessons(params: LessonScheduleConflictQuery): Promise<Lesson[]>`
Executa consulta SQL via Drizzle filtrando `scheduled_for`, status em `('SCHEDULED', 'TAUGHT')`, sobreposição de intervalo de horário e igualdade de `classroom_group_id` ou `member_id` (excluindo `excludeLessonId` quando informado).
* `+ findTaughtHistory(filter: TaughtLessonsHistoryFilter): Promise<{ items: Lesson[]; totalItems: number; totalWorkloadMinutes: number }>`
Executa consulta filtrada por `status = 'TAUGHT'` com `LIMIT` / `OFFSET` e agregação (`SUM(lesson_duration_minutes)`), reidratando os itens via `Lesson.with(snapshot)`.
* `+ hasScheduledLessonsByClassroomAndSubject(classroomGroupId: string, subjectId?: string): Promise<boolean>`
Verifica existência de registros com `status = 'SCHEDULED'` para `classroom_group_id` (e `subject_id`, se fornecido).
* `+ hasLessonsBySubject(subjectId: string): Promise<boolean>`
Consulta se existe ao menos um registro em `lessons` referenciando `subject_id`.
* `+ create(lesson: Lesson, auditMetadata: LessonAuditMetadata): Promise<Lesson>`
Insere o snapshot inicial da aula (`lesson.toSnapshot()`) na tabela `lessons` (tratando violação `23505` de `idempotency_key` retornando o registro existente) e grava o evento de auditoria.
* `+ save(lesson: Lesson, auditMetadata?: LessonAuditMetadata): Promise<void>`
Atualiza os campos da tabela `lessons` via `lesson.toSnapshot()` e insere o registro imutável na tabela de auditoria quando `auditMetadata` é informado.

### 4.2.15 LessonsFacade `«Facade»`

#### Atributos

* `- lessonRepository: LessonRepository`
Repositório interno de leitura/consulta e verificação de aulas (`Lesson`) do Bounded Context de *Lessons*.

#### Métodos

* `+ hasScheduledLessonsForEnrollment(input: HasScheduledLessonsForEnrollmentInput): Promise<HasScheduledLessonsForEnrollmentOutput>`
Verifica se existem aulas ainda em estado `SCHEDULED` nas disciplinas/turma vinculadas à matrícula antes do fechamento letivo (`ConcludeEnrollmentService`).
* `+ hasScheduledLessonsForTeacher(input: HasScheduledLessonsForTeacherInput): Promise<HasScheduledLessonsForTeacherOutput>`
Verifica se o docente (`teacherId`) possui aulas `SCHEDULED` futuras sem substituto antes da inativação do membro em *People Management*.
* `+ hasLessonsForSubjectInCourse(input: HasLessonsForSubjectInCourseInput): Promise<HasLessonsForSubjectInCourseOutput>`
Verifica se uma disciplina (`subjectId`) está vinculada a aulas em turmas do curso ao remover a disciplina da matriz curricular em *Academic Catalog*.
* `+ areAllScheduledLessonsCompletedForClassroom(input: AreAllScheduledLessonsCompletedForClassroomInput): Promise<AreAllScheduledLessonsCompletedForClassroomOutput>`
Verifica se todas as aulas `SCHEDULED` de uma turma (`classroomGroupId`) foram concluídas/encerradas antes de fechar a turma em *Academic Catalog*.
* `+ validateLessonForAttendance(input: ValidateLessonForAttendanceInput): Promise<ValidateLessonForAttendanceOutput>`
Valida se a aula (`lessonId`) está com status `TAUGHT`, retorna a data/horário da aula para cálculo de prazos regimentais (lançamento, retificação e justificativa) e confirma a titularidade do docente em *Attendance Tracking*.
* `+ validateStudentLessonAccess(input: ValidateStudentLessonAccessInput): Promise<ValidateStudentLessonAccessOutput>`
Valida escopo e acesso do aluno (`studentId`) à aula/turma/disciplina em consultas de aulas e histórico. Sem consumidor em outro contexto até o momento (ver Seção 7.2.1).
* `+ listTaughtLessonIdsForClassroomSubject(input: ListTaughtLessonIdsForClassroomSubjectInput): Promise<ListTaughtLessonIdsForClassroomSubjectOutput>`
Retorna os identificadores das aulas `TAUGHT` (não removidas) de uma turma e disciplina, base do cálculo de percentual de frequência em *Attendance Tracking* (o contexto de frequência não conhece turma nem disciplina).
* `+ getLessonsForReport(input: GetLessonsForReportInput): Promise<GetLessonsForReportOutput>`
Retorna, em lotes ordenados por `scheduledFor`, `startTime` e `lessonId`, os snapshots de aulas não removidas filtrados por turma, disciplina, docente, intervalo de datas e status, para os relatórios `LESSON_LOG` e `ATTENDANCE_SHEET` em *Reports*.

#### HasScheduledLessonsForEnrollmentInput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula em fechamento letivo.
* `+ classroomGroupId: string`
Identificador da turma vinculada à matrícula.
* `+ subjectIds: string[]`
Lista de identificadores das disciplinas (`Subject`) vinculadas à matrícula.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### HasScheduledLessonsForEnrollmentOutput `«DTO»`

* `+ hasScheduledLessons: boolean`
Indica se existe ao menos uma aula com status `SCHEDULED` nas disciplinas/turma da matrícula.
* `+ scheduledLessonCount: number`
Quantidade de aulas ainda em status `SCHEDULED` encontradas.
* `+ scheduledLessonIds: string[]`
Lista de identificadores das aulas ainda em status `SCHEDULED` (quando aplicável para diagnóstico/erro).

#### HasScheduledLessonsForTeacherInput `«DTO»`

* `+ memberId: string`
Identificador único do `Member` (docente) a ser verificado antes da inativação (`InactivateMemberService`).
* `+ referenceDate?: datetime | null`
Data/hora de referência para considerar aulas futuras em estado `SCHEDULED`, assumindo o instante atual quando omitida.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### HasScheduledLessonsForTeacherOutput `«DTO»`

* `+ hasBlockingScheduledLessons: boolean`
Indica se o membro possui aulas `SCHEDULED` futuras sem substituto definido que bloqueiam a inativação imediata.
* `+ scheduledLessonCount: number`
Quantidade de aulas `SCHEDULED` futuras sem substituto encontradas para o membro.
* `+ scheduledLessonIds: string[]`
Lista de identificadores (`UUIDv7`) das aulas `SCHEDULED` futuras sem substituto identificadas.

#### ValidateLessonForAttendanceInput `«DTO»`

* `+ lessonId: string`
Identificador da aula (`Lesson`) alvo do registro, edição ou justificativa de frequência.
* `+ teacherId?: string | null`
Identificador do docente solicitante para verificação de titularidade, quando aplicável.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateLessonForAttendanceOutput `«DTO»`

* `+ exists: boolean`
Indica se a aula existe no Bounded Context de *Lessons*.
* `+ isTaught: boolean`
Indica se a aula está com status `TAUGHT` (requisito para lançamento de frequência).
* `+ lessonDate: datetime | null`
Data e hora da aula para verificação de prazos regimentais de lançamento, retificação e justificativa.
* `+ assignedTeacherId: string | null`
Identificador do docente responsável/alocado na aula.
* `+ classroomGroupId: string | null`
Turma da aula (`null` quando a aula não existe), usada por *Attendance Tracking* para buscar as aulas irmãs no cálculo de percentual.
* `+ subjectId: string | null`
Disciplina da aula (`null` quando a aula não existe).

#### HasLessonsForSubjectInCourseInput `«DTO»`

* `+ courseId: string`
Identificador do curso (`Course`) cuja matriz curricular está sendo alterada.
* `+ subjectId: string`
Identificador da disciplina (`Subject`) a ser removida da matriz curricular.
* `+ classroomGroupIds?: string[]`
Lista opcional de identificadores de turmas do curso associadas à disciplina para restringir a busca.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### HasLessonsForSubjectInCourseOutput `«DTO»`

* `+ hasLinkedLessons: boolean`
Indica se existe ao menos uma aula vinculada à disciplina em turmas do curso, bloqueando a remoção direta da matriz.
* `+ lessonCount: number`
Quantidade de aulas encontradas vinculadas à disciplina no escopo do curso.
* `+ lessonIds: string[]`
Lista de identificadores (`UUIDv7`) das aulas vinculadas à disciplina encontradas.

#### AreAllScheduledLessonsCompletedForClassroomInput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma (`ClassroomGroup`) em processo de encerramento ou conclusão.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### AreAllScheduledLessonsCompletedForClassroomOutput `«DTO»`

* `+ allCompleted: boolean`
Indica se não restam aulas em estado `SCHEDULED` pendentes de execução ou cancelamento na turma.
* `+ remainingScheduledCount: number`
Quantidade de aulas ainda em estado `SCHEDULED` na turma.
* `+ remainingScheduledLessonIds: string[]`
Lista de identificadores (`UUIDv7`) das aulas ainda em estado `SCHEDULED` na turma.

#### ValidateStudentLessonAccessInput `«DTO»`

* `+ lessonId: string`
Identificador da aula (`Lesson`) consultada.
* `+ studentId: string`
Identificador do `Member` (perfil aluno) solicitante.
* `+ classroomGroupId: string`
Identificador da turma vinculada à aula.
* `+ subjectId: string`
Identificador da disciplina vinculada à aula.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateStudentLessonAccessOutput `«DTO»`

* `+ hasAccess: boolean`
Indica se o aluno possui vínculo válido/elegível para acessar os detalhes ou o histórico da aula.
* `+ reason: string | null`
Motivo da negação quando `hasAccess` for `false` (ex.: aula inexistente, fora da turma/disciplina ou sem vínculo ativo do aluno).

#### ListTaughtLessonIdsForClassroomSubjectInput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma.
* `+ subjectId: string`
Identificador da disciplina.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ListTaughtLessonIdsForClassroomSubjectOutput `«DTO»`

* `+ lessonIds: string[]`
Identificadores (`UUIDv7`) das aulas `TAUGHT` da turma e disciplina, em ordem cronológica.

#### GetLessonsForReportInput `«DTO»`

* `+ classroomGroupId?: string | null`
Filtro opcional por turma.
* `+ subjectId?: string | null`
Filtro opcional por disciplina.
* `+ memberId?: string | null`
Filtro opcional por docente.
* `+ from?: date | null`
Data inicial (inclusiva) de `scheduledFor`.
* `+ to?: date | null`
Data final (inclusiva) de `scheduledFor`.
* `+ statuses?: LessonStatus[]`
Filtro opcional por status; quando ausente, considera todos.
* `+ offset: number`
Posição inicial do lote (`0` no primeiro lote; o *worker* usa o `lastProcessedCursor` do `Report`).
* `+ limit: number`
Tamanho do lote, entre `1` e `250` (ADR-006).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetLessonsForReportOutput `«DTO»`

* `+ lessons: LessonProps[]`
Snapshots do lote solicitado.
* `+ totalCount: number`
Total de aulas que atendem aos filtros (independente do lote).

### 4.2.16 LessonsDomainError `«DomainError»`

#### Atributos

* `+ readonly context: string`
Identificador do Bounded Context de origem do erro (`'Lessons'`).
* `+ readonly code: string`
Código padronizado e legível por máquina que identifica a falha de domínio de aula ou material didático (ex.: `'LESSON_NOT_FOUND'`, `'LESSON_SCHEDULE_CONFLICT'`).
* `+ readonly title: string`
Título curto e padronizado do erro para composição da resposta HTTP de erro.
* `+ readonly statusCode: number`
Código de status HTTP associado ao erro de domínio (`404`, `409` ou `422`), resolvido a partir da classificação do erro.

#### Métodos

* `+ static notFound(lessonId: string): LessonsDomainError`
Cria erro `404` (`LESSON_NOT_FOUND`) quando uma aula (`lessonId`) não é encontrada no repositório de *Lessons*.
* `+ static materialNotFound(lessonId: string, fileId: string): LessonsDomainError`
Cria erro `404` (`LESSON_MATERIAL_NOT_FOUND`) quando o anexo (`fileId`) associado à aula (`lessonId`) não é encontrado ou já foi removido.
* `+ static invalidStateTransition(currentStatus: string, targetAction: string): LessonsDomainError`
Cria erro `409` (`LESSON_INVALID_STATE_TRANSITION`) quando uma transição de estado ou operação viola a máquina de estados da aula ou tenta alterar uma aula já concluída (`TAUGHT`) ou cancelada (`CANCELED`).
* `+ static scheduleConflict(scheduledFor: string, startTime: string, endTime: string): LessonsDomainError`
Cria erro `409` (`LESSON_SCHEDULE_CONFLICT`) quando há sobreposição de horário no mesmo dia e intervalo para a turma ou para o docente responsável.
* `+ static invalidTimeRange(startTime: string, endTime: string): LessonsDomainError`
Cria erro `422` (`LESSON_INVALID_TIME_RANGE`) quando o intervalo de horário da aula é inválido (`endTime <= startTime`) ou possui duração incompatível.
* `+ static outsideOperatingHours(scheduledFor: string, startTime: string, endTime: string): LessonsDomainError`
Cria erro `422` (`LESSON_OUTSIDE_OPERATING_HOURS`) quando a data/horário da aula está fora do expediente escolar (seg–sex 07h00–17h00, sáb 07h00–14h00, domingos proibidos).
* `+ static futureLessonCannotBeTaught(lessonId: string, scheduledFor: string): LessonsDomainError`
Cria erro `422` (`LESSON_FUTURE_LESSON_CANNOT_BE_TAUGHT`) quando há tentativa de marcar como realizada (`TAUGHT`) uma aula agendada para data/hora futura.

### 4.2.17 RemoveLessonService `«Application Service»`

#### Atributos

* `- lessonRepository: LessonRepository`
Repositório interno de leitura/consulta e verificação de aulas (`Lesson`) do Bounded Context de *Lessons*.

#### Métodos

* `+ execute(input: RemoveLessonInput): Promise<void>`
Marca a aula com o timestamp ocorrido na coluna `deleted_at` no banco de dados, na consulta da listagem de aulas esse registro vai parar de ser exibido. Replay com a mesma `idempotencyKey` devolve `204` sem nova alteração.

#### RemoveLessonInput `«DTO»`

* `+ lessonId: string`
Identificador da aula a ser removida.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`TEACHER` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (para validar titularidade quando `actorRole === TEACHER`).
* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ correlationId: string`
Identificador de correlação da requisição.

### 4.2.18 LessonsQueryFacade `«Facade»`

Facade **interna** de leitura do contexto *Lessons*: só os services do próprio contexto a usam (não é costura entre contextos e não tem *stub*).

#### Atributos

* `- lessonRepository: LessonRepository`
Repositório interno de aulas (`Lesson`).

#### Métodos

* `+ findLessonByIdempotencyKey(input: FindLessonByIdempotencyKeyInput): Promise<LessonProps | null>`
Retorna a aula já criada com a `idempotencyKey` informada (replay no `ScheduleLessonService`), ou `null`.
* `+ findScheduleConflicts(input: FindLessonScheduleConflictsInput): Promise<FindLessonScheduleConflictsOutput>`
Procura aulas `SCHEDULED` ou `TAUGHT`, não removidas (`deletedAt` nulo), da mesma turma **ou** do mesmo docente, na mesma data e com intervalo de horário sobreposto (`startTime < outro.endTime` e `endTime > outro.startTime`). Usado no `ScheduleLessonService` e no `UpdateLessonService`.

#### FindLessonByIdempotencyKeyInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### FindLessonScheduleConflictsInput `«DTO»`

* `+ classroomGroupId: string`
Turma da aula.
* `+ memberId: string`
Docente da aula.
* `+ scheduledFor: date`
Data da aula.
* `+ startTime: time`
Horário de início.
* `+ endTime: time`
Horário de término.
* `+ excludeLessonId?: string | null`
Aula a ignorar (a própria aula, na edição).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### FindLessonScheduleConflictsOutput `«DTO»`

* `+ hasConflict: boolean`
`true` quando há ao menos uma aula conflitante.
* `+ classroomConflictLessonIds: string[]`
Aulas da mesma turma com horário sobreposto.
* `+ teacherConflictLessonIds: string[]`
Aulas do mesmo docente com horário sobreposto.

### 4.2.19 ListLessonsService `«Application Service»`

Consulta a listagem paginada do Cronograma por qualquer estado da aula. Para `STUDENT`, exige turma e disciplina com matrícula `ACTIVE`; para `TEACHER`, restringe os resultados ao próprio `memberId` e valida escopo via Academic Catalog. Aplica `status`, período e demais filtros suportados por `LessonRepository.findPage`.

#### Atributos

* `- enrollmentsFacade: EnrollmentsFacade`
Valida a matrícula ativa ao consultar aulas como estudante.
* `- academicCatalogFacade: AcademicCatalogFacade`
Valida o escopo do professor e resolve os rótulos acadêmicos da listagem.

#### Métodos

* `+ execute(input: ListLessonsInput): Promise<ListLessonsOutput>`

#### ListLessonsInput `«DTO»`

* `+ actorUserId: string`, `+ actorRole: UserRole`, `+ actorMemberId: string | null`, `+ correlationId: string`
Identidade e perfil do ator e rastreabilidade da consulta.
* `+ classroomGroupId?: string`, `+ subjectId?: string`, `+ memberId?: string`, `+ status?: LessonStatus`
Filtros opcionais; aluno exige turma e disciplina, docente não pode consultar outro `memberId`.
* `+ startDate?: date`, `+ endDate?: date`, `+ page: number`, `+ limit: number`
Período e paginação da listagem.

#### ListLessonsOutput `«DTO»`

* `+ items: LessonProps[]`
Aulas em qualquer estado, conforme filtro e escopo autorizado.
* `+ labels: LessonDisplayLabel[]`
Rótulos acadêmicos consultados em lote via Academic Catalog.
* `+ totalItems: number`
Total de aulas encontradas.

## 4.3 Bounded Context: Attendance Tracking
Contexto delimitado responsável pelo registro diário de chamada, cálculo de frequência e fluxo de justificativas de ausência.

### 4.3.1 Attendance `«Aggregate Root»`
#### Atributos
* `- props: AttendanceProps`  
  Informações necessárias para compor uma frequência.

#### Métodos
* `+ static create(input: CreateAttendanceInput): Attendance`  
  Cria uma nova frequência para uma aula e aluno com status inicial `PENDING` e identificador `UUIDv7`.
* `+ static with(input: AttendanceProps): Attendance`  
  Reidrata os dados atuais da frequência a partir do banco de dados, caso a entidade já exista.
* `+ markAsPresent(): void`  
  Marca o aluno com presença.
* `+ markAsAbsent(): void`  
  Marca o aluno com falta.
* `+ justifyAbsent(input: CreateAbsenceJustificationInput): AbsenceJustification`  
  Abre uma solicitação para justificar a falta.
* `+ markAsExcusedAbsence(): void`  
  Marca o aluno com falta justificada.
* `+ get attendanceId(): string`  
  Retorna o identificador único da frequência.
* `+ get status(): AttendanceStatus`  
  Retorna o status da frequência.
* `+ get lessonId(): string`  
  Retorna o identificador da aula vinculada.
* `+ get memberId(): string`  
  Retorna o identificador do membro (aluno) vinculado.
* `+ get createdAt(): datetime`  
  Retorna a data e hora de criação da frequência.
* `+ get updatedAt(): datetime`  
  Retorna a data e hora da última atualização da frequência.

### 4.3.2 AttendanceProps `«Snapshot»`
#### Atributos
* `+ attendanceId: string`  
  Identificador único da frequência do aluno (`UUIDv7`).
* `+ status: AttendanceStatus`  
  Estado atual da frequência (`PENDING`, `PRESENT`, `ABSENT`, `PARTIAL_ABSENCE`, `EXCUSED_ABSENCE`).
* `+ lessonId: string`  
  Referência ao `Lesson` do Bounded Context de *Lessons*.
* `+ memberId: string`  
  Referência ao `Member` do Bounded Context de *People Management*.
* `+ createdAt: datetime`  
  Data e hora de criação da frequência.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da frequência.

### 4.3.3 CreateAttendanceInput `«DTO»`
#### Atributos
* `+ lessonId: string`  
  Referência ao `Lesson` do Bounded Context de *Lessons*.
* `+ memberId: string`  
  Referência ao `Member` do Bounded Context de *People Management*.

### 4.3.4 AttendanceStatus `«Enum»`
#### Valores
* `PENDING`  
  Frequência pendente atualização (estado inicial).
* `PRESENT`  
  Aluno com presença.
* `ABSENT`  
  Aluno com falta.
* `PARTIAL_ABSENCE`  
  Aluno com falta parcial.
* `EXCUSED_ABSENCE`  
  Aluno com falta efetivamente justificada.

### 4.3.5 AbsenceJustification `«Entity»`

#### Atributos
* `- props: AbsenceJustificationProps`  
  Informações necessárias para compor uma justificativa de falta.
#### Métodos
* `+ static create(input: CreateAbsenceJustificationInput): AbsenceJustification`  
  Cria uma nova justificativa de falta com status inicial `PENDING` e identificador `UUIDv7`.
* `+ static with(input: AbsenceJustificationProps): AbsenceJustification`  
  Reidrata os dados atuais da justificativa de falta a partir do banco de dados, caso a entidade já exista.
* `+ approve(): void`  
  Aprova a justificativa de falta do aluno.
* `+ reject(): void`  
  Reprova a justificativa de falta do aluno.
* `+ get absenceJustificationId(): string`  
  Retorna o identificador único da justificativa.
* `+ get attendanceId(): string`  
  Retorna o identificador da frequência vinculada.
* `+ get fileId(): string`  
  Retorna o identificador do arquivo anexado na justificativa.
* `+ get reason(): string`  
  Retorna o motivo do aluno na justificativa.
* `+ get response(): string | null`  
  Retorna o parecer da secretaria/coordenação sobre a justificativa do aluno.
* `+ get createdAt(): datetime`  
  Retorna a data e hora de criação da justificativa.
* `+ get updatedAt(): datetime`  
  Retorna a data e hora da última atualização da justificativa.

### 4.3.6 AbsenceJustificationProps `«Snapshot»`
#### Atributos
* `+ absenceJustificationId: string`  
  Identificador único da justificativa de falta (`UUIDv7`).
* `+ attendanceId: string`  
  Referência da frequência que ficou com status `ABSENT` ou `PARTIAL_ABSENCE`.
* `+ status: AbsenceJustificationStatus`  
  Estado atual da justificativa de falta (`PENDING`, `APPROVED`, `REJECTED`).
* `+ fileId: string | null`  
  Identificador único do arquivo para comprovar justificativa de falta do aluno.
* `+ reason: string`  
  Motivo da falta do aluno.
* `+ response: string | null`  
  Resposta da secretaria/coordenação em relação a justificativa de falta do aluno.
* `+ createdAt: datetime`  
  Data e hora de criação da frequência.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da frequência.

### 4.3.7 CreateAbsenceJustificationInput `«DTO»`
#### Atributos
* `+ fileId: string | null`  
  Identificador único do arquivo para comprovar justificativa de falta do aluno.
* `+ reason: string`  
  Motivo da falta do aluno.

### 4.3.8 AbsenceJustificationStatus `«Enum»`
#### Valores
* `PENDING`  
  Justificativa pendente aprovação/reprovação.
* `APPROVED`  
  Justificativa aprovada.
* `REJECTED`  
  Justificativa reprovada.

### 4.3.9 RecordAttendanceService `«Application Service»`

#### Atributos

* `- lessonsFacade: LessonsFacade`
Contrato para validar se a aula (`lessonId`) está no estado `TAUGHT`, obter data de realização (prazo regimental) e checar titularidade do docente (`TEACHER`).
* `- enrollmentsFacade: EnrollmentsFacade`
Contrato para validar se o aluno (`memberId`) possui matrícula `ACTIVE` na turma e disciplina da aula.

#### Métodos

* `+ execute(input: RecordAttendanceInput): Promise<RecordAttendanceOutput>`
Valida aula `TAUGHT`, matrícula `ACTIVE`, prazo regimental e permissão do ator, transicionando a frequência de `PENDING` para `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE` e recalculando o percentual acumulado do aluno.

#### RecordAttendanceInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ attendanceId: string`
Identificador do registro de frequência (`UUIDv7`).
* `+ status: Exclude<AttendanceStatus, 'PENDING' | 'EXCUSED_ABSENCE'>`
Status lançado na chamada (`PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`).
* `+ referenceDate: datetime`
Data e hora correntes para validar o prazo regimental de lançamento.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`TEACHER`, `ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (usado para validar titularidade da aula quando `actorRole === TEACHER`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### RecordAttendanceOutput `«DTO»`

* `+ attendanceId: string`
Identificador do registro de frequência atualizado.
* `+ status: AttendanceStatus`
Novo status da frequência (`PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`).
* `+ attendancePercentage: number`
Percentual acumulado de frequência do aluno na disciplina após o lançamento.
* `+ belowMinimumAlert: boolean`
Sinaliza se o índice acumulado ficou abaixo do mínimo regimental exigido.

### 4.3.10 UpdateAttendanceService `«Application Service»`

#### Atributos

* `- lessonsFacade: LessonsFacade`
Contrato para obter a data da aula e validar titularidade do docente e prazo regimental (dispensado para `COORDINATOR` com autorização especial).
* `- attendanceQueryFacade: AttendanceQueryFacade`
Contrato interno/de leitura para verificar se existe `AbsenceJustification` em estado `PENDING` vinculada ao `attendanceId`.

#### Métodos

* `+ execute(input: UpdateAttendanceInput): Promise<UpdateAttendanceOutput>`
Retifica um registro de frequência (`PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`), bloqueando alterações em `EXCUSED_ABSENCE` ou com justificativa `PENDING`, e recalcula o percentual de frequência.

#### UpdateAttendanceInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ attendanceId: string`
Identificador do registro de frequência a ser retificado.
* `+ newStatus: Exclude<AttendanceStatus, 'PENDING' | 'EXCUSED_ABSENCE'>`
Novo status de frequência (`PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`).
* `+ specialAuthorization?: boolean`
Indica autorização especial de coordenação para retificação fora do prazo padrão.
* `+ referenceDate: datetime`
Data e hora correntes para validação de prazo regimental.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`TEACHER` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### UpdateAttendanceOutput `«DTO»`

* `+ attendanceId: string`
Identificador do registro de frequência retificado.
* `+ previousStatus: AttendanceStatus`
Status anterior antes da retificação.
* `+ currentStatus: AttendanceStatus`
Novo status aplicado (`PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`).
* `+ attendancePercentage: number`
Percentual acumulado de frequência recalculado.

### 4.3.11 RequestAbsenceJustificationService `«Application Service»`

#### Atributos

* `- lessonsFacade: LessonsFacade`
Contrato para consultar a data da aula (`scheduledFor`) e validar o prazo limite de submissão quando acionado por `STUDENT`.
* `- fileUploadFacade: FileUploadFacade`
Contrato para consumir a reserva de upload do documento comprobatório (`fileId`, finalidade `ABSENCE_JUSTIFICATION`), quando informado, na mesma transação da justificativa (ADR-025).
* `- attendanceQueryFacade: AttendanceQueryFacade`
Contrato interno/de leitura para verificar idempotência (`X-Idempotency-Key`) e impedir duplicidade de justificativa `PENDING` ou `APPROVED` para o mesmo `attendanceId`.

#### Métodos

* `+ execute(input: RequestAbsenceJustificationInput): Promise<RequestAbsenceJustificationOutput>`
Valida idempotência, titularidade, prazo limite, status da frequência (`ABSENT` ou `PARTIAL_ABSENCE`) e documento no S3, criando uma `AbsenceJustification` em status `PENDING`.

#### RequestAbsenceJustificationInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ attendanceId: string`
Identificador da frequência (`ABSENT` ou `PARTIAL_ABSENCE`) alvo da justificativa.
* `+ reason: string`
Motivo obrigatório informado para a ausência.
* `+ fileId: string | null`
Identificador opcional do documento comprobatório previamente enviado ao S3.
* `+ referenceDate: date`
Data corrente para validar o prazo de submissão contado a partir da data da aula.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`, `ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (usado para validar titularidade quando `actorRole === STUDENT`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### RequestAbsenceJustificationOutput `«DTO»`

* `+ absenceJustificationId: string`
Identificador (`UUIDv7`) da justificativa criada ou já existente para a `idempotencyKey`.
* `+ attendanceId: string`
Identificador da frequência vinculada.
* `+ status: AbsenceJustificationStatus`
Estado inicial da justificativa (`PENDING`).

### 4.3.12 ApproveAbsenceJustificationService `«Application Service»`

#### Atributos

* `- attendanceQueryFacade: AttendanceQueryFacade`
Contrato interno/de leitura para recalcular o índice acumulado de frequência do aluno na disciplina após o abono.
* `- lessonsFacade: LessonsFacade`
Contrato para obter a turma e a disciplina da aula da falta e as aulas `TAUGHT` delas, base do recálculo do percentual.

#### Métodos

* `+ execute(input: ApproveAbsenceJustificationInput): Promise<ApproveAbsenceJustificationOutput>`
Aprova uma justificativa `PENDING` (`APPROVED`), transita atomicamente a frequência vinculada para `EXCUSED_ABSENCE`, grava o parecer e recalcula o percentual de frequência.

#### ApproveAbsenceJustificationInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ absenceJustificationId: string`
Identificador da justificativa pendente a ser aprovada.
* `+ response?: string | null`
Parecer administrativo/pedagógico sobre o deferimento.
* `+ actorUserId: string`
Identificador do usuário autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ApproveAbsenceJustificationOutput `«DTO»`

* `+ absenceJustificationId: string`
Identificador da justificativa aprovada.
* `+ justificationStatus: AbsenceJustificationStatus`
Estado final da justificativa (`APPROVED`).
* `+ attendanceId: string`
Identificador da frequência abonada.
* `+ attendanceStatus: AttendanceStatus`
Estado final da frequência (`EXCUSED_ABSENCE`).
* `+ attendancePercentage: number`
Percentual acumulado de frequência recalculado após o abono.

### 4.3.13 RejectAbsenceJustificationService `«Application Service»`

#### Atributos

* `- attendanceQueryFacade: AttendanceQueryFacade`
Contrato interno/de leitura para consultar o índice atual de frequência do aluno sem aplicação de abono.
* `- lessonsFacade: LessonsFacade`
Contrato para obter a turma e a disciplina da aula da falta e as aulas `TAUGHT` delas, base do cálculo do percentual.

#### Métodos

* `+ execute(input: RejectAbsenceJustificationInput): Promise<RejectAbsenceJustificationOutput>`
Indefere uma justificativa `PENDING` (`REJECTED`) exigindo parecer explicativo (`response` não vazio) e mantendo inalterado o status da frequência (`ABSENT` ou `PARTIAL_ABSENCE`).

#### RejectAbsenceJustificationInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ absenceJustificationId: string`
Identificador da justificativa pendente a ser indeferida.
* `+ response: string`
Parecer obrigatório informando o motivo do indeferimento ao aluno.
* `+ actorUserId: string`
Identificador do usuário autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### RejectAbsenceJustificationOutput `«DTO»`

* `+ absenceJustificationId: string`
Identificador da justificativa indeferida.
* `+ justificationStatus: AbsenceJustificationStatus`
Estado final da justificativa (`REJECTED`).
* `+ attendanceId: string`
Identificador da frequência vinculada.
* `+ attendanceStatus: AttendanceStatus`
Status mantido da frequência (`ABSENT` ou `PARTIAL_ABSENCE`).

### 4.3.14 GetStudentAttendanceSummaryService `«Application Service»`

#### Atributos

* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para validar vínculo docente/turma quando consultado por `TEACHER` e obter parâmetros mínimos de frequência da disciplina/curso.
* `- enrollmentsFacade: EnrollmentsFacade`
Contrato para validar matrículas ativas/históricas e escopo de acesso.
* `- lessonsFacade: LessonsFacade`
Contrato para obter as aulas `TAUGHT` de cada turma/disciplina consultada, base do cálculo do percentual.
* `- attendanceQueryFacade: AttendanceQueryFacade`
Contrato interno/de leitura para calcular o percentual de frequência a partir das aulas obtidas.
* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para buscar nome completo, e-mail e telefone dos alunos da página (`getMemberContacts`, ADR-029).

#### Métodos

* `+ execute(input: GetStudentAttendanceSummaryInput): Promise<GetStudentAttendanceSummaryOutput>`
Consulta o histórico e o percentual acumulado de frequência por aluno ou por turma aplicando isolamento de acesso (`STUDENT` acessa apenas os próprios dados) e sinalizando alertas de risco de reprovação por falta. Anexa `student` a cada registro com uma chamada a `getMemberContacts` por página (`memberId` distintos; página vazia não chama).

#### GetStudentAttendanceSummaryInput `«DTO»`

* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator.
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ studentId?: string`
Filtro opcional por aluno (`Member`).
* `+ classroomGroupId?: string`
Filtro opcional por turma (`ClassroomGroup`).
* `+ subjectId?: string`
Filtro opcional por disciplina (`Subject`).
* `+ page: number`
Número da página para listagem paginada.
* `+ pageSize: number`
Tamanho da página.

#### GetStudentAttendanceSummaryOutput `«DTO»`

* `+ items: Array<{ attendance: AttendanceProps; student: MemberContact | null; attendancePercentage: number; dropoutRiskAlert: boolean }>`
Lista paginada com os registros de frequência, o contato do aluno, o percentual acumulado e o alerta de risco de reprovação por falta.
* `+ totalItems: number`
Total de registros encontrados no filtro.


### 4.3.15 AttendanceTrackingFacade `«Facade»`

#### Atributos

* `- attendanceRepository: AttendanceRepository`
Repositório interno de leitura, geração/habilitação e consulta de registros de frequência (`Attendance`) do Bounded Context de *Attendance Tracking*.

#### Métodos

* `+ evaluateEnrollmentAttendanceClosure(input: EvaluateEnrollmentAttendanceClosureInput): Promise<EvaluateEnrollmentAttendanceClosureOutput>`
Verifica se existem registros de frequência (`Attendance`) em status `PENDING` e apura o percentual/frequência mínima regimental do aluno nas disciplinas da matrícula antes do fechamento letivo (`ConcludeEnrollmentService`).
* `+ initializeLessonAttendance(input: InitializeLessonAttendanceInput): Promise<InitializeLessonAttendanceOutput>`
Gera ou habilita os registros de chamada (`PENDING`) para os alunos com matrícula `ACTIVE` na turma/disciplina quando uma aula é marcada como ministrada (`MarkLessonAsTaughtService`).
* `+ cancelLessonAttendancePendencies(input: CancelLessonAttendancePendenciesInput): Promise<CancelLessonAttendancePendenciesOutput>`
Garante que uma aula cancelada não gere ou mantenha pendência de chamada em aberto.
* `+ synchronizeEnrollmentSubjects(input: SynchronizeEnrollmentSubjectsInput, transaction?: TransactionContext): Promise<void>`
Sincroniza a chamada futura do aluno com a seleção final de disciplinas da matrícula ativa. Participa da transação da alteração e recebe a mesma chave do comando. Registros históricos ficam preservados.
* `+ getAttendanceRecordsForReport(input: GetAttendanceRecordsForReportInput): Promise<GetAttendanceRecordsForReportOutput>`
Retorna, em lotes ordenados por `lessonId` e `memberId`, os registros de frequência das aulas informadas (obtidas antes via `LessonsFacade.getLessonsForReport`), para o relatório `ATTENDANCE_SHEET` em *Reports*.

#### SynchronizeEnrollmentSubjectsInput `«DTO»`

* `+ enrollmentId: string`, `+ studentId: string`, `+ classroomGroupId: string`, `+ previousSubjectIds: string[]`, `+ subjectIds: string[]`, `+ idempotencyKey: string`, `+ correlationId: string`.

#### EvaluateEnrollmentAttendanceClosureInput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula em fechamento letivo.
* `+ studentId: string`
Identificador do `Member` aluno vinculado à matrícula.
* `+ classroomGroupId: string`
Identificador da turma vinculada à matrícula.
* `+ subjectIds: string[]`
Lista de identificadores das disciplinas (`Subject`) vinculadas à matrícula.
* `+ minimumAttendancePercentage?: number | null`
Percentual mínimo de frequência regimental exigido, quando informado pelo catálogo/curso.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### EvaluateEnrollmentAttendanceClosureOutput `«DTO»`

* `+ hasPendingAttendances: boolean`
Indica se existem registros de frequência em status `PENDING` para a matrícula/disciplinas.
* `+ pendingAttendanceCount: number`
Quantidade de registros de frequência em status `PENDING` encontrados.
* `+ meetsMinimumAttendance: boolean`
Indica se a frequência apurada atende ao mínimo regimental exigido.
* `+ attendancePercentageBySubject: Record<string, number>`
Percentual de frequência apurado por `subjectId` cursado na matrícula.

#### InitializeLessonAttendanceInput `«DTO»`

* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação de origem, repassada pelo contexto consumidor (ADR-013).
* `+ lessonId: string`
Identificador da aula (`Lesson`) marcada como ministrada.
* `+ classroomGroupId: string`
Identificador da turma vinculada à aula.
* `+ subjectId: string`
Identificador da disciplina vinculada à aula.
* `+ activeStudentIds: string[]`
Lista de identificadores dos alunos (`Member`) com matrícula `ACTIVE` na turma e disciplina.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### InitializeLessonAttendanceOutput `«DTO»`

* `+ lessonId: string`
Identificador da aula vinculada aos registros de chamada.
* `+ initializedCount: number`
Quantidade de registros de frequência (`PENDING`) criados ou habilitados.

#### CancelLessonAttendancePendenciesInput `«DTO»`

* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação de origem, repassada pelo contexto consumidor (ADR-013).
* `+ lessonId: string`
Identificador da aula (`Lesson`) cancelada.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CancelLessonAttendancePendenciesOutput `«DTO»`

* `+ lessonId: string`
Identificador da aula processada.
* `+ canceledOrClearedCount: number`
Quantidade de pendências de chamada removidas ou encerradas por cancelamento da aula.

#### GetAttendanceRecordsForReportInput `«DTO»`

* `+ lessonIds: string[]`
Aulas cujos registros serão retornados (no máximo `250` por chamada).
* `+ memberId?: string | null`
Filtro opcional por aluno.
* `+ offset: number`
Posição inicial do lote (`0` no primeiro lote; o *worker* usa o `lastProcessedCursor` do `Report`).
* `+ limit: number`
Tamanho do lote, entre `1` e `250` (ADR-006).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetAttendanceRecordsForReportOutput `«DTO»`

* `+ attendances: AttendanceProps[]`
Registros do lote solicitado.
* `+ totalCount: number`
Total de registros das aulas informadas (independente do lote).

### 4.3.16 AttendanceTrackingDomainError `«DomainError»`

#### Atributos

* `+ readonly context: string`
Identificador do Bounded Context de origem do erro (`'AttendanceTracking'`).
* `+ readonly code: string`
Código padronizado e legível por máquina que identifica a falha de domínio de frequência ou justificativa de falta (ex.: `'ATTENDANCE_NOT_FOUND'`, `'ATTENDANCE_INVALID_TRANSITION'`).
* `+ readonly title: string`
Título curto e padronizado do erro para composição da resposta HTTP de erro.
* `+ readonly statusCode: number`
Código de status HTTP associado ao erro de domínio (`404`, `409` ou `422`), resolvido a partir da classificação do erro.

#### Métodos

* `+ static attendanceNotFound(attendanceId: string): AttendanceTrackingDomainError`
Cria erro `404` (`ATTENDANCE_NOT_FOUND`) quando o registro de frequência (`attendanceId`) não é encontrado no repositório de *Attendance Tracking*.
* `+ static justificationNotFound(absenceJustificationId: string): AttendanceTrackingDomainError`
Cria erro `404` (`ABSENCE_JUSTIFICATION_NOT_FOUND`) quando a justificativa de falta (`absenceJustificationId`) não é encontrada no repositório de *Attendance Tracking*.
* `+ static lessonNotTaught(lessonId: string): AttendanceTrackingDomainError`
Cria erro `409` (`ATTENDANCE_LESSON_NOT_TAUGHT`) quando há tentativa de lançar, inicializar ou manipular frequência de uma aula que ainda não foi marcada como realizada (`TAUGHT`) ou cujo estado é incompatível.
* `+ static invalidAttendanceTransition(currentStatus: string, targetStatus: string): AttendanceTrackingDomainError`
Cria erro `409` (`ATTENDANCE_INVALID_TRANSITION`) quando a transição de status do registro de frequência viola a máquina de estados ou tenta alterar um registro imutável/incompatível (como modificar `EXCUSED_ABSENCE` ou aplicar abono em `PRESENT`/`PENDING`).
* `+ static pendingJustificationExists(attendanceId: string): AttendanceTrackingDomainError`
Cria erro `409` (`ATTENDANCE_PENDING_JUSTIFICATION_EXISTS`) quando já existe justificativa `PENDING` ou `APPROVED` para a falta, ou quando uma retificação de frequência é bloqueada por justificativa pendente.
* `+ static justificationAlreadyDecided(absenceJustificationId: string, currentStatus: string): AttendanceTrackingDomainError`
Cria erro `409` (`ABSENCE_JUSTIFICATION_ALREADY_DECIDED`) quando há tentativa de aprovar ou rejeitar uma justificativa que já foi decidida (`APPROVED` ou `REJECTED`).
* `+ static ineligibleStudentEnrollment(memberId: string, lessonId: string): AttendanceTrackingDomainError`
Cria erro `422` (`ATTENDANCE_INELIGIBLE_STUDENT_ENROLLMENT`) quando o aluno (`memberId`) não possui matrícula `ACTIVE` válida na turma ou disciplina vinculada à aula (`lessonId`).
* `+ static deadlineExceeded(operation: string): AttendanceTrackingDomainError`
Cria erro `422` (`ATTENDANCE_DEADLINE_EXCEEDED`) quando a operação (`operation`, como lançamento, retificação sem autorização especial ou envio de justificativa) ultrapassa o prazo regimental permitido.

### 4.3.17 AttendanceQueryFacade `«Facade»`

Facade **interna** de leitura do contexto *Attendance Tracking*: só os services do próprio contexto a usam (não é costura entre contextos e não tem *stub*).

#### Atributos

* `- attendanceRepository: AttendanceRepository`
Repositório interno de registros de frequência (`Attendance`).
* `- absenceJustificationRepository: AbsenceJustificationRepository`
Repositório interno de justificativas de falta (`AbsenceJustification`).

#### Métodos

* `+ findJustificationByIdempotencyKey(input: FindJustificationByIdempotencyKeyInput): Promise<AbsenceJustificationProps | null>`
Retorna a justificativa já criada com a `idempotencyKey` informada (replay no `RequestAbsenceJustificationService`), ou `null`.
* `+ findJustificationForAttendance(input: FindJustificationForAttendanceInput): Promise<AbsenceJustificationProps | null>`
Retorna a justificativa do registro de frequência (`attendanceId`) cujo status esteja na lista informada, ou `null`. Usado com `['PENDING']` no `UpdateAttendanceService` e com `['PENDING', 'APPROVED']` no `RequestAbsenceJustificationService`.
* `+ findJustificationPage(input: FindJustificationPageInput): Promise<JustificationPage>`
Página de justificativas com os dados do registro de frequência (`lessonId`, `memberId`), filtrada por `status`, `memberId` e `lessonId`, ordenada por `createdAt` decrescente com `absenceJustificationId` decrescente como desempate, com o `total` filtrado (ADR-020). Usado no `ListAbsenceJustificationsService`.
* `+ calculateAttendancePercentage(input: CalculateAttendancePercentageInput): Promise<CalculateAttendancePercentageOutput>`
Calcula o percentual de frequência do aluno sobre as aulas informadas: `(PRESENT + EXCUSED_ABSENCE + 0,5 × PARTIAL_ABSENCE) / (total − PENDING) × 100`, com duas casas decimais (`100` quando não há registros apurados). Usado no `ApproveAbsenceJustificationService`, no `RejectAbsenceJustificationService` e no `GetStudentAttendanceSummaryService`.

#### FindJustificationByIdempotencyKeyInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### FindJustificationForAttendanceInput `«DTO»`

* `+ attendanceId: string`
Registro de frequência.
* `+ statuses: AbsenceJustificationStatus[]`
Status procurados (ao menos um).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### FindJustificationPageInput `«DTO»`

* `+ page: number` (a partir de 1), `+ limit: number` (1 a 100), `+ status?: AbsenceJustificationStatus`, `+ memberId?: string`, `+ lessonId?: string`, `+ correlationId: string`

#### JustificationPage `«DTO»`

* `+ items: AbsenceJustificationSummary[]`: `absenceJustificationId`, `attendanceId`, `lessonId`, `memberId`, `attendanceStatus`, `status`, `reason`, `response`, `fileId`, `createdAt`, `updatedAt`.
* `+ total: number`: total de justificativas que atendem aos filtros, independente da página.

#### CalculateAttendancePercentageInput `«DTO»`

* `+ memberId: string`
Aluno.
* `+ lessonIds: string[]`
Aulas `TAUGHT` da turma e disciplina (obtidas via `LessonsFacade.listTaughtLessonIdsForClassroomSubject`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CalculateAttendancePercentageOutput `«DTO»`

* `+ totalRecords: number`
Registros encontrados para o aluno nas aulas informadas.
* `+ presentCount: number`
Registros `PRESENT`.
* `+ absentCount: number`
Registros `ABSENT`.
* `+ partialAbsenceCount: number`
Registros `PARTIAL_ABSENCE`.
* `+ excusedAbsenceCount: number`
Registros `EXCUSED_ABSENCE`.
* `+ pendingCount: number`
Registros `PENDING` (fora do cálculo).
* `+ attendancePercentage: number`
Percentual calculado (`0` a `100`).

### 4.3.18 ListAbsenceJustificationsService `«Application Service»`

#### Atributos

* `- attendanceQueryFacade: AttendanceQueryFacade`
Contrato interno de leitura com a página de justificativas.
* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para buscar nome completo, e-mail e telefone dos alunos da página (`getMemberContacts`, ADR-029).

#### Métodos

* `+ execute(input: ListAbsenceJustificationsInput): Promise<ListAbsenceJustificationsOutput>`
Lista justificativas de falta (`GET /api/v1/absence-justifications`) para a fila de avaliação da secretaria e da coordenação e para o histórico do aluno. `ADMINISTRATIVE_STAFF` e `COORDINATOR` veem todas e podem filtrar por `memberId`; `STUDENT` vê só as próprias (o `memberId` é forçado para `actorMemberId`, e um `memberId` diferente responde `403 FORBIDDEN`); `TEACHER` recebe `403 FORBIDDEN`. Anexa `student` a cada item com uma chamada a `getMemberContacts` por página. Somente leitura.

#### ListAbsenceJustificationsInput `«DTO»`

* `+ page: number`, `+ limit: number`, `+ status?: AbsenceJustificationStatus`, `+ memberId?: string`, `+ lessonId?: string`
* `+ actorUserId: string`, `+ actorMemberId: string | null`, `+ actorRole: UserRole`, `+ correlationId: string`

#### ListAbsenceJustificationsOutput `«DTO»`

* `+ items: Array<AbsenceJustificationSummary & { student: MemberContact | null }>`, `+ page: number`, `+ limit: number`, `+ total: number`

## 4.4 Bounded Context: People Management
Contexto delimitado responsável pelos dados cadastrais e acadêmicos dos indivíduos vinculados à instituição (alunos, docentes e equipe administrativa).

### 4.4.1 Member `«Aggregate Root»`
#### Atributos
* `- props: MemberProps`  
  Informações necessárias para compor um membro.
#### Métodos
* `+ static create(input: CreateMemberInput): Member`  
  Cria um novo membro com status inicial `ACTIVE` e identificador `UUIDv7`.
* `+ static with(input: MemberProps): Member`  
  Reidrata os dados atuais do membro a partir do banco de dados, caso a entidade já exista.
* `+ linkUser(userId: string, role: MemberAffiliationType): void`  
  Liga uma conta à pessoa para o vínculo `role` (ADR-035). O vínculo precisa existir na pessoa (`422 MEMBER_INCOMPATIBLE_USER_ROLE`), e não pode haver outra conta para ele nem a mesma conta já ligada (`409 MEMBER_USER_ALREADY_LINKED`).
* `+ replaceAffiliationTypes(types: MemberAffiliationType[]): { changed: boolean; unlinkedAccounts: MemberAccount[] }`  
  Substitui os vínculos (pelo menos um válido, sem repetição, membro `ACTIVE`; senão `400`/`422 MEMBER_INVALID_AFFILIATION_CHANGE`). Contas de vínculos retirados são desligadas e devolvidas em `unlinkedAccounts`. Lista igual: `changed = false` sem alterar `updatedAt`.
* `+ hasAffiliation(type: MemberAffiliationType): boolean`  
  Indica se a pessoa tem o vínculo.
* `+ accountFor(role: MemberAffiliationType): MemberAccount | null`  
  Conta ligada ao vínculo, se houver.
* `+ reactivate(): void`  
  Reativa o membro.
* `+ inactivate(): void`  
  Inativa o membro.
* `+ get memberId(): string`  
  Retorna o identificador único do membro (`UUIDv7`).
* `+ get accounts(): MemberAccount[]`  
  Contas de acesso (`User` do *IAM*) ligadas à pessoa, no máximo uma por vínculo (ADR-035).
* `+ get cpf(): string`  
  Retorna o CPF do membro.
* `+ get cnpj(): string | null`  
  Retorna o CNPJ do membro, caso exista.
* `+ get phoneCountryCode(): string`  
  Retorna o código DDI do país do telefone do membro.
* `+ get phoneAreaCode(): string`  
  Retorna o código de área (DDD) do telefone do membro.
* `+ get phoneNumber(): string`  
  Retorna o número de telefone do membro (sem DDI e DDD).
* `+ get email(): string`  
  Retorna o endereço de e-mail do membro.
* `+ get addressStreet(): string`  
  Retorna o logradouro do endereço do membro.
* `+ get addressNumber(): string`  
  Retorna o número do endereço do membro.
* `+ get addressComplement(): string | null`  
  Retorna o complemento do endereço do membro, caso exista.
* `+ get addressNeighborhood(): string`  
  Retorna o bairro do endereço do membro.
* `+ get addressCity(): string`  
  Retorna a cidade do endereço do membro.
* `+ get addressState(): string`  
  Retorna a unidade federativa (estado) do endereço do membro.
* `+ get addressZipCode(): string`  
  Retorna o CEP do endereço do membro.
* `+ get addressCountry(): string`  
  Retorna o país do endereço do membro.
* `+ get status(): MemberStatus`  
  Retorna o estado atual do membro (`ACTIVE` ou `INACTIVE`).
* `+ get memberAffiliationTypes(): MemberAffiliationType[]`  
  Retorna os vínculos institucionais do membro (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`), sem repetição; o primeiro é o principal (ADR-035).
* `+ get primaryAffiliationType(): MemberAffiliationType`  
  Retorna o vínculo principal.
* `+ get createdAt(): datetime`  
  Retorna a data e a hora em que o registro do membro foi criado.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização realizada no membro.

### 4.4.2 MemberProps `«Snapshot»`
#### Atributos
* `+ memberId: string`  
  Identificador único do membro (`UUIDv7`).
* `+ accounts: MemberAccount[]`  
  Contas do *IAM* ligadas à pessoa: `{ userId, role }`, no máximo uma por vínculo, e cada `userId` em uma só pessoa (tabela `member_accounts`, ADR-035). Cada conta tem e-mail próprio e um único `UserRole`, igual ao vínculo.
* `+ fullName: string`  
  Nome completo do membro, exibido nas telas (3 a 150 caracteres após `trim`, espaços internos repetidos viram um).
* `+ cpf: string`  
  CPF do membro (ex.: `12345678900`).
* `+ cnpj: string | null`  
  CNPJ opcional do membro. Pode ser repetido por registros diferentes.
* `+ phoneCountryCode: string`  
  Código DDI do país do telefone (ex.: `55`).
* `+ phoneAreaCode: string`  
  Código de área / DDD do telefone (ex.: `19`).
* `+ phoneNumber: string`  
  Número de telefone sem DDI e DDD (ex.: `999887744`).
* `+ email: string`  
  Email do membro (ex.: `john.doe@example.com`).
* `+ addressStreet: string`  
  Logradouro do endereço do membro (ex.: `Rua Teste`).
* `+ addressNumber: string`  
  Número do endereço (ex.: `17` ou `S/N`).
* `+ addressComplement: string | null`  
  Complemento do endereço, se houver (ex.: `Apto 42, Bloco B`).
* `+ addressNeighborhood: string`  
  Bairro do endereço (ex.: `Centro`).
* `+ addressCity: string`  
  Cidade do endereço (ex.: `Mogi Mirim`).
* `+ addressState: string`  
  Unidade federativa / Estado do endereço (ex.: `SP`).
* `+ addressZipCode: string`  
  CEP do endereço (ex.: `13800000`).
* `+ addressCountry: string`  
  País do endereço (ex.: `Brasil` ou `BR`).
* `+ status: MemberStatus`  
  Estado atual do membro (`ACTIVE`, `INACTIVE`).
* `+ memberAffiliationTypes: MemberAffiliationType[]`  
  Vínculos do membro, pelo menos um, sem repetição; o primeiro é o principal. Ex.: professor que também cursa um curso tem `[TEACHER, STUDENT]` no mesmo cadastro (ADR-035).
* `+ createdAt: datetime`  
  Data e hora de criação do membro.
* `+ updatedAt: datetime`  
  Data e hora da última atualização do membro.

### 4.4.3 CreateMemberInput `«DTO»`
#### Atributos
* `+ userId: string | null`  
  Conta opcional do *IAM* ligada já no cadastro, para o vínculo principal (o primeiro de `memberAffiliationTypes`). Se vier vazio, nenhuma conta é ligada.
* `+ fullName: string`  
  Nome completo do membro, exibido nas telas (3 a 150 caracteres após `trim`, espaços internos repetidos viram um).
* `+ cpf: string`  
  CPF do membro (ex.: `12345678900`).
* `+ cnpj: string | null`  
  CNPJ opcional do membro. Pode ser repetido por registros diferentes.
* `+ phoneCountryCode: string`  
  Código DDI do país do telefone (ex.: `55`).
* `+ phoneAreaCode: string`  
  Código de área / DDD do telefone (ex.: `19`).
* `+ phoneNumber: string`  
  Número de telefone sem DDI e DDD (ex.: `999887744`).
* `+ email: string`  
  Email do membro (ex.: `john.doe@example.com`).
* `+ addressStreet: string`  
  Logradouro do endereço do membro (ex.: `Rua Teste`).
* `+ addressNumber: string`  
  Número do endereço (ex.: `17` ou `S/N`).
* `+ addressComplement: string | null`  
  Complemento do endereço, se houver (ex.: `Apto 42, Bloco B`).
* `+ addressNeighborhood: string`  
  Bairro do endereço (ex.: `Centro`).
* `+ addressCity: string`  
  Cidade do endereço (ex.: `Mogi Mirim`).
* `+ addressState: string`  
  Unidade federativa / Estado do endereço (ex.: `SP`).
* `+ addressZipCode: string`  
  CEP do endereço (ex.: `13800000`).
* `+ addressCountry: string`  
  País do endereço (ex.: `Brasil` ou `BR`).
* `+ memberAffiliationTypes: MemberAffiliationType[]`  
  Vínculos do membro (pelo menos um, sem repetição; o primeiro é o principal). ADR-035.

### 4.4.4 MemberStatus `«Enum»`
#### Valores
* `ACTIVE`  
  Membro ativo.
* `INACTIVE`  
  Membro inativo.

### 4.4.5 MemberAffiliationType  `«Enum»`
#### Valores
* `STUDENT`  
  Aluno.
* `TEACHER`  
  Professor.
* `COORDINATOR`  
  Coordenador.
* `ADMINISTRATIVE_STAFF`  
  Funcionário da secretaria/administrativo.

### 4.4.6 RegisterMemberService `«Application Service»`

#### Atributos

* `- iamFacade: IamFacade`
Contrato para validar existência, status `ACTIVE`, ausência de vínculo prévio e compatibilidade de `role` com o vínculo principal (`memberAffiliationTypes[0]`) quando `userId` for informado (ADR-035).
* `- peopleQueryFacade: PeopleQueryFacade`
Contrato interno/de leitura para verificar idempotência (`X-Idempotency-Key`) e unicidade de `cpf` e `email`.

#### Métodos

* `+ execute(input: RegisterMemberInput): Promise<RegisterMemberOutput>`
Valida idempotência, `fullName` (3 a 150 caracteres após `trim`), formato/dígitos de CPF/CNPJ/e-mail, campos obrigatórios de contato/endereço e vínculo opcional com `User` no IAM, criando um `Member` com status `ACTIVE` e identificador `UUIDv7`.

#### RegisterMemberInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ userId: string | null`
Identificador opcional de `User` no IAM a ser associado no cadastro.
* `+ fullName: string`
Nome completo do membro (obrigatório).
* `+ cpf: string`
CPF do membro.
* `+ cnpj: string | null`
CNPJ opcional do membro.
* `+ phoneCountryCode: string`
Código DDI do telefone.
* `+ phoneAreaCode: string`
Código DDD do telefone.
* `+ phoneNumber: string`
Número do telefone sem DDI/DDD.
* `+ email: string`
Endereço de e-mail do membro.
* `+ addressStreet: string`
Logradouro do endereço.
* `+ addressNumber: string`
Número do endereço.
* `+ addressComplement: string | null`
Complemento opcional do endereço.
* `+ addressNeighborhood: string`
Bairro do endereço.
* `+ addressCity: string`
Cidade do endereço.
* `+ addressState: string`
Estado/UF do endereço.
* `+ addressZipCode: string`
CEP do endereço.
* `+ addressCountry: string`
País do endereço.
* `+ memberAffiliationType: MemberAffiliationType`
Tipo de vínculo institucional (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ actorUserId: string`
Identificador do usuário autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### RegisterMemberOutput `«DTO»`

* `+ memberId: string`
Identificador (`UUIDv7`) do membro cadastrado ou já existente para a `idempotencyKey`.
* `+ status: MemberStatus`
Estado inicial do membro (`ACTIVE`).

### 4.4.7 LinkUserToMemberService `«Application Service»`

#### Atributos

* `- iamFacade: IamFacade`
Contrato para validar se o `userId` existe e está `ACTIVE`, e para obter o `role` real da conta, que define a qual vínculo da pessoa ela será ligada (ADR-035).

#### Métodos

* `+ execute(input: LinkUserToMemberInput): Promise<LinkUserToMemberOutput>`
Liga um `User` `ACTIVE` a um `Member` `ACTIVE` para o vínculo igual ao `role` da conta (ADR-035). A pessoa precisa ter esse vínculo (`422 MEMBER_INCOMPATIBLE_USER_ROLE`) e ainda não ter conta para ele; a conta não pode estar ligada a outra pessoa (`409 MEMBER_USER_ALREADY_LINKED`). Grava `MemberUserLinked` com `reason` = vínculo. A saída inclui `role`.

#### LinkUserToMemberInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ memberId: string`
Identificador do membro alvo.
* `+ userId: string`
Identificador do usuário no IAM a ser vinculado.
* `+ actorUserId: string`
Identificador do usuário autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### LinkUserToMemberOutput `«DTO»`

* `+ memberId: string`
Identificador do membro atualizado.
* `+ userId: string`
Identificador do usuário vinculado.
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.4.8 UpdateMemberDetailsService `«Application Service»`

#### Atributos

* `- peopleQueryFacade: PeopleQueryFacade`
Contrato interno/de leitura para verificar unicidade quando `email` for alterado.
* `- iamFacade: IamFacade`
Contrato para sincronizar alteração de e-mail de contato com o IAM quando aplicável por solicitação administrativa.

#### Métodos

* `+ execute(input: UpdateMemberDetailsInput): Promise<UpdateMemberDetailsOutput>`
Atualiza dados cadastrais respeitando permissões do ator (`STUDENT`/`TEACHER` restritos a contato e endereço; sem alterar `fullName`, `cpf` ou os vínculos por conta própria; vínculos mudam só por `ChangeMemberAffiliationsService`, Seção 4.4.18; `fullName` só muda por `ADMINISTRATIVE_STAFF` ou `COORDINATOR`) e validando unicidade de `email`. CNPJ pode ser atualizado e não é único.

#### UpdateMemberDetailsInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ memberId: string`
Identificador do membro a ser atualizado.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator.
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ syncEmailWithIam?: boolean`
Indica se alteração administrativa de e-mail deve ser sincronizada no IAM.
* `+ fullName?: string`
Novo nome completo (só `ADMINISTRATIVE_STAFF` e `COORDINATOR`).
* `+ cnpj?: string | null`
Novo CNPJ (quando permitido e alterado).
* `+ phoneCountryCode?: string`
Novo DDI.
* `+ phoneAreaCode?: string`
Novo DDD.
* `+ phoneNumber?: string`
Novo número de telefone.
* `+ email?: string`
Novo e-mail.
* `+ addressStreet?: string`
Novo logradouro.
* `+ addressNumber?: string`
Novo número de endereço.
* `+ addressComplement?: string | null`
Novo complemento.
* `+ addressNeighborhood?: string`
Novo bairro.
* `+ addressCity?: string`
Nova cidade.
* `+ addressState?: string`
Novo estado/UF.
* `+ addressZipCode?: string`
Novo CEP.
* `+ addressCountry?: string`
Novo país.

#### UpdateMemberDetailsOutput `«DTO»`

* `+ memberId: string`
Identificador do membro atualizado.
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.4.9 InactivateMemberService `«Application Service»`

#### Atributos

* `- lessonsFacade: LessonsFacade`
Contrato para verificar se o membro (ex.: `TEACHER`) possui aulas `SCHEDULED` futuras sem substituto definido.
* `- iamFacade: IamFacade`
Contrato para revogar/inativar o acesso de login de cada conta ligada à pessoa (ADR-035).

#### Métodos

* `+ execute(input: InactivateMemberInput): Promise<InactivateMemberOutput>`
Valida status `ACTIVE` e ausência de vínculos operacionais impeditivos, transita o membro para `INACTIVE` e revoga no IAM todas as contas ligadas (uma chamada por conta; a 1ª usa a `idempotencyKey` da operação e as demais uma chave derivada `UUIDv5(userId, idempotencyKey)`, para cada evento do IAM ter chave própria, ADR-035).

#### InactivateMemberInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ memberId: string`
Identificador do membro a ser inativado.
* `+ actorUserId: string`
Identificador do usuário autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### InactivateMemberOutput `«DTO»`

* `+ memberId: string`
Identificador do membro.
* `+ status: MemberStatus`
Novo estado do membro (`INACTIVE`).
* `+ iamAccessRevoked: boolean`
Indica se o acesso no IAM foi revogado/inativado.

### 4.4.10 ReactivateMemberService `«Application Service»`

#### Atributos

* `- iamFacade: IamFacade`
Contrato opcional para reabilitar acesso no IAM conforme política, quando aplicável.

#### Métodos

* `+ execute(input: ReactivateMemberInput): Promise<ReactivateMemberOutput>`
Valida status `INACTIVE` e transita o membro para `ACTIVE`, atualizando `updatedAt`.

#### ReactivateMemberInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ memberId: string`
Identificador do membro a ser reativado.
* `+ actorUserId: string`
Identificador do usuário autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ReactivateMemberOutput `«DTO»`

* `+ memberId: string`
Identificador do membro.
* `+ status: MemberStatus`
Novo estado do membro (`ACTIVE`).

### 4.4.11 GetMemberService `«Application Service»`

#### Atributos

* `- peopleQueryFacade: PeopleQueryFacade`
Contrato interno/de leitura para consulta de membro com mascaramento de dados sensíveis conforme perfil/LGPD.

#### Métodos

* `+ execute(input: GetMemberInput): Promise<GetMemberOutput>`
Consulta os dados cadastrais de um membro aplicando controle de acesso por perfil e mascaramento de dados sensíveis quando exigido.

#### GetMemberInput `«DTO»`

* `+ memberId: string`
Identificador do membro consultado.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetMemberOutput `«DTO»`

* `+ member: MemberProps`
Snapshot do membro retornado conforme permissões e políticas de dados sensíveis.

### 4.4.12 MemberRepository `«Repository Interface»`

#### Métodos

* `+ findById(memberId: string): Promise<Member | null>`
Busca um membro pelo identificador único (`UUIDv7`) e reidrata o agregado via `Member.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Member | null>`
Busca um membro previamente cadastrado a partir da chave idempotente (`X-Idempotency-Key`) para evitar duplicação em retentativas.
* `+ findByCpf(cpf: string): Promise<Member | null>`
Busca um membro pelo CPF para validar unicidade no cadastro ou atualização.
* `+ findByEmail(email: string): Promise<Member | null>`
Busca um membro pelo e-mail para validar unicidade.
* `+ findByUserId(userId: string): Promise<Member | null>`
Busca o membro que tem o `userId` entre as suas contas (`member_accounts`), para verificar vínculo duplicado ou resolver o titular.
* `+ findManyByIds(memberIds: string[]): Promise<Member[]>`
Busca vários membros de uma vez (até 100 IDs); IDs inexistentes são ignorados. Usado no `getMemberContacts`.
* `+ create(member: Member, idempotencyKey: string, auditMetadata: MemberAuditMetadata): Promise<Member>`
Persiste o snapshot inicial do membro (`toSnapshot()`) com `idempotencyKey` única e o registro de auditoria correspondente.
* `+ save(member: Member, auditMetadata?: MemberAuditMetadata): Promise<void>`
Persiste alterações cadastrais, vínculos, contas ligadas (`member_accounts`) ou transição de status (`ACTIVE` / `INACTIVE`) e grava o evento de auditoria quando informado.

### 4.4.13 DrizzleORMMemberRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(memberId: string): Promise<Member | null>`
Consulta a tabela `members` pelo `member_id` e reidrata via `Member.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Member | null>`
Consulta a coluna `idempotency_key` única na tabela `members` e reidrata via `Member.with(snapshot)` se já existir.
* `+ findByCpf(cpf: string): Promise<Member | null>`
Consulta a tabela `members` filtrando por `cpf` para checagem de unicidade.
* `+ findByEmail(email: string): Promise<Member | null>`
Consulta a tabela `members` filtrando por `email` para checagem de unicidade.
* `+ findByUserId(userId: string): Promise<Member | null>`
Consulta a tabela `members` filtrando por `user_id` e reidrata via `Member.with(snapshot)` quando encontrado.
* `+ findManyByIds(memberIds: string[]): Promise<Member[]>`
Executa `SELECT ... WHERE member_id = ANY($1)` pela chave primária e reidrata cada linha via `Member.with(snapshot)`.
* `+ create(member: Member, idempotencyKey: string, auditMetadata: MemberAuditMetadata): Promise<Member>`
Insere o snapshot do membro (`member.toSnapshot()`) na tabela `members` (tratando violação `23505` de `idempotency_key` retornando o registro existente) e registra o evento imutável na trilha de auditoria.
* `+ save(member: Member, auditMetadata?: MemberAuditMetadata): Promise<void>`
Atualiza os campos da tabela `members` via `member.toSnapshot()` e insere o registro na trilha de auditoria quando `auditMetadata` for informado.

### 4.4.14 PeopleManagementFacade `«Facade»`

#### Atributos

* `- memberRepository: MemberRepository`
Repositório interno de leitura/consulta de membros (`Member`) do Bounded Context de *People Management*.

#### Métodos
- `+ validateMemberForEnrollment(input: ValidateMemberForEnrollmentInput): Promise<ValidateMemberForEnrollmentOutput>`  
  Valida se o membro (`studentId`) existe, está com status `ACTIVE` e possui o perfil/vínculo `STUDENT` exigido na criação da matrícula.
- `+ validateStudentMembership(input: ValidateStudentMembershipInput): Promise<ValidateStudentMembershipOutput>`  
  Valida se o `actorUserId` e `actorMemberId` correspondem a um membro ativo vinculado ao `studentId` consultado quando o perfil solicitante for `STUDENT`.
- `+ validateTeacherForAssignment(input: ValidateTeacherForAssignmentInput): Promise<ValidateTeacherForAssignmentOutput>`  
  Valida se o docente (`teacherId`) existe, está com status `ACTIVE` e possui perfil `TEACHER` para alocação em disciplinas, turmas ou aulas.
- `+ findMemberByUserId(userId: string, correlationId: string): Promise<MemberSummary | null>`  
  Localiza o resumo do membro (`MemberSummary`: `memberId`, `userId`, `fullName`, `status`, `roles`) que tem o `userId` autenticado entre as suas contas, para composição do payload JWT no `AuthenticateUserService` e para o nome exibido em `GET /api/v1/auth/me` (`GetCurrentUserService`).
- `+ validateRequesterScope(input: ValidateRequesterScopeInput): Promise<ValidateRequesterScopeOutput>`  
  Valida se `requestedById` corresponde a um membro `ACTIVE` com perfil autorizado para a operação ou relatório solicitado.
- `+ getMembersForReport(input: GetMembersForReportInput): Promise<GetMembersForReportOutput>`
  Retorna os dados/snapshots de múltiplos membros por lista de IDs ou filtros de vínculo/status, já aplicando regras de acesso e mascaramento/LGPD para geração de relatórios.
- `+ getMemberContacts(input: GetMemberContactsInput): Promise<GetMemberContactsOutput>`
  Devolve nome completo, e-mail e telefone formatado de uma lista de membros, para as listagens de *Enrollments* e *Attendance Tracking* mostrarem quem é cada aluno (ADR-029). Não devolve CPF, CNPJ nem endereço. IDs inexistentes ficam de fora da resposta (sem erro). Somente leitura; o controle de acesso é do service consumidor, que só pede IDs que o ator já pode ver. Não reutiliza o `getMembersForReport`, que é do *worker* de relatórios (sem sessão, devolve `MemberProps` inteiro com mascaramento).
- `+ findLinkedUserIds(userIds: string[], correlationId: string): Promise<string[]>`
  Devolve somente os IDs de contas que já aparecem vinculadas em *People Management*, dentre os IDs consultados. Usado pelo IAM para excluir contas indisponíveis sem revelar a identidade nem dados do membro associado.

#### MemberSummary `«DTO»`

Resumo público do membro devolvido pelas Facades de *People Management* (ADR-018, revisto pelo ADR-035).

* `+ memberId: string`
Identificador único (`UUIDv7`) do `Member`.
* `+ userId: string | null`
Conta do vínculo em questão: em `findMemberByUserId`, a própria conta consultada; em `validateTeacherForAssignment`, a conta de `TEACHER`; em `validateMemberForEnrollment`, a de `STUDENT`. `null` quando o vínculo não tem conta.
* `+ fullName: string`
Nome completo do membro.
* `+ status: MemberStatus`
Estado do membro (`ACTIVE`, `INACTIVE`).
* `+ roles: MemberAffiliationType[]`
Vínculos da pessoa; o primeiro é o principal. `isTeacher`, `hasRequiredRole` e `validateStudentMembership` verificam se o vínculo está na lista (ADR-035).

#### ValidateMemberForEnrollmentInput `«DTO»`

* `+ memberId: string`
Identificador único do `Member` a ser validado.
* `+ requiredRole: 'STUDENT'`
Perfil obrigatório do membro para matrícula.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateMemberForEnrollmentOutput `«DTO»`

* `+ exists: boolean`
Indica se o membro existe no Bounded Context de *People Management*.
* `+ isActive: boolean`
Indica se o membro está com status `ACTIVE`.
* `+ hasRequiredRole: boolean`
Indica se o membro possui o perfil/vínculo `STUDENT`.
* `+ member: MemberSummary | null`
Resumo do membro quando encontrado, ou `null` caso não exista.

#### ValidateStudentMembershipInput `«DTO»`

* `+ userId: string`
Identificador do usuário autenticado.
* `+ memberId: string | null`
Identificador do `Member` associado ao usuário autenticado.
* `+ targetStudentId: string`
Identificador do aluno (`studentId`) alvo da consulta.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateStudentMembershipOutput `«DTO»`

* `+ isValid: boolean`
Indica se o vínculo entre usuário, membro e `targetStudentId` é válido para acesso ao recurso.
* `+ resolvedMemberId: string | null`
Identificador do membro resolvido/validado, quando aplicável.

#### ValidateTeacherForAssignmentInput `«DTO»`

* `+ teacherId: string`
Identificador único (`UUIDv7`) do `Member` docente a ser validado.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateTeacherForAssignmentOutput `«DTO»`

* `+ exists: boolean`
Indica se o membro existe no Bounded Context de *People Management*.
* `+ isActive: boolean`
Indica se o membro está com status `ACTIVE`.
* `+ isTeacher: boolean`
Indica se o membro possui o vínculo institucional `TEACHER`.
* `+ member: MemberSummary | null`
Resumo do membro docente quando encontrado, ou `null` caso não exista.

#### ValidateRequesterScopeInput `«DTO»`

* `+ requesterUserId: string`
Identificador do usuário autenticado que solicita a operação.
* `+ requesterMemberId?: string | null`
Identificador do `Member` associado ao solicitante, quando aplicável.
* `+ allowedRoles: UserRole[]`
Lista de perfis autorizados para a operação (ex.: `['COORDINATOR', 'ADMINISTRATIVE_STAFF', 'TEACHER']`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateRequesterScopeOutput `«DTO»`

* `+ isAuthorized: boolean`
Indica se o solicitante existe, está com status `ACTIVE` e possui um dos perfis permitidos (`allowedRoles`).
* `+ resolvedMemberId: string | null`
Identificador do membro validado, quando encontrado.
* `+ role: UserRole | null`
Perfil (`UserRole`) do membro/solicitante validado.
* `+ reason: string | null`
Motivo da negação quando `isAuthorized` for `false`.

#### GetMembersForReportInput `«DTO»`

* `+ memberIds?: string[]`
Lista opcional de identificadores (`UUIDv7`) de membros (`Member`) a consultar em lote.
* `+ memberAffiliationType?: MemberAffiliationType | null`  
  Filtra pessoas que têm este vínculo entre os seus (ADR-035).
Filtro opcional por tipo de vínculo (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).
* `+ status?: MemberStatus | null`
Filtro opcional por estado do membro (`ACTIVE`, `INACTIVE`).
* `+ requestedByMemberId: string`
`Member` que solicitou o relatório (`Report.requestedById`). *People Management* resolve o vínculo dele para aplicar o mascaramento LGPD; o *worker* assíncrono não tem sessão, por isso não há `actorUserId`/`actorRole` aqui.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetMembersForReportOutput `«DTO»`

* `+ members: MemberProps[]`
Lista de snapshots dos membros encontrados, com campos sensíveis ajustados/mascarados conforme permissão e LGPD.
* `+ totalCount: number`
Quantidade total de registros retornados.

#### GetMemberContactsInput `«DTO»`

* `+ memberIds: string[]`
De 1 a 100 identificadores (`UUIDv7`) de `Member`, sem repetição (o service consumidor manda os IDs distintos da página). Lista vazia ou com mais de 100 é erro de programação (`Error`, não vira resposta HTTP).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetMemberContactsOutput `«DTO»`

* `+ contacts: MemberContact[]`
Um item por membro encontrado, em qualquer ordem; o consumidor casa por `memberId`.

#### MemberContact `«DTO»`

Contato público do membro para identificação nas listagens (ADR-029).

* `+ memberId: string`
Identificador do `Member`.
* `+ fullName: string`
Nome completo.
* `+ email: string`
E-mail de contato do cadastro.
* `+ phone: string`
Telefone formatado a partir de `phoneCountryCode`, `phoneAreaCode` e `phoneNumber`: `+55 (19) 9 9999-8888` para número de 9 dígitos, `+55 (19) 9999-8888` para 8 dígitos; outro tamanho sai como `+DDI (DDD) <dígitos>` sem hífen.

### 4.4.15 PeopleQueryFacade `«Facade»`

#### Atributos

* `- memberRepository: MemberRepository`
Repositório interno de leitura/consulta de membros (`Member`) do Bounded Context de *People Management*.

#### Métodos

* `+ findMemberByIdempotencyKey(input: FindMemberByIdempotencyKeyInput): Promise<MemberProps | null>`
Consulta se já existe um membro cadastrado para a `idempotencyKey` (`X-Idempotency-Key`) informada no `RegisterMemberService`, retornando seu snapshot (`MemberProps`) quando encontrado para evitar duplicação em retentativas.
* `+ checkMemberUniqueness(input: CheckMemberUniquenessInput): Promise<CheckMemberUniquenessOutput>`
Verifica a unicidade de `cpf` e `email` no cadastro ou atualização de membro (`RegisterMemberService` e `UpdateMemberDetailsService`), opcionalmente excluindo `excludeMemberId`. CNPJ não participa da unicidade.
* `+ getMemberForAccess(input: GetMemberForAccessInput): Promise<GetMemberForAccessOutput>`
Consulta os dados do membro (`memberId`) aplicando isolamento/controle de acesso por perfil (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`) e mascaramento de dados sensíveis conforme política de privacidade/LGPD no `GetMemberService`.

#### FindMemberByIdempotencyKeyInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CheckMemberUniquenessInput `«DTO»`

* `+ cpf?: string | null`
CPF a ser verificado quanto à unicidade, quando aplicável.
* `+ email?: string | null`
Endereço de e-mail a ser verificado quanto à unicidade, quando informado.
* `+ excludeMemberId?: string | null`
Identificador do membro a ser ignorado na validação (útil durante atualização em `UpdateMemberDetailsService`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CheckMemberUniquenessOutput `«DTO»`

* `+ isUnique: boolean`
Indica se não há conflito de unicidade para os identificadores informados (`true`) ou se já existe registro em outro membro (`false`).
* `+ conflictingFields: ('cpf' | 'email')[]`
Lista dos campos que apresentaram conflito de unicidade com outro membro existente.
* `+ conflictingMemberId: string | null`
Identificador (`UUIDv7`) do membro conflitante encontrado, quando `isUnique` for `false`.

#### GetMemberForAccessInput `«DTO»`

* `+ memberId: string`
Identificador único do `Member` consultado.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator autenticado.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetMemberForAccessOutput `«DTO»`

* `+ member: MemberProps`
Snapshot do membro com campos e dados sensíveis ajustados/mascarados conforme o perfil do ator e as regras de acesso/LGPD.

### 4.4.16 PeopleManagementDomainError `«DomainError»`

#### Atributos

* `+ readonly context: string`
Identificador do Bounded Context de origem do erro (`'PeopleManagement'`).
* `+ readonly code: string`
Código padronizado e legível por máquina que identifica a falha de domínio de membro ou vínculo organizacional (ex.: `'MEMBER_NOT_FOUND'`, `'MEMBER_DUPLICATE_RECORD'`).
* `+ readonly title: string`
Título curto e padronizado do erro para composição da resposta HTTP de erro.
* `+ readonly statusCode: number`
Código de status HTTP associado ao erro de domínio (`404`, `409` ou `422`), resolvido a partir da classificação do erro.

#### Métodos

* `+ static notFound(memberId: string): PeopleManagementDomainError`
Cria erro `404` (`MEMBER_NOT_FOUND`) quando o membro (`memberId`) não é encontrado no repositório de *People Management*.
* `+ static duplicateMember(fields: string[]): PeopleManagementDomainError`
Cria erro `409` (`MEMBER_DUPLICATE_RECORD`) quando ocorre conflito de unicidade em campos de identificação do membro (como `cpf`, `email` ou `userId`). CNPJ não é único.
* `+ static userAlreadyLinked(memberId: string, userId: string): PeopleManagementDomainError`
Cria erro `409` (`MEMBER_USER_ALREADY_LINKED`) quando o membro (`memberId`) já possui conta de usuário (`userId`) vinculada ou quando o usuário já está associado a outro membro.
* `+ static invalidStatusTransition(currentStatus: string, targetStatus: string): PeopleManagementDomainError`
Cria erro `409` (`MEMBER_INVALID_STATUS_TRANSITION`) quando a transição de status do membro viola as regras de estado ou quando o membro já se encontra no estado desejado (`ACTIVE` / `INACTIVE`).
* `+ static incompatibleUserRole(role: string, affiliationType: string): PeopleManagementDomainError`
Cria erro `422` (`MEMBER_INCOMPATIBLE_USER_ROLE`) quando o papel de acesso (`UserRole`) da conta não é um dos vínculos da pessoa (`memberAffiliationTypes`) ou quando a conta de usuário associada está inativa.
* `+ static blockingFutureLessons(memberId: string, lessonIds: string[]): PeopleManagementDomainError`
Cria erro `422` (`MEMBER_BLOCKING_FUTURE_LESSONS`) quando a inativação do docente (`memberId`) é bloqueada por existirem aulas agendadas (`SCHEDULED`) futuras sem substituto designado.

### 4.4.17 ListLinkableUsersService `«Application Service»`

#### Atributos

* `- memberRepository: MemberRepository`
Consulta o membro solicitado e valida estado e existência de vínculo.
* `- iamFacade: IamFacade`
Consulta candidatos ativos e compatíveis no IAM.

#### Métodos

* `+ execute(input: ListLinkableUsersInput): Promise<ListAvailableUsersForMemberLinkOutput>`
Exige membro existente e `ACTIVE`; usa o vínculo `role` (padrão: o primeiro vínculo ainda sem conta), que precisa existir na pessoa (`422`) e não ter conta (`409`); impede `ADMINISTRATIVE_STAFF` de gerir pessoa com `COORDINATOR`; delega ao IAM a busca paginada de contas com esse `role` (ADR-035).

#### ListLinkableUsersInput `«DTO»`

* `+ memberId: string`
Identificador da pessoa para a qual serão buscadas contas elegíveis.
* `+ search: string`
Trecho do e-mail a pesquisar, com no mínimo 2 caracteres.
* `+ page: number`
Página solicitada, iniciando em 1.
* `+ limit: number`
Quantidade por página (1 a 100).
* `+ role?: MemberAffiliationType`
Vínculo para o qual se procura conta (ADR-035).
* `+ actorRole: MemberAffiliationType`
Perfil do ator autenticado.
* `+ correlationId: string`
Identificador de correlação da requisição.

### 4.4.18 ChangeMemberAffiliationsService `«Application Service»`

#### Atributos

* `- memberRepository: MemberRepository`
Persistência do membro, das contas ligadas e da auditoria (`MemberAffiliationsChanged`).
* `- iamFacade: IamFacade`
Usa `revokeUserAccessForMember` para as contas dos vínculos retirados.
* `- lessonsFacade: LessonsFacade`
Usa `hasScheduledLessonsForTeacher` quando o vínculo `TEACHER` é retirado.
* `- runInTransaction: TransactionRunner`
Abre a transação compartilhada entre *People Management* e *IAM* (ADR-016).

#### Métodos

* `+ execute(input: ChangeMemberAffiliationsInput): Promise<ChangeMemberAffiliationsOutput>`
Substitui os vínculos do membro (`PUT /api/v1/members/:memberId/affiliations`, ADR-035). Ordem: valida a lista → replay pela `idempotencyKey` (mesmo membro e tipo devolve o estado atual; outro uso → `422 MEMBER_IDEMPOTENCY_KEY_CONFLICT`) → `404` se não existe → hierarquia (`ADMINISTRATIVE_STAFF` não altera pessoa com `COORDINATOR` nem concede `COORDINATOR`: `403`) → aulas futuras se `TEACHER` sai (`422 MEMBER_BLOCKING_FUTURE_LESSONS`) → `Member.replaceAffiliationTypes` (lista igual: responde sem gravar) → na mesma transação grava o membro com `MemberAffiliationsChanged` (`reason` = `antes -> depois`) e revoga no IAM cada conta desligada (chaves derivadas como no `InactivateMemberService`).

#### ChangeMemberAffiliationsInput `«DTO»`

* `+ idempotencyKey: string`
* `+ memberId: string`
* `+ memberAffiliationTypes: MemberAffiliationType[]`
Lista completa nova (o primeiro é o principal).
* `+ actorUserId: string`
* `+ actorRole: UserRole`
* `+ correlationId: string`
* `+ transaction?: TransactionContext`

#### ChangeMemberAffiliationsOutput `«DTO»`

* `+ memberId: string`
* `+ memberAffiliationTypes: MemberAffiliationType[]`
* `+ revokedUserIds: string[]`
Contas desligadas e com acesso revogado.
* `+ updatedAt: datetime`

## 4.5 Bounded Context: Identity & Access Management
Contexto delimitado responsável pela autenticação, credenciais e controle de acesso baseado em perfis (RBAC-light).

### 4.5.1 User `«Aggregate Root»`
#### Atributos
* `- props: UserProps`  
  Credenciais e metadados de controle de acesso do usuário.

### 4.5.2 UserProps `«Snapshot»`
#### Atributos
* `+ userId: string`  
  Identificador único do usuário no IAM (`UUIDv7`).
* `+ email: string`  
  Endereço de e-mail único utilizado para autenticação.
* `+ passwordHash: string`  
  Hash criptográfico da senha do usuário.
* `+ role: UserRole`  
  Nível de permissão no sistema (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).
* `+ status: UserStatus`  
  Estado de disponibilidade do acesso (`ACTIVE`, `INACTIVE`).
* `+ createdAt: datetime`  
  Data e hora de criação da conta de acesso.
* `+ updatedAt: datetime`  
  Data e hora da última modificação na conta de acesso.

#### Métodos
* `+ static create(input: CreateUserInput): Promise<User>`  
  Cria um novo usuário com status inicial `ACTIVE` e identificador `UUIDv7`. É assíncrono porque o hash `Argon2id` é assíncrono (ADR-011).
* `+ static with(input: UserProps): User`  
  Reidrata os dados atuais do usuário a partir do banco de dados, caso a entidade já exista.
* `+ updateAuthenticationPair(email: string | null, newPassword: string | null): Promise<void>`  
  Modifica o e-mail e/ou gera um novo hash para a senha do usuário.
* `+ verifyPassword(plainPassword: string): Promise<boolean>`  
  Compara a senha em texto plano informada com o `passwordHash` armazenado utilizando `Argon2id` (ver ADR-011).
* `+ get userId(): string`  
  Retorna o identificador único do usuário (`UUIDv7`).
* `+ get email(): string`  
  Retorna o endereço de e-mail utilizado para autenticação.
* `+ get role(): UserRole`  
  Retorna o nível de permissão do usuário no sistema (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ get status(): UserStatus`  
  Retorna o estado atual de disponibilidade do acesso (`ACTIVE` ou `INACTIVE`).
* `+ get createdAt(): datetime`  
  Retorna a data e a hora de criação da conta de acesso.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última modificação na conta de acesso.

### 4.5.3 CreateUserInput `«DTO»`
#### Atributos
* `+ email: string`  
  Endereço de e-mail único utilizado para autenticação.
* `+ plainPassword: string`  
  Senha em texto puro do usuário (antes do hash).
* `+ role: UserRole`  
  Nível de permissão no sistema (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).

### 4.5.4 UserRole `«Enum»`
#### Valores
* `STUDENT`  
  Permissões de Aluno.
* `TEACHER`  
  Permissões de Professor.
* `COORDINATOR`  
  Permissões de Coordenador.
* `ADMINISTRATIVE_STAFF`  
  Permissões de Funcionário Secretaria/Administrativo.

### 4.5.5 UserStatus `«Enum»`
#### Valores
* `ACTIVE` 
  Acesso habilitado para autenticação e operação conforme `role`.
* `INACTIVE` 
  Acesso bloqueado/revogado.

### 4.5.6 CreateUserService `«Application Service»`

#### Atributos

* `- iamQueryFacade: IamQueryFacade`
Contrato interno/de leitura para verificar idempotência (`X-Idempotency-Key`) e unicidade de `email` no cadastro de usuários.

#### Métodos

* `+ execute(input: CreateUserInput): Promise<CreateUserOutput>`
Valida idempotência, formato/unicidade de `email`, complexidade de `plainPassword` e `role`, gerando hash com `Argon2id` e criando um `User` `ACTIVE` com `UUIDv7`.

#### CreateUserInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ email: string`
Endereço de e-mail único utilizado para autenticação.
* `+ plainPassword: string`
Senha em texto puro antes do hash com `Argon2id` (nunca persistida ou logada).
* `+ role: UserRole`
Perfil de acesso (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).
* `+ actorUserId: string`
Identificador do usuário autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorRole: UserRole`
Perfil do ator autenticado, usado pela hierarquia de perfis (ADR-014).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ transaction?: TransactionContext`
Transação externa opcional, repassada por outro Bounded Context para participar da mesma unidade de trabalho (ADR-016).

#### CreateUserOutput `«DTO»`

* `+ userId: string`
Identificador (`UUIDv7`) do usuário criado ou já existente para a `idempotencyKey`.
* `+ email: string`
E-mail da conta de usuário.
* `+ role: UserRole`
Perfil atribuído ao usuário.
* `+ status: UserStatus`
Estado inicial do usuário (`ACTIVE`).
* `+ createdAt: datetime`
Data e hora de criação (ADR-017).
* `+ updatedAt: datetime`
Data e hora da última modificação (ADR-017).

### 4.5.7 AuthenticateUserService `«Application Service»`

#### Atributos

* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para obter o `memberId` vinculado ao `userId` quando o usuário possuir membro associado.
* `- tokenSignerFacade: TokenSignerFacade`
Contrato para emitir o token JWT assinado contendo `userId`, `memberId` (quando vinculado) e `role`.

#### Métodos

* `+ execute(input: AuthenticateUserInput): Promise<AuthenticateUserOutput>`
Verifica existência do `email`, status `ACTIVE` e senha via `verifyPassword()`, emitindo JWT em caso de sucesso ou erro genérico em caso de falha sem vazar detalhes.

#### AuthenticateUserInput `«DTO»`

* `+ email: string`
E-mail informado no login.
* `+ plainPassword: string`
Senha em texto puro submetida para verificação (mascarada em logs).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### AuthenticateUserOutput `«DTO»`

* `+ accessToken: string`
Token JWT assinado contendo `userId`, `memberId` (ou `null`) e `role`. Vai somente no Cookie `HttpOnly`, nunca no corpo da resposta.
* `+ expiresInSeconds: number`
Tempo de vida do token (TTL), usado no `Max-Age` do cookie e no campo `expiresIn` da resposta.
* `+ userId: string`
Identificador do usuário autenticado.
* `+ email: string`
E-mail normalizado do usuário autenticado.
* `+ memberId: string | null`
Identificador do `Member` vinculado, quando existente.
* `+ role: UserRole`
Perfil do usuário autenticado.

### 4.5.8 UpdateCredentialsService `«Application Service»`

#### Atributos

* `- iamQueryFacade: IamQueryFacade`
Contrato interno/de leitura para validar unicidade do novo `email` quando alterado.

#### Métodos

* `+ execute(input: UpdateCredentialsInput): Promise<UpdateCredentialsOutput>`
Valida usuário `ACTIVE` (conta `INACTIVE` → `409 IAM_USER_INACTIVE`, ADR-019), hierarquia de perfis (ADR-014), presença de `email` ou `newPassword`, unicidade do e-mail, confirmação de senha atual (quando alterado pelo próprio titular) e complexidade de `newPassword`, atualizando o hash via `Argon2id` e `updatedAt`.

#### UpdateCredentialsInput `«DTO»`

* `+ targetUserId: string`
Identificador do usuário cujas credenciais serão atualizadas.
* `+ email?: string | null`
Novo e-mail de autenticação, quando alterado.
* `+ currentPassword?: string | null`
Senha atual, exigida quando o próprio titular informa `newPassword`.
* `+ newPassword?: string | null`
Nova senha em texto puro a ser convertida em hash `Argon2id`.
* `+ actorUserId: string`
Identificador do usuário autenticado (titular, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ actorRole: UserRole`
Perfil do ator autenticado.
* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação, registrada na trilha `iam_audit_events` (ADR-013).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ transaction?: TransactionContext`
Transação externa opcional, repassada por outro Bounded Context para participar da mesma unidade de trabalho (ADR-016).

#### UpdateCredentialsOutput `«DTO»`

* `+ userId: string`
Identificador do usuário atualizado.
* `+ email: string`
E-mail vigente após a atualização.
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.5.9 InactivateUserService `«Application Service»`

#### Atributos

* `- userRepository: UserRepository`
Persistência da conta e da trilha `iam_audit_events`.
* `- peopleManagement: PeopleManagementFacade`
Acha o membro da conta (`findMemberByUserId`) quando o alvo é `TEACHER` (ADR-033).
* `- lessons: LessonsFacade`
Consulta `hasScheduledLessonsForTeacher` do membro professor (ADR-033). Até o BC Lessons existir, a composição injeta um *stub* que responde como a *Facade* real (sem aulas agendadas, sem bloqueio), trocado pela real em `server.ts` (ADR-023).

#### Métodos

* `+ execute(input: InactivateUserInput): Promise<InactivateUserOutput>`
Valida existência do usuário alvo e impede auto-inativação da própria conta ativa. Se o alvo é `TEACHER` e tem membro vinculado, consulta as aulas `SCHEDULED` futuras do membro: com bloqueio, recusa com `422 IAM_USER_BLOCKING_FUTURE_LESSONS` sem alterar a conta nem gravar auditoria (ADR-033). Conta sem membro vinculado, outros perfis e *replay* não consultam Lessons. Depois transita o status para `INACTIVE` e atualiza `updatedAt`.

#### InactivateUserInput `«DTO»`

* `+ targetUserId: string`
Identificador do usuário a ser inativado.
* `+ actorUserId: string`
Identificador do operador autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorRole: UserRole`
Perfil do ator autenticado, usado pela hierarquia de perfis (ADR-014).
* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação, registrada na trilha `iam_audit_events` (ADR-013).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ transaction?: TransactionContext`
Transação externa opcional, repassada por outro Bounded Context para participar da mesma unidade de trabalho (ADR-016).

#### InactivateUserOutput `«DTO»`

* `+ userId: string`
Identificador do usuário.
* `+ status: UserStatus`
Novo estado do usuário (`INACTIVE`).
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.5.10 ActivateUserService `«Application Service»`

#### Atributos

* Nenhum atributo externo obrigatório além da dependência interna do agregado/repositório.

#### Métodos

* `+ execute(input: ActivateUserInput): Promise<ActivateUserOutput>`
Valida existência do usuário alvo e reabilita o acesso transitando o status para `ACTIVE` e atualizando `updatedAt`.

#### ActivateUserInput `«DTO»`

* `+ targetUserId: string`
Identificador do usuário a ser reabilitado.
* `+ actorUserId: string`
Identificador do operador autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorRole: UserRole`
Perfil do ator autenticado, usado pela hierarquia de perfis (ADR-014).
* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação, registrada na trilha `iam_audit_events` (ADR-013).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ transaction?: TransactionContext`
Transação externa opcional, repassada por outro Bounded Context para participar da mesma unidade de trabalho (ADR-016).

#### ActivateUserOutput `«DTO»`

* `+ userId: string`
Identificador do usuário.
* `+ status: UserStatus`
Novo estado do usuário (`ACTIVE`).
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.5.11 UserRepository `«Repository Interface»`

#### Métodos

* `+ findById(userId: string): Promise<User | null>`
Busca um usuário pelo identificador único (`UUIDv7`) e reidrata o agregado via `User.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<User | null>`
Busca uma conta previamente criada a partir da chave idempotente (`X-Idempotency-Key`) para evitar duplicação em retentativas.
* `+ findByEmail(email: string): Promise<User | null>`
Busca um usuário pelo endereço de e-mail único para autenticação e validação de unicidade.
* `+ create(user: User, idempotencyKey: string, auditMetadata: UserAuditMetadata): Promise<User>`
Persiste o snapshot inicial do usuário (`toSnapshot()`, com `passwordHash` Argon2id) junto com `idempotencyKey` única e registro de auditoria.
* `+ save(user: User, auditMetadata?: UserAuditMetadata): Promise<void>`
Persiste alterações de credenciais (`email` / `passwordHash`) ou status (`ACTIVE` / `INACTIVE`) e grava o evento de auditoria quando informado. Replay da mesma operação (mesma chave, mesmo usuário e mesmo tipo de evento) resolve sem efeito (ADR-015).
* `+ isIdempotencyKeyProcessed(idempotencyKey: string): Promise<boolean>`
Informa se a chave já foi consumida por algum evento de auditoria, para o service devolver o resultado original antes de avaliar a transição de estado (replay → `204`, não `409`).
* `+ findProcessedOperation(idempotencyKey: string): Promise<ProcessedOperation | null>`
Devolve qual operação (`userId` + `eventType`) já consumiu a chave, distinguindo replay legítimo de reuso indevido (`422 IAM_IDEMPOTENCY_KEY_CONFLICT`, ADR-015).
* `+ findPage(criteria: UserPageCriteria): Promise<UserPage>`
Página de contas filtrada por `role`, `status` e trecho do `email` (sem diferenciar maiúsculas), ordenada por `createdAt` decrescente com `userId` decrescente como desempate, com o `total` filtrado. Nunca devolve `passwordHash` (ADR-020).
* `+ withTransaction(transaction: TransactionContext): UserRepository`
Repositório equivalente que opera dentro da transação recebida (ADR-016).

#### UserAuditMetadata `«DTO»`

Metadados gravados em `iam_audit_events` (ADR-013).

* `+ eventType: 'UserCreated' | 'UserCredentialsUpdated' | 'UserInactivated' | 'UserActivated'`
* `+ previousStatus: UserStatus | null` (`null` na criação)
* `+ newStatus: UserStatus`
* `+ actorId: string`
* `+ correlationId: string`
* `+ idempotencyKey: string`
* `+ details?: Record<string, unknown>` (ex.: `{ "role": "TEACHER" }` na criação; nunca valores sensíveis)

#### UserPageCriteria `«DTO»`

* `+ page: number` (a partir de 1), `+ limit: number` (1 a 100), `+ role?: UserRole`, `+ status?: UserStatus`, `+ search?: string`

#### UserPage `«DTO»`

* `+ items: UserSummary[]`: `userId`, `email`, `role`, `status`, `createdAt`, `updatedAt` (sem `passwordHash`).
* `+ total: number`: total de contas que atendem aos filtros, independente da página.

### 4.5.12 DrizzleORMUserRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(userId: string): Promise<User | null>`
Consulta a tabela `users` pelo `user_id` e reidrata via `User.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<User | null>`
Consulta a coluna `idempotency_key` única na tabela `users` e reidrata via `User.with(snapshot)` se já existir.
* `+ findByEmail(email: string): Promise<User | null>`
Consulta a tabela `users` filtrando por `email` (com índice único) e reidrata via `User.with(snapshot)`.
* `+ create(user: User, idempotencyKey: string, auditMetadata: UserAuditMetadata): Promise<User>`
Insere o snapshot do usuário (`user.toSnapshot()`) na tabela `users` (tratando violação `23505` de `idempotency_key` retornando o registro existente) e insere o evento na trilha de auditoria sem expor credenciais.
* `+ save(user: User, auditMetadata?: UserAuditMetadata): Promise<void>`
Atualiza os campos da tabela `users` via `user.toSnapshot()` e grava o registro imutável na trilha de auditoria quando `auditMetadata` for informado.

### 4.5.13 IamQueryFacade `«Facade»`

#### Atributos

* `- userRepository: UserRepository`
Repositório interno de leitura/consulta de contas de usuário (`User`) do Bounded Context de *IAM*.

#### Métodos

* `+ findUserByIdempotencyKey(input: FindUserByIdempotencyKeyInput): Promise<UserProps | null>`
Consulta se já existe um usuário cadastrado para a `idempotencyKey` (`X-Idempotency-Key`) informada no `CreateUserService`, retornando seu snapshot (`UserProps`) quando encontrado para evitar duplicação em retentativas.
* `+ checkEmailAvailability(input: CheckEmailAvailabilityInput): Promise<CheckEmailAvailabilityOutput>`
Verifica se um endereço de `email` já está em uso por outra conta de usuário (`User`), opcionalmente excluindo um `excludeUserId` (útil na atualização de credenciais no `UpdateCredentialsService`).

#### FindUserByIdempotencyKeyInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CheckEmailAvailabilityInput `«DTO»`

* `+ email: string`
Endereço de e-mail cuja unicidade será verificada.
* `+ excludeUserId?: string | null`
Identificador de usuário a ser ignorado na checagem (quando o próprio usuário ou operador mantém o mesmo e-mail ao atualizar credenciais).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CheckEmailAvailabilityOutput `«DTO»`

* `+ isAvailable: boolean`
Indica se o `email` está disponível (`true`) ou já cadastrado em outra conta (`false`).
* `+ existingUserId: string | null`
Identificador (`UUIDv7`) da conta que já utiliza o `email`, quando `isAvailable` for `false`.

### 4.5.14 TokenSignerFacade `«Facade»`

#### Atributos

* `- signingKeyOrConfig: TokenSignerConfig`
Configuração criptográfica de assinatura (chave secreta ou par de chaves, algoritmo, emissor/audiência e tempo de expiração/TTL) utilizada na emissão do JWT.

#### Métodos

* `+ signAccessToken(input: SignAccessTokenInput): Promise<SignAccessTokenOutput>`
Gera e assina um token JWT contendo os claims essenciais da sessão (`userId`, `memberId` ou `null`, `role`, além de metadados padrão como `iat`, `exp` e `correlationId`), retornando o token assinado e informações de expiração.

#### SignAccessTokenInput `«DTO»`

* `+ userId: string`
Identificador único (`UUIDv7`) do usuário autenticado.
* `+ memberId: string | null`
Identificador do `Member` vinculado ao usuário autenticado, ou `null` quando não houver vínculo.
* `+ role: UserRole`
Perfil de permissão do usuário autenticado (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ correlationId: string`
Identificador de correlação da requisição para rastreabilidade.

#### SignAccessTokenOutput `«DTO»`

* `+ accessToken: string`
Token JWT assinado pronto para autenticação nas requisições subsequentes.
* `+ expiresInSeconds: number`
Tempo de vida do token em segundos (`TTL`).

### 4.5.15 IamFacade `«Facade»`

#### Atributos

* `- userRepository: UserRepository`
Repositório interno de contas de usuário (`User`) do Bounded Context de *IAM*.
* `- updateCredentialsService: UpdateCredentialsService`
Serviço interno do *IAM* para sincronização de e-mail quando solicitado por operação administrativa.
* `- inactivateUserService: InactivateUserService`
Serviço interno do *IAM* para revogação/inativação do acesso da conta vinculada ao membro inativado.
* `- activateUserService: ActivateUserService`
Serviço interno do *IAM* para reabilitação do acesso da conta vinculada ao membro reativado, quando aplicável.
* `- peopleManagementFacade: PeopleManagementFacade`
Usa somente o método público `findLinkedUserIds`, definido pelo contrato de consulta do *People Management*, sem retornar a identidade dos membros.

#### Métodos

* `+ validateUserForMemberLink(input: ValidateUserForMemberLinkInput): Promise<ValidateUserForMemberLinkOutput>`
Valida se o usuário (`userId`) existe no *IAM*, está com status `ACTIVE` e possui `role` compatível com o `memberAffiliationType` esperado (usado no `RegisterMemberService` quando `userId` é informado e no `LinkUserToMemberService`).
* `+ listAvailableUsersForMemberLink(input: ListAvailableUsersForMemberLinkInput): Promise<ListAvailableUsersForMemberLinkOutput>`
Lista, com busca e paginação, contas `ACTIVE` sem vínculo e com perfil igual ao vínculo esperado. Exclui as contas vinculadas antes de calcular `total`; não retorna `memberId` nem dados do cadastro de pessoa. Consumida por `ListLinkableUsersService`.
* `+ syncMemberEmail(input: SyncMemberEmailInput): Promise<SyncMemberEmailOutput>`
Sincroniza a alteração do e-mail de acesso do usuário (`userId`) no *IAM* quando solicitada via `syncEmailWithIam` no `UpdateMemberDetailsService`.
* `+ revokeUserAccessForMember(input: RevokeUserAccessForMemberInput): Promise<RevokeUserAccessForMemberOutput>`
Inativa a conta de usuário (`User`) vinculada ao membro no *IAM* (`INACTIVE`) durante o `InactivateMemberService`, preservando a regra de não auto-inativação do operador. Idempotente: conta já `INACTIVE` responde sucesso sem novo evento de auditoria (ADR-016).
* `+ restoreUserAccessForMember(input: RestoreUserAccessForMemberInput): Promise<RestoreUserAccessForMemberOutput>`
Reabilita a conta de usuário (`User`) vinculada ao membro no *IAM* (`ACTIVE`) quando exigido pela política de reativação no `ReactivateMemberService`. Idempotente: conta já `ACTIVE` responde sucesso sem novo evento de auditoria (ADR-016).

#### ValidateUserForMemberLinkInput `«DTO»`

* `+ userId: string`
Identificador único (`UUIDv7`) do `User` no *IAM*.
* `+ expectedRole: UserRole`
Perfil esperado (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`) compatível com o `memberAffiliationType` do membro.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateUserForMemberLinkOutput `«DTO»`

* `+ exists: boolean`
Indica se a conta de usuário existe no *IAM*.
* `+ isActive: boolean`
Indica se a conta de usuário está com status `ACTIVE`.
* `+ hasCompatibleRole: boolean`
Indica se o `role` do usuário é compatível com o vínculo institucional do membro.
* `+ userId: string | null`
Identificador do usuário validado, ou `null` quando inexistente.
* `+ role: UserRole | null`
Perfil (`UserRole`) atual da conta no *IAM*, quando encontrada.

#### ListAvailableUsersForMemberLinkInput `«DTO»`

* `+ expectedRole: UserRole`
Vínculo institucional esperado para a conta candidata.
* `+ search: string`
Trecho do e-mail a pesquisar, com no mínimo 2 caracteres.
* `+ page: number`
Página solicitada, iniciando em 1.
* `+ limit: number`
Quantidade por página (1 a 100).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ListAvailableUsersForMemberLinkOutput `«DTO»`

* `+ items: AvailableUserForMemberLink[]`
Contas elegíveis da página; cada item contém somente `userId`, `email`, `role` e `status`.
* `+ page: number`
Página devolvida.
* `+ limit: number`
Limite aplicado.
* `+ total: number`
Quantidade total de contas elegíveis após busca, filtros de perfil/status e exclusão de contas vinculadas.

#### SyncMemberEmailInput `«DTO»`

* `+ userId: string`
Identificador do `User` no *IAM* cujo e-mail será atualizado.
* `+ newEmail: string`
Novo endereço de e-mail sincronizado a partir do cadastro do membro.
* `+ actorUserId: string`
Identificador do usuário autenticado que executou a alteração.
* `+ actorRole: UserRole`
Perfil do ator autenticado.
* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação, registrada na trilha `iam_audit_events` (ADR-013).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ transaction?: TransactionContext`
Transação externa opcional, repassada por outro Bounded Context para participar da mesma unidade de trabalho (ADR-016).

#### SyncMemberEmailOutput `«DTO»`

* `+ userId: string`
Identificador do usuário atualizado no *IAM*.
* `+ email: string`
Endereço de e-mail vigente após a sincronização.
* `+ updatedAt: datetime`
Data e hora da atualização no *IAM*.

#### RevokeUserAccessForMemberInput `«DTO»`

* `+ userId: string`
Identificador do `User` vinculado ao membro a ser inativado.
* `+ actorUserId: string`
Identificador do operador autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorRole: UserRole`
Perfil do ator autenticado, usado pela hierarquia de perfis (ADR-014).
* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação, registrada na trilha `iam_audit_events` (ADR-013).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ transaction?: TransactionContext`
Transação externa opcional, repassada por outro Bounded Context para participar da mesma unidade de trabalho (ADR-016).

#### RevokeUserAccessForMemberOutput `«DTO»`

* `+ userId: string`
Identificador do usuário processado.
* `+ revoked: boolean`
Indica se o acesso foi revogado/inativado com sucesso (`status = INACTIVE`).
* `+ status: UserStatus`
Estado resultante da conta de usuário (`ACTIVE` ou `INACTIVE`).

#### RestoreUserAccessForMemberInput `«DTO»`

* `+ userId: string`
Identificador do `User` vinculado ao membro a ser reabilitado.
* `+ actorUserId: string`
Identificador do operador autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorRole: UserRole`
Perfil do ator autenticado, usado pela hierarquia de perfis (ADR-014).
* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação, registrada na trilha `iam_audit_events` (ADR-013).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ transaction?: TransactionContext`
Transação externa opcional, repassada por outro Bounded Context para participar da mesma unidade de trabalho (ADR-016).

#### RestoreUserAccessForMemberOutput `«DTO»`

* `+ userId: string`
Identificador do usuário processado.
* `+ restored: boolean`
Indica se o acesso foi reabilitado com sucesso (`status = ACTIVE`).
* `+ status: UserStatus`
Estado resultante da conta de usuário (`ACTIVE` ou `INACTIVE`).

### 4.5.16 IamDomainError `«DomainError»`

#### Atributos

* `+ readonly context: string`
Identificador do Bounded Context de origem do erro (`'Iam'`).
* `+ readonly code: string`
Código padronizado e legível por máquina que identifica a falha de domínio de identidade, credenciais ou acesso (ex.: `'IAM_USER_NOT_FOUND'`, `'IAM_EMAIL_ALREADY_IN_USE'`).
* `+ readonly title: string`
Título curto e padronizado do erro para composição da resposta HTTP de erro.
* `+ readonly statusCode: number`
Código de status HTTP associado ao erro de domínio (`400`, `401`, `403`, `404`, `409` ou `422`), resolvido a partir da classificação do erro.
* `+ readonly details: string`
Mensagem do corpo RFC 7807 (sem dados sensíveis).
* `+ readonly validation: ValidationViolation[]`
Lista `{ field, message }` preenchida apenas em erros `400`.

#### Métodos

* `+ static invalidCredentials(details: string): IamDomainError`
Cria erro `401` (`INVALID_CREDENTIALS`) para login inválido (e-mail inexistente, senha incorreta ou conta inativa, sem distinguir o motivo) ou `currentPassword` incorreta.
* `+ static forbidden(details: string): IamDomainError`
Cria erro `403` (`FORBIDDEN`) quando a hierarquia de perfis (ADR-014) não permite a operação.
* `+ static validation(violations: ValidationViolation[]): IamDomainError`
Cria erro `400` (`VALIDATION_ERROR`) para violações detectadas no domínio (e-mail inválido, senha fora da política).
* `+ static userInactive(userId: string): IamDomainError`
Cria erro `409` (`IAM_USER_INACTIVE`) quando há tentativa de alterar credenciais de uma conta `INACTIVE` (ADR-019).
* `+ static blockingFutureLessons(userId: string): IamDomainError`
Cria erro `422` (`IAM_USER_BLOCKING_FUTURE_LESSONS`) quando a conta de professor a inativar tem membro com aulas `SCHEDULED` futuras sem substituto (ADR-033).
* `+ static idempotencyKeyConflict(idempotencyKey: string): IamDomainError`
Cria erro `422` (`IAM_IDEMPOTENCY_KEY_CONFLICT`) quando a `X-Idempotency-Key` já foi consumida por outra operação (outro usuário ou outro tipo de evento) (ADR-015).
* `+ static userNotFound(userId: string): IamDomainError`
Cria erro `404` (`IAM_USER_NOT_FOUND`) quando a conta de usuário (`userId`) não é encontrada no repositório de *IAM*.
* `+ static emailAlreadyInUse(email: string): IamDomainError`
Cria erro `409` (`IAM_EMAIL_ALREADY_IN_USE`) quando o endereço de e-mail informado já pertence a outra conta de usuário no *IAM*.
* `+ static selfInactivationForbidden(userId: string): IamDomainError`
Cria erro `409` (`IAM_SELF_INACTIVATION_FORBIDDEN`) quando o operador autenticado tenta inativar sua própria conta ativa.
* `+ static invalidStatusTransition(currentStatus: string, targetStatus: string): IamDomainError`
Cria erro `409` (`IAM_INVALID_STATUS_TRANSITION`) quando a alteração de status da conta de usuário viola as regras de estado ou já se encontra no estado alvo (`ACTIVE` / `INACTIVE`).

### 4.5.17 ListUsersService `«Application Service»`

#### Atributos

* `- userRepository: UserRepository`
Repositório interno de contas de usuário.

#### Métodos

* `+ execute(input: ListUsersInput): Promise<ListUsersOutput>`
Valida a permissão de consulta (`ADMINISTRATIVE_STAFF` e `COORDINATOR`, ambos enxergam todas as contas, ADR-020), normaliza o termo de busca (`trim` e minúsculas) e devolve a página de `UserRepository.findPage`.

#### ListUsersInput `«DTO»`

* `+ page: number`, `+ limit: number`, `+ role?: UserRole`, `+ status?: UserStatus`, `+ search?: string`
* `+ actorUserId: string`, `+ actorRole: UserRole`, `+ correlationId: string`

#### ListUsersOutput `«DTO»`

* `+ items: UserSummary[]`, `+ page: number`, `+ limit: number`, `+ total: number`

### 4.5.18 AccessTokenVerifier `«Infrastructure Adapter»`

#### Métodos

* `+ verify(token: string): Promise<VerifiedAccessToken>`
Verifica, em memória e sem consultar o banco, a assinatura (HS256), `exp`, `iss`, `aud` e o formato dos claims (`userId`, `memberId`, `role`, `correlationId`) do JWT lido do Cookie `HttpOnly`. É usado pelo hook de autenticação de todas as rotas protegidas (ADR-012).

### 4.5.19 UserAccessPolicy `«Domain Policy»`

#### Métodos

* `+ assertCanCreate(actorRole: UserRole, targetRole: UserRole): void`
* `+ assertCanChangeStatus(actorRole: UserRole, targetRole: UserRole): void`
* `+ assertCanUpdateCredentials(input: UpdateCredentialsAccessInput): void`
* `+ assertCanList(actorRole: UserRole): void`

Aplica a hierarquia de perfis (ADR-014): `COORDINATOR` gerencia todas as contas; `ADMINISTRATIVE_STAFF` gerencia todas, exceto contas `COORDINATOR`; `STUDENT` e `TEACHER` só alteram as próprias credenciais. Violações lançam `IamDomainError.forbidden` (`403`).

### 4.5.20 GetCurrentUserService `«Application Service»`

#### Atributos

* `- userRepository: UserRepository`
Repositório interno de contas de usuário, usado para ler o `email` atual da conta.
* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para obter o `fullName` do membro vinculado (`findMemberByUserId`), exibido no cabeçalho do frontend.

#### Métodos

* `+ execute(input: GetCurrentUserInput): Promise<GetCurrentUserOutput>`
Devolve os dados do usuário do token já verificado pelo hook de autenticação (`AccessTokenVerifier`), para o SPA restaurar a sessão depois de recarregar a página (ADR-028). Lê a conta com `UserRepository.findById(actorUserId)`; conta inexistente responde o `401 UNAUTHORIZED` genérico (`HttpProblemError`, sem código de domínio novo). Conta `INACTIVE` continua respondendo até o token expirar, como no ADR-012. `memberId` e `role` vêm do token, que é o que autoriza as rotas; `email` vem do banco; `fullName` vem de `PeopleManagementFacade.findMemberByUserId` (`null` quando a conta não tem membro vinculado). Somente leitura: não grava auditoria nem exige `X-Idempotency-Key`.

#### GetCurrentUserInput `«DTO»`

* `+ actorUserId: string`
Identificador do usuário do token verificado.
* `+ actorMemberId: string | null`
`memberId` do token (ou `null`).
* `+ actorRole: UserRole`
Perfil do token.
* `+ tokenExpiresAt: datetime`
Instante de expiração do token (*claim* `exp`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetCurrentUserOutput `«DTO»`

* `+ userId: string`
Identificador do usuário autenticado.
* `+ memberId: string | null`
Identificador do `Member` vinculado, quando existente.
* `+ email: string`
E-mail atual da conta.
* `+ fullName: string | null`
Nome completo do membro vinculado, ou `null` sem vínculo.
* `+ role: UserRole`
Perfil do usuário autenticado.
* `+ expiresAt: datetime`
Instante em que a sessão expira (ISO-8601 UTC, ADR-017).

## 4.6 Bounded Context: Academic Catalog
Contexto delimitado responsável pela estrutura pedagógica da instituição: cursos, matriz curricular de disciplinas, pré-requisitos, turmas ofertadas, alocação docente e controle de vagas.

### 4.6.1 Course `«Aggregate Root»`
#### Atributos
* `- props: CourseProps`  
  Informações necessárias para compor um curso.

#### Métodos
* `+ static create(input: CreateCourseInput): Course`  
  Cria um novo curso com status inicial `ACTIVE` e identificador `UUIDv7`.
* `+ static with(input: CourseProps): Course`  
  Reidrata os dados atuais do curso a partir do banco de dados, caso a entidade já exista.
* `+ addSubject(input: AddSubjectInput): Subject`  
  Adiciona uma nova disciplina à matriz curricular do curso, validando unicidade de código e integridade dos pré-requisitos dentro do próprio curso.
* `+ removeSubject(subjectId: string): void`  
  Remove uma disciplina da matriz curricular, desde que ela não seja pré-requisito de outra disciplina ativa no curso.
* `+ updateSubjectPrerequisites(subjectId: string, prerequisiteSubjectIds: string[]): void`  
  Atualiza a lista de pré-requisitos de uma disciplina, garantindo que não haja dependências circulares na matriz.
* `+ updateDetails(name: string, description: string | null): void`  
  Atualiza o nome e a descrição institucional do curso.
* `+ activate(): void`  
  Ativa o curso, permitindo a abertura de novas turmas e matrículas.
* `+ inactivate(): void`  
  Inativa o curso, impedindo a criação de novas turmas sem afetar turmas já em andamento.
* `+ get courseId(): string`  
  Retorna o identificador único do curso (`UUIDv7`).
* `+ get name(): string`  
  Retorna o nome oficial do curso.
* `+ get description(): string | null`  
  Retorna a ementa geral ou descrição do curso, caso exista.
* `+ get totalWorkloadHours(): int`  
  Retorna a carga horária total calculada a partir das disciplinas da matriz curricular.
* `+ get subjects(): Subject[]`  
  Retorna a lista de disciplinas que compõem a matriz curricular do curso.
* `+ get status(): CourseStatus`  
  Retorna o estado atual do curso (`ACTIVE` ou `INACTIVE`).
* `+ get createdAt(): datetime`  
  Retorna a data e a hora de criação do curso.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização do curso.
* `+ toSnapshot(): CourseProps`  
  Retorna uma cópia imutável dos dados atuais do curso e de sua matriz para persistência.

### 4.6.2 CourseProps `«Snapshot»`
#### Atributos
* `+ courseId: string`  
  Identificador único do curso (`UUIDv7`).
* `+ name: string`  
  Nome oficial do curso.
* `+ description: string | null`  
  Descrição ou objetivos pedagógicos do curso.
* `+ subjects: SubjectProps[]`  
  Coleção de snapshots das disciplinas pertencentes à matriz curricular deste curso.
* `+ status: CourseStatus`  
  Estado atual do curso (`ACTIVE`, `INACTIVE`).
* `+ createdAt: datetime`  
  Data e hora de criação do curso.
* `+ updatedAt: datetime`  
  Data e hora da última atualização do curso.

### 4.6.3 CreateCourseInput `«DTO»`
#### Atributos
* `+ name: string`  
  Nome oficial do curso.
* `+ description: string | null`  
  Descrição opcional do curso.

### 4.6.4 CourseStatus `«Enum»`
#### Valores
* `ACTIVE`  
  Curso ativo e disponível para oferta de novas turmas e matrículas.
* `INACTIVE`  
  Curso descontinuado ou suspenso para novas ofertas.

### 4.6.5 Subject `«Entity»`
#### Atributos
* `- props: SubjectProps`  
  Informações necessárias para compor uma disciplina.

#### Métodos
* `+ static create(input: CreateSubjectInput): Subject`  
  Cria uma nova disciplina vinculada ao curso com identificador `UUIDv7`.
* `+ static with(input: SubjectProps): Subject`  
  Reidrata os dados atuais da disciplina a partir do banco de dados.
* `+ updateDetails(name: string, workloadHours: int, sortKey: number): void`  
  Atualiza o nome, a carga horária e o semestre/período recomendado da disciplina.
* `+ setPrerequisites(prerequisiteSubjectIds: string[]): void`  
  Define os identificadores das disciplinas exigidas como pré-requisito.
* `+ get subjectId(): string`  
  Retorna o identificador único da disciplina (`UUIDv7`).
* `+ get courseId(): string`  
  Retorna o identificador do curso ao qual a disciplina pertence.
* `+ get name(): string`  
  Retorna o nome da disciplina.
* `+ get workloadHours(): int`  
  Retorna a carga horária total da disciplina em horas.
* `+ get credits(): int | null`
  Retorna os créditos acadêmicos próprios da disciplina, sem inferência a partir da carga horária.
* `+ get sortKey(): number`  
  Retorna o período/semestre sugerido na grade curricular (ex.: `1` para 1º semestre).
* `+ get prerequisiteSubjectIds(): string[]`  
  Retorna a lista de identificadores (`subjectId`) das disciplinas pré-requisito.
* `+ get createdAt(): datetime`  
  Retorna a data e a hora de criação da disciplina.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização da disciplina.
* `+ toSnapshot(): SubjectProps`  
  Retorna uma cópia imutável dos dados atuais da disciplina.

### 4.6.6 SubjectProps `«Snapshot»`
#### Atributos
* `+ subjectId: string`  
  Identificador único da disciplina (`UUIDv7`).
* `+ courseId: string`  
  Referência ao `Course` pai.
* `+ name: string`  
  Nome da disciplina.
* `+ workloadHours: int`  
  Carga horária da disciplina em horas (ex.: `60`).
* `+ credits: int | null`
  Créditos acadêmicos próprios da disciplina; `null` representa disciplina legada ou ainda não definida e não é inferido da carga horária.
* `+ sortKey: number`  
  Período/semestre ideal da disciplina na matriz curricular (ex.: `1`).
* `+ prerequisiteSubjectIds: string[]`  
  Lista de identificadores (`UUIDv7`) de outras `Subject` do mesmo curso exigidas previamente.
* `+ createdAt: datetime`  
  Data e hora de criação da disciplina.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da disciplina.

### 4.6.7 ClassroomGroup `«Aggregate Root»`
#### Atributos
* `- props: ClassroomGroupProps`  
  Informações necessárias para compor uma turma ofertada.

#### Métodos
* `+ static create(input: CreateClassroomGroupInput): ClassroomGroup`  
  Cria uma nova turma vinculada a um curso e período letivo com status inicial `OPEN`, `enrolledCount = 0` e `version = 1`.
* `+ static with(input: ClassroomGroupProps): ClassroomGroup`  
  Reidrata os dados atuais da turma a partir do banco de dados, incluindo o controle de `version`.
* `+ offerSubject(subjectId: string, teacherId: string, scheduleSlot: string): void`  
  Adiciona uma disciplina da matriz do curso à oferta da turma, vinculando o professor responsável (`Member`) e o horário semanal.
* `+ assignTeacher(subjectId: string, teacherId: string): void`  
  Altera ou atribui o professor (`Member`) responsável por ministrar uma disciplina já ofertada na turma.
* `+ reserveSeat(): void`  
  Ocupa uma vaga na turma (`enrolledCount + 1`) ao confirmar uma matrícula, validando se `enrolledCount < maxCapacity` e incrementando `version`.
* `+ releaseSeat(): void`  
  Libera uma vaga na turma (`enrolledCount - 1`) em decorrência de cancelamento ou trancamento de matrícula, incrementando `version`.
* `+ startClasses(): void`  
  Altera o status da turma de `OPEN` para `IN_PROGRESS` no início do período letivo.
* `+ close(): void`  
  Encerra a turma ao final do período letivo (`CLOSED`), bloqueando novas movimentações de vagas e aulas.
* `+ cancel(): void`  
  Cancela a oferta da turma (`CANCELED`) antes do início das aulas (ex.: por quórum insuficiente).
* `+ get classroomGroupId(): string`  
  Retorna o identificador único da turma (`UUIDv7`).
* `+ get courseId(): string`  
  Retorna o identificador do curso ao qual a turma pertence.
* `+ get academicTerm(): string`  
  Retorna o período letivo da turma (ex.: `2026.1`).
* `+ get sortKey(): number`  
  Retorna a chave numérica do semestre/período da turma (ex.: `3` para 3º semestre).
* `+ get maxCapacity(): int`  
  Retorna a capacidade máxima de alunos permitida na turma.
* `+ get enrolledCount(): int`  
  Retorna a quantidade atual de vagas ocupadas na turma.
* `+ get availableSeats(): int`  
  Retorna o saldo calculado de vagas disponíveis (`maxCapacity - enrolledCount`).
* `+ get offerings(): ClassroomSubjectOffering[]`  
  Retorna a grade de disciplinas ofertadas na turma com seus respectivos professores e horários.
* `+ get status(): ClassroomGroupStatus`  
  Retorna o estado atual da turma (`OPEN`, `IN_PROGRESS`, `CLOSED` ou `CANCELED`).
* `+ get version(): int`  
  Retorna o número de versão atual da entidade para controle de concorrência otimista (*Optimistic Locking*).
* `+ get createdAt(): datetime`  
  Retorna a data e a hora de criação da turma.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização da turma.
* `+ toSnapshot(): ClassroomGroupProps`  
  Retorna uma cópia imutável dos dados atuais da turma para persistência.

### 4.6.8 ClassroomGroupProps `«Snapshot»`
#### Atributos
* `+ classroomGroupId: string`  
  Identificador único da turma (`UUIDv7`).
* `+ courseId: string`  
  Referência ao `Course` ao qual a turma está vinculada.
* `+ academicTerm: string`  
  Identificador textual do período letivo (ex.: `2026.1`).
* `+ sortKey: number`  
  Chave numérica do período/semestre da turma (alinhada ao `sortKey` de `Enrollment`).
* `+ maxCapacity: int`  
  Limite máximo de vagas da turma.
* `+ enrolledCount: int`  
  Quantidade atual de matrículas ocupando vaga na turma.
* `+ offerings: ClassroomSubjectOfferingProps[]`  
  Lista de alocações contendo `subjectId`, `teacherId` (`Member`) e `scheduleSlot` (grade horária). Ver `ClassroomSubjectOfferingProps` abaixo.
* `+ status: ClassroomGroupStatus`  
  Estado atual da turma (`OPEN`, `IN_PROGRESS`, `CLOSED`, `CANCELED`).
* `+ version: int`  
  Controle de versão para concorrência otimista no banco de dados (evita *overbooking* de vagas em matrículas simultâneas).
* `+ createdAt: datetime`  
  Data e hora de criação da turma.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da turma.

#### ClassroomSubjectOfferingProps `«Snapshot»`

Oferta de uma disciplina na turma (tabela `classroom_subject_offerings`, chave `classroomGroupId` + `subjectId`). É parte do agregado `ClassroomGroup`: só muda por `offerSubject` e `assignTeacher`, e o `ClassroomSubjectOffering` exposto por `get offerings()` é o objeto de valor imutável reidratado deste snapshot.

* `+ subjectId: string`  
  Disciplina ofertada (`UUIDv7`). Precisa pertencer à matriz do curso da turma (`Course.subjects`) e aparece no máximo uma vez por turma.
* `+ teacherId: string`  
  `Member` com vínculo `TEACHER` e status `ACTIVE` responsável pela disciplina na turma (referência lógica a *People Management*, validada por `PeopleManagementFacade.validateTeacherForAssignment`).
* `+ scheduleSlot: string`  
  Horário semanal no formato `<DIA> HH:MM-HH:MM`, com `<DIA>` em `SEG`, `TER`, `QUA`, `QUI`, `SEX` ou `SAB` e horários de 24 h em que o início é menor que o fim (ex.: `SEG 08:00-09:40`; máximo de 100 caracteres). Dois `scheduleSlot` conflitam quando têm o mesmo dia e intervalos sobrepostos (`inicioA < fimB` e `inicioB < fimA`), e não só quando são iguais: a constraint `uq_classroom_schedule_slot` do 02 barra apenas o texto idêntico, e o domínio barra a sobreposição.
* `+ createdAt: datetime`  
  Data e hora em que a disciplina foi ofertada na turma.
* `+ updatedAt: datetime`  
  Data e hora da última alteração da oferta (por exemplo, troca de professor).

### 4.6.9 CreateClassroomGroupInput `«DTO»`
#### Atributos
* `+ courseId: string`  
  Referência ao `Course`.
* `+ academicTerm: string`  
  Período letivo (ex.: `2026.1`).
* `+ sortKey: number`  
  Chave numérica do semestre/período.
* `+ maxCapacity: int`  
  Capacidade máxima de alunos.

### 4.6.10 CreateCourseService `«Application Service»`

#### Atributos

* `- academicCatalogQueryFacade: AcademicCatalogQueryFacade`
Contrato interno/de leitura para verificar idempotência (`X-Idempotency-Key`) e colisão de nome entre cursos ativos.

#### Métodos

* `+ execute(input: CreateCourseInput): Promise<CreateCourseOutput>`
Valida idempotência e unicidade de nome em cursos ativos, criando um `Course` com status `ACTIVE` e `UUIDv7`.

#### CreateCourseInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ name: string`
Nome oficial do curso.
* `+ description?: string | null`
Descrição opcional do curso.
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CreateCourseOutput `«DTO»`

* `+ courseId: string`
Identificador (`UUIDv7`) do curso criado ou já existente para a `idempotencyKey`.
* `+ status: CourseStatus`
Estado inicial do curso (`ACTIVE`).

### 4.6.11 UpdateCourseDetailsService `«Application Service»`

#### Atributos

* `- academicCatalogQueryFacade: AcademicCatalogQueryFacade`
Contrato interno/de leitura para validar colisão de nome entre cursos ativos quando `name` for alterado.

#### Métodos

* `+ execute(input: UpdateCourseDetailsInput): Promise<UpdateCourseDetailsOutput>`
Atualiza `name` e `description` do curso garantindo que o novo nome não colida com outro curso ativo.

#### UpdateCourseDetailsInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ courseId: string`
Identificador do curso alvo.
* `+ name: string`
Novo nome oficial do curso.
* `+ description?: string | null`
Nova descrição opcional do curso.
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### UpdateCourseDetailsOutput `«DTO»`

* `+ courseId: string`
Identificador do curso atualizado.
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.6.12 ActivateCourseService `«Application Service»`

#### Atributos

* Nenhum atributo externo obrigatório além da dependência interna do agregado/repositório.

#### Métodos

* `+ execute(input: ActivateCourseInput): Promise<CourseStatusOutput>`
Ativa um curso para permitir a abertura de novas turmas e matrículas.

#### ActivateCourseInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ courseId: string`
Identificador do curso a ser ativado.
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CourseStatusOutput `«DTO»`

* `+ courseId: string`
Identificador do curso.
* `+ status: CourseStatus`
Estado atual do curso (`ACTIVE` ou `INACTIVE`).
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.6.13 InactivateCourseService `«Application Service»`

#### Atributos

* Nenhum atributo externo obrigatório além da dependência interna do agregado/repositório.

#### Métodos

* `+ execute(input: InactivateCourseInput): Promise<CourseStatusOutput>`
Valida status `ACTIVE` e transita o curso para `INACTIVE`, bloqueando novas turmas sem interromper turmas `OPEN` ou `IN_PROGRESS`.

#### InactivateCourseInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ courseId: string`
Identificador do curso `ACTIVE` a ser inativado.
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

### 4.6.14 AddCourseSubjectService `«Application Service»`

#### Atributos

* Nenhum atributo externo obrigatório além da dependência interna do agregado/repositório.

#### Métodos

* `+ execute(input: AddCourseSubjectInput): Promise<CourseMatrixOutput>`
Valida curso `ACTIVE`, unicidade de `name` na matriz, `workloadHours > 0` e `sortKey >= 1`, adicionando a `Subject` e recalculando `totalWorkloadHours`.

#### AddCourseSubjectInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ courseId: string`
Identificador do curso `ACTIVE`.
* `+ name: string`
Nome único da disciplina na matriz do curso.
* `+ workloadHours: int`
Carga horária estritamente positiva (`> 0`).
* `+ credits?: int | null`
Créditos acadêmicos opcionais, inteiros não negativos; `null` representa valor ainda não definido.
* `+ sortKey: number`
Período/semestre inteiro positivo (`>= 1`).
* `+ prerequisiteSubjectIds?: string[]`
Lista opcional de identificadores de disciplinas pré-requisito.
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CourseMatrixOutput `«DTO»`

* `+ courseId: string`
Identificador do curso.
* `+ totalWorkloadHours: int`
Carga horária total recalculada do curso.
* `+ subjects: SubjectProps[]`
Snapshots atualizados das disciplinas da matriz curricular.

### 4.6.15 UpdateCourseSubjectPrerequisitesService `«Application Service»`

#### Atributos

* Nenhum atributo externo obrigatório além da dependência interna do agregado/repositório.

#### Métodos

* `+ execute(input: UpdateCourseSubjectPrerequisitesInput): Promise<CourseMatrixOutput>`
Valida curso `ACTIVE`, pertinência ao curso, `sortKey` anterior ou igual e ausência de ciclos no grafo de pré-requisitos, atualizando a disciplina e `totalWorkloadHours`.

#### UpdateCourseSubjectPrerequisitesInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ courseId: string`
Identificador do curso `ACTIVE`.
* `+ subjectId: string`
Identificador da disciplina alvo.
* `+ prerequisiteSubjectIds: string[]`
Nova lista de identificadores de disciplinas pré-requisito.
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

### 4.6.16 RemoveCourseSubjectService `«Application Service»`

#### Atributos

* `- lessonsFacade: LessonsFacade`
Contrato para verificar se a disciplina está vinculada a aulas em turmas do curso.
* `- enrollmentsFacade: EnrollmentsFacade`
Contrato para verificar se a disciplina possui matrículas ativas vinculadas.

#### Métodos

* `+ execute(input: RemoveCourseSubjectInput): Promise<CourseMatrixOutput>`
Valida curso `ACTIVE`, ausência como pré-requisito em outras disciplinas e ausência de aulas ou matrículas ativas, removendo a `Subject` e recalculando `totalWorkloadHours`.

#### RemoveCourseSubjectInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ courseId: string`
Identificador do curso `ACTIVE`.
* `+ subjectId: string`
Identificador da disciplina a ser removida.
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

### 4.6.17 CreateClassroomGroupService `«Application Service»`

#### Atributos

* `- academicCatalogQueryFacade: AcademicCatalogQueryFacade`
Contrato interno/de leitura para verificar idempotência (`X-Idempotency-Key`) e existência/status `ACTIVE` do curso.

#### Métodos

* `+ execute(input: CreateClassroomGroupServiceInput): Promise<CreateClassroomGroupOutput>`
Valida idempotência, curso `ACTIVE`, `maxCapacity > 0`, `academicTerm` e `sortKey`, criando uma `ClassroomGroup` com `OPEN`, `enrolledCount = 0` e `version = 1`.

#### CreateClassroomGroupServiceInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ courseId: string`
Identificador do curso `ACTIVE`.
* `+ academicTerm: string`
Período letivo da turma (ex.: `2026.1`).
* `+ sortKey: number`
Chave numérica do semestre/período.
* `+ maxCapacity: int`
Capacidade máxima de alunos (`> 0`).
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CreateClassroomGroupOutput `«DTO»`

* `+ classroomGroupId: string`
Identificador (`UUIDv7`) da turma criada ou já existente para a `idempotencyKey`.
* `+ status: ClassroomGroupStatus`
Estado inicial da turma (`OPEN`).
* `+ version: int`
Versão inicial de controle otimista (`1`).

### 4.6.18 OfferClassroomSubjectService `«Application Service»`

#### Atributos

* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para validar se o docente (`teacherId`) existe, está `ACTIVE` e possui vínculo `TEACHER`.
* `- academicCatalogQueryFacade: AcademicCatalogQueryFacade`
Contrato interno/de leitura para verificar conflito de `scheduleSlot` na turma e conflito de horário do docente em outras turmas do mesmo `academicTerm`.

#### Métodos

* `+ execute(input: OfferClassroomSubjectInput): Promise<ClassroomOfferingsOutput>`
Valida turma `OPEN` ou `IN_PROGRESS`, disciplina na matriz do curso, docente `TEACHER` `ACTIVE` e ausência de choque de horário na turma ou para o docente no `academicTerm`, registrando a oferta.

#### OfferClassroomSubjectInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ classroomGroupId: string`
Identificador da turma.
* `+ subjectId: string`
Identificador da disciplina pertencente à matriz do curso.
* `+ teacherId: string`
Identificador do docente (`Member`).
* `+ scheduleSlot: string`
Grade horária semanal da oferta.
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ClassroomOfferingsOutput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma.
* `+ offerings: ClassroomSubjectOfferingProps[]`
Grade atualizada de ofertas de disciplinas, docentes e horários da turma.

### 4.6.19 AssignClassroomTeacherService `«Application Service»`

#### Atributos

* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para validar se o docente (`teacherId`) existe, está `ACTIVE` e possui vínculo `TEACHER`.
* `- academicCatalogQueryFacade: AcademicCatalogQueryFacade`
Contrato interno/de leitura para validar conflito de horário do docente em outras turmas do mesmo `academicTerm`.

#### Métodos

* `+ execute(input: AssignClassroomTeacherInput): Promise<ClassroomOfferingsOutput>`
Valida turma `OPEN` ou `IN_PROGRESS`, oferta existente da disciplina, docente `TEACHER` `ACTIVE` e ausência de conflito de horário no `academicTerm`, atribuindo/alterando o professor da oferta.

#### AssignClassroomTeacherInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ classroomGroupId: string`
Identificador da turma.
* `+ subjectId: string`
Identificador da disciplina já ofertada na turma.
* `+ teacherId: string`
Identificador do novo docente (`Member`).
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

### 4.6.20 ReserveClassroomSeatService `«Application Service»`

#### Atributos

* Nenhum atributo externo obrigatório além da dependência interna do agregado/repositório.

#### Métodos

* `+ execute(input: ClassroomSeatOperationInput): Promise<ClassroomSeatOperationOutput>`
Valida turma `OPEN` ou `IN_PROGRESS`, `enrolledCount < maxCapacity` e `version` esperada, incrementando `enrolledCount` e `version` sob lock otimista (ou lançando `OptimisticLockError`).

#### ClassroomSeatOperationInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ classroomGroupId: string`
Identificador da turma alvo.
* `+ expectedVersion: int`
Versão da turma lida para controle de concorrência otimista.
* `+ actorId: string`
Identificador do ator/contexto acionador.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ClassroomSeatOperationOutput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma.
* `+ enrolledCount: int`
Quantidade atualizada de vagas ocupadas.
* `+ availableSeats: int`
Saldo atualizado de vagas disponíveis (`maxCapacity - enrolledCount`).
* `+ version: int`
Nova versão (`version + 1`) após lock otimista.

### 4.6.21 ReleaseClassroomSeatService `«Application Service»`

#### Atributos

* Nenhum atributo externo obrigatório além da dependência interna do agregado/repositório.

#### Métodos

* `+ execute(input: ClassroomSeatOperationInput): Promise<ClassroomSeatOperationOutput>`
Valida `enrolledCount > 0` e `version` esperada, decrementando `enrolledCount` e incrementando `version` sob lock otimista.

### 4.6.22 StartClassroomClassesService `«Application Service»`

#### Atributos

* Nenhum atributo externo obrigatório além da dependência interna do agregado/repositório.

#### Métodos

* `+ execute(input: TransitionClassroomStatusInput): Promise<ClassroomStatusOutput>`
Valida turma `OPEN` com ao menos uma oferta possuindo professor alocado e transita o status para `IN_PROGRESS`.

#### TransitionClassroomStatusInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key` (ADR-013).
* `+ classroomGroupId: string`
Identificador da turma alvo.
* `+ actorUserId: string`
Identificador do usuário autenticado (`COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ClassroomStatusOutput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma.
* `+ status: ClassroomGroupStatus`
Novo estado da turma (`IN_PROGRESS`, `CLOSED` ou `CANCELED`).
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.6.23 CloseClassroomGroupService `«Application Service»`

#### Atributos

* `- lessonsFacade: LessonsFacade`
Contrato para verificar se todas as aulas agendadas (`SCHEDULED`) da turma foram concluídas/encerradas.
* `- enrollmentsFacade: EnrollmentsFacade`
Contrato para verificar se todas as matrículas ativas vinculadas à turma foram encerradas.

#### Métodos

* `+ execute(input: TransitionClassroomStatusInput): Promise<ClassroomStatusOutput>`
Valida turma `IN_PROGRESS` e ausência de aulas `SCHEDULED` ou matrículas ativas pendentes, transitando o status para `CLOSED`.

### 4.6.24 CancelClassroomGroupService `«Application Service»`

#### Atributos

* `- enrollmentsFacade: EnrollmentsFacade`
Contrato para verificar se a turma não possui matrículas `ACTIVE` vinculadas sem prévio cancelamento/remanejamento.

#### Métodos

* `+ execute(input: TransitionClassroomStatusInput): Promise<ClassroomStatusOutput>`
Valida turma estritamente `OPEN` e sem matrículas `ACTIVE` vinculadas, transitando o status para `CANCELED`.

### 4.6.25 GetClassroomGroupService `«Application Service»`

#### Atributos

* `- academicCatalogQueryFacade: AcademicCatalogQueryFacade`
Contrato interno/de leitura para consulta de turma, ofertas e saldo de vagas.

#### Métodos

* `+ execute(input: GetClassroomGroupInput): Promise<GetClassroomGroupOutput>`
Retorna os dados e grade de ofertas de uma turma (`ClassroomGroup`) conforme o perfil autenticado.

#### GetClassroomGroupInput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma consultada.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator autenticado.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetClassroomGroupOutput `«DTO»`

* `+ classroomGroup: ClassroomGroupProps`
Snapshot da turma consultada.

### 4.6.26 CourseRepository `«Repository Interface»`

#### Métodos

* `+ findById(courseId: string): Promise<Course | null>`
Busca um curso pelo identificador único (`UUIDv7`) incluindo sua matriz curricular (`subjects`) e reidrata via `Course.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Course | null>`
Busca um curso previamente criado a partir da chave idempotente (`X-Idempotency-Key`) evitando duplicidade em retentativas.
* `+ findActiveByName(name: string, excludeCourseId?: string): Promise<Course | null>`
Verifica se existe um curso com status `ACTIVE` de mesmo nome (opcionalmente ignorando o próprio `courseId` na edição).
* `+ create(course: Course, idempotencyKey: string, auditMetadata: AcademicCatalogAuditMetadata): Promise<Course>`
Persiste o snapshot inicial do curso (`toSnapshot()`) junto com `idempotencyKey` única e registro de auditoria.
* `+ save(course: Course, auditMetadata?: AcademicCatalogAuditMetadata): Promise<void>`
Persiste alterações do agregado `Course` e sua matriz de `Subject`s (`toSnapshot()`) e grava auditoria quando informado.

### 4.6.27 DrizzleORMCourseRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(courseId: string): Promise<Course | null>`
Consulta as tabelas de cursos e disciplinas da matriz pelo `course_id` e reidrata via `Course.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Course | null>`
Consulta a coluna `idempotency_key` única na tabela de cursos e reidrata via `Course.with(snapshot)` se já existir.
* `+ findActiveByName(name: string, excludeCourseId?: string): Promise<Course | null>`
Executa busca filtrando por `status = 'ACTIVE'`, `name` e exclusão opcional de `course_id`.
* `+ create(course: Course, idempotencyKey: string, auditMetadata: AcademicCatalogAuditMetadata): Promise<Course>`
Insere o snapshot do curso (`course.toSnapshot()`) tratando violação `23505` de `idempotency_key` retornando o curso original e grava o evento na trilha de auditoria.
* `+ save(course: Course, auditMetadata?: AcademicCatalogAuditMetadata): Promise<void>`
Atualiza o registro do curso e sincroniza as disciplinas da matriz (`subjects`) via `course.toSnapshot()`, registrando auditoria quando informada.

### 4.6.28 ClassroomGroupRepository `«Repository Interface»`

#### Métodos

* `+ findById(classroomGroupId: string): Promise<ClassroomGroup | null>`
Busca uma turma pelo identificador único (`UUIDv7`) incluindo `offerings` e `version` e reidrata via `ClassroomGroup.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<ClassroomGroup | null>`
Busca uma turma previamente criada a partir da chave idempotente (`X-Idempotency-Key`) para evitar duplicação.
* `+ findTeacherScheduleConflicts(teacherId: string, academicTerm: string, scheduleSlot: string, excludeClassroomGroupId?: string): Promise<ClassroomGroup[]>`
Busca turmas do mesmo `academicTerm` onde o `teacherId` já possui oferta conflitante com `scheduleSlot`.
* `+ create(classroomGroup: ClassroomGroup, idempotencyKey: string, auditMetadata: AcademicCatalogAuditMetadata): Promise<ClassroomGroup>`
Persiste o snapshot inicial da turma (`status = 'OPEN'`, `enrolledCount = 0`, `version = 1`) com `idempotencyKey` única e auditoria.
* `+ save(classroomGroup: ClassroomGroup, auditMetadata?: AcademicCatalogAuditMetadata): Promise<void>`
Persiste alterações de ofertas, docentes ou ciclo de vida da turma (`toSnapshot()`) e grava auditoria quando informada.
* `+ saveWithOptimisticLock(classroomGroup: ClassroomGroup, expectedVersion: number, auditMetadata?: AcademicCatalogAuditMetadata): Promise<ClassroomGroup>`
Persiste a alteração de saldo de vagas (`reserveSeat` / `releaseSeat`) validando `version = expectedVersion` e incrementando para `version + 1` (lançando `OptimisticLockError` em conflito).

### 4.6.29 DrizzleORMClassroomGroupRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(classroomGroupId: string): Promise<ClassroomGroup | null>`
Consulta a tabela `classroom_groups` e suas ofertas (`classroom_subject_offerings`) pelo `classroom_group_id`, reidratando via `ClassroomGroup.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<ClassroomGroup | null>`
Consulta a coluna `idempotency_key` única em `classroom_groups` e reidrata via `ClassroomGroup.with(snapshot)` se já existir.
* `+ findTeacherScheduleConflicts(teacherId: string, academicTerm: string, scheduleSlot: string, excludeClassroomGroupId?: string): Promise<ClassroomGroup[]>`
Executa consulta filtrando por `academic_term`, `teacher_id` e conflito de `schedule_slot` (excluindo `excludeClassroomGroupId` quando informado).
* `+ create(classroomGroup: ClassroomGroup, idempotencyKey: string, auditMetadata: AcademicCatalogAuditMetadata): Promise<ClassroomGroup>`
Insere o snapshot da turma (`classroomGroup.toSnapshot()`) tratando violação `23505` de `idempotency_key` retornando a existente e registra o evento de auditoria.
* `+ save(classroomGroup: ClassroomGroup, auditMetadata?: AcademicCatalogAuditMetadata): Promise<void>`
Atualiza os dados/ofertas/status da turma via `classroomGroup.toSnapshot()` e grava o registro na trilha de auditoria quando `auditMetadata` é informado.
* `+ saveWithOptimisticLock(classroomGroup: ClassroomGroup, expectedVersion: number, auditMetadata?: AcademicCatalogAuditMetadata): Promise<ClassroomGroup>`
Executa `UPDATE classroom_groups SET enrolled_count = ..., version = expectedVersion + 1, updated_at = ... WHERE classroom_group_id = ... AND version = expectedVersion`; se nenhuma linha for afetada, lança `OptimisticLockError`.

### 4.6.30 AcademicCatalogFacade `«Facade»`

#### Atributos

* `- courseRepository: CourseRepository`
Repositório interno de leitura/consulta de cursos (`Course`) do Bounded Context de *Academic Catalog*.
* `- subjectRepository: SubjectRepository`
Repositório interno de leitura/consulta de disciplinas (`Subject`), matrizes, pré-requisitos e grades horárias.
* `- classroomGroupRepository: ClassroomGroupRepository`
Repositório interno de leitura e escrita otimista (`version`) de turmas (`ClassroomGroup`).

#### Métodos

* `+ validateEnrollmentSelection(input: ValidateEnrollmentSelectionInput): Promise<ValidateEnrollmentSelectionOutput>`
Valida curso ativo, turma aberta/elegível, disponibilidade de vagas, oferta das disciplinas na turma, pré-requisitos cumpridos e ausência de conflito de horário (`scheduleSlot`) na criação ou adição de disciplina na matrícula.
* `+ getClassroomSeatState(input: GetClassroomSeatStateInput): Promise<GetClassroomSeatStateOutput>`
Lê a versão, a situação e o saldo atuais da turma sem revalidar disciplinas. Retorna nulos se a turma não existe.
* `+ reserveClassroomSeat(input: ReserveClassroomSeatInput, transaction?: TransactionContext): Promise<ReserveClassroomSeatOutput>`
Verifica disponibilidade e reserva uma vaga na `ClassroomGroup` (`enrolledCount + 1`, `version + 1`) com controle de concorrência otimista (`version`) na ativação ou reativação de matrícula.
* `+ releaseClassroomSeat(input: ReleaseClassroomSeatInput, transaction?: TransactionContext): Promise<ReleaseClassroomSeatOutput>`
Libera uma vaga ocupada na `ClassroomGroup` (`enrolledCount - 1`, `version + 1`) com controle de concorrência otimista (`version`) no trancamento ou cancelamento de matrícula ativa.
* `+ getClassroomSeatState(input: GetClassroomSeatStateInput): Promise<GetClassroomSeatStateOutput>`
Consulta status, versão e vagas disponíveis da turma antes de uma reserva otimista; a reserva continua sendo confirmada por `reserveClassroomSeat`.
* `+ getTermMinimumRequirements(input: GetTermMinimumRequirementsInput): Promise<TermMinimumRequirementsOutput>`
Retorna as regras de mínimo de créditos ou disciplinas do período (`sortKey`) para validação na remoção de disciplina da matrícula.
* `+ validateClassroomAndSubjectForLesson(input: ValidateClassroomAndSubjectForLessonInput): Promise<ValidateClassroomAndSubjectForLessonOutput>`
Valida estado da turma (`OPEN`/`IN_PROGRESS`), vínculo da disciplina na turma, alocação do docente (`teacherId`) e regras de grade/horário para operações de aula e chamada.
* `+ getAttendanceMinimumThreshold(input: GetAttendanceMinimumThresholdInput): Promise<AttendanceMinimumThresholdOutput>`
Retorna os parâmetros de frequência mínima regimental da disciplina/curso para apuração no resumo de frequência do aluno.
* `+ validateTeacherScope(input: ValidateTeacherScopeInput): Promise<ValidateTeacherScopeOutput>`
Valida escopo e titularidade (`ownership`) de turmas e disciplinas quando uma consulta ou relatório é solicitado por perfil `TEACHER`.
* `+ getClassroomOccupancyForReport(input: GetClassroomOccupancyForReportInput): Promise<GetClassroomOccupancyForReportOutput>`
Retorna, em lotes ordenados por `academicTerm`, `sortKey` e `classroomGroupId`, os snapshots de turmas (capacidade, `enrolledCount`, status) filtrados por curso, período e status, para o relatório `CLASSROOM_OCCUPANCY` em *Reports*.
* `+ getLessonDisplayLabels(input: GetLessonDisplayLabelsInput): Promise<GetLessonDisplayLabelsOutput>`
Resolve em lote os nomes de curso e disciplina e o período/turma para os cartões do Cronograma, sem permitir acesso a repositórios de outro contexto.

#### GetLessonDisplayLabelsInput `«DTO»`

* `+ selections: Array<{ classroomGroupId: string; subjectId: string }>`
Pares turma/disciplina cujos nomes são necessários para compor os cartões da listagem.
* `+ correlationId: string`
Identificador de correlação da consulta.

#### GetLessonDisplayLabelsOutput `«DTO»`

* `+ labels: Array<{ classroomGroupId: string; subjectId: string; courseName: string | null; subjectName: string | null; academicTerm: string | null; sortKey: number | null }>`
Rótulos resolvidos em lote. Valores nulos representam referências acadêmicas ausentes.

#### ValidateEnrollmentSelectionInput `«DTO»`

* `+ studentId: string`
Identificador do aluno (`Member`) para verificação de pré-requisitos e conflitos.
* `+ courseId: string`
Identificador do curso (`Course`) vinculado à matrícula.
* `+ classroomGroupId: string`
Identificador da turma (`ClassroomGroup`) alvo.
* `+ subjectIds: string[]`
Lista de identificadores das disciplinas (`Subject`) selecionadas ou a adicionar.
* `+ existingSubjectIds?: string[]`
Disciplinas já vinculadas à matrícula (utilizado na adição de disciplina para checar conflito de `scheduleSlot`).
* `+ completedSubjectIds?: string[]`
Disciplinas já concluídas com aprovação pelo aluno para validação de pré-requisitos.
* `+ sortKey: number`
Chave numérica do período/semestre da matrícula.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateEnrollmentSelectionOutput `«DTO»`

* `+ isValid: boolean`
Indica se todas as regras de curso, turma, vagas, disciplinas, pré-requisitos e horários foram atendidas.
* `+ availableSeats: number`
Quantidade de vagas disponíveis apurada na `ClassroomGroup`.
* `+ classroomVersion: number`
Versão atual (`version`) da `ClassroomGroup` consultada.
* `+ failure: 'COURSE_NOT_FOUND' | 'CLASSROOM_GROUP_NOT_FOUND' | 'UNAVAILABLE' | 'INVALID_SUBJECTS' | null`
Classifica a falha para mapear os códigos de erro de matrícula.
* `+ reasons: string[]`
Lista de motivos ou restrições identificadas quando `isValid` for `false` (ex.: curso inativo, turma fechada, sem vagas, disciplina não ofertada, pré-requisito pendente, conflito de `scheduleSlot`).

#### GetClassroomSeatStateInput `«DTO»`

* `+ classroomGroupId: string`, `+ correlationId: string`.

#### GetClassroomSeatStateOutput `«DTO»`

* `+ classroomStatus: ClassroomGroupStatus | null`, `+ classroomVersion: number | null`, `+ availableSeats: number | null`.

#### ReserveClassroomSeatInput `«DTO»`

* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação de origem, repassada pelo contexto consumidor (ADR-013).
* `+ enrollmentId: string`
Identificador da matrícula que está reservando a vaga.
* `+ classroomGroupId: string`
Identificador da `ClassroomGroup` onde a vaga será reservada.
* `+ expectedVersion: number`
Versão esperada da turma para aplicação de lock otimista (`version`).
* `+ allowInProgress?: boolean`
Indica se a reserva é permitida com turma em `IN_PROGRESS` além de `OPEN` (ex.: reativação de matrícula `LOCKED`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ReserveClassroomSeatOutput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma atualizada.
* `+ enrolledCount: number`
Nova quantidade de alunos matriculados/ocupando vaga (`enrolledCount + 1`).
* `+ availableSeats: number`
Nova quantidade de vagas disponíveis na turma.
* `+ classroomVersion: number`
Nova versão da turma (`version + 1`) após a reserva otimista.

#### ReleaseClassroomSeatInput `«DTO»`

* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`) da operação de origem, repassada pelo contexto consumidor (ADR-013).
* `+ enrollmentId: string`
Identificador da matrícula que está liberando a vaga.
* `+ classroomGroupId: string`
Identificador da `ClassroomGroup` onde a vaga será liberada.
* `+ expectedVersion?: number`
Versão esperada da turma para aplicação de lock otimista (`version`), quando disponível.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ReleaseClassroomSeatOutput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma atualizada.
* `+ enrolledCount: number`
Nova quantidade de alunos ocupando vaga (`enrolledCount - 1`).
* `+ availableSeats: number`
Nova quantidade de vagas disponíveis na turma.
* `+ classroomVersion: number`
Nova versão da turma (`version + 1`) após a liberação otimista.

#### GetTermMinimumRequirementsInput `«DTO»`

* `+ courseId: string`
Identificador do curso (`Course`).
* `+ classroomGroupId: string`
Identificador da turma (`ClassroomGroup`).
* `+ sortKey: number`
Chave numérica do período/semestre.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### TermMinimumRequirementsOutput `«DTO»`

* `+ creditsBySubjectId: Record<string, number> | null`
Créditos por disciplina, obrigatórios quando houver mínimo de créditos. Enquanto o catálogo não parametrizar limites no banco, os mínimos e os créditos retornam `null`.
* `+ minSubjects: number | null`
Quantidade mínima de disciplinas exigida no período, quando aplicável.
* `+ minCredits: number | null`
Quantidade mínima de créditos exigida no período, quando aplicável.
* `+ creditsBySubjectId: Record<string, number> | null`
Créditos próprios de cada disciplina do período. Os créditos são armazenados separadamente de `workloadHours`; disciplinas sem créditos definidos não aparecem no mapa.

#### GetClassroomSeatStateInput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma cuja capacidade será consultada.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetClassroomSeatStateOutput `«DTO»`

* `+ classroomStatus: ClassroomGroupStatus | null`
Status atual da turma, ou `null` quando ela não existe.
* `+ classroomVersion: number | null`
Versão atual usada no controle de concorrência otimista, ou `null` quando a turma não existe.
* `+ availableSeats: number | null`
Vagas disponíveis (`maxCapacity - enrolledCount`), ou `null` quando a turma não existe.

#### ValidateClassroomAndSubjectForLessonInput `«DTO»`

* `+ classroomGroupId: string`
Identificador da turma (`ClassroomGroup`) vinculada à aula.
* `+ subjectId: string`
Identificador da disciplina (`Subject`) vinculada à aula.
* `+ teacherId?: string | null`
Identificador do docente (`Member`) responsável ou solicitante para validação de alocação na turma/disciplina.
* `+ lessonDate?: datetime | null`
Data e hora planejadas da aula para checagem de grade/horário ou janela letiva, quando aplicável.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateClassroomAndSubjectForLessonOutput `«DTO»`

* `+ isValid: boolean`
Indica se turma, disciplina, alocação de docente e regras de grade/horário atendem às pré-condições para a operação de aula.
* `+ classroomStatus: string | null`
Estado atual da turma no catálogo (ex.: `OPEN`, `IN_PROGRESS`, `CLOSED`, `CANCELLED`).
* `+ isTeacherAssigned: boolean`
Indica se o `teacherId` informado está alocado à turma/disciplina, quando aplicável.
* `+ assignedTeacherId: string | null`
Identificador do docente titular/alocado na disciplina/turma no catálogo, quando aplicável.
* `+ reasons: string[]`
Lista de motivos ou restrições encontradas quando `isValid` for `false`.

#### GetAttendanceMinimumThresholdInput `«DTO»`

* `+ subjectId: string`
Identificador da disciplina (`Subject`) para consulta da regra de frequência mínima.
* `+ courseId?: string | null`
Identificador opcional do curso (`Course`) caso a regra seja definida ou sobrescrita no nível do curso/matriz.
* `+ classroomGroupId?: string | null`
Identificador opcional da turma (`ClassroomGroup`) para resolução de contexto, quando aplicável.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### AttendanceMinimumThresholdOutput `«DTO»`

* `+ minimumAttendancePercentage: number`
Percentual mínimo de frequência regimental exigido para aprovação/regularidade (ex.: `75` para 75%).
* `+ sourceScope: 'SUBJECT' | 'COURSE' | 'DEFAULT'`
Origem da regra aplicada (disciplina, curso ou padrão institucional).
* `+ notes?: string | null`
Observação ou regra complementar associada ao limiar, quando houver.

#### ValidateTeacherScopeInput `«DTO»`

* `+ teacherId: string`
Identificador único (`UUIDv7`) do `Member` com perfil `TEACHER` que solicita a consulta ou o relatório.
* `+ classroomGroupId?: string | null`
Identificador opcional da turma (`ClassroomGroup`) cujo escopo está sendo validado.
* `+ subjectId?: string | null`
Identificador opcional da disciplina (`Subject`) cujo escopo está sendo validado.
* `+ classroomGroupIds?: string[]`
Lista opcional de turmas filtradas no relatório para verificação de titularidade/escopo.
* `+ subjectIds?: string[]`
Lista opcional de disciplinas filtradas no relatório para verificação de titularidade/escopo.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ValidateTeacherScopeOutput `«DTO»`

* `+ isAuthorized: boolean`
Indica se o docente possui titularidade/vínculo válido sobre a turma, disciplina ou escopo solicitado.
* `+ allowedClassroomGroupIds: string[]`
Lista de identificadores de turmas (`ClassroomGroup`) dentro do escopo autorizado para o docente.
* `+ allowedSubjectIds: string[]`
Lista de identificadores de disciplinas (`Subject`) dentro do escopo autorizado para o docente.
* `+ reason: string | null`
Motivo da restrição ou negação quando `isAuthorized` for `false`.

#### GetClassroomOccupancyForReportInput `«DTO»`

* `+ courseId?: string | null`
Filtro opcional por curso.
* `+ academicTerm?: string | null`
Filtro opcional por período acadêmico (ex.: `2026.1`).
* `+ statuses?: ClassroomGroupStatus[]`
Filtro opcional por status da turma.
* `+ offset: number`
Posição inicial do lote (`0` no primeiro lote; o *worker* usa o `lastProcessedCursor` do `Report`).
* `+ limit: number`
Tamanho do lote, entre `1` e `250` (ADR-006).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetClassroomOccupancyForReportOutput `«DTO»`

* `+ classroomGroups: ClassroomGroupProps[]`
Snapshots do lote solicitado.
* `+ totalCount: number`
Total de turmas que atendem aos filtros (independente do lote).

### 4.6.31 AcademicCatalogDomainError `«DomainError»`

#### Atributos

* `+ readonly context: string`
Identificador do Bounded Context de origem do erro (`'AcademicCatalog'`).
* `+ readonly code: string`
Código padronizado e legível por máquina que identifica a falha de domínio de curso, disciplina, grade curricular ou turma (ex.: `'ACADEMIC_CATALOG_COURSE_NOT_FOUND'`, `'ACADEMIC_CATALOG_OPTIMISTIC_LOCK_CONFLICT'`).
* `+ readonly title: string`
Título curto e padronizado do erro para composição da resposta HTTP de erro.
* `+ readonly statusCode: number`
Código de status HTTP associado ao erro de domínio (`404`, `409` ou `422`), resolvido a partir da classificação do erro.

#### Métodos

* `+ static courseNotFound(courseId: string): AcademicCatalogDomainError`
Cria erro `404` (`ACADEMIC_CATALOG_COURSE_NOT_FOUND`) quando o curso (`courseId`) não é encontrado no repositório de *Academic Catalog*.
* `+ static classroomNotFound(classroomGroupId: string): AcademicCatalogDomainError`
Cria erro `404` (`ACADEMIC_CATALOG_CLASSROOM_NOT_FOUND`) quando a turma (`classroomGroupId`) não é encontrada no repositório de *Academic Catalog*.
* `+ static subjectNotFound(courseId: string, subjectId: string): AcademicCatalogDomainError`
Cria erro `404` (`ACADEMIC_CATALOG_SUBJECT_NOT_FOUND`) quando a disciplina (`subjectId`) não é encontrada na matriz curricular do curso (`courseId`).
* `+ static duplicateCourseName(name: string): AcademicCatalogDomainError`
Cria erro `409` (`ACADEMIC_CATALOG_DUPLICATE_COURSE_NAME`) quando já existe um curso ativo (`ACTIVE`) cadastrado com o mesmo nome (`name`).
* `+ static duplicateSubjectName(courseId: string, name: string): AcademicCatalogDomainError`
Cria erro `409` (`ACADEMIC_CATALOG_DUPLICATE_SUBJECT_NAME`) quando já existe uma disciplina com o mesmo nome (`name`) na matriz do curso (`courseId`).
* `+ static scheduleSlotConflict(classroomGroupId: string, scheduleSlot: string): AcademicCatalogDomainError`
Cria erro `409` (`ACADEMIC_CATALOG_SCHEDULE_SLOT_CONFLICT`) quando ocorre choque de horário (`scheduleSlot`) na turma (`classroomGroupId`) ou alocação conflitante de docente no mesmo período acadêmico.
* `+ static invalidClassroomTransition(currentStatus: string, targetStatus: string): AcademicCatalogDomainError`
Cria erro `409` (`ACADEMIC_CATALOG_INVALID_CLASSROOM_TRANSITION`) quando a mudança de status da turma viola a máquina de estados ou tenta executar operação incompatível com o estado atual.
* `+ static optimisticLockConflict(classroomGroupId: string): AcademicCatalogDomainError`
Cria erro `409` (`ACADEMIC_CATALOG_OPTIMISTIC_LOCK_CONFLICT`) quando há colisão de versão concorrente ao reservar ou liberar vaga (`reserveSeat` / `releaseSeat`) na turma (`classroomGroupId`).
* `+ static courseOrClassroomInvalid(reason: string): AcademicCatalogDomainError`
Cria erro `422` (`ACADEMIC_CATALOG_COURSE_OR_CLASSROOM_INVALID`) quando o curso está inativo para criação/alteração de turma ou matriz, ou quando a turma encontra-se em estado inválido para oferta ou reserva de vaga.
* `+ static invalidPrerequisites(reasons: string[]): AcademicCatalogDomainError`
Cria erro `422` (`ACADEMIC_CATALOG_INVALID_PREREQUISITES`) quando a definição de pré-requisitos referencia disciplina inexistente no curso, possui ordem (`sortKey`) posterior à disciplina dependente ou forma ciclo de dependência.
* `+ static subjectInUse(subjectId: string, reasons: string[]): AcademicCatalogDomainError`
Cria erro `422` (`ACADEMIC_CATALOG_SUBJECT_IN_USE`) quando a remoção ou alteração da disciplina (`subjectId`) é bloqueada por ser pré-requisito de outra disciplina ou por possuir aulas/matrículas ativas vinculadas.
* `+ static classroomTransitionBlocked(reason: string): AcademicCatalogDomainError`
Cria erro `422` (`ACADEMIC_CATALOG_CLASSROOM_TRANSITION_BLOCKED`) quando a transição da turma é impedida por regra de negócio (como iniciar turma sem docente atribuído nas ofertas, encerrar com aulas/matrículas pendentes ou cancelar com matrículas ativas).

### 4.6.32 AcademicCatalogQueryFacade `«Facade»`

Facade **interna** de leitura do contexto *Academic Catalog*: só os services do próprio contexto a usam (não é costura entre contextos e não tem *stub*).

#### Atributos

* `- courseRepository: CourseRepository`
Repositório interno de cursos (`Course`).
* `- classroomGroupRepository: ClassroomGroupRepository`
Repositório interno de turmas (`ClassroomGroup`).

#### Métodos

* `+ findCourseByIdempotencyKey(input: FindCatalogItemByIdempotencyKeyInput): Promise<CourseProps | null>`
Replay do `CreateCourseService`.
* `+ findClassroomGroupByIdempotencyKey(input: FindCatalogItemByIdempotencyKeyInput): Promise<ClassroomGroupProps | null>`
Replay do `CreateClassroomGroupService`.
* `+ checkCourseNameAvailability(input: CheckCourseNameAvailabilityInput): Promise<CheckCourseNameAvailabilityOutput>`
Verifica se o `name` (comparação sem diferenciar maiúsculas) já é usado por outro curso `ACTIVE`. Usado no `CreateCourseService` e no `UpdateCourseDetailsService`.
* `+ findCourseById(input: FindCourseByIdInput): Promise<CourseProps | null>`
Retorna o curso (existência e status `ACTIVE`) no `CreateClassroomGroupService`.
* `+ findClassroomGroupById(input: FindClassroomGroupByIdInput): Promise<ClassroomGroupProps | null>`
Retorna a turma com ofertas e saldo de vagas no `GetClassroomGroupService`.
* `+ findScheduleConflicts(input: FindCatalogScheduleConflictsInput): Promise<FindCatalogScheduleConflictsOutput>`
Detecta choque de `scheduleSlot` na própria turma e choque do docente em outras turmas do mesmo `academicTerm`. Usado no `OfferClassroomSubjectService` e no `AssignClassroomTeacherService`.

#### FindCatalogItemByIdempotencyKeyInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CheckCourseNameAvailabilityInput `«DTO»`

* `+ name: string`
Nome a verificar.
* `+ excludeCourseId?: string | null`
Curso a ignorar (o próprio curso, na edição).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CheckCourseNameAvailabilityOutput `«DTO»`

* `+ isAvailable: boolean`
`true` quando nenhum outro curso `ACTIVE` usa o nome.
* `+ existingCourseId: string | null`
Curso que já usa o nome, quando `isAvailable` for `false`.

#### FindCourseByIdInput `«DTO»`

* `+ courseId: string`
Curso procurado.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### FindClassroomGroupByIdInput `«DTO»`

* `+ classroomGroupId: string`
Turma procurada.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### FindCatalogScheduleConflictsInput `«DTO»`

* `+ classroomGroupId: string`
Turma onde a oferta será criada ou alterada.
* `+ academicTerm: string`
Período acadêmico da turma.
* `+ scheduleSlot: string`
Horário pretendido.
* `+ teacherId?: string | null`
Docente a verificar em outras turmas do período (quando informado).
* `+ excludeSubjectId?: string | null`
Oferta a ignorar na própria turma (a disciplina sendo alterada).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### FindCatalogScheduleConflictsOutput `«DTO»`

* `+ hasClassroomSlotConflict: boolean`
`true` quando outra oferta da turma usa o mesmo `scheduleSlot`.
* `+ teacherConflictClassroomGroupIds: string[]`
Outras turmas do período onde o docente já ocupa o `scheduleSlot`.

## 4.7 Bounded Context: Reports
Contexto delimitado responsável pela solicitação, processamento assíncrono, rastreamento de status e disponibilização de todos os relatórios gerenciais e acadêmicos do sistema em formatos CSV ou PDF.

### 4.7.1 Report `«Aggregate Root»`
#### Atributos
* `- props: ReportProps`  
  Informações necessárias para compor uma solicitação e o ciclo de processamento de um relatório.

#### Métodos
* `+ static create(input: CreateReportInput): Report`  
  Cria uma nova solicitação de relatório com status inicial `PENDING`, identificador `UUIDv7` e parâmetros de filtragem definidos.
* `+ static with(input: ReportProps): Report`  
  Reidrata os dados atuais do relatório a partir do banco de dados, caso a entidade já exista.
* `+ startProcessing(): void`  
  Altera o status do relatório de `PENDING` para `PROCESSING`, registrando o início da execução pelo *worker* em segundo plano (`startedAt`).
* `+ complete(fileUrl: string, fileSizeBytes: int): void`  
  Finaliza o processamento com sucesso (`COMPLETED`), armazenando a URL/caminho do arquivo gerado no *storage*, seu tamanho e o timestamp de conclusão (`completedAt`).
* `+ fail(errorMessage: string): void`  
  Encerra o processamento com erro (`FAILED`), registrando a mensagem de falha para diagnóstico ou nova tentativa (`errorMessage`).
* `+ expire(): void`  
  Marca o arquivo do relatório como expirado (`EXPIRED`) após o término do prazo de retenção no *storage*, removendo a disponibilidade de download.
* `+ isReadyForDownload(): boolean`  
  Verifica se o relatório possui status `COMPLETED` e se o arquivo ainda está dentro do prazo de validade (`expiresAt`).
* `+ get reportId(): string`  
  Retorna o identificador único do relatório (`UUIDv7`).
* `+ get requestedById(): string`  
  Retorna o identificador do membro (`Member`) que solicitou a geração do relatório.
* `+ get type(): ReportType`  
  Retorna o tipo/modelo do relatório solicitado (ex.: diário de classe, boletim, lista de matrículas).
* `+ get format(): ReportFormat`  
  Retorna o formato de saída do arquivo (`CSV` ou `PDF`).
* `+ get parameters(): Record<string, any>`  
  Retorna o mapa de filtros aplicados na geração do relatório (ex.: `classroomGroupId`, `academicTerm`, `startDate`, `endDate`).
* `+ get status(): ReportStatus`  
  Retorna o estado atual do processamento do relatório (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED` ou `EXPIRED`).
* `+ get fileUrl(): string | null`  
  Retorna a URL assinada ou caminho de armazenamento do arquivo gerado quando `COMPLETED`.
* `+ get fileSizeBytes(): int | null`  
  Retorna o tamanho em bytes do arquivo gerado, quando aplicável.
* `+ get errorMessage(): string | null`  
  Retorna a descrição técnica ou de negócio do erro caso o processamento tenha falhado (`FAILED`).
* `+ get startedAt(): datetime | null`  
  Retorna a data e a hora em que o processamento foi iniciado.
* `+ get completedAt(): datetime | null`  
  Retorna a data e a hora em que o relatório foi concluído ou falhou.
* `+ get expiresAt(): datetime | null`  
  Retorna a data e a hora limite em que o arquivo permanecerá disponível para download.
* `+ get createdAt(): datetime`  
  Retorna a data e a hora em que a solicitação do relatório foi criada.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização no registro do relatório.
* `+ get progress(): int`  
  Retorna o progresso atual para completude do relatório.
* `+ get lastProcessedCursor(): int`  
  Retorna o último ponteiro de processamento para retomar do ponto de parada/interrupção em caso de falhas.
* `+ toSnapshot(): ReportProps`  
  Retorna uma cópia imutável dos dados atuais do relatório para persistência.

### 4.7.2 ReportProps `«Snapshot»`
#### Atributos
* `+ reportId: string`  
  Identificador único do relatório (`UUIDv7`).
* `+ requestedById: string`  
  Referência ao `Member` do Bounded Context de *People Management* que requisitou o relatório.
* `+ type: ReportType`  
  Categoria do relatório solicitado (`ATTENDANCE_SHEET`, `ENROLLMENT_LIST`, `LESSON_LOG`, `CLASSROOM_OCCUPANCY`).
* `+ format: ReportFormat`  
  Formato de exportação escolhido (`CSV`, `PDF`).
* `+ parameters: Record<string, any>`  
  Estrutura JSON/chave-valor contendo os filtros da consulta (ex.: `{ "classroomGroupId": "...", "academicTerm": "2026.1" }`).
* `+ status: ReportStatus`  
  Estado atual do ciclo de vida do relatório (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `EXPIRED`).
* `+ fileUrl: string | null`  
  Endereço/chave do arquivo no serviço de armazenamento (S3, GCS, armazenamento local) após conclusão.
* `+ fileSizeBytes: int | null`  
  Tamanho do arquivo gerado em bytes.
* `+ errorMessage: string | null`  
  Motivo da falha caso o status seja `FAILED`.
* `+ startedAt: datetime | null`  
  Data e hora de início do processamento pelo *worker*.
* `+ completedAt: datetime | null`  
  Data e hora de finalização do processamento.
* `+ expiresAt: datetime | null`  
  Data e hora de expiração do arquivo para limpeza automática (*TTL*).
* `+ createdAt: datetime`  
  Data e hora de criação da solicitação.
* `+ updatedAt: datetime`  
  Data e hora da última atualização do relatório.
* `+ progress: int`  
  Progresso para completar o relatório.
* `+ lastProcessedCursor: int`  
  Último ponteiro para retomar o processamento em caso de falhas.

### 4.7.3 CreateReportInput `«DTO»`
#### Atributos
* `+ requestedById: string`  
  Identificador do `Member` solicitante.
* `+ type: ReportType`  
  Tipo do relatório desejado.
* `+ format: ReportFormat`  
  Formato de saída (`CSV` ou `PDF`).
* `+ parameters: Record<string, any>`  
  Filtros específicos necessários para montar os dados do relatório.

### 4.7.4 ReportStatus `«Enum»`
#### Valores
* `PENDING`  
  Solicitação registrada e enfileirada, aguardando disponibilidade de um *worker* para iniciar a geração.
* `PROCESSING`  
  Relatório em fase de coleta de dados, formatação e renderização do arquivo CSV ou PDF.
* `COMPLETED`  
  Arquivo gerado com sucesso, salvo no *storage* e pronto para download pelo solicitante.
* `FAILED`  
  Falha durante a extração de dados ou geração do arquivo; detalhes registrados em `errorMessage`.
* `EXPIRED`  
  Arquivo removido do *storage* após o vencimento do período de retenção (`expiresAt`).

### 4.7.5 ReportFormat `«Enum»`
#### Valores
* `CSV`  
  Arquivo tabular separado por vírgulas/ponto-e-vírgula, voltado para exportação de dados e planilhas.
* `PDF`  
  Documento formatado e paginado, voltado para impressão, assinaturas e emissão formal.

### 4.7.6 ReportType `«Enum»`
#### Valores
* `ATTENDANCE_SHEET`  
  Diário de frequência por turma, disciplina e período.
* `ENROLLMENT_LIST`  
  Relação de alunos matriculados por curso, turma ou status de matrícula.
* `LESSON_LOG`  
  Relatório de aulas ministradas, conteúdos programáticos e carga horária cumprida.
* `CLASSROOM_OCCUPANCY`  
  Relatório gerencial de capacidade, vagas ocupadas e ociosidade das turmas.

### 4.7.7 ReportEvent `«Domain Event»`
#### Eventos Emitidos
* `ReportRequested` — Disparado na criação do relatório (`PENDING`), acionando a fila de processamento assíncrono.
* `ReportProcessingStarted` — Disparado quando o *worker* inicia a geração (`PROCESSING`).
* `ReportCompleted` — Disparado na conclusão com sucesso (`COMPLETED`), contendo `reportId`, `requestedById` e `fileUrl` (pode ser consumido pelo contexto de notificações para avisar o usuário).
* `ReportFailed` — Disparado em caso de erro (`FAILED`), contendo `errorMessage` para alerta ou retentativa.

### 4.7.8 RequestReportService `«Application Service»`

#### Atributos

* `- peopleManagementFacade: PeopleManagementFacade`
Contrato para validar se `requestedById` referencia um `Member` `ACTIVE` com perfil compatível com o `ReportType`.
* `- academicCatalogFacade: AcademicCatalogFacade`
Contrato para validar escopo/ownership de turmas e disciplinas quando solicitado por `TEACHER`.
* `- reportsQueryFacade: ReportsQueryFacade`
Contrato interno/de leitura para verificar idempotência (`X-Idempotency-Key`) e estimar o volume de registros (< 1.000 ou ≥ 1.000 linhas).
* `- reportRendererFacade: ReportRendererFacade`
Contrato para renderização imediata (CSV/PDF) em execuções síncronas (< 1.000 linhas).

#### Métodos

* `+ execute(input: RequestReportInput): Promise<RequestReportOutput>`
Valida idempotência, solicitante, tipo/formato, filtros e ownership, criando o `Report` (`PENDING`) e executando de forma síncrona (< 1.000 linhas) ou enfileirando para processamento assíncrono (≥ 1.000 linhas).

#### RequestReportInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ requestedById: string`
Identificador do `Member` solicitante.
* `+ type: ReportType`
Tipo do relatório (`ATTENDANCE_SHEET`, `ENROLLMENT_LIST`, `LESSON_LOG`, `CLASSROOM_OCCUPANCY`).
* `+ format: ReportFormat`
Formato de saída (`CSV` ou `PDF`).
* `+ parameters: Record<string, any>`
Filtros obrigatórios e opcionais do relatório.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`ADMINISTRATIVE_STAFF`, `COORDINATOR` ou `TEACHER`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### RequestReportOutput `«DTO»`

* `+ reportId: string`
Identificador (`UUIDv7`) do relatório criado ou já existente para a `idempotencyKey`.
* `+ status: ReportStatus`
Estado resultante do relatório (`PENDING`, `PROCESSING` ou `COMPLETED`).
* `+ executionMode: 'SYNC' | 'ASYNC'`
Indica se o relatório foi entregue imediatamente (`SYNC` < 1.000 linhas) ou enfileirado (`ASYNC` ≥ 1.000 linhas).
* `+ inlineContent?: { fileName: string; mimeType: string; content: string | Uint8Array }`
Conteúdo renderizado quando executado de forma síncrona (< 1.000 linhas).



### 4.7.9 ProcessReportJobService `«Application Service»`

#### Atributos

* `- reportsDataExtractorFacade: ReportsDataExtractorFacade`
Contrato para extrair dados paginados em lotes de 250 registros a partir do cursor/checkpoint.
* `- reportRendererFacade: ReportRendererFacade`
Contrato para renderizar/acumular o arquivo CSV ou PDF por lote.
* `- storageFacade: ObjectStorageFacade`
Contrato para enviar o arquivo CSV/PDF concluído ao Amazon S3.

#### Métodos

* `+ execute(input: ProcessReportJobInput): Promise<ProcessReportJobOutput>`
Inicia ou retoma o processamento de um `Report` em `PENDING`/`PROCESSING` em lotes de 250 registros com checkpoints, enviando o arquivo ao S3 e concluindo (`COMPLETED`) ou registrando falha (`FAILED`).
Fluxo de cada lote: `extractBatch` → `ObjectStorageFacade.putObject` em `reports/<reportId>/batches/<offset>.json` → salva `lastProcessedCursor`/`progress`. Ao fim: lê os lotes (`getObject`), chama `ReportRendererFacade.render`, envia o arquivo final para `reports/<reportId>/<fileName>` (`putObject`) e apaga os lotes (`deleteObject`). Assim a retomada após falha não perde nem duplica linhas (IT-REP-02).

#### ProcessReportJobInput `«DTO»`

* `+ reportId: string`
Identificador do `Report` capturado na fila.
* `+ batchSize: number`
Tamanho do lote de extração (padrão `250` registros).
* `+ correlationId: string`
Identificador de correlação do processamento.

#### ProcessReportJobOutput `«DTO»`

* `+ reportId: string`
Identificador do relatório processado.
* `+ status: ReportStatus`
Estado final do lote/job (`COMPLETED` ou `FAILED`).
* `+ processedRows: number`
Quantidade total de linhas processadas até o momento.
* `+ lastProcessedCursor: string | null`
Último cursor de checkpoint salvo.



### 4.7.10 CompleteOrFailReportService `«Application Service»`

#### Atributos

* `- storageFacade: ObjectStorageFacade`
Contrato para verificar/confirmar o envio do arquivo CSV ou PDF ao Amazon S3 na conclusão.

#### Métodos

* `+ execute(input: CompleteOrFailReportInput): Promise<CompleteOrFailReportOutput>`
Valida estado `PROCESSING` e conclui (`COMPLETED` com `fileUrl`, `fileSizeBytes`, `completedAt` e `expiresAt`) ou encerra com erro (`FAILED` com `errorMessage` e `completedAt`).

#### CompleteOrFailReportInput `«DTO»`

* `+ reportId: string`
Identificador do relatório em processamento.
* `+ outcome: 'COMPLETED' | 'FAILED'`
Resultado final da geração do relatório.
* `+ fileUrl?: string | null`
Endereço/chave do arquivo no Amazon S3 quando `outcome === 'COMPLETED'`.
* `+ fileSizeBytes?: int | null`
Tamanho em bytes do arquivo gerado quando `outcome === 'COMPLETED'`.
* `+ expiresAt?: datetime | null`
Data e hora limite de retenção/disponibilidade do arquivo quando `outcome === 'COMPLETED'`.
* `+ errorMessage?: string | null`
Descrição diagnóstica da falha quando `outcome === 'FAILED'`.
* `+ correlationId: string`
Identificador de correlação do processamento.

#### CompleteOrFailReportOutput `«DTO»`

* `+ reportId: string`
Identificador do relatório atualizado.
* `+ status: ReportStatus`
Estado final resultante (`COMPLETED` ou `FAILED`).
* `+ completedAt: datetime`
Data e hora de conclusão ou falha.



### 4.7.11 DownloadReportService `«Application Service»`

#### Atributos

* `- storageFacade: ObjectStorageFacade`
Contrato para gerar URL pré-assinada (*Presigned URL*) temporária do Amazon S3.

#### Métodos

* `+ execute(input: DownloadReportInput): Promise<DownloadReportOutput>`
Valida permissão (solicitante ou `COORDINATOR`), status `COMPLETED` e validade (`isReadyForDownload() === true`), retornando uma URL pré-assinada do S3.

#### DownloadReportInput `«DTO»`

* `+ reportId: string`
Identificador do relatório solicitado.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`COORDINATOR` ou solicitante).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### DownloadReportOutput `«DTO»`

* `+ reportId: string`
Identificador do relatório.
* `+ downloadUrl: string`
URL pré-assinada temporária do Amazon S3 para download direto.
* `+ expiresAt: datetime`
Data e hora limite de expiração do arquivo/acesso.



### 4.7.12 ExpireReportService `«Application Service»`

#### Atributos

* `- storageFacade: ObjectStorageFacade`
Contrato para remover o objeto físico do bucket no Amazon S3.

#### Métodos

* `+ execute(input: ExpireReportInput): Promise<ExpireReportOutput>`
Verifica relatório `COMPLETED` com `expiresAt` ultrapassado, remove o objeto no S3 e transita o relatório para `EXPIRED` com `fileUrl = null`.

#### ExpireReportInput `«DTO»`

* `+ reportId: string`
Identificador do relatório vencido.
* `+ referenceDate: datetime`
Data e hora correntes da rotina noturna de limpeza.
* `+ correlationId: string`
Identificador de correlação da execução.

#### ExpireReportOutput `«DTO»`

* `+ reportId: string`
Identificador do relatório expirado.
* `+ status: ReportStatus`
Estado final do relatório (`EXPIRED`).

### 4.7.13 ReportRepository `«Repository Interface»`

#### Métodos

* `+ findById(reportId: string): Promise<Report | null>`
Busca um relatório pelo identificador único (`UUIDv7`) e reidrata o agregado via `Report.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Report | null>`
Busca uma solicitação de relatório previamente criada para a chave idempotente (`X-Idempotency-Key`) evitando reenfileiramento em retentativas.
* `+ claimNextPendingJob(workerId: string): Promise<Report | null>`
Captura de forma exclusiva o próximo job elegível (`PENDING` ou `PROCESSING` recuperável) no PostgreSQL via `SELECT ... FOR UPDATE SKIP LOCKED` e o marca como `PROCESSING`.
* `+ updateCheckpoint(reportId: string, lastProcessedCursor: string | null, processedRows: number): Promise<void>`
Persiste o progresso e o cursor do último lote de 250 registros processado no PostgreSQL para retomada segura em caso de falha/reinício.
* `+ findExpiredCompletedReports(referenceDate: datetime, limit: number): Promise<Report[]>`
Lista relatórios com status `COMPLETED` cujo `expiresAt` já foi ultrapassado em relação a `referenceDate` para a rotina noturna às 02h00.
* `+ findPage(criteria: ReportPageCriteria): Promise<ReportPage>`
Página de relatórios filtrada por solicitante (`requestedById`, ausente = todos), `status`, `type` e `format`, ordenada por `createdAt` decrescente com `reportId` decrescente como desempate, com o `total` filtrado (ADR-020).
* `+ create(report: Report, idempotencyKey: string, auditMetadata: ReportAuditMetadata): Promise<Report>`
Persiste a solicitação inicial do relatório (`toSnapshot()`, status `PENDING`) com `idempotencyKey` única e registra o evento de auditoria.
* `+ save(report: Report, auditMetadata?: ReportAuditMetadata): Promise<void>`
Persiste transições de estado (`PROCESSING`, `COMPLETED`, `FAILED`, `EXPIRED`), metadados de arquivo/erro e grava a trilha de auditoria quando informado.

### 4.7.14 DrizzleORMReportRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(reportId: string): Promise<Report | null>`
Consulta a tabela `report_jobs` pelo `report_id` e reidrata via `Report.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Report | null>`
Consulta a coluna `idempotency_key` única em `report_jobs` e reidrata via `Report.with(snapshot)` se já existir.
* `+ claimNextPendingJob(workerId: string): Promise<Report | null>`
Executa transação com `SELECT ... FOR UPDATE SKIP LOCKED` em `report_jobs` para `status = 'PENDING'` (ou `PROCESSING` órfão/recuperável), atualiza `status = 'PROCESSING'` e `started_at`, e reidrata via `Report.with(snapshot)`.
* `+ updateCheckpoint(reportId: string, lastProcessedCursor: string | null, processedRows: number): Promise<void>`
Atualiza `last_processed_cursor`, `processed_rows` e `updated_at` em `report_jobs` após cada lote de 250 registros.
* `+ findExpiredCompletedReports(referenceDate: datetime, limit: number): Promise<Report[]>`
Consulta `report_jobs` com `status = 'COMPLETED'` e `expires_at <= referenceDate` limitado por `limit`, reidratando via `Report.with(snapshot)`.
* `+ findPage(criteria: ReportPageCriteria): Promise<ReportPage>`
Consulta `report_jobs` com os filtros recebidos usando `idx_report_jobs_requested_by` (com solicitante) ou `idx_report_jobs_created_at` (sem solicitante), mais um `COUNT(*)` com os mesmos filtros para o `total`.
* `+ create(report: Report, idempotencyKey: string, auditMetadata: ReportAuditMetadata): Promise<Report>`
Insere o snapshot do relatório (`report.toSnapshot()`) em `report_jobs` (tratando violação `23505` de `idempotency_key` retornando o registro existente) e registra o evento de auditoria.
* `+ save(report: Report, auditMetadata?: ReportAuditMetadata): Promise<void>`
Atualiza os campos da tabela `report_jobs` via `report.toSnapshot()` (incluindo `file_url = null` quando `EXPIRED`) e grava o registro imutável na trilha de auditoria quando `auditMetadata` é informado.

### 4.7.15 ReportsDomainError `«DomainError»`

#### Atributos

* `+ readonly context: string`
Identificador do Bounded Context de origem do erro (`'Reports'`).
* `+ readonly code: string`
Código padronizado e legível por máquina que identifica a falha de domínio de geração, processamento, download ou expiração de relatório (ex.: `'REPORT_NOT_FOUND'`, `'REPORT_NOT_READY_FOR_DOWNLOAD'`).
* `+ readonly title: string`
Título curto e padronizado do erro para composição da resposta HTTP de erro.
* `+ readonly statusCode: number`
Código de status HTTP associado ao erro de domínio (`404`, `409`, `410` ou `422`), resolvido a partir da classificação do erro.

#### Métodos

* `+ static notFound(reportId: string): ReportsDomainError`
Cria erro `404` (`REPORT_NOT_FOUND`) quando a solicitação ou registro de relatório (`reportId`) não é encontrado no repositório de *Reports*.
* `+ static reportNotReadyForDownload(reportId: string, status: string): ReportsDomainError`
Cria erro `409` (`REPORT_NOT_READY_FOR_DOWNLOAD`) quando o download do relatório (`reportId`) é solicitado enquanto o arquivo ainda está pendente (`PENDING`), em processamento (`PROCESSING`) ou falhou (`FAILED`).
* `+ static invalidReportTransition(currentStatus: string, targetStatus: string): ReportsDomainError`
Cria erro `409` (`REPORT_INVALID_REPORT_TRANSITION`) quando a transição de estado do relatório viola a máquina de estados ou tenta alterar um relatório em estado terminal/incompatível.
* `+ static reportExpired(reportId: string): ReportsDomainError`
Cria erro `410` (`REPORT_EXPIRED`) quando o arquivo do relatório (`reportId`) já ultrapassou o prazo de retenção (`expiresAt`) e foi expirado/removido do armazenamento (`EXPIRED`).
* `+ static invalidReportParameters(reasons: string[]): ReportsDomainError`
Cria erro `422` (`REPORT_INVALID_REPORT_PARAMETERS`) quando os parâmetros ou filtros informados são inválidos, inconsistentes ou insuficientes para o tipo e formato de relatório solicitado.

---
### 4.7.16 ReportsQueryFacade `«Facade»`

Facade **interna** de leitura do contexto *Reports*: só os services do próprio contexto a usam (não é costura entre contextos e não tem *stub*).

#### Atributos

* `- reportRepository: ReportRepository`
Repositório interno de relatórios (`Report`).
* `- reportsDataExtractorFacade: ReportsDataExtractorFacade`
Extrator usado para contar as linhas do relatório.

#### Métodos

* `+ findReportByIdempotencyKey(input: FindReportByIdempotencyKeyInput): Promise<ReportProps | null>`
Replay do `RequestReportService`.
* `+ estimateReportSize(input: EstimateReportSizeInput): Promise<EstimateReportSizeOutput>`
Conta as linhas do relatório (via `ReportsDataExtractorFacade.countRows`) e decide o modo de execução: `SYNC` abaixo de 1.000 linhas, `ASYNC` a partir de 1.000 (ADR-005).

#### FindReportByIdempotencyKeyInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### EstimateReportSizeInput `«DTO»`

* `+ type: ReportType`
Tipo do relatório.
* `+ parameters: Record<string, any>`
Filtros já validados do relatório.
* `+ requestedById: string`
`Member` solicitante.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### EstimateReportSizeOutput `«DTO»`

* `+ totalRows: number`
Linhas que o relatório terá.
* `+ executionMode: 'SYNC' | 'ASYNC'`
Modo de execução resultante.

### 4.7.17 ReportsDataExtractorFacade `«Facade»`

Facade **interna** do contexto *Reports* que concentra a leitura de dados dos outros contextos. É o único ponto de *Reports* que chama Facades de outros contextos para montar linhas.

#### Atributos

* `- enrollmentsFacade: EnrollmentsFacade`
Fonte de `ENROLLMENT_LIST` (`getEnrollmentSnapshotsForReport`).
* `- lessonsFacade: LessonsFacade`
Fonte de `LESSON_LOG` e das aulas de `ATTENDANCE_SHEET` (`getLessonsForReport`).
* `- attendanceTrackingFacade: AttendanceTrackingFacade`
Fonte das linhas de `ATTENDANCE_SHEET` (`getAttendanceRecordsForReport`).
* `- academicCatalogFacade: AcademicCatalogFacade`
Fonte de `CLASSROOM_OCCUPANCY` (`getClassroomOccupancyForReport`).
* `- peopleManagementFacade: PeopleManagementFacade`
Dados cadastrais (mascarados por LGPD) dos alunos e docentes das linhas (`getMembersForReport`).

#### Métodos

* `+ countRows(input: CountReportRowsInput): Promise<CountReportRowsOutput>`
Conta as linhas do relatório usando o `totalCount` da fonte do tipo.
* `+ extractBatch(input: ExtractReportBatchInput): Promise<ExtractReportBatchOutput>`
Extrai um lote de até 250 linhas já achatadas (colunas fixas por `ReportType`) a partir do `offset`.

#### CountReportRowsInput `«DTO»`

* `+ type: ReportType`
Tipo do relatório.
* `+ parameters: Record<string, any>`
Filtros do relatório.
* `+ requestedById: string`
`Member` solicitante (repassado como `requestedByMemberId` ao *People Management*).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CountReportRowsOutput `«DTO»`

* `+ totalRows: number`
Total de linhas.

#### ExtractReportBatchInput `«DTO»`

* `+ type: ReportType`
Tipo do relatório.
* `+ parameters: Record<string, any>`
Filtros do relatório.
* `+ requestedById: string`
`Member` solicitante.
* `+ offset: number`
Posição inicial do lote (`0` no primeiro lote; o *worker* usa o `lastProcessedCursor` do `Report`).
* `+ limit: number`
Tamanho do lote, entre `1` e `250` (ADR-006).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ExtractReportBatchOutput `«DTO»`

* `+ columns: string[]`
Nomes das colunas, fixos por `ReportType`.
* `+ rows: Array<Record<string, string | number | boolean | null>>`
Linhas do lote, uma chave por coluna.
* `+ nextOffset: number | null`
Próximo `offset`, ou `null` quando não há mais linhas.
* `+ totalRows: number`
Total de linhas do relatório.

### 4.7.18 ReportRendererFacade `«Facade»`

Facade **interna** do contexto *Reports* que transforma linhas em arquivo. Não acessa banco nem rede.

#### Métodos

* `+ render(input: RenderReportInput): Promise<RenderedReport>`
Gera o arquivo completo em `CSV` (UTF-8 com BOM, separador `;`, cabeçalho com `columns`) ou `PDF` (tabela paginada com título, filtros e `generatedAt`). Usado direto no modo `SYNC` e no fim do `ProcessReportJobService` no modo `ASYNC`.

#### RenderReportInput `«DTO»`

* `+ reportId: string`
Relatório sendo gerado.
* `+ type: ReportType`
Tipo do relatório (define o título).
* `+ format: ReportFormat`
`CSV` ou `PDF`.
* `+ columns: string[]`
Colunas, na ordem de saída.
* `+ rows: Array<Record<string, string | number | boolean | null>>`
Todas as linhas do relatório.
* `+ generatedAt: datetime`
Momento da geração (UTC).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### RenderedReport `«DTO»`

* `+ fileName: string`
Nome do arquivo (`<type>-<reportId>.csv` ou `.pdf`).
* `+ mimeType: string`
`text/csv` ou `application/pdf`.
* `+ content: Uint8Array`
Conteúdo binário.
* `+ sizeBytes: number`
Tamanho em bytes.

### 4.7.19 ListReportsService `«Application Service»`

#### Atributos

* `- reportRepository: ReportRepository`
Repositório interno de relatórios.

#### Métodos

* `+ execute(input: ListReportsInput): Promise<ListReportsOutput>`
Lista os relatórios visíveis ao ator (`GET /api/v1/reports`). `COORDINATOR` vê todos; `ADMINISTRATIVE_STAFF` e `TEACHER` veem só os que solicitaram (`requestedById = actorMemberId`); ator sem `memberId` recebe página vazia (`total = 0`); `STUDENT` recebe `403 FORBIDDEN`. Mesma regra de acesso de `GET /api/v1/reports/:reportId`. Não gera URL de download: o arquivo continua saindo só por `DownloadReportService`.

#### ReportPageCriteria `«DTO»`

* `+ page: number` (a partir de 1), `+ limit: number` (1 a 100), `+ requestedById?: string`, `+ status?: ReportStatus`, `+ type?: ReportType`, `+ format?: ReportFormat`

#### ReportPage `«DTO»`

* `+ items: ReportSummary[]`: `reportId`, `type`, `format`, `status`, `progressPercentage`, `parameters`, `fileSizeBytes`, `errorMessage`, `requestedById`, `createdAt`, `completedAt`, `expiresAt` (sem `fileUrl` nem `lastProcessedCursor`).
* `+ total: number`: total de relatórios que atendem aos filtros, independente da página.

#### ListReportsInput `«DTO»`

* `+ page: number`, `+ limit: number`, `+ status?: ReportStatus`, `+ type?: ReportType`, `+ format?: ReportFormat`
* `+ actorUserId: string`, `+ actorMemberId: string | null`, `+ actorRole: UserRole`, `+ correlationId: string`

#### ListReportsOutput `«DTO»`

* `+ items: ReportSummary[]`, `+ page: number`, `+ limit: number`, `+ total: number`

## 4.8 Infraestrutura Compartilhada

Portas técnicas usadas por mais de um contexto. Não pertencem a nenhum *Bounded Context*; no código ficam em `src/shared/storage/` (ADR-024 e ADR-025).

**Ambientes do Object Storage (ADR-026).** O código fala só a API S3 (AWS SDK v3); o ambiente muda apenas a configuração.

| Ambiente | Serviço | Endpoint | CORS do bucket |
| :--- | :--- | :--- | :--- |
| Desenvolvimento | MinIO do `docker-compose.yaml` na raiz do repositório `singular` (container `singular-minio`, API na porta `9000`, console na `9001`) | `http://localhost:9000`, com `S3_FORCE_PATH_STYLE=true` | `MINIO_API_CORS_ALLOW_ORIGIN` igual ao `CORS_ORIGINS` do backend (`http://localhost:5173`) |
| Testes de integração | O mesmo MinIO de desenvolvimento, com bucket próprio de teste (`S3_TEST_BUCKET`) | `http://localhost:9000` | Não se aplica (o teste chama o S3 pelo SDK, sem navegador) |
| Produção | Amazon S3 | Padrão da AWS (`S3_ENDPOINT` vazio) | Regra do bucket: só *POST*, só a origem do frontend |

Variáveis do `core` (`.env.example`): `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_TEST_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` e `S3_FORCE_PATH_STYLE`. Em desenvolvimento, as credenciais são as de `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` do `docker-compose.yaml`, e o bucket é criado uma vez (console em `http://localhost:9001` ou `mc mb`). Credenciais reais de produção nunca vão para o repositório.

**CORS do bucket.** O navegador só chama o bucket para enviar o arquivo com o formulário pré-assinado, então a regra libera apenas isso:

```json
[
  {
    "AllowedOrigins": ["<origem do frontend, a mesma de CORS_ORIGINS>"],
    "AllowedMethods": ["POST"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

Sem `GET`, `PUT` nem `DELETE` para o navegador: o download usa URL pré-assinada aberta por navegação (sem CORS) e a remoção é feita só pelo backend. O MinIO comunitário não aceita CORS por bucket (`PutBucketCors`); nele vale a configuração global `MINIO_API_CORS_ALLOW_ORIGIN`, que restringe a origem mas não o método. Por isso a restrição a *POST* é garantida no S3 de produção, e em desenvolvimento a segurança continua vindo da política assinada do formulário (chave, tipo, tamanho e validade).

### 4.8.1 ObjectStorageFacade `«Facade»`

Porta para o *Object Storage* (Amazon S3). Chaves de objeto: arquivos enviados por usuários usam `files/<fileId>` (o `fileId` é o `UUID` guardado em `lessons.file_ids` e `absence_justifications.file_id`); relatórios usam `reports/<reportId>/...` (o `Report.fileUrl` guarda a chave, não uma URL). Falha ou indisponibilidade do S3 lança `DependencyUnavailableError` (`503 SERVICE_UNAVAILABLE`); estouro de tempo lança `DependencyTimeoutError` (`504 GATEWAY_TIMEOUT`).

#### Atributos

* `- s3Client: S3Client`
Cliente do AWS SDK v3.
* `- bucketName: string`
Bucket configurado por ambiente (`S3_BUCKET`; MinIO em desenvolvimento, Amazon S3 em produção, Seção 4.8).

#### Métodos

* `+ createUploadForm(input: CreateUploadFormInput): Promise<CreateUploadFormOutput>`
Gera um formulário pré-assinado de *POST* do S3 para o frontend enviar o arquivo **direto** ao bucket, sem passar pelo backend. A política assinada fixa a chave, o `Content-Type` e a faixa de tamanho (`content-length-range`), então o S3 recusa arquivo maior ou de outro tipo.
* `+ getObjectMetadata(input: GetObjectMetadataInput): Promise<ObjectMetadata | null>`
Retorna os metadados do objeto, ou `null` se não existir. Os limites de tamanho e extensão são validados por quem chama.
* `+ putObject(input: PutObjectInput): Promise<PutObjectOutput>`
Grava (ou sobrescreve) o objeto.
* `+ getObject(input: GetObjectInput): Promise<GetObjectOutput | null>`
Lê o conteúdo do objeto, ou `null` se não existir.
* `+ createDownloadUrl(input: CreateDownloadUrlInput): Promise<CreateDownloadUrlOutput>`
Gera uma URL pré-assinada de leitura. A URL nunca é registrada em log (IT-SEC-03).
* `+ deleteObject(input: DeleteObjectInput): Promise<DeleteObjectOutput>`
Apaga o objeto; apagar objeto inexistente não é erro (`deleted: false`).

#### CreateUploadFormInput `«DTO»`

* `+ objectKey: string`
Chave do objeto (`files/<fileId>`).
* `+ contentType: string`
Tipo MIME exigido no envio.
* `+ maxSizeBytes: number`
Tamanho máximo aceito pelo S3 (limite superior do `content-length-range`; o inferior é `1`).
* `+ originalFileName: string`
Nome original, gravado em `x-amz-meta-original-file-name`.
* `+ expiresInSeconds: number`
Validade do formulário (`900` para reservas de upload).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CreateUploadFormOutput `«DTO»`

* `+ url: string`
Endereço do bucket para o *POST* `multipart/form-data`.
* `+ fields: Record<string, string>`
Campos que o frontend envia antes do arquivo (chave, política, assinatura, `Content-Type`).
* `+ expiresAt: datetime`
Fim da validade do formulário (UTC).

#### GetObjectMetadataInput `«DTO»`

* `+ objectKey: string`
Chave do objeto.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ObjectMetadata `«DTO»`

* `+ objectKey: string`
Chave do objeto.
* `+ sizeBytes: number`
Tamanho em bytes.
* `+ contentType: string`
Tipo MIME gravado no objeto.
* `+ originalFileName: string | null`
Nome original do arquivo, quando gravado nos metadados.
* `+ lastModifiedAt: datetime`
Última gravação (UTC).

#### PutObjectInput `«DTO»`

* `+ objectKey: string`
Chave do objeto.
* `+ content: Uint8Array`
Conteúdo.
* `+ contentType: string`
Tipo MIME.
* `+ originalFileName?: string | null`
Nome original, gravado nos metadados.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### PutObjectOutput `«DTO»`

* `+ objectKey: string`
Chave gravada.
* `+ sizeBytes: number`
Tamanho gravado.

#### GetObjectInput `«DTO»`

* `+ objectKey: string`
Chave do objeto.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetObjectOutput `«DTO»`

* `+ content: Uint8Array`
Conteúdo.
* `+ contentType: string`
Tipo MIME.

#### CreateDownloadUrlInput `«DTO»`

* `+ objectKey: string`
Chave do objeto.
* `+ expiresInSeconds: number`
Validade da URL, entre `60` e `3600`.
* `+ downloadFileName?: string | null`
Nome sugerido no download (`Content-Disposition`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CreateDownloadUrlOutput `«DTO»`

* `+ url: string`
URL pré-assinada.
* `+ expiresAt: datetime`
Fim da validade (UTC).

#### DeleteObjectInput `«DTO»`

* `+ objectKey: string`
Chave do objeto.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### DeleteObjectOutput `«DTO»`

* `+ deleted: boolean`
`true` se o objeto existia e foi apagado.

### 4.8.2 FileUploadPurpose `«Enum»`

Finalidade da reserva, que define quem pode reservar e os limites do arquivo.

| Valor | Quem reserva | Tipos aceitos (`contentType`) | Tamanho máximo |
| :--- | :--- | :--- | :--- |
| `LESSON_MATERIAL` | `TEACHER`, `COORDINATOR` | PDF (`application/pdf`), DOCX, PPTX, XLSX (tipos *Office Open XML*), JPG (`image/jpeg`), PNG (`image/png`) | 25 MB (`26214400` bytes) |
| `ABSENCE_JUSTIFICATION` | `STUDENT` (o próprio), `ADMINISTRATIVE_STAFF` e `COORDINATOR` (em nome do aluno) | PDF, JPG, PNG | 10 MB (`10485760` bytes) |

A extensão do `fileName` precisa corresponder ao `contentType` (`.pdf`, `.docx`, `.pptx`, `.xlsx`, `.jpg`/`.jpeg`, `.png`).

### 4.8.3 FileUploadStatus `«Enum»`

* `PENDING` — Reserva criada; o arquivo pode ou não ter chegado ao S3.
* `ATTACHED` — Arquivo conferido no S3 e vinculado a uma aula ou justificativa. Não expira.
* `RELEASED` — Arquivo desvinculado; aguarda o job de limpeza apagar o objeto e o registro.

### 4.8.4 FileUploadProps `«Snapshot»`

* `+ fileId: string`
Identificador (`UUIDv7`) da reserva e do arquivo. A chave no S3 é `files/<fileId>`.
* `+ purpose: FileUploadPurpose`
Finalidade da reserva.
* `+ status: FileUploadStatus`
Estado atual.
* `+ ownerUserId: string`
Usuário que reservou. Só ele pode consumir a reserva.
* `+ originalFileName: string`
Nome do arquivo informado na reserva (máximo de 255 caracteres).
* `+ contentType: string`
Tipo MIME declarado e exigido no envio.
* `+ declaredSizeBytes: number`
Tamanho declarado na reserva.
* `+ sizeBytes: number | null`
Tamanho conferido no S3 ao consumir.
* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` da reserva (ADR-013).
* `+ expiresAt: datetime | null`
Fim da validade da reserva (`createdAt + 15 min`); `null` depois de `ATTACHED`.
* `+ attachedAt: datetime | null`
Momento em que a reserva foi consumida.
* `+ releasedAt: datetime | null`
Momento em que o arquivo foi desvinculado.
* `+ createdAt: datetime`
Criação da reserva.
* `+ updatedAt: datetime`
Última alteração.

### 4.8.5 FileUploadFacade `«Facade»`

Porta compartilhada de reservas de upload (tabela `file_uploads`, ADR-025). O arquivo **nunca passa pelo backend**: o backend só reserva o `fileId`, entrega o formulário pré-assinado e, quando a aula ou a justificativa é salva, confere o objeto no S3.

Fluxo na tela (aula ou justificativa):

1. O frontend chama `POST /api/v1/files/upload-requests` e recebe `fileId` e o formulário pré-assinado (válidos por 15 minutos).
2. O frontend envia o arquivo direto ao S3 com esse formulário.
3. Ao salvar (`POST /api/v1/lessons/:lessonId/files` ou `POST /api/v1/attendances/:attendanceId/justifications`), o service do contexto chama `consumeUpload` com o `fileId`, que confere tudo e marca `ATTACHED`.
4. Se a reserva venceu sem o arquivo ter chegado, a resposta é `410 FILE_UPLOAD_EXPIRED` com uma **reserva nova já criada** no campo `newUpload`; o frontend reenvia o arquivo direto ao S3 com ela e salva de novo.

#### Atributos

* `- fileUploadRepository: FileUploadRepository`
Repositório da tabela `file_uploads`.
* `- objectStorageFacade: ObjectStorageFacade`
Porta do S3 (formulário de envio, conferência e remoção do objeto).

#### Métodos

* `+ reserveUpload(input: ReserveFileUploadInput): Promise<ReserveFileUploadOutput>`
Valida perfil × finalidade, `contentType`, extensão e tamanho declarado (Seção 4.8.2), grava a reserva `PENDING` e devolve o formulário pré-assinado. Replay da mesma `idempotencyKey` pelo mesmo usuário devolve a mesma reserva com um formulário novo; com dados diferentes, `422 FILE_UPLOAD_IDEMPOTENCY_KEY_CONFLICT`.
* `+ consumeUpload(input: ConsumeFileUploadInput): Promise<ConsumedFile>`
Na ordem: reserva inexistente → `404 FILE_UPLOAD_NOT_FOUND`; outro dono → `403 FORBIDDEN`; outra finalidade → `422 FILE_UPLOAD_PURPOSE_MISMATCH`; já `ATTACHED` ou `RELEASED` → `409 FILE_UPLOAD_ALREADY_USED`. Depois confere o objeto (`getObjectMetadata`): sem objeto e reserva vencida → apaga a reserva e lança `410 FILE_UPLOAD_EXPIRED` com uma reserva nova (mesma finalidade, nome, tipo e tamanho); sem objeto e reserva válida → `422 FILE_UPLOAD_NOT_UPLOADED`; objeto com tipo diferente ou tamanho acima do limite → `422 FILE_UPLOAD_INVALID_CONTENT`. Se o objeto chegou dentro do prazo, o consumo vale mesmo que a reserva tenha vencido depois. No sucesso, grava `ATTACHED`, `sizeBytes`, `attachedAt` e `expiresAt = null` na transação recebida (ADR-016).
* `+ releaseFile(input: ReleaseFileInput): Promise<ReleaseFileOutput>`
Marca um arquivo `ATTACHED` como `RELEASED` na transação recebida. Arquivo inexistente ou já `RELEASED` não é erro (`released: false`).
* `+ findAttachedFiles(input: FindAttachedFilesInput): Promise<FindAttachedFilesOutput>`
Devolve nome original, tipo e tamanho dos arquivos `ATTACHED` da lista (até 100 IDs), para o detalhe da aula mostrar os materiais (ADR-031). IDs inexistentes ou não `ATTACHED` ficam de fora, sem erro. Somente leitura.
* `+ purgeExpiredUploads(input: PurgeExpiredUploadsInput): Promise<PurgeExpiredUploadsOutput>`
Executado pelo job de limpeza a cada 5 minutos, em lotes. Apaga o objeto no S3 (`deleteObject`) e depois o registro (`DELETE`) de: reservas `PENDING` vencidas; reservas `PENDING` cujo arquivo chegou mas não foram consumidas em 24 horas; arquivos `RELEASED`. Falha no S3 mantém o registro para a próxima rodada.

#### ReserveFileUploadInput `«DTO»`

* `+ purpose: FileUploadPurpose`
Finalidade.
* `+ fileName: string`
Nome original do arquivo, com extensão.
* `+ contentType: string`
Tipo MIME.
* `+ sizeBytes: number`
Tamanho do arquivo em bytes (maior que `0`).
* `+ idempotencyKey: string`
Chave `X-Idempotency-Key` (`UUIDv4`).
* `+ actorUserId: string`
Usuário autenticado (vira `ownerUserId`).
* `+ actorRole: UserRole`
Perfil do usuário, conferido contra a finalidade.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ReserveFileUploadOutput `«DTO»`

* `+ fileId: string`
Identificador da reserva.
* `+ upload: CreateUploadFormOutput`
Formulário pré-assinado (`url`, `fields`, `expiresAt`).
* `+ expiresAt: datetime`
Fim da validade da reserva.

#### ConsumeFileUploadInput `«DTO»`

* `+ fileId: string`
Reserva a consumir.
* `+ purpose: FileUploadPurpose`
Finalidade esperada por quem consome.
* `+ actorUserId: string`
Usuário autenticado; precisa ser o dono da reserva.
* `+ actorRole: UserRole`
Perfil do usuário (usado ao criar a reserva nova no `410`).
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ transaction?: TransactionContext`
Transação do contexto consumidor (ADR-016).

#### ConsumedFile `«DTO»`

* `+ fileId: string`
Identificador do arquivo.
* `+ objectKey: string`
Chave no S3 (`files/<fileId>`).
* `+ originalFileName: string`
Nome original.
* `+ contentType: string`
Tipo MIME conferido.
* `+ sizeBytes: number`
Tamanho conferido.

#### ReleaseFileInput `«DTO»`

* `+ fileId: string`
Arquivo a desvincular.
* `+ correlationId: string`
Identificador de correlação da requisição.
* `+ transaction?: TransactionContext`
Transação do contexto consumidor (ADR-016).

#### ReleaseFileOutput `«DTO»`

* `+ released: boolean`
`true` se o arquivo estava `ATTACHED` e passou a `RELEASED`.

#### FindAttachedFilesInput `«DTO»`

* `+ fileIds: string[]`
De 1 a 100 identificadores de arquivo.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### FindAttachedFilesOutput `«DTO»`

* `+ files: ConsumedFile[]`
Um item por arquivo `ATTACHED` encontrado (`fileId`, `objectKey`, `originalFileName`, `contentType`, `sizeBytes`), em qualquer ordem.

#### PurgeExpiredUploadsInput `«DTO»`

* `+ now: datetime`
Momento de referência (UTC).
* `+ batchSize: number`
Registros por rodada (padrão `100`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### PurgeExpiredUploadsOutput `«DTO»`

* `+ deletedCount: number`
Registros apagados nesta rodada.
* `+ failedCount: number`
Registros mantidos por falha no S3.

### 4.8.6 FileUploadRepository `«Repository Interface»`

* `+ insert(props: FileUploadProps, transaction?: TransactionContext): Promise<void>`
Grava uma reserva nova.
* `+ findById(fileId: string, transaction?: TransactionContext): Promise<FileUploadProps | null>`
Busca por identificador (com `FOR UPDATE` quando há transação).
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<FileUploadProps | null>`
Busca a reserva criada com a chave.
* `+ update(props: FileUploadProps, transaction?: TransactionContext): Promise<void>`
Grava a mudança de status.
* `+ delete(fileId: string, transaction?: TransactionContext): Promise<void>`
Apaga o registro.
* `+ findManyByIds(fileIds: string[]): Promise<FileUploadProps[]>`
Busca vários registros pela chave primária (usado em `findAttachedFiles`).
* `+ findPurgeable(now: datetime, limit: number): Promise<FileUploadProps[]>`
Lista os registros que o job deve apagar (regras de `purgeExpiredUploads`).

### 4.8.7 FileUploadError `«DomainError»`

#### Métodos

* `+ static notFound(fileId: string): FileUploadError`
Cria erro `404` (`FILE_UPLOAD_NOT_FOUND`) quando a reserva não existe (nunca existiu ou já foi apagada pelo job).
* `+ static forbidden(details: string): FileUploadError`
Cria erro `403` (`FORBIDDEN`) quando o perfil não pode reservar para a finalidade ou quando outro usuário tenta consumir a reserva.
* `+ static typeNotAllowed(contentType: string, purpose: string): FileUploadError`
Cria erro `422` (`FILE_UPLOAD_TYPE_NOT_ALLOWED`) quando o tipo ou a extensão não é aceito para a finalidade.
* `+ static tooLarge(sizeBytes: number, maxSizeBytes: number): FileUploadError`
Cria erro `422` (`FILE_UPLOAD_TOO_LARGE`) quando o tamanho declarado passa do limite da finalidade.
* `+ static purposeMismatch(fileId: string, expected: string): FileUploadError`
Cria erro `422` (`FILE_UPLOAD_PURPOSE_MISMATCH`) quando a reserva foi feita para outra finalidade.
* `+ static alreadyUsed(fileId: string): FileUploadError`
Cria erro `409` (`FILE_UPLOAD_ALREADY_USED`) quando a reserva já foi consumida ou liberada.
* `+ static notUploaded(fileId: string): FileUploadError`
Cria erro `422` (`FILE_UPLOAD_NOT_UPLOADED`) quando a reserva é válida, mas o arquivo ainda não está no S3.
* `+ static invalidContent(fileId: string): FileUploadError`
Cria erro `422` (`FILE_UPLOAD_INVALID_CONTENT`) quando o objeto no S3 tem tipo diferente do declarado ou tamanho acima do limite.
* `+ static expired(fileId: string, newUpload: ReserveFileUploadOutput): FileUploadError`
Cria erro `410` (`FILE_UPLOAD_EXPIRED`) quando a reserva venceu sem o arquivo; carrega a reserva nova, exposta no corpo RFC 7807 como `newUpload`.
* `+ static idempotencyKeyConflict(idempotencyKey: string): FileUploadError`
Cria erro `422` (`FILE_UPLOAD_IDEMPOTENCY_KEY_CONFLICT`) quando a chave já foi usada com outros dados (ADR-015).

# 5. Contratos de Operação (Restrições e Garantias)

## 5.1 Contratos de Matrículas (Enrollments)

### Operação: Criar Matrícula (`Enrollment.create`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`).
  * O `studentId` deve referenciar um `Member` existente com status `ACTIVE` e vínculo `STUDENT`.
  * O `courseId` deve referenciar um `Course` com status `ACTIVE`.
  * O `classroomGroupId` deve referenciar uma `ClassroomGroup` vinculada ao `courseId`, com status `OPEN` e saldo de vagas positivo (`availableSeats > 0`).
  * Todas as disciplinas em `subjectIds` devem pertencer à matriz curricular do curso e ser ofertadas na `ClassroomGroup` informada.
  * O aluno deve ter concluído com aprovação (`COMPLETED`) todos os pré-requisitos exigidos pelas disciplinas selecionadas.
  * Não pode haver choque de horário (`scheduleSlot`) entre as disciplinas escolhidas nem matrícula ativa/pendente duplicada do mesmo aluno para a mesma turma/período (`sortKey`).
* **Pós-condições (Garantias):**
  * Uma nova entidade `Enrollment` é persistida com identificador `UUIDv7` e status inicial `PENDING`.
  * O evento `EnrollmentCreated` é registrado de forma imutável na trilha de auditoria contendo `actorId`, `correlationId` e `idempotencyKey`.
  * Em caso de retentativa com a mesma `X-Idempotency-Key`, o registro original já persistido é retornado sem duplicação.

### Operação: Ativar Matrícula (`Enrollment.activate`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * A matrícula deve estar estritamente no estado `PENDING`.
  * A turma (`ClassroomGroup`) vinculada deve possuir vaga disponível (`enrolledCount < maxCapacity`) no momento da efetivação.
* **Pós-condições (Garantias):**
  * O status da matrícula transita para `ACTIVE`.
  * Uma vaga é reservada na `ClassroomGroup` (`enrolledCount + 1`) com incremento de `version` sob controle de concorrência otimista (lançando `OptimisticLockError` em caso de colisão simultânea).
  * O evento `EnrollmentActivated` é persistido na trilha de auditoria.

### Operação: Adicionar ou Remover Disciplina (`Enrollment.addSubject`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * A matrícula deve estar no estado `PENDING` ou `ACTIVE`.
  * Para adição: a disciplina (`subjectId`) deve ser ofertada pela `ClassroomGroup`, o aluno deve cumprir seus pré-requisitos e não pode haver conflito de horário com as disciplinas já vinculadas.
  * Para remoção: a remoção não pode deixar a matrícula com lista de disciplinas vazia (`subjectIds.length > 1`) nem violar o mínimo de créditos/disciplinas do período.
* **Pós-condições (Garantias):**
  * A lista `subjectIds` da matrícula é atualizada e `updatedAt` é renovado.
  * O `PUT` aplica uma lista final em um comando atômico e valida o conjunto final. Se a matrícula estiver `ACTIVE`, chama `synchronizeEnrollmentSubjects` uma vez quando houver alteração de disciplinas, na mesma transação.

### Operação: Trancar Matrícula (`Enrollment.lock`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR` (direto ou aprovando a solicitação do aluno, ADR-030)
* **Pré-condições (Restrições):**
  * A matrícula deve estar no estado `ACTIVE`.
* **Pós-condições (Garantias):**
  * O status da matrícula transita para `LOCKED` e `statusReason` armazena o motivo opcional informado.
  * A vaga ocupada pelo aluno na `ClassroomGroup` é liberada (`enrolledCount - 1`, `version + 1`).
  * O evento `EnrollmentLocked` é registrado na trilha de auditoria.

### Operação: Solicitar ou Desistir do Trancamento (`Enrollment.requestLock` / `cancelLockRequest`)
* **Atores Autorizados:** `STUDENT` (apenas a própria matrícula)
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`).
  * O `memberId` autenticado deve ser o titular (`studentId`) da matrícula.
  * Pedir: matrícula `ACTIVE`, sem pedido `PENDING`, `reason` com 3 a 500 caracteres após `trim`.
  * Desistir: existe pedido `PENDING`.
* **Pós-condições (Garantias):**
  * Pedir: `lockRequest` da matrícula passa a `PENDING` com motivo e data; grava `EnrollmentLockRequested`. A matrícula e a vaga não mudam.
  * Desistir: `lockRequest` passa a `CANCELED`; grava `EnrollmentLockRequestCanceled`.

### Operação: Aprovar ou Reprovar Pedido de Trancamento (`Enrollment.approveLockRequest` / `rejectLockRequest`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * A matrícula tem pedido `PENDING` (o que garante que ela está `ACTIVE`).
  * Na reprovação, `response` é obrigatório.
* **Pós-condições (Garantias):**
  * Aprovação: pedido `APPROVED`, matrícula `LOCKED` com `statusReason = reason` do pedido e vaga liberada, tudo na mesma transação, com `EnrollmentLockRequestApproved` e `EnrollmentLocked` na auditoria.
  * Reprovação: pedido `REJECTED` com o parecer e `EnrollmentLockRequestRejected` na auditoria; a matrícula continua `ACTIVE`.

### Operação: Reativar Matrícula (`Enrollment.reactivate`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * A matrícula deve estar no estado `LOCKED`.
  * A turma (`ClassroomGroup`) vinculada deve estar com status `OPEN` ou `IN_PROGRESS` e possuir vaga disponível (`availableSeats > 0`).
* **Pós-condições (Garantias):**
  * O status da matrícula retorna para `ACTIVE` e `statusReason` é limpo (`null`).
  * Uma vaga volta a ser reservada na `ClassroomGroup` (`enrolledCount + 1`, `version + 1`).
  * O evento `EnrollmentActivated` é registrado na trilha de auditoria.

### Operação: Cancelar Matrícula (`Enrollment.cancel`)
* **Atores Autorizados:** `COORDINATOR`
* **Pré-condições (Restrições):**
  * A matrícula deve estar em estado não terminal (`PENDING`, `ACTIVE` ou `LOCKED`).
  * O campo `reason` (motivo do cancelamento) é obrigatório e não pode ser vazio.
* **Pós-condições (Garantias):**
  * O status da matrícula transita definitivamente para o estado terminal `CANCELED`, persistindo o motivo em `statusReason`.
  * Se a matrícula estava `ACTIVE`, a vaga ocupada na `ClassroomGroup` é liberada (`enrolledCount - 1`, `version + 1`).
  * O evento `EnrollmentCanceled` é gravado na trilha de auditoria contendo `reason`, `actorId` e `correlationId`.

### Operação: Encerrar Matrícula por Aprovação ou Reprovação (`Enrollment.complete` / `Enrollment.fail`)
* **Atores Autorizados:** `COORDINATOR` (ou rotina de fechamento letivo autorizada)
* **Pré-condições (Restrições):**
  * A matrícula deve estar estritamente no estado `ACTIVE`.
  * Não podem existir aulas agendadas (`SCHEDULED`) pendentes de realização ou chamadas (`Attendance`) em status `PENDING` nas disciplinas da matrícula.
* **Pós-condições (Garantias):**
  * O status da matrícula transita definitivamente para `COMPLETED` (aprovação) ou `FAILED` (reprovação por nota ou frequência inferior ao mínimo regimental).
  * O evento `EnrollmentCompleted` ou `EnrollmentFailed` é emitido, habilitando a validação de pré-requisitos para matrículas em períodos futuros (`sortKey` subsequente).

## 5.2 Contratos de Aulas (Lessons)

### Operação: Agendar Aula (`Lesson.create`)
* **Atores Autorizados:** `TEACHER` (apenas para suas próprias disciplinas/turmas), `COORDINATOR`
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`).
  * A turma (`classroomGroupId`) deve existir e estar com status `OPEN` ou `IN_PROGRESS`.
  * A disciplina (`subjectId`) deve estar vinculada à oferta da turma (`ClassroomGroup`).
  * O docente (`memberId`) deve possuir status `ACTIVE`, vínculo `TEACHER` e estar oficialmente alocado à disciplina naquela turma.
  * A data (`scheduledFor`) e os horários (`startTime` < `endTime`) devem ser válidos (`endTime > startTime`), sem restrição rígida por dia da semana ou horário comercial.
  * Não pode existir outra aula com status `SCHEDULED` ou `TAUGHT` sobrepondo o mesmo intervalo de horário para a mesma turma (`classroomGroupId`) ou para o mesmo professor (`memberId`).
  * A duração (`lessonDurationMinutes`) deve ser estritamente positiva e coerente com a diferença entre `startTime` e `endTime`.
* **Pós-condições (Garantias):**
  * Uma nova entidade `Lesson` é persistida com identificador `UUIDv7` e status inicial `SCHEDULED`.
  * O plano de aula fica imediatamente visível para consulta dos alunos matriculados na turma e da coordenação.

### Operação: Atualizar Dados da Aula Planejada (`UpdateLessonService.execute`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `COORDINATOR`
* **Pré-condições (Restrições):**
  * A aula deve estar estritamente no estado `SCHEDULED` (aulas `TAUGHT` ou `CANCELED` são imutáveis quanto ao agendamento).
  * Caso data ou horário sejam alterados, mantêm-se as validações de intervalo de horário (`endTime > startTime`) e ausência de choque de horário para turma e docente.
* **Pós-condições (Garantias):**
  * Os campos permitidos (`content`, `scheduledFor`, `startTime`, `endTime`, `lessonDurationMinutes`) são atualizados e `updatedAt` é renovado.

### Operação: Anexar ou Remover Material de Apoio (`Lesson.addFile`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `COORDINATOR`
* **Pré-condições (Restrições):**
  * A aula deve estar no estado `SCHEDULED` ou `TAUGHT` (não é permitido anexar materiais a aulas canceladas).
  * O arquivo deve existir previamente no *Object Storage* (S3) com metadados válidos e dentro dos limites permitidos de tamanho/extensão.
* **Pós-condições (Garantias):**
  * O identificador do arquivo (`fileId`) é adicionado ou removido da coleção `fileIds` da aula.
  * Os materiais anexados ficam disponíveis para download via URL pré-assinada aos alunos com matrícula `ACTIVE` na turma.

### Operação: Definir Aula como Ministrada (`Lesson.teach`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `COORDINATOR`
* **Pré-condições (Restrições):**
  * A aula deve estar estritamente no estado `SCHEDULED`.
  * A data da aula (`scheduledFor`) não pode ser uma data futura em relação à data corrente de execução.
  * O conteúdo ministrado (`content`) deve estar preenchido com descrição não vazia.
* **Pós-condições (Garantias):**
  * O status da aula transita definitivamente para o estado terminal `TAUGHT`.
  * O sistema aciona o contexto de *Attendance Tracking* para gerar/habilitar a lista de chamada (`Attendance` com status inicial `PENDING`) para todos os alunos com matrícula `ACTIVE` naquela turma e disciplina.
  * A alteração é registrada na trilha de auditoria.

### Operação: Cancelar Aula (`Lesson.cancel`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `COORDINATOR`
* **Pré-condições (Restrições):**
  * A aula deve estar estritamente no estado `SCHEDULED`.
  * Justificativa obrigatória caso o cancelamento ocorra no mesmo dia da aula ou conforme regra institucional definida pela coordenação.
* **Pós-condições (Garantias):**
  * O status da aula transita definitivamente para o estado terminal `CANCELED`.
  * A aula deixa de gerar pendência de chamada no contexto de *Attendance Tracking* e libera o horário na grade da turma e do professor.
  * O cancelamento é gravado na trilha de auditoria com autor, data/hora e motivo.

### Operação: Remover Aula (`Lesson.remove` / `RemoveLessonService.execute`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `COORDINATOR`
* **Pré-condições (Restrições):**
  * A aula deve estar com a flag `deleted_at` nula.
* **Pós-condições (Garantias):**
  * A aula deve estar com a flag `deleted_at` preenchida com o timestamp do momento da remoção.
  * Na listagem de aulas, a aula para de existir, mas não foi deletada do banco de dados (é preciso NÃO deletar registros do banco de dados).

## 5.3 Contratos de Frequência e Justificativas (Attendance Tracking)

### Operação: Registrar Frequência da Aula (`Attendance.markAsPresent` / `markAsAbsent` / `markAsPartialAbsence`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `ADMINISTRATIVE_STAFF` (apoio à chamada), `COORDINATOR`
* **Pré-condições (Restrições):**
  * A aula vinculada (`lessonId`) deve estar no estado `TAUGHT` (não é permitido lançar chamada para aulas `SCHEDULED` ou `CANCELED`).
  * O aluno (`memberId`) deve possuir matrícula `ACTIVE` na turma e disciplina correspondentes à aula.
  * O registro de frequência (`Attendance`) deve existir em status `PENDING` e o lançamento deve ocorrer dentro do prazo regimental estabelecido pela instituição.
  * Se acionada por `TEACHER`, o docente autenticado deve ser o responsável pela aula vinculada.
* **Pós-condições (Garantias):**
  * O status da frequência transita de `PENDING` para `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`.
  * O percentual acumulado de frequência do aluno na disciplina é recalculado automaticamente, sinalizando alerta caso o índice fique abaixo do mínimo exigido.
  * O lançamento é registrado na trilha de auditoria com `actorId` e timestamp.

### Operação: Atualizar / Retificar Frequência Lançada (`AttendanceTrackingService.updateAttendance`)
* **Atores Autorizados:** `TEACHER` (dentro do prazo regimental da chamada), `COORDINATOR` (inclusive fora do prazo padrão, mediante autorização especial)
* **Pré-condições (Restrições):**
  * A frequência deve estar nos estados `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`.
  * Não é permitido alterar registros que já estejam no estado terminal `EXCUSED_ABSENCE`.
  * Não pode existir uma solicitação de justificativa (`AbsenceJustification`) em análise (`PENDING`) para aquele registro de frequência sem antes concluí-la.
* **Pós-condições (Garantias):**
  * O novo status (`PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE`) substitui o anterior e `updatedAt` é atualizado.
  * O percentual de frequência do aluno é recalculado.
  * A retificação é gravada de forma imutável na trilha de auditoria contendo o estado anterior, o novo estado, o autor e o timestamp.

### Operação: Solicitar Justificativa de Falta (`Attendance.justifyAbsent` / `AbsenceJustification.create`)
* **Atores Autorizados:** `STUDENT` (apenas para suas próprias faltas), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`).
  * O registro de frequência (`attendanceId`) deve existir e estar estritamente no estado `ABSENT` ou `PARTIAL_ABSENCE`.
  * Se acionada por `STUDENT`, o aluno autenticado deve ser o titular do registro de frequência (`memberId`) e a submissão deve respeitar o prazo limite contado a partir da data da aula.
  * Não pode existir outra justificativa com status `PENDING` ou `APPROVED` vinculada ao mesmo `attendanceId`.
  * O campo `reason` deve ser informado e, caso `fileId` seja enviado, o documento comprobatório (ex.: atestado médico) deve estar armazenado previamente no *Object Storage* (S3).
* **Pós-condições (Garantias):**
  * Uma nova entidade `AbsenceJustification` é criada com identificador `UUIDv7` e status inicial `PENDING`, vinculada ao `attendanceId`.
  * A solicitação fica disponível na fila de análise da secretaria e coordenação pedagógica.

### Operação: Aprovar Justificativa de Falta (`AbsenceJustification.approve` / `Attendance.markAsExcusedAbsence`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * A justificativa (`AbsenceJustification`) deve estar estritamente no estado `PENDING`.
  * A frequência vinculada (`attendanceId`) deve estar no estado `ABSENT` ou `PARTIAL_ABSENCE`.
* **Pós-condições (Garantias):**
  * O status da `AbsenceJustification` transita definitivamente para o estado terminal `APPROVED`, registrando o parecer opcional/obrigatório em `response`.
  * Na mesma transação atômica, o status da frequência vinculada (`Attendance`) transita para o estado terminal `EXCUSED_ABSENCE`.
  * O percentual de frequência do aluno é recalculado considerando o abono da falta.
  * A decisão é gravada de forma imutável na trilha de auditoria contendo `actorId`, `correlationId`, `response` e timestamp.

### Operação: Reprovar Justificativa de Falta (`AbsenceJustification.reject`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * A justificativa (`AbsenceJustification`) deve estar estritamente no estado `PENDING`.
  * O parecer explicativo (`response`) deve ser preenchido informando ao aluno o motivo do indeferimento.
* **Pós-condições (Garantias):**
  * O status da `AbsenceJustification` transita definitivamente para o estado terminal `REJECTED`, persistindo a justificativa da decisão em `response`.
  * O registro de frequência (`Attendance`) permanece inalterado em `ABSENT` ou `PARTIAL_ABSENCE` e o percentual de frequência do aluno não sofre abono.
  * A decisão é gravada de forma imutável na trilha de auditoria.

## 5.4 Contratos de Gestão de Pessoas (People Management)

### Operação: Cadastrar Membro (`Member.create` / `RegisterMemberService.execute`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`).
  * O `cpf` deve possuir formato e dígitos verificadores válidos e não pode estar cadastrado em outro `Member` existente.
  * Caso `cnpj` seja informado (ex.: docentes prestadores de serviço PJ), deve possuir dígitos verificadores válidos e pode ser repetido em outros membros.
  * O `email` deve possuir formato válido e ser único entre os membros cadastrados.
  * Os campos de telefone (`phoneCountryCode`, `phoneAreaCode`, `phoneNumber`) e endereço completo (`addressStreet`, `addressNumber`, `addressNeighborhood`, `addressCity`, `addressState`, `addressZipCode`, `addressCountry`) devem estar devidamente preenchidos.
  * Caso `userId` seja informado no cadastro inicial, deve referenciar um `User` existente no contexto de *IAM* que ainda não esteja vinculado a nenhum outro membro, com `role` igual ao vínculo principal; a conta fica ligada a esse vínculo (ADR-035).
* **Pós-condições (Garantias):**
  * Uma nova entidade `Member` é persistida com identificador `UUIDv7` e status inicial `ACTIVE`.
  * Dados sensíveis (como `cpf` e `cnpj`) são armazenados com proteção em repouso e mascarados nos logs de aplicação (conformidade LGPD).
  * Em caso de retentativa com a mesma `X-Idempotency-Key`, o registro original já persistido é retornado sem duplicação.

### Operação: Vincular Conta de Usuário ao Membro (`Member.linkUser` / `LinkUserToMemberService.execute`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * O membro (`memberId`) deve existir, estar com status `ACTIVE` e ainda não ter conta ligada ao vínculo igual ao `role` da conta (ADR-035: uma conta por vínculo).
  * O `userId` informado deve referenciar um `User` existente e `ACTIVE` no contexto de *IAM*, ainda não associado a outro membro.
  * O perfil (`UserRole`) da conta no *IAM* deve ser um dos vínculos do membro (ex.: conta `STUDENT` ↔ vínculo `STUDENT` de uma pessoa `[TEACHER, STUDENT]`). Cada conta tem e-mail próprio; a senha pode se repetir.
* **Pós-condições (Garantias):**
  * A conta fica ligada à pessoa para aquele vínculo (`member_accounts`) e `updatedAt` é atualizado. No login, o e-mail usado define a conta e, portanto, o perfil da sessão; o `memberId` do token é o mesmo para todas as contas da pessoa.
  * O vínculo é registrado na trilha de auditoria com `actorId`, `correlationId` e timestamp.

### Operação: Atualizar Dados Cadastrais do Membro (`UpdateMemberDetailsService.execute`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, ou o próprio titular (`STUDENT` / `TEACHER`) restrito exclusivamente à atualização de seus dados de contato e endereço
* **Pré-condições (Restrições):**
  * O membro (`memberId`) deve existir no sistema.
  * Caso o `email` seja alterado, deve-se garantir que o novo valor não colida com outro registro já existente.
  * O `cpf` é documento civil imutável: nenhum ator pode alterá-lo depois do cadastro. Os vínculos (`memberAffiliationTypes`) não mudam por esta operação; usam `ChangeMemberAffiliationsService` (Seção 4.4.18). A sincronização de e-mail com o *IAM* vale só para a conta do vínculo principal, pois cada conta tem e-mail próprio. CNPJ é opcional e pode ser atualizado.
* **Pós-condições (Garantias):**
  * Os dados atualizados são persistidos no snapshot do `Member` e `updatedAt` é renovado.
  * Caso o e-mail de contato seja alterado mediante solicitação administrativa, a sincronização com o contexto de *IAM* pode ser acionada conforme política institucional.

### Operação: Alterar Vínculos do Membro (`Member.replaceAffiliationTypes` / `ChangeMemberAffiliationsService.execute`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * `X-Idempotency-Key` válida; membro existente e `ACTIVE`; pelo menos um vínculo válido.
  * `ADMINISTRATIVE_STAFF` não altera pessoa com `COORDINATOR` nem concede `COORDINATOR`.
  * Retirar `TEACHER` segue a regra de inativar professor (aulas `SCHEDULED` futuras sem substituto bloqueiam).
* **Pós-condições (Garantias):**
  * O mesmo cadastro (mesmo `memberId`) passa a ter os novos vínculos; nada é duplicado. Evento `MemberAffiliationsChanged`.
  * Conta ligada a vínculo retirado é desligada e tem o acesso revogado no *IAM*, na mesma transação.

### Operação: Inativar ou Reativar Membro (`Member.inactivate` / `Member.reactivate`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * Para inativação (`inactivate()`): o membro deve estar atualmente com status `ACTIVE` e não pode possuir vínculos operacionais impeditivos em andamento sem tratamento (ex.: professor alocado a aulas `SCHEDULED` futuras sem substituto definido).
  * Para reativação (`reactivate()`): o membro deve estar atualmente com status `INACTIVE`.
* **Pós-condições (Garantias):**
  * O status do membro transita entre `ACTIVE` e `INACTIVE`, atualizando `updatedAt`.
  * Ao inativar um membro que possua `userId` vinculado, o contexto de *IAM* é notificado via Facade para revogar/inativar o acesso de login correspondente.
  * A alteração de status é registrada na trilha de auditoria.

## 5.5 Contratos de Identidade e Acesso (Identity & Access Management)

### Operação: Criar Conta de Usuário (`User.create` / `CreateUserService.execute`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`).
  * O `email` deve possuir formato válido e ser estritamente único no cadastro de usuários do sistema.
  * A senha em texto plano (`plainPassword`) deve atender à política mínima de complexidade institucional (mínimo de 8 caracteres, combinando letras e números/caracteres especiais).
  * O perfil (`role`) deve ser um valor válido do enum `UserRole` (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).
* **Pós-condições (Garantias):**
  * A senha é transformada em hash criptográfico irreversível utilizando **`Argon2id`** antes de qualquer persistência; o valor em texto plano (`plainPassword`) nunca é armazenado nem registrado em logs.
  * Uma nova entidade `User` é persistida com identificador `UUIDv7`, `passwordHash` e status inicial `ACTIVE`.
  * A criação da conta é gravada na trilha de auditoria contendo `actorId`, `role` atribuído e timestamp.

### Operação: Autenticar Usuário (`User.verifyPassword` / `AuthenticateUser.execute`)
* **Atores Autorizados:** Qualquer usuário não autenticado com credenciais cadastradas (endpoint público de login)
* **Pré-condições (Restrições):**
  * Deve existir um `User` correspondente ao `email` informado.
  * O usuário deve estar com status `ACTIVE` (contas `INACTIVE` têm o acesso negado imediatamente).
  * A senha fornecida deve corresponder ao `passwordHash` armazenado na verificação via `verifyPassword()`.
* **Pós-condições (Garantias):**
  * Em caso de sucesso, é emitido um token **JWT** assinado contendo `userId`, `memberId` (quando vinculado) e `role` para autorização nas rotas subsequentes.
  * Em caso de falha (e-mail inexistente, senha incorreta ou usuário inativo), retorna erro genérico de autenticação sem revelar qual dado divergiu, protegendo contra enumeração de contas.
  * Os headers de autorização e senhas submetidas são mascarados (*redacted*) pelos logs do Pino.

### Operação: Atualizar Credenciais de Acesso (`User.updateAuthenticationPair` / `UpdateCredentialsService.execute`)
* **Atores Autorizados:** O próprio titular autenticado (`STUDENT`, `TEACHER`, `ADMINISTRATIVE_STAFF`, `COORDINATOR`) ou `COORDINATOR` / `ADMINISTRATIVE_STAFF` em casos de redefinição administrativa
* **Pré-condições (Restrições):**
  * O usuário (`userId`) deve existir e estar com status `ACTIVE`.
  * Pelo menos um dos parâmetros (`email` ou `newPassword`) deve ser informado (não nulo).
  * Caso `email` seja alterado, o novo endereço deve ser válido e não pode estar em uso por outra conta.
  * Caso `newPassword` seja informada pelo próprio usuário, exige-se a confirmação da senha atual via `verifyPassword()` e conformidade com a política de complexidade.
* **Pós-condições (Garantias):**
  * Se `newPassword` foi fornecida, um novo `passwordHash` é gerado via **`Argon2id`**, invalidando a senha anterior.
  * Os campos atualizados são persistidos no snapshot de `User` e `updatedAt` é renovado.
  * A alteração de credenciais é registrada na trilha de auditoria (sem exposição dos valores sensíveis).

### Operação: Revogar ou Reabilitar Acesso (`InactivateUserService.execute` / `ActivateUserService.execute`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * O usuário alvo (`userId`) deve existir.
  * Um operador não pode inativar sua própria conta de acesso ativa para evitar bloqueio administrativo acidental.
* **Pós-condições (Garantias):**
  * O status do usuário transita entre `ACTIVE` e `INACTIVE`, atualizando `updatedAt`.
  * Usuários com status `INACTIVE` ficam impedidos de gerar novos tokens de sessão ou executar operações protegidas na API.
  * A alteração é gravada de forma imutável na trilha de auditoria.

## 5.6 Contratos de Catálogo Acadêmico (Academic Catalog)

### Operação: Criar ou Atualizar Curso (`Course.create` / `Course.updateDetails` / `Course.activate` / `Course.inactivate`)
* **Atores Autorizados:** `COORDINATOR`
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`) na criação.
  * O nome do curso (`name`) deve ser informado e não pode colidir com outro curso ativo de mesmo nome.
  * Para inativação (`inactivate()`): o curso deve estar atualmente com status `ACTIVE`.
* **Pós-condições (Garantias):**
  * Na criação, uma nova entidade `Course` é persistida com identificador `UUIDv7` e status inicial `ACTIVE`.
  * Na inativação, o curso passa a impedir a abertura de novas turmas (`ClassroomGroup`), sem interromper turmas que já estejam com status `OPEN` ou `IN_PROGRESS`.

### Operação: Gerenciar Disciplinas e Pré-requisitos na Matriz (`Course.addSubject` / `Course.removeSubject` / `Course.updateSubjectPrerequisites`)
* **Atores Autorizados:** `COORDINATOR`
* **Pré-condições (Restrições):**
  * O curso (`courseId`) deve existir e estar com status `ACTIVE`.
  * Na adição (`addSubject`): o nome da disciplina (`name`) deve ser único dentro da matriz curricular daquele curso, `workloadHours` deve ser estritamente positivo (`> 0`) e `sortKey` deve ser um inteiro positivo (`>= 1`).
  * Na definição de pré-requisitos (`setPrerequisites` / `updateSubjectPrerequisites`): todos os `prerequisiteSubjectIds` devem pertencer ao mesmo `Course`, possuir `sortKey` anterior ou igual ao da disciplina alvo e **não podem formar dependências circulares** (ex.: Disciplina A exigir B e B exigir A).
  * Na remoção (`removeSubject`): a disciplina não pode ser pré-requisito de nenhuma outra disciplina da matriz nem estar vinculada a turmas com aulas ou matrículas ativas.
* **Pós-condições (Garantias):**
  * A entidade `Subject` é criada, atualizada ou removida dentro do agregado `Course`, recalculando automaticamente `totalWorkloadHours` e atualizando `updatedAt`.

### Operação: Abrir Turma e Alocar Disciplinas/Professores (`ClassroomGroup.create` / `offerSubject` / `assignTeacher`)
* **Atores Autorizados:** `COORDINATOR`
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`) na criação da turma.
  * O curso (`courseId`) deve existir e estar com status `ACTIVE`.
  * A capacidade máxima (`maxCapacity`) deve ser estritamente positiva (`> 0`) e o período letivo (`academicTerm`) e `sortKey` devem ser informados.
  * Ao ofertar disciplina (`offerSubject`) ou atribuir docente (`assignTeacher`):
    * A turma deve estar com status `OPEN` ou `IN_PROGRESS`.
    * A disciplina (`subjectId`) deve pertencer à matriz curricular do `courseId` vinculado.
    * O docente (`teacherId`) deve referenciar um `Member` com status `ACTIVE` e vínculo `TEACHER`.
    * Não pode haver choque de grade horária (`scheduleSlot`) entre disciplinas ofertadas na mesma turma nem conflito de horário para o mesmo professor em outras turmas do mesmo período letivo (`academicTerm`).
* **Pós-condições (Garantias):**
  * A turma (`ClassroomGroup`) é persistida com identificador `UUIDv7`, status inicial `OPEN`, `enrolledCount = 0` e `version = 1`.
  * As ofertas (`offerings`) vinculam oficialmente disciplina, professor e horário semanal, servindo de base para o agendamento de aulas no contexto de *Lessons*.

### Operação: Reservar ou Liberar Vaga na Turma (`ClassroomGroup.reserveSeat` / `ClassroomGroup.releaseSeat`)
* **Atores Autorizados:** Acionado internamente via Facade pelo contexto de *Enrollments* durante efetivação, reativação, trancamento ou cancelamento de matrícula
* **Pré-condições (Restrições):**
  * Para reserva (`reserveSeat`): a turma deve estar com status `OPEN` ou `IN_PROGRESS`, possuir saldo de vagas positivo (`enrolledCount < maxCapacity`) e a versão no banco de dados deve corresponder exatamente à `version` lida em memória.
  * Para liberação (`releaseSeat`): o contador atual deve ser maior que zero (`enrolledCount > 0`) e a `version` no banco deve corresponder à versão lida.
* **Pós-condições (Garantias):**
  * O saldo `enrolledCount` é incrementado (`+1`) ou decrementado (`-1`) atomicamente junto com o incremento da coluna de controle `version = version + 1` (*Optimistic Locking* — ADR-003).
  * Caso outra transação simultânea tenha alterado a mesma turma milissegundos antes, o banco rejeita a escrita e lança `OptimisticLockError`, garantindo que `enrolledCount` jamais ultrapasse `maxCapacity`.

### Operação: Transicionar Ciclo de Vida da Turma (`ClassroomGroup.startClasses` / `close` / `cancel`)
* **Atores Autorizados:** `COORDINATOR`
* **Pré-condições (Restrições):**
  * Para iniciar aulas (`startClasses`): a turma deve estar em `OPEN` e possuir ao menos uma disciplina ofertada com professor alocado.
  * Para encerrar (`close`): a turma deve estar em `IN_PROGRESS` e todas as aulas agendadas (`SCHEDULED`) e matrículas ativas vinculadas devem ter sido devidamente concluídas.
  * Para cancelar (`cancel`): a turma deve estar estritamente em `OPEN` e não pode possuir matrículas `ACTIVE` vinculadas sem prévio cancelamento/remanejamento.
* **Pós-condições (Garantias):**
  * O status da turma transita conforme a máquina de estados da Seção 6.5 (`IN_PROGRESS`, `CLOSED` ou `CANCELED`), atualizando `updatedAt`.

## 5.7 Contratos de Relatórios (Reports)

### Operação: Solicitar Geração de Relatório (`Report.create` / `RequestReportService.execute`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, `TEACHER` (restrito aos relatórios pedagógicos das suas próprias turmas e disciplinas)
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`).
  * O solicitante (`requestedById`) deve referenciar um `Member` com status `ACTIVE` e perfil compatível com o escopo do `ReportType` solicitado.
  * O tipo (`type`) e o formato (`format`: `CSV` ou `PDF`) devem ser valores válidos dos respectivos enums.
  * Os filtros obrigatórios em `parameters` (ex.: `classroomGroupId`, `academicTerm` ou intervalo de datas) devem ser válidos e respeitar as regras de isolamento de acesso (*Ownership* — um professor não pode solicitar relatório de turma de outro docente).
* **Pós-condições (Garantias):**
  * Uma nova entidade `Report` é persistida com identificador `UUIDv7` e status inicial `PENDING`, registrando `requestedById`, `type`, `format` e `parameters`.
  * Caso o volume estimado seja inferior a **1.000 registros**, o relatório pode ser entregue de forma síncrona/imediata; caso seja **igual ou superior a 1.000 registros**, permanece enfileirado em `PENDING` para processamento assíncrono em lotes de 250 registros (*worker* em background — ADR-006).

### Operação: Processar Job de Relatório em Lotes (`Report.startProcessing` / `ProcessReportJobService.execute`)
* **Atores Autorizados:** *Worker* em segundo plano (processo interno assíncrono)
* **Pré-condições (Restrições):**
  * O relatório deve estar com status `PENDING` (ou `PROCESSING` em cenário de retomada após falha/interrupção).
  * O job é capturado de forma exclusiva no PostgreSQL via `SELECT ... FOR UPDATE SKIP LOCKED` para evitar execução dupla concorrente.
* **Pós-condições (Garantias):**
  * O status transita para `PROCESSING` e `startedAt` é registrado.
  * Os dados são extraídos e formatados em lotes de até **250 registros**, salvando checkpoints de progresso (`progress` e `lastProcessedCursor`) no banco a cada lote para permitir retomada resiliente sem reprocessar desde o início em caso de queda.

### Operação: Concluir ou Falhar Geração de Relatório (`Report.complete` / `Report.fail`)
* **Atores Autorizados:** *Worker* em segundo plano
* **Pré-condições (Restrições):**
  * O relatório deve estar no estado `PROCESSING`.
  * Para conclusão (`complete`): o arquivo CSV ou PDF deve ter sido enviado com sucesso ao *Object Storage* (Amazon S3), possuindo `fileUrl` válido, `fileSizeBytes > 0` e data de expiração `expiresAt` definida.
  * Para falha (`fail`): deve ser informada uma mensagem descritiva do erro em `errorMessage`.
* **Pós-condições (Garantias):**
  * Na conclusão, o status transita para `COMPLETED`, registrando `fileUrl`, `fileSizeBytes`, `completedAt` e `expiresAt`, e emitindo o evento `ReportCompleted` para notificação do solicitante.
  * Na falha, o status transita para `FAILED`, registrando `errorMessage` e `completedAt`, e emitindo o evento `ReportFailed`.

### Operação: Baixar Relatório Gerado (`Report.isReadyForDownload` / `ReportsService.downloadReport`)
* **Atores Autorizados:** O próprio solicitante (`requestedById`) ou `COORDINATOR`
* **Pré-condições (Restrições):**
  * O relatório deve existir e o ator deve possuir permissão de acesso ao artefato.
  * O status do relatório deve ser `COMPLETED` e a data atual deve ser anterior a `expiresAt` (`isReadyForDownload() === true`).
* **Pós-condições (Garantias):**
  * É fornecida uma URL pré-assinada (*Presigned URL*) de curta duração (15 minutos) apontando para o arquivo no Amazon S3 para download direto pelo navegador.
  * Caso o relatório ainda esteja em `PENDING` ou `PROCESSING`, o sistema informa o status/progresso atual sem disponibilizar download; caso esteja `EXPIRED`, o download é bloqueado.

### Operação: Expirar Relatório Vencido (`Report.expire` / `ReportsService.expireReport`)
* **Atores Autorizados:** Rotina de limpeza / *Worker* agendado (diariamente às 02h00, fora do horário de expediente)
* **Pré-condições (Restrições):**
  * O relatório deve estar no estado `COMPLETED` e o prazo de retenção `expiresAt` deve ter sido ultrapassado.
* **Pós-condições (Garantias):**
  * O objeto físico é removido do bucket no Amazon S3 e o status do registro transita para `EXPIRED` com `fileUrl = null`, impedindo novos downloads do artefato expirado.

---
# 6. Máquinas de Estados

## 6.1 Ciclo de Vida da Matrícula (EnrollmentStatus)

* **Estados Válidos:** `PENDING`, `ACTIVE`, `LOCKED`, `CANCELED`, `COMPLETED`, `FAILED`.
* **Estado Inicial:** `PENDING`.
* **Estados Terminais:** `CANCELED`, `COMPLETED`, `FAILED`.
* **Transições Permitidas:**
  * `PENDING` → `ACTIVE`: Efetivação da matrícula após validação documental/administrativa e reserva de vaga na turma (`ClassroomGroup`).
  * `PENDING` → `CANCELED`: Cancelamento da solicitação de matrícula antes da ativação (exige `statusReason` não vazio).
  * `ACTIVE` → `LOCKED`: Trancamento temporário da matrícula (libera a vaga na turma; `statusReason` opcional).
  * `ACTIVE` → `CANCELED`: Cancelamento da matrícula ativa durante o período letivo (libera a vaga na turma; exige `statusReason` não vazio).
  * `ACTIVE` → `COMPLETED`: Encerramento da matrícula por aprovação nas disciplinas/atividades do período.
  * `ACTIVE` → `FAILED`: Encerramento da matrícula por reprovação (nota ou frequência abaixo do mínimo).
  * `LOCKED` → `ACTIVE`: Reativação da matrícula trancada em período subsequente ou vigente com vaga disponível.
  * `LOCKED` → `CANCELED`: Cancelamento definitivo de uma matrícula que encontrava-se trancada (exige `statusReason` não vazio).
* **Transições Proibidas (Inválidas):**
  * Qualquer transição partindo de estados terminais (`CANCELED`, `COMPLETED`, `FAILED`) para qualquer outro estado.
  * `PENDING` → `LOCKED`, `PENDING` → `COMPLETED`, `PENDING` → `FAILED` (a matrícula precisa estar `ACTIVE` para ser trancada ou encerrada por conclusão/reprovação).
  * `LOCKED` → `COMPLETED`, `LOCKED` → `FAILED` (deve ser reativada para `ACTIVE` antes do encerramento letivo).

## 6.2 Ciclo de Vida da Aula (LessonStatus)

* **Estados Válidos:** `SCHEDULED`, `TAUGHT`, `CANCELED`.
* **Estado Inicial:** `SCHEDULED`.
* **Estados Terminais:** `TAUGHT`, `CANCELED`.
* **Transições Permitidas:**
  * `SCHEDULED` → `TAUGHT`: Aula efetivamente ministrada (exige data não futura e conteúdo preenchido; habilita a chamada dos alunos matriculados).
  * `SCHEDULED` → `CANCELED`: Aula cancelada antes de sua realização (libera horário e remove pendência de chamada).
* **Transições Proibidas (Inválidas):**
  * Qualquer transição partindo de `TAUGHT` ou `CANCELED` (aulas realizadas ou canceladas não retornam para `SCHEDULED` nem alternam entre si).

## 6.3 Ciclo de Vida da Frequência (AttendanceStatus)

* **Estados Válidos:** `PENDING`, `PRESENT`, `ABSENT`, `PARTIAL_ABSENCE`, `EXCUSED_ABSENCE`.
* **Estado Inicial:** `PENDING`.
* **Estados Terminais:** `EXCUSED_ABSENCE`.
* **Transições Permitidas:**
  * `PENDING` → `PRESENT`: Registro inicial de presença na chamada.
  * `PENDING` → `ABSENT`: Registro inicial de falta na chamada.
  * `PENDING` → `PARTIAL_ABSENCE`: Registro inicial de ausência parcial (atraso ou saída antecipada).
  * `PRESENT` ↔ `ABSENT` ↔ `PARTIAL_ABSENCE`: Retificação de lançamento dentro das regras de permissão e prazo (ex.: correção de falta indevida para presença ou ausência parcial).
  * `ABSENT` → `EXCUSED_ABSENCE`: Abono automático após aprovação (`APPROVED`) de uma justificativa de falta (`AbsenceJustification`).
  * `PARTIAL_ABSENCE` → `EXCUSED_ABSENCE`: Abono automático após aprovação (`APPROVED`) de justificativa vinculada a falta parcial.
* **Transições Proibidas (Inválidas):**
  * Qualquer transição direta de `PENDING` → `EXCUSED_ABSENCE` sem registro prévio de falta/ausência parcial e deferimento de justificativa.
  * Qualquer alteração a partir de `EXCUSED_ABSENCE` (uma vez abonada via justificativa aprovada, a frequência não é revertida para falta).
  * Retorno de `PRESENT`, `ABSENT` ou `PARTIAL_ABSENCE` para `PENDING`.

## 6.4 Ciclo de Vida da Justificativa de Falta (AbsenceJustificationStatus)

* **Estados Válidos:** `PENDING`, `APPROVED`, `REJECTED`.
* **Estado Inicial:** `PENDING`.
* **Estados Terminais:** `APPROVED`, `REJECTED`.
* **Transições Permitidas:**
  * `PENDING` → `APPROVED`: Deferimento pela secretaria ou coordenação (dispara a transição da `Attendance` vinculada para `EXCUSED_ABSENCE`).
  * `PENDING` → `REJECTED`: Indeferimento pela secretaria ou coordenação com registro de `response` (mantém a `Attendance` em `ABSENT` ou `PARTIAL_ABSENCE`).
* **Transições Proibidas (Inválidas):**
  * Qualquer transição a partir de `APPROVED` ou `REJECTED` (decisões sobre justificativas são definitivas).

## 6.5 Ciclo de Vida da Turma (ClassroomGroupStatus)

* **Estados Válidos:** `OPEN`, `IN_PROGRESS`, `CLOSED`, `CANCELED`.
* **Estado Inicial:** `OPEN`.
* **Estados Terminais:** `CLOSED`, `CANCELED`.
* **Transições Permitidas:**
  * `OPEN` → `IN_PROGRESS`: Início do período letivo/aulas da turma (exige ao menos uma disciplina ofertada com professor atribuído).
  * `OPEN` → `CANCELED`: Cancelamento da turma antes do início das aulas (exige ausência de matrículas `ACTIVE` vinculadas).
  * `IN_PROGRESS` → `CLOSED`: Encerramento da turma ao término do período letivo (exige conclusão/encerramento das aulas `SCHEDULED` e matrículas ativas).
* **Transições Proibidas (Inválidas):**
  * Qualquer transição a partir de `CLOSED` ou `CANCELED`.
  * `OPEN` → `CLOSED` (uma turma aberta precisa iniciar as aulas antes de ser encerrada).

## 6.6 Ciclo de Vida do Relatório (ReportStatus)

* **Estados Válidos:** `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `EXPIRED`.
* **Estado Inicial:** `PENDING`.
* **Estados Terminais:** `FAILED`, `EXPIRED`.
* **Transições Permitidas:**
  * `PENDING` → `PROCESSING`: Início da geração do arquivo pelo *worker* (`startedAt` preenchido).
  * `PROCESSING` → `COMPLETED`: Geração concluída com sucesso e arquivo salvo no *storage* (`fileUrl`, `fileSizeBytes`, `completedAt` e `expiresAt` preenchidos).
  * `PROCESSING` → `FAILED`: Falha na geração ou exportação (`errorMessage` e `completedAt` preenchidos).
  * `FAILED` → `PENDING`: Reenfileiramento manual ou automático para nova tentativa de processamento.
  * `COMPLETED` → `EXPIRED`: Expiração do arquivo após o fim do prazo de retenção (`expiresAt`), removendo o arquivo do *storage* e bloqueando downloads.
* **Transições Proibidas (Inválidas):**
  * `PENDING` → `COMPLETED` ou `PENDING` → `EXPIRED` (deve passar por `PROCESSING` e `COMPLETED`).
  * `EXPIRED` → qualquer outro estado (arquivo expirado é definitivo; exige nova solicitação de relatório).

## 6.7 Ciclo de Vida do Pedido de Trancamento (EnrollmentLockRequestStatus)

O pedido fica na própria matrícula (`Enrollment.lockRequest`, ADR-030); `null` significa que o aluno nunca pediu.

* **Estados Válidos:** `PENDING`, `APPROVED`, `REJECTED`, `CANCELED`.
* **Estado Inicial:** `PENDING` (ao pedir).
* **Estados Terminais:** `APPROVED`, `REJECTED`, `CANCELED`. Um novo pedido, com a matrícula `ACTIVE`, substitui o terminal anterior.
* **Transições Permitidas:**
  * `PENDING` → `APPROVED`: Aprovação pela secretaria ou coordenação (tranca a matrícula e libera a vaga na mesma transação), ou trancamento direto (`PATCH .../lock`) enquanto o pedido estava pendente.
  * `PENDING` → `REJECTED`: Reprovação com parecer (`response`); a matrícula continua `ACTIVE`.
  * `PENDING` → `CANCELED`: Desistência do aluno, ou cancelamento/encerramento da matrícula (`cancel`, `complete`, `fail`) com o pedido pendente.
* **Invariante:** pedido `PENDING` só existe em matrícula `ACTIVE` (`chk_enrollments_lock_request_pending_active` no `02`).
* **Transições Proibidas (Inválidas):**
  * Qualquer decisão ou desistência sem pedido `PENDING` (`409 ENROLLMENT_LOCK_REQUEST_NOT_PENDING`).
  * Novo pedido com outro `PENDING` aberto (`409 ENROLLMENT_LOCK_REQUEST_ALREADY_PENDING`) ou com a matrícula fora de `ACTIVE`.

---
# 7. Desenho Arquitetural

## 7.1 Visão Macro (System Design e Topologia)

O sistema **Singular** segue uma arquitetura **Web cliente-servidor em nuvem (AWS)** organizada como um **Monólito Modular** com *workers* assíncronos desacoplados no mesmo *runtime* Node.js/Fastify, voltado à operação presencial do **Colégio Sanquim** (Mogi Mirim – SP):

```text
+-----------------------------------------------------------------------------+
|                          NAVEGADOR WEB (SPA React)                          |
|         Chrome, Firefox, Edge, Safari | pt-BR | HTTPS (TLS 1.2+)            |
+--------------------------------------+--------------------------------------+
                                       |
                                       | HTTPS / REST JSON + JWT Bearer
                                       v
+-----------------------------------------------------------------------------+
|                       CAMADA DE BORDA & REDE (AWS)                          |
|       TLS Termination | Rate Limiting | CORS | Request Correlation ID       |
+--------------------------------------+--------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                  APLICAÇÃO BACKEND — NODE.JS + FASTIFY                      |
|  +-----------------------------------------------------------------------+  |
|  | Monólito Modular (DDD + MVC Adaptado)                                 |  |
|  |  [Enrollments] [Lessons] [Attendance Tracking] [People Management]    |  |
|  |  [Identity & Access] [Academic Catalog] [Reports]                     |  |
|  +-----------------------------------+-----------------------------------+  |
|                                      |                                      |
|         +----------------------------+----------------------------+         |
|         | (Processos / Loops em Background no Node.js)            |         |
|         v                                                         v         |
|  +------------------------------+  +--------------------------------------+  |
|  | Report Batch Worker          |  | Daily Cleanup Job (02h00)            |  |
|  | Lotes de 250 linhas +        |  | Expira relatórios (COMPLETED ->      |  |
|  | checkpoints no PostgreSQL    |  | EXPIRED) e limpa objetos S3          |  |
|  +------------------------------+  +--------------------------------------+  |
+---------+----------------------------------------+--------------------------+
          |                                        |
          | Drizzle ORM (TCP / SSL)                | AWS SDK v3 (HTTPS)
          v                                        v
+-----------------------------------+    +------------------------------------+
|             POSTGRESQL            |    |             AMAZON S3              |
|  - Dados transacionais & auditoria|    |  - Materiais de aula (anexos)      |
|  - Fila via FOR UPDATE SKIP LOCKED|    |  - Relatórios CSV/PDF gerados      |
|  - Backup diário (30d) + PITR     |    |  - Arquivo de logs JSON (Pino)     |
+-----------------------------------+    +------------------------------------+
```

* **Operação e Janelas de Manutenção:** Atende ao expediente presencial de segunda a sexta (07h00–17h00) e sábados (07h00–14h00), utilizando o período noturno e os domingos para rotinas de limpeza/expiração, backups e manutenções.
* **Sem Mensageria ou Cache Externos:** Não há Kafka, RabbitMQ, SQS nem Redis no desenho alvo (ADR-004 e ADR-005). A comunicação entre *Bounded Contexts* ocorre de forma síncrona em memória via *Facades* explícitas, e a fila de relatórios reside diretamente no PostgreSQL.

## 7.2 Visão Micro (Arquitetura Interna e Bounded Contexts)

Cada *Bounded Context* (`Enrollments`, `Lessons`, `Attendance Tracking`, `People Management`, `Identity & Access Management`, `Academic Catalog` e `Reports`) é estruturado internamente em camadas bem definidas (**MVC Adaptado + DDD**):

* **Camada de Apresentação / Interface (Controllers & Rotas Fastify):** Recebe requisições HTTP autenticado/autorizado via RBAC, lê o Cookie `HttpOnly` de sessão e os headers `X-Idempotency-Key` e `X-Correlation-Id`, valida *payloads* de entrada e delega aos *Application Services*.
* **Camada de Aplicação (*Application Services*):** Orquestra casos de uso, valida pré-condições de negócio, coordena transações e invoca *Facades* de outros contextos quando necessário.
* **Camada de Domínio (*Aggregates*, *Entities*, *Value Objects*, *Enums*, *Domain Events*):** Encapsula invariantes e transições de estado (ex.: `Enrollment`, `Lesson`, `Attendance`, `AbsenceJustification`, `Member`, `User`, `Course`, `Subject`, `ClassroomGroup`, `Report`), sem dependências de infraestrutura.
* **Camada de Infraestrutura (*Repositories Drizzle ORM*, *Facades*, *Storage/Token Adapters*):** Implementa interfaces de repositório sobre PostgreSQL via **Drizzle ORM** e expõe contratos públicos (*Facades*) para consulta ou comando entre módulos.

```text
  HTTP Request (Fastify)
         |
         v
  [Controller / RBAC / Idempotency Middleware]
         |
         v
  [Application Service] ---> (Outro Contexto) ---> [Facade Pública]
         |                                                 |
         v                                                 v
  [Aggregate Root / Domain Model]                 [Service / Repository]
         |
         v
  [Repository Interface] <--- [Drizzle ORM Repository] ---> [PostgreSQL]
```

* **Isolamento via *Facades*:** Um *Bounded Context* nunca acessa tabelas ou repositórios internos de outro contexto diretamente; toda integração trans-contexto passa pelas *Facades* documentadas na Seção 4.
* **Matriz de costuras:** a lista completa de quem chama quem está na Seção 7.2.1.

### 7.2.1 Matriz de Costuras entre Contextos

Fonte única de quem chama quem. Cada linha é um método público de *Facade* que **outro** contexto usa. Os contratos (assinatura e DTOs) estão na seção indicada; os testes, no `04`. O `tools/specs-check.mjs` reprova o spec se um service depender de uma *Facade* sem linha aqui, se uma linha citar método inexistente ou se um teste citado não existir.

**Resumo (quantidade de métodos usados):**

| Consumidor ↓ / Provedor → | Enrollments | Lessons | Attendance Tracking | People Management | IAM | Academic Catalog | Infra (S3 e uploads) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Enrollments** | · | 1 | 2 | 3 | · | 5 | · |
| **Lessons** | 2 | · | 2 | 1 | · | 2 | 4 |
| **Attendance Tracking** | 1 | 2 | · | 1 | · | 2 | 1 |
| **People Management** | · | 1 | · | · | 5 | · | · |
| **IAM** | · | · | · | 2 | · | · | · |
| **Academic Catalog** | 2 | 2 | · | 1 | · | · | · |
| **Reports** | 1 | 1 | 1 | 2 | · | 2 | 5 |

**Detalhe:**

| Provedor | `Facade.método` | Consumidores (contexto: service) | Testes (`04`) |
| :--- | :--- | :--- | :--- |
| Enrollments | `EnrollmentsFacade.listActiveStudentsForClassroomSubject` | Lessons: `MarkLessonAsTaughtService` | `IT-FAC-03`, `E2E-01` |
|  | `EnrollmentsFacade.validateActiveStudentEnrollment` | Lessons: `GetLessonDetailsService`, `ListTaughtLessonsHistoryService`, `ListLessonsService`<br>Attendance Tracking: `RecordAttendanceService`, `GetStudentAttendanceSummaryService` | `IT-FAC-13`, `IT-FAC-14`, `IT-FAC-16`, `IT-SEC-02`, `IT-LES-02` |
|  | `EnrollmentsFacade.hasActiveEnrollmentsForClassroom` | Academic Catalog: `CloseClassroomGroupService`, `CancelClassroomGroupService` | `IT-FAC-20` |
|  | `EnrollmentsFacade.hasActiveEnrollmentsForSubject` | Academic Catalog: `RemoveCourseSubjectService` | `IT-FAC-20` |
|  | `EnrollmentsFacade.getEnrollmentSnapshotsForReport` | Reports: `ReportsDataExtractorFacade` | `IT-FAC-24` |
| Lessons | `LessonsFacade.hasScheduledLessonsForEnrollment` | Enrollments: `ConcludeEnrollmentService` | `IT-FAC-09` |
|  | `LessonsFacade.hasScheduledLessonsForTeacher` | People Management: `InactivateMemberService`; IAM: `InactivateUserService` (ADR-033) | `IT-FAC-05`, `IT-FAC-29` |
|  | `LessonsFacade.hasLessonsForSubjectInCourse` | Academic Catalog: `RemoveCourseSubjectService` | `IT-FAC-20` |
|  | `LessonsFacade.areAllScheduledLessonsCompletedForClassroom` | Academic Catalog: `CloseClassroomGroupService` | `IT-FAC-20` |
|  | `LessonsFacade.validateLessonForAttendance` | Attendance Tracking: `RecordAttendanceService`, `UpdateAttendanceService`, `RequestAbsenceJustificationService`, `ApproveAbsenceJustificationService`, `RejectAbsenceJustificationService` | `IT-FAC-14`, `IT-FAC-15`, `IT-FAC-25` |
|  | `LessonsFacade.listTaughtLessonIdsForClassroomSubject` | Attendance Tracking: `ApproveAbsenceJustificationService`, `RejectAbsenceJustificationService`, `GetStudentAttendanceSummaryService` | `IT-FAC-25` |
|  | `LessonsFacade.validateStudentLessonAccess` | — (sem consumidor em outro contexto) | `IT-FAC-13` |
|  | `LessonsFacade.getLessonsForReport` | Reports: `ReportsDataExtractorFacade` | `IT-FAC-24` |
| Attendance Tracking | `AttendanceTrackingFacade.evaluateEnrollmentAttendanceClosure` | Enrollments: `ConcludeEnrollmentService` | `IT-FAC-09` |
|  | `AttendanceTrackingFacade.synchronizeEnrollmentSubjects` | Enrollments: `UpdateEnrollmentSubjectsService` | `IT-FAC-30` |
|  | `AttendanceTrackingFacade.initializeLessonAttendance` | Lessons: `MarkLessonAsTaughtService` | `IT-FAC-03`, `E2E-01` |
|  | `AttendanceTrackingFacade.cancelLessonAttendancePendencies` | Lessons: `CancelLessonService` | `IT-FAC-12` |
|  | `AttendanceTrackingFacade.getAttendanceRecordsForReport` | Reports: `ReportsDataExtractorFacade` | `IT-FAC-24` |
| People Management | `PeopleManagementFacade.validateMemberForEnrollment` | Enrollments: `CreateEnrollmentService` | `IT-FAC-08`, `E2E-02` |
|  | `PeopleManagementFacade.validateStudentMembership` | Enrollments: `GetEnrollmentService` | `IT-SEC-02` |
|  | `PeopleManagementFacade.validateTeacherForAssignment` | Lessons: `ScheduleLessonService`<br>Academic Catalog: `OfferClassroomSubjectService`, `AssignClassroomTeacherService` | `IT-FAC-11` |
|  | `PeopleManagementFacade.findMemberByUserId` | IAM: `AuthenticateUserService`, `GetCurrentUserService`, `InactivateUserService` | `IT-FAC-19`, `IT-IAM-02`, `IT-FAC-29` |
|  | `PeopleManagementFacade.validateRequesterScope` | Reports: `RequestReportService` | `IT-FAC-22` |
|  | `PeopleManagementFacade.getMembersForReport` | Reports: `ReportsDataExtractorFacade` | `IT-FAC-24` |
|  | `PeopleManagementFacade.getMemberContacts` | Enrollments: `ListEnrollmentsService`<br>Attendance Tracking: `GetStudentAttendanceSummaryService`, `ListAbsenceJustificationsService` | `IT-FAC-27` |
|  | `PeopleManagementFacade.findLinkedUserIds` | IAM: `IamFacade` | `IT-FAC-31` |
| IAM | `IamFacade.validateUserForMemberLink` | People Management: `RegisterMemberService`, `LinkUserToMemberService` | `IT-FAC-17` |
|  | `IamFacade.listAvailableUsersForMemberLink` | People Management: `ListLinkableUsersService` | `IT-FAC-31` |
|  | `IamFacade.syncMemberEmail` | People Management: `UpdateMemberDetailsService` | `IT-FAC-18` |
|  | `IamFacade.revokeUserAccessForMember` | People Management: `InactivateMemberService` | `IT-FAC-05` |
|  | `IamFacade.restoreUserAccessForMember` | People Management: `ReactivateMemberService` | `IT-FAC-05` |
| Academic Catalog | `AcademicCatalogFacade.validateEnrollmentSelection` | Enrollments: `CreateEnrollmentService`, `AddEnrollmentSubjectService`, `UpdateEnrollmentSubjectsService` | `IT-FAC-06`, `E2E-02` |
|  | `AcademicCatalogFacade.getClassroomSeatState` | Enrollments: `ActivateEnrollmentService`, `ReactivateEnrollmentService` | `IT-FAC-01`, `IT-FAC-10` |
|  | `AcademicCatalogFacade.reserveClassroomSeat` | Enrollments: `ActivateEnrollmentService`, `ReactivateEnrollmentService` | `IT-FAC-01`, `IT-FAC-10`, `CONC-01` |
|  | `AcademicCatalogFacade.releaseClassroomSeat` | Enrollments: `LockEnrollmentService`, `CancelEnrollmentService`, `ApproveEnrollmentLockRequestService` | `IT-FAC-02`, `IT-ENR-01`, `E2E-03` |
|  | `AcademicCatalogFacade.getTermMinimumRequirements` | Enrollments: `RemoveEnrollmentSubjectService`, `UpdateEnrollmentSubjectsService` | `IT-FAC-07` |
|  | `AcademicCatalogFacade.validateClassroomAndSubjectForLesson` | Lessons: `ScheduleLessonService` | `IT-FAC-11`, `CONC-04` |
|  | `AcademicCatalogFacade.getAttendanceMinimumThreshold` | Attendance Tracking: `GetStudentAttendanceSummaryService` | `IT-FAC-16` |
|  | `AcademicCatalogFacade.validateTeacherScope` | Lessons: `ListTaughtLessonsHistoryService`, `ListLessonsService`<br>Attendance Tracking: `GetStudentAttendanceSummaryService`<br>Reports: `RequestReportService` | `IT-FAC-21`, `IT-FAC-22`, `IT-LES-02` |
|  | `AcademicCatalogFacade.getLessonDisplayLabels` | Lessons: `ListLessonsService` | `IT-LES-02` |
|  | `AcademicCatalogFacade.getClassroomOccupancyForReport` | Reports: `ReportsDataExtractorFacade` | `IT-FAC-24` |
| Infraestrutura (S3) | `FileUploadFacade.reserveUpload` | — (rota `POST /api/v1/files/upload-requests`, Seção 4.8.5) | `IT-FILE-01` |
| | `FileUploadFacade.consumeUpload` | Lessons: `AttachLessonMaterialService`<br>Attendance Tracking: `RequestAbsenceJustificationService` | `IT-FILE-02`, `IT-FAC-15`, `IT-FAC-26` |
| | `FileUploadFacade.releaseFile` | Lessons: `RemoveLessonMaterialService` | `IT-FAC-26` |
| | `FileUploadFacade.findAttachedFiles` | Lessons: `GetLessonDetailsService` | `IT-FAC-28`, `IT-LES-01` |
| | `FileUploadFacade.purgeExpiredUploads` | — (job de limpeza a cada 5 minutos) | `IT-FILE-03` |
| | `ObjectStorageFacade.createUploadForm` | Infraestrutura: `FileUploadFacade` | `IT-FILE-01` |
| | `ObjectStorageFacade.getObjectMetadata` | Infraestrutura: `FileUploadFacade`<br>Reports: `CompleteOrFailReportService` | `IT-FILE-02`, `IT-FAC-23` |
| | `ObjectStorageFacade.putObject` | Reports: `ProcessReportJobService` | `IT-FAC-23`, `IT-REP-02` |
| | `ObjectStorageFacade.getObject` | Reports: `ProcessReportJobService` | `IT-FAC-23`, `IT-REP-02` |
| | `ObjectStorageFacade.createDownloadUrl` | Lessons: `GetLessonDetailsService`<br>Reports: `DownloadReportService` | `IT-FAC-22`, `IT-FAC-26`, `IT-LES-01`, `IT-SEC-03` |
| | `ObjectStorageFacade.deleteObject` | Infraestrutura: `FileUploadFacade`<br>Reports: `ProcessReportJobService`, `ExpireReportService` | `IT-FILE-03`, `IT-REP-03` |

**Onde está cada contrato e cada *stub*:**

| Facade | Contrato (01) | Contrato no código | *Stub* para quem consome |
| :--- | :--- | :--- | :--- |
| `EnrollmentsFacade` | 4.1.18 | `src/modules/enrollments/facades/<nome>-contract.ts` | `src/test-support/stub-enrollments-facade.ts` |
| `LessonsFacade` | 4.2.15 | `src/modules/lessons/facades/<nome>-contract.ts` | `src/test-support/stub-lessons-facade.ts` |
| `AttendanceTrackingFacade` | 4.3.15 | `src/modules/attendance-tracking/facades/<nome>-contract.ts` | `src/test-support/stub-attendance-tracking-facade.ts` |
| `PeopleManagementFacade` | 4.4.14 | `src/modules/people-management/facades/<nome>-contract.ts` | `src/test-support/stub-people-management-facade.ts` |
| `IamFacade` | 4.5.15 | `src/modules/identity-access-management/facades/<nome>-contract.ts` | `src/test-support/stub-iam-facade.ts` |
| `AcademicCatalogFacade` | 4.6.30 | `src/modules/academic-catalog/facades/<nome>-contract.ts` | `src/test-support/stub-academic-catalog-facade.ts` |
| `ObjectStorageFacade` | 4.8.1 | `src/shared/storage/object-storage-facade.ts` | `src/test-support/stub-object-storage-facade.ts` |
| `FileUploadFacade` | 4.8.5 | `src/shared/storage/file-upload-facade.ts` | `src/test-support/stub-file-upload-facade.ts` |

### 7.2.2 Facades Internas (não são costuras)

Usadas só pelos services do próprio contexto. Não entram na matriz e **não têm stub**: o próprio slice as implementa.

| Facade | Contexto | Seção |
| :--- | :--- | :--- |
| `EnrollmentsQueryFacade` | Enrollments | 4.1.17 |
| `LessonsQueryFacade` | Lessons | 4.2.18 |
| `AttendanceQueryFacade` | Attendance Tracking | 4.3.17 |
| `PeopleQueryFacade` | People Management | 4.4.15 |
| `IamQueryFacade`, `TokenSignerFacade` | IAM | 4.5.13, 4.5.14 |
| `AcademicCatalogQueryFacade` | Academic Catalog | 4.6.32 |
| `ReportsQueryFacade`, `ReportsDataExtractorFacade`, `ReportRendererFacade` | Reports | 4.7.16 a 4.7.18 |

### 7.2.3 Do Stub à Facade Real (ADR-023)

Quem consome um contexto que ainda não existe não espera: trabalha contra um *stub* com o contrato exato e troca pela *Facade* real no fim.

1. **Contrato em TypeScript no contexto provedor:** `src/modules/<provedor>/facades/<nome>-contract.ts`, cópia literal da assinatura e dos DTOs da seção indicada acima. Quem precisar primeiro cria o arquivo; o dono é o contexto provedor. O consumidor pode declarar só o recorte que usa (`Pick<Contrato, 'metodo'>`), como o IAM faz em `people-management/facades/member-lookup-contract.ts`.
2. **O service consumidor tipa a dependência com a interface do contrato**, nunca com a classe do *stub* nem com a classe real.
3. **Stub estrito** em `src/test-support/stub-<provedor>-facade.ts`, implementando a interface (regra 1.2.2 do `04`): valida a entrada como a real, devolve só o que foi semeado, devolve cópias, registra chamadas e permite injetar falha. Modelo: `stub-people-management-facade.ts`.
4. **A *Facade* real declara `implements` do contrato:** qualquer divergência de assinatura vira erro de compilação.
5. **A troca é só na composição:** `src/server.ts`/`src/bootstrap.ts` passam a instância real em vez do *placeholder* (marcado com `TODO(step5)`). Nenhum service, controller ou teste de unidade muda.
6. **Antes de trocar**, rode os testes da coluna "Testes" das linhas afetadas com a *Facade* real. Precisa mudar um contrato? Primeiro o `01` (seção do contrato e esta matriz), depois o código, depois os *stubs*.

> **Regra para agentes:** não invente método, campo ou DTO de *Facade*. Se o seu slice precisa de algo que não está na matriz, pare e peça a inclusão no `01` antes de implementar.

## 7.3 Estratégia de Persistência e Banco de Dados

* **SGBD e ORM:** **PostgreSQL** gerenciado no Amazon RDS acessado via **Drizzle ORM** (ADR-007), com transações ACID e suporte a `tx` compartilhada nas operações críticas.
* **Chaves Primárias (`UUIDv7`):** Todas as entidades principais utilizam **`UUIDv7`** (ADR-008), combinando unicidade global com ordenação temporal natural para reduzir fragmentação de índices B-Tree.
* **Controle de Concorrência Otimista (*Optimistic Locking*):** Aplicado em `ClassroomGroup` (`version` integer) durante `reserveSeat` e `releaseSeat` (ADR-003): o `UPDATE` exige `WHERE classroom_group_id = :id AND version = :expectedVersion` e incrementa `version = version + 1`. Conflitos lançam erro de concorrência (`409` / `OptimisticLockError`) sem *overbooking*.
* **Fila de Relatórios e Checkpoints no PostgreSQL:** A tabela de *jobs* de relatórios atua como fila concorrente usando `SELECT ... FOR UPDATE SKIP LOCKED` e persiste `progress` e `last_processed_cursor` a cada lote de **250 registros** (ADR-006).
* **Indexação, Paginação e Backup:** Índices B-Tree compostos nas chaves de consulta frequentes (turma/período, aluno/status, data/horário de aula, `idempotency_key`), paginação `page`/`limit` (`LIMIT`/`OFFSET`) com índices adequados (ADR-004 e ADR-020; o cursor existe apenas nos checkpoints do worker de relatórios, ADR-006), backup diário automatizado com retenção de 30 dias e *Point-in-Time Recovery* (PITR).

## 7.4 Segurança, Autenticação e Observabilidade

* **Autenticação e RBAC:** Autenticação por e-mail e senha com hash **`Argon2id`** e emissão de **JWT** contendo `userId`, `memberId` (quando vinculado) e `role` (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`). Rotas e serviços aplicam verificação de perfil (*RBAC*) e propriedade/escopo (*ownership*, ex.: aluno acessa apenas seus dados; professor acessa apenas suas turmas/aulas).
* **Idempotência:** Operações de criação e mudança de estado críticas exigem `X-Idempotency-Key` (`UUIDv4`) no header e/ou restrições únicas (`UNIQUE`) no banco de dados (ADR-009), garantindo que retentativas de rede não dupliquem matrículas, aulas, membros, usuários, turmas ou relatórios.
* **Auditoria e LGPD:** Eventos críticos de alteração de estado registram de forma imutável (*append-only*) autor, timestamp (`UTC`), `correlationId` e motivo/parecer quando aplicável. Tráfego via HTTPS (TLS 1.2+), dados protegidos em repouso e *redaction* de campos sensíveis (senhas, tokens, documentos/CPF) nos logs.
* **Observabilidade (Pino + S3 + CLI Local):** Logs estruturados em JSON emitidos com **Pino** (incluindo `correlationId`, `userId`/`memberId` quando autenticado, contexto e nível), arquivados em lote no **Amazon S3** e inspecionados localmente via **script CLI** (ADR-010), sem dependência de APM pago ou AWS Athena.

## 7.5 Registros de Decisão Arquitetural (ADRs)

### ADR-001: Escolha da Stack Tecnológica (React + Node.js/Fastify + PostgreSQL)
* **Contexto:** O sistema exige uma interface web responsiva em `pt-BR` para secretaria, coordenação, professores e alunos, combinada a um backend transacional com regras de domínio consistentes e operação em nuvem AWS.
* **Decisão:** Adotar **React** no frontend SPA, **Node.js com Fastify** no backend e **PostgreSQL** (Amazon RDS) como banco relacional principal, complementado por **Amazon S3** para arquivos/relatórios/logs.
* **Consequências:** Padronização em TypeScript em toda a aplicação, alta produtividade, baixo *overhead* de runtime com Fastify e garantias relacionais/transacionais nativas do PostgreSQL.

### ADR-002: Adoção de MVC Adaptado com DDD e Isolamento via Facades
* **Contexto:** O domínio possui regras de negócio ricas em múltiplos subdomínios (*Enrollments*, *Lessons*, *Attendance Tracking*, *People Management*, *IAM*, *Academic Catalog* e *Reports*) que precisam evoluir sem acoplamento direto entre tabelas ou entidades internas.
* **Decisão:** Organizar cada *Bounded Context* como um módulo de um **Monólito Modular** com camadas de interface (controllers), aplicação (*Application Services*), domínio (*Aggregates*, *Entities*, *Enums*) e infraestrutura (*Repositories* e *Facades*), restringindo a colaboração entre contextos a *Facades* explícitas.
* **Consequências:** Alta coesão de domínio e clareza de fronteiras sem a complexidade operacional de microsserviços distribuídos; exige disciplina para não vazar modelos internos pelas *Facades*.

### ADR-003: Controle de Concorrência Otimista no Saldo de Vagas
* **Contexto:** Durante períodos de matrícula, múltiplas solicitações podem tentar ativar ou reativar matrículas na mesma `ClassroomGroup` simultaneamente.
* **Decisão:** Utilizar controle de concorrência otimista (*Optimistic Locking*) baseado na coluna `version` da `ClassroomGroup`, validando `version = expectedVersion` e incrementando `version` na atualização de `enrolledCount`.
* **Consequências:** Evita *overbooking* de vagas com simplicidade e sem *locks* longos de aplicação; exige tratamento explícito de conflito (`409` / `OptimisticLockError`) e retentativa controlada quando apropriado.

### ADR-004: Estratégia de Indexação e Paginação (Sem Cache Distribuído)
* **Contexto:** O sistema opera em horário letivo definido com carga moderada e requisitos de consulta em até 500 ms (p95), onde adicionar um cluster Redis aumentaria custo e invalidação de cache.
* **Decisão:** Não utilizar cache distribuído (Redis/Memcached), apoiando-se em índices B-Tree bem desenhados no PostgreSQL e consultas paginadas no padrão único `page`/`limit` definido no ADR-020.
* **Consequências:** Menor complexidade de infraestrutura e dados sempre frescos por leitura direta no PostgreSQL; exige monitoramento contínuo de planos de execução em consultas com filtros compostos e agregações.

### ADR-005: Comunicação Síncrona em Memória entre Módulos (Sem Mensageria Externa)
* **Contexto:** As integrações entre *Bounded Contexts* no fluxo principal ocorrem dentro do mesmo processo da aplicação e exigem feedback imediato de validação ou consistência.
* **Decisão:** Realizar a comunicação entre módulos de forma síncrona em memória por meio de chamadas diretas às *Facades* (e transações locais quando aplicável), sem introduzir *brokers* externos (RabbitMQ, Kafka, SQS).
* **Consequências:** Fluxos determinísticos, depuração direta e menor custo operacional; exige atenção a timeouts e à não criação de dependências circulares síncronas entre contextos.

### ADR-006: Geração Assíncrona de Relatórios com Fila e Checkpoints no PostgreSQL
* **Contexto:** Relatórios grandes (≥ 1.000 linhas) em CSV ou PDF podem demorar e consumir memória se processados de uma única vez na requisição HTTP.
* **Decisão:** Executar relatórios < 1.000 linhas de forma síncrona/imediata e processar relatórios ≥ 1.000 linhas de forma assíncrona por um *worker* em background que captura jobs via `SELECT ... FOR UPDATE SKIP LOCKED` no PostgreSQL, processa em lotes de **250 registros** com checkpoints (`progress` e `lastProcessedCursor`) e envia o artefato final ao **Amazon S3**.
* **Consequências:** Resiliência a falhas ou reinícios (retomada a partir do último checkpoint de 250 linhas) e uso controlado de memória sem serviço de fila externo; exige rotina de expiração dos arquivos no S3 após o TTL.

### ADR-007: Adoção do Drizzle ORM como Camada de Acesso a Dados
* **Contexto:** A camada de persistência precisa de tipagem forte em TypeScript, controle explícito sobre SQL/transações e baixa sobrecarga em consultas.
* **Decisão:** Adotar o **Drizzle ORM** como implementação padrão dos repositórios PostgreSQL em todos os *Bounded Contexts*.
* **Consequências:** Consultas previsíveis, boa aderência ao modelo relacional e suporte direto a transações e *optimistic locking*; requer padronização de mapeamentos entre *snapshots* de domínio e linhas do banco.

### ADR-008: Adoção de UUIDv7 para Chaves Primárias
* **Contexto:** Identificadores únicos globais são necessários para entidades de domínio sem expor sequências numéricas previsíveis, mantendo boa performance de escrita/indexação no PostgreSQL.
* **Decisão:** Padronizar **`UUIDv7`** como formato de identificador primário das entidades principais do sistema.
* **Consequências:** Combina unicidade global com ordenação cronológica aproximada, reduzindo dispersão em índices B-Tree em comparação ao UUIDv4 aleatório.

### ADR-009: Idempotência via Header HTTP e Restrição Única nas Tabelas de Domínio/Auditoria
* **Contexto:** Conexões instáveis ou retentativas automáticas de clientes/workers podem reenviar comandos de criação ou alteração de estado.
* **Decisão:** Exigir `X-Idempotency-Key` (`UUIDv4`) nas operações idempotentes e reforçar a garantia no banco com índices/restrições únicas (`UNIQUE`), retornando o resultado da operação original em retentativas.
* **Consequências:** Previne duplicação de matrículas, aulas, cadastros e *jobs* sob concorrência ou retentativas; exige armazenamento e consulta indexada da chave de idempotência.

### ADR-010: Observabilidade com Pino, S3 Log Archive e Script CLI Local (Sem APM ou AWS Athena)
* **Contexto:** O orçamento e a escala do projeto não justificam ferramentas de APM proprietárias ou consultas serverless analíticas sobre logs no S3.
* **Decisão:** Padronizar logs estruturados com **Pino** (com `correlationId` e *redaction* de dados sensíveis), arquivar arquivos de log no **Amazon S3** e utilizar um **script CLI local** para filtragem e inspeção quando necessário.
* **Consequências:** Baixo custo e rastreabilidade ponta a ponta por `correlationId` em logs estruturados; análise histórica mais profunda exige baixar/filtrar arquivos localmente via CLI.

> **ADRs 011 a 021:** registram decisões tomadas durante a implementação do slice de IAM que antes existiam apenas em comentários do código (marcadas como A1 a A8, B3, B6 e B7). As que dizem "todos os Bounded Contexts" valem como regra para os próximos slices.

### ADR-011: Hash de Senha `Argon2id` Assíncrono (antiga A1)
* **Contexto:** O hash `Argon2id` é assíncrono em Node.js e tem custo configurável.
* **Decisão:** `User.create()` e `User.updateAuthenticationPair()` são assíncronos (`Promise<User>` / `Promise<void>`). Os parâmetros padrão seguem a recomendação OWASP (`19456 KiB`, `timeCost 2`, `parallelism 1`) e podem ser ajustados por ambiente (`PASSWORD_HASH_*`). Senha: mínimo de 8 caracteres.
* **Consequências:** Fábricas de domínio que dependem de hash devolvem `Promise`; os testes unitários reduzem o custo do hash para manter a suíte rápida.

### ADR-012: Sessão Stateless com JWT em Cookie `HttpOnly` (antiga A5)
* **Contexto:** Consultar o banco em toda requisição para checar a sessão aumenta a latência sem ganho proporcional para o porte do sistema.
* **Decisão:** O JWT (HS256, com `iss`, `aud`, `exp`, `userId`, `memberId`, `role`, `correlationId`) é verificado **em memória** pelo `AccessTokenVerifier`, sem consulta ao banco. O status da conta só é checado no login. `POST /api/v1/auth/logout` apenas expira o cookie no cliente; não há estado de sessão no servidor.
* **Consequências:** Inativação de conta e troca de senha só têm efeito no próximo login (no pior caso, após o TTL do token, padrão de 8 horas). Nenhum endpoint deve prometer "revogação imediata da sessão".

### ADR-013: Chave de Idempotência e Trilha de Auditoria em Todos os Comandos (antigas A3 e A4)
* **Contexto:** O ADR-009 exige `X-Idempotency-Key` em toda escrita, mas os DTOs de atualização e mudança de status não carregavam a chave.
* **Decisão:** Todo `Input` de *Application Service* ou *Facade* de comando (criação, atualização, mudança de status) recebe `idempotencyKey`. Criações gravam a chave na própria tabela; atualizações gravam na tabela *append-only* `<bc>_audit_events`/`<bc>_events`. No IAM, `iam_audit_events.details` é `JSONB NOT NULL DEFAULT '{}'` e guarda metadados não sensíveis (ex.: `{"role":"TEACHER"}` na criação).
* **Consequências:** Vale para **todos** os Bounded Contexts. Quem chama uma *Facade* de comando repassa a chave da própria operação.

### ADR-014: Hierarquia de Perfis na Gestão de Contas (antiga A6)
* **Contexto:** O RBAC por rota não basta: `ADMINISTRATIVE_STAFF` e `COORDINATOR` acessam as mesmas rotas de gestão de contas, mas com alcances diferentes.
* **Decisão:** `COORDINATOR` gerencia todas as contas; `ADMINISTRATIVE_STAFF` gerencia todas, exceto contas `COORDINATOR`; `STUDENT` e `TEACHER` só alteram as próprias credenciais; o titular sempre pode alterar as próprias credenciais. A regra vive no domínio (`UserAccessPolicy`) e os DTOs de comando recebem `actorRole`. **Consultar não é gerenciar:** a listagem de contas (ADR-020) mostra todas as contas aos dois perfis.
* **Consequências:** Violações devolvem `403 FORBIDDEN`. O RBAC por rota continua como primeira barreira.

### ADR-015: Constraints `UNIQUE` Nomeadas e Semântica de Replay (antiga A7)
* **Contexto:** Um erro `23505` do PostgreSQL não diz, por si só, se a violação foi de negócio (e-mail duplicado) ou de idempotência (retentativa).
* **Decisão:** Toda constraint `UNIQUE` tem nome explícito (`uq_<tabela>_<coluna>`) e o repositório decide pelo nome. A chave de idempotência sempre decide primeiro: mesma chave + mesmo alvo + mesmo tipo de operação = **replay** (devolve o resultado original, sem novo efeito); mesma chave usada por outra operação = `422 <BC>_IDEMPOTENCY_KEY_CONFLICT`.
* **Consequências:** Vale para **todos** os Bounded Contexts. Constraints sem nome são proibidas no `02-database-schema.md` e no Drizzle.

### ADR-016: Transação Compartilhada entre Bounded Contexts e Facades de Comando Idempotentes (antiga B6)
* **Contexto:** Algumas operações cruzam contextos (ex.: inativar um membro em *People Management* inativa a conta no *IAM*) e precisam ser atômicas, sem que um contexto conheça o ORM do outro.
* **Decisão:** A transação circula como um handle **opaco** `TransactionContext` (`src/shared/transaction-context.ts`, materializado em `src/shared/drizzle-transaction.ts`). *Facades* e *services* de comando aceitam `transaction?: TransactionContext` e o repassam; só os repositórios o abrem (`withTransaction`). *Facades* de comando chamadas por outro contexto respondem sucesso, sem novo evento de auditoria, quando o estado alvo já está aplicado.
* **Consequências:** Vale para **todos** os Bounded Contexts. Nenhum contexto importa `drizzle-orm` para participar de uma transação alheia.

### ADR-017: Datas nas Respostas e nos DTOs de Saída (antiga A8)
* **Contexto:** Os contratos HTTP devolvem `createdAt`/`updatedAt`, mas alguns DTOs de saída do 01 não traziam as datas.
* **Decisão:** DTOs de saída de criação incluem `createdAt` e `updatedAt`. Na API, toda data/hora é ISO-8601 em UTC com milissegundos (`2026-12-05T16:00:00.000Z`).
* **Consequências:** Os *Presenters* (`views/`) fazem a conversão com `toISOString()`; o domínio trabalha com `Date`.

### ADR-018: `MemberSummary` com Perfil Único (antiga B7)
* **Contexto:** O 01 citava `MemberSummary` sem defini-lo e mencionava "`role`/`roles`".
* **Decisão:** `MemberSummary` = `{ memberId, userId, fullName, status, role }`, com um único `role` (`MemberAffiliationType`), definido na Seção 4.4. (`fullName` incluído em 2026-12-07 para o nome exibido no frontend, ADR-028.)
* **Consequências:** Enquanto *People Management* não existir, consumidores usam um *stub* tipado com essa forma (`src/test-support/stub-people-management-facade.ts`).
* **Revisto em 2026-12-12 pelo ADR-035:** `role` virou `roles: MemberAffiliationType[]`.

### ADR-019: Credenciais de Conta Inativa São Imutáveis (antiga B3)
* **Contexto:** Alterar e-mail ou senha de uma conta revogada abriria caminho para reativações indevidas.
* **Decisão:** `UpdateCredentialsService` recusa contas `INACTIVE` com `409 IAM_USER_INACTIVE`.
* **Consequências:** Para alterar credenciais de uma conta inativa, é preciso reativá-la antes (`PATCH /api/v1/users/:userId/activate`).

### ADR-020: Padrão Único de Paginação e Consulta de Listagens
* **Contexto:** As listagens do 03 usavam `page`/`limit`, enquanto a Seção 7.3 falava em "cursor ou `LIMIT`/`OFFSET`", deixando agentes livres para inventar formatos.
* **Decisão:** Toda listagem HTTP usa `page` (padrão `1`) e `limit` (padrão `20`, máximo `100`) e responde `{ "data": [...], "meta": { "page", "limit", "total" } }`. Valores não inteiros ou fora da faixa → `400 VALIDATION_ERROR` com `details` "One or more query parameters failed validation." e mensagens `Page must be an integer`, `Page must be greater than or equal to 1`, `Limit must not exceed 100`. `page` além do total → `200` com `data: []` e o `total` real. Parâmetros desconhecidos são ignorados. Ordenação padrão: `createdAt` decrescente com o identificador decrescente como desempate, salvo quando o endpoint definir outra. A implementação reutiliza `src/shared/http/pagination.ts` (`parsePagination`, `PaginatedResponse`).
* **Consequências:** Nenhum endpoint cria seu próprio formato de paginação. `GET /api/v1/users` é a implementação de referência.

### ADR-021: Estrutura de Código Oficial e Proibição de Templates Novos
* **Contexto:** Agentes de IA tendem a gerar uma árvore de pastas própria a cada tarefa, duplicando utilitários que já existem.
* **Decisão:** A estrutura oficial é a do repositório `singular/core`, com o módulo `identity-access-management` como **implementação de referência**. Cada Bounded Context fica em `src/modules/<bc>/` com apenas `controllers/`, `views/`, `facades/` e `models/{domain,services,repositories}/`. Utilitários transversais ficam em `src/shared/` e apoio de testes em `src/test-support/`, e devem ser **reutilizados**, nunca recriados. A regra é verificada automaticamente pelo teste `module-boundaries.test.ts`.
* **Consequências:** Uma pasta ou utilitário novo fora desse padrão exige alterar este ADR e o `AGENTS.md` antes do código.

### ADR-022: Códigos de Erro Genéricos Seguem o Nome Real do Status HTTP
* **Contexto:** O código respondia `503` com `code` `INTERNAL_SERVER_ERROR`, nome de outro status, enquanto o `03` previa `SERVICE_UNAVAILABLE`.
* **Decisão:** Todo `code` genérico que nomeia um status HTTP é o nome oficial desse status (IANA) em maiúsculas com `_`, e o `title` é o mesmo nome com só a primeira letra maiúscula: `500 INTERNAL_SERVER_ERROR` / "Internal server error", `502 BAD_GATEWAY` / "Bad gateway", `503 SERVICE_UNAVAILABLE` / "Service unavailable", `504 GATEWAY_TIMEOUT` / "Gateway timeout", `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`. Os únicos genéricos semânticos são `VALIDATION_ERROR` (`400`) e `INVALID_CREDENTIALS` (`401`). No código, `DependencyUnavailableError` → `503`, `DependencyTimeoutError` → `504` e `DependencyBadResponseError` → `502` (`src/shared/errors.ts`).
* **Consequências:** Um `code` genérico nunca aparece com status diferente do que nomeia. O teste `src/shared/http/error-handler.test.ts` compara cada mapeamento com `node:http` `STATUS_CODES`, e o `specs-check` faz o mesmo nos exemplos do `03`.

### ADR-023: Costuras entre Contextos com Contrato, Stub e Troca na Composição
* **Contexto:** Cada contexto é desenvolvido por uma pessoa diferente. Para não esperar o outro terminar, o consumidor usa *stub*; sem contrato exato, a troca pela *Facade* real quebrava em cima da hora.
* **Decisão:** A Seção 7.2.1 é a fonte única das costuras (provedor, método, consumidores e testes). O contrato TypeScript fica no contexto provedor (`facades/<nome>-contract.ts`), o consumidor depende só da interface, o *stub* estrito fica em `src/test-support/` e a troca acontece apenas na composição (`server.ts`/`bootstrap.ts`), seguindo a Seção 7.2.3.
* **Consequências:** Mudar uma costura exige atualizar primeiro o `01` (contrato e matriz). O `specs-check` bloqueia dependência sem linha na matriz, método inexistente e teste inexistente.

### ADR-024: `ObjectStorageFacade` como Porta Compartilhada em `src/shared/storage/`
* **Contexto:** *Lessons*, *Attendance Tracking* e *Reports* precisam do S3, que não pertence a nenhum contexto.
* **Decisão:** A porta `ObjectStorageFacade` (Seção 4.8.1) fica em `src/shared/storage/`, única subpasta de `shared/` além de `http/`. As chaves seguem `files/<fileId>` e `reports/<reportId>/...`; `Report.fileUrl` guarda a chave. O *worker* de relatórios grava cada lote em `reports/<reportId>/batches/<offset>.json` antes do checkpoint e renderiza o arquivo final só no fim, para retomar sem perder nem duplicar linhas.
* **Consequências:** O teste de arquitetura (R6) aceita `shared/storage/`. A origem do `fileId` é definida no ADR-025.

### ADR-025: Upload Direto ao S3 com Reserva de `fileId`
* **Contexto:** Arquivos de aula e de justificativa não podem passar pelo backend (memória e CPU do servidor), e o `fileId` precisa existir antes do envio.
* **Decisão:** `POST /api/v1/files/upload-requests` reserva o `fileId` na tabela `file_uploads` (`PENDING`, validade de 15 minutos) e devolve um formulário pré-assinado de *POST* do S3; o frontend envia o arquivo direto ao bucket. Não há endpoint de confirmação nem listagem de arquivos: ao salvar a aula ou a justificativa, o service do contexto chama `FileUploadFacade.consumeUpload`, que confere o objeto no S3 e marca `ATTACHED` na mesma transação. Reserva vencida sem arquivo gera `410 FILE_UPLOAD_EXPIRED` com uma reserva nova (`newUpload`), e o frontend reenvia direto ao S3. Um job a cada 5 minutos apaga reservas vencidas, envios não consumidos em 24 horas e arquivos liberados (objeto e registro). Limites e perfis por finalidade na Seção 4.8.2.
* **Consequências:** A rota de reserva, a `FileUploadFacade` e o `schema.ts` da tabela ficam em `src/shared/storage/` (exceção à regra de controllers só em `modules/`, registrada aqui); o `drizzle.config.ts` e o `test-database.ts` passam a incluir esse `schema.ts`. O bucket precisa de CORS liberando *POST* apenas para a origem do frontend (ADR-026).

### ADR-026: MinIO em Desenvolvimento e CORS do Bucket só para *POST*
* **Contexto:** O upload vai do navegador direto ao bucket (ADR-025), então o bucket precisa aceitar chamadas da origem do frontend, e o desenvolvimento local precisa de um S3 sem conta na AWS.
* **Decisão:** Em desenvolvimento e nos testes de integração, o *Object Storage* é o MinIO do `docker-compose.yaml` na raiz do repositório `singular` (`http://localhost:9000`, *path-style*). Em produção, Amazon S3. O código usa só a API S3, configurada por `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_TEST_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` e `S3_FORCE_PATH_STYLE`. O CORS do bucket libera apenas `POST` e apenas a origem do frontend (o mesmo valor de `CORS_ORIGINS` do backend); regra completa na Seção 4.8.
* **Consequências:** O `docker-compose.yaml` define `MINIO_API_CORS_ALLOW_ORIGIN` com a origem do frontend. O MinIO comunitário não tem CORS por bucket, então em desenvolvimento só a origem é restrita; a restrição de método vale no S3 de produção, e a política assinada do formulário continua limitando chave, tipo, tamanho e validade em qualquer ambiente. Mudar a origem do frontend exige mudar `CORS_ORIGINS` e o CORS do bucket juntos.

### ADR-027: Stack e Estrutura de Pastas do Frontend (`singular/web`)
* **Contexto:** O ADR-001 escolheu React para o SPA, mas não fixava *build*, estilo, bibliotecas permitidas nem estrutura de pastas, e o `singular/web` já tinha dependências instaladas sem decisão registrada.
* **Decisão:** React + Vite + TypeScript estrito. Estilo com **Tailwind CSS** (tokens da paleta em `@theme`) e ícones **lucide-react**; roteamento com **react-router**, HTTP com **axios** e validação com **zod**. Nenhuma biblioteca de componentes ou de UI (nada de MUI, Chakra, Ant, shadcn, Radix, Headless UI): o design system é próprio, em `src/design-system/`. Gerenciamento de formulário e cache de requisições sem biblioteca (sai `react-hook-form`, `@hookform/resolvers` e `@tanstack/react-query`). A estrutura de pastas é a da Seção 3 do `05-frontend-spec.md`. Mensagens de erro em `pt-BR` saem de um *mapper* `code → mensagem` no frontend; a API continua em inglês.
* **Consequências:** Adicionar dependência no `singular/web` exige pedido explícito, como no backend. Todo componente usa só os tokens da paleta (`05`, Seção 11). Código de erro novo no `01` exige entrada nova no *mapper* do frontend.

### ADR-028: Rota `GET /api/v1/auth/me` para Restaurar a Sessão do SPA
* **Contexto:** O cookie de sessão é `HttpOnly` (ADR-012), então o SPA não lê o token. Depois de recarregar a página, ele não sabia quem estava logado nem qual menu mostrar, e mudar a resposta do login não resolvia.
* **Decisão:** `GET /api/v1/auth/me` devolve `{ expiresAt, user: { userId, memberId, fullName, email, role } }` a partir do token verificado em memória, lendo o `email` da conta e o `fullName` do membro por `PeopleManagementFacade.findMemberByUserId` (`GetCurrentUserService`, Seção 4.5.20). O contrato do login não muda. Sem cookie válido, `401 UNAUTHORIZED`.
* **Consequências:** O frontend chama `/auth/me` ao iniciar e trata `401` como "não logado". Inativação e troca de senha continuam valendo só no próximo login (ADR-012): `/auth/me` responde `200` até o token expirar.

### ADR-029: Contato do Aluno nas Listagens via `PeopleManagementFacade.getMemberContacts`
* **Contexto:** As listagens de matrículas (inclusive pedidos de trancamento), frequência e justificativas devolviam só `studentId`/`memberId`. A tela precisa de nome, e-mail e telefone para diferenciar alunos, e o único método em lote (`getMembersForReport`) é do *worker* de relatórios: não tem sessão, devolve o `MemberProps` inteiro com mascaramento e mudar o retorno dele afetaria o relatório.
* **Decisão:** Nova costura `PeopleManagementFacade.getMemberContacts({ memberIds, correlationId })` (Seção 4.4.14), com até 100 IDs, devolvendo `MemberContact` (`memberId`, `fullName`, `email`, `phone` formatado como `+55 (19) 9 9999-8888`). Consumidores: `ListEnrollmentsService` (que também serve a aba de trancamentos da Caixa de Entrada), `GetStudentAttendanceSummaryService` e `ListAbsenceJustificationsService`, que chamam uma vez por página e devolvem `student` em cada item da API. O frontend não busca nomes em outra rota.
* **Consequências:** Uma consulta extra por página (pela chave primária de `members`). Membro não encontrado vira `student: null` e não derruba a listagem. Nenhum dado sensível (CPF, CNPJ, endereço) sai por essa costura. Teste de costura `IT-FAC-27`.

### ADR-030: Trancamento Pedido pelo Aluno Passa por Aprovação (Caixa de Entrada)
* **Contexto:** O aluno podia trancar a própria matrícula direto (`PATCH /api/v1/enrollments/:enrollmentId/lock`), mas a instituição quer que o pedido seja avaliado, como já acontece com a justificativa de falta. A Caixa de Entrada precisa aceitar vários tipos de solicitação.
* **Decisão:** O pedido de trancamento é um estado da própria matrícula: colunas `lock_request_status`, `lock_request_reason`, `lock_request_response`, `lock_requested_at`, `lock_request_decided_at` e `lock_request_decided_by_id` em `enrollments` (valor `EnrollmentLockRequest`, Seção 4.1.21; ciclo na Seção 6.7), sem tabela própria. Rotas: `POST /api/v1/enrollments/:enrollmentId/lock-request` e `PATCH .../lock-request/cancel` (aluno titular), `PATCH .../lock-request/approve` e `.../reject` (secretaria e coordenação). A fila é `GET /api/v1/enrollments?lockRequestStatus=PENDING`. A aprovação tranca a matrícula e libera a vaga na mesma transação. `STUDENT` deixa de acessar `PATCH .../lock`. A Caixa de Entrada é uma tela do frontend com um registro de tipos de solicitação (`05` Seção 5.5.8): cada tipo aponta a listagem e as rotas de decisão do próprio contexto; não há rota agregadora entre contextos no backend.
* **Consequências:** A matrícula guarda só o último pedido; o histórico fica em `enrollment_events` (eventos `EnrollmentLockRequested`, `...Canceled`, `...Approved`, `...Rejected`). Um pedido por matrícula por vez sai de graça (uma linha por matrícula), e a regra "pendente só em matrícula ativa" é um `CHECK` no banco. Trancamento direto com pedido pendente aprova o pedido; cancelamento ou encerramento o cancela. Se um dia o pedido precisar de anexos ou de vários pedidos simultâneos, ele vira tabela própria. Um novo tipo de solicitação entra como listagem do próprio contexto e uma entrada nova no registro da Caixa de Entrada.

### ADR-031: Sala na Aula e Detalhe da Aula com URLs dos Materiais
* **Contexto:** A tela "Materiais Didáticos" precisa baixar os arquivos da aula (pode haver vários), e o `03` não tinha rota de detalhe. O modelo também mostra a sala ("Laboratório 9"), que não existia em nenhum spec.
* **Decisão:** A sala é da aula (`lessons.room`, opcional, até 60 caracteres), porque muda ao longo do período; é informada ao agendar e pode ser trocada em `PUT /api/v1/lessons/:lessonId` enquanto a aula está `SCHEDULED`. Nova rota `GET /api/v1/lessons/:lessonId` (`GetLessonDetailsService`) devolve a aula e `materials`, um item por arquivo com nome, tipo, tamanho e URL pré-assinada de 15 minutos. Nome, tipo e tamanho vêm da nova costura `FileUploadFacade.findAttachedFiles`.
* **Consequências:** Cada abertura do detalhe gera URLs novas; o frontend pede de novo em vez de guardar URL vencida. A listagem `GET /api/v1/lessons` continua sem URLs (só `fileIds`), para não assinar arquivos que ninguém vai baixar. Trocar só a sala não revalida conflito de horário: duas aulas podem ter a mesma sala no mesmo horário, e isso não é validado nesta versão.

### ADR-032: Testes E2E do Frontend com Playwright
* **Contexto:** Os fluxos críticos do SPA (login por perfil, matrícula, chamada, justificativa, trancamento, Caixa de Entrada, upload) eram verificados só manualmente.
* **Decisão:** Testes E2E de navegador com Playwright (`@playwright/test`, dependência só de desenvolvimento em `singular/web`), cenários `E2E-WEB-*` no `04`, Seção 6. Rodam contra o backend real (`singular/core`) com banco efêmero e MinIO do `docker-compose.yaml`, usando dados semeados por perfil. Seletores por papel e rótulo acessível (`getByRole`, `getByLabel`), nunca por classe CSS.
* **Consequências:** O ADR-027 continua valendo para dependências de produção; Playwright fica só em `devDependencies`. A suíte roda no CI depois dos testes de API e com `--trace off` por padrão (trace só ao depurar).

### ADR-033: Revogar Acesso de Professor Consulta Aulas Futuras
* **Contexto:** `PATCH /api/v1/users/:userId/inactivate` revoga só o acesso, sem passar por `InactivateMemberService`. Um professor podia perder o acesso com aulas `SCHEDULED` futuras, que o `InactivateMemberService` bloqueia. No recorte de IAM, o BC Lessons ainda não existe.
* **Decisão:** `InactivateUserService` recebe `PeopleManagementFacade` e `LessonsFacade` (contrato `src/modules/lessons/facades/teacher-schedule-contract.ts`). Conta `TEACHER` com membro vinculado e aulas bloqueantes recebe `422 IAM_USER_BLOCKING_FUTURE_LESSONS`, sem alterar a conta nem a auditoria. Até Lessons existir, `server.ts` injeta um *stub* que responde como a *Facade* real (`hasBlockingScheduledLessons: false`); os testes usam o *stub* estrito `test-support/stub-lessons-teacher-schedule.ts`, que aceita aulas semeadas e falha injetada.
* **Consequências:** A troca pela `LessonsFacade` real acontece só em `server.ts` (ADR-023). A revogação pedida pelo People Management (`revokeUserAccessForMember`) repete a consulta, com a mesma resposta. Falha da *Facade* de Lessons vira `500` e a conta continua ativa.

### ADR-034: Eventos e replay dos comandos de matrícula

* **Decisão:** Um comando de matrícula tem um evento principal, identificado por `command_event`, e pode gravar eventos adicionais associados à mesma `idempotencyKey`. Aprovar o pedido grava `EnrollmentLockRequestApproved` como principal e `EnrollmentLocked` como adicional na mesma transação da mudança de estado e da liberação da vaga. A auditoria identifica o comando separadamente do tipo de evento, pois ativação e reativação emitem `EnrollmentActivated`. O evento principal preserva o resultado original quando aplicável. No replay de solicitação de trancamento, devolve-se o estado atual da matrícula e do pedido, sem gravar outro evento.
* **Consequências:** O índice parcial garante uma única operação por chave. O índice de chave e tipo garante que o mesmo evento não seja registrado duas vezes por operação.

### ADR-035: Pessoa com Vários Vínculos e Uma Conta por Vínculo
* **Contexto:** Cada `Member` tinha um único `memberAffiliationType` e uma única conta (`members.user_id`). Com CPF e e-mail únicos, um professor não podia também ser aluno sem duplicar a pessoa.
* **Decisão (aprovada em 2026-12-12):**
  1. `MemberProps.memberAffiliationTypes: MemberAffiliationType[]` (coluna `members.member_affiliation_types`, array de enum com índice GIN e `CHECK (cardinality > 0)`); sem repetição, o primeiro é o principal. Vínculos mudam por `PUT /api/v1/members/:memberId/affiliations` (`ChangeMemberAffiliationsService`, Seção 4.4.18).
  2. **Uma conta por vínculo.** `members.user_id` vira a tabela `member_accounts (member_id, user_id, role, linked_at)`, com `UNIQUE (user_id)` e `UNIQUE (member_id, role)`. Cada conta continua com um único `UserRole` (o *IAM* não muda) e e-mail próprio; a senha pode se repetir. Vincular conta liga ao vínculo igual ao `role` da conta.
  3. **No login, o e-mail decide o perfil.** A sessão é da conta usada; o `memberId` do token é o mesmo para todas as contas da pessoa, então a matrícula (aluno) e as turmas/aulas (professor) apontam para o mesmo cadastro.
  4. Inativar/reativar a pessoa revoga/restaura todas as contas; retirar um vínculo desliga e revoga a conta dele. Cada chamada ao *IAM* usa chave própria (`UUIDv5(userId, idempotencyKey)` a partir da 2ª conta), pois `iam_audit_events.idempotency_key` é único.
  5. `MemberSummary.role` vira `roles` (revê o ADR-018); `userId` do resumo é a conta do vínculo em questão. As respostas de `members` trazem `accounts` e mantêm `userId` como a conta do vínculo principal.
  6. Migração `0008_multi_affiliations`: cada pessoa fica com um vínculo; quem tinha `user_id` ganha a linha correspondente em `member_accounts`. Duplicatas antigas não são fundidas (o CPF já era único).
* **Consequências:** Uma pessoa com dois vínculos precisa de dois e-mails para ter as duas contas. Retirar o vínculo `STUDENT` de quem tem matrícula ativa ainda não é bloqueado nesta versão.
