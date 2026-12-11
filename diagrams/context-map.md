# Mapa de Costuras entre Contextos

```mermaid
flowchart LR
    ENR["Enrollments"]
    LES["Lessons"]
    ATT["Attendance Tracking"]
    PM["People Management"]
    IAM["IAM"]
    AC["Academic Catalog"]
    REP["Reports"]
    S3["Infraestrutura (S3 e uploads)"]
    LES -->|"EnrollmentsFacade: 2 método(s)"| ENR
    ATT -->|"EnrollmentsFacade: 1 método(s)"| ENR
    AC -->|"EnrollmentsFacade: 2 método(s)"| ENR
    REP -->|"EnrollmentsFacade: 1 método(s)"| ENR
    ENR -->|"LessonsFacade: 1 método(s)"| LES
    PM -->|"LessonsFacade: 1 método(s)"| LES
    AC -->|"LessonsFacade: 2 método(s)"| LES
    ATT -->|"LessonsFacade: 2 método(s)"| LES
    REP -->|"LessonsFacade: 1 método(s)"| LES
    ENR -->|"AttendanceTrackingFacade: 2 método(s)"| ATT
    LES -->|"AttendanceTrackingFacade: 2 método(s)"| ATT
    REP -->|"AttendanceTrackingFacade: 1 método(s)"| ATT
    ENR -->|"PeopleManagementFacade: 3 método(s)"| PM
    ATT -->|"PeopleManagementFacade: 1 método(s)"| PM
    LES -->|"PeopleManagementFacade: 1 método(s)"| PM
    AC -->|"PeopleManagementFacade: 1 método(s)"| PM
    IAM -->|"PeopleManagementFacade: 1 método(s)"| PM
    REP -->|"PeopleManagementFacade: 2 método(s)"| PM
    PM -->|"IamFacade: 4 método(s)"| IAM
    ENR -->|"AcademicCatalogFacade: 5 método(s)"| AC
    LES -->|"AcademicCatalogFacade: 2 método(s)"| AC
    ATT -->|"AcademicCatalogFacade: 2 método(s)"| AC
    REP -->|"AcademicCatalogFacade: 2 método(s)"| AC
    LES -->|"FileUploadFacade: 3 método(s)"| S3
    ATT -->|"FileUploadFacade: 1 método(s)"| S3
    REP -->|"ObjectStorageFacade: 5 método(s)"| S3
    LES -->|"ObjectStorageFacade: 1 método(s)"| S3
```
