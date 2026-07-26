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

## Current Status
*   Lots A (Security/Quality), B4 (Invites), C6 (Password Reset), and Supabase DB Migration are completed.
*   Stripe `customerId` integration and Swagger OpenAPI documentation (available at `/api`) have been implemented.
*   Awaiting full end-to-end testing with `npm run dev`.
