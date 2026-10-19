# Project Context: Gyme SAAS

## Description
A modern multi-tenant SaaS for managing gym memberships, classes, and bookings.

## Tech Stack
*   **Monorepo:** Turborepo
*   **Backend:** NestJS, TypeScript, Prisma (PostgreSQL via Supabase), Stripe integration (Payments/Billing Portal), Resend (Emails).
*   **Frontend:** Next.js (Pages router), React, Vanilla CSS, Next-Auth/JWT.
*   **Database:** Supabase PostgreSQL (directUrl for migrations, pooler URL for runtime).

## Project Structure
*   `apps/api`: NestJS backend API.
    *   Auth (`src/auth`): JWT-based authentication, user registration, multi-tenant creation, password reset (short-lived JWT), and team invites.
    *   Gyms (`src/gyms`): Gym management.
    *   Classes (`src/classes`): Class scheduling and booking.
    *   Memberships (`src/memberships`): User subscriptions.
    *   Payments (`src/payments`): Stripe integration (Checkout, Billing Portal, Webhooks).
*   `apps/web`: Next.js frontend.
    *   `src/pages`: Next.js pages (Login, Register, Reset Password, Dashboard).
    *   `src/components`: Reusable UI components (Modal, Header, Footer, LoadingSpinner).
    *   `src/utils/api.ts`: API client with built-in JWT bearer token handling.
*   `packages/prisma`: Shared Prisma schema and database configuration.
    *   Models: `Tenant`, `User`, `Gym`, `Membership`, `Class`, `Booking`.

## Architecture Details
*   **Multi-tenancy:** Handled at the database level using a `tenantId` on all organizational records (`User`, `Gym`, `Class`). Users are scoped to a specific `Tenant`.
*   **Authentication:** 
    *   Access tokens (JWT) are valid for 7 days.
    *   Tokens are primarily sent via `Authorization: Bearer <token>` headers, but `HttpOnly` cookies are also supported.
    *   Role-based access control (RBAC): `ADMIN`, `MANAGER`, `MEMBER`.
*   **Stripe Integration:**
    *   Users are linked to Stripe via `stripeCustomerId` in the `User` model (set upon successful checkout webhook).
    *   Stripe Customer Portal is used for subscription management (upgrades, downgrades, cancellations).
*   **Security & Validation:**
    *   Global `ValidationPipe` is enabled (whitelist, forbidNonWhitelisted).
    *   `@nestjs/throttler` protects routes (e.g., login, register, password reset) from brute-force and spam.

## Testing Infrastructure
*   **Monorepo runner:** `npm test` runs all backend and frontend test suites in parallel via Turborepo (`turbo run test`).
*   **Backend (`apps/api`):**
    *   Framework: Jest (`ts-jest`), `@nestjs/testing`, `supertest`.
    *   Unit Tests: `auth.service.spec.ts`, `gyms.service.spec.ts`, `classes.service.spec.ts` (13/13 passing).
    *   E2E Tests: `auth.e2e-spec.ts`.
*   **Frontend (`apps/web`):**
    *   Unit/Component Tests: Vitest, `@testing-library/react`, `@testing-library/jest-dom`, `@vitejs/plugin-react` (`LoadingSpinner.test.tsx`, `Modal.test.tsx`, `CookieBanner.test.tsx` - 9/9 passing).
    *   Automated E2E Tests: `@playwright/test` (`landing.spec.ts`, `auth.spec.ts`).

## Current Status
*   Lots A (Security/Quality), B4 (Invites), C6 (Password Reset), and Supabase DB Migration completed.
*   Stripe `customerId` & Subscription renewal integration fixed for modern Stripe SDK.
*   Frontend compilation fixed (Framer-Motion types & Date-fns v4 imports).
*   Full Test Suite operational (22/22 unit tests passing).
*   Backend & Frontend builds (`turbo run build`) fully passing.
