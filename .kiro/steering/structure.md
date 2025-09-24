# Project Structure

## Root Level

- `index.ts` - Main server entry point, sets up Bun server with routing
- `index.html` - Single HTML file served for all routes (SPA)
- `package.json` - Dependencies and npm scripts
- `tsconfig.json` - TypeScript configuration with strict settings
- `docker-compose.yml` - PostgreSQL development environment
- `.env` - Environment variables (not in repo)

## Source Code (`src/`)

### Backend (`src/back/`)

- `router.ts` - Main router setup and authentication middleware
- `config.ts` - Environment variable configuration and validation
- `crypto.ts` - Encryption utilities for session tokens
- `analyzer.ts` - Receipt image analysis using Google Gemini API

#### Database Layer (`src/back/db/`)

- `index.ts` - Data models and ORM-like classes (User, Receipt, Product, etc.)
- `client.ts` - Database connection abstraction
- `migration.ts` - Database schema migrations
- `duckdb-migration.ts` - DuckDB-specific migrations

#### API Routes (`src/back/routes/`)

- Modular route handlers organized by feature
- Each route class handles authentication and business logic

### Frontend (`src/front/`)

- `main.ts` - Client-side app initialization and routing setup
- `main.css` - Global styles and Material Design 3 theming
- `utils.ts` - Shared utilities and state management
- `*Page.ts` - Individual page components (HomePage, DashboardPage, etc.)
- `Header.ts` - Navigation component

#### Forms (`src/front/form/`)

- `editing.ts` - Form handling utilities

## Scripts (`script/`)

- `createAdmin.ts` - Admin user creation utility
- `reapply-db.ts` - Database reset and migration script

## Tests (`test/`)

- `*.test.ts` - Test files using Bun's built-in test runner
- `example-receipt.png` - Test fixture for receipt analysis

## Architecture Patterns

### Database Models

- Each entity has a dedicated Model class extending base Model
- Models use SQL template literals for type-safe queries
- Transaction support for complex operations
- User-scoped data access patterns

### Frontend Architecture

- Single Page Application (SPA) with client-side routing
- VanJS reactive state management
- Component-based architecture with TypeScript
- Authentication state synchronized with localStorage

### API Design

- RESTful routes organized by resource
- Consistent authentication middleware
- Error handling with proper HTTP status codes
- Session-based authentication with encrypted tokens

### File Naming Conventions

- PascalCase for component files (`HomePage.ts`)
- camelCase for utility files (`utils.ts`)
- kebab-case for configuration files (`docker-compose.yml`)
- Database files use descriptive names (`migration.ts`, `client.ts`)
