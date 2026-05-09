TASKFLOW - TEAM TASK MANAGER
Full-Stack Web Application
Vikas Kumar | vikaskr3811@gmail.com | github.com/vikas3811


ABOUT THE PROJECT
----------------------------------------------------------------
TaskFlow is a full-stack team productivity application where
users can create projects, assign tasks, track progress and
manage team access through role-based permissions.

Built as part of a take-home assessment for ethara.ai with a
timeline of 1-2 days.

TECH STACK
----------------------------------------------------------------
Backend:
  - Java 17
  - Spring Boot 3.2
  - Spring Security + JWT
  - Spring Data JPA / Hibernate
  - PostgreSQL
  - Maven

Frontend:
  - React 18
  - React Router DOM v6
  - Axios
  - Vite

FEATURES
----------------------------------------------------------------
Authentication:
  - User signup and login with JWT tokens
  - Tokens validated on every protected request
  - Passwords stored as bcrypt hashes

Role-Based Access Control:
  - ADMIN: create projects, manage members,
           create and delete tasks
  - MEMBER: view assigned projects,
            create tasks, update task status

Projects:
  - Create, update, delete projects (Admin only)
  - Add or remove team members
  - Progress tracking per project
  - Overdue task count

Tasks:
  - Create tasks inside projects
  - Assign to any project member
  - Four status stages:
    TODO → IN_PROGRESS → IN_REVIEW → DONE
  - Priority levels: LOW / MEDIUM / HIGH / URGENT
  - Due dates with automatic overdue detection
  - Edit and delete tasks

Dashboard:
  - Total projects, tasks, completed and overdue counts
  - Overall progress bar
  - Recent tasks and projects summary

My Tasks:
  - View all tasks assigned to logged-in user
  - Filter by status
  - Overdue alert panel
  - Quick inline status update

DATABASE SCHEMA
----------------------------------------------------------------
5 Tables:

users
  - id, email (unique), password (bcrypt),
    full_name, role, created_at

projects
  - id, name, description, owner_id (FK), created_at

project_members (join table)
  - project_id (FK), user_id (FK)

tasks
  - id, title, description, status, priority,
    due_date, project_id (FK), assignee_id (FK),
    created_by_id (FK), created_at, updated_at

REST API ENDPOINTS
----------------------------------------------------------------
Auth:
  POST   /api/auth/signup
  POST   /api/auth/login

Users:
  GET    /api/users
  GET    /api/users/me

Projects:
  GET    /api/projects
  POST   /api/projects
  GET    /api/projects/{id}
  PUT    /api/projects/{id}
  DELETE /api/projects/{id}
  POST   /api/projects/{id}/members/{uid}
  DELETE /api/projects/{id}/members/{uid}

Tasks:
  GET    /api/projects/{pid}/tasks
  POST   /api/projects/{pid}/tasks
  GET    /api/tasks/{id}
  PUT    /api/tasks/{id}
  DELETE /api/tasks/{id}
  PATCH  /api/tasks/{id}/status
  GET    /api/tasks/my
  GET    /api/tasks/overdue

Dashboard:
  GET    /api/dashboard

SECURITY
----------------------------------------------------------------
- All endpoints except /api/auth/** require a valid JWT
- JWT is signed with HS256 and expires in 24 hours
- Role checks enforced at service layer
- Members can only see projects they are added to
- Only project owners can delete or modify their projects
- Proper 401 and 403 responses for unauthorized access

HOW TO RUN LOCALLY
----------------------------------------------------------------
Prerequisites: Java 17+, Maven, Node.js 18+, PostgreSQL

1. Clone the repo:
   git clone https://github.com/vikas3811/team-task-manager.git

2. Create a PostgreSQL database named "taskmanager"

3. Update backend/src/main/resources/application.properties:
   spring.datasource.url=jdbc:postgresql://localhost:5432/taskmanager
   spring.datasource.username=your_username
   spring.datasource.password=your_password

4. Run backend:
   cd backend
   mvn spring-boot:run
   Starts at http://localhost:8080

5. Run frontend:
   cd frontend
   npm install
   npm run dev
   Starts at http://localhost:5173

