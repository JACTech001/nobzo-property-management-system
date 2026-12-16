# NOBZO Property Management System

A simplified property management application built for the NOBZO Verse Limited Full-Stack Developer Intern assessment.

## Assessment scope

- REST API to create, retrieve, update, and delete properties.
- User registration, login, JWT authentication, and role-based authorization.
- PostgreSQL data storage through Prisma ORM.
- Request validation and centralized error handling.
- OpenAPI/Swagger endpoint documentation.
- React Native (Expo) mobile app for property listings and property details, including loading, error, and empty states.

## Repository structure

- `backend/` — Express REST API, Prisma schema, and database seed.
- `mobile/` — React Native application built with Expo.

## Backend setup

Requirements: Node.js 18+ and an online PostgreSQL database (Neon PostgreSQL is the intended provider).

1. Open a terminal in `backend/`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and set:
   - `DATABASE_URL` — PostgreSQL connection string from the Neon project.
   - `JWT_SECRET` — a strong random secret (at least 32 characters).
   - `CLIENT_ORIGIN` — allowed client origin, or `*` during local development only.
   - `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` — initial administrator account details.

4. Generate the Prisma client and apply the schema:

   ```bash
   npm run prisma:generate
   npx prisma migrate dev --name init
   ```

5. Create the initial administrator:

   ```bash
   npm run db:seed
   ```

6. Start the API:

   ```bash
   npm run dev
   ```

The API runs at `http://localhost:5000` by default.

## API documentation

After starting the backend, open:

- Swagger UI: `http://localhost:5000/api/docs`
- Health check: `http://localhost:5000/api/health`

### Main endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a user |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/auth/me` | Authenticated | Get the current user |
| GET | `/api/properties` | Public | List properties (paginated) |
| GET | `/api/properties/:id` | Public | Get property details |
| POST | `/api/properties` | Admin | Create a property |
| PUT | `/api/properties/:id` | Admin | Update a property |
| DELETE | `/api/properties/:id` | Admin | Delete a property |

For protected endpoints, send `Authorization: Bearer <token>`.

## Mobile setup

Requirements: Node.js 18+ and Expo Go or an Android/iOS simulator.

1. Open a terminal in `mobile/`.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the backend API URL. For a physical phone, use the computer's LAN IP address (for example, `http://192.168.1.10:5000/api`) instead of `localhost`.
4. Start Expo with `npx expo start` and open the app in Expo Go or a simulator.

The app requests property data from `GET /api/properties` and `GET /api/properties/:id`. It includes loading, error, empty, pull-to-refresh, and property detail states.

## Security notes

- Passwords are stored as bcrypt hashes, never as plain text.
- The public registration endpoint always creates a standard `USER`; it cannot grant administrator privileges.
- Property write operations require an authenticated `ADMIN` account.
- Keep `.env` out of Git. Never put database credentials or JWT secrets in the mobile app.

## Current implementation status

Backend routes, authentication, property CRUD handlers, validation, Prisma models, admin seeding, and initial Swagger documentation have been added to the `development` branch. Database provisioning, migrations, runtime tests, and the Expo mobile implementation are still pending. Do not treat the project as fully tested or assessment-ready until those steps are completed.
