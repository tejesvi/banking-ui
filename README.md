# Banking UI

Angular 17 frontend for a banking application with JWT-based authentication, account overview, transaction history, and fund transfers. The UI is built with standalone components and is designed to work with a Spring Boot backend running on `http://localhost:8080`.

## Overview

This project includes:

- User registration and login
- JWT-based session handling with route guards
- Role-aware UI for `ROLE_USER` and `ROLE_ADMIN`
- Dashboard with account and transaction summary
- Account listing
- Transaction history views
- Transfer creation and transfer history for users
- Backend integration notes for Spring Security and CORS in `backend-changes/`

## Tech Stack

- Angular 17
- TypeScript 5
- RxJS
- Angular standalone components
- Angular Signals for local reactive state

## Project Structure

```text
src/
  api/                     API services for accounts, transactions, and transfers
  app/
    core/
      auth/                JWT storage and auth service
      guards/              Auth and role guards
      interceptors/        JWT attachment and global HTTP error handling
      models/              Shared frontend DTOs
    features/
      auth/                Login, register, change-password
      dashboard/           Main summary screen
      accounts/            Account listing
      transactions/        Transaction history
      transfers/           Transfer history and transfer creation
  environments/            Environment configuration

backend-changes/
  CorsConfig.java
  SecurityConfig.java
```

## Features

### Authentication

- `POST /auth/login` expects a raw JWT string response
- `POST /auth/register` creates a user with `ROLE_USER` or `ROLE_ADMIN`
- `POST /auth/change-password` is available to authenticated users
- `GET /auth/profile` is used after login to restore the current user role for the UI

### Route Protection

- `authGuard` blocks protected routes when the JWT is missing or expired
- `roleGuard('ROLE_ADMIN')` protects admin-only UI routes
- The frontend role guard is convenience only; backend authorization is still the source of truth

### Accounts

- Dashboard loads the current user’s accounts with `GET /accounts/my-accounts`
- Accounts page shows account cards and balance details
- Account API service also includes create, update, delete, deposit, and withdraw methods for backend integration

### Transactions

- Transactions are loaded per account and merged into a single history view
- Admin-oriented UI states exist for account-based filtering
- Transaction queries support account lookup, type filtering, and time-range filtering at the service layer

### Transfers

- Transfer page lists transfer history from `GET /transfers/my-transfers`
- Transfer submission calls `POST /transfers`
- Current implementation uses the first loaded account as the transfer source account

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/login` | Public | User sign-in |
| `/register` | Public | User registration |
| `/dashboard` | Authenticated | Main banking overview |
| `/change-password` | Authenticated | Password update form |
| `/accounts` | Authenticated | Account list |
| `/transactions` | Authenticated | Transaction history |
| `/transfers` | Authenticated | Transfer history and transfer dialog |
| `/admin` | `ROLE_ADMIN` | Admin-only guarded entry route |

## Prerequisites

- Node.js 18+ recommended
- npm
- Spring Boot backend running on `http://localhost:8080`

## Installation

```bash
npm install
```

## Running The App

Start the Angular development server:

```bash
npm start
```

The app runs on `http://localhost:4200`.

## Build

```bash
npm run build
```

Production output is generated in `dist/banking-ui`.

## Environment And API Configuration

The frontend currently points to the backend through:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080'
};
```

There is also a `proxy.conf.json` file for `/api` proxying during local development, but the current services use the absolute `environment.apiUrl` value.

## Backend Notes

The `backend-changes/` folder contains example Spring Boot configuration files that the backend may need:

- `CorsConfig.java` allows Angular dev servers on `http://localhost:4200` and `http://localhost:4201`
- `SecurityConfig.java` shows JWT-based stateless security with role checks for auth, accounts, transactions, and transfers

Expected backend access rules from the provided config:

- `/auth/**` is public
- `POST /accounts`, `PUT /accounts/**`, and `DELETE /accounts/**` are admin only
- `/accounts/**` and `/transactions/**` allow user and admin roles
- `/transfers/**` is restricted to `ROLE_USER`

## Current Implementation Notes

- The dashboard includes links like `/admin/accounts/new` and `/admin/accounts/:id/edit`, but those routes are not currently defined in `src/app/app.routes.ts`
- The transfer form currently sends from the first available account instead of letting the user explicitly choose a source account
- The repo includes UI-facing admin states, but the implemented routed screens are mainly dashboard, accounts, transactions, transfers, and auth
- Several components import Google Fonts inside component styles; production builds may fail in offline or restricted-network environments because Angular tries to inline those fonts during `ng build`

## Troubleshooting

### `npm run build` fails while inlining fonts

If the build fails on `fonts.googleapis.com`, that is usually caused by restricted network access during Angular's font inlining step. Typical fixes:

- Build with normal internet access available
- Replace `@import` Google Fonts usage with local/self-hosted fonts
- Move away from external font imports if you need fully offline builds

## Useful Scripts

```bash
npm start
npm run build
npm run watch
```

## Source Highlights

- [src/app/app.routes.ts](/Users/venkataraghavendratejaswidevaguptapu/Downloads/banking-ui/src/app/app.routes.ts)
- [src/app/app.config.ts](/Users/venkataraghavendratejaswidevaguptapu/Downloads/banking-ui/src/app/app.config.ts)
- [src/app/core/auth/auth.service.ts](/Users/venkataraghavendratejaswidevaguptapu/Downloads/banking-ui/src/app/core/auth/auth.service.ts)
- [src/app/features/dashboard/dashboard.component.ts](/Users/venkataraghavendratejaswidevaguptapu/Downloads/banking-ui/src/app/features/dashboard/dashboard.component.ts)
- [backend-changes/SecurityConfig.java](/Users/venkataraghavendratejaswidevaguptapu/Downloads/banking-ui/backend-changes/SecurityConfig.java)
