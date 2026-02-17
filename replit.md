# Lecturer Allocation System

## Overview

This is a full-stack web application for managing lecturer allocations in an academic institution. It has two main functional areas:

1. **Enrollment Policy Checker** — Students can check if their GPA and credit load meet enrollment requirements. Requests are logged to the database.
2. **Lecturer Allocation System** — CRUD management for departments, lecturers, courses, and course-to-lecturer allocations.

The app uses a monorepo structure with a React frontend, Express backend, PostgreSQL database, and shared schema/route definitions between client and server.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Directory Structure
- `client/` — React SPA (Vite-bundled)
- `server/` — Express API server
- `shared/` — Shared types, schemas, and route definitions used by both client and server
- `migrations/` — Drizzle-generated database migrations
- `script/` — Build tooling (esbuild for server, Vite for client)

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state management
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Forms**: react-hook-form with Zod resolvers for validation
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

**Pages**:
- `/` — Dashboard with summary stats (departments, lecturers, courses, allocations counts)
- `/departments` — CRUD for departments
- `/lecturers` — CRUD for lecturers (linked to departments)
- `/courses` — CRUD for courses (linked to departments)
- `/allocations` — CRUD for course-to-lecturer allocations

**Layout**: Uses a sidebar navigation pattern (`SidebarProvider` + `AppSidebar`) with a collapsible sidebar.

### Backend Architecture
- **Framework**: Express 5 on Node.js
- **Language**: TypeScript (run via `tsx` in dev, compiled with esbuild for production)
- **API Design**: REST API with routes defined in `shared/routes.ts` as a typed contract
- **Validation**: Zod schemas applied on both client and server for input validation
- **Storage Layer**: `server/storage.ts` provides an `IStorage` interface abstracting database operations

**API Endpoints**:
- `POST /api/enrollment/check` — Check enrollment policy (GPA ≥ 2.0, credits ≤ 18)
- `GET /api/enrollment/requests` — List all enrollment check requests
- `POST /api/enrollment/requests` — Save an enrollment request
- `GET /api/departments` — List departments
- `POST /api/departments` — Create department
- `GET /api/lecturers` — List lecturers
- `POST /api/lecturers` — Create lecturer
- `GET /api/courses` — List courses
- `POST /api/courses` — Create course
- `GET /api/allocations` — List allocations
- `POST /api/allocations` — Create allocation

### Database
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-Zod generation
- **Connection**: `node-postgres` Pool via `DATABASE_URL` environment variable
- **Schema Push**: `npm run db:push` uses `drizzle-kit push`

**Tables**:
- `enrollment_requests` — id, student_name, gpa_x100 (integer, GPA × 100), credits_requested, status, decision_message
- `departments` — dept_id, dept_name
- `lecturers` — lecturer_id, name, email, academic_rank, expertise, max_load_units, dept_id (FK → departments)
- `courses` — course_id, course_code, course_title, credit_units, category, dept_id (FK → departments)
- `allocations` — allocation_id, lecturer_id (FK → lecturers), course_id (FK → courses), semester, academic_year

**Note on GPA storage**: GPA is displayed as a 0–4.0 float in the UI but stored as `gpa_x100` integer (multiplied by 100) in the database.

### Shared Contract Pattern
The `shared/` directory contains both the Drizzle schema (`schema.ts`) and typed API route definitions (`routes.ts`). This ensures the client and server agree on:
- Input validation schemas (Zod)
- Response shapes
- API paths and methods

### Dev vs Production
- **Dev**: Vite dev server with HMR proxied through Express, uses `tsx` for server
- **Production**: Client built with Vite to `dist/public/`, server bundled with esbuild to `dist/index.cjs`, Express serves static files

## External Dependencies

### Database
- **PostgreSQL** — Required. Connection via `DATABASE_URL` environment variable. Must be provisioned before the app can start.

### Key NPM Packages
- `drizzle-orm` + `drizzle-kit` — Database ORM and migration tooling
- `express` v5 — HTTP server
- `@tanstack/react-query` — Client-side data fetching/caching
- `zod` + `drizzle-zod` — Schema validation shared between client and server
- `react-hook-form` + `@hookform/resolvers` — Form handling
- `wouter` — Client-side routing
- shadcn/ui components (Radix UI primitives + Tailwind)
- `connect-pg-simple` — PostgreSQL session store (available but session auth not yet implemented)

### Replit-Specific Plugins
- `@replit/vite-plugin-runtime-error-modal` — Runtime error overlay
- `@replit/vite-plugin-cartographer` — Dev tooling (dev only)
- `@replit/vite-plugin-dev-banner` — Dev banner (dev only)