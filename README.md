# HireFlow — Job Search & Career Management Platform

<p align="center">
  <strong>A modern full-stack application for managing job applications, tracking interviews, and organizing your career journey.</strong>
</p>

<p align="center">
  <a href="https://hireflow-vert.vercel.app">Live Demo</a> ·
  <a href="https://github.com/alexkuznecov16/hireflow">GitHub Repository</a>
</p>

---

## Overview

**HireFlow** is a full-stack web application designed to help job seekers organize and manage their job search in one place.

Searching for a job often means dealing with multiple companies, application forms, interview stages, salary expectations, and follow-ups. Keeping track of everything manually can quickly become difficult.

HireFlow provides a centralized workspace where users can manage their job applications, monitor their progress, and keep important career-related information organized.

The project was built with a modern web development stack, featuring a Next.js frontend, an Express.js REST API, and a MySQL database powered by Prisma ORM.

**Live application:** https://hireflow-vert.vercel.app

---

## Key Features

### Authentication & User Accounts
- User registration.
- User login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Protected API routes.
- User-specific application data.

### Application Management
- Create job applications.
- View saved applications.
- Edit existing applications.
- Track application status.
- Store company and position information.
- Save job posting URLs.
- Add location and personal notes.
- Track salary expectations.
- Select salary currency.
- Specify employment type.

### Application Status Tracking

Each job application can have one of the following statuses:

| Status | Description |
|---|---|
| `SAVED` | Job opportunity saved for later |
| `APPLIED` | Application submitted |
| `INTERVIEW` | Interview stage |
| `OFFER` | Job offer received |
| `REJECTED` | Application rejected |

### Dashboard & Analytics
- Overview of all job applications.
- Total application count.
- Number of submitted applications.
- Interview count.
- Offer count.
- Recent applications overview.
- Search through applications by company or position.

### Interview Management

The backend includes dedicated interview routes and interview-related functionality, providing a foundation for managing interview information alongside job applications.

---

## Technology Stack

HireFlow uses a separated frontend/backend architecture with an independently deployed database.

### Frontend

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework and application routing |
| React | Component-based UI |
| TypeScript | Static typing |
| SCSS Modules | Component-scoped styling |
| Lucide React | Interface icons |
| Next.js App Router | Application navigation and routing |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| TypeScript | Backend type safety |
| Prisma ORM | Database access and schema management |
| MySQL | Relational database |
| JWT | Authentication |
| bcrypt | Password hashing |
| Helmet | HTTP security headers |
| CORS | Cross-origin request configuration |
| Morgan | HTTP request logging |

### Infrastructure & Deployment

| Service | Purpose |
|---|---|
| Vercel | Frontend hosting |
| Render | Backend hosting |
| Aiven | Managed MySQL database |
| GitHub | Source control and deployment integration |

---

## Architecture

HireFlow follows a separated client-server architecture.

The frontend and backend are deployed independently, while the backend communicates with a managed MySQL database.

```text
                    USER
                     |
                     v
             NEXT.JS FRONTEND
                  VERCEL
                     |
                     | HTTPS / REST API
                     | JWT Authorization
                     v
              EXPRESS BACKEND
                  RENDER
                     |
          +----------+----------+
          |          |          |
          v          v          v
       ROUTES    MIDDLEWARE  CONTROLLERS
          |          |          |
          +----------+----------+
                     |
                     v
                 PRISMA ORM
                     |
                     v
                MYSQL DATABASE
                   AIVEN
```

### Frontend Architecture

The frontend is built with Next.js and TypeScript.

Its responsibilities include:

- Rendering the user interface.
- Handling navigation and application pages.
- Managing client-side state.
- Validating and submitting forms.
- Communicating with the backend through a centralized API utility.
- Handling authentication tokens.
- Displaying application data and dashboard statistics.

API communication is centralized in:

`src/lib/api.ts`

This utility automatically adds the `/api` prefix to API endpoints, keeping endpoint construction consistent throughout the application.

For example:

```typescript
apiRequest("/auth/login");
apiRequest("/auth/register");
apiRequest("/applications");
```

These requests are sent to:

```text
/api/auth/login
/api/auth/register
/api/applications
```

