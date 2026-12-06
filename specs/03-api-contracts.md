# API REST Schema

## Bounded Context: Enrollments
### 1. Matricular Aluno
- **Route Path:** `POST /api/v1/enrollments`
- **Headers:** `X-Idempotency-Key`
- **Body Payload:**
  ```json
  {
    "studentId": "01a2464b-f16f-77bc-afbb-2fe4c2721b26",
    "courseId": "01a2464b-ff19-7710-854e-18cb3e3aae59",
    "classroomGroupId": "01a2464b-ff19-7710-854e-1d508137f8f2"
  }
  ```
- **Respostas:**
  - `204 No-Content`: O aluno foi matriculado com sucesso.
  - `400 Bad Request`: Possui dados faltantes para matricular o aluno.
    ```json
    {
      "title": "The payload is invalid",
      "details": "The payload has one or more validation errors, please fix them and try again.",
      "validation": [
        {
          "message": "Student ID should not be empty",
          "field": "studentId"
        }
      ]
    }
    ```
  - `409 Conflict`: Aluno já foi matriculado.
     ```json
      {
        "title": "The payload is invalid",
        "details": "The payload has one or more validation errors, please fix them and try again.",
        "validation": [
          {
            "message": "Student ID should not be empty",
            "field": "studentId"
          }
        ]
      }
      ```
- **Efeitos no Domínio:**

### 2. Atualizar Matrícula
- **Route Path:** `PUT  /api/v1/enrollments/:enrollment-id`
- **Headers:** `X-Idempotency-Key`
- **Body Payload:**
```json
{
  "studentId": "01a2464b-f16f-77bc-afbb-2fe4c2721b26"
  "courseId": "01a2464b-ff19-7710-854e-18cb3e3aae59",
  "classroomGroupId": "01a2464b-ff19-7710-854e-1d508137f8f2",
  "disciplines": [
    "01a2464b-ff19-7710-854e-3b201271a780",
    "01a2464b-ff19-7710-854e-35142d3a556e",
    "01a2464b-ff19-7710-854e-3276c048334e"
  ]
}
```

### 3. Cancelar Matrícula
- **Route Path:** `PATCH  /api/v1/enrollments/:enrollment-id`
- **Headers:** `X-Idempotency-Key`


## Bounded Context: Lessons
## Bounded Context: Attendance Tracking
## Bounded Context: People Management
## Bounded Context: Identity & Access Management
## Bounded Context: Academic Catalog
