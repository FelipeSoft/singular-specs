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
    - [4.6.15 UpdateCourseSubjectPrerequisitesService «Application Service»](#4615-updatecoursesubjectprerequisitesservice-application-service)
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
- [7. Desenho Arquitetural](#7-desenho-arquitetural)
  - [7.1 Visão Macro (System Design e Topologia)](#71-visão-macro-system-design-e-topologia)
  - [7.2 Visão Micro (Arquitetura Interna e Bounded Contexts)](#72-visão-micro-arquitetura-interna-e-bounded-contexts)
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
* **Aula: (`Lesson`)** Aula planejada, efetivamente realizada (com conteúdo e anexos) ou suspensa mediante registro/justificativa.
* **Plano de Aula (`LessonPlan`):** Registro antecipado de uma aula (data, horário, local, conteúdo previsto e recursos).
* **Frequência (`Attendance`):** Registro de presença por aula ministrada, classificado estritamente em:
  * **Presente**: Compareceu normalmente.
  * **Falta**: Ausente sem justificativa.
  * **Ausência Parcial**: Chegou atrasado ou saiu antes do término.
  * **Falta Justificada**: Ausência com documento comprobatório enviado pelo aluno e validado pela instituição.

## 1.3 Atores e Permissões (RBAC)
* **Funcionário da Secretaria:** Cadastra/edita usuários, realiza e atualiza matrículas, apoia chamadas, gerencia trancamentos, valida justificativas de ausência e gera relatórios administrativos.
* **Coordenador Pedagógico:** Supervisiona cursos e turmas, cancela matrículas (parcial ou total), planeja/cancela aulas, autoriza alterações especiais e acompanha indicadores de frequência.
* **Professor:** Visualiza suas turmas, registra planos de aula, marca aulas como ministradas ou canceladas, adiciona conteúdos/anexos e lança a frequência diária.
* **Aluno:** Consulta suas matrículas e disciplinas ativas, acessa planos de aula e materiais, acompanha sua frequência e envia justificativas de ausência com documentos comprobatórios.


---
# 2. Requisitos Funcionais
## 2.1 Gestão de Matrículas
- **Matricular Aluno:** O sistema deve permitir ao funcionário da secretaria realizar a matrícula de um aluno em disciplinas disponíveis, validando pré-requisitos, choques de horário e disponibilidade de vagas.
- **Atualizar Matrícula:** O sistema deve permitir que o funcionário atualize a matrícula do aluno, adicionando ou removendo disciplinas, conforme regras de período e limites de créditos.
- **Cancelar Matrícula:** O sistema deve permitir que o coordenador cancele totalmente ou parcialmente a matrícula de um aluno, liberando as vagas nas turmas e registrando o motivo no histórico.
- **Trancar Matrícula:** O sistema deve permitir ao aluno ou funcionário trancar a matrícula do curso, cancelando automaticamente todas as disciplinas e alterando o status acadêmico.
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
- **Justificar Frequência:** O sistema deve permitir que o coordenador ou funcionário da secretaria registre abono ou justificativa de falta para um aluno mediante motivo ou documento comprobatório, recalculando o percentual de frequência.
- **Consultar Frequência:** O sistema deve permitir a consulta ao histórico e ao percentual de frequência por aluno ou por turma, exibindo alertas de risco de reprovação por falta conforme o perfil de acesso do usuário.
---
# 3. Requisitos Não Funcionais

## 3.1 Desempenho e Concorrência
- **Controle de Concorrência em Vagas:** O sistema deve garantir consistência transacional e controle de concorrência (lock otimista ou pessimista) durante o processo de matrícula e cancelamento, impedindo que o limite de vagas de uma turma (`ClassroomGroup`) seja excedido em acessos simultâneos.
- **Tempo de Resposta em Consultas:** As operações de leitura de matrículas, cronograma de aulas e frequência devem responder em até **500 ms** (p95) em condições normais de uso.
- **Escalabilidade em Picos:** A arquitetura deve suportar picos de acesso simultâneo durante os períodos oficiais de abertura de matrículas sem degradação de serviço ou perda de transações.

## 3.2 Segurança e Controle de Acesso
- **Controle de Acesso Baseado em Perfis (RBAC):** O sistema deve restringir o acesso e a exibição de dados conforme o perfil do usuário autenticado (Aluno, Professor, Funcionário da Secretaria ou Coordenador), garantindo que alunos visualizem apenas seus próprios registros.
- **Trilha de Auditoria:** Todas as operações críticas de alteração de estado — como cancelamento ou trancamento de matrícula, alteração de aulas e justificativa de faltas — devem registrar de forma imutável o autor da ação, a data/hora e o motivo informado.
- **Proteção de Dados Pessoais (LGPD):** Dados sensíveis de alunos e docentes devem ser trafegados exclusivamente via HTTPS (TLS 1.2+) e armazenados com criptografia em repouso, além de mascarados em logs de aplicação.

## 3.3 Disponibilidade e Confiabilidade
- **Disponibilidade Operacional:** O sistema deve garantir disponibilidade mínima de **99,0%** durante o horário de expediente e atividades letivas do colégio (**segunda a sexta-feira, das 07h00 às 17h00, e aos sábados, das 07h00 às 14h00**, horários de funcionamento consultados na data de 05/12/2026), utilizando o período noturno e os domingos como janelas livres para atualizações, backups e manutenções programadas.
- **Integridade de Dados e Idempotência:** Operações de mudança de estado (como ativação ou cancelamento de matrícula) e emissão de eventos de domínio devem ser idempotentes, evitando duplicidade de registros ou inconsistência entre os Bounded Contexts em caso de falhas de rede ou retentativas.
- **Backup e Recuperação:** O banco de dados deve possuir rotina automatizada de backup diário com retenção mínima de 30 dias e capacidade de recuperação pontual (Point-in-Time Recovery).

## 3.4 Usabilidade e Interoperabilidade
- **Exportação de Relatórios:** A exportação de históricos de aulas ministradas e relatórios de frequência deve ser processada de forma assíncrona caso o volume de registros ultrapasse 1.000 linhas, notificando o usuário quando o arquivo (CSV/PDF) estiver disponível.
- **Rastreabilidade de Erros:** Todas as violações de regras de negócio ou transições inválidas de estado devem retornar mensagens padronizadas e legíveis, acompanhadas de um código de correlação (`correlationId`) para suporte técnico.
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
  Remove uma disciplina da matrícula do aluno, respeitando os limites mínimos de créditos/disciplinas do período.
* `+ activate(): void`  
  Realiza a ativação da matrícula.
* `+ cancel(reason: string): void`  
  Encerra definitivamente o ciclo de vida da matrícula, exigindo o registro do motivo do cancelamento.
* `+ lock(reason?: string): void`  
  Realiza o trancamento temporário da matrícula, registrando motivo opcional.
* `+ reactivate(): void`  
  Realiza a reativação da matrícula após um período de trancamento.
* `+ complete(): void`  
  Encerra o ciclo de vida da matrícula por conclusão e aprovação.
* `+ fail(): void`  
  Encerra o ciclo de vida da matrícula devido a reprovação por nota ou frequência.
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
  Matrícula trancada temporariamente pelo aluno ou pela instituição, mantendo o vínculo sem cursar o período atual.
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
Novo estado da matrícula (`ACTIVE`).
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
Tranca uma matrícula `ACTIVE` (respeitando titularidade quando acionado por `STUDENT`), registra `statusReason` opcional e libera a vaga na turma.

#### LockEnrollmentInput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula a ser trancada.
* `+ actorUserId: string`
Identificador do usuário autenticado.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`, `ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator (obrigatório para validar titularidade quando `actorRole === STUDENT`).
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
Reativa uma matrícula `LOCKED` para `ACTIVE`, limpa `statusReason` e reserva vaga na turma sob lock otimista.

#### ReactivateEnrollmentInput `«DTO»`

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

* `+ enrollmentId: string`
Identificador da matrícula a ser cancelada.
* `+ reason: string`
Motivo obrigatório do cancelamento.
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
Encerra uma matrícula `ACTIVE` como `COMPLETED` ou `FAILED` após validar ausência de aulas `SCHEDULED` e chamadas `PENDING`.

#### ConcludeEnrollmentInput `«DTO»`

* `+ enrollmentId: string`
Identificador da matrícula em fechamento letivo.
* `+ outcome: 'APPROVED' | 'FAILED'`
Resultado de fechamento avaliado para a matrícula (aprovação ou reprovação por nota/frequência).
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

* `+ findById(enrollmentId: string): Promise<Enrollment null |>`
Busca uma matrícula pelo identificador único (`UUIDv7`) e reidrata o agregado via `Enrollment.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Enrollment null |>`
Busca uma matrícula previamente criada a partir da chave idempotente (`X-Idempotency-Key`) para evitar duplicação em retentativas.
* `+ findActiveOrPendingByStudentAndTerm(studentId: string, classroomGroupId: string, sortKey: number): Promise<Enrollment null |>`
Verifica se já existe matrícula `PENDING` ou `ACTIVE` do aluno na mesma turma/período (`sortKey`).
* `+ findCompletedSubjectIdsByStudent(studentId: string): Promise<string[]>`
Retorna os identificadores das disciplinas (`subjectIds`) de matrículas concluídas com aprovação (`COMPLETED`) pelo aluno para validação de pré-requisitos.
* `+ findManyByStudentId(studentId: string, page: number, pageSize: number): Promise<{ items: Enrollment[]; totalItems: number }>`
Lista de forma paginada as matrículas ativas e históricas de um aluno.
* `+ findActiveByClassroomAndSubject(classroomGroupId: string, subjectId: string): Promise<Enrollment[]>`
Retorna todas as matrículas em estado `ACTIVE` vinculadas a uma turma e disciplina específicas (ex.: geração de chamada e validação de encerramento).
* `+ create(enrollment: Enrollment, auditMetadata: EnrollmentAuditMetadata): Promise<Enrollment>`
Persiste o snapshot inicial da matrícula (`toSnapshot()`) junto com `idempotencyKey` e o registro imutável de auditoria (`EnrollmentCreated`).
* `+ save(enrollment: Enrollment, auditMetadata?: EnrollmentAuditMetadata): Promise<void>`
Persiste alterações de estado ou disciplinas do agregado (`toSnapshot()`) e grava o evento correspondente na trilha de auditoria quando informado.

### 4.1.16 DrizzleORMEnrollmentRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(enrollmentId: string): Promise<Enrollment null |>`
Executa consulta SQL via Drizzle na tabela `enrollments` e suas disciplinas vinculadas, reidratando a entidade via `Enrollment.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Enrollment null |>`
Consulta a coluna `idempotency_key` indexada na tabela `enrollments` e reidrata a entidade existente via `Enrollment.with(snapshot)`.
* `+ findActiveOrPendingByStudentAndTerm(studentId: string, classroomGroupId: string, sortKey: number): Promise<Enrollment null |>`
Executa busca filtrando por `(student_id, classroom_group_id, sort_key)` e status em `('PENDING', 'ACTIVE')` utilizando os índices B-Tree compostos.
* `+ findCompletedSubjectIdsByStudent(studentId: string): Promise<string[]>`
Consulta os identificadores de disciplinas vinculadas a registros da tabela `enrollments` do aluno com status `COMPLETED`.
* `+ findManyByStudentId(studentId: string, page: number, pageSize: number): Promise<{ items: Enrollment[]; totalItems: number }>`
Executa consulta paginada (`LIMIT` / `OFFSET`) ordenada por `sort_key` e reidrata cada registro via `Enrollment.with(snapshot)`.
* `+ findActiveByClassroomAndSubject(classroomGroupId: string, subjectId: string): Promise<Enrollment[]>`
Consulta matrículas com `status = 'ACTIVE'` filtrando por `classroom_group_id` e presença de `subjectId`, reidratando os agregados.
* `+ create(enrollment: Enrollment, auditMetadata: EnrollmentAuditMetadata): Promise<Enrollment>`
Executa `INSERT` atômico do `enrollment.toSnapshot()` (com `idempotency_key` única; em caso de violação `23505`, recupera e retorna o registro original) e insere o registro *append-only* na tabela `enrollment_events`.
* `+ save(enrollment: Enrollment, auditMetadata?: EnrollmentAuditMetadata): Promise<void>`
Executa `UPDATE` na tabela `enrollments` a partir de `enrollment.toSnapshot()` e, quando aplicável, realiza `INSERT` imutável na tabela `enrollment_events` com `actorId`, `correlationId`, `idempotencyKey` e `statusReason`.

Seguindo na seção **4.1 Bounded Context: Enrollments**, a Facade interna de leitura/consulta que o `CreateEnrollmentService` referencia é a **`EnrollmentsQueryFacade`** (para verificar duplicidade de matrícula ativa/pendente no período/`sortKey` ou idempotência, apoiando-se na leitura de `EnrollmentRepository`).

Mantendo o padrão de formatação da sua especificação e continuando a numeração da seção **4.1** a partir de `### 4.1.16 DrizzleORMEnrollmentRepository`:

### 4.1.17 EnrollmentsQueryFacade `«Facade»`

#### Atributos

* `- enrollmentRepository: EnrollmentRepository`
Repositório interno do Bounded Context de *Enrollments* utilizado para consultas de duplicidade, idempotência e histórico do aluno.

#### Métodos

* `+ checkDuplicateEnrollmentInTerm(input: CheckDuplicateEnrollmentInTermInput): Promise<CheckDuplicateEnrollmentInTermOutput>`
Verifica se já existe uma matrícula em estado `PENDING` ou `ACTIVE` para o aluno na turma/período (`sortKey`) informado antes da criação de uma nova matrícula.
* `+ findEnrollmentByIdempotencyKey(idempotencyKey: string, correlationId: string): Promise<EnrollmentProps null |>`
Consulta se já existe uma matrícula registrada para a `idempotencyKey` (`X-Idempotency-Key`) informada, retornando seu snapshot quando encontrada.
* `+ getCompletedSubjectIdsForStudent(studentId: string, correlationId: string): Promise<string[]>`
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

Para os outros módulos consumirem **Enrollments** sem acessar `EnrollmentRepository` diretamente, a **`EnrollmentsFacade`** precisa expor apenas contratos de leitura/verificação focados no que cada Bounded Context consumidor exige:

1. **Attendance Tracking (`InitializeLessonAttendanceService` / chamada):** descobrir quais alunos (`studentId`) têm matrícula `ACTIVE` na turma e na disciplina quando uma aula é marcada como `TAUGHT` (e validar vínculo ativo em consultas de frequência).
2. **Lessons (`ValidateStudentLessonAccess` / consultas e planejamento):** verificar se o aluno possui vínculo ativo/elegível na turma/disciplina da aula, além de poder checar se existem matrículas ativas vinculadas a uma turma/disciplina quando o catálogo ou aulas precisarem validar alterações.
3. **Academic Catalog:** checar se existem matrículas ativas/vinculadas antes de fechar turma ou alterar oferta, quando a regra de catálogo exigir isso.
4. **Reports:** consultar dados consolidados de matrículas por curso, turma, disciplina, período (`sortKey`) ou aluno (respeitando escopo/permissões).

Mantendo a numeração da seção **4.1** a partir de `### 4.1.17 EnrollmentsQueryFacade «Facade»` e o padrão de formatação da sua especificação:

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
Verifica se existem matrículas ativas vinculadas a uma turma (`classroomGroupId`) ou disciplina (`subjectId`) para checagens de encerramento ou alteração em *Academic Catalog* / *Lessons*.
* `+ getEnrollmentSnapshotsForReport(input: GetEnrollmentSnapshotsForReportInput): Promise<EnrollmentProps[]>`
Retorna os snapshots de matrículas filtrados por curso, turma, disciplina, período (`sortKey`) ou aluno para composição de relatórios em *Reports*.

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
* `+ correlationId: string`
Identificador de correlação da requisição.

### 4.1.19 EnrollmentsDomainError `«DomainError»`

#### Atributos

* `+ readonly context: string`
Identificador do Bounded Context de origem do erro (`'Enrollments'`).
* `+ readonly code: string`
Código padronizado e legível por máquina que identifica a falha de domínio de matrícula (ex.: `'ENROLLMENT_NOT_FOUND'`, `'ENROLLMENT_INVALID_STATE_TRANSITION'`).
* `+ readonly title: string`
Título curto e padronizado do erro para composição da resposta HTTP de erro.
* `+ readonly statusCode: number`
Código de status HTTP associado ao erro de domínio (`404`, `409` ou `422`), resolvido a partir da classificação do erro.

#### Métodos

* `+ static notFound(enrollmentId: string): EnrollmentsDomainError`
Cria erro `404` (`ENROLLMENT_NOT_FOUND`) quando uma matrícula (`enrollmentId`) não é encontrada no repositório de *Enrollments*.
* `+ static duplicateEnrollmentInTerm(studentId: string, classroomGroupId: string, sortKey: string): EnrollmentsDomainError`
Cria erro `409` (`ENROLLMENT_DUPLICATE_IN_TERM`) quando já existe uma matrícula `PENDING` ou `ACTIVE` para o aluno na turma/período (`sortKey`) informado.
* `+ static invalidStateTransition(currentStatus: string, targetAction: string): EnrollmentsDomainError`
Cria erro `409` (`ENROLLMENT_INVALID_STATE_TRANSITION`) quando uma operação ou transição de estado viola a máquina de estados da matrícula ou tenta alterar uma matrícula em estado terminal/incompatível.
* `+ static optimisticLockConflict(classroomGroupId: string): EnrollmentsDomainError`
Cria erro `409` (`ENROLLMENT_OPTIMISTIC_LOCK_CONFLICT`) quando ocorre conflito de versão concorrente ao reservar ou liberar vaga durante o fluxo de matrícula.
* `+ static studentNotEligible(studentId: string): EnrollmentsDomainError`
Cria erro `422` (`ENROLLMENT_STUDENT_NOT_ELIGIBLE`) quando o aluno não existe, está inativo ou não possui vínculo elegível de estudante (`STUDENT`) em *People Management*.
* `+ static classroomOrCourseUnavailable(classroomGroupId: string): EnrollmentsDomainError`
Cria erro `422` (`ENROLLMENT_CLASSROOM_OR_COURSE_UNAVAILABLE`) quando o curso está inativo, a turma está indisponível/fechada/cancelada ou não há vagas disponíveis (`availableSeats === 0`).
* `+ static subjectsValidationFailed(reasons: string[]): EnrollmentsDomainError`
Cria erro `422` (`ENROLLMENT_SUBJECTS_VALIDATION_FAILED`) quando a seleção de disciplinas falha por oferta inválida, pré-requisito não atendido, conflito de horário (`scheduleSlot`) ou violação da quantidade mínima de disciplinas/créditos.
* `+ static closurePrerequisitesNotMet(reasons: string[]): EnrollmentsDomainError`
Cria erro `422` (`ENROLLMENT_CLOSURE_PREREQUISITES_NOT_MET`) quando o encerramento/consolidação da matrícula esbarra em pendências acadêmicas ou de frequência (como aulas `SCHEDULED` ou chamadas `PENDING`).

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
* `+ addFile(): void`  
  Anexa um arquivo na aula (pode ser anexado mais de um arquivo na aula) que serve como material de aula.
* `+ removeFile(fileId: string): void`  
  Remove um arquivo dos anexos.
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
Valida permissões, idempotência, janela operacional do colégio, duração, conflitos de horário e alocações, criando uma `Lesson` com status `SCHEDULED` e identificador `UUIDv7`.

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
Atualiza os dados permitidos (`content`, `scheduledFor`, `startTime`, `endTime`, `lessonDurationMinutes`) de uma aula estritamente `SCHEDULED`, revalidando janela operacional e conflitos de horário se necessário.

#### UpdateLessonInput `«DTO»`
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

#### UpdateLessonOutput `«DTO»`
* `+ lessonId: string`
Identificador da aula atualizada.
* `+ status: LessonStatus`
Estado atual da aula (`SCHEDULED`).
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.2.7 AttachLessonMaterialService `«Application Service»`
#### Atributos
* `- storageFacade: ObjectStorageFacade`
Contrato para verificar se o arquivo (`fileId`) existe no *Object Storage* (S3) com metadados válidos e dentro dos limites de tamanho/extensão.

#### Métodos
* `+ execute(input: AttachLessonMaterialInput): Promise<LessonMaterialsOutput>`
Anexa um arquivo (`fileId`) a uma aula em estado `SCHEDULED` ou `TAUGHT` após validar a existência e os metadados do objeto no storage.

#### AttachLessonMaterialInput `«DTO»`
* `+ lessonId: string`
Identificador da aula alvo.
* `+ fileId: string`
Identificador do arquivo previamente enviado ao *Object Storage*.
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
* `- storageFacade: ObjectStorageFacade`
Contrato para tratar/remover referência do objeto no *Object Storage* quando aplicável.

#### Métodos
* `+ execute(input: RemoveLessonMaterialInput): Promise<LessonMaterialsOutput>`
Remove um arquivo (`fileId`) da coleção `fileIds` de uma aula em estado `SCHEDULED` ou `TAUGHT`.

#### RemoveLessonMaterialInput `«DTO»`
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

#### Métodos
* `+ execute(input: GetLessonDetailsInput): Promise<GetLessonDetailsOutput>`
Retorna os detalhes de uma aula agendada, ministrada ou cancelada aplicando as regras de visibilidade e acesso a materiais conforme o perfil autenticado.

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
* `+ materialDownloadUrls: Array<{ fileId: string; url: string }>`
URLs pré-assinadas para download dos materiais quando o ator for autorizado.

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

* `+ findById(lessonId: string): Promise<Lesson null |>`
Busca uma aula pelo identificador único (`UUIDv7`) e reidrata a entidade via `Lesson.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Lesson null |>`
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

* `+ findById(lessonId: string): Promise<Lesson null |>`
Consulta a tabela `lessons` (e anexos vinculados) pelo `lesson_id` e reidrata via `Lesson.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Lesson null |>`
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
Valida escopo e acesso do aluno (`studentId`) à aula/turma/disciplina em consultas de aulas e histórico.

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

Completando a **`LessonsFacade`** (`4.2.15`) com os DTOs restantes dos métodos já declarados nela (`hasLessonsForSubjectInCourse`, `areAllScheduledLessonsCompletedForClassroom` e `validateStudentLessonAccess`), seguindo o padrão da sua especificação:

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
* `+ static outsideOperatingHours(scheduledFor: string, startTime: string, endTime: string): LessonsDomainError`
Cria erro `422` (`LESSON_OUTSIDE_OPERATING_HOURS`) quando o agendamento ou ajuste de horário ocorre fora do expediente escolar permitido (segunda a sexta das 07h às 17h, sábado das 07h às 14h, sem aulas aos domingos) ou com duração inválida.
* `+ static futureLessonCannotBeTaught(lessonId: string, scheduledFor: string): LessonsDomainError`
Cria erro `422` (`LESSON_FUTURE_LESSON_CANNOT_BE_TAUGHT`) quando há tentativa de marcar como realizada (`TAUGHT`) uma aula agendada para data/hora futura.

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
* `- storageFacade: ObjectStorageFacade`
Contrato para validar a existência prévia do documento comprobatório (`fileId`) no *Object Storage* (S3), quando informado.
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

#### Métodos

* `+ execute(input: ApproveAbsenceJustificationInput): Promise<ApproveAbsenceJustificationOutput>`
Aprova uma justificativa `PENDING` (`APPROVED`), transita atomicamente a frequência vinculada para `EXCUSED_ABSENCE`, grava o parecer e recalcula o percentual de frequência.

#### ApproveAbsenceJustificationInput `«DTO»`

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

#### Métodos

* `+ execute(input: RejectAbsenceJustificationInput): Promise<RejectAbsenceJustificationOutput>`
Indefere uma justificativa `PENDING` (`REJECTED`) exigindo parecer explicativo (`response` não vazio) e mantendo inalterado o status da frequência (`ABSENT` ou `PARTIAL_ABSENCE`).

#### RejectAbsenceJustificationInput `«DTO»`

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

#### Métodos

* `+ execute(input: GetStudentAttendanceSummaryInput): Promise<GetStudentAttendanceSummaryOutput>`
Consulta o histórico e o percentual acumulado de frequência por aluno ou por turma aplicando isolamento de acesso (`STUDENT` acessa apenas os próprios dados) e sinalizando alertas de risco de reprovação por falta.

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

* `+ items: Array<{ attendance: AttendanceProps; attendancePercentage: number; dropoutRiskAlert: boolean }>`
Lista paginada com os registros de frequência, percentual acumulado e alerta de risco de reprovação por falta.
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

* `+ lessonId: string`
Identificador da aula (`Lesson`) cancelada.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CancelLessonAttendancePendenciesOutput `«DTO»`

* `+ lessonId: string`
Identificador da aula processada.
* `+ canceledOrClearedCount: number`
Quantidade de pendências de chamada removidas ou encerradas por cancelamento da aula.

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
* `+ linkUser(userId: string): void`  
  Associa um usuário ao membro se não tiver vinculado um ainda.
* `+ reactivate(): void`  
  Reativa o membro.
* `+ inactivate(): void`  
  Inativa o membro.
* `+ get memberId(): string`  
  Retorna o identificador único do membro (`UUIDv7`).
* `+ get userId(): string`  
  Retorna o identificador do usuário (`User`) associado ao membro no contexto de *IAM*.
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
* `+ get memberAffiliationType(): MemberAffiliationType`  
  Retorna o tipo de vínculo institucional do membro (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ get createdAt(): datetime`  
  Retorna a data e a hora em que o registro do membro foi criado.
* `+ get updatedAt(): datetime`  
  Retorna a data e a hora da última atualização realizada no membro.

### 4.4.2 MemberProps `«Snapshot»`
#### Atributos
* `+ memberId: string`  
  Identificador único do membro (`UUIDv7`).
* `+ userId: string`  
  Referência ao `User` do Bounded Context de *IAM (Identity & Access Management)*.
* `+ cpf: string`  
  CPF do membro (ex.: `12345678900`).
* `+ cnpj: string | null`  
  CNPJ do membro, caso atue como pessoa jurídica (ex.: `12345678000199`).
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
* `+ memberAffiliationType: MemberAffiliationType`  
  Tipo de vínculo do membro (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).
* `+ createdAt: datetime`  
  Data e hora de criação do membro.
* `+ updatedAt: datetime`  
  Data e hora da última atualização do membro.

### 4.4.3 CreateMemberInput `«DTO»`
#### Atributos
* `+ userId: string | null`  
  Referência ao `User` do Bounded Context de *IAM (Identity & Access Management)*, se vier vazio não precisa criar um usuário para o membro.
* `+ cpf: string`  
  CPF do membro (ex.: `12345678900`).
* `+ cnpj: string | null`  
  CNPJ do membro, caso atue como pessoa jurídica (ex.: `12345678000199`).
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
* `+ memberAffiliationType: MemberAffiliationType`  
  Tipo de vínculo do membro (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).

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
Contrato para validar existência, status `ACTIVE`, ausência de vínculo prévio e compatibilidade de `role` com `memberAffiliationType` quando `userId` for informado.
* `- peopleQueryFacade: PeopleQueryFacade`
Contrato interno/de leitura para verificar idempotência (`X-Idempotency-Key`) e unicidade de `cpf`, `cnpj` e `email`.

#### Métodos

* `+ execute(input: RegisterMemberInput): Promise<RegisterMemberOutput>`
Valida idempotência, formato/dígitos de CPF/CNPJ/e-mail, campos obrigatórios de contato/endereço e vínculo opcional com `User` no IAM, criando um `Member` com status `ACTIVE` e identificador `UUIDv7`.

#### RegisterMemberInput `«DTO»`

* `+ idempotencyKey: string`
Chave idempotente (`UUIDv4`) recebida via header `X-Idempotency-Key`.
* `+ userId: string | null`
Identificador opcional de `User` no IAM a ser associado no cadastro.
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
Contrato para validar se o `userId` existe, está `ACTIVE`, não está associado a outro membro e possui `role` compatível com o `memberAffiliationType`.

#### Métodos

* `+ execute(input: LinkUserToMemberInput): Promise<LinkUserToMemberOutput>`
Associa permanentemente um `User` (`ACTIVE` e compatível) a um `Member` (`ACTIVE` e sem `userId` prévio).

#### LinkUserToMemberInput `«DTO»`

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
Contrato interno/de leitura para verificar unicidade quando `email` ou `cnpj` forem alterados.
* `- iamFacade: IamFacade`
Contrato para sincronizar alteração de e-mail de contato com o IAM quando aplicável por solicitação administrativa.

#### Métodos

* `+ execute(input: UpdateMemberDetailsInput): Promise<UpdateMemberDetailsOutput>`
Atualiza dados cadastrais respeitando permissões do ator (`STUDENT`/`TEACHER` restritos a contato e endereço; sem alterar `cpf` ou `memberAffiliationType` por conta própria) e validando unicidade de `email`/`cnpj`.

#### UpdateMemberDetailsInput `«DTO»`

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
Contrato para revogar/inativar o acesso de login quando o membro possuir `userId` vinculado.

#### Métodos

* `+ execute(input: InactivateMemberInput): Promise<InactivateMemberOutput>`
Valida status `ACTIVE` e ausência de vínculos operacionais impeditivos, transita o membro para `INACTIVE` e notifica o IAM via Facade se houver `userId` vinculado.

#### InactivateMemberInput `«DTO»`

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

* `+ findById(memberId: string): Promise<Member null |>`
Busca um membro pelo identificador único (`UUIDv7`) e reidrata o agregado via `Member.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Member null |>`
Busca um membro previamente cadastrado a partir da chave idempotente (`X-Idempotency-Key`) para evitar duplicação em retentativas.
* `+ findByCpf(cpf: string): Promise<Member null |>`
Busca um membro pelo CPF para validar unicidade no cadastro ou atualização.
* `+ findByCnpj(cnpj: string): Promise<Member null |>`
Busca um membro pelo CNPJ (quando informado) para validar unicidade.
* `+ findByEmail(email: string): Promise<Member null |>`
Busca um membro pelo e-mail para validar unicidade.
* `+ findByUserId(userId: string): Promise<Member null |>`
Busca o membro associado a um `userId` do IAM para verificar ausência de vínculo duplicado ou resolver o titular.
* `+ create(member: Member, idempotencyKey: string, auditMetadata: MemberAuditMetadata): Promise<Member>`
Persiste o snapshot inicial do membro (`toSnapshot()`) com `idempotencyKey` única e o registro de auditoria correspondente.
* `+ save(member: Member, auditMetadata?: MemberAuditMetadata): Promise<void>`
Persiste alterações cadastrais, vínculo de `userId` ou transição de status (`ACTIVE` / `INACTIVE`) e grava o evento de auditoria quando informado.

### 4.4.13 DrizzleORMMemberRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(memberId: string): Promise<Member null |>`
Consulta a tabela `members` pelo `member_id` e reidrata via `Member.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Member null |>`
Consulta a coluna `idempotency_key` única na tabela `members` e reidrata via `Member.with(snapshot)` se já existir.
* `+ findByCpf(cpf: string): Promise<Member null |>`
Consulta a tabela `members` filtrando por `cpf` para checagem de unicidade.
* `+ findByCnpj(cnpj: string): Promise<Member null |>`
Consulta a tabela `members` filtrando por `cnpj` quando preenchido.
* `+ findByEmail(email: string): Promise<Member null |>`
Consulta a tabela `members` filtrando por `email` para checagem de unicidade.
* `+ findByUserId(userId: string): Promise<Member null |>`
Consulta a tabela `members` filtrando por `user_id` e reidrata via `Member.with(snapshot)` quando encontrado.
* `+ create(member: Member, idempotencyKey: string, auditMetadata: MemberAuditMetadata): Promise<Member>`
Insere o snapshot do membro (`member.toSnapshot()`) na tabela `members` (tratando violação `23505` de `idempotency_key` retornando o registro existente) e registra o evento imutável na trilha de auditoria.
* `+ save(member: Member, auditMetadata?: MemberAuditMetadata): Promise<void>`
Atualiza os campos da tabela `members` via `member.toSnapshot()` e insere o registro na trilha de auditoria quando `auditMetadata` for informado.

### 4.2.14 PeopleManagementFacade `«Facade»`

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
- `+ findMemberByUserId(userId: string, correlationId: string): Promise<MemberSummary null |>`  
  Localiza o resumo do membro (`memberId`, `userId`, `status`, `role`/`roles`) vinculado a um `userId` autenticado para composição do payload JWT no `AuthenticateUserService`.
- `+ validateRequesterScope(input: ValidateRequesterScopeInput): Promise<ValidateRequesterScopeOutput>`  
  Valida se `requestedById` corresponde a um membro `ACTIVE` com perfil autorizado para a operação ou relatório solicitado.
- `+ getMembersForReport(input: GetMembersForReportInput): Promise<GetMembersForReportOutput>`
  Retorna os dados/snapshots de múltiplos membros por lista de IDs ou filtros de vínculo/status, já aplicando regras de acesso e mascaramento/LGPD para geração de relatórios.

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
Filtro opcional por tipo de vínculo (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).
* `+ status?: MemberStatus | null`
Filtro opcional por estado do membro (`ACTIVE`, `INACTIVE`).
* `+ actorUserId: string`
Identificador do usuário autenticado que solicitou o relatório.
* `+ actorRole: UserRole`
Perfil do ator (`STUDENT`, `TEACHER`, `COORDINATOR` ou `ADMINISTRATIVE_STAFF`).
* `+ actorMemberId: string | null`
Identificador do `Member` associado ao ator autenticado.
* `+ correlationId: string`
Identificador de correlação da requisição.

#### GetMembersForReportOutput `«DTO»`

* `+ members: MemberProps[]`
Lista de snapshots dos membros encontrados, com campos sensíveis ajustados/mascarados conforme permissão e LGPD.
* `+ totalCount: number`
Quantidade total de registros retornados.

### 4.4.15 PeopleQueryFacade `«Facade»`

#### Atributos

* `- memberRepository: MemberRepository`
Repositório interno de leitura/consulta de membros (`Member`) do Bounded Context de *People Management*.

#### Métodos

* `+ findMemberByIdempotencyKey(input: FindMemberByIdempotencyKeyInput): Promise<MemberProps null |>`
Consulta se já existe um membro cadastrado para a `idempotencyKey` (`X-Idempotency-Key`) informada no `RegisterMemberService`, retornando seu snapshot (`MemberProps`) quando encontrado para evitar duplicação em retentativas.
* `+ checkMemberUniqueness(input: CheckMemberUniquenessInput): Promise<CheckMemberUniquenessOutput>`
Verifica a unicidade de `cpf`, `cnpj` e `email` no cadastro ou atualização de membro (`RegisterMemberService` e `UpdateMemberDetailsService`), opcionalmente excluindo `excludeMemberId`.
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
* `+ cnpj?: string | null`
CNPJ a ser verificado quanto à unicidade, quando informado.
* `+ email?: string | null`
Endereço de e-mail a ser verificado quanto à unicidade, quando informado.
* `+ excludeMemberId?: string | null`
Identificador do membro a ser ignorado na validação (útil durante atualização em `UpdateMemberDetailsService`).
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CheckMemberUniquenessOutput `«DTO»`

* `+ isUnique: boolean`
Indica se não há conflito de unicidade para os identificadores informados (`true`) ou se já existe registro em outro membro (`false`).
* `+ conflictingFields: ('cpf' | 'cnpj' | 'email')[]`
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
Cria erro `409` (`MEMBER_DUPLICATE_RECORD`) quando ocorre conflito de unicidade em campos de identificação do membro (como `cpf`, `cnpj`, `email` ou `userId`).
* `+ static userAlreadyLinked(memberId: string, userId: string): PeopleManagementDomainError`
Cria erro `409` (`MEMBER_USER_ALREADY_LINKED`) quando o membro (`memberId`) já possui conta de usuário (`userId`) vinculada ou quando o usuário já está associado a outro membro.
* `+ static invalidStatusTransition(currentStatus: string, targetStatus: string): PeopleManagementDomainError`
Cria erro `409` (`MEMBER_INVALID_STATUS_TRANSITION`) quando a transição de status do membro viola as regras de estado ou quando o membro já se encontra no estado desejado (`ACTIVE` / `INACTIVE`).
* `+ static incompatibleUserRole(role: string, affiliationType: string): PeopleManagementDomainError`
Cria erro `422` (`MEMBER_INCOMPATIBLE_USER_ROLE`) quando o papel de acesso (`UserRole`) é incompatível com o tipo de vínculo (`memberAffiliationType`) ou quando a conta de usuário associada está inativa.
* `+ static blockingFutureLessons(memberId: string, lessonIds: string[]): PeopleManagementDomainError`
Cria erro `422` (`MEMBER_BLOCKING_FUTURE_LESSONS`) quando a inativação do docente (`memberId`) é bloqueada por existirem aulas agendadas (`SCHEDULED`) futuras sem substituto designado.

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
* `+ static create(input: CreateUserInput): User`  
  Cria um novo usuário com status inicial `ACTIVE` e identificador `UUIDv7`.
* `+ static with(input: UserProps): User`  
  Reidrata os dados atuais do usuário a partir do banco de dados, caso a entidade já exista.
* `+ updateAuthenticationPair(email: string | null, newPassword: string | null): void`  
  Modifica o e-mail e/ou gera um novo hash para a senha do usuário.
* `+ verifyPassword(plainPassword: string): Promise<boolean>`  
  Compara a senha em texto plano informada com o `passwordHash` armazenado utilizando o algoritmo de hash (bcrypt/argon2).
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
* `+ correlationId: string`
Identificador de correlação da requisição.

#### CreateUserOutput `«DTO»`

* `+ userId: string`
Identificador (`UUIDv7`) do usuário criado ou já existente para a `idempotencyKey`.
* `+ email: string`
E-mail da conta de usuário.
* `+ role: UserRole`
Perfil atribuído ao usuário.
* `+ status: UserStatus`
Estado inicial do usuário (`ACTIVE`).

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
Token JWT assinado contendo `userId`, `memberId` (ou `null`) e `role`.
* `+ userId: string`
Identificador do usuário autenticado.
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
Valida usuário `ACTIVE`, presença de `email` ou `newPassword`, unicidade do e-mail, confirmação de senha atual (quando alterado pelo próprio titular) e complexidade de `newPassword`, atualizando o hash via `Argon2id` e `updatedAt`.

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
* `+ correlationId: string`
Identificador de correlação da requisição.

#### UpdateCredentialsOutput `«DTO»`

* `+ userId: string`
Identificador do usuário atualizado.
* `+ email: string`
E-mail vigente após a atualização.
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.5.9 InactivateUserService `«Application Service»`

#### Atributos

* Nenhum atributo externo obrigatório além da dependência interna do agregado/repositório.

#### Métodos

* `+ execute(input: InactivateUserInput): Promise<InactivateUserOutput>`
Valida existência do usuário alvo e impede auto-inativação da própria conta ativa, transitando o status para `INACTIVE` e atualizando `updatedAt`.

#### InactivateUserInput `«DTO»`

* `+ targetUserId: string`
Identificador do usuário a ser inativado.
* `+ actorUserId: string`
Identificador do operador autenticado (`ADMINISTRATIVE_STAFF` ou `COORDINATOR`).
* `+ correlationId: string`
Identificador de correlação da requisição.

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
* `+ correlationId: string`
Identificador de correlação da requisição.

#### ActivateUserOutput `«DTO»`

* `+ userId: string`
Identificador do usuário.
* `+ status: UserStatus`
Novo estado do usuário (`ACTIVE`).
* `+ updatedAt: datetime`
Data e hora da atualização.

### 4.5.11 UserRepository `«Repository Interface»`

#### Métodos

* `+ findById(userId: string): Promise<User null |>`
Busca um usuário pelo identificador único (`UUIDv7`) e reidrata o agregado via `User.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<User null |>`
Busca uma conta previamente criada a partir da chave idempotente (`X-Idempotency-Key`) para evitar duplicação em retentativas.
* `+ findByEmail(email: string): Promise<User null |>`
Busca um usuário pelo endereço de e-mail único para autenticação e validação de unicidade.
* `+ create(user: User, idempotencyKey: string, auditMetadata: UserAuditMetadata): Promise<User>`
Persiste o snapshot inicial do usuário (`toSnapshot()`, com `passwordHash` Argon2id) junto com `idempotencyKey` única e registro de auditoria.
* `+ save(user: User, auditMetadata?: UserAuditMetadata): Promise<void>`
Persiste alterações de credenciais (`email` / `passwordHash`) ou status (`ACTIVE` / `INACTIVE`) e grava o evento de auditoria quando informado.

### 4.5.12 DrizzleORMUserRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(userId: string): Promise<User null |>`
Consulta a tabela `users` pelo `user_id` e reidrata via `User.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<User null |>`
Consulta a coluna `idempotency_key` única na tabela `users` e reidrata via `User.with(snapshot)` se já existir.
* `+ findByEmail(email: string): Promise<User null |>`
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

* `+ findUserByIdempotencyKey(input: FindUserByIdempotencyKeyInput): Promise<UserProps null |>`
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

#### Métodos

* `+ validateUserForMemberLink(input: ValidateUserForMemberLinkInput): Promise<ValidateUserForMemberLinkOutput>`
Valida se o usuário (`userId`) existe no *IAM*, está com status `ACTIVE` e possui `role` compatível com o `memberAffiliationType` esperado (usado no `RegisterMemberService` quando `userId` é informado e no `LinkUserToMemberService`).
* `+ syncMemberEmail(input: SyncMemberEmailInput): Promise<SyncMemberEmailOutput>`
Sincroniza a alteração do e-mail de acesso do usuário (`userId`) no *IAM* quando solicitada via `syncEmailWithIam` no `UpdateMemberDetailsService`.
* `+ revokeUserAccessForMember(input: RevokeUserAccessForMemberInput): Promise<RevokeUserAccessForMemberOutput>`
Inativa a conta de usuário (`User`) vinculada ao membro no *IAM* (`INACTIVE`) durante o `InactivateMemberService`, preservando a regra de não auto-inativação do operador.
* `+ restoreUserAccessForMember(input: RestoreUserAccessForMemberInput): Promise<RestoreUserAccessForMemberOutput>`
Reabilita a conta de usuário (`User`) vinculada ao membro no *IAM* (`ACTIVE`) quando exigido pela política de reativação no `ReactivateMemberService`.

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

#### SyncMemberEmailInput `«DTO»`

* `+ userId: string`
Identificador do `User` no *IAM* cujo e-mail será atualizado.
* `+ newEmail: string`
Novo endereço de e-mail sincronizado a partir do cadastro do membro.
* `+ actorUserId: string`
Identificador do usuário autenticado que executou a alteração.
* `+ actorRole: UserRole`
Perfil do ator autenticado.
* `+ correlationId: string`
Identificador de correlação da requisição.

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
* `+ correlationId: string`
Identificador de correlação da requisição.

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
* `+ correlationId: string`
Identificador de correlação da requisição.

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
Código de status HTTP associado ao erro de domínio (`404`, `409` ou `422`), resolvido a partir da classificação do erro.

#### Métodos

* `+ static userNotFound(userId: string): IamDomainError`
Cria erro `404` (`IAM_USER_NOT_FOUND`) quando a conta de usuário (`userId`) não é encontrada no repositório de *IAM*.
* `+ static emailAlreadyInUse(email: string): IamDomainError`
Cria erro `409` (`IAM_EMAIL_ALREADY_IN_USE`) quando o endereço de e-mail informado já pertence a outra conta de usuário no *IAM*.
* `+ static selfInactivationForbidden(userId: string): IamDomainError`
Cria erro `409` (`IAM_SELF_INACTIVATION_FORBIDDEN`) quando o operador autenticado tenta inativar sua própria conta ativa.
* `+ static invalidStatusTransition(currentStatus: string, targetStatus: string): IamDomainError`
Cria erro `409` (`IAM_INVALID_STATUS_TRANSITION`) quando a alteração de status da conta de usuário viola as regras de estado ou já se encontra no estado alvo (`ACTIVE` / `INACTIVE`).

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
  Lista de alocações contendo `subjectId`, `teacherId` (`Member`) e `scheduleSlot` (grade horária).
* `+ status: ClassroomGroupStatus`  
  Estado atual da turma (`OPEN`, `IN_PROGRESS`, `CLOSED`, `CANCELED`).
* `+ version: int`  
  Controle de versão para concorrência otimista no banco de dados (evita *overbooking* de vagas em matrículas simultâneas).
* `+ createdAt: datetime`  
  Data e hora de criação da turma.
* `+ updatedAt: datetime`  
  Data e hora da última atualização da turma.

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

* `+ courseId: string`
Identificador do curso `ACTIVE`.
* `+ name: string`
Nome único da disciplina na matriz do curso.
* `+ workloadHours: int`
Carga horária estritamente positiva (`> 0`).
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

* `+ findById(courseId: string): Promise<Course null |>`
Busca um curso pelo identificador único (`UUIDv7`) incluindo sua matriz curricular (`subjects`) e reidrata via `Course.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Course null |>`
Busca um curso previamente criado a partir da chave idempotente (`X-Idempotency-Key`) evitando duplicidade em retentativas.
* `+ findActiveByName(name: string, excludeCourseId?: string): Promise<Course null |>`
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

* `+ findById(courseId: string): Promise<Course null |>`
Consulta as tabelas de cursos e disciplinas da matriz pelo `course_id` e reidrata via `Course.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Course null |>`
Consulta a coluna `idempotency_key` única na tabela de cursos e reidrata via `Course.with(snapshot)` se já existir.
* `+ findActiveByName(name: string, excludeCourseId?: string): Promise<Course null |>`
Executa busca filtrando por `status = 'ACTIVE'`, `name` e exclusão opcional de `course_id`.
* `+ create(course: Course, idempotencyKey: string, auditMetadata: AcademicCatalogAuditMetadata): Promise<Course>`
Insere o snapshot do curso (`course.toSnapshot()`) tratando violação `23505` de `idempotency_key` retornando o curso original e grava o evento na trilha de auditoria.
* `+ save(course: Course, auditMetadata?: AcademicCatalogAuditMetadata): Promise<void>`
Atualiza o registro do curso e sincroniza as disciplinas da matriz (`subjects`) via `course.toSnapshot()`, registrando auditoria quando informada.

### 4.6.28 ClassroomGroupRepository `«Repository Interface»`

#### Métodos

* `+ findById(classroomGroupId: string): Promise<ClassroomGroup null |>`
Busca uma turma pelo identificador único (`UUIDv7`) incluindo `offerings` e `version` e reidrata via `ClassroomGroup.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<ClassroomGroup null |>`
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

* `+ findById(classroomGroupId: string): Promise<ClassroomGroup null |>`
Consulta a tabela `classroom_groups` e suas ofertas (`classroom_subject_offerings`) pelo `classroom_group_id`, reidratando via `ClassroomGroup.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<ClassroomGroup null |>`
Consulta a coluna `idempotency_key` única em `classroom_groups` e reidrata via `ClassroomGroup.with(snapshot)` se já existir.
* `+ findTeacherScheduleConflicts(teacherId: string, academicTerm: string, scheduleSlot: string, excludeClassroomGroupId?: string): Promise<ClassroomGroup[]>`
Executa consulta filtrando por `academic_term`, `teacher_id` e conflito de `schedule_slot` (excluindo `excludeClassroomGroupId` quando informado).
* `+ create(classroomGroup: ClassroomGroup, idempotencyKey: string, auditMetadata: AcademicCatalogAuditMetadata): Promise<ClassroomGroup>`
Insere o snapshot da turma (`classroomGroup.toSnapshot()`) tratando violação `23505` de `idempotency_key` retornando a existente e registra o evento de auditoria.
* `+ save(classroomGroup: ClassroomGroup, auditMetadata?: AcademicCatalogAuditMetadata): Promise<void>`
Atualiza os dados/ofertas/status da turma via `classroomGroup.toSnapshot()` e grava o registro na trilha de auditoria quando `auditMetadata` é informado.
* `+ saveWithOptimisticLock(classroomGroup: ClassroomGroup, expectedVersion: number, auditMetadata?: AcademicCatalogAuditMetadata): Promise<ClassroomGroup>`
Executa `UPDATE classroom_groups SET enrolled_count = ..., version = expectedVersion + 1, updated_at = ... WHERE classroom_group_id = ... AND version = expectedVersion`; se nenhuma linha for afetada, lança `OptimisticLockError`.

Seguindo a numeração a partir de `### 4.6.29 DrizzleORMClassroomGroupRepository «Repository Implementation»` e mantendo o padrão de formatação da sua especificação, abaixo está a **`AcademicCatalogFacade`** cobrindo o que `Enrollments` exige (validação de curso/turma/vagas/disciplinas/pré-requisitos/horários/mínimos, reserva otimista com `version` e liberação de vagas `enrolledCount +/- 1`, `version + 1`) e as demais costuras mapeadas (`Lessons`, `Attendance Tracking` e `Reports`):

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
* `+ reserveClassroomSeat(input: ReserveClassroomSeatInput): Promise<ReserveClassroomSeatOutput>`
Verifica disponibilidade e reserva uma vaga na `ClassroomGroup` (`enrolledCount + 1`, `version + 1`) com controle de concorrência otimista (`version`) na ativação ou reativação de matrícula.
* `+ releaseClassroomSeat(input: ReleaseClassroomSeatInput): Promise<ReleaseClassroomSeatOutput>`
Libera uma vaga ocupada na `ClassroomGroup` (`enrolledCount - 1`, `version + 1`) com controle de concorrência otimista (`version`) no trancamento ou cancelamento de matrícula ativa.
* `+ getTermMinimumRequirements(input: GetTermMinimumRequirementsInput): Promise<TermMinimumRequirementsOutput>`
Retorna as regras de mínimo de créditos ou disciplinas do período (`sortKey`) para validação na remoção de disciplina da matrícula.
* `+ validateClassroomAndSubjectForLesson(input: ValidateClassroomAndSubjectForLessonInput): Promise<ValidateClassroomAndSubjectForLessonOutput>`
Valida estado da turma (`OPEN`/`IN_PROGRESS`), vínculo da disciplina na turma, alocação do docente (`teacherId`) e regras de grade/horário para operações de aula e chamada.
* `+ getAttendanceMinimumThreshold(input: GetAttendanceMinimumThresholdInput): Promise<AttendanceMinimumThresholdOutput>`
Retorna os parâmetros de frequência mínima regimental da disciplina/curso para apuração no resumo de frequência do aluno.
* `+ validateTeacherScope(input: ValidateTeacherScopeInput): Promise<ValidateTeacherScopeOutput>`
Valida escopo e titularidade (`ownership`) de turmas e disciplinas quando uma consulta ou relatório é solicitado por perfil `TEACHER`.
* `+ checkClassroomClosureEligibility(input: CheckClassroomClosureEligibilityInput): Promise<CheckClassroomClosureEligibilityOutput>`
Verifica pré-condições de catálogo/vagas para encerramento ou cancelamento de turma.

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
* `+ reasons: string[]`
Lista de motivos ou restrições identificadas quando `isValid` for `false` (ex.: curso inativo, turma fechada, sem vagas, disciplina não ofertada, pré-requisito pendente, conflito de `scheduleSlot`).

#### ReserveClassroomSeatInput `«DTO»`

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

* `+ minSubjects: number | null`
Quantidade mínima de disciplinas exigida no período, quando aplicável.
* `+ minCredits: number | null`
Quantidade mínima de créditos exigida no período, quando aplicável.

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

* `+ findById(reportId: string): Promise<Report null |>`
Busca um relatório pelo identificador único (`UUIDv7`) e reidrata o agregado via `Report.with()`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Report null |>`
Busca uma solicitação de relatório previamente criada para a chave idempotente (`X-Idempotency-Key`) evitando reenfileiramento em retentativas.
* `+ claimNextPendingJob(workerId: string): Promise<Report null |>`
Captura de forma exclusiva o próximo job elegível (`PENDING` ou `PROCESSING` recuperável) no PostgreSQL via `SELECT ... FOR UPDATE SKIP LOCKED` e o marca como `PROCESSING`.
* `+ updateCheckpoint(reportId: string, lastProcessedCursor: string | null, processedRows: number): Promise<void>`
Persiste o progresso e o cursor do último lote de 250 registros processado no PostgreSQL para retomada segura em caso de falha/reinício.
* `+ findExpiredCompletedReports(referenceDate: datetime, limit: number): Promise<Report[]>`
Lista relatórios com status `COMPLETED` cujo `expiresAt` já foi ultrapassado em relação a `referenceDate` para a rotina noturna às 02h00.
* `+ create(report: Report, idempotencyKey: string, auditMetadata: ReportAuditMetadata): Promise<Report>`
Persiste a solicitação inicial do relatório (`toSnapshot()`, status `PENDING`) com `idempotencyKey` única e registra o evento de auditoria.
* `+ save(report: Report, auditMetadata?: ReportAuditMetadata): Promise<void>`
Persiste transições de estado (`PROCESSING`, `COMPLETED`, `FAILED`, `EXPIRED`), metadados de arquivo/erro e grava a trilha de auditoria quando informado.

### 4.7.14 DrizzleORMReportRepository `«Repository Implementation»`

#### Atributos

* `- db: DrizzleDatabase`
Instância de conexão ou transação (`tx`) do Drizzle ORM conectada ao PostgreSQL.

#### Métodos

* `+ findById(reportId: string): Promise<Report null |>`
Consulta a tabela `report_jobs` pelo `report_id` e reidrata via `Report.with(snapshot)`.
* `+ findByIdempotencyKey(idempotencyKey: string): Promise<Report null |>`
Consulta a coluna `idempotency_key` única em `report_jobs` e reidrata via `Report.with(snapshot)` se já existir.
* `+ claimNextPendingJob(workerId: string): Promise<Report null |>`
Executa transação com `SELECT ... FOR UPDATE SKIP LOCKED` em `report_jobs` para `status = 'PENDING'` (ou `PROCESSING` órfão/recuperável), atualiza `status = 'PROCESSING'` e `started_at`, e reidrata via `Report.with(snapshot)`.
* `+ updateCheckpoint(reportId: string, lastProcessedCursor: string | null, processedRows: number): Promise<void>`
Atualiza `last_processed_cursor`, `processed_rows` e `updated_at` em `report_jobs` após cada lote de 250 registros.
* `+ findExpiredCompletedReports(referenceDate: datetime, limit: number): Promise<Report[]>`
Consulta `report_jobs` com `status = 'COMPLETED'` e `expires_at <= referenceDate` limitado por `limit`, reidratando via `Report.with(snapshot)`.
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
# 5. Contratos de Operação (Restrições e Garantias)

## 5.1 Contratos de Matrículas (Enrollments)

### Operação: Criar Matrícula (`Enrollment.create` / `EnrollmentsService.createEnrollment`)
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

### Operação: Ativar Matrícula (`Enrollment.activate` / `EnrollmentsService.activateEnrollment`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * A matrícula deve estar estritamente no estado `PENDING`.
  * A turma (`ClassroomGroup`) vinculada deve possuir vaga disponível (`enrolledCount < maxCapacity`) no momento da efetivação.
* **Pós-condições (Garantias):**
  * O status da matrícula transita para `ACTIVE`.
  * Uma vaga é reservada na `ClassroomGroup` (`enrolledCount + 1`) com incremento de `version` sob controle de concorrência otimista (lançando `OptimisticLockError` em caso de colisão simultânea).
  * O evento `EnrollmentActivated` é persistido na trilha de auditoria.

### Operação: Adicionar ou Remover Disciplina (`Enrollment.addSubject` / `Enrollment.removeSubject`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * A matrícula deve estar no estado `PENDING` ou `ACTIVE`.
  * Para adição: a disciplina (`subjectId`) deve ser ofertada pela `ClassroomGroup`, o aluno deve cumprir seus pré-requisitos e não pode haver conflito de horário com as disciplinas já vinculadas.
  * Para remoção: a remoção não pode deixar a matrícula com lista de disciplinas vazia (`subjectIds.length > 1`) nem violar o mínimo de créditos/disciplinas do período.
* **Pós-condições (Garantias):**
  * A lista `subjectIds` da matrícula é atualizada e `updatedAt` é renovado.
  * Caso a matrícula já esteja `ACTIVE`, os registros futuros de frequência (`Attendance`) do aluno são ajustados para refletir apenas as aulas das disciplinas vigentes.

### Operação: Trancar Matrícula (`Enrollment.lock` / `EnrollmentsService.lockEnrollment`)
* **Atores Autorizados:** `STUDENT` (apenas a própria matrícula), `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * A matrícula deve estar no estado `ACTIVE`.
  * Se acionada por `STUDENT`, o `memberId` autenticado deve ser o titular (`studentId`) da matrícula.
* **Pós-condições (Garantias):**
  * O status da matrícula transita para `LOCKED` e `statusReason` armazena o motivo opcional informado.
  * A vaga ocupada pelo aluno na `ClassroomGroup` é liberada (`enrolledCount - 1`, `version + 1`).
  * O evento `EnrollmentLocked` é registrado na trilha de auditoria.

### Operação: Reativar Matrícula (`Enrollment.reactivate` / `EnrollmentsService.reactivateEnrollment`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * A matrícula deve estar no estado `LOCKED`.
  * A turma (`ClassroomGroup`) vinculada deve estar com status `OPEN` ou `IN_PROGRESS` e possuir vaga disponível (`availableSeats > 0`).
* **Pós-condições (Garantias):**
  * O status da matrícula retorna para `ACTIVE` e `statusReason` é limpo (`null`).
  * Uma vaga volta a ser reservada na `ClassroomGroup` (`enrolledCount + 1`, `version + 1`).
  * O evento `EnrollmentActivated` é registrado na trilha de auditoria.

### Operação: Cancelar Matrícula (`Enrollment.cancel` / `EnrollmentsService.cancelEnrollment`)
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

### Operação: Agendar Aula (`Lesson.create` / `LessonsService.scheduleLesson`)
* **Atores Autorizados:** `TEACHER` (apenas para suas próprias disciplinas/turmas), `COORDINATOR`
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`).
  * A turma (`classroomGroupId`) deve existir e estar com status `OPEN` ou `IN_PROGRESS`.
  * A disciplina (`subjectId`) deve estar vinculada à oferta da turma (`ClassroomGroup`).
  * O docente (`memberId`) deve possuir status `ACTIVE`, vínculo `TEACHER` e estar oficialmente alocado à disciplina naquela turma.
  * A data (`scheduledFor`) e os horários (`startTime` < `endTime`) devem respeitar o horário de funcionamento do colégio (**segunda a sexta-feira das 07h00 às 17h00; sábados das 07h00 às 14h00**), sendo proibidos agendamentos aos domingos.
  * Não pode existir outra aula com status `SCHEDULED` ou `TAUGHT` sobrepondo o mesmo intervalo de horário para a mesma turma (`classroomGroupId`) ou para o mesmo professor (`memberId`).
  * A duração (`lessonDurationMinutes`) deve ser estritamente positiva e coerente com a diferença entre `startTime` e `endTime`.
* **Pós-condições (Garantias):**
  * Uma nova entidade `Lesson` é persistida com identificador `UUIDv7` e status inicial `SCHEDULED`.
  * O plano de aula fica imediatamente visível para consulta dos alunos matriculados na turma e da coordenação.

### Operação: Atualizar Dados da Aula Planejada (`LessonsService.updateLesson`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `COORDINATOR`
* **Pré-condições (Restrições):**
  * A aula deve estar estritamente no estado `SCHEDULED` (aulas `TAUGHT` ou `CANCELED` são imutáveis quanto ao agendamento).
  * Caso data ou horário sejam alterados, mantêm-se as validações de janela operacional do colégio e ausência de choque de horário para turma e docente.
* **Pós-condições (Garantias):**
  * Os campos permitidos (`content`, `scheduledFor`, `startTime`, `endTime`, `lessonDurationMinutes`) são atualizados e `updatedAt` é renovado.

### Operação: Anexar ou Remover Material de Apoio (`Lesson.addFile` / `Lesson.removeFile`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `COORDINATOR`
* **Pré-condições (Restrições):**
  * A aula deve estar no estado `SCHEDULED` ou `TAUGHT` (não é permitido anexar materiais a aulas canceladas).
  * O arquivo deve existir previamente no *Object Storage* (S3) com metadados válidos e dentro dos limites permitidos de tamanho/extensão.
* **Pós-condições (Garantias):**
  * O identificador do arquivo (`fileId`) é adicionado ou removido da coleção `fileIds` da aula.
  * Os materiais anexados ficam disponíveis para download via URL pré-assinada aos alunos com matrícula `ACTIVE` na turma.

### Operação: Definir Aula como Ministrada (`Lesson.teach` / `LessonsService.markLessonAsTaught`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `COORDINATOR`
* **Pré-condições (Restrições):**
  * A aula deve estar estritamente no estado `SCHEDULED`.
  * A data da aula (`scheduledFor`) não pode ser uma data futura em relação à data corrente de execução.
  * O conteúdo ministrado (`content`) deve estar preenchido com descrição não vazia.
* **Pós-condições (Garantias):**
  * O status da aula transita definitivamente para o estado terminal `TAUGHT`.
  * O sistema aciona o contexto de *Attendance Tracking* para gerar/habilitar a lista de chamada (`Attendance` com status inicial `PENDING`) para todos os alunos com matrícula `ACTIVE` naquela turma e disciplina.
  * A alteração é registrada na trilha de auditoria.

### Operação: Cancelar Aula (`Lesson.cancel` / `LessonsService.cancelLesson`)
* **Atores Autorizados:** `TEACHER` (titular da aula), `COORDINATOR`
* **Pré-condições (Restrições):**
  * A aula deve estar estritamente no estado `SCHEDULED`.
  * Justificativa obrigatória caso o cancelamento ocorra no mesmo dia da aula ou conforme regra institucional definida pela coordenação.
* **Pós-condições (Garantias):**
  * O status da aula transita definitivamente para o estado terminal `CANCELED`.
  * A aula deixa de gerar pendência de chamada no contexto de *Attendance Tracking* e libera o horário na grade da turma e do professor.
  * O cancelamento é gravado na trilha de auditoria com autor, data/hora e motivo.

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

### Operação: Cadastrar Membro (`Member.create` / `PeopleManagementService.registerMember`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`).
  * O `cpf` deve possuir formato e dígitos verificadores válidos e não pode estar cadastrado em outro `Member` existente.
  * Caso `cnpj` seja informado (ex.: docentes prestadores de serviço PJ), deve possuir dígitos verificadores válidos e ser único no cadastro.
  * O `email` deve possuir formato válido e ser único entre os membros cadastrados.
  * Os campos de telefone (`phoneCountryCode`, `phoneAreaCode`, `phoneNumber`) e endereço completo (`addressStreet`, `addressNumber`, `addressNeighborhood`, `addressCity`, `addressState`, `addressZipCode`, `addressCountry`) devem estar devidamente preenchidos.
  * Caso `userId` seja informado no cadastro inicial, deve referenciar um `User` existente no contexto de *IAM* que ainda não esteja vinculado a nenhum outro membro, com `role` compatível com o `memberAffiliationType`.
* **Pós-condições (Garantias):**
  * Uma nova entidade `Member` é persistida com identificador `UUIDv7` e status inicial `ACTIVE`.
  * Dados sensíveis (como `cpf` e `cnpj`) são armazenados com proteção em repouso e mascarados nos logs de aplicação (conformidade LGPD).
  * Em caso de retentativa com a mesma `X-Idempotency-Key`, o registro original já persistido é retornado sem duplicação.

### Operação: Vincular Conta de Usuário ao Membro (`Member.linkUser` / `PeopleManagementService.linkUserToMember`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`
* **Pré-condições (Restrições):**
  * O membro (`memberId`) deve existir, estar com status `ACTIVE` e ainda não possuir conta de acesso vinculada (`userId === null`).
  * O `userId` informado deve referenciar um `User` existente e `ACTIVE` no contexto de *IAM*, ainda não associado a outro membro.
  * O perfil (`UserRole`) do usuário no *IAM* deve corresponder ao vínculo institucional (`MemberAffiliationType`) do membro (ex.: `STUDENT` ↔ `STUDENT`, `TEACHER` ↔ `TEACHER`).
* **Pós-condições (Garantias):**
  * O identificador `userId` é associado permanentemente ao `Member` e `updatedAt` é atualizado.
  * O vínculo é registrado na trilha de auditoria com `actorId`, `correlationId` e timestamp.

### Operação: Atualizar Dados Cadastrais do Membro (`PeopleManagementService.updateMemberDetails`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, ou o próprio titular (`STUDENT` / `TEACHER`) restrito exclusivamente à atualização de seus dados de contato e endereço
* **Pré-condições (Restrições):**
  * O membro (`memberId`) deve existir no sistema.
  * Caso o `email` ou `cnpj` seja alterado, deve-se garantir que o novo valor não colida com outro registro já existente.
  * Documentos imutáveis de identificação civil (`cpf`) e o tipo de vínculo (`memberAffiliationType`) não podem ser alterados pelo próprio titular, exigindo intervenção administrativa.
* **Pós-condições (Garantias):**
  * Os dados atualizados são persistidos no snapshot do `Member` e `updatedAt` é renovado.
  * Caso o e-mail de contato seja alterado mediante solicitação administrativa, a sincronização com o contexto de *IAM* pode ser acionada conforme política institucional.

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

### Operação: Criar Conta de Usuário (`User.create` / `IamService.createUser`)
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

### Operação: Autenticar Usuário (`User.verifyPassword` / `IamService.authenticateUser`)
* **Atores Autorizados:** Qualquer usuário não autenticado com credenciais cadastradas (endpoint público de login)
* **Pré-condições (Restrições):**
  * Deve existir um `User` correspondente ao `email` informado.
  * O usuário deve estar com status `ACTIVE` (contas `INACTIVE` têm o acesso negado imediatamente).
  * A senha fornecida deve corresponder ao `passwordHash` armazenado na verificação via `verifyPassword()`.
* **Pós-condições (Garantias):**
  * Em caso de sucesso, é emitido um token **JWT** assinado contendo `userId`, `memberId` (quando vinculado) e `role` para autorização nas rotas subsequentes.
  * Em caso de falha (e-mail inexistente, senha incorreta ou usuário inativo), retorna erro genérico de autenticação sem revelar qual dado divergiu, protegendo contra enumeração de contas.
  * Os headers de autorização e senhas submetidas são mascarados (*redacted*) pelos logs do Pino.

### Operação: Atualizar Credenciais de Acesso (`User.updateAuthenticationPair` / `IamService.updateCredentials`)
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

### Operação: Revogar ou Reabilitar Acesso (`IamService.inactivateUser` / `IamService.activateUser`)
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

### Operação: Solicitar Geração de Relatório (`Report.create` / `ReportsService.requestReport`)
* **Atores Autorizados:** `ADMINISTRATIVE_STAFF`, `COORDINATOR`, `TEACHER` (restrito aos relatórios pedagógicos das suas próprias turmas e disciplinas)
* **Pré-condições (Restrições):**
  * O cabeçalho `X-Idempotency-Key` deve ser informado e válido (`UUIDv4`).
  * O solicitante (`requestedById`) deve referenciar um `Member` com status `ACTIVE` e perfil compatível com o escopo do `ReportType` solicitado.
  * O tipo (`type`) e o formato (`format`: `CSV` ou `PDF`) devem ser valores válidos dos respectivos enums.
  * Os filtros obrigatórios em `parameters` (ex.: `classroomGroupId`, `academicTerm` ou intervalo de datas) devem ser válidos e respeitar as regras de isolamento de acesso (*Ownership* — um professor não pode solicitar diários de turmas às quais não está vinculado).
* **Pós-condições (Garantias):**
  * Uma nova entidade `Report` é persistida na tabela de fila (`report_jobs`) com identificador `UUIDv7`, `parameters` e status inicial `PENDING`.
  * **Execução Síncrona (< 1.000 linhas):** Caso a estimativa de volume seja inferior ao limiar de 1.000 registros (Seção 3.4), o sistema pode renderizar e devolver o arquivo imediatamente na resposta HTTP.
  * **Execução Assíncrona (≥ 1.000 linhas):** Para volumes iguais ou superiores a 1.000 registros (ADR-006), a API retorna imediatamente `202 Accepted` com o `reportId` para acompanhamento e dispara o processamento em segundo plano sem bloquear o *Event Loop*.
  * Em caso de retentativa com a mesma `X-Idempotency-Key`, o registro original do relatório é retornado sem reenfileirar duplicatas.

### Operação: Processar Relatório em Segundo Plano (`Report.startProcessing` / `ReportWorker.processJob`)
* **Atores Autorizados:** Processo interno de *Worker* assíncrono do sistema
* **Pré-condições (Restrições):**
  * O registro do relatório deve ser capturado de forma exclusiva na fila do PostgreSQL via `SELECT ... FOR UPDATE SKIP LOCKED` em status `PENDING` (ou retomado em status `PROCESSING` após reinicialização do servidor).
* **Pós-condições (Garantias):**
  * O status transita para `PROCESSING` (via `startProcessing()`) e `startedAt` é registrado.
  * A extração de dados ocorre paginada em **lotes de 250 registros** com gravação de *checkpoints* (`lastProcessedCursor` e progresso) no PostgreSQL para proteger o limite de 2 GB de RAM da instância e permitir retomada granular em caso de queda (ADR-006).

### Operação: Concluir ou Falhar Geração do Relatório (`Report.complete` / `Report.fail`)
* **Atores Autorizados:** Processo interno de *Worker* assíncrono do sistema
* **Pré-condições (Restrições):**
  * O relatório deve estar estritamente no estado `PROCESSING`.
  * Para conclusão (`complete()`): o arquivo CSV ou PDF deve ter sido gerado integralmente e enviado com sucesso para o *Object Storage* (**Amazon S3**).
* **Pós-condições (Garantias):**
  * **Em caso de sucesso (`complete`):** O status transita para `COMPLETED`, persistindo `fileUrl`, `fileSizeBytes`, `completedAt` e definindo o prazo de expiração (`expiresAt`). O evento `ReportCompleted` é emitido para notificar o solicitante.
  * **Em caso de falha (`fail`):** O status transita definitivamente para `FAILED`, persistindo a descrição diagnóstica em `errorMessage` e `completedAt`. O evento `ReportFailed` é registrado na trilha de auditoria.

### Operação: Consultar e Baixar Relatório Gerado (`Report.isReadyForDownload` / `ReportsService.downloadReport`)
* **Atores Autorizados:** O próprio solicitante (`requestedById`) ou `COORDINATOR`
* **Pré-condições (Restrições):**
  * O relatório (`reportId`) deve existir e pertencer ao solicitante autenticado (salvo perfil `COORDINATOR`).
  * O relatório deve estar com status `COMPLETED` e a data/hora corrente deve ser anterior a `expiresAt` (`isReadyForDownload() === true`).
* **Pós-condições (Garantias):**
  * O sistema gera uma **URL pré-assinada (*Presigned URL*)** temporária do Amazon S3 para download direto do arquivo CSV/PDF, sem trafegar o binário pela memória da API.

### Operação: Expirar Relatório Vencido (`Report.expire` / Rotina Noturna de Limpeza)
* **Atores Autorizados:** *Job* agendado interno (executado na janela de manutenção noturna às 02h00)
* **Pré-condições (Restrições):**
  * O relatório deve estar com status `COMPLETED` e possuir `expiresAt` ultrapassado em relação à data/hora atual.
* **Pós-condições (Garantias):**
  * O objeto físico correspondente é removido do bucket no Amazon S3.
  * O status da entidade `Report` transita definitivamente para o estado terminal `EXPIRED` e `fileUrl` é invalidado (`null`), mantendo o histórico auditável da solicitação no PostgreSQL.

---

# 6. Máquinas de Estados
## 6.1 Ciclo de Vida da Matrícula (EnrollmentStatus)
* **Estados:** `PENDING`, `ACTIVE`, `COMPLETED`, `FAILED`, `LOCKED`, `CANCELED`
* **Estado Inicial:** `PENDING`
* **Estados Terminais:** `CANCELED`, `COMPLETED`, `FAILED`

#### Transições Permitidas
* `PENDING` → `ACTIVE` (via `activate()`)
* `PENDING` → `CANCELED` (via `cancel()`)
* `ACTIVE` → `LOCKED` (via `lock()`)
* `ACTIVE` → `CANCELED` (via `cancel()`)
* `ACTIVE` → `COMPLETED` (via `complete()`)
* `ACTIVE` → `FAILED` (via `fail()`)
* `LOCKED` → `ACTIVE` (via `reactivate()`)
* `LOCKED` → `CANCELED` (via `cancel()`)

#### Transições Proibidas
* **Qualquer Estado Final (`CANCELED`, `COMPLETED`, `FAILED`) → Qualquer outro estado:** Estados finais são imutáveis.
* **Autotransições (`X` → `X`):** Não é permitido transitar para o mesmo estado em que a matrícula já se encontra (ex.: `ACTIVE` → `ACTIVE`, `LOCKED` → `LOCKED`).
* `PENDING` → `LOCKED`: Não é possível trancar uma matrícula que ainda não foi ativada.
* `PENDING` → `COMPLETED` / `FAILED`: Uma matrícula não pode ser concluída ou reprovada sem antes ter sido ativada (`ACTIVE`).
* `ACTIVE` → `PENDING`: Uma matrícula ativa não pode retroceder para o estado de pendente.
* `LOCKED` → `PENDING`: Uma matrícula que já foi ativada não pode voltar para o estado de pendente.
* `LOCKED` → `COMPLETED` / `FAILED`: Um aluno com matrícula trancada não pode ser aprovado ou reprovado sem antes reativar a matrícula.

## 6.2 Ciclo de Vida da Aula (LessonStatus)
* **Estados:** `SCHEDULED`, `TAUGHT`, `CANCELED`
* **Estado Inicial:** `SCHEDULED`
* **Estados Terminais:** `TAUGHT`, `CANCELED`

#### Transições Permitidas
* `SCHEDULED` → `TAUGHT` (via `teach()`)
* `SCHEDULED` → `CANCELED` (via `cancel()`)

#### Transições Proibidas
* **Qualquer Estado Final (`TAUGHT`, `CANCELED`) → Qualquer outro estado:** Estados finais são imutáveis.
* **Autotransições (`X` → `X`):** Não é permitido transitar para o mesmo estado em que a aula já se encontra (ex.: `SCHEDULED` → `SCHEDULED`, `TAUGHT` → `TAUGHT`).
* `TAUGHT` → `SCHEDULED`: Uma aula já ministrada não pode retroceder para o estado de agendada.
* `TAUGHT` → `CANCELED`: Não é permitido cancelar uma aula que já foi efetivamente ministrada.
* `CANCELED` → `SCHEDULED`: Uma aula cancelada não pode ser reagendada diretamente (exige a criação de uma nova aula).
* `CANCELED` → `TAUGHT`: Uma aula cancelada não pode ser marcada como ministrada.

## 6.3 Ciclo de Vida da Frequência (AttendanceStatus)
* **Estados:** `PENDING`, `PRESENT`, `ABSENT`, `PARTIAL_ABSENCE`, `EXCUSED_ABSENCE`
* **Estado Inicial:** `PENDING`
* **Estados Terminais:** `EXCUSED_ABSENCE` *(os estados `PRESENT`, `ABSENT` e `PARTIAL_ABSENCE` admitem retificação dentro do prazo regimental ou abono mediante justificativa aprovada)*

#### Transições Permitidas
* `PENDING` → `PRESENT` (via `markAsPresent()`)
* `PENDING` → `ABSENT` (via `markAsAbsent()`)
* `PENDING` → `PARTIAL_ABSENCE` (via `markAsPartialAbsence()`)
* `ABSENT` → `EXCUSED_ABSENCE` (via `markAsExcusedAbsence()`, após aprovação de `AbsenceJustification`)
* `PARTIAL_ABSENCE` → `EXCUSED_ABSENCE` (via `markAsExcusedAbsence()`, após aprovação de `AbsenceJustification`)
* `PRESENT` ↔ `ABSENT` / `PARTIAL_ABSENCE` (retificação de lançamento pelo professor ou coordenador dentro do prazo regimental)

#### Transições Proibidas
* **Estado Final (`EXCUSED_ABSENCE`) → Qualquer outro estado:** Uma falta já abonada e justificada oficialmente é imutável.
* **Autotransições (`X` → `X`):** Não é permitido transitar para o mesmo estado em que a frequência já se encontra (ex.: `PRESENT` → `PRESENT`, `ABSENT` → `ABSENT`).
* `PENDING` → `EXCUSED_ABSENCE`: Não é possível abonar uma falta sem antes ter sido registrada uma ausência (`ABSENT` ou `PARTIAL_ABSENCE`) na chamada.
* `PRESENT` → `EXCUSED_ABSENCE`: Um aluno que compareceu integralmente à aula não possui falta a ser justificada.
* `PRESENT` / `ABSENT` / `PARTIAL_ABSENCE` → `PENDING`: Um registro de frequência já lançado não pode retroceder para o estado de pendente.

## 6.4 Ciclo de Vida da Justificativa de Falta (AbsenceJustificationStatus)
* **Estados:** `PENDING`, `APPROVED`, `REJECTED`
* **Estado Inicial:** `PENDING`
* **Estados Terminais:** `APPROVED`, `REJECTED`

#### Transições Permitidas
* `PENDING` → `APPROVED` (via `approve()`, disparando a atualização da frequência vinculada para `EXCUSED_ABSENCE`)
* `PENDING` → `REJECTED` (via `reject()`, mantendo a frequência vinculada como `ABSENT` ou `PARTIAL_ABSENCE`)

#### Transições Proibidas
* **Qualquer Estado Final (`APPROVED`, `REJECTED`) → Qualquer outro estado:** Decisões já registradas pela secretaria ou coordenação são imutáveis.
* **Autotransições (`X` → `X`):** Não é permitido transitar para o mesmo estado em que a justificativa já se encontra (ex.: `PENDING` → `PENDING`, `APPROVED` → `APPROVED`).
* `APPROVED` → `PENDING` / `REJECTED`: Uma justificativa já aprovada não pode voltar para análise nem ser rejeitada posteriormente.
* `REJECTED` → `PENDING` / `APPROVED`: Uma justificativa já rejeitada não pode ser reaberta ou aprovada diretamente (exige nova submissão caso permitida dentro do prazo).

## 6.5 Ciclo de Vida da Turma (ClassroomGroupStatus)
* **Estados:** `OPEN`, `IN_PROGRESS`, `CLOSED`, `CANCELED`
* **Estado Inicial:** `OPEN`
* **Estados Terminais:** `CLOSED`, `CANCELED`

#### Transições Permitidas
* `OPEN` → `IN_PROGRESS` (via `startClasses()`)
* `OPEN` → `CANCELED` (via `cancel()`)
* `IN_PROGRESS` → `CLOSED` (via `close()`)

#### Transições Proibidas
* **Qualquer Estado Final (`CLOSED`, `CANCELED`) → Qualquer outro estado:** Estados finais são imutáveis.
* **Autotransições (`X` → `X`):** Não é permitido transitar para o mesmo estado em que a turma já se encontra (ex.: `OPEN` → `OPEN`, `IN_PROGRESS` → `IN_PROGRESS`).
* `OPEN` → `CLOSED`: Não é possível encerrar diretamente uma turma cujas aulas sequer foram iniciadas.
* `IN_PROGRESS` → `OPEN`: Uma turma com aulas em andamento não pode retroceder para o estado de aberta para novas ofertas iniciais.
* `IN_PROGRESS` → `CANCELED`: Uma turma que já iniciou o período letivo não pode ser cancelada diretamente (deve ser encerrada via `close()` ou ter suas matrículas individuais tratadas).
* `CLOSED` → `OPEN` / `IN_PROGRESS`: Uma turma já encerrada não pode ser reaberta.
* `CANCELED` → `OPEN` / `IN_PROGRESS`: Uma turma cancelada não pode retomar atividades letivas.

## 6.6 Ciclo de Vida do Relatório (ReportStatus)
* **Estados:** `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `EXPIRED`
* **Estado Inicial:** `PENDING`
* **Estados Terminais:** `FAILED`, `EXPIRED`

#### Transições Permitidas
* `PENDING` → `PROCESSING` (via `startProcessing()`, quando o *worker* inicia a extração e renderização)
* `PROCESSING` → `COMPLETED` (via `complete()`, após gravação do arquivo CSV/PDF no *storage*)
* `PROCESSING` → `FAILED` (via `fail()`, em caso de erro de consulta, renderização ou upload)
* `COMPLETED` → `EXPIRED` (via `expire()`, após o vencimento do prazo de retenção `expiresAt`)

#### Transições Proibidas
* **Qualquer Estado Final (`FAILED`, `EXPIRED`) → Qualquer outro estado:** Estados finais são imutáveis (uma nova geração exige uma nova solicitação de relatório).
* **Autotransições (`X` → `X`):** Não é permitido transitar para o mesmo estado em que o relatório já se encontra (ex.: `PENDING` → `PENDING`, `PROCESSING` → `PROCESSING`).
* `PENDING` → `COMPLETED`: Um relatório não pode ser marcado como concluído sem passar pela etapa de processamento (`PROCESSING`).
* `PENDING` → `EXPIRED`: Não é possível expirar um arquivo que sequer foi gerado.
* `PROCESSING` → `PENDING`: Um relatório em execução não deve retroceder para pendente (retomadas de *checkpoint* ocorrem mantendo o estado `PROCESSING`).
* `COMPLETED` → `PENDING` / `PROCESSING` / `FAILED`: Um relatório já gerado com sucesso não pode voltar à fila nem ser marcado como falho posteriormente.
---
# 7. Desenho Arquitetural

## 7.1 Visão Macro (System Design e Topologia)

### Estilo Arquitetural
O **Singular** adota uma arquitetura **Client-Server** com backend estruturado como um **Monólito Modular** (organizado por *Bounded Contexts* do DDD e padrão MVC adaptado).

Essa escolha evita a sobrecarga operacional de sistemas distribuídos, mantendo o isolamento lógico entre os domínios (`Enrollments`, `Academic Catalog`, `People Management` e `Attendance`) dentro de uma única unidade de implantação (*deploy*), com fronteiras rígidas via *Facades*.

### Diagrama de Contêineres (C4 Model — Nível 2)

```mermaid
flowchart TD
    User["Usuários (Secretaria, Coordenação, Professor, Aluno)\n[Navegador Web]"]

    subgraph Singular ["Singular"]
        SPA["Frontend Web (SPA)\n[React + TypeScript]\nInterface responsiva e controle de visão por perfil"]
        API["Backend API\n[Node.js + Fastify (MVC Adaptado + DDD)]\nRegras de domínio, RBAC, Facades e geração de PDF/CSV"]
        DB[("Banco de Dados Relacional\n[PostgreSQL]\nPersistência transacional, integridade e histórico")]
        Storage[("Object Storage\n[S3 / Local Bucket]\nAnexos de aulas e atestados (FJ)")]
    end

    User -->|"HTTPS (TLS 1.2+)"| SPA
    SPA -->|"REST API / JSON / Arquivos (HTTPS)"| API
    API -->|"TCP / SQL (Lock Otimista)"| DB
    API -->|"HTTPS / SDK"| Storage
```

### Topologia de Implantação e Operação
* **Hospedagem (Orçamento de ~R$ 140/mês):** O Frontend estático é servido via CDN/servidor web leve, enquanto o Backend API (Fastify) e o PostgreSQL rodam em instâncias gerenciadas em região próxima (São Paulo / `sa-east-1`), garantindo baixa latência de rede (< 50 ms) para Mogi Mirim.
* **Alinhamento ao Horário Escolar:** Como o Colégio Sanquim opera de segunda a sexta (07h00 às 17h00) e aos sábados (07h00 às 14h00), rotinas pesadas — como **backups automatizados diários do PostgreSQL**, limpeza de arquivos temporários e processamento de relatórios extensos — são agendadas para a janela noturna (a partir das 02h00) e aos domingos, eliminando concorrência de recursos durante o expediente.
* **Armazenamento Desacoplado de Arquivos:** Documentos comprobatórios de falta justificada (`FJ`) e materiais de apoio das aulas são gravados em *Object Storage* externo ao servidor da aplicação, mantendo o banco relacional leve e rápido para cumprir o SLA de 500 ms.

### Trade-offs da Visão Macro
* **O que ganhamos (Prós):**
  * **Custo operacional mínimo:** Opera confortavelmente dentro do orçamento previsto de infraestrutura sem exigir *clusters*, *brokers* de mensageria ou balanceadores complexos.
  * **Consistência transacional nativa:** Operações críticas (como matrícula e atualização de vagas) ocorrem sob transações ACID na mesma base de dados.
  * **Baixo overhead de memória e CPU:** O Fastify possui footprint reduzido comparado a frameworks pesados, extraindo máxima performance de instâncias de entrada.
* **O que abrimos mão (Contras e Riscos):**
  * **Escalabilidade granular:** Não é possível escalar isoladamente o módulo de matrículas sem escalar o restante da API (risco mitigado pela baixa concorrência simultânea de um único colégio).
  * **Ponto único de falha na janela ativa:** Por não haver redundância multi-servidor ativa (alinhado ao RNF de 99,0%), falhas críticas dependem de *health checks* e reinicialização automática (*auto-restart*), podendo gerar indisponibilidade pontual de alguns minutos.

## 7.2 Visão Micro (Arquitetura Interna e Bounded Contexts)
* **Organização Interna (MVC Adaptado + DDD):** O backend separa estritamente a entrega HTTP (`Controllers`), a renderização de saídas documentais/relatórios (`Views` para PDF/CSV e *Presenters* JSON) e o núcleo de negócio (`Models` subdividido em `Domain`, `Application/Services` e `Infrastructure/Repositories`). A composição de dependências é feita explicitamente via funções de inicialização (`bootstrap()`), sem mágica de contêineres automáticos.
* **Comunicação entre Bounded Contexts:** Os módulos são isolados e **proibidos de realizar consultas SQL cruzadas** nas tabelas de outros contextos. Toda interação entre contextos (ex.: `Enrollments` consultando vagas em `Academic Catalog`) ocorre em memória através de **Facades** públicas expostas por cada módulo.
* **Estrutura de Pastas Padrão:**
```text
src/
├── bootstrap.ts                          # Composição manual de dependências (DI explícita) e registro de rotas
├── shared/                               # Kernel compartilhado (Erros base, CorrelationId, RBAC middlewares, DB/S3 clients)
└── modules/
    ├── enrollments/                      # Bounded Context: Enrollments
    │   ├── models/                       # [M] Camada de Negócio e Dados
    │   │   ├── domain/                   # Entidades puras (Enrollment), Snapshots, DTOs, Events e Enums
    │   │   ├── services/                 # Casos de uso (CreateEnrollment, LockEnrollment, CancelEnrollment)
    │   │   └── repositories/             # Implementação Drizzle/PostgreSQL (reidratação via Enrollment.with())
    │   ├── views/                        # [V] Presenters JSON e geradores de relatórios (PDF / CSV)
    │   ├── controllers/                  # [C] Rotas Fastify, validação de schema e chamada aos Services
    │   └── facades/                      # Contrato público exposto para outros Bounded Contexts
    │
    ├── lessons/                          # Bounded Context: Lessons (Mesma estrutura MVC + DDD)
    │   └── ...                           # domain (Lesson), services (ScheduleLesson, MarkLessonTaught), views (PDF/CSV), facades
    │
    ├── attendance-tracking/              # Bounded Context: Attendance Tracking (Mesma estrutura MVC + DDD)
    │   └── ...                           # domain (Attendance, AbsenceJustification), services, views (Relatórios), facades
    │
    ├── people-management/                # Bounded Context: People Management (Mesma estrutura MVC + DDD)
    │   └── ...                           # domain (Member), services (RegisterMember), repositories, controllers, facades
    │
    ├── identity-access-management/       # Bounded Context: Identity & Access Management (Mesma estrutura MVC + DDD)
    │   └── ...                           # domain (User, UserRole), services (AuthenticateUser), controllers, facades (RBAC)
    │
    └── academic-catalog/                 # Bounded Context: Academic Catalog (Mesma estrutura MVC + DDD)
        └── ...                           # domain (Course, ClassroomGroup, Subject), services (ReserveSeat), facades
```

## 7.3 Estratégia de Persistência e Banco de Dados
* **Modelagem Relacional e Integridade:** Uso de UUIDs gerados na aplicação (`Enrollment.create()`), chaves estrangeiras explícitas dentro do mesmo contexto, referências por ID entre contextos distintos e trilha de auditoria imutável para alterações de estado.
* **Estratégia de Indexação (Atendimento ao RNF de 500 ms):** Criação de índices B-Tree compostos nas colunas de filtragem e ordenação mais frequentes (`(student_id, sort_key)`, `(classroom_group_id, status)` e `(aula_id, student_id)`), combinados com paginação obrigatória nas listagens.
* **Controle de Concorrência:** Versionamento otimista (`version: integer`) na tabela de turmas (`classroom_groups`) para controlar o saldo de vagas sem bloqueios de leitura.
* **Armazenamento de Anexos:** Persistência apenas dos metadados e URLs assinadas no PostgreSQL; binários (atestados e materiais) residem no *Object Storage*.

## 7.4 Segurança, Autenticação e Observabilidade

### Autenticação e Controle de Acesso (RBAC)
* **Autenticação via JWT:** O login valida as credenciais no Bounded Context de *Identity & Access Management* (senhas armazenadas com hash via **`Argon2id`**) e emite um token JWT contendo `userId`, `memberId` e `role` (`STUDENT`, `TEACHER`, `COORDINATOR`, `ADMINISTRATIVE_STAFF`).
* **Autorização em Camadas:**
  * *Nível de Rota (RBAC):* Hooks `preHandler` do Fastify bloqueiam perfis não autorizados antes de acionar o Controller.
  * *Nível de Dados (Ownership):* Nos serviços de consulta e alteração, valida-se a propriedade do recurso (ex.: perfil `STUDENT` só acessa matrículas, aulas e frequências vinculadas ao seu próprio `memberId`).

### Conformidade e Proteção de Dados (LGPD)
* **Mascaramento de Logs (*Redaction*):** O logger nativo do Fastify (Pino) aplica regras estritas de censura (`redact`) para ocultar `password`, `passwordHash`, autenticação com JWT e cookies HttpOnly + Secure = True (em ambiente produtivo), `cpf` e URLs pré-assinadas antes de persistir qualquer linha de log.
* **Trilha de Auditoria Imutável:** Operações mutáveis exigem o cabeçalho `X-Idempotency-Key` (UUIDv4) e gravam registros *append-only* nas tabelas de eventos do domínio (`enrollment_events`) contendo `actor_id`, `correlation_id`, `idempotency_key` e timestamp.

### Observabilidade e Retenção de Logs (S3 Log Archive)
* **Logs Estruturados e Rastreamento (`Pino` + `AsyncLocalStorage`):** Toda requisição HTTP recebe um `X-Correlation-Id` (UUIDv4) na entrada e propaga esse identificador automaticamente em todas as linhas de log (`NDJSON`) emitidas pelos *Controllers*, *Services*, *Facades* e *Repositories*, gravadas localmente com rotação horária.
* **Arquivamento e Inspeção Sob Demanda:** Os arquivos rotacionados são compactados (`gzip`) e enviados em lote (a cada hora ou na janela noturna) para um bucket dedicado no **Amazon S3** particionado por data (`year=YYYY/month=MM/day=DD/`), sendo removidos do disco local após confirmação do upload. A investigação de incidentes históricos ocorre sob demanda via **script CLI local** (`scripts/debug-logs.ts`), que baixa a partição da data do incidente e filtra as entradas pelo `correlationId`.
* **Monitoramento de Saúde (`GET /health`):** Endpoint público leve que valida a conectividade ativa com o PostgreSQL (`SELECT 1`) e o acesso ao Amazon S3, acionando *auto-restart* da instância em caso de falha crítica.

## 7.5 Registros de Decisão Arquitetural (ADRs)

### ADR-001: Escolha da Stack Tecnológica (React + Node.js/Fastify + PostgreSQL)
* **Status:** Aceito
* **Contexto:** O sistema substitui um MVP legado desenvolvido em PHP puro + MySQL (escolha originalmente motivada apenas pela afinidade histórica entre PHP e MySQL, sem critérios arquiteturais). Para a versão definitiva do **Singular**, busca-se uma stack moderna, independente de legado, com alta produtividade para a equipe e robustez transacional.
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* React + Node.js/TypeScript com **Fastify** + **PostgreSQL**.
  * *Opção B:* React + Node.js/TypeScript com **NestJS** + PostgreSQL.
  * *Opção C:* Evolução do legado em PHP + MySQL.
* **Decisão:** Adotar **React + TypeScript** no frontend, **Node.js + TypeScript com Fastify** (com injeção de dependência manual via funções `bootstrap()`) no backend, e **PostgreSQL** como banco de dados relacional.
* **Justificativa (Por que essa decisão?):**
  1. **Alinhamento Cognitivo da Equipe:** React e Node.js/TypeScript já são domínio comum da maioria dos integrantes, eliminando curva de aprendizado de uma nova linguagem.
  2. **Estilo Funcional e Clareza de Composição:** O time possui maior familiaridade com programação funcional e composição explícita. O **Fastify** permite registrar rotas e injetar dependências manualmente via funções `bootstrap()`, evitando a complexidade, o acoplamento a *decorators* e a "mágica" em tempo de execução dos contêineres de DI do NestJS. A Orientação a Objetos fica restrita exatamente onde agrega valor real: na modelagem rica das entidades de domínio e *services*.
  3. **Robustez Relacional (Migração do MySQL para PostgreSQL):** Diferente do MVP em PHP+MySQL, o PostgreSQL oferece suporte superior a tipos de dados, integridade referencial rigorosa, consultas analíticas para relatórios pedagógicos e controle transacional mais maduro.
  4. **Eficiência de Memória RAM e Cold Start (Hardware de 2 GB):** Diferente do NestJS — que possui maior tempo de inicialização (*cold start*) e alto consumo base de memória RAM para manter o contêiner de Injeção de Dependência e metadados de reflexão (*reflect-metadata*) em execução — o **Fastify** possui footprint mínimo de memória, preservando recursos preciosos da instância de **2 vCPU / 2 GB RAM** para o PostgreSQL e para a renderização de relatórios PDF.
* **Trade-offs (Consequências):**
  * *Prós:* Baixíssimo overhead de execução no Fastify, código explícito e fácil de rastrear (sem reflexão/decorators), compartilhamento de tipagem TypeScript entre front e back e alta confiabilidade dos dados no PostgreSQL.
  * *Contras / Riscos:* A injeção manual de dependências exige disciplina na organização dos arquivos `bootstrap()` para evitar que a inicialização fique extensa à medida que novos módulos surgirem.

### ADR-002: Adoção de MVC Adaptado com DDD e Isolamento via Facades
* **Status:** Aceito
* **Contexto:** O projeto exige a estruturação em padrão MVC, porém o sistema possui regras de negócio complexas (máquinas de estado de matrícula, cálculo de frequência, pré-requisitos). O uso de MVC tradicional ("Model ativo" acoplado ao banco) tende a gerar transações locais acopladas, onde um módulo acessa diretamente tabelas ou modelos de outro, misturando regras de negócio com persistência.
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **MVC Adaptado + DDD**, com camada de Domínio pura e comunicação entre módulos via **Facades**.
  * *Opção B:* MVC tradicional puro (Controllers chamando Models acoplados diretamente ao ORM).
  * *Opção C:* Clean Architecture / Hexagonal estrita com múltiplas camadas de abstração.
* **Decisão:** Estruturar o backend seguindo a divisão macro do MVC (`Controllers`, `Views` e `Models`), mas subdividir a camada `Model` seguindo princípios táticos de DDD (`Domain`, `Services` e `Repositories`). A camada `View` no backend fica restrita aos *Presenters* de resposta JSON e aos geradores de documentos/relatórios exportáveis (**PDF e CSV**), já que toda a UI/UX interativa reside na SPA em React. Módulos só se comunicam expondo **Facades**.
* **Justificativa (Por que essa decisão?):**
  * Impede que regras de negócio (como transições de `EnrollmentStatus`) vazem para dentro de queries SQL ou controllers HTTP.
  * O uso obrigatório de **Facades** proíbe transações locais cruzadas entre módulos, garantindo que cada *Bounded Context* seja dono exclusivo de suas tabelas.
* **Trade-offs (Consequências):**
  * *Prós:* Proteção total das invariantes de negócio, facilidade para escrever testes unitários puros na camada de domínio e fronteiras claras para geração de código por AI Coding.
  * *Contras / Riscos:* Maior volume de código estrutural (*boilerplate* de Snapshots, DTOs de entrada e Facades) e necessidade de disciplina rigorosa da equipe durante revisões de código (*code review*) para não furar o isolamento entre módulos.

### ADR-003: Controle de Concorrência Otimista no Saldo de Vagas
* **Status:** Aceito
* **Contexto:** Durante períodos de matrícula, dois funcionários da secretaria podem tentar matricular alunos simultaneamente na última vaga disponível de uma turma (`ClassroomGroup`).
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Lock Otimista** (via coluna de versão `version` no registro da turma).
  * *Opção B:* Lock Pessimista (`SELECT ... FOR UPDATE` bloqueando a linha da turma no banco).
  * *Opção C:* Filas assíncronas sequenciais.
* **Decisão:** Utilizar **Lock Otimista** na atualização do saldo de vagas da turma.
* **Justificativa (Por que essa decisão?):**
  * O cenário operacional é o de um único colégio em uma cidade do interior (Mogi Mirim), sem múltiplas franquias ou tráfego massivo. A probabilidade estatística de colisão no mesmo milissegundo na mesma turma é baixíssima.
  * Diferente de domínios de alta contenção (como plataformas de *iGaming*, onde uma mesma carteira digital sofre rajadas simultâneas de requisições exigindo bloqueios rígidos para não duplicar o *ledger*), aqui o Lock Pessimista adicionaria risco de *deadlocks* e latência desnecessária nas leituras.
* **Trade-offs (Consequências):**
  * *Prós:* Zero bloqueio de leitura no PostgreSQL, implementação nativa e leve via incremento de versão no `UPDATE` e ausência de *deadlocks*.
  * *Contras / Riscos:* Em caso raro de colisão real, a segunda transação falhará com erro de conflito (`OptimisticLockError`), exigindo que o frontend exiba uma mensagem clara para o operador tentar novamente.

### ADR-004: Estratégia de Indexação e Paginação (Sem Cache Distribuído)
* **Status:** Aceito
* **Contexto:** O RNF de desempenho exige tempo de resposta de até **500 ms (p95)** nas consultas de matrículas, cronogramas e frequência, dentro de um orçamento de infraestrutura de ~R$ 140/mês.
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Índices compostos no PostgreSQL + Paginação obrigatória**.
  * *Opção B:* Introdução de servidor de cache em memória (Redis).
* **Decisão:** Atender ao SLA de 500 ms exclusivamente através de modelagem relacional otimizada, índices estratégicos e paginação nas rotas de listagem.
* **Justificativa (Por que essa decisão?):**
  * Para o volume de registros de uma instituição escolar local, o PostgreSQL indexado responde em dezenas de milissegundos. Adicionar Redis aumentaria o custo mensal de nuvem e introduziria complexidade de invalidação de cache (especialmente crítico em dados mutáveis como vagas e frequência).
* **Trade-offs (Consequências):**
  * *Prós:* Arquitetura mais simples, menor custo mensal de hospedagem e garantia de dados sempre atualizados (sem *stale cache*).
  * *Contras / Riscos:* Pequeno acréscimo de tempo nas operações de escrita (`INSERT`/`UPDATE`) devido à atualização das árvores de índices (insignificante para o volume de escrita do colégio).

### ADR-005: Comunicação Síncrona em Memória entre Módulos (Sem Mensageria Externa)
* **Status:** Aceito
* **Contexto:** Os *Bounded Contexts* precisam coordenar ações (ex.: validar pré-requisitos e abater vaga na turma ao efetivar uma matrícula, ou consolidar dados para relatórios).
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Chamadas síncronas em memória via Services/Facades** dentro da mesma transação de banco quando necessário.
  * *Opção B:* *Message Broker* externo (RabbitMQ / Kafka / SQS) com consistência eventual.
* **Decisão:** Toda comunicação entre módulos será realizada via **chamadas diretas em memória através de Facades/Services**, persistindo diretamente no PostgreSQL, sem uso de *brokers* de mensageria.
* **Justificativa (Por que essa decisão?):**
  * Como o sistema é um Monólito Modular conectado a um único banco PostgreSQL, introduzir mensageria distribuída adicionaria pontos de falha de rede, necessidade de padrão *Outbox*, tratamento de consistência eventual e custos adicionais de infraestrutura sem nenhum benefício prático para a escala do colégio.
* **Trade-offs (Consequências):**
  * *Prós:* Fluxo de execução 100% determinístico e fácil de depurar (*stack trace* único), consistência imediata (sem atraso entre matricular e atualizar a vaga) e custo zero de infraestrutura extra.
  * *Contras / Riscos:* Acoplamento temporal durante a requisição HTTP (se a chamada interna demorar, a resposta ao usuário aguarda sua conclusão), mitigado pelo baixo tempo de resposta das operações locais em banco.

### ADR-006: Geração Assíncrona de Relatórios com Fila e Checkpoints no PostgreSQL
* **Status:** Aceito
* **Contexto:** Conforme estabelecido nos Requisitos Não Funcionais, a exportação de relatórios pedagógicos e históricos (PDF ou CSV) que ultrapassem **1.000 linhas** deve ocorrer de forma assíncrona, respeitando um orçamento menor da infraestrutura (~R$ 140/mês, operando em instância com **2 vCPU e 2 GB de RAM**) sem adicionar *brokers* de mensageria ou servidores de cache externos.
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Fila persistida no PostgreSQL** com processamento via *workers/jobs* internos (*on-demand* / *polling* leve), leitura em lotes (*chunks*) com *checkpoints* e armazenamento do arquivo final no **Amazon S3**.
  * *Opção B:* Fila dedicada baseada em Redis (BullMQ) + Amazon S3.
  * *Opção C:* Geração síncrona direta na requisição HTTP com aumento de *timeout*.
* **Decisão:** Utilizar uma tabela dedicada no **PostgreSQL** (`report_jobs`) atuando como fila e máquina de estados do relatório (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`), processando os dados em **lotes de 250 registros** com gravação de *checkpoints* (`lastProcessedCursor` / `progressPercentage`) para retomada em caso de falhas, realizando o upload do arquivo resultante (CSV/PDF) para o **Amazon S3** e entregando-o via URL pré-assinada (*Presigned URL*).
* **Justificativa (Por que essa decisão?):**
  1. **Dimensionamento de Hardware (Limiar de 1.000 Linhas):** Em uma instância de **2 vCPU e 2 GB de RAM**, o corte em **1.000 registros** protege dois gargalos críticos:
     * *Memória RAM (Prevenção de OOM):* Enquanto exportações CSV são leves, a renderização síncrona de relatórios PDF estilizados acima de 1.000 linhas consome dezenas de megabytes de *heap* no Node.js (e *buffers* de ordenação `work_mem` no PostgreSQL), oferecendo risco de *Out of Memory* (OOM Kill) na máquina de 2 GB. O processamento assíncrono paginado em **lotes de 250 registros** mantém o consumo de RAM baixo, constante e previsível.
     * *Proteção do Event Loop:* Evita que a serialização e formatação de grandes volumes bloqueiem a *thread* principal do Fastify por vários segundos, preservando o SLA de **500 ms (p95)** para os demais usuários da secretaria e docentes.
  2. **Zero Custo Adicional de Infraestrutura:** Reutiliza o próprio PostgreSQL como mecanismo de fila e estado (utilizando `SELECT ... FOR UPDATE SKIP LOCKED` para consumo seguro), eliminando o custo e a complexidade operacional de manter uma instância Redis ou RabbitMQ apenas para relatórios esporádicos.
  3. **Resiliência e Retomada (Checkpoints):** Persistir o cursor do último lote processado no PostgreSQL permite que, em caso de queda ou reinício do servidor, o *job* retome a geração exatamente do ponto onde parou sem reprocessar todo o histórico desde o início.
  4. **Desacoplamento de Entrega via Amazon S3:** Gravar o CSV/PDF diretamente no S3 evita consumir o disco local da instância e permite que o usuário baixe o arquivo posteriormente sem onerar a API.
* **Trade-offs (Consequências):**
  * *Prós:* Economia mensal de infraestrutura, proteção contra queda de memória (OOM) em máquinas modestas, tolerância a falhas com retomada granular e preservação do tempo de resposta da API principal.
  * *Contras / Riscos:* Pequena carga adicional de escrita (`UPDATE` de progresso a cada lote) no PostgreSQL durante a execução de relatórios extensos e latência inicial de alguns segundos entre a solicitação e a disponibilidade do download (mitigado pelo disparo *on-demand* em memória logo após o `INSERT` do job e feedback visual de progresso no frontend).
 
 ### ADR-007: Adoção do Drizzle ORM como Camada de Acesso a Dados
* **Status:** Aceito
* **Contexto:** A camada de persistência (`Repositories`) precisa conectar o backend em Node.js/TypeScript + Fastify ao **PostgreSQL**, respeitando o estilo funcional da equipe (sem *decorators* ou reflexão), mantendo baixo consumo de memória RAM na instância de **2 vCPU e 2 GB de RAM**, facilitando a reidratação limpa das entidades de domínio (`Enrollment.with()`) e suportando recursos específicos do PostgreSQL exigidos nas ADRs anteriores (como Lock Otimista e `FOR UPDATE SKIP LOCKED` para a fila de relatórios).
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Drizzle ORM** (ORM leve *SQL-like* com schemas em TypeScript puro e `drizzle-kit` para migrations).
  * *Opção B:* **Prisma ORM** (ORM tradicional com *schema DSL* próprio e *Query Engine* binário).
  * *Opção C:* **TypeORM** (ORM baseado em classes e *decorators*).
  * *Opção D:* **Kysely** (*Query Builder* puro, sem camada de abstração de schema/migrations integrada).
* **Decisão:** Adotar o **Drizzle ORM** (acompanhado do driver nativo `pg` / `postgres.js` e `drizzle-kit`) como ferramenta padrão de modelagem de tabelas, migrations e construção de queries tipadas nos repositórios.
* **Justificativa (Por que essa decisão?):**
  1. **Alinhamento ao Paradigma Funcional e Ausência de Decorators (ADR-001):** Diferente do TypeORM, o Drizzle define tabelas e relações através de funções puras em TypeScript (`pgTable`), sem exigir classes acopladas ao banco ou *decorators*, mantendo total coerência com o estilo funcional e a composição explícita do Fastify.
  2. **DevEx Superior com Transparência SQL (*If you know SQL, you know Drizzle*):** O Drizzle oferece autocompletar estrito de ponta a ponta (inferindo tipos diretamente do schema para o resultado da query) sem esconder o SQL real gerado. Isso facilita o ajuste fino de índices compostos (ADR-004) e a escrita de consultas analíticas para os relatórios pedagógicos, além de ser altamente previsível para geração de código por agentes de AI Coding.
  3. **Zero Overhead de Binário / Baixo Consumo de RAM (Hardware de 2 GB):** Diferente do Prisma — que executa um *Query Engine* binário paralelo consumindo dezenas de megabytes de RAM e adicionando latência de serialização entre Node.js e Rust — o Drizzle compila diretamente para SQL leve em JavaScript, deixando a memória da instância livre para o PostgreSQL e para o *Event Loop* do Fastify.
  4. **Aderência Nativa ao DDD e às ADRs 003 e 006:**
     * *Reidratação Limpa:* Retorna objetos planos (*Plain Old JavaScript Objects*) que mapeiam 1:1 para os *Snapshots* (`EnrollmentProps`), permitindo chamar `Enrollment.with(row)` sem precisar converter instâncias pesadas de ORM.
     * *Recursos Avançados do PostgreSQL:* Suporta nativamente cláusulas `.for('update', { skipLocked: true })` (essencial para o consumo seguro da fila `report_jobs` da ADR-006) e condições atômicas de versão (`WHERE version = currentVersion`) para o Lock Otimista (ADR-003), sem recorrer a strings SQL brutas sem tipagem.
* **Trade-offs (Consequências):**
  * *Prós:* Excelente DevEx com tipagem estrita sem etapa extra de geração de código em cada alteração de query, baixíssimo consumo de memória RAM, SQL previsível e controle total sobre transações e locks do PostgreSQL.
  * *Contras / Riscos:* Por ser mais próximo do SQL (*thin wrapper*), exige que os desenvolvedores tenham domínio básico de SQL relacional (JOINs, índices e transações) e não oferece recursos automáticos de *lazy loading* de relacionamentos (o que, na prática, ajuda a evitar o antipadrão de queries N+1).
 
### ADR-008: Adoção de UUIDv7 para Chaves Primárias
* **Status:** Aceito
* **Contexto:** As entidades de domínio do **Singular** (`Enrollment`, `ClassroomGroup`, `Student`, `Attendance`, etc.) precisam de identificadores únicos globais que possam ser gerados na camada de aplicação/domínio (`Enrollment.create()`), expostos de forma segura nas URLs/APIs para diferentes perfis de acesso (RBAC) e indexados de forma eficiente no **PostgreSQL** (instância de **2 vCPU e 2 GB RAM**).
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **UUIDv7** (identificador de 128 bits ordenado cronologicamente por *timestamp* Unix em milissegundos + bits aleatórios).
  * *Opção B:* **IDs Numéricos Auto-Incrementais** (`SERIAL` / `BIGINT IDENTITY` sequenciais: `1, 2, 3...`).
  * *Opção C:* **UUIDv4** (identificador de 128 bits totalmente aleatório).
* **Decisão:** Utilizar **UUIDv7** gerado na camada de domínio (via biblioteca padrão `uuidv7` ou suporte nativo) como chave primária (`UUID`) em todas as tabelas do PostgreSQL.
* **Justificativa (Por que essa decisão?):**
  1. **Alinhamento ao DDD (Independência do Banco na Criação):** Com IDs auto-incrementais (`SERIAL`), a entidade só descobre seu próprio ID *depois* de ser inserida no PostgreSQL, acoplando o ciclo de vida do domínio à persistência. O **UUIDv7** permite que `Enrollment.create()` nasça com um `enrollmentId` válido e imutável em memória antes mesmo de tocar no banco.
  2. **Segurança e Prevenção contra Enumeração (IDOR):** IDs sequenciais (`GET /enrollments/1042`) expõem o volume real de alunos/matrículas da escola e facilitam ataques de enumeração onde um aluno tenta adivinhar o ID de outro (`1043`). O componente aleatório do UUIDv7 torna os identificadores imprevisíveis na API.
  3. **Performance de Índices B-Tree no PostgreSQL (Vantagem sobre UUIDv4):** Diferente do UUIDv4 — que é totalmente aleatório e causa fragmentação severa de páginas (*page splits*) e alto consumo de cache/I/O nos índices B-Tree do PostgreSQL — o **UUIDv7** possui prefixo temporal monotônico (crescente). Isso faz com que novos registros sejam inseridos sempre ao final do índice, mantendo a localidade de cache em memória RAM (crucial na máquina de **2 GB RAM**) e oferecendo velocidade de escrita próxima à de um `BIGINT` sequencial.
  4. **Ordenação Cronológica Implícita:** Como os primeiros 48 bits representam o *timestamp* de criação, os registros já possuem ordenação temporal natural e servem como cursores eficientes para paginação e retomada de *jobs* (ADR-006).
* **Trade-offs (Consequências):**
  * *Prós:* Desacoplamento entre domínio e banco de dados, proteção contra enumeração de registros na URL, baixa fragmentação de índices no PostgreSQL e paginação por cursor simplificada.
  * *Contras / Riscos:* Ocupa **16 bytes** por chave (contra 4 ou 8 bytes de um `INTEGER`/`BIGINT`), aumentando levemente o tamanho dos índices em disco (impacto irrelevante para a volumetria de um único colégio), e expõe de forma aproximada o *timestamp* de criação do registro a quem decodificar o UUID (aceitável para o domínio acadêmico).

### ADR-009: Idempotência via Header HTTP e Restrição Única nas Tabelas de Domínio/Auditoria
* **Status:** Aceito
* **Contexto:** Conforme estabelecido nos Requisitos Não Funcionais (Seção 3.3), operações críticas de escrita e mudança de estado — como criação de matrícula, trancamento/cancelamento, lançamento de frequência e solicitação de relatórios — devem ser **idempotentes** contra retentativas de rede e cliques duplos, mantendo o esquema do banco mínimo sem Redis e sem criar uma tabela global genérica de chaves HTTP.
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Header HTTP `X-Idempotency-Key` (UUIDv4)** persistido diretamente como coluna `UNIQUE` nas próprias **tabelas de domínio (para criações)** e nas **tabelas de histórico/eventos (*Outbox*/Auditoria, para mudanças de estado)**.
  * *Opção B:* Tabela global dedicada (`idempotency_keys`) interceptando todas as rotas HTTP.
  * *Opção C:* Cache externo em Redis com TTL.
* **Decisão:** Exigir o cabeçalho `X-Idempotency-Key` (UUIDv4 gerado no React via `crypto.randomUUID()`) nos endpoints mutáveis. O valor é passado até a camada de persistência e gravado na mesma operação de escrita da entidade (ex.: coluna `idempotency_key` na tabela `enrollments`) ou do evento de transição de estado (ex.: `enrollment_events`). Em caso de violação da *constraint* `UNIQUE` no PostgreSQL (código `23505`), o repositório recupera e retorna o recurso já persistido anteriormente.
* **Justificativa (Por que essa decisão?):**
  1. **Zero Round-Trips Extras no Caminho Feliz:** Diferente de uma tabela separada de idempotência (que exige um `SELECT` antes e um `INSERT` depois), gravar a chave na própria linha da entidade/histórico executa a validação e a persistência em **um único comando SQL atômico**.
  2. **Alinhamento ao Domínio e Rastreabilidade:** A chave de requisição fica vinculada diretamente ao registro de negócio ou ao log de auditoria/outbox que ela originou, facilitando a rastreabilidade de ponta a ponta sem precisar de rotinas periódicas de limpeza (*garbage collection*) de chaves expiradas.
  3. **Proteção Nativa pelo PostgreSQL:** A garantia contra duplicidade em concorrência é assegurada diretamente pelo índice único do banco de dados, sem condições de corrida (*race conditions*) entre verificar e inserir.
* **Trade-offs (Consequências):**
  * *Prós:* Esquema de banco mais limpo, ausência de consultas extras de verificação antes da escrita, atomicidade garantida pelo PostgreSQL e zero necessidade de jobs de limpeza de chaves antigas.
  * *Contras / Riscos:* Operações de atualização (`PATCH`/`PUT`) sobre uma mesma entidade exigem que a chave seja armazenada em uma tabela de histórico/eventos (estilo *Outbox*) em vez da tabela principal da entidade (para não perder o histórico de chaves anteriores), e o frontend (React) precisa gerenciar o ciclo de vida do `X-Idempotency-Key` por tentativa de formulário.
 
### ADR-010: Observabilidade com Pino, S3 Log Archive e Script CLI Local (Sem APM ou AWS Athena)
* **Status:** Aceito
* **Contexto:** O sistema precisa garantir rastreabilidade de ponta a ponta entre Bounded Contexts (via `X-Correlation-Id`) e retenção histórica de logs para diagnóstico de incidentes e auditoria, respeitando um orçamento menor (~R$ 140/mês) e a capacidade limitada de memória da instância (**2 vCPU e 2 GB RAM**).
* **Alternativas Consideradas:**
  * *Opção A (Escolhida):* **Pino (logger nativo do Fastify) + `AsyncLocalStorage`**, rotação local horária compactada em `gzip` para o **Amazon S3** e **script CLI manual** para consulta sob demanda.
  * *Opção B:* Plataformas de APM / Observabilidade gerenciada (Datadog, New Relic) ou *stack* auto-hospedada (ELK / Grafana Loki).
  * *Opção C:* Arquivamento no Amazon S3 com consultas via **AWS Athena** + AWS Glue Data Catalog.
* **Decisão:** Utilizar o logger **Pino** integrado ao `AsyncLocalStorage` do Node.js para gerar logs estruturados (`NDJSON`), rotacionando e compactando os arquivos localmente para envio em lote ao **Amazon S3** (particionado por data). Descartar agentes de APM, servidores de indexação e AWS Athena, realizando a depuração de logs históricos através de um **script CLI local** que baixa apenas os arquivos `.gz` da data específica do incidente e filtra pelo `correlationId`.
* **Justificativa (Por que essa decisão?):**
  1. **Preservação de Memória RAM (Hardware de 2 GB):** Agentes de APM e *stacks* como ELK/Loki consomem dezenas ou centenas de megabytes de RAM para coleta e indexação em tempo real, o que comprometeria a estabilidade do PostgreSQL e do Fastify na instância de 2 GB. O Pino possui overhead praticamente nulo.
  2. **Custo Operacional Próximo de Zero (FinOps):** O armazenamento de logs de texto compactados (`gzip`) no S3 custa centavos por mês. Além disso, dispensar o AWS Athena elimina o custo de configuração/manutenção do Glue Data Catalog e cobranças por varredura de queries, já que o volume diário de logs de um único colégio ocupa poucos megabytes e pode ser baixado e filtrado localmente em segundos.
  3. **Rastreabilidade Limpa no Código:** O uso do `AsyncLocalStorage` propaga o `correlationId` através de toda a pilha de execução (*Controller* → *Service* → *Facade* → *Repository*) sem poluir as assinaturas dos métodos de domínio.
* **Trade-offs (Consequências):**
  * *Prós:* Custo adicional próximo de zero, zero impacto na memória RAM da aplicação, retenção histórica de longo prazo no S3 e depuração simples via linha de comando.
  * *Contras / Riscos:* Ausência de *dashboards* visuais em tempo real ou alertas automáticos complexos de métricas, incapacidade de executar consultas analíticas agregadas sobre meses inteiros de logs de uma só vez e atraso de até 1 hora entre o evento ocorrer e o arquivo aparecer no S3 (mitigado pela leitura direta do arquivo de log local da hora corrente em incidentes imediatos).

