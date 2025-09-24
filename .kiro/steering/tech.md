# Technology Stack

## Runtime & Build System

- **Bun**: Primary JavaScript runtime and package manager
- **TypeScript**: Strict type checking with ESNext target
- **Biome**: Code linting and formatting

## Frontend

- **VanJS**: Lightweight reactive UI framework
- **Rou3**: Client-side routing
- **Chart.js**: Data visualization for analytics
- **Material Design 3**: UI design system with Roboto fonts

## Backend

- **Bun serve**: Built-in HTTP server
- **Multi-database support**: PostgreSQL (production) and DuckDB (development/testing)
- **Custom ORM**: Model classes with SQL template literals

## AI & External Services

- **Google Gemini API**: Receipt image analysis and text extraction
- **AWS S3**: Image storage (optional)

## Security

- **Custom encryption**: AES-based session tokens
- **Bun.password**: Password hashing

## Development Tools

- **Docker Compose**: PostgreSQL development environment
- **mise**: Development environment management

## Common Commands

### Development

```bash
bun install          # Install dependencies
bun dev             # Start development server with watch mode
bun start           # Start production server
```

### Code Quality

```bash
bun run lint        # Check code with Biome
bun run lint:fix    # Auto-fix linting issues
bun run type:check  # TypeScript type checking
bun run after-change # Run both lint:fix and type:check
```

### Database

```bash
bun run db:reapply  # Reset and recreate database schema
```

### Testing

```bash
bun test           # Run test suite
```

## Configuration

- Environment variables in `.env` file
- TypeScript config uses strict mode with bundler resolution
- Database type configurable via `DB_TYPE` environment variable