The backend base URL is configured through an environment variable.

### Backend Architecture

The backend is an independent Express.js application written in TypeScript.

It follows a modular structure that separates routing, controllers, middleware, and database access.

```text
backend/
├── prisma/
│   └── schema.prisma
│
├── src/
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── application.controller.ts
│   │   └── interview.controller.ts
│   │
│   ├── middleware/
│   │   └── auth.middleware.ts
│   │
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── application.routes.ts
│   │   └── interview.routes.ts
│   │
│   ├── lib/
│   │   └── prisma.ts
│   │
│   └── server.ts
│
├── aiven-ca.pem
├── package.json
└── tsconfig.json
```

**Routes** define API endpoints.

**Controllers** contain request handling and application logic.

**Middleware** handles authentication and request processing.

**Prisma** provides database access through a typed ORM client.

### Database Architecture

HireFlow uses MySQL hosted on Aiven.

Prisma ORM provides structured database access and schema management.

The database includes the following core entities:

- `User` — stores user account information.
- `JobApplication` — stores job application details and status.
- `Interview` — stores interview-related information.

The database is designed around relational data, allowing applications and interviews to be associated with users and managed through the backend.

Database connectivity uses the Prisma MariaDB adapter and SSL configuration for the managed database connection.

---

## API Design

The backend exposes a REST-style API under the `/api` prefix.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |

### Applications

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/applications` | Retrieve applications |
| POST | `/api/applications` | Create an application |
| GET | `/api/applications/:id` | Retrieve an application |
| PATCH | `/api/applications/:id` | Update an application |

### Users & Interviews

The backend also includes dedicated user and interview route modules for account-related and interview-related operations.

### Health Checks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API availability |
| GET | `/api/health/db` | Check database connectivity |

Health endpoints allow deployment infrastructure to verify that the backend and database are operational.

---

## Security

Security was considered throughout the application architecture.

Implemented security mechanisms include:

- Password hashing using bcrypt.
- JWT-based authentication.
- Authentication middleware for protected endpoints.
- CORS configuration to restrict browser access to the configured frontend origin.
- Helmet for HTTP security headers.
- Environment variables for sensitive configuration.
- HTTPS communication between deployed services.
- SSL-enabled database connectivity.

Sensitive credentials are not stored in the source code.

---

## Deployment & Infrastructure

The application is deployed using three separate services.

### Frontend — Vercel

The Next.js application is hosted on Vercel.

**Production URL:**

https://hireflow-vert.vercel.app

Vercel is connected to the GitHub repository and automatically builds the frontend when changes are pushed to the production branch.

### Backend — Render

The Express.js API is hosted independently on Render.

**Backend URL:**

https://hireflow-tpha.onrender.com

The backend runs as a separate service and exposes the REST API to the frontend.

### Database — Aiven

The application uses a managed MySQL database hosted on Aiven.

Database connections use SSL and environment-based configuration.

### Deployment Flow

```text
Developer
    |
    v
  GitHub
    |
    +----------------------+
    |                      |
    v                      v
  Vercel                 Render
    |                      |
    v                      v
 Next.js                Express.js
 Frontend               Backend
                           |
                           v
                        Prisma
                           |
                           v
                      Aiven MySQL
```

This separation allows the frontend, backend, and database to be maintained and deployed independently.

---

## Local Development Setup

Follow these steps to run HireFlow locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- MySQL (or access to a compatible managed MySQL database)

### 1. Clone the repository

```bash
git clone https://github.com/alexkuznecov16/hireflow.git

cd hireflow
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure frontend environment variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

The backend must be running on the configured address.

### 4. Install backend dependencies

```bash
cd backend
npm install
```

### 5. Configure backend environment variables

Create a `.env` file inside the `backend` directory.

Example configuration:

```env
NODE_ENV=development

PORT=4000

FRONTEND_URL=http://localhost:3000

JWT_SECRET=your_secure_jwt_secret

AIVEN_DATABASE_HOST=your_database_host
AIVEN_DATABASE_PORT=your_database_port
AIVEN_DATABASE_USER=your_database_user
AIVEN_DATABASE_PASSWORD=your_database_password
AIVEN_DATABASE_NAME=your_database_name

DATABASE_URL=your_prisma_database_connection_url
```

