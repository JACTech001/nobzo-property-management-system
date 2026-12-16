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

- `backend/` — Express REST API, Prisma schema, migrations, and database seed.
- `mobile/` — React Native application built with Expo.

## Backend setup

Requirements: Node.js and an online PostgreSQL database (Neon PostgreSQL was used for development).

1. Open a terminal in `backend/`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and configure:
   - `DATABASE_URL` — pooled PostgreSQL connection string.
   - `DIRECT_URL` — direct PostgreSQL connection string for migrations.
   - `JWT_SECRET` — a strong, private secret of at least 32 characters.
   - `CLIENT_ORIGIN` — allowed client origin (use a specific origin in production).
   - `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` — initial administrator account details.

4. Generate Prisma Client and apply the committed migrations:

   ```bash
   npm run prisma:generate
   npm run prisma:migrate:deploy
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

Requirements: Node.js and Expo Go or an Android/iOS simulator.

1. Open a terminal in `mobile/`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the backend API URL. For a physical phone, use the computer's LAN IP address (for example, `http://192.168.1.10:5000/api`) instead of `localhost`.
4. Start Expo:

   ```bash
   npx expo start
   ```

Open the app in Expo Go or a simulator. The app requests property data from `GET /api/properties` and `GET /api/properties/:id`. It includes loading, error, empty, pull-to-refresh, and property detail states.

## Security notes

- Passwords are stored as bcrypt hashes, never as plain text.
- Public registration always creates a standard `USER`; it cannot grant administrator privileges.
- Property write operations require an authenticated `ADMIN` account.
- Keep `.env` files out of Git. Never put database credentials or JWT secrets in the mobile app.
- Use a unique production JWT secret and rotate any credentials or tokens exposed during development.
- Configure a specific allowed client origin for production rather than using the development wildcard.

## Verification status

The development implementation has been exercised locally:

- Neon PostgreSQL database provisioned and Prisma migration applied.
- Administrator seed and login tested.
- Property create, list, retrieve, update, delete, and not-found responses tested through Swagger/API.
- Expo app started in Expo Go and connected to the local API over the same Wi-Fi network.
- Expo Doctor reported 20/20 checks passing.

Before submission, capture and add screenshots of the mobile property list, property details, and Swagger API documentation. Also perform a final clean install from the committed lockfiles and verify the app against the configured API.
