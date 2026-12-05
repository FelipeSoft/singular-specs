## 1. Requisitos Funcionais
### 1.1 Gestão de Matrículas
- **Matricular Aluno:** O sistema deve permitir ao funcionário da secretaria realizar a matrícula de um aluno em disciplinas disponíveis, validando pré-requisitos, choques de horário e disponibilidade de vagas.
- **Atualizar Matrícula:** O sistema deve permitir que o funcionário atualize a matrícula do aluno, adicionando ou removendo disciplinas, conforme regras de período e limites de créditos.
- **Cancelar Matrícula:** O sistema deve permitir que o coordenador cancele totalmente ou parcialmente a matrícula de um aluno, liberando as vagas nas turmas e registrando o motivo no histórico.
- **Trancar Matrícula:** O sistema deve permitir ao aluno ou funcionário trancar a matrícula do curso, cancelando automaticamente todas as disciplinas e alterando o status acadêmico.
- **Consultar Matrícula:** O sistema deve permitir a consulta às matrículas ativas ou históricas de um aluno, exibindo dados conforme o perfil de acesso do usuário.

### 1.2 Gestão de Aulas
- **Adicionar Aula:** O sistema deve permitir ao professor ou coordenador agendar uma nova aula, vinculando-a a uma turma, com verificação de conflitos e reserva de recursos.
- **Atualizar Aula:** O sistema deve permitir a edição dos dados de uma aula não ministrada (data, horário, local, conteúdo planejado), respeitando prazos e permissões.
- **Remover Aula:** O sistema deve permitir a remoção de uma aula do cronograma antes que ela chegue ao conhecimento dos professores.
- **Cancelar Aula:** O sistema deve permitir cancelar uma aula futura, exigindo ou não justificativa conforme regra institucional, desde que ela ainda não tenha sido ministrada ou já esteja cancelada
- **Definir Aula Ministrada:** O sistema deve permitir ao professor alterar o status de uma aula agendada para "Ministrada", desde que a data seja válida e a aula ainda não tenha esse status, e adicionar o conteúdo ministrado, registrando texto descritivo e materiais de apoio.
- **Visualizar Detalhes da Aula:** O sistema deve permitir que professores, alunos e coordenadores visualizem os dados detalhados de aulas realizadas ou agendadas, conforme o perfil de acesso.
- **Consultar Histórico de Aulas Ministradas:** O sistema deve permitir a consulta ao histórico de aulas ministradas, com dados agregados e detalhados, e possibilidade de exportação controlada conforme permissão.

### 1.3 Controle de Frequência
- **Registrar Frequência:** O sistema deve permitir ao funcionário da secretaria realizar a matrícula de um aluno em disciplinas disponíveis, validando pré-requisitos, choques de horário e disponibilidade de vagas.
- **Atualizar Frequência:** O sistema deve permitir que o funcionário atualize a matrícula do aluno, adicionando ou removendo disciplinas, conforme regras de período e limites de créditos.
- **Justificar Frequência:** O sistema deve permitir que o coordenador cancele totalmente ou parcialmente a matrícula de um aluno, liberando as vagas nas turmas e registrando o motivo no histórico.
- **Consultar Frequência:** O sistema deve permitir ao aluno ou funcionário trancar a matrícula do curso, cancelando automaticamente todas as disciplinas e alterando o status acadêmico.

## 2. Requisitos Não Funcionais
## 3. Modelo de Domínio

## Bounded Context: Enrollments

## Bounded Context: Lessons
## Bounded Context: Attendance Tracking
## Bounded Context: People Management
## Bounded Context: Identity & Access Management
## Bounded Context: Academic Catalog

### 3.1 Enrollment
### 3.2 Lesson
### 3.3 User
- **role:** nível de permissão para o sistema (possíveis valores: `teacher`, `coordinator`)
- id BIGINT PRIMARY KEY AUTO_INCREMENT,
- user_id BIGINT NOT NULL,
- phone VARCHAR(100),
- cpf CHAR(11) NOT NULL UNIQUE,
- rg CHAR(9) NOT NULL UNIQUE,
- address_id BIGINT NOT NULL,
- created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
- updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
- status BOOLEAN NOT NULL,

### 3.4 Student

## 4. Restrições e Garantias
## 5. Desenho Arquitetural
