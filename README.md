# TaskFlow

A task manager for small teams. Create a project, add people, assign tasks, and see what is late.

**Backend:** Java 17, Spring Boot, Spring Security, JWT, JPA, PostgreSQL
**Frontend:** React 18, Vite, Axios

## What it does

- Sign up and log in with JWT. Passwords are stored as bcrypt hashes.
- Create projects and add or remove members.
- Assign tasks with a priority, a due date and a status: `TODO → IN_PROGRESS → IN_REVIEW → DONE`.
- See your own tasks, overdue tasks and overall progress on a dashboard.

## Who can do what

Every request except signup and login needs a valid token. The service layer then checks your link to the project:

| Action | Allowed for |
|---|---|
| View a project, create or update its tasks | Owner and members |
| Edit or delete a project, manage members | Owner |
| Delete a task | Project owner or the task's creator |

## How a request travels

```
React → JwtRequestFilter → Controller → Service (access check) → Repository → PostgreSQL
```

## Main endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/signup`, `/api/auth/login` | Get a token |
| GET, POST | `/api/projects` | List or create projects |
| POST, DELETE | `/api/projects/{id}/members/{userId}` | Manage members |
| GET, POST | `/api/projects/{id}/tasks` | List or create tasks |
| PATCH | `/api/tasks/{id}/status` | Move a task forward |
| GET | `/api/tasks/my`, `/api/tasks/overdue` | Your tasks, late tasks |
| GET | `/api/dashboard` | Summary numbers |

## Run it

You need Java 17+, Node 18+ and PostgreSQL with a database named `taskdb`.

```bash
git clone https://github.com/vikas3811/taskmanager.git
cd taskmanager/taskmanager
export SPRING_DATASOURCE_USERNAME=postgres
export SPRING_DATASOURCE_PASSWORD=your_password
export APP_JWT_SECRET=a_long_random_string_of_your_own
./mvnw spring-boot:run
```

In a second terminal, from the repo root:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## What I'd improve next

- Enforce the `ADMIN` role on the server. It is saved and sent to the UI, but access is decided by project ownership today.
- Move the default secrets out of `application.properties`.
- Add service tests for the access rules.

Built in 1–2 days as a take-home assignment.
