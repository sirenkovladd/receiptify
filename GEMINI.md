# Gemini Code Assistant Context

This document provides context for the Gemini code assistant to understand the Receiptify project.

**IMPORTANT: This file should be updated whenever there are significant changes to the project architecture or implementation.**

## Project Overview

Receiptify is a web application for managing receipts. Users can upload receipt images, which are analyzed by an AI service to extract structured data. The application consists of a frontend and a backend, both written in TypeScript.

## Development Guidelines

- If you know about some improvements or not fully implemented something comment with TODO
- **TypeScript Best Practices**:
  - Avoid using the `any` type. Strive for strong typing to improve code clarity and maintainability.
  - Prevent assignments within expressions to enhance code readability and reduce potential for bugs.

## Prompting Guidelines

When interacting with the Gemini assistant, follow these guidelines to get the best results:

*   **Be Clear and Specific**: Instead of "fix the bug", describe the bug, how to reproduce it, and the expected behavior.
*   **Provide Context**: Mention the relevant files, functions, or components.
*   **Define the Persona**: "Act as a senior software engineer and review this code for potential issues."
*   **Specify the Output Format**: "Provide the output as a numbered list." or "Generate the code in a single block."
*   **Use Delimiters**: Use markdown code blocks for code snippets.
*   **Provide Examples (Few-Shot Prompting)**:
    *   "Here's an example of a good component, please create a new one that follows the same pattern."
*   **Break Down Complex Tasks**: Instead of "build the authentication system", break it down into smaller steps:
    1.  "Create the database schema for users."
    2.  "Implement the login endpoint."
    3.  "Create the login page."

### Examples

*   **Bad Prompt**: "Add a new feature."
*   **Good Prompt**: "I want to add a new feature to the `DashboardPage.ts` component. Please add a button that, when clicked, shows an alert with the message 'Hello, World!'. The button should be styled using the Material Design 3 guidelines."

*   **Bad Prompt**: "My code is not working."
*   **Good Prompt**: "I'm getting an error in the `src/back/routes/auth.ts` file. When I try to log in, I get a '500 Internal Server Error'. Here's the code for the `login` function: ... Can you help me debug this?"

## Code Quality

