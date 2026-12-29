# 0002. Cloudflare-Native Stack with TanStack Start and Better Auth

- **Status**: Accepted
- **Date**: 2026-12-29

## Context

Tracky needs hosting, relational persistence, file storage, and authentication running on a single Cloudflare-native platform, managed with `bun`, `wrangler`, and `ultracite`/`biome`, with zero dependency on external social media APIs or paid SaaS auth providers.

## Decision

- **Framework & Runtime**: TanStack Start deployed to **Cloudflare Workers**.
- **Database**: **Cloudflare D1** (SQLite) accessed via **Drizzle ORM**.
- **Object Storage**: **Cloudflare R2** for the Media Library.
- **Authentication**: **Better Auth** backed by D1 tables with Email/Password plus an instant Demo Workspace flow for frictionless testing.
- **Tooling**: **Bun** package manager/runtime, **Ultracite / Biome** for linting & formatting, and **Satoshi** webfont with blue-to-cyan accent tokens (`affectUI` design system).

## Consequences

- Single infrastructure vendor (Cloudflare) with local dev parity via `wrangler` / Miniflare.
- Fast edge rendering and zero cold-start external DB latency.
- Requires careful handling of D1 batch transactions and R2 presigned/proxied asset routes inside Worker runtime constraints.
