# Diagrama de Casos de Uso — Singular

> **Sistema de Gestão Acadêmica — Colégio Sanquim (Mogi Mirim – SP)**

Este documento apresenta uma visão geral dos casos de uso do **Singular** reconciliada com os perfis de acesso (RBAC), contratos da API REST, regras de domínio e processos automatizados do sistema.

```mermaid
%%{init: {
  'flowchart': {
    'nodeSpacing': 45,
    'rankSpacing': 95,
    'curve': 'basis',
    'padding': 16
  }
}}%%
flowchart LR
    %% Coluna Esquerda: Atores
    subgraph Atores ["Atores do Sistema"]
        direction TB
        Guest["Usuário Não Autenticado"]
        AuthUser["Usuário Autenticado"]
        Student["Aluno"]
        Teacher["Professor"]
        Staff["Funcionário da Secretaria"]
        Coord["Coordenador Pedagógico"]
        Worker["Worker / Rotina Agendada"]
    end

    %% Coluna Central / Direita: Casos de Uso Agrupados por Domínio
    subgraph CasosDeUso ["Casos de Uso"]
        direction TB

        subgraph Acesso ["Acesso, Usuários e Pessoas"]
            direction LR
            UC_Auth(["Autenticar e Encerrar Sessão"])
            UC_UpdateCreds(["Atualizar Credenciais Próprias"])
            UC_ManageUsers(["Gerenciar Contas e Credenciais"])
            UC_ManageMembers(["Gerenciar Cadastros e Vínculos"])
        end

        subgraph Catalogo ["Catálogo Acadêmico"]
            direction LR
            UC_ManageCourses(["Gerenciar Cursos e Matriz"])
            UC_ManageClassrooms(["Gerenciar Turmas e Docentes"])
        end

        subgraph Matriculas ["Gestão de Matrículas"]
            direction LR
            UC_CreateEnroll(["Criar e Ativar Matrícula"])
            UC_EditEnrollSubjects(["Adicionar / Remover Disciplinas"])
            UC_LockEnroll(["Trancar / Reativar Matrícula"])
            UC_CancelEnroll(["Cancelar Matrícula"])
            UC_ConcludeEnroll(["Encerrar Matrícula"])
            UC_ViewEnroll(["Consultar Matrícula"])
        end

        subgraph Aulas ["Gestão de Aulas"]
            direction LR
            UC_ScheduleLesson(["Agendar / Atualizar Aula"])
            UC_LessonMaterials(["Gerir Materiais de Apoio"])
            UC_MarkTaught(["Marcar Aula como Ministrada"])
            UC_CancelLesson(["Cancelar Aula"])
            UC_ViewLesson(["Consultar Aulas e Histórico"])
        end

        subgraph Frequencia ["Frequência e Justificativas"]
            direction LR
            UC_RecordAtt(["Registrar / Retificar Frequência"])
            UC_RequestJust(["Solicitar Justificativa de Falta"])
            UC_ReviewJust(["Avaliar Justificativa de Falta"])
            UC_ViewAtt(["Consultar Frequência"])
        end

        subgraph Relatorios ["Relatórios e Automação"]
            direction LR
            UC_RequestReport(["Solicitar Relatório (CSV/PDF)"])
            UC_DownloadReport(["Baixar Relatório Gerado"])
            UC_ProcessReport(["Processar em Lotes (Worker)"])
            UC_ExpireReport(["Expirar Relatórios (Noturno)"])
        end
    end

    %% Conexões — Usuário Não Autenticado
    Guest --> UC_Auth

    %% Conexões — Usuário Autenticado (Sessão e Credenciais Próprias)
    AuthUser --> UC_Auth
    AuthUser --> UC_UpdateCreds

    %% Conexões — Aluno
    Student --> UC_LockEnroll
    Student --> UC_ViewEnroll
    Student --> UC_ViewLesson
    Student --> UC_RequestJust
    Student --> UC_ViewAtt

    %% Conexões — Professor
    Teacher --> UC_ScheduleLesson
    Teacher --> UC_LessonMaterials
    Teacher --> UC_MarkTaught
    Teacher --> UC_CancelLesson
    Teacher --> UC_ViewLesson
    Teacher --> UC_RecordAtt
    Teacher --> UC_ViewAtt
    Teacher --> UC_RequestReport
    Teacher --> UC_DownloadReport

    %% Conexões — Funcionário da Secretaria
    Staff --> UC_ManageUsers
    Staff --> UC_ManageMembers
    Staff --> UC_CreateEnroll
    Staff --> UC_EditEnrollSubjects
    Staff --> UC_LockEnroll
    Staff --> UC_ViewEnroll
    Staff --> UC_RecordAtt
    Staff --> UC_RequestJust
    Staff --> UC_ReviewJust
    Staff --> UC_ViewAtt
    Staff --> UC_RequestReport
    Staff --> UC_DownloadReport

    %% Conexões — Coordenador Pedagógico
    Coord --> UC_ManageCourses
    Coord --> UC_ManageClassrooms
    Coord --> UC_CreateEnroll
    Coord --> UC_EditEnrollSubjects
    Coord --> UC_LockEnroll
    Coord --> UC_CancelEnroll
    Coord --> UC_ConcludeEnroll
    Coord --> UC_ViewEnroll
    Coord --> UC_LessonMaterials
    Coord --> UC_MarkTaught
    Coord --> UC_ScheduleLesson
    Coord --> UC_CancelLesson
    Coord --> UC_ViewLesson
    Coord --> UC_RecordAtt
    Coord --> UC_RequestJust
    Coord --> UC_ReviewJust
    Coord --> UC_ViewAtt
    Coord --> UC_RequestReport
    Coord --> UC_DownloadReport

    %% Conexões — Worker / Rotina Agendada
    Worker --> UC_ProcessReport
    Worker --> UC_ExpireReport
```