The project uses [Biome](https://biomejs.dev/) for code formatting and linting. To ensure code quality and consistency, please run the following commands regularly:

*   **`bun run lint`**: Checks for linting errors and formatting issues.
*   **`bun run lint:fix`**: Automatically fixes linting errors and formatting issues.
*   **`bun run type:check`**: Runs TypeScript validation.

After making changes, please run **`bun run after-change`** to automatically format your code and check for type errors.

## Backend

The backend is built with Bun and serves a JSON API.

### Key Technologies

*   **Runtime:** [Bun](https://bun.sh/)
*   **Routing:** A custom router implementation in `src/back/router.ts` is used to define API endpoints. It maps URL patterns to handler functions.
*   **Database:** PostgreSQL is used for the database. The schema is defined and migrated in `src/back/db/migration.ts`. The application uses the `bun:sql` module to interact with the database. You can also use DuckDB by setting the `DB_TYPE` environment variable to `duckdb`. The migrations for DuckDB are located in `src/back/db/duckdb-migration.ts`.
*   **Authentication:** Session-based authentication is implemented. The server creates a session token upon successful login, which is stored in an HTTP-only cookie. The `crypto` module (`src/back/crypto.ts`) is used to encrypt and decrypt session data.
*   **Receipt Analysis:** The Google Gemini API (`@google/genai`) is used to analyze receipt images. The `src/back/analyzer.ts` file contains the logic for sending requests to the Gemini API and parsing the response.

### Backend File Structure

*   `index.ts`: The entry point for the backend server.
*   `src/back/router.ts`: Defines the API routes and their handlers.
*   `src/back/routes/`: This directory contains the route definitions, split by functionality.
    *   `index.ts`: Exports all route classes.
    *   `auth.ts`: Handles authentication-related routes.
    *   `cards.ts`: Manages card-related routes.
    *   `products.ts`: Manages product-related routes.
    *   `receipts.ts`: Manages receipt-related routes.
    *   `stores.ts`: Provides store-related routes.
    *   `tags.ts`: Contains tag-related routes.
*   `src/back/db/index.ts`: Contains the database schema, migrations, and data models.
*   `src/back/db/migration.ts`: Contains the database schema, migrations, and data models.
*   `src/back/db/client.ts`: Contains the database schema, migrations, and data models.
*   `src/back/analyzer.ts`: Handles receipt image analysis using the Gemini API.
*   `src/back/crypto.ts`: Provides encryption and decryption utilities for session management.
*   `src/back/config.ts`: Manages environment variables and configuration.

### API Endpoints

#### Tags
*   **`GET /api/tags`**: Retrieves all tags for the authenticated user.
*   **`POST /api/tags`**: Creates a new tag. Requires a `name` and optional `parentId` in the request body.
*   **`DELETE /api/tags/:id`**: Deletes a specific tag by its ID.
*   **`POST /api/receipts/:id/tags`**: Associates a tag with a receipt. Requires a `tagId` in the request body.
*   **`DELETE /api/receipts/:receiptId/tags/:tagId`**: Removes a tag's association from a receipt.

#### Cards
*   **`GET /api/cards`**: Retrieves all cards for the authenticated user.
*   **`POST /api/cards`**: Creates a new card. Requires a `name` and `last4` in the request body.
*   **`DELETE /api/cards/:id`**: Deletes a specific card by its ID.

#### Products
*   **`GET /api/products`**: Retrieves all products for the authenticated user.


## Frontend

The frontend is a single-page application (SPA) built with VanJS.

### Key Technologies

*   **Framework:** [VanJS](https://vanjs.org/) is a lightweight, reactive UI framework.
*   **Routing:** [rou3](https://github.com/lume/rou3) is used for client-side routing. Routes are defined in `src/front/main.ts`.
*   **State Management:** VanJS's built-in reactive state (`van.state`) is used for managing application state.
*   **Styling:** Material Design 3 styling has been implemented in `src/front/main.css` and applied across all frontend components.

### Frontend File Structure

*   `src/front/main.ts`: The entry point for the frontend application. It initializes the router and renders the main application component.
*   `src/front/utils.ts`: Contains shared state and utility functions, such as `authUser`, `page`, and `jumpPath`.
*   `src/front/*.ts`: Each file in this directory typically represents a page or a major component of the application (e.g., `HomePage.ts`, `LoginPage.ts`, `DashboardPage.ts`, `ManagementPage.ts`).
*   `src/front/form/editing.ts`: A component for a form to edit receipt data.

### Routing and Navigation

The frontend uses the `rou3` library for client-side routing, configured in `src/front/main.ts`. The `App` component manages which page is displayed based on the current URL.

- **`jumpPath(path)`**: This function, located in `src/front/utils.ts`, is used for programmatic navigation. It updates the URL with `window.history.pushState` and sets the `page` state to trigger a re-render.
- **`NavLink`**: A component in `src/front/utils.ts` that wraps the `<a>` tag to provide client-side navigation without full page reloads. It uses `jumpPath` to handle navigation and applies an `active` class to the link when the path matches the current page.

### Material Design 3 Implementation

The frontend has been updated to use Material Design 3 components and styling:
*   Added Material Design 3 CSS variables and components in `src/front/main.css`
*   Updated all page components to use MD3 styling (DashboardPage, AddPage, EditPage, LoginPage, SettingPage, HomePage, NotFoundPage)
*   Enhanced the DashboardPage with filter capabilities and statistics cards
*   Added a floating action button for adding new receipts
*   Integrated Google Fonts for Roboto typeface

## Development Environment

*   **Package Manager:** Bun is used for package management.
*   **TypeScript:** The project is written in TypeScript, configured via `tsconfig.json`.
*   **Containerization:** Docker and Docker Compose are used to run the application and the PostgreSQL database in containers. The configuration is in `docker-compose.yml`.

## Testing

The project uses `bun:test` for testing. For database tests (`src/back/db/db.spec.ts`), the real database client is mocked. Instead of connecting to a PostgreSQL instance, the tests use an in-memory SQLite database (`new SQL(":memory:")`). This ensures that tests are fast, isolated, and don't require a running database instance.

Before the test suite runs, migrations are applied to the in-memory database to set up the necessary schema. Each test case runs in isolation, with data being cleared after each test to prevent side effects.