Use your own database credentials. Never commit real secrets to GitHub.

### 6. Configure the database

Make sure your MySQL database is available and that the Prisma schema is configured correctly.

Generate the Prisma client and apply the project's migrations using the Prisma configuration and scripts defined in the backend.

### 7. Start the backend

Run the development command defined in:

```text
backend/package.json
```

### 8. Start the frontend

From the project root:

```bash
npm run dev
```

Open:

http://localhost:3000

---

## Environment Variables

### Frontend

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |

### Backend

| Variable | Description |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | Backend server port |
| `FRONTEND_URL` | Allowed frontend origin |
| `JWT_SECRET` | Secret used for JWT signing |
| `AIVEN_DATABASE_HOST` | Database hostname |
| `AIVEN_DATABASE_PORT` | Database port |
| `AIVEN_DATABASE_USER` | Database username |
| `AIVEN_DATABASE_PASSWORD` | Database password |
| `AIVEN_DATABASE_NAME` | Database name |
| `DATABASE_URL` | Prisma CLI database connection configuration |

**Important:** Environment variable names and values must match the backend configuration. Production secrets should be configured in the hosting provider rather than committed to the repository.

---

## Development Challenges & Engineering Decisions

Building HireFlow involved several practical full-stack engineering challenges.

### 1. Separating Frontend and Backend Deployments

The frontend and backend are maintained in one repository but deployed as independent services.

This required configuring separate deployment roots, build processes, environment variables, and production URLs.

### 2. Database Connectivity in Production

Connecting a deployed backend to a managed MySQL database required SSL configuration and a compatible Prisma database adapter.

The production database connection was verified using a dedicated health-check endpoint.

### 3. API Routing Consistency

The frontend and backend initially used different assumptions about API paths.

A centralized API request utility was implemented to automatically prepend `/api` to endpoints.

This prevents inconsistent endpoint construction and makes future API changes easier to maintain.

### 4. Authentication & Protected Routes

The application uses JWT authentication and middleware to protect backend routes.

Authenticated requests include the token in the `Authorization` header.

### 5. Production Build & Type Safety

TypeScript checks and production builds helped identify issues involving missing types and backend files being included in frontend compilation.

The frontend and backend now have separate build contexts.

### 6. Cross-Origin Communication

Because the frontend and backend are hosted on different domains, the backend requires an explicit CORS configuration.

The frontend production origin is configured through `FRONTEND_URL`.

---

## Project Structure

The repository is organized as a single repository containing two independently deployable applications.

```text
hireflow/
│
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── lib/
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
├── src/
│   ├── app/
│   │   ├── login/
│   │   ├── register/
│   │   └── dashboard/
│   ├── lib/
│   │   └── api.ts
│   └── types/
│       └── application.ts
│
├── public/
├── package.json
├── tsconfig.json
└── README.md
```

---

## Future Improvements

HireFlow is designed to be extendable. Potential future improvements include:

- Advanced dashboard analytics and visual charts.
- Interview scheduling and calendar integration.
- Interview notes and preparation checklists.
- Application deadlines and reminders.
- Advanced filtering and sorting.
- Exporting application data to CSV or PDF.
- Dark mode and additional UI customization.
- Automated testing for frontend and backend.
- CI/CD improvements and deployment checks.
- Improved application activity history.
- Mobile-first UX improvements.

---

## What This Project Demonstrates

HireFlow demonstrates practical full-stack development skills, including:

- Building a modern application with Next.js and React.
- Writing type-safe frontend and backend code with TypeScript.
- Designing and implementing REST API endpoints.
- Implementing JWT authentication.
- Working with relational databases and Prisma ORM.
- Managing database migrations and production connectivity.
- Structuring an Express backend using routes, controllers, and middleware.
- Configuring CORS and HTTP security headers.
- Deploying independent frontend and backend services.
- Managing environment variables and production configuration.
- Debugging real-world deployment and integration issues.

---

## Author

**Alexander Kuznecov**

Full-Stack Developer

GitHub: https://github.com/alexkuznecov16

---

## License

This project is available for viewing and evaluation through its public GitHub repository.

Please contact the author before redistributing or using the project commercially.